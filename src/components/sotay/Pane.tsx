import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, Dispatch, KeyboardEvent, PointerEvent, SetStateAction } from "react";
import { ChevronDown, ChevronUp, EyeOff, RotateCcw, Search, TriangleAlert, X } from "lucide-react";
import { getDocument, GlobalWorkerOptions, PDFDataRangeTransport, TextLayer } from "pdfjs-dist";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy, RenderTask } from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { platform } from "../../platform";
import type { Lang, Note, Spot } from "./model";
import "./pane.css";

GlobalWorkerOptions.workerSrc = workerSrc;

/* ------------------------------------------------------------------ */
/* Hằng số và kiểu                                                     */
/* ------------------------------------------------------------------ */

const CHUNK = 262144;
const MAX_READ = 16 * 1024 * 1024;
/** Điểm đang đọc nằm ở 32% chiều cao khung nhìn. */
const EYE = 0.32;
const GUTTER_LEFT = 14;
const GUTTER_RIGHT = 40;
const GAP = 30;
const MARKER = 26;
const MAX_PIXELS = 16_000_000;
const MAX_HITS = 1000;
/** Sách vừa rời màn hình được giữ mở một lúc: đủ cho một cặp Nhật - Việt. */
const MAX_DORMANT = 2;
const DORMANT_MS = 120_000;
/** Hình trang đã vẽ được giữ lại, tính chung cho mọi sách đang mở. */
const KEEP_BYTES = 96 * 1024 * 1024;
const KEEP_COUNT = 32;
/** Số trang vẽ sẵn trước và sau khung nhìn khi có bộ vẽ riêng. */
const AHEAD = 3;
const BEHIND = 1;
/** Báo vị trí lên khung cha thưa hơn nhịp cuộn: mỗi lần báo là cả trình đọc tính lại. */
const REPORT_MS = 80;
/** Số trang được vẽ cùng lúc cho một sách, bằng số tiến trình của bộ vẽ. */
const PAINTERS = 2;
/** Ngừng cuộn chừng này mới dựng lớp chữ: đo bề rộng chữ rất nặng, làm khựng khung hình. */
const STILL_MS = 260;
/** Trang lướt qua nhanh hơn mức này thì không cần tải. */
const SKIM_MS = 90;
/** Các trang kề chờ khung còn lại tối đa chừng này. */
const YIELD_MS = 4000;
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End", " ", "Tab"]);

interface PaneProps {
  dir: string;
  file: string;
  lang: Lang;
  target: Spot;
  zoom: number;
  notes: Note[];
  activeId?: string;
  boxMode: boolean;
  hiddenBook: boolean;
  onPosition: (spot: Spot) => void;
  onSelect: (spot: Spot, text: string, image?: string) => void;
  onOpen: (n: Note) => void;
  onReady: (pages: number, stamp: string, size: number) => void;
  onFocus: () => void;
}

interface Rect { x: number; y: number; w: number; h: number }
interface TextRun extends Rect { from: number; to: number; turned: boolean }
interface PageText { text: string; runs: TextRun[] }
interface Hit { key: string; page: number; order: number; rects: Rect[] }
interface Found { hits: Hit[]; active: string | null }

interface Loaded {
  key: string;
  pages: number;
  ratio: number;
  stamp: string;
  size: number;
  texts: Map<number, Promise<PageText>>;
  source: Source;
}

interface Geo {
  w: number;
  h: number;
  pw: number;
  ph: number;
  left: number;
  top: number;
  pitch: number;
  total: number;
  height: number;
  pages: number;
}

/** Các trang đang nằm trong khung nhìn; `lead` là trang đang đọc, được vẽ trước. */
interface Shown { book: Loaded; geo: Geo; first: number; last: number; lead: number }

interface Drag { id: number; page: number; x0: number; y0: number; x1: number; y1: number }
interface Placed { note: Note; y: number; rect: Rect | null; loose: boolean }

const NO_HITS: Found = { hits: [], active: null };
const NONE_DRAWN: ReadonlyMap<number, string> = new Map();

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const unit = (v: number) => (Number.isFinite(v) ? clamp(v, 0, 1) : 0);

/* ------------------------------------------------------------------ */
/* Đọc tệp                                                             */
/* ------------------------------------------------------------------ */

class ReadError extends Error {}

async function readRange(dir: string, file: string, begin: number, end: number, stamp: string): Promise<Uint8Array> {
  const out = new Uint8Array(end - begin);
  let at = begin;
  while (at < end) {
    const stop = Math.min(end, at + MAX_READ);
    const part = await platform.soTay!.read(dir, file, at, stop);
    if (part.stamp !== stamp) throw new ReadError(STALE);
    const bytes = part.bytes;
    if (!bytes || bytes.length === 0) throw new ReadError("Không đọc được một phần của tệp sách.");
    const take = bytes.length > stop - at ? bytes.subarray(0, stop - at) : bytes;
    out.set(take, at - begin);
    at += take.length;
  }
  return out;
}

class LocalTransport extends PDFDataRangeTransport {
  private readonly load: (begin: number, end: number) => Promise<Uint8Array>;
  private readonly fail: (error: unknown) => void;
  private stopped = false;

  constructor(
    size: number,
    initial: Uint8Array,
    load: (begin: number, end: number) => Promise<Uint8Array>,
    fail: (error: unknown) => void,
  ) {
    super(size, initial);
    this.load = load;
    this.fail = fail;
  }

  override requestDataRange(begin: number, end: number): void {
    if (this.stopped) return;
    this.load(begin, end).then(
      (bytes) => { if (!this.stopped) this.onDataRange(begin, bytes); },
      (error: unknown) => { if (!this.stopped) this.fail(error); },
    );
  }

  override abort(): void {
    this.stopped = true;
  }
}

interface Painted { canvas: HTMLCanvasElement; ratio: number; total: number }
interface PaintJob { num: number; width: number; rank: () => number; resolve: (p: Painted) => void; reject: (e: unknown) => void }

const STALE = "Tệp sách vừa thay đổi trên máy. Hãy mở lại để đọc bản mới.";

/**
 * Một lần mở tệp. Khung đang giữ sách đổi `onFault` để nhận lỗi đọc về sau.
 * Hình và chữ của trang do tiến trình PDFium đưa ra (`paint`, `lines`). PDF.js mất vài giây
 * mới phân tích xong một cuốn, nên chỉ được gọi (`pdf`) khi bộ vẽ không chạy được.
 */
class Source {
  onFault: (error: unknown) => void;
  native = typeof platform.soTay?.page === "function";
  closed = false;
  private task: PDFDocumentLoadingTask | null = null;
  private transport: LocalTransport | null = null;
  private opening: Promise<PDFDocumentProxy> | null = null;
  private readonly waiting: PaintJob[] = [];
  private painting = 0;
  private readonly texts = new Map<number, Promise<Line[]>>();

  constructor(
    private readonly dir: string,
    private readonly file: string,
    private readonly size: number,
    private readonly stamp: string,
    onFault: (error: unknown) => void,
  ) {
    this.onFault = onFault;
  }

  pdf(): Promise<PDFDocumentProxy> {
    this.opening ??= this.openPdf();
    return this.opening;
  }

  private async openPdf(): Promise<PDFDocumentProxy> {
    const { dir, file, size, stamp } = this;
    const initial = await readRange(dir, file, 0, Math.min(CHUNK, size), stamp);
    if (this.closed) throw new ReadError("Sách đã đóng.");
    this.transport = new LocalTransport(
      size,
      initial,
      (begin, end) => readRange(dir, file, begin, Math.min(end, size), stamp),
      (error) => this.onFault(error),
    );
    this.task = getDocument({
      range: this.transport,
      rangeChunkSize: CHUNK,
      disableStream: true,
      disableAutoFetch: true,
      isEvalSupported: false,
      useSystemFonts: true,
    });
    return this.task.promise;
  }

  /** Chữ của trang, gộp theo dòng. Toạ độ tính theo phần của trang (0..1). */
  lines(num: number): Promise<Line[]> {
    const old = this.texts.get(num);
    if (old) return old;
    const job = platform.soTay!.text(this.dir, this.file, num).then((r) => {
      if (r.stamp !== this.stamp) throw new ReadError(STALE);
      return groupChars(r.chars);
    });
    this.texts.set(num, job);
    job.catch(() => this.texts.delete(num));
    return job;
  }

  /** Xếp hàng vẽ một trang. `rank` nhỏ được vẽ trước và được hỏi lại mỗi lần chọn việc. */
  paint(num: number, width: number, rank: () => number): { done: Promise<Painted>; cancel: () => void } {
    let job: PaintJob;
    const done = new Promise<Painted>((resolve, reject) => {
      job = { num, width, rank, resolve, reject };
      this.waiting.push(job);
    });
    this.pump();
    return {
      done,
      cancel: () => {
        const at = this.waiting.indexOf(job);
        if (at >= 0) this.waiting.splice(at, 1);
      },
    };
  }

