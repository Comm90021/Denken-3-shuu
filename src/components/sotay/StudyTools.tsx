import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, ChevronDown, Copy, Lightbulb, Search, X } from "lucide-react";
import type { Note } from "./model";
import { day } from "./model";
import "./study-tools.css";

type Props = {
  ma: string;
  book: string;
  journal: Record<string, string>;
  save: (k: string, v: string) => void;
  notes: Note[];
  errors: string[];
  open: (n: Note) => void;
  lesson: () => void;
  go: (ma: string, page: number, y: number) => void;
  query: string;
};

/* ---------- Chủ đề đang vướng và đã tự giảng được ---------- */

/** Phải khớp các mức hiểu trong Notebook.tsx. */
const UNCLEAR = "Chưa rõ";
const NEEDS_BOOK = "Cần nhìn sách";
const EXPLAINED = "Tự giải thích được";

/** Phải khớp mã câu hỏi trong K01.tsx. */
const K01_TOPICS = [
  { id: "q1", title: "Dòng tải", ask: "Tải ở thứ cấp lấy thêm dòng. Vì sao dòng sơ cấp cũng tăng?" },
  { id: "q2", title: "Hệ số a²", ask: "Vì sao quy đổi trở kháng sang sơ cấp phải nhân a², không phải a?" },
  { id: "q3", title: "Rò và bão hòa", ask: "Điện kháng tản và dòng từ hóa khi lõi bão hòa khác nhau ở đâu?" },
];

/** rank càng nhỏ càng nên xem trước. */
type Topic = { id: string; title: string; reason: string; rank: number; at: number; note?: Note; ask?: string };

function noteTitle(n: Note): string {
  return n.title.trim() || n.quote.replace(/\s+/g, " ").trim().slice(0, 70) || "Ghi chú chưa đặt tên";
}

function weakNote(n: Note): Topic | null {
  const at = Date.parse(n.updated) || 0;
  const topic = (rank: number, reason: string): Topic => ({ id: n.id, title: noteTitle(n), note: n, at, rank, reason });
  if (n.ask) return topic(0, "Cần hỏi thêm");
  if (n.confidence === UNCLEAR) return topic(1, UNCLEAR);
  if (n.confidence === NEEDS_BOOK) return topic(3, NEEDS_BOOK);
  if (!n.confidence && n.mark === "?") return topic(2, "Đánh dấu chưa hiểu");
  return null;
}

const byPriority = (a: Topic, b: Topic) => a.rank - b.rank || a.at - b.at;

function collect(ma: string, book: string, notes: Note[], journal: Record<string, string>) {
  const weak: Topic[] = [];
  const sure: Topic[] = [];
  const elsewhere: Topic[] = [];
  for (const n of notes) {
    const topic = weakNote(n);
    if (n.ma !== ma || n.book !== book) {
      if (n.ask && topic) elsewhere.push({ ...topic, rank: n.book === book ? 0 : 1 });
    } else if (topic) weak.push(topic);
    else if (n.confidence === EXPLAINED) sure.push({ id: n.id, title: noteTitle(n), note: n, at: 0, rank: 9, reason: EXPLAINED });
  }
  if (ma === "K01") {
    for (const q of K01_TOPICS) {
      const level = journal[`k01:${q.id}:confidence`];
      const base = { id: `k01-${q.id}`, title: q.title, ask: q.ask, at: 0 };
      if (level === "on") weak.push({ ...base, rank: 1, reason: "Cần ôn lại" });
      else if (level === "tam") weak.push({ ...base, rank: 3, reason: "Tạm ổn" });
      else if (level === "chac") sure.push({ ...base, rank: 9, reason: "Tự giảng được" });
    }
  }
  weak.sort(byPriority);
  elsewhere.sort(byPriority);
  return { weak, sure, elsewhere };
}

/* ---------- Dữ liệu buổi học ---------- */

type Draft = { goal: string; take: string; noteId: string };
type Session = Draft & { key: string; date: string; ma: string; weak: string[]; sure: string[] };

