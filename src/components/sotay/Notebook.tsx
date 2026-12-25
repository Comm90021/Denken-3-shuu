import { memo, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, RefObject } from "react";
import { ArrowLeft, BookOpen, Eye, EyeOff, ClipboardPaste, GraduationCap, History, Layers, Link2, Pencil, Plus, Printer, Search, Sigma, Sparkles, Star, Trash2, X } from "lucide-react";
import MarkdownIt from "markdown-it";
import katex from "katex";
import "katex/dist/katex.min.css";
import "./notebook.css";
import type { Note } from "./model";
import Formula from "./Formula";
import InGhiChu from "./InGhiChu";

type ErrorKind = "khai-niem" | "cong-thuc" | "don-vi" | "tinh-toan" | "doc-de" | "quen" | "khac";

type Props = {
  notes: Note[];
  selected?: Note;
  open: (n: Note) => void;
  create: () => void;
  /** Mở lượt ôn thẻ; `due` là số thẻ đến hạn. */
  review: () => void;
  due: number;
  /** Chép câu hỏi của ghi chú rồi mở Gemini. */
  ask: (n: Note) => void;
  back: () => void;
  patch: (delta: Partial<Note>) => void;
  remove: () => void;
  link: () => void;
  error: (kind: ErrorKind) => void;
  hideBook: (on: boolean) => void;
  today: string;
};

const MARKS: { value: Note["mark"]; label: string; tone: string }[] = [
  { value: "?", label: "Chưa hiểu", tone: "ask" },
  { value: "!", label: "Quan trọng", tone: "key" },
  { value: "✓", label: "Đã hiểu", tone: "done" },
  { value: "•", label: "Ghi chú", tone: "plain" },
];
const SOURCES = ["Gemini", "Thầy", "Tự ghi"];
const CONFIDENCE = ["Chưa rõ", "Cần nhìn sách", "Tự giải thích được"];
const ERROR_KINDS: { value: ErrorKind; label: string }[] = [
  { value: "khai-niem", label: "Khái niệm" },
  { value: "cong-thuc", label: "Công thức" },
  { value: "don-vi", label: "Đơn vị" },
  { value: "tinh-toan", label: "Tính toán" },
  { value: "doc-de", label: "Đọc đề" },
  { value: "quen", label: "Quên" },
  { value: "khac", label: "Khác" },
];
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

/* ---------- Markdown và công thức ---------- */

const md = new MarkdownIt({ html: false, linkify: false, breaks: true });
const escapeHtml = md.utils.escapeHtml;

function renderMath(tex: string, display: boolean, raw: string): string {
  try {
    const html = katex.renderToString(tex.trim(), {
      displayMode: display,
      throwOnError: true,
      trust: false,
      strict: "ignore",
      maxSize: 20,
    });
    return display ? `<span class="nb-math-block">${html}</span>` : html;
  } catch {
    return `<code class="nb-math-raw" title="Công thức chưa đọc được, đang hiện nguyên văn">${escapeHtml(raw)}</code>`;
  }
}

function isEscaped(src: string, at: number): boolean {
  let slashes = 0;
  while (at - slashes > 0 && src[at - slashes - 1] === "\\") slashes++;
  return slashes % 2 === 1;
}

function findClose(src: string, close: string, from: number): number {
  let at = src.indexOf(close, from);
  while (at >= 0 && isEscaped(src, at)) at = src.indexOf(close, at + 1);
  return at;
}

// Dấu | trong công thức (như $|Z|$) không được cắt ô của bảng.
md.core.ruler.after("normalize", "nb_table_pipes", (state) => {
  let fence = "";
  state.src = state.src
    .split("\n")
    .map((line) => {
      const ticks = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
      if (ticks) {
        if (!fence) fence = ticks;
        else if (ticks[0] === fence[0] && ticks.length >= fence.length) fence = "";
        return line;
      }
      if (fence || !/^\s*\|.*\|\s*$/.test(line)) return line;
      return line.replace(/\$(?!\s)[^$]*[^$\s]\$|\\\(.+?\\\)/g, (math) => math.replace(/(?<!\\)\|/g, "\\|"));
    })
    .join("\n");
});