  private pump(): void {
    while (!this.closed && this.painting < PAINTERS && this.waiting.length) {
      let best = 0;
      for (let i = 1; i < this.waiting.length; i++) if (this.waiting[i]!.rank() < this.waiting[best]!.rank()) best = i;
      const job = this.waiting.splice(best, 1)[0]!;
      this.painting++;
      this.draw(job).then(job.resolve, job.reject).finally(() => {
        this.painting--;
        this.pump();
      });
    }
  }

  private async draw({ num, width }: PaintJob): Promise<Painted> {
    const r = await platform.soTay!.page(this.dir, this.file, num, width);
    if (r.stamp !== this.stamp) {
      const error = new ReadError(STALE);
      this.onFault(error);
      throw error;
    }
    const canvas = document.createElement("canvas");
    canvas.width = r.width;
    canvas.height = r.height;
    const pixels = new Uint8ClampedArray(r.bytes.buffer as ArrayBuffer, r.bytes.byteOffset, r.width * r.height * 4);
    canvas.getContext("2d", { alpha: false })!.putImageData(new ImageData(pixels, r.width, r.height), 0, 0);
    return { canvas, ratio: r.ratio, total: r.total };
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    dropSheets(this);
    this.waiting.length = 0;
    this.transport?.abort();
    void this.task?.destroy().catch(() => undefined);
  }
}

interface Line extends Rect { text: string; /** Dòng mới bắt đầu sau đoạn này. */ last: boolean }

/** Gộp các ký tự liền nhau trên cùng một dòng. Mỗi ký tự: mã, trái, trên, phải, dưới (phần triệu). */
function groupChars(chars: Int32Array): Line[] {
  const out: Line[] = [];
  let text = "", l = 0, t = 0, r = 0, b = 0;
  const flush = (last: boolean) => {
    if (text.trim()) out.push({ text: text.trimEnd(), x: unit(l / 1e6), y: unit(t / 1e6), w: (r - l) / 1e6, h: (b - t) / 1e6, last });
    else if (last && out.length) out[out.length - 1]!.last = true;
    text = "";
  };
  for (let i = 0; i + 4 < chars.length; i += 5) {
    const code = chars[i]!, cl = chars[i + 1]!, ct = chars[i + 2]!, cr = chars[i + 3]!, cb = chars[i + 4]!;
    if (code === 10 || code === 13) { flush(true); continue; }
    if (code < 32 || code === 0xfffe || code === 0xffff) continue;
    const char = String.fromCodePoint(code);
    if (code === 32 || cr <= cl || cb <= ct) { if (text) text += char; continue; }
    if (text) {
      const tall = Math.max(b - t, cb - ct);
      const overlap = Math.min(b, cb) - Math.max(t, ct);
      // Khung ký tự ôm sát nét nên dấu câu rất thấp: chỉ cần chạm dòng là đủ.
      if (overlap < Math.min(b - t, cb - ct) * 0.3 || cl - r > tall * 1.8 || cl < l) flush(false);
    }
    if (!text) { l = cl; t = ct; r = cr; b = cb; }
    text += char;
    l = Math.min(l, cl); t = Math.min(t, ct); r = Math.max(r, cr); b = Math.max(b, cb);
  }
  flush(true);
  return out;
}

const ruler = document.createElement("canvas").getContext("2d")!;
ruler.font = "100px sans-serif";
/** Bề ngang trang quy ước để đặt cỡ chữ trong lớp chữ. */
const TEXT_UNIT = 600;

function buildTextLayer(div: HTMLElement, lines: Line[], ratio: number): void {
  const all = document.createDocumentFragment();
  for (const line of lines) {
    const span = document.createElement("span");
    span.textContent = line.text;
    span.setAttribute("role", "presentation");
    const size = Math.max(4, line.h * TEXT_UNIT * ratio);
    const natural = (ruler.measureText(line.text).width / 100) * size;
    span.style.cssText = `left:${(line.x * 100).toFixed(3)}%;top:${(line.y * 100).toFixed(3)}%;`;
    span.style.setProperty("--font-height", `${size.toFixed(2)}px`);
    if (natural > 0) span.style.setProperty("--scale-x", (line.w * TEXT_UNIT / natural).toFixed(4));
    all.append(span);
    if (line.last) {
      const br = document.createElement("br");
      br.setAttribute("role", "presentation");
      all.append(br);
    }
  }
  div.append(all);
}

/** Trang đã vẽ xong nhưng không còn trên màn hình. Gắn với đúng một lần mở tệp nên không lẫn sách hay bản sách. */
interface Sheet {
  source: Source;
  num: number;
  /** Cỡ vẽ: rộng × cao @ mật độ điểm ảnh. */
  key: string;
  canvas: HTMLCanvasElement;
  /** Cao / rộng của trang. */
  ratio: number;
  /** Lớp chữ đã dựng xong của chính trang này. */
  text: HTMLDivElement | null;
  /** Đang được nhìn thấy lúc rời đi; trang kề phải nhường chỗ cho nó. */
  seen: boolean;
}

/** Thứ tự cũ → mới. Mỗi canvas chỉ có một chủ: hoặc trang đang hiện, hoặc danh sách này. */
const sheets: Sheet[] = [];

const sheetBytes = (s: Sheet) => s.canvas.width * s.canvas.height * 4;

function takeSheet(source: Source, num: number, key: string): Sheet | null {
  const index = sheets.findIndex((s) => s.source === source && s.num === num && s.key === key);
  return index < 0 ? null : sheets.splice(index, 1)[0] ?? null;
}

function dropSheets(source: Source): void {
  for (let i = sheets.length - 1; i >= 0; i--) {
    const sheet = sheets[i];
    if (sheet?.source !== source) continue;
    sheets.splice(i, 1);
    sheet.canvas.width = 0;
  }
}

/** Nhận canvas để dành; không đủ chỗ hoặc sách đã đóng thì trả bộ nhớ ngay. */
function keepSheet(sheet: Sheet): void {
  const same = takeSheet(sheet.source, sheet.num, sheet.key);
  if (same) same.canvas.width = 0;
  const bytes = sheetBytes(sheet);
  let fits = !sheet.source.closed && bytes > 0 && bytes <= KEEP_BYTES;
  let total = sheets.reduce((sum, s) => sum + sheetBytes(s), 0);
  while (fits && (total + bytes > KEEP_BYTES || sheets.length >= KEEP_COUNT)) {
    // Bỏ trang kề cũ nhất trước; chỉ trang từng được nhìn mới đẩy được trang từng được nhìn khác.
    const spare = sheets.findIndex((s) => !s.seen);
    const index = spare < 0 && sheet.seen ? 0 : spare;
    const victim = sheets[index];
    if (!victim) {
      fits = false;
      break;
    }
    total -= sheetBytes(victim);
    sheets.splice(index, 1);
    victim.canvas.width = 0;
  }
  if (fits) sheets.push(sheet);
  else sheet.canvas.width = 0;
}

/* Sách tạm nghỉ: không khung nào dùng, còn mở để quay lại nhanh. Map giữ thứ tự cũ → mới. */
const dormant = new Map<string, { book: Loaded; timer: number }>();

function release(key: string): Loaded | null {
  const entry = dormant.get(key);
  if (!entry) return null;
  window.clearTimeout(entry.timer);
  dormant.delete(key);
  return entry.book;
}

function discard(key: string): void {
  release(key)?.source.close();
}

function park(book: Loaded): void {
  discard(book.key);
  book.source.onFault = () => discard(book.key);
  dormant.set(book.key, { book, timer: window.setTimeout(() => discard(book.key), DORMANT_MS) });
  for (const key of [...dormant.keys()]) {
    if (dormant.size <= MAX_DORMANT) break;
    discard(key);
  }
}

/** Lấy lại sách đang nghỉ, chỉ khi tệp trên máy vẫn là bản đó. */
function wake(key: string, stamp: string, size: number): Loaded | null {
  const book = release(key);
  if (!book) return null;
  if (book.stamp === stamp && book.size === size) return book;
  book.source.close();
  return null;
}

/** Tỉ lệ khung trang đã dùng trong phiên này, để mở lại ở trang khác không làm lệch vị trí. */
const ratios = new Map<string, { stamp: string; ratio: number }>();

async function frameRatio(doc: PDFDocumentProxy, key: string, stamp: string, wanted: number): Promise<number> {
  const known = ratios.get(key);
  if (known?.stamp === stamp) return known.ratio;
  const num = clamp(Math.round(wanted) || 1, 1, doc.numPages);
  const page = await doc.getPage(num).catch((error: unknown) => {
    if (num === 1) throw error;
    return doc.getPage(1);
  });
  const view = page.getViewport({ scale: 1 });
  const ratio = view.height / view.width;
  ratios.set(key, { stamp, ratio });
  return ratio;
}