const SESSION = "stu:buoi:";
const draftKey = (ma: string) => `stu:nhap:${ma}`;
const EMPTY: Draft = { goal: "", take: "", noteId: "" };

function readObject(raw: string | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}
function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}
function readDraft(raw: string | undefined): Draft | null {
  const r = readObject(raw);
  return r && { goal: str(r.goal), take: str(r.take), noteId: str(r.noteId) };
}

function readSessions(journal: Record<string, string>): Session[] {
  return Object.entries(journal)
    .flatMap(([key, raw]) => {
      const match = /^stu:buoi:(\d{4}-\d{2}-\d{2}):(.+)$/.exec(key);
      const r = match && readObject(raw);
      if (!match || !r) return [];
      return [{
        key, date: match[1] ?? "", ma: match[2] ?? "",
        goal: str(r.goal), take: str(r.take), noteId: str(r.noteId),
        weak: strings(r.weak), sure: strings(r.sure),
      }];
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.ma.localeCompare(b.ma));
}

function dateLabel(date: string, today: string): string {
  if (date === today) return "Hôm nay";
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
}

/* ---------- Mảnh dùng chung ---------- */

function TopicList({ topics, onPick }: { topics: Topic[]; onPick: (t: Topic) => void }) {
  const [all, setAll] = useState(false);
  const shown = all ? topics : topics.slice(0, 4);
  return (
    <>
      <ul className="stu-topics">
        {shown.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => onPick(t)}>
              <span>{t.title}</span>
              <small>{t.reason}</small>
            </button>
          </li>
        ))}
      </ul>
      {topics.length > 4 && (
        <button type="button" className="stu-link" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Thu gọn" : `Xem cả ${topics.length}`}
        </button>
      )}
    </>
  );
}

/* ---------- Chốt buổi ---------- */

function CloseSession({ ma, journal, save, notes, weak, sure, sessions, today }: Pick<Props, "ma" | "journal" | "save" | "notes"> & {
  weak: Topic[]; sure: Topic[]; sessions: Session[]; today: string;
}) {
  const id = useId();
  const done = sessions.find((s) => s.ma === ma && s.date === today);
  const previous = sessions.find((s) => s.ma === ma && s.date < today && s.goal);
  const [draft, setDraft] = useState<Draft>(() =>
    readDraft(journal[draftKey(ma)]) ?? (done ? { goal: done.goal, take: done.take, noteId: done.noteId } : EMPTY));
  const [message, setMessage] = useState("");
  const linked = notes.find((n) => n.id === draft.noteId);

  // Giữ bản nháp để mở ghi chú rồi quay lại không mất chữ. Lịch sử chỉ ghi khi bấm Chốt buổi.
  const change = (delta: Partial<Draft>) => {
    const next = { ...draft, ...delta };
    if (!next.goal.trim()) next.noteId = "";
    setDraft(next);
    setMessage("");
    save(draftKey(ma), next.goal || next.take ? JSON.stringify(next) : "");
  };
  const finish = () => {
    // Một khóa cho mỗi bài trong ngày: chốt lại thì cập nhật, không sinh thêm buổi.
    save(`${SESSION}${day()}:${ma}`, JSON.stringify({
      goal: draft.goal.trim(), take: draft.take.trim(), noteId: draft.noteId,
      weak: weak.map((t) => t.title), sure: sure.map((t) => t.title),
    }));
    save(draftKey(ma), "");
    setMessage(done ? "Đã cập nhật buổi hôm nay." : "Đã chốt buổi.");
  };

  return (
    <section className="stu-section">
      <h3>Khép lại buổi học</h3>
      {previous && <p className="stu-muted">Mục tiêu lần trước: {previous.goal}</p>}
      <label className="stu-label" htmlFor={`${id}-take`}>Một điều mang về</label>
      <textarea id={`${id}-take`} rows={2} value={draft.take} placeholder="Hôm nay mình hiểu ra rằng…" onChange={(e) => change({ take: e.target.value })} />
      <label className="stu-label" htmlFor={`${id}-goal`}>Một mục tiêu cho lần tới</label>
      <input id={`${id}-goal`} type="text" autoComplete="off" value={draft.goal} placeholder="Nhỏ thôi, vừa sức là được" onChange={(e) => change({ goal: e.target.value })} />
      {!draft.goal && weak.length > 0 && (
        <div className="stu-chips" role="group" aria-label="Gợi ý mục tiêu">
          {weak.slice(0, 2).map((t) => (
            <button key={t.id} type="button" onClick={() => change({ goal: `Tự giảng lại: ${t.title}`, noteId: t.note?.id ?? "" })}>
              Tự giảng lại: {t.title}
            </button>
          ))}
        </div>
      )}
      {linked && (
        <p className="stu-linked">
          <span>Gắn với ghi chú: {noteTitle(linked)}</span>
          <button type="button" className="stu-icon" aria-label="Bỏ gắn ghi chú" title="Bỏ gắn ghi chú" onClick={() => change({ noteId: "" })}><X size={14} aria-hidden /></button>
        </p>
      )}
      <div className="stu-actions">
        <button type="button" className="stu-primary" onClick={finish}>{done ? "Cập nhật buổi này" : "Chốt buổi"}</button>
        <span role="status" className="stu-muted">{message}</span>
      </div>
    </section>
  );
}