// Dán cả dòng LaTeX mà quên dấu $: nếu cả dòng đọc được như công thức thì hiện thành công thức.
md.core.ruler.after("nb_table_pipes", "nb_bare_math", (state) => {
  let fence = false;
  let block = false;
  state.src = state.src
    .split("\n")
    .map((line) => {
      if (/^\s*(`{3,}|~{3,})/.test(line)) fence = !fence;
      const inside = block;
      if ((line.match(/\$\$/g)?.length ?? 0) % 2) block = !block;
      if (/\\\[/.test(line)) block = true;
      if (/\\\]/.test(line)) block = false;
      if (fence || inside || block || !looksLikeMath(line)) return line;
      return `$$${line.trim()}$$`;
    })
    .join("\n");
});

function looksLikeMath(line: string): boolean {
  const text = line.trim();
  if (!/\\[a-zA-Z]{2,}/.test(text) || /[$`|]|\\[()[\]]|^\s*(#|>|[-*+]\s|\d+\.\s)/.test(text)) return false;
  // Còn từ ngữ thường (có dấu, chữ Nhật, hoặc hai từ liền nhau) thì đó là câu văn.
  const rest = text.replace(/\\(text|mathrm|textrm|operatorname)\s*\{[^}]*\}/g, " ").replace(/\\[a-zA-Z]+/g, " ");
  if (/[À-ỹ\u3040-\u30ff\u4e00-\u9fff]/.test(rest) || /[a-zA-Z]{2,}\s+[a-zA-Z]{2,}/.test(rest)) return false;
  try {
    katex.renderToString(text, { displayMode: true, throwOnError: true, strict: "ignore" });
    return true;
  } catch {
    return false;
  }
}

const hasMath = (text: string) => /\$[^$]+\$|\\\(|\\\[/.test(text) || text.split("\n").some(looksLikeMath);

// Khối $$...$$ và \[...\], kể cả khi bên trong có dòng trống.
md.block.ruler.before(
  "fence",
  "nb_math_block",
  (state, startLine, endLine, silent) => {
    if ((state.sCount[startLine] ?? 0) - state.blkIndent >= 4) return false;
    const start = (state.bMarks[startLine] ?? 0) + (state.tShift[startLine] ?? 0);
    const open = state.src.slice(start, start + 2);
    const close = open === "$$" ? "$$" : open === "\\[" ? "\\]" : "";
    if (!close) return false;

    const body: string[] = [];
    for (let line = startLine; line < endLine; line++) {
      const begin = (state.bMarks[line] ?? 0) + (state.tShift[line] ?? 0);
      const text = state.src.slice(line === startLine ? start + 2 : begin, state.eMarks[line]);
      if (line > startLine && text.trim() && (state.sCount[line] ?? 0) < state.blkIndent) return false;
      const at = findClose(text, close, 0);
      if (at < 0) {
        body.push(text);
        continue;
      }
      const tail = text.slice(at + 2).trim();
      if (!/^[.,;]?$/.test(tail)) return false;
      body.push(text.slice(0, at));
      if (!body.join("").trim()) return false;
      if (silent) return true;
      const token = state.push("nb_math", "math", 0);
      token.block = true;
      token.content = body.join("\n") + tail;
      token.markup = open + body.join("\n") + close + tail;
      token.meta = { display: true };
      token.map = [startLine, line + 1];
      state.line = line + 1;
      return true;
    }
    return false;
  },
  { alt: ["paragraph", "reference", "blockquote", "list"] },
);

md.inline.ruler.before("escape", "nb_math_inline", (state, silent) => {
  const { src, pos, posMax } = state;
  const two = src.slice(pos, pos + 2);
  let open: string;
  let close: string;
  if (two === "$$") open = close = "$$";
  else if (two === "\\[") [open, close] = ["\\[", "\\]"];
  else if (two === "\\(") [open, close] = ["\\(", "\\)"];
  else if (src[pos] === "$") open = close = "$";
  else return false;

  const from = pos + open.length;
  const end = findClose(src, close, from);
  const content = end < 0 ? "" : src.slice(from, end);
  let valid = content.trim() !== "" && end + close.length <= posMax;
  // Tránh nhầm số tiền hoặc dấu $ trong mã với công thức.
  if (open === "$" && (/^\s|\s$|`/.test(content) || /\d/.test(src[end + 1] ?? ""))) valid = false;

  if (!valid) {
    if (!silent) state.pending += open;
    state.pos = from;
    return true;
  }
  if (!silent) {
    const token = state.push("nb_math", "math", 0);
    token.content = content;
    token.markup = open + content + close;
    token.meta = { display: open === "$$" || open === "\\[" };
  }
  state.pos = end + close.length;
  return true;
});

md.renderer.rules.nb_math = (tokens, idx) => {
  const token = tokens[idx];
  if (!token) return "";
  return renderMath(token.content, Boolean((token.meta as { display?: boolean } | null)?.display), token.markup);
};
// Không tải ảnh từ xa, không mở liên kết từ nội dung được dán.
md.renderer.rules.image = (tokens, idx) => {
  const alt = tokens[idx]?.content;
  return `<span class="nb-md-image">Ảnh không tải${alt ? ` (${escapeHtml(alt)})` : ""}</span>`;
};
md.renderer.rules.link_open = (tokens, idx) =>
  `<span class="nb-md-link" title="${escapeHtml(String(tokens[idx]?.attrGet("href") ?? ""))}">`;
md.renderer.rules.link_close = () => "</span>";
md.renderer.rules.table_open = () => '<div class="nb-md-table" tabindex="0"><table>';
md.renderer.rules.table_close = () => "</table></div>";

export const Markdown = memo(function Markdown({ text }: { text: string }) {
  const html = useMemo(() => {
    try {
      return md.render(text);
    } catch {
      return `<pre>${escapeHtml(text)}</pre>`;
    }
  }, [text]);
  return <div className="nb-md" dangerouslySetInnerHTML={{ __html: html }} />;
});

/* ---------- Tiện ích ---------- */

function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function localDay(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso.slice(0, 10) : dayKey(date);
}

function fromDay(day: string, offset = 0): Date {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return new Date(y, m - 1, d + offset);
}

function dayLabel(day: string, today: string): string {
  if (day === today) return "Hôm nay";
  if (day === dayKey(fromDay(today, -1))) return "Hôm qua";
  const date = fromDay(day);
  if (Number.isNaN(date.getTime())) return "Không rõ ngày";
  return date.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
}

function fold(text: string): string {
  return text.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

function flat(text: string): string {
  return text.replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "").replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
}

export function noteTitle(note: Note): string {
  return note.title.trim() || flat(note.quote).slice(0, 70) || "Ghi chú chưa đặt tên";
}

function pageText(page: number): string {
  return page > 0 ? `tr. ${page}` : "chưa có";
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
}

function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let node = el?.parentElement ?? null; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
}

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Không đọc được ảnh"));
    reader.readAsDataURL(file);
  });
}

function MarkBadge({ mark }: { mark: Note["mark"] }) {
  const item = MARKS.find((m) => m.value === mark);
  return (
    <span className={`nb-mark nb-tone-${item?.tone ?? "plain"}`} role="img" aria-label={item?.label ?? "Ghi chú"}>
      {mark}
    </span>
  );
}

/* ---------- Danh sách ---------- */

type Filters = { query: string; book: string; ma: string; mark: Note["mark"] | ""; star: boolean; ask: boolean; last: boolean };
const NO_FILTERS: Filters = { query: "", book: "", ma: "", mark: "", star: false, ask: false, last: false };

type ListProps = {
  notes: Note[];
  open: (n: Note) => void;
  create: () => void;
  review: () => void;
  due: number;
  today: string;
  filters: Filters;
  setFilters: (next: Filters) => void;
  scrollTop: RefObject<number>;
};

function NoteList({ notes, open, create, review, due, today, filters, setFilters, scrollTop }: ListProps) {
  const root = useRef<HTMLElement>(null);
  const [printing, setPrinting] = useState(false);
  const [printed, setPrinted] = useState("");
  const set = (delta: Partial<Filters>) => setFilters({ ...filters, ...delta });

  useLayoutEffect(() => {
    const parent = scrollParent(root.current);
    if (parent) parent.scrollTop = scrollTop.current;
  }, [scrollTop]);

  const books = useMemo(() => unique(notes.map((n) => n.book)), [notes]);
  const lessons = useMemo(
    () => unique(notes.filter((n) => !filters.book || n.book === filters.book).map((n) => n.ma)),
    [notes, filters.book],
  );
  const lastDay = useMemo(
    () => notes.reduce((best, n) => {
      const day = localDay(n.created);
      return day < today && day > best ? day : best;
    }, ""),
    [notes, today],
  );

  const { groups, count } = useMemo(() => {
    const words = fold(filters.query).split(/\s+/).filter(Boolean);
    const found = notes
      .filter((n) => {
        if (filters.book && n.book !== filters.book) return false;
        if (filters.ma && n.ma !== filters.ma) return false;
        if (filters.mark && n.mark !== filters.mark) return false;
        if (filters.star && !n.star) return false;
        if (filters.ask && !n.ask) return false;
        if (filters.last && localDay(n.created) !== lastDay) return false;
        if (!words.length) return true;
        const text = fold([n.title, n.quote, n.thought, n.answer, n.mine, n.book, n.ma].join("\n"));
        return words.every((word) => text.includes(word));
      })
      .sort((a, b) => (Date.parse(b.created) || 0) - (Date.parse(a.created) || 0));
    const byDay = new Map<string, Note[]>();
    for (const note of found) {
      const day = localDay(note.created);
      const group = byDay.get(day);
      if (group) group.push(note);
      else byDay.set(day, [note]);
    }
    return { groups: [...byDay], count: found.length };
  }, [notes, filters, lastDay]);

  const filtering = Object.values(filters).some(Boolean);

  return (
    <section className="nb-root" ref={root} aria-label="Sổ tay">
      <header className="nb-list-head">
        <h2>Sổ tay</h2>
        <span className="nb-count" aria-live="polite">{filtering ? `${count} / ${notes.length}` : notes.length} ghi chú</span>
        <button type="button" className="nb-primary nb-create" data-action="create-note" onClick={create}><Plus size={15} aria-hidden />Ghi chú mới</button>
      </header>
      {notes.length > 0 && (
        <div className="nb-list-tools">
          <button type="button" className="nb-secondary" data-action="cards" onClick={review}><Layers size={15} aria-hidden />{due ? `Ôn ${due} thẻ đến hạn` : "Ôn thẻ"}</button>
          <button type="button" className="nb-secondary" data-action="print-notes" disabled={!count || printing} title="Lưu các ghi chú đang hiện thành PDF để in" onClick={() => { setPrinted(""); setPrinting(true); }}><Printer size={15} aria-hidden />{printing ? "Đang tạo PDF…" : `Xuất PDF${filtering ? ` (${count})` : ""}`}</button>
          {printed && <span className="nb-hint" role="status">{printed}</span>}
        </div>
      )}
      {printing && <InGhiChu notes={groups.flatMap(([, items]) => items)} today={today} done={(msg) => { setPrinting(false); setPrinted(msg); }} />}

      <div className="nb-filters">
        <label className="nb-search">
          <Search size={15} aria-hidden />
          <input type="search" value={filters.query} placeholder="Tìm trong sổ tay" aria-label="Tìm trong sổ tay" onChange={(e) => set({ query: e.target.value })} />
        </label>
        <div className="nb-selects">
          <select aria-label="Lọc theo môn" value={filters.book} onChange={(e) => set({ book: e.target.value, ma: "" })}>
            <option value="">Mọi môn</option>
            {books.map((book) => <option key={book}>{book}</option>)}
          </select>
          <select aria-label="Lọc theo bài" value={filters.ma} onChange={(e) => set({ ma: e.target.value })}>
            <option value="">Mọi bài</option>
            {lessons.map((ma) => <option key={ma}>{ma}</option>)}
          </select>
        </div>
        <div className="nb-chips">
          {MARKS.map((m) => (
            <button key={m.value} type="button" className={`nb-chip nb-chip-mark nb-tone-${m.tone}`} aria-pressed={filters.mark === m.value} aria-label={m.label} title={m.label} onClick={() => set({ mark: filters.mark === m.value ? "" : m.value })}>
              {m.value}
            </button>
          ))}
          <button type="button" className="nb-chip" aria-pressed={filters.star} onClick={() => set({ star: !filters.star })}><Star size={13} aria-hidden />Hay thi</button>
          <button type="button" className="nb-chip" aria-pressed={filters.ask} onClick={() => set({ ask: !filters.ask })}><GraduationCap size={14} aria-hidden />Chờ hỏi thầy</button>
          {(lastDay || filters.last) && (
            <button type="button" className="nb-chip" aria-pressed={filters.last} title={lastDay ? dayLabel(lastDay, today) : undefined} onClick={() => set({ last: !filters.last })}><History size={13} aria-hidden />Buổi trước</button>
          )}
          {filtering && <button type="button" className="nb-text-button" onClick={() => setFilters(NO_FILTERS)}>Bỏ lọc</button>}
        </div>
      </div>

      {groups.map(([day, items]) => (
        <section key={day} className="nb-day">
          <h3>{dayLabel(day, today)}</h3>
          <ul>
            {items.map((note) => {
              const excerpt = flat(note.mine || note.quote || note.thought || note.answer).slice(0, 220);
              return (
                <li key={note.id}>
                  <button
                    type="button"
                    className="nb-item"
                    onClick={() => {
                      scrollTop.current = scrollParent(root.current)?.scrollTop ?? 0;
                      open(note);
                    }}
                  >
                    <MarkBadge mark={note.mark} />
                    <span className="nb-item-body">
                      <span className="nb-item-title">
                        <span>{noteTitle(note)}</span>
                        {note.star && <Star size={14} className="nb-starred" role="img" aria-label="Hay thi" />}
                      </span>
                      {excerpt && <span className="nb-item-excerpt">{excerpt}</span>}
                      <span className="nb-item-meta">
                        <span>{[note.book, note.ma].filter(Boolean).join(" · ")}</span>
                        <span className="nb-page">JP {pageText(note.jp.page)}</span>
                        <span className="nb-page">VI {pageText(note.vi.page)}</span>
                        {note.ask && <span className="nb-waiting">Chờ hỏi thầy</span>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {!count && (
        <div className="nb-empty">
          <BookOpen size={26} aria-hidden />
          <p>{notes.length ? "Không có ghi chú nào khớp bộ lọc." : "Sổ tay còn trống. Bấm “Ghi chú mới”, hoặc bôi đen một đoạn trong sách."}</p>
        </div>
      )}
    </section>
  );
}

/* ---------- Một ghi chú ---------- */

type EditorProps = Omit<Props, "notes" | "selected" | "open" | "create" | "review" | "due" | "today"> & { note: Note };
type Draft = Pick<Note, "title" | "quote" | "thought" | "answer" | "mine">;

function NoteEditor({ note, ask, back, patch, remove, link, error, hideBook }: EditorProps) {
  const root = useRef<HTMLElement>(null);
  const alive = useRef(false);
  const images = useRef(note.images);
  const bookHidden = useRef(false);
  const hideBookRef = useRef(hideBook);

  // Bản nháp cục bộ giữ con trỏ và bộ gõ ổn định, mỗi thay đổi vẫn được lưu ngay.
  const [draft, setDraft] = useState<Draft>({ title: note.title, quote: note.quote, thought: note.thought, answer: note.answer, mine: note.mine });
  const [editing, setEditing] = useState(!note.answer.trim());
  const [trying, setTrying] = useState(false);
  const [covering, setCovering] = useState(false);
  const [zoomed, setZoomed] = useState(-1);
  const [removingImage, setRemovingImage] = useState(-1);
  const [deleting, setDeleting] = useState(false);
  const [kind, setKind] = useState<ErrorKind>("khai-niem");
  const [message, setMessage] = useState("");
  /** Ô nhận công thức đang soạn. */
  const [formula, setFormula] = useState<"" | "answer" | "mine">("");
  const answerBox = useRef<HTMLTextAreaElement>(null);
  const mineBox = useRef<HTMLTextAreaElement>(null);
  const preview = useDeferredValue(draft.answer);

  useEffect(() => { images.current = note.images; }, [note.images]);
  useEffect(() => { hideBookRef.current = hideBook; }, [hideBook]);
  useLayoutEffect(() => {
    const parent = scrollParent(root.current);
    if (parent) parent.scrollTop = 0;
  }, []);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (bookHidden.current) {
        bookHidden.current = false;
        hideBookRef.current(false);
      }
    };
  }, []);

  const write = (delta: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...delta }));
    patch(delta);
  };
  const insertFormula = (text: string, block: boolean) => {
    if (!formula) return;
    const el = (formula === "answer" ? answerBox : mineBox).current;
    const old = draft[formula];
    const from = el?.selectionStart ?? old.length, to = el?.selectionEnd ?? from;
    const before = old.slice(0, from), after = old.slice(to);
    const head = block ? (before && !before.endsWith("\n") ? "\n" : "") : (before && !/\s$/.test(before) ? " " : "");
    const tail = block ? (after.startsWith("\n") ? "" : "\n") : (after && !/^[\s.,;)]/.test(after) ? " " : "");
    write({ [formula]: before + head + text + tail + after });
    setFormula("");
    const caret = (before + head + text + tail).length;
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(caret, caret); });
  };
  /** Lấy chữ vừa chép ở Gemini, nối vào sau phần đã có chứ không ghi đè. */
  const pasteAnswer = async () => {
    try {
      const text = (await navigator.clipboard.readText()).replace(/\r\n?/g, "\n").trim();
      if (!alive.current) return;
      if (!text) { setMessage("Chưa có chữ nào vừa được chép."); return; }
      const old = draft.answer.trim();
      write({ answer: old ? `${old}\n\n${text}` : text });
      setMessage("");
    } catch {
      if (alive.current) setMessage("Chưa đọc được chữ vừa chép. Bấm vào ô lời giải rồi Ctrl+V nhé.");
    }
  };
  const formulaButton = (field: "answer" | "mine") => (
    <button type="button" className="nb-secondary nb-formula-open" data-action={`formula-${field}`} aria-expanded={formula === field}
      onClick={() => setFormula(formula === field ? "" : field)}>
      <Sigma size={15} aria-hidden />Chèn công thức
    </button>
  );
  const coverBook = (on: boolean) => {
    if (bookHidden.current === on) return;
    bookHidden.current = on;
    setCovering(on);
    hideBook(on);
  };
  const reveal = () => {
    setTrying(false);
    coverBook(false);
  };

  const pasteImages = async (event: ClipboardEvent<HTMLElement>) => {
    const files = [...event.clipboardData.files].filter((f) => /^image\/(png|jpeg|gif|webp)$/.test(f.type));
    if (!files.length) return;
    // Word và Excel gửi kèm ảnh chụp của chữ, khi đó ưu tiên chữ cho ô nhập.
    const inField = event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement;
    if (inField && event.clipboardData.getData("text/plain")) return;
    event.preventDefault();
    const accepted = files.filter((f) => f.size <= MAX_IMAGE_BYTES);
    setMessage(accepted.length < files.length ? "Ảnh lớn hơn 6 MB nên chưa được thêm." : "");
    if (!accepted.length) return;
    try {
      const added = await Promise.all(accepted.map(readImage));
      if (!alive.current) return;
      const next = [...images.current, ...added];
      images.current = next;
      patch({ images: next });
    } catch {
      if (alive.current) setMessage("Chưa đọc được ảnh vừa dán. Bạn thử chép lại ảnh nhé.");
    }
  };
  const dropImage = (index: number) => {
    const next = images.current.filter((_, i) => i !== index);
    images.current = next;
    patch({ images: next });
    setRemovingImage(-1);
    setZoomed(-1);
  };

  const hasAnswer = Boolean(draft.answer.trim());

  return (
    <article className="nb-root nb-note" ref={root} tabIndex={-1} aria-label={noteTitle({ ...note, ...draft })} onPaste={(e) => void pasteImages(e)}>
      <header className="nb-bar">
        <button type="button" className="nb-back" onClick={back}><ArrowLeft size={16} aria-hidden />Sổ tay</button>
        <div className="nb-bar-tools">
          <div className="nb-marks" role="group" aria-label="Dấu ghi chú">
            {MARKS.map((m) => (
              <button key={m.value} type="button" className={`nb-tone-${m.tone}`} aria-pressed={note.mark === m.value} aria-label={m.label} title={m.label} onClick={() => patch({ mark: note.mark === m.value ? "•" : m.value })}>
                {m.value}
              </button>
            ))}
          </div>
          <button type="button" className="nb-icon nb-icon-star" aria-pressed={note.star} aria-label="Hay thi" title="Hay thi" onClick={() => patch({ star: !note.star })}><Star size={17} aria-hidden /></button>
          <button type="button" className="nb-icon" aria-pressed={note.ask} aria-label="Cần hỏi thầy" title="Cần hỏi thầy" onClick={() => patch({ ask: !note.ask })}><GraduationCap size={18} aria-hidden /></button>
          <button type="button" className="nb-mode" onClick={() => { reveal(); setEditing(!editing); }}>
            {editing ? <><Eye size={15} aria-hidden />Đọc</> : <><Pencil size={14} aria-hidden />Sửa</>}
          </button>
        </div>
      </header>

      <div className="nb-heading">
        <textarea className="nb-title" rows={1} value={draft.title} placeholder="Đặt tên cho ghi chú" aria-label="Tên ghi chú" onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.preventDefault(); }} onChange={(e) => write({ title: e.target.value.replace(/\n/g, " ") })} />
        <div className="nb-meta">
          <span>{[note.book, note.ma].filter(Boolean).join(" · ")}</span>
          <span className="nb-page">JP {pageText(note.jp.page)}</span>
          <span className="nb-page">VI {pageText(note.vi.page)}</span>
          <button type="button" className="nb-text-button" title={note.linked ? "Bấm để ghép lại hai đoạn" : "Nối đoạn tiếng Nhật với đoạn tiếng Việt"} onClick={link}>
            <Link2 size={14} aria-hidden />{note.linked ? "Đã ghép đoạn" : "Ghép đúng đoạn"}
          </button>
        </div>
      </div>

      {editing ? (
        <label className="nb-field">
          <span>Đoạn trong sách</span>
          <textarea className="nb-input nb-input-quote" rows={2} value={draft.quote} onChange={(e) => write({ quote: e.target.value })} />
        </label>
      ) : (
        draft.quote.trim() && <blockquote className="nb-quote">{hasMath(draft.quote) ? <Markdown text={draft.quote} /> : <span>{draft.quote}</span>}</blockquote>
      )}

      {editing ? (
        <label className="nb-field">
          <span>Mình đoán ban đầu</span>
          <textarea className="nb-input" rows={2} value={draft.thought} placeholder="Trước khi xem lời giải, mình nghĩ là…" onChange={(e) => write({ thought: e.target.value })} />
        </label>
      ) : (
        draft.thought.trim() && (
          <section className="nb-thought">
            <h3>Mình đoán ban đầu</h3>
            {hasMath(draft.thought) ? <Markdown text={draft.thought} /> : <p>{draft.thought}</p>}
          </section>
        )
      )}

      {trying ? (
        <section className="nb-try" aria-live="polite">
          <h3>Thử giải thích</h3>
          <p>Nói lại thành lời như đang giảng cho một người bạn. Bí chỗ nào thì nhớ chỗ đó, rồi hãy mở lời giải.</p>
          <label className="nb-check">
            <input type="checkbox" checked={covering} onChange={(e) => coverBook(e.target.checked)} />
            Che cả trang sách
          </label>
          <button type="button" className="nb-primary" autoFocus onClick={reveal}><Eye size={16} aria-hidden />Xem lời giải</button>
        </section>
      ) : (
        <>
          <section className="nb-answer">
            <div className="nb-section-head">
              <h3>Lời giải</h3>
              {editing ? (
                <div className="nb-segment" role="group" aria-label="Nguồn lời giải">
                  {SOURCES.map((source) => (
                    <button key={source} type="button" aria-pressed={note.source === source} onClick={() => patch({ source })}>{source}</button>
                  ))}
                </div>
              ) : (
                note.source && <span className="nb-source">{note.source}</span>
              )}
              {!editing && hasAnswer && (
                <button type="button" className="nb-try-button" onClick={() => setTrying(true)}><EyeOff size={14} aria-hidden />Thử giải thích</button>
              )}
            </div>
            {editing && (
              <>
                <textarea ref={answerBox} className="nb-input nb-input-answer" rows={6} spellCheck={false} value={draft.answer} aria-label="Lời giải nguyên văn" placeholder={"Dán câu trả lời của Gemini vào đây.\nCông thức LaTeX như $E=\\frac{F}{S}$ tự hiện đẹp ở phần Xem trước."} onChange={(e) => write({ answer: e.target.value })} />
                <div className="nb-answer-tools">
                  <button type="button" className="nb-secondary nb-formula-open" data-action="paste-answer" onClick={() => void pasteAnswer()}><ClipboardPaste size={15} aria-hidden />Dán lời giải</button>
                  {formulaButton("answer")}
                  <button type="button" className="nb-secondary nb-formula-open" data-action="note-gemini" title="Chép đoạn trong sách kèm câu hỏi rồi mở Gemini" onClick={() => ask({ ...note, ...draft })}><Sparkles size={15} aria-hidden />Hỏi Gemini</button>
                </div>
                {formula === "answer" && <Formula insert={insertFormula} close={() => setFormula("")} />}
                <p className="nb-hint">Dán ảnh bằng Ctrl+V ở bất kỳ ô nào.</p>
              </>
            )}
            {hasAnswer ? (
              <div className={editing ? "nb-preview" : undefined}>
                {editing && <h4>Xem trước</h4>}
                <Markdown text={preview} />
              </div>
            ) : (
              !editing && <button type="button" className="nb-text-button" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden />Thêm lời giải</button>
            )}
          </section>

          {message && <p className="nb-message" role="status">{message}</p>}

          {note.images.length > 0 && (
            <section className="nb-images" aria-label="Ảnh đính kèm">
              {note.images.map((src, index) => (
                <figure key={`${index}-${src.length}`} className={zoomed === index ? "nb-zoomed" : undefined}>
                  <button type="button" className="nb-image" aria-expanded={zoomed === index} aria-label={`${zoomed === index ? "Thu nhỏ" : "Phóng to"} ảnh ${index + 1}`} onClick={() => setZoomed(zoomed === index ? -1 : index)}>
                    {src.startsWith("data:image/") ? <img src={src} alt={`Ảnh đính kèm ${index + 1}`} /> : <span>Ảnh không hợp lệ</span>}
                  </button>
                  {removingImage === index ? (
                    <figcaption className="nb-confirm">
                      <span>Xóa ảnh này?</span>
                      <button type="button" className="nb-danger" onClick={() => dropImage(index)}>Xóa</button>
                      <button type="button" autoFocus onClick={() => setRemovingImage(-1)}>Giữ lại</button>
                    </figcaption>
                  ) : (
                    <button type="button" className="nb-image-remove" aria-label={`Xóa ảnh ${index + 1}`} title="Xóa ảnh" onClick={() => setRemovingImage(index)}><X size={14} aria-hidden /></button>
                  )}
                </figure>
              ))}
            </section>
          )}

          {hasAnswer && !editing && (
            <section className="nb-confidence" role="group" aria-label="Mức hiểu của mình">
              {CONFIDENCE.map((level) => (
                <button key={level} type="button" aria-pressed={note.confidence === level} onClick={() => patch({ confidence: note.confidence === level ? "" : level })}>{level}</button>
              ))}
            </section>
          )}

          <div className="nb-field nb-mine">
            <span>Mình ghi lại</span>
            <textarea ref={mineBox} aria-label="Mình ghi lại" className="nb-input" rows={2} value={draft.mine} placeholder="Điều muốn nhớ, bằng lời của mình" onChange={(e) => write({ mine: e.target.value })} />
            {formulaButton("mine")}
            {formula === "mine" && <Formula insert={insertFormula} close={() => setFormula("")} />}
            {hasMath(draft.mine) && <div className="nb-preview"><Markdown text={draft.mine} /></div>}
          </div>
        </>
      )}

      <details className="nb-more">
        <summary>Thêm thao tác</summary>
        <div className="nb-more-body">
          {note.errorId ? (
            <p className="nb-hint">Ghi chú này đã có trong Sổ lỗi.</p>
          ) : (
            <div className="nb-error-row">
              <select aria-label="Loại lỗi" value={kind} onChange={(e) => setKind(e.target.value as ErrorKind)}>
                {ERROR_KINDS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
              <button type="button" className="nb-secondary" onClick={() => error(kind)}>Thêm vào Sổ lỗi</button>
            </div>
          )}
          {deleting ? (
            <div className="nb-confirm" role="group" aria-label="Xác nhận xóa ghi chú">
              <span>Xóa hẳn ghi chú này?</span>
              <button type="button" className="nb-danger" onClick={remove}>Xóa ghi chú</button>
              <button type="button" autoFocus onClick={() => setDeleting(false)}>Giữ lại</button>
            </div>
          ) : (
            <button type="button" className="nb-text-button nb-delete" onClick={() => setDeleting(true)}><Trash2 size={14} aria-hidden />Xóa ghi chú</button>
          )}
        </div>
      </details>
    </article>
  );
}

export default function Notebook({ notes, selected, open, create, review, due, today, ...actions }: Props) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const listScroll = useRef(0);

  if (selected) return <NoteEditor key={selected.id} note={selected} {...actions} />;
  return <NoteList notes={notes} open={open} create={create} review={review} due={due} today={today} filters={filters} setFilters={setFilters} scrollTop={listScroll} />;
}