/** Lần cuộn gần nhất của bất kỳ khung nào; hai sách cuộn cùng nhau nên phải đợi chung. */
let lastMove = -Infinity;

/** Chạy khi mọi khung đã đứng yên. Trả về hàm huỷ. */
function whenStill(run: () => void): () => void {
  let timer = 0;
  const check = () => {
    const left = STILL_MS - (performance.now() - lastMove);
    if (left <= 0) run();
    else timer = window.setTimeout(check, left + 10);
  };
  timer = window.setTimeout(check, 0);
  return () => window.clearTimeout(timer);
}

/** Các khung còn đang vẽ phần nhìn thấy; trang kề của mọi khung nhường cho chúng. */
const busy = new Set<object>();

function explain(error: unknown): string {
  if (error instanceof ReadError) return error.message;
  const name = error instanceof Error ? error.name : "";
  if (name === "PasswordException") return "Tệp PDF này có mật khẩu nên chưa mở được.";
  if (name === "InvalidPDFException") return "Tệp này bị hỏng hoặc không phải PDF.";
  const detail = error instanceof Error ? error.message : "";
  return detail ? `Không đọc được tệp sách. (${detail})` : "Không đọc được tệp sách.";
}

/* ------------------------------------------------------------------ */
/* Hình học và chữ trong trang                                         */
/* ------------------------------------------------------------------ */

/** Đặt trang vw×vh vào khung rộng 1, cao `ratio`, canh giữa. */
function fit(vw: number, vh: number, ratio: number) {
  const s = Math.min(1 / vw, ratio / vh);
  return { s, x: (1 - vw * s) / 2, y: (ratio - vh * s) / 2 };
}

function pageWidth(w: number, zoom: number): number {
  const z = clamp(Number.isFinite(zoom) ? zoom : 100, 60, 220) / 100;
  return Math.round(Math.max(120, w - GUTTER_LEFT - GUTTER_RIGHT) * z);
}

function buildGeo(w: number, h: number, zoom: number, ratio: number, pages: number): Geo {
  const room = Math.max(120, w - GUTTER_LEFT - GUTTER_RIGHT);
  const pw = pageWidth(w, zoom);
  const ph = Math.round(pw * ratio);
  const top = Math.ceil(h * EYE);
  const pitch = ph + GAP;
  return {
    w, h, pw, ph, top, pitch, pages,
    left: GUTTER_LEFT + Math.max(0, (room - pw) / 2),
    total: Math.max(w, pw + GUTTER_LEFT + GUTTER_RIGHT),
    height: top + pages * pitch - GAP + Math.max(GAP, Math.ceil(h * (1 - EYE))),
  };
}

function spotAt(scrollTop: number, g: Geo): { page: number; y: number } {
  const at = scrollTop + g.h * EYE - g.top;
  const page = clamp(Math.floor(at / g.pitch) + 1, 1, g.pages);
  return { page, y: unit((at - (page - 1) * g.pitch) / g.ph) };
}

/** Bỏ khác biệt hoa/thường, toàn/nửa góc và khoảng trắng. */
const fold = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/gu, "");

function multiply(m: readonly number[], n: readonly number[]) {
  const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = m;
  const [p = 1, q = 0, r = 0, s = 1, t = 0, u = 0] = n;
  return {
    a: a * p + c * q, b: b * p + d * q,
    c: a * r + c * s, d: b * r + d * s,
    x: a * t + c * u + e, y: b * t + d * u + f,
  };
}

async function extractText(doc: PDFDocumentProxy, num: number, ratio: number): Promise<PageText> {
  const page = await doc.getPage(num);
  const content = await page.getTextContent();
  const view = page.getViewport({ scale: 1 });
  const place = fit(view.width, view.height, ratio);
  const runs: TextRun[] = [];
  const parts: string[] = [];
  let length = 0;
  for (const item of content.items) {
    if (!("str" in item)) continue;
    const text = fold(item.str);
    if (!text) continue;
    const m = multiply(view.transform as number[], item.transform as number[]);
    const size = Math.hypot(m.c, m.d) || 10;
    const turned = Math.abs(m.b) > Math.abs(m.a) * 0.05;
    const width = turned ? size : item.width * page.userUnit;
    runs.push({
      from: length,
      to: length + text.length,
      turned,
      x: unit(place.x + m.x * place.s),
      y: unit((place.y + (m.y - size * 0.9) * place.s) / ratio),
      w: width * place.s,
      h: (size * 1.15 * place.s) / ratio,
    });
    parts.push(text);
    length += text.length;
  }
  return { text: parts.join(""), runs };
}

function pageText(book: Loaded, num: number): Promise<PageText> {
  const cached = book.texts.get(num);
  if (cached) return cached;
  const job = book.source.native
    ? book.source.lines(num).then((lines) => {
      const parts: string[] = [], runs: TextRun[] = [];
      let length = 0;
      for (const { x, y, w, h, text: raw } of lines) {
        const text = fold(raw);
        if (!text) continue;
        runs.push({ x, y, w, h, from: length, to: length + text.length, turned: false });
        parts.push(text);
        length += text.length;
      }
      return { text: parts.join(""), runs };
    })
    : book.source.pdf().then((doc) => extractText(doc, num, book.ratio));
  book.texts.set(num, job);
  job.catch(() => book.texts.delete(num));
  return job;
}

function matchPage(source: PageText, query: string, page: number, room: number): Hit[] {
  const hits: Hit[] = [];
  let first = 0;
  for (let at = source.text.indexOf(query); at >= 0 && hits.length < room; at = source.text.indexOf(query, at + query.length)) {
    const end = at + query.length;
    while ((source.runs[first]?.to ?? Infinity) <= at) first++;
    const rects: Rect[] = [];
    for (let i = first; i < source.runs.length; i++) {
      const run = source.runs[i];
      if (!run || run.from >= end) break;
      if (run.turned) {
        rects.push({ x: run.x, y: run.y, w: run.w, h: run.h });
        continue;
      }
      const span = run.to - run.from;
      const a = (Math.max(at, run.from) - run.from) / span;
      const b = (Math.min(end, run.to) - run.from) / span;
      rects.push({ x: run.x + run.w * a, y: run.y, w: run.w * (b - a), h: run.h });
    }
    hits.push({ key: `${page}:${at}`, page, order: at, rects });
  }
  return hits;
}

/* ------------------------------------------------------------------ */
/* DOM: vùng chọn và cắt hình                                          */
/* ------------------------------------------------------------------ */

const elementOf = (node: Node | null): Element | null =>
  node instanceof Element ? node : node?.parentElement ?? null;

/** Đưa phần tử chặn vùng chọn về cuối lớp chữ. */
function tidyTextLayer(layer: Element): void {
  layer.classList.remove("selecting");
  const end = layer.querySelector<HTMLElement>(".endOfContent");
  if (!end) return;
  end.removeAttribute("style");
  layer.append(end);
}

/** Chữ trong vùng chọn. Lớp chữ gồm nhiều mảnh rời, chỉ xuống dòng ở chỗ sách xuống dòng. */
function rangeText(range: Range, layer: Element, lang: Lang): string {
  let out = "";
  for (const span of layer.querySelectorAll("span")) {
    const node = span.firstChild;
    if (span.childElementCount || !node?.nodeValue || !range.intersectsNode(node)) continue;
    const from = range.startContainer === node ? range.startOffset : 0;
    const to = range.endContainer === node ? range.endOffset : node.nodeValue.length;
    const part = node.nodeValue.slice(from, to);
    if (part) out += part + (span.nextElementSibling?.tagName === "BR" ? "\n" : lang === "vi" ? " " : "");
  }
  return out.replaceAll("\0", "").replace(/[ \t]{2,}/g, " ").replace(/ *\n+ */g, "\n").trim();
}

function readSelection(root: HTMLElement, lang: Lang): { page: number; rect: Rect; text: string } | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0).cloneRange();
  const startLayer = elementOf(range.startContainer)?.closest(".textLayer") ?? null;
  const endLayer = elementOf(range.endContainer)?.closest(".textLayer") ?? null;
  const layer = startLayer && root.contains(startLayer) ? startLayer : endLayer;
  if (!layer || !root.contains(layer)) return null;
  const pageEl = layer.closest<HTMLElement>("[data-page]");
  if (!pageEl) return null;

  if (startLayer !== layer) range.setStart(layer, 0);
  if (endLayer !== layer) range.setEnd(layer, layer.childNodes.length);
  const text = rangeText(range, layer, lang);
  if (!text) return null;

  const box = pageEl.getBoundingClientRect();
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  for (const q of range.getClientRects()) {
    if (q.width < 0.5 || q.height < 0.5) continue;
    l = Math.min(l, q.left); t = Math.min(t, q.top);
    r = Math.max(r, q.right); b = Math.max(b, q.bottom);
  }
  if (!(r > l && b > t) || !box.width || !box.height) return null;
  const x = unit((l - box.left) / box.width);
  const y = unit((t - box.top) / box.height);
  return {
    page: Number(pageEl.dataset.page),
    text,
    rect: { x, y, w: unit((r - box.left) / box.width) - x, h: unit((b - box.top) / box.height) - y },
  };
}