function SessionHistory({ sessions, notes, open, today }: Pick<Props, "notes" | "open"> & { sessions: Session[]; today: string }) {
  const [all, setAll] = useState(false);
  const days = useMemo(() => {
    const map = new Map<string, Session[]>();
    for (const s of sessions) {
      const group = map.get(s.date);
      if (group) group.push(s);
      else map.set(s.date, [s]);
    }
    return [...map];
  }, [sessions]);

  return (
    <details className="stu-fold">
      <summary><span>Các buổi đã chốt</span><small>{days.length ? `${days.length} ngày` : "chưa có"}</small><ChevronDown size={17} aria-hidden /></summary>
      <div className="stu-fold-body">
        <p className="stu-muted">Chỉ hiện ngày bạn chốt. Ngày nghỉ không tính là bỏ lỡ.</p>
        {(all ? days : days.slice(0, 4)).map(([date, items]) => (
          <section key={date} className="stu-day">
            <h4>{dateLabel(date, today)}</h4>
            {items.map((s) => {
              const note = notes.find((n) => n.id === s.noteId);
              return (
                <div key={s.key} className="stu-session">
                  <p><strong>{s.ma}</strong> · tự giảng được {s.sure.length} · đang vướng {s.weak.length}</p>
                  {s.take && <p>Mang về: {s.take}</p>}
                  {s.goal && <p>Mục tiêu: {s.goal}</p>}
                  {s.weak.length > 0 && (
                    <p className="stu-muted">Lúc đó còn vướng: {s.weak.slice(0, 3).join("; ")}{s.weak.length > 3 && ` và ${s.weak.length - 3} ý khác`}</p>
                  )}
                  {note && (
                    <button type="button" className="stu-link" onClick={() => open(note)}>
                      Mở lại “{noteTitle(note)}” <ArrowRight size={14} aria-hidden />
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        ))}
        {days.length > 4 && (
          <button type="button" className="stu-link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? "Thu gọn" : "Xem các ngày trước"}
          </button>
        )}
      </div>
    </details>
  );
}

/* ---------- K25: ngoài đời và vì sao ---------- */

const LIGHT = [
  { ja: "光度", vi: "Cường độ sáng", unit: "cd", text: "Nguồn phát mạnh đến đâu về một hướng: quang thông trên mỗi đơn vị góc khối.", page: 256, y: 0.371, ref: "(6·5)" },
  { ja: "照度", vi: "Độ rọi", unit: "lx", text: "Mặt được chiếu nhận bao nhiêu quang thông trên mỗi mét vuông.", page: 256, y: 0.712, ref: "(6·7)" },
  { ja: "輝度", vi: "Độ chói", unit: "cd/m²", text: "Bề mặt sáng đến đâu khi nhìn từ một hướng, tính theo diện tích nhìn thấy từ hướng đó.", page: 257, y: 0.139, ref: "(6·9)" },
];

function Lighting({ go }: Pick<Props, "go">) {
  return (
    <details className="stu-fold">
      <summary><Lightbulb size={17} aria-hidden /><span>Ngoài đời và vì sao</span><small>cùng ánh sáng, khác diện tích</small><ChevronDown size={17} aria-hidden /></summary>
      <div className="stu-fold-body">
        <p>Giả sử đúng 1.200 lm chiếu tới mặt bàn. Trải ra diện tích gấp đôi thì độ rọi trung bình còn một nửa.</p>
        <svg className="stu-light" viewBox="0 0 320 132" role="img" aria-label="1.200 lumen trên 4 mét vuông cho trung bình 300 lux, trên 8 mét vuông cho trung bình 150 lux">
          <rect x="50" y="34" width="60" height="60" rx="3" className="stu-light-strong" />
          <rect x="198" y="9" width="85" height="85" rx="3" className="stu-light-soft" />
          <text x="80" y="69">4 m²</text>
          <text x="240.5" y="56">8 m²</text>
          <text x="80" y="118">1.200 ÷ 4 = 300 lx</text>
          <text x="240.5" y="118">1.200 ÷ 8 = 150 lx</text>
        </svg>
        <p className="stu-muted">Đây là phần quang thông thực sự tới mặt bàn, không phải số lumen ghi trên bóng. Từng điểm trên bàn vẫn có thể sáng hơn hoặc tối hơn mức trung bình.</p>
        <dl className="stu-light-terms">
          {LIGHT.map((t) => (
            <div key={t.ja}>
              <dt><span lang="ja">{t.ja}</span> {t.vi} <small>{t.unit}</small></dt>
              <dd>
                {t.text}
                <button type="button" className="stu-link" onClick={() => go("K25", t.page, t.y)}><BookOpen size={14} aria-hidden /> Công thức {t.ref}, tr. {t.page}</button>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}

/* ---------- Từ điển nhỏ ---------- */

/** Chữ Nhật, cách đọc, nghĩa. Nhiều cách gọi tiếng Việt thì ngăn bằng " / ". */
const TERMS: readonly (readonly [ja: string, kana: string, vi: string])[] = [
  ["変圧器", "へんあつき", "máy biến áp"],
  ["単相変圧器", "たんそうへんあつき", "máy biến áp một pha"],
  ["鉄心", "てっしん", "lõi thép"],
  ["成層鉄心", "せいそうてっしん", "lõi thép ghép lá"],
  ["巻線", "まきせん", "dây quấn / cuộn dây"],
  ["一次巻線", "いちじまきせん", "cuộn sơ cấp"],
  ["二次巻線", "にじまきせん", "cuộn thứ cấp"],
  ["巻数", "まきすう", "số vòng dây"],
  ["巻数比", "まきすうひ", "tỉ số vòng dây"],
  ["変圧比", "へんあつひ", "tỉ số biến áp"],
  ["一次電圧", "いちじでんあつ", "điện áp sơ cấp"],
  ["二次電圧", "にじでんあつ", "điện áp thứ cấp"],
  ["一次電流", "いちじでんりゅう", "dòng điện sơ cấp"],
  ["二次電流", "にじでんりゅう", "dòng điện thứ cấp"],
  ["磁束", "じそく", "từ thông"],
  ["主磁束", "しゅじそく", "từ thông chính"],
  ["漏れ磁束", "もれじそく", "từ thông rò / từ thông tản"],
  ["漏れリアクタンス", "もれリアクタンス", "điện kháng rò / điện kháng tản"],
  ["励磁電流", "れいじでんりゅう", "dòng điện kích từ / dòng kích từ"],
  ["磁気飽和", "じきほうわ", "bão hòa từ"],
  ["誘導起電力", "ゆうどうきでんりょく", "sức điện động cảm ứng"],
  ["鉄損", "てっそん", "tổn hao sắt"],
  ["銅損", "どうそん", "tổn hao đồng"],
  ["ヒステリシス損", "ヒステリシスそん", "tổn hao từ trễ"],
  ["渦電流損", "うずでんりゅうそん", "tổn hao dòng điện xoáy / tổn hao dòng xoáy"],
  ["等価回路", "とうかかいろ", "mạch tương đương"],
  ["換算", "かんさん", "quy đổi"],
  ["無負荷", "むふか", "không tải"],
  ["定格", "ていかく", "định mức"],
  ["効率", "こうりつ", "hiệu suất"],

  ["照明", "しょうめい", "chiếu sáng"],
  ["光源", "こうげん", "nguồn sáng"],
  ["点光源", "てんこうげん", "nguồn sáng điểm"],
  ["光束", "こうそく", "quang thông (lm)"],
  ["光度", "こうど", "cường độ sáng (cd)"],
  ["照度", "しょうど", "độ rọi (lx)"],
  ["平均照度", "へいきんしょうど", "độ rọi trung bình"],
  ["法線照度", "ほうせんしょうど", "độ rọi pháp tuyến"],
  ["水平面照度", "すいへいめんしょうど", "độ rọi trên mặt phẳng ngang"],
  ["輝度", "きど", "độ chói (cd/m²)"],
  ["光束発散度", "こうそくはっさんど", "độ trưng (lm/m²)"],
  ["立体角", "りったいかく", "góc khối (sr)"],
  ["照明率", "しょうめいりつ", "hệ số sử dụng quang thông"],
  ["保守率", "ほしゅりつ", "hệ số duy trì"],
  ["反射率", "はんしゃりつ", "hệ số phản xạ"],
  ["透過率", "とうかりつ", "hệ số truyền qua"],
  ["発光効率", "はっこうこうりつ", "hiệu suất phát sáng (lm/W)"],

  ["電圧", "でんあつ", "điện áp"],
  ["電流", "でんりゅう", "dòng điện"],
  ["抵抗", "ていこう", "điện trở"],
  ["起電力", "きでんりょく", "sức điện động"],
  ["電源", "でんげん", "nguồn điện"],
  ["負荷", "ふか", "tải / phụ tải"],
  ["直流", "ちょくりゅう", "dòng điện một chiều"],
  ["交流", "こうりゅう", "dòng điện xoay chiều"],
  ["三相交流", "さんそうこうりゅう", "dòng điện xoay chiều ba pha"],
  ["直列", "ちょくれつ", "nối tiếp"],
  ["並列", "へいれつ", "song song"],
  ["周波数", "しゅうはすう", "tần số"],
  ["実効値", "じっこうち", "giá trị hiệu dụng"],
  ["最大値", "さいだいち", "giá trị cực đại"],
  ["位相差", "いそうさ", "độ lệch pha"],
  ["インピーダンス", "", "trở kháng / tổng trở"],
  ["リアクタンス", "", "điện kháng"],
  ["静電容量", "せいでんようりょう", "điện dung"],
  ["自己インダクタンス", "じこインダクタンス", "hệ số tự cảm / độ tự cảm"],
  ["電磁誘導", "でんじゆうどう", "cảm ứng điện từ"],
  ["電力", "でんりょく", "công suất điện"],
  ["電力量", "でんりょくりょう", "điện năng"],
  ["有効電力", "ゆうこうでんりょく", "công suất tác dụng"],
  ["無効電力", "むこうでんりょく", "công suất phản kháng"],
  ["皮相電力", "ひそうでんりょく", "công suất biểu kiến"],
  ["力率", "りきりつ", "hệ số công suất"],
  ["短絡", "たんらく", "ngắn mạch"],
  ["接地", "せっち", "nối đất"],
  ["絶縁", "ぜつえん", "cách điện"],
];

const words = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const compact = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const hiragana = (s: string) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const INDEX = TERMS.map(([ja, kana, vi]) => {
  const plain = words(vi);
  return {
    ja, kana, vi,
    reading: hiragana(kana || ja),
    vi1: ` ${plain} `,
    vi0: ` ${fold(plain)} `,
    // Bỏ phần đơn vị trong ngoặc để tìm được cụm từ nằm trong một câu.
    phrases: vi.split(" / ").map((p) => words(p.replace(/\s*\(.*\)/, ""))),
  };
});

/** Tìm theo một phần của từ, hoặc tìm các từ nằm trong câu được chọn. */
function lookup(query: string) {
  const c = compact(query);
  if (!c) return INDEX;
  const h = hiragana(c);
  const text = words(query);
  const parts = text.split(" ").filter(Boolean);
  const sentence = ` ${text} `;
  const found: { entry: (typeof INDEX)[number]; at: number }[] = [];
  for (const entry of INDEX) {
    const inJa = c.indexOf(entry.ja);
    const inVi = Math.max(-1, ...entry.phrases.map((p) => sentence.indexOf(` ${p} `)));
    // Gõ có dấu thì so đúng dấu; gõ không dấu thì bỏ dấu cả hai bên.
    const partial = entry.ja.includes(c) || entry.reading.includes(h)
      || (parts.length > 0 && parts.every((w) => (fold(w) === w ? entry.vi0 : entry.vi1).includes(` ${w}`)));
    if (inJa >= 0) found.push({ entry, at: inJa });
    else if (partial) found.push({ entry, at: 0 });
    else if (inVi >= 0) found.push({ entry, at: inVi });
  }
  // Theo thứ tự xuất hiện trong câu; cùng chỗ thì cụm dài trước. Tìm từ lẻ thì từ ngắn trước.
  const isSentence = found.some((f) => c.includes(f.entry.ja) && c !== f.entry.ja);
  return found
    .sort((a, b) => a.at - b.at || (isSentence ? b.entry.ja.length - a.entry.ja.length : a.entry.ja.length - b.entry.ja.length))
    .map((f) => f.entry);
}

function CopyButton({ text, label, copied, onCopy }: { text: string; label: string; copied: boolean; onCopy: (text: string) => void }) {
  return (
    <button type="button" className="stu-icon" aria-label={`${label}: ${text}`} title={label} onClick={() => onCopy(text)}>
      {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
    </button>
  );
}

function Glossary({ query }: Pick<Props, "query">) {
  const root = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(Boolean(query.trim()));
  const [text, setText] = useState(query);
  const [seen, setSeen] = useState(query);
  const [copied, setCopied] = useState("");
  const [message, setMessage] = useState("");

  if (seen !== query) {
    setSeen(query);
    setText(query);
    if (query.trim()) setOpen(true);
  }
  useEffect(() => {
    if (query.trim()) root.current?.scrollIntoView({ block: "start" });
  }, [query]);

  const results = useMemo(() => lookup(text), [text]);
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setMessage(`Đã chép: ${value}`);
    } catch {
      setCopied("");
      setMessage("Chưa chép được. Bạn có thể bôi đen rồi nhấn Ctrl+C.");
    }
  };

  return (
    <details className="stu-fold" ref={root} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary><span>Từ điển nhỏ</span><small>{TERMS.length} từ Nhật – Việt</small><ChevronDown size={17} aria-hidden /></summary>
      <div className="stu-fold-body">
        <div className="stu-search">
          <Search size={16} aria-hidden />
          <input type="search" value={text} aria-label="Tìm trong từ điển" placeholder="Chữ Nhật, kana, tiếng Việt hoặc cả câu" onChange={(e) => setText(e.target.value)} />
        </div>
        <p className="stu-muted" role="status">{message || (text.trim() ? `${results.length} từ khớp` : "")}</p>
        {results.length > 0 ? (
          <ul className="stu-terms">
            {results.map((t) => (
              <li key={t.ja}>
                <div>
                  <span className="stu-ja" lang="ja">{t.ja}</span>
                  <CopyButton text={t.ja} label="Chép chữ Nhật" copied={copied === t.ja} onCopy={copy} />
                </div>
                {t.kana && (
                  <div>
                    <span className="stu-kana" lang="ja">{t.kana}</span>
                    <CopyButton text={t.kana} label="Chép kana" copied={copied === t.kana} onCopy={copy} />
                  </div>
                )}
                <div>
                  <span>{t.vi}</span>
                  <CopyButton text={t.vi} label="Chép nghĩa" copied={copied === t.vi} onCopy={copy} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>Chưa có từ này. Thử một phần ngắn hơn nhé.</p>
        )}
      </div>
    </details>
  );
}

/* ---------- Bảng Ôn nhanh ---------- */

export default function StudyTools({ ma, book, journal, save, notes, errors, open, lesson, go, query }: Props) {
  const today = day();
  const { weak, sure, elsewhere } = useMemo(() => collect(ma, book, notes, journal), [ma, book, notes, journal]);
  const sessions = useMemo(() => readSessions(journal), [journal]);
  const focus = weak[0] ?? elsewhere[0];
  const hasCard = journal["k01:card"] === "1";
  const errorsInCard = hasCard && ma === "K01";
  const pick = (t: Topic) => (t.note ? open(t.note) : lesson());
  const errorList = errors.length > 0 && (
    <details className="stu-errors">
      <summary>{errors.length} lỗi đã ghi ở bài này</summary>
      <ul>{errors.map((e, i) => <li key={`${i}-${e}`}>{e}</li>)}</ul>
    </details>
  );

  return (
    <div className="stu-root">
      <header className="stu-head">
        <h2>Ôn nhanh</h2>
        <span>{ma}</span>
      </header>

      <section className="stu-focus" aria-label="Xem trước tiên">
        {focus ? (
          <>
            <p className="stu-reason">{focus.reason}{focus.note && focus.note.ma !== ma && ` · ${focus.note.ma}`}</p>
            <h3>{focus.ask ?? focus.title}</h3>
            <button type="button" className="stu-primary" onClick={() => pick(focus)}>
              {focus.note ? "Mở ghi chú" : "Mở phần tự giảng"} <ArrowRight size={16} aria-hidden />
            </button>
          </>
        ) : (
          <p>Chưa có câu nào đang chờ. Gặp chỗ khó, đánh dấu “?” trong sách để lần sau quay lại.</p>
        )}
      </section>

      <section className="stu-section">
        <h3>Bài {ma} của mình</h3>
        {weak.length + sure.length === 0 && <p className="stu-muted">Chọn mức hiểu trong ghi chú, chủ đề sẽ hiện ở đây.</p>}
        {weak.length > 0 && (
          <div className="stu-group">
            <h4>Đang vướng <span>{weak.length}</span></h4>
            <TopicList key={ma} topics={weak} onPick={pick} />
          </div>
        )}
        {sure.length > 0 && (
          <div className="stu-group stu-group-sure">
            <h4>Tự giảng được <span>{sure.length}</span></h4>
            <TopicList key={ma} topics={sure} onPick={pick} />
          </div>
        )}
        {!errorsInCard && errorList}
      </section>

      {hasCard && (
        <section className="stu-card" aria-label="Thẻ máy biến áp">
          <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="18" r="10" /><circle cx="24" cy="30" r="10" /><path d="M24 2v6M24 40v6" /></svg>
          <div>
            <p><strong lang="ja">変圧器</strong> Máy biến áp</p>
            <button type="button" className="stu-link" onClick={lesson}>Mở bài khám phá K01 <ArrowRight size={14} aria-hidden /></button>
            {errorsInCard && errorList}
          </div>
        </section>
      )}

      <CloseSession key={`${ma}-${today}`} ma={ma} journal={journal} save={save} notes={notes} weak={weak} sure={sure} sessions={sessions} today={today} />

      <div className="stu-folds">
        <SessionHistory sessions={sessions} notes={notes} open={open} today={today} />
        {ma === "K25" && <Lighting go={go} />}
        <Glossary query={query} />
      </div>
    </div>
  );
}