function cropPage(pageEl: HTMLElement, rect: Rect): string | undefined {
  const canvas = pageEl.querySelector<HTMLCanvasElement>(".st-canvas canvas");
  if (!canvas) return undefined;
  const page = pageEl.getBoundingClientRect();
  const shown = canvas.getBoundingClientRect();
  if (!shown.width || !shown.height) return undefined;
  const kx = canvas.width / shown.width;
  const ky = canvas.height / shown.height;
  const left = clamp((page.left + rect.x * page.width - shown.left) * kx, 0, canvas.width);
  const top = clamp((page.top + rect.y * page.height - shown.top) * ky, 0, canvas.height);
  const right = clamp(left + rect.w * page.width * kx, 0, canvas.width);
  const bottom = clamp(top + rect.h * page.height * ky, 0, canvas.height);
  const w = Math.round(right - left);
  const h = Math.round(bottom - top);
  if (w < 1 || h < 1) return undefined;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d");
  if (!ctx) return undefined;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(canvas, left, top, w, h, 0, 0, w, h);
  return out.toDataURL("image/png");
}

function textInside(pageEl: HTMLElement, rect: Rect, lang: Lang): string {
  const page = pageEl.getBoundingClientRect();
  const l = page.left + rect.x * page.width, r = l + rect.w * page.width;
  const t = page.top + rect.y * page.height, b = t + rect.h * page.height;
  let out = "";
  let lastMiddle: number | null = null;
  for (const span of pageEl.querySelectorAll<HTMLElement>(".textLayer span")) {
    if (span.childElementCount || !span.textContent) continue;
    const q = span.getBoundingClientRect();
    const cx = (q.left + q.right) / 2, cy = (q.top + q.bottom) / 2;
    if (cx < l || cx > r || cy < t || cy > b) continue;
    if (lastMiddle !== null) out += Math.abs(cy - lastMiddle) > q.height * 0.6 ? "\n" : lang === "vi" ? " " : "";
    out += span.textContent;
    lastMiddle = cy;
  }
  return out.replaceAll("\0", "").replace(/[ \t]{2,}/g, " ").trim();
}

/* ------------------------------------------------------------------ */
/* Một trang: canvas + lớp chữ                                         */
/* ------------------------------------------------------------------ */

interface PageProps {
  source: Source;
  num: number;
  width: number;
  height: number;
  dpr: number;
  /** Tên của cỡ vẽ hiện tại, đổi khi width, height hoặc dpr đổi. */
  sizeKey: string;
  /** Đã tới lượt trang này tải và vẽ ở cỡ hiện tại. */
  allow: boolean;
  /** Trang đang được nhìn thấy nên cần lớp chữ. */
  text: boolean;
  /** Trang nhỏ hơn được vẽ trước. */
  rank: (num: number) => number;
  /** Số mili giây nên chờ trước khi tải, khác 0 khi đang cuộn. */
  pause: () => number;
  /** Báo đã vẽ xong (hoặc hỏng) ở cỡ `key`; null khi trang bị gỡ. */
  report: (num: number, key: string | null) => void;
}

interface Job { key: string; width: number; height: number; dpr: number }

function placeSheet(view: { width: number; height: number }, width: number, height: number) {
  const place = fit(view.width, view.height, height / width);
  return {
    scale: place.s * width,
    left: place.x * width,
    top: place.y * width,
    width: view.width * place.s * width,
    height: view.height * place.s * width,
  };
}

/** Bề ngang (điểm ảnh) xin bộ vẽ cho một trang. */
const nativeWidth = (width: number, dpr: number) => clamp(Math.round(width * dpr), 200, 2400);

const PageView = memo(function PageView({ source, num, width, height, dpr, sizeKey, allow, text, rank, pause, report }: PageProps) {
  const canvasHost = useRef<HTMLDivElement>(null);
  const textHost = useRef<HTMLDivElement>(null);
  const drawnOnce = useRef(false);
  /** Canvas đang hiện, chỉ gồm hình đã vẽ trọn vẹn. */
  const painted = useRef<{ source: Source; key: string; canvas: HTMLCanvasElement; ratio: number } | null>(null);
  /** Lớp chữ đã dựng xong, có thể lấy lại từ lần xem trước. */
  const textReady = useRef<HTMLDivElement | null>(null);
  const seen = useRef(false);
  useLayoutEffect(() => { seen.current = text; }, [text]);
  const [page, setPage] = useState<PDFPageProxy | null>(null);
  /** Cao / rộng của trang do bộ vẽ báo, đủ để đặt hình khi chưa có PDF.js. */
  const [ratio, setRatio] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Cỡ vẽ và lớp chữ chỉ chốt khi tới lượt; mất lượt giữa chừng không huỷ việc đang làm.
  const [job, setJob] = useState<Job | null>(null);
  const [wantText, setWantText] = useState(false);
  if (allow && job?.key !== sizeKey) setJob({ key: sizeKey, width, height, dpr });
  if (text && !wantText) setWantText(true);
  const begun = job !== null;
  const jobKey = job?.key ?? null;

  useEffect(() => {
    // Có bộ vẽ riêng thì không cần PDF.js.
    if (source.native || !begun) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      source.pdf().then((doc) => doc.getPage(num)).then(
        (p) => { if (alive) setPage(p); },
        () => { if (alive) setFailed(true); },
      );
    }, pause());
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [begun, source, num, attempt, pause]);

  // Trang hỏng cũng phải nhường lượt cho trang sau.
  useEffect(() => {
    if (failed && jobKey !== null) report(num, jobKey);
  }, [failed, jobKey, num, report]);
  useEffect(() => () => { report(num, null); }, [num, report]);

  const sheet = useMemo(() => {
    const view = page ? page.getViewport({ scale: 1 }) : ratio ? { width: 1, height: ratio } : null;
    return view && placeSheet(view, width, height);
  }, [page, ratio, width, height]);
  const drawable = source.native ? null : page;
  const hasPicture = ratio > 0;

  useEffect(() => {
    const host = canvasHost.current;
    if (!job || !host || !(source.native || drawable)) return;
    const show = (canvas: HTMLCanvasElement, ratio: number) => {
      const old = painted.current;
      host.replaceChildren(canvas);
      painted.current = { source, key: job.key, canvas, ratio };
      setRatio(ratio);
      // Giữ cỡ cũ khi còn chỗ: bật rồi tắt sổ ghi chú sẽ quay lại đúng cỡ này.
      if (old) keepSheet({ ...old, num, text: null, seen: false });
      setFailed(false);
      report(num, job.key);
    };
    const kept = painted.current?.key === job.key ? null : takeSheet(source, num, job.key);
    if (kept) {
      drawnOnce.current = true;
      textReady.current ??= kept.text;
      show(kept.canvas, kept.ratio);
      return;
    }
    let alive = true;
    let task: { cancel: () => void } | null = null;
    const delay = !drawnOnce.current ? 0 : host.firstChild ? 140 : 50;
    drawnOnce.current = true;
    // Lần đầu vẽ ngay; các lần sau chờ một nhịp để kéo giãn khung không vẽ thừa.
    const timer = window.setTimeout(() => {
      if (source.native) {
        const wide = nativeWidth(job.width, job.dpr);
        const current = painted.current;
        if (current?.canvas.width === wide) {
          painted.current = { ...current, key: job.key };
          setFailed(false);
          report(num, job.key);
          return;
        }
        const order = source.paint(num, wide, () => rank(num));
        task = order;
        order.done.then(
          (p) => {
            if (alive) show(p.canvas, p.ratio);
            // Trang vừa cuộn khỏi khung nhưng đã vẽ xong thì để dành.
            else keepSheet({ source, num, key: job.key, canvas: p.canvas, ratio: p.ratio, text: null, seen: false });
          },
          () => { if (alive) setFailed(true); },
        );
        return;
      }
      if (!drawable) return;
      const natural = drawable.getViewport({ scale: 1 });
      const area = placeSheet(natural, job.width, job.height);
      const density = Math.min(job.dpr, Math.sqrt(MAX_PIXELS / (area.width * area.height)));
      const viewport = drawable.getViewport({ scale: area.scale * density });
      const pixelWidth = Math.max(1, Math.round(viewport.width));
      const pixelHeight = Math.max(1, Math.round(viewport.height));
      const current = painted.current;
      if (current?.canvas.width === pixelWidth && current.canvas.height === pixelHeight) {
        painted.current = { ...current, key: job.key };
        setFailed(false);
        report(num, job.key);
        return;
      }
      const canvas = document.createElement("canvas");
      let render: RenderTask;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      try {
        render = drawable.render({ canvas, viewport });
      } catch {
        setFailed(true);
        return;
      }
      task = render;
      render.promise.then(
        () => {
          if (!alive) { canvas.width = 0; return; }
          show(canvas, natural.height / natural.width);
        },
        () => {
          canvas.width = 0;
          if (alive) setFailed(true);
        },
      );
    }, delay);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      task?.cancel();
    };
  }, [drawable, job, attempt, source, num, rank, report]);

  // Lớp chữ co giãn bằng --total-scale-factor nên chỉ cần dựng một lần.
  // Phải đứng sau effect vẽ hình: effect đó lấy lại lớp chữ cũ nếu có.
  useEffect(() => {
    const host = textHost.current;
    const native = source.native;
    if (!wantText || !host || !(native ? hasPicture : page)) return;
    const ready = textReady.current;
    if (ready) {
      host.replaceChildren(ready);
      return () => { ready.remove(); };
    }
    let alive = true;
    let layer: TextLayer | null = null;
    const div = document.createElement("div");
    div.className = "textLayer";
    const stop = whenStill(() => {
      if (native) {
        source.lines(num).then((lines) => {
          if (!alive) return;
          buildTextLayer(div, lines, painted.current?.ratio || height / width);
          const end = document.createElement("div");
          end.className = "endOfContent";
          div.append(end);
          host.replaceChildren(div);
          textReady.current = div;
        }, () => { /* trang không có chữ: hình vẫn đọc được */ });
        return;
      }
      if (!page) return;
      host.replaceChildren(div);
      layer = new TextLayer({
        textContentSource: page.streamTextContent({ includeMarkedContent: true }),
        container: div,
        viewport: page.getViewport({ scale: 2 }),
      });
      layer.render().then(
        () => {
          if (!alive) return;
          const end = document.createElement("div");
          end.className = "endOfContent";
          div.append(end);
          textReady.current = div;
        },
        () => { /* đã huỷ, hoặc trang không có chữ: hình vẫn đọc được */ },
      );
    });
    return () => {
      alive = false;
      stop();
      layer?.cancel();
      div.remove();
    };
    // Cỡ trang chỉ dùng khi chưa rõ tỉ lệ; lớp chữ tự co giãn theo khung.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, wantText, source, num, hasPicture]);

  // Khi trang bị gỡ: chuyển nguyên canvas và lớp chữ sang danh sách để dành, không sao chép.
  useEffect(() => () => {
    const old = painted.current;
    const layer = textReady.current;
    painted.current = null;
    textReady.current = null;
    if (layer) { layer.remove(); tidyTextLayer(layer); }
    if (!old) return;
    old.canvas.remove();
    keepSheet({ ...old, num, text: layer, seen: seen.current });
  }, [num]);

  useEffect(() => () => { page?.cleanup(); }, [page]);

  return (
    <>
      <div
        className="st-sheet"
        style={sheet
          ? { left: sheet.left, top: sheet.top, width: sheet.width, height: sheet.height }
          : { inset: 0 }}
      >
        <div className="st-canvas" ref={canvasHost} aria-hidden="true" />
        <div
          className="st-text"
          ref={textHost}
          style={{ "--total-scale-factor": source.native ? (sheet?.width ?? width) / TEXT_UNIT : (sheet?.scale ?? 1) * (page?.userUnit ?? 1) } as CSSProperties}
        />
      </div>
      {failed && (
        <div className="st-page-error">
          <span>Chưa vẽ được trang này.</span>
          <button type="button" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>
            <RotateCcw size={14} aria-hidden="true" /> Vẽ lại
          </button>
        </div>
      )}
    </>
  );
});

/* ------------------------------------------------------------------ */
/* Tìm chữ                                                             */
/* ------------------------------------------------------------------ */

interface FinderProps {
  book: Loaded;
  found: Found;
  setFound: Dispatch<SetStateAction<Found>>;
  currentPage: () => number;
  onJump: (hit: Hit) => void;
  onClose: () => void;
  focusTick: number;
}

interface Scan { state: "idle" | "scanning" | "done"; done: number; bad: number; empty: boolean }
const IDLE: Scan = { state: "idle", done: 0, bad: 0, empty: false };

function Finder({ book, found, setFound, currentPage, onJump, onClose, focusTick }: FinderProps) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [scan, setScan] = useState<Scan>(IDLE);
  const folded = fold(query);

  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, [focusTick]);

  useEffect(() => {
    setFound(NO_HITS);
    setScan(folded ? { ...IDLE, state: "scanning" } : IDLE);
    if (!folded) return;
    let alive = true;

    const run = async () => {
      const first = currentPage();
      let hits: Hit[] = [];
      let bad = 0;
      let hasText = false;
      let shown = performance.now();
      const publish = () => {
        const list = [...hits].sort((a, b) => a.page - b.page || a.order - b.order);
        setFound((f) => ({ hits: list, active: f.active ?? hits[0]?.key ?? null }));
      };
      let unpublished = false;
      for (let i = 0; i < book.pages && hits.length < MAX_HITS; i++) {
        const num = ((first - 1 + i) % book.pages) + 1;
        // Hai tiến trình cùng đọc chữ thì nên giao sẵn vài trang tới.
        if (book.source.native) for (let k = 1; k <= 3; k++) pageText(book, ((first - 1 + i + k) % book.pages) + 1).catch(() => undefined);
        try {
          const source = await pageText(book, num);
          if (!alive) return;
          if (source.text) hasText = true;
          const more = matchPage(source, folded, num, MAX_HITS - hits.length);
          const head = more[0];
          if (head) {
            const isFirst = hits.length === 0;
            hits = hits.concat(more);
            unpublished = true;
            if (isFirst) {
              publish();
              unpublished = false;
              onJump(head);
            }
          }
        } catch {
          if (!alive) return;
          bad++;
        }
        if (performance.now() - shown > 160) {
          shown = performance.now();
          if (unpublished) { publish(); unpublished = false; }
          setScan({ state: "scanning", done: i + 1, bad, empty: false });
        }
      }
      if (unpublished) publish();
      setScan({ state: "done", done: book.pages, bad, empty: !hasText && bad === 0 });
    };

    const timer = window.setTimeout(() => { void run(); }, 280);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [folded, book, setFound, currentPage, onJump]);

  useEffect(() => () => setFound(NO_HITS), [setFound]);

  const total = found.hits.length;
  const index = found.hits.findIndex((h) => h.key === found.active);

  const step = (by: 1 | -1) => {
    const next = found.hits[(Math.max(0, index) + by + total) % Math.max(1, total)];
    if (!next) return;
    setFound((f) => ({ ...f, active: next.key }));
    onJump(next);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === "Enter" && e.target === input.current) {
      e.preventDefault();
      step(e.shiftKey ? -1 : 1);
    }
  };

  let status = "";
  if (folded) {
    const count = total ? `${index + 1}/${total}${total >= MAX_HITS ? "+" : ""}` : "";
    if (scan.state === "scanning") {
      const percent = Math.floor((scan.done / book.pages) * 100);
      status = count ? `${count} · ${percent}%` : `Đang tìm… ${percent}%`;
    } else if (scan.empty) status = "Sách không có lớp chữ";
    else status = count || "Không thấy";
    if (scan.state === "done" && scan.bad) status += ` · ${scan.bad} trang lỗi`;
  }

  return (
    <div className="st-find" role="search" aria-label="Tìm chữ trong sách" onKeyDown={onKey}>
      <Search size={15} aria-hidden="true" />
      <input
        ref={input}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Tìm chữ trong sách"
        aria-label="Chữ cần tìm"
        spellCheck={false}
      />
      <span className="st-find-status" role="status">{status}</span>
      <button type="button" onClick={() => step(-1)} disabled={!total} aria-label="Kết quả trước" title="Kết quả trước (Shift+Enter)">
        <ChevronUp size={16} aria-hidden="true" />
      </button>
      <button type="button" onClick={() => step(1)} disabled={!total} aria-label="Kết quả sau" title="Kết quả sau (Enter)">
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <button type="button" onClick={onClose} aria-label="Đóng tìm chữ" title="Đóng (Esc)">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Ghi chú bên lề                                                      */
/* ------------------------------------------------------------------ */

function placeNotes(notes: Note[], lang: Lang, stamp: string, pages: number): Map<number, Placed[]> {
  const map = new Map<number, Placed[]>();
  for (const note of notes) {
    const spot = note[lang];
    const page = clamp(Math.round(spot.page) || 1, 1, pages);
    // Khác bản sách, hoặc chưa ghép cặp: vị trí chỉ là ước chừng. Thiếu stamp là chưa rõ, không phải khác bản.
    const loose = (spot.stamp !== undefined && spot.stamp !== stamp) || (!note.linked && note.origin !== lang);
    const { x, w, h } = spot;
    const rect = !loose && x !== undefined && w !== undefined && h !== undefined && w > 0 && h > 0
      ? { x, y: spot.y, w, h }
      : null;
    const list = map.get(page) ?? [];
    list.push({ note, y: unit(spot.y), rect, loose });
    map.set(page, list);
  }
  for (const list of map.values()) list.sort((a, b) => a.y - b.y || a.note.id.localeCompare(b.note.id));
  return map;
}

/** Dàn dấu theo chiều dọc để không đè lên nhau, vẫn nằm trong trang. */
function spread(list: Placed[], height: number): number[] {
  const step = Math.min(MARKER + 4, height / Math.max(1, list.length));
  const tops: number[] = [];
  let floor = 0;
  for (const item of list) {
    const top = Math.max(floor, item.y * height - MARKER / 2);
    tops.push(top);
    floor = top + step;
  }
  let ceiling = Math.max(0, height - MARKER);
  for (let i = tops.length - 1; i >= 0; i--) {
    const top = Math.min(tops[i] ?? 0, ceiling);
    tops[i] = Math.max(0, top);
    ceiling = top - step;
  }
  return tops;
}

const percent = (r: Rect): CSSProperties => ({
  left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%`,
});

const dragRect = (d: Drag): Rect => ({
  x: Math.min(d.x0, d.x1), y: Math.min(d.y0, d.y1), w: Math.abs(d.x1 - d.x0), h: Math.abs(d.y1 - d.y0),
});

/* ------------------------------------------------------------------ */
/* Khung đọc                                                           */
/* ------------------------------------------------------------------ */

export default function Pane(props: PaneProps) {
  const { dir, file, lang, target, zoom, notes, activeId, boxMode, hiddenBook } = props;
  const bookKey = `${dir}\0${file}`;

  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const [stored, setLoaded] = useState<Loaded | null>(null);
  const [problem, setProblem] = useState<{ key: string; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0, dpr: 1 });
  /** null cho tới khi đã cuộn tới vị trí cần đọc, để không tải nhầm trang đầu sách. */
  const [range, setRange] = useState<Shown | null>(null);
  /** Khung nhìn đã vẽ xong và máy đang rảnh: được tải trang kề. */
  const [calm, setCalm] = useState<Shown | null>(null);
  /** Trang → cỡ đã vẽ xong. */
  const [drawn, setDrawn] = useState(NONE_DRAWN);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [finding, setFinding] = useState(false);
  const [findTick, setFindTick] = useState(0);
  const [found, setFound] = useState<Found>(NO_HITS);

  const loaded = stored?.key === bookKey ? stored : null;
  const error = problem?.key === bookKey ? problem.message : null;

  // Bản mới nhất của props, để listener và lần tải không phụ thuộc vào callback.
  const latest = useRef({ props, stamp: "" });
  useLayoutEffect(() => {
    latest.current = { props, stamp: loaded?.stamp ?? "" };
  });

  const geoRef = useRef<Geo | null>(null);
  const pos = useRef({ page: 1, y: 0 });
  const center = useRef(0.5);
  /** true khi lần cuộn hiện tại do người đọc gây ra. */
  const byUser = useRef(false);
  /** Vị trí vừa đặt bằng mã; sự kiện cuộn tương ứng được bỏ qua. */
  const expected = useRef(Number.NaN);
  const frame = useRef(0);
  /** Lúc cuộn gần nhất, không tính cú nhảy thẳng tới đích. */
  const movedAt = useRef(-Infinity);
  const reporting = useRef({ at: -Infinity, timer: 0 });
  const placed = useRef<{ book: Loaded; geo: Geo; target: Spot } | null>(null);
  const dragRef = useRef<Drag | null>(null);

  /* ---- tải sách ---- */
  useEffect(() => {
    let alive = true;
    let source: Source | null = null;
    /** Sách khung này đang giữ; chỉ có sau khi mở xong. */
    let held: Loaded | null = null;

    const fail = (reason: unknown) => {
      if (!alive) return;
      alive = false;
      held = null;
      source?.close();
      discard(bookKey);
      setLoaded(null);
      setProblem({ key: bookKey, message: explain(reason) });
    };

    const open = async () => {
      // StrictMode gỡ effect đầu ngay lập tức: nhường một nhịp để khỏi đọc hai lần.
      await Promise.resolve();
      if (!alive) return;
      if (!platform.soTay) throw new ReadError("Chỉ đọc được sách trong ứng dụng cài trên máy.");
      const meta = await platform.soTay.read(dir, file);
      if (!alive) return;
      if (meta.size <= 0) throw new ReadError("Tệp sách trống.");
      let book = wake(bookKey, meta.stamp, meta.size);
      if (book) {
        source = book.source;
        source.onFault = fail;
      } else {
        const opened = new Source(dir, file, meta.size, meta.stamp, fail);
        source = opened;
        let pages = 0, ratio = 0;
        if (opened.native) {
          // Vẽ luôn trang cần đọc, đúng cỡ khung hiện tại, rồi để dành cho PageView lấy ra dùng.
          const el = scroller.current, { target: at, zoom: z } = latest.current.props;
          const num = Math.max(1, Math.round(at.page) || 1), dpr = window.devicePixelRatio || 1;
          const pw = pageWidth(el?.clientWidth || 700, z);
          const first = (n: number) => opened.paint(n, nativeWidth(pw, dpr), () => 0).done.then((p) => ({ ...p, num: n }));
          const p = await first(num).catch((e: unknown) => (num > 1 && !(e instanceof ReadError) ? first(1) : Promise.reject(e))).catch(() => null);
          if (!alive) return;
          if (p) {
            const known = ratios.get(bookKey);
            pages = p.total;
            ratio = known?.stamp === meta.stamp ? known.ratio : p.ratio;
            ratios.set(bookKey, { stamp: meta.stamp, ratio });
            keepSheet({ source: opened, num: p.num, key: `${pw}x${Math.round(pw * ratio)}@${dpr}`, canvas: p.canvas, ratio: p.ratio, text: null, seen: true });
          } else opened.native = false;
        }
        if (!pages) {
          const doc = await opened.pdf();
          if (!alive) return;
          // Đo ngay trang cần đọc: trang này đằng nào cũng phải tải.
          ratio = await frameRatio(doc, bookKey, meta.stamp, latest.current.props.target.page);
          if (!alive) return;
          pages = doc.numPages;
        }
        book = { key: bookKey, pages, ratio, stamp: meta.stamp, size: meta.size, texts: new Map(), source: opened };
      }
      held = book;
      setProblem(null);
      setLoaded(book);
      latest.current.props.onReady(book.pages, book.stamp, book.size);
    };

    open().catch(fail);
    return () => {
      alive = false;
      const book = held;
      if (book) {
        park(book);
        setLoaded((now) => (now === book ? null : now));
      } else source?.close();
    };
  }, [dir, file, bookKey, attempt]);

  /* ---- kích thước ---- */
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight, dpr = window.devicePixelRatio || 1;
      if (!w || !h) return;
      setSize((s) => (s.w === w && s.h === h && s.dpr === dpr ? s : { w, h, dpr }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const geo = useMemo(
    () => (loaded && size.w ? buildGeo(size.w, size.h, zoom, loaded.ratio, loaded.pages) : null),
    [loaded, size.w, size.h, zoom],
  );

  /* ---- cuộn ---- */
  const refreshRange = useCallback((wanted?: number) => {
    const el = scroller.current, g = geoRef.current, book = placed.current?.book;
    if (!el || !g || !book) return;
    const first = clamp(Math.floor((el.scrollTop - g.top) / g.pitch) + 1, 1, g.pages);
    const last = clamp(Math.floor((el.scrollTop + g.h - g.top) / g.pitch) + 1, 1, g.pages);
    const lead = clamp(wanted ?? spotAt(el.scrollTop, g).page, first, last);
    setRange((r) => (r && r.book === book && r.geo === g && r.first === first && r.last === last && r.lead === lead
      ? r
      : { book, geo: g, first, last, lead }));
  }, []);

  /** Trang trong khung nhìn trước, rồi tới trang kề, ưu tiên phía sau vì người đọc thường đi xuống. */
  const rank = useCallback((num: number) => {
    const away = num - pos.current.page;
    return away >= 0 ? away : -away + 0.5;
  }, []);

  const pause = useCallback(() => (performance.now() - movedAt.current < 150 ? SKIM_MS : 0), []);

  const report = useCallback((num: number, key: string | null) => {
    setDrawn((old) => {
      if ((old.get(num) ?? null) === key) return old;
      const next = new Map(old);
      if (key === null) next.delete(num);
      else next.set(num, key);
      return next;
    });
  }, []);

  const stopGlide = useCallback(() => {
    if (!frame.current) return false;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    return true;
  }, []);

  const go = useCallback((spot: Spot, how: "glide" | "jump" | "layout") => {
    const el = scroller.current, g = geoRef.current;
    if (!el || !g) return;
    stopGlide();
    const page = clamp(Math.round(spot.page) || 1, 1, g.pages);
    const y = unit(spot.y);
    pos.current = { page, y };
    if (how !== "layout") {
      // Bị đưa tới chỗ khác thì vị trí cuộn chưa kịp báo không còn đúng nữa.
      window.clearTimeout(reporting.current.timer);
      reporting.current.timer = 0;
      byUser.current = false;
      if (spot.x !== undefined) center.current = unit(spot.x + (spot.w ?? 0) / 2);
    }
    const goal = clamp(g.top + (page - 1) * g.pitch + y * g.ph - g.h * EYE, 0, Math.max(0, g.height - g.h));
    el.scrollLeft = g.left + center.current * g.pw - g.w / 2;

    const settle = () => {
      el.scrollTop = goal;
      expected.current = el.scrollTop;
      refreshRange(page);
    };
    let at = el.scrollTop;
    if (how !== "glide" || Math.abs(goal - at) > g.h * 2.5 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      settle();
      return;
    }
    let before = performance.now();
    const tick = (now: number) => {
      at += (goal - at) * (1 - Math.exp(-Math.max(0, now - before) / 70));
      before = now;
      if (Math.abs(goal - at) < 0.8) {
        frame.current = 0;
        settle();
        return;
      }
      el.scrollTop = at;
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [refreshRange, stopGlide]);

  useEffect(() => {
    const r = reporting.current;
    return () => { stopGlide(); window.clearTimeout(r.timer); r.timer = 0; };
  }, [stopGlide]);

  useLayoutEffect(() => {
    geoRef.current = geo;
    if (!geo || !loaded) return;
    const old = placed.current;
    placed.current = { book: loaded, geo, target };
    if (old?.book !== loaded) {
      center.current = 0.5;
      go(target, "jump");
    } else if (old.target !== target) {
      go(target, old.geo === geo ? "glide" : "jump");
    } else if (old.geo !== geo) {
      go(pos.current, "layout");
    }
  }, [geo, loaded, target, go]);

  const takeOver = () => {
    byUser.current = true;
    const el = scroller.current, g = geoRef.current;
    if (stopGlide() && el && g) pos.current = spotAt(el.scrollTop, g);
  };

  const onScroll = () => {
    const el = scroller.current, g = geoRef.current;
    if (!el || !g) return;
    const own = Math.abs(el.scrollTop - expected.current) < 1.5;
    expected.current = Number.NaN;
    if (!own) movedAt.current = lastMove = performance.now();
    refreshRange(own || !byUser.current ? pos.current.page : undefined);
    if (!byUser.current) return;
    center.current = unit((el.scrollLeft + g.w / 2 - g.left) / g.pw);
    if (own) return;
    const next = spotAt(el.scrollTop, g);
    if (next.page === pos.current.page && next.y === pos.current.y) return;
    pos.current = next;
    const r = reporting.current;
    if (r.timer) return;
    const send = () => {
      r.timer = 0;
      r.at = performance.now();
      latest.current.props.onPosition({ ...pos.current, stamp: latest.current.stamp });
    };
    const wait = REPORT_MS - (performance.now() - r.at);
    if (wait <= 0) send();
    else r.timer = window.setTimeout(send, wait);
  };

  /* ---- chọn chữ ---- */
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let picking = false;
    let previous: Range | null = null;
    let timer = 0;

    const reset = () => {
      for (const layer of el.querySelectorAll(".textLayer.selecting")) tidyTextLayer(layer);
    };
    const onDown = (e: globalThis.PointerEvent) => {
      const layer = e.target instanceof Element ? e.target.closest(".textLayer") : null;
      if (e.button !== 0 || !layer || latest.current.props.boxMode) return;
      picking = true;
      previous = null;
      layer.classList.add("selecting");
    };
    // Đặt phần tử chặn cạnh đầu đang kéo, để rê qua chỗ trống không chọn cả trang.
    const onChange = () => {
      const selection = document.getSelection();
      if (!picking || !selection || selection.rangeCount === 0) return;
      const now = selection.getRangeAt(0);
      const movesStart = previous !== null && !now.collapsed
        && (now.compareBoundaryPoints(Range.END_TO_END, previous) === 0
          || now.compareBoundaryPoints(Range.START_TO_END, previous) === 0);
      previous = now.cloneRange();
      let anchor: Node | null = movesStart ? now.startContainer : now.endContainer;
      if (anchor.nodeType === Node.TEXT_NODE) anchor = anchor.parentNode;
      if (!(anchor instanceof Element) || anchor.matches(".textLayer, .endOfContent")) return;
      const layer = anchor.closest<HTMLElement>(".textLayer");
      const end = layer?.querySelector<HTMLElement>(".endOfContent");
      if (!layer || !end || !el.contains(layer)) return;
      layer.classList.add("selecting");
      end.style.width = `${layer.clientWidth}px`;
      end.style.height = `${layer.clientHeight}px`;
      end.style.userSelect = "text";
      anchor.parentElement?.insertBefore(end, movesStart ? anchor : anchor.nextSibling);
    };
    const onUp = () => {
      if (!picking) return;
      picking = false;
      window.clearTimeout(timer);
      // Trình duyệt bỏ vùng chọn cũ sau mouseup, nên đọc ở nhịp kế tiếp.
      timer = window.setTimeout(() => {
        reset();
        const { props: p, stamp } = latest.current;
        if (p.boxMode || p.hiddenBook) return;
        const picked = readSelection(el, p.lang);
        if (picked) p.onSelect({ page: picked.page, ...picked.rect, stamp }, picked.text);
      }, 0);
    };
    const onBlur = () => {
      picking = false;
      reset();
    };

    el.addEventListener("pointerdown", onDown);
    document.addEventListener("selectionchange", onChange);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.clearTimeout(timer);
      el.removeEventListener("pointerdown", onDown);
      document.removeEventListener("selectionchange", onChange);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  /* ---- khoanh vùng ---- */
  const updateDrag = (next: Drag | null) => {
    dragRef.current = next;
    setDrag(next);
  };
  const pageElement = (num: number) => scroller.current?.querySelector<HTMLElement>(`[data-page="${num}"]`) ?? null;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    takeOver();
    if (!boxMode || hiddenBook || e.button !== 0 || !(e.target instanceof Element) || e.target.closest("button")) return;
    const pageEl = e.target.closest<HTMLElement>("[data-page]");
    if (!pageEl) return;
    e.preventDefault();
    window.getSelection()?.removeAllRanges();
    scroller.current?.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = pageEl.getBoundingClientRect();
    const x = unit((e.clientX - box.left) / box.width);
    const y = unit((e.clientY - box.top) / box.height);
    updateDrag({ id: e.pointerId, page: Number(pageEl.dataset.page), x0: x, y0: y, x1: x, y1: y });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const box = pageElement(d.page)?.getBoundingClientRect();
    if (!box) return;
    updateDrag({ ...d, x1: unit((e.clientX - box.left) / box.width), y1: unit((e.clientY - box.top) / box.height) });
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    updateDrag(null);
    const pageEl = pageElement(d.page);
    if (!boxMode || !pageEl) return;
    const rect = dragRect(d);
    const box = pageEl.getBoundingClientRect();
    if (rect.w * box.width < 6 || rect.h * box.height < 6) return;
    props.onSelect(
      { page: d.page, ...rect, stamp: latest.current.stamp },
      textInside(pageEl, rect, lang),
      cropPage(pageEl, rect),
    );
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && dragRef.current) {
      e.preventDefault();
      updateDrag(null);
    } else if (SCROLL_KEYS.has(e.key)) takeOver();
  };

  /* ---- tìm chữ ---- */
  const openFinder = useCallback(() => {
    setFinding(true);
    setFindTick((n) => n + 1);
  }, []);
  const closeFinder = useCallback(() => {
    setFinding(false);
    scroller.current?.focus({ preventScroll: true });
  }, []);
  const currentPage = useCallback(() => pos.current.page, []);
  const jumpToHit = useCallback((hit: Hit) => {
    const rect = hit.rects[0];
    const spot: Spot = { page: hit.page, y: rect?.y ?? 0 };
    go(rect ? { ...spot, x: rect.x, w: rect.w } : spot, "glide");
    latest.current.props.onPosition({ ...spot, stamp: latest.current.stamp });
  }, [go]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const el = root.current;
      if (!el || e.defaultPrevented || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "f") return;
      const focus = document.activeElement;
      const mine = el.contains(focus) || ((!focus || focus === document.body) && el.matches(":hover"));
      if (!mine || latest.current.props.hiddenBook) return;
      e.preventDefault();
      e.stopPropagation();
      openFinder();
    };
    // Pha capture: khung ngoài của trình đọc chặn phím trước khi nổi lên tới window.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [openFinder]);

  /* ---- vẽ ---- */
  const notesByPage = useMemo(
    () => (loaded ? placeNotes(notes, lang, loaded.stamp, loaded.pages) : new Map<number, Placed[]>()),
    [notes, lang, loaded],
  );
  const hitsByPage = useMemo(() => {
    const map = new Map<number, Hit[]>();
    for (const hit of found.hits) {
      const list = map.get(hit.page);
      if (list) list.push(hit);
      else map.set(hit.page, [hit]);
    }
    return map;
  }, [found.hits]);

  const { dpr } = size;
  const sizeKey = geo ? `${geo.pw}x${geo.ph}@${dpr}` : "";
  const shown = range && range.book === loaded ? range : null;
  // Ngay sau khi đổi cỡ, khung nhìn còn là của bố cục cũ: giữ trang, nhưng chưa cho vẽ.
  const live = shown !== null && shown.geo === geo;
  let screenDone = live;
  if (shown) {
    for (let n = shown.first; n <= shown.last; n++) if (drawn.get(n) !== sizeKey) screenDone = false;
  }

  const waiting = !error && !screenDone;
  useEffect(() => {
    if (!waiting) return;
    const token = {};
    busy.add(token);
    return () => { busy.delete(token); };
  }, [waiting]);

  useEffect(() => {
    if (!shown || !screenDone) return;
    const limit = performance.now() + YIELD_MS;
    let timer = 0;
    let idle = 0;
    const check = () => {
      if (busy.size > 0 && performance.now() < limit) {
        timer = window.setTimeout(check, 200);
        return;
      }
      idle = window.requestIdleCallback(() => setCalm(shown), { timeout: 2000 });
    };
    timer = window.setTimeout(check, 200);
    return () => {
      window.clearTimeout(timer);
      window.cancelIdleCallback(idle);
    };
  }, [shown, screenDone]);

  // Giữ nguyên cây trang khi khung cha vẽ lại (mỗi nhịp cuộn đều báo vị trí lên trên).
  const rows = useMemo(() => {
    if (!geo || !loaded || !shown) return null;
    const { first, last, lead } = shown;
    const done = (n: number) => drawn.get(n) === sizeKey;
    const visible: number[] = [];
    const native = loaded.source.native;
    for (let n = Math.max(1, first - BEHIND); n <= Math.min(geo.pages, last + (native ? AHEAD : 1)); n++) visible.push(n);

    return visible.map((num) => {
      const list = notesByPage.get(num) ?? [];
      const tops = spread(list, geo.ph);
      const onScreen = num >= first && num <= last;
      // Thứ tự: trang đang đọc, phần còn lại trong khung nhìn, rồi trang sau và trang trước khi rảnh.
      // Bộ vẽ riêng tự xếp hàng theo `rank` nên trang nào cũng được gửi ngay.
      const allow = live && (native || num === lead || (onScreen
        ? done(lead)
        : calm === shown && (num > last || last === geo.pages || done(last + 1))));
      return (
        <div
          key={num}
          className="st-row"
          style={{ top: geo.top + (num - 1) * geo.pitch, width: geo.total, height: geo.ph }}
        >
          <div
            className="st-page"
            data-page={num}
            role="group"
            aria-label={`Trang ${num}`}
            style={{ left: geo.left, width: geo.pw, height: geo.ph }}
          >
            <PageView
              source={loaded.source}
              num={num}
              width={geo.pw}
              height={geo.ph}
              dpr={dpr}
              sizeKey={sizeKey}
              allow={allow}
              text={allow && onScreen}
              rank={rank}
              pause={pause}
              report={report}
            />
            {list.map(({ note, rect }) => rect && (
              <div
                key={note.id}
                className={`st-highlight${note.id === activeId ? " is-active" : ""}`}
                style={percent(rect)}
              />
            ))}
            {hitsByPage.get(num)?.map((hit) => hit.rects.map((rect, i) => (
              <div
                key={`${hit.key}:${i}`}
                className={`st-hit${hit.key === found.active ? " is-active" : ""}`}
                style={percent(rect)}
              />
            )))}
            {boxMode && drag?.page === num && <div className="st-draft" style={percent(dragRect(drag))} />}
          </div>
          <div className="st-folio" style={{ left: geo.left, width: geo.pw }}>
            {num} <span>/ {geo.pages}</span>
          </div>
          <div className="st-rail" style={{ left: Math.min(geo.w - GUTTER_RIGHT + 6, geo.left + geo.pw + 6) }}>
            {list.map(({ note, loose }, i) => {
              const title = note.title.trim() || "Ghi chú chưa đặt tên";
              return (
                <button
                  key={note.id}
                  type="button"
                  lang="vi"
                  className={`st-marker${loose ? " is-loose" : ""}${note.id === activeId ? " is-active" : ""}`}
                  data-mark={note.mark}
                  style={{ top: tops[i] ?? 0 }}
                  aria-label={`Mở ghi chú: ${title}${loose ? " (vị trí ước chừng)" : ""}`}
                  aria-current={note.id === activeId ? "true" : undefined}
                  onClick={() => latest.current.props.onOpen(note)}
                >
                  <span aria-hidden="true">{note.mark}</span>
                  <span className="st-tip" aria-hidden="true">
                    {title}
                    {loose && <small>Vị trí ước chừng</small>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    });
  }, [geo, loaded, shown, live, calm, drawn, sizeKey, dpr, notesByPage, hitsByPage, found.active, activeId, boxMode, drag, rank, pause, report]);

  return (
    <div
      ref={root}
      className={`st-pane${boxMode ? " st-boxing" : ""}`}
      data-lang={lang}
      role="region"
      aria-label={lang === "jp" ? "Sách tiếng Nhật" : "Sách tiếng Việt"}
      aria-busy={!loaded && !error}
      onPointerDownCapture={() => props.onFocus()}
      onWheelCapture={() => props.onFocus()}
    >
      <div
        ref={scroller}
        className="st-scroll"
        // Trang vừa bề ngang thì không cần thanh cuộn ngang, kể cả lúc khung vừa hẹp lại mà bố cục chưa kịp tính.
        style={{ overflowX: geo && geo.total <= geo.w ? "hidden" : "auto" }}
        tabIndex={0}
        lang={lang === "jp" ? "ja" : "vi"}
        aria-label="Nội dung sách"
        inert={hiddenBook}
        onScroll={onScroll}
        onWheel={takeOver}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => updateDrag(null)}
      >
        {geo && loaded && (
          <div className="st-book" style={{ width: geo.total, height: geo.height }}>
            {rows}
          </div>
        )}
      </div>

      {loaded && !hiddenBook && (finding ? (
        <Finder
          key={loaded.key}
          book={loaded}
          found={found}
          setFound={setFound}
          currentPage={currentPage}
          onJump={jumpToHit}
          onClose={closeFinder}
          focusTick={findTick}
        />
      ) : (
        <button type="button" className="st-find-open" onClick={openFinder} title="Tìm chữ trong sách (Ctrl+F)">
          <Search size={14} aria-hidden="true" /> Tìm chữ
        </button>
      ))}

      {shown && !hiddenBook && !error && !drawn.has(shown.lead) &&
        <div className="st-drawing" role="status"><span className="st-spinner" aria-hidden/> Đang hiện trang {shown.lead}…</div>}
      {!loaded && !error && (
        <div className="st-state" role="status">
          <span className="st-spinner" aria-hidden="true" />
          Đang mở {lang.toUpperCase()} · trang {target.page}…
        </div>
      )}
      {error && (
        <div className="st-state" role="alert">
          <TriangleAlert size={26} aria-hidden="true" />
          <p>{error}</p>
          <button type="button" onClick={() => { setProblem(null); setAttempt((n) => n + 1); }}>
            <RotateCcw size={15} aria-hidden="true" /> Thử lại
          </button>
        </div>
      )}
      {hiddenBook && (
        <div className="st-cover">
          <EyeOff size={28} aria-hidden="true" />
          <strong>Sách đang được che</strong>
          <p>Thử nhớ lại trước, rồi mở sách để đối chiếu.</p>
        </div>
      )}
    </div>
  );
}
