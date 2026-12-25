export type Lang = "jp" | "vi";

/** y tính từ mép trên trang (0..1). Có x, w, h thì (x, y) là góc trên bên trái của khung. */
export type Spot = { page: number; y: number; x?: number; w?: number; h?: number; stamp?: string };

export type Note = {
  id: string;
  ma: string;
  book: string;
  title: string;
  quote: string;
  thought: string;
  answer: string;
  mine: string;
  source: string;
  mark: "?" | "!" | "✓" | "•";
  ask: boolean;
  star: boolean;
  created: string;
  updated: string;
  images: string[];
  confidence: string;
  errorId?: string;
  jp: Spot;
  vi: Spot;
  linked: boolean;
  origin: Lang;
};

export type Pair = { book: string; jp: Spot; vi: Spot; label: string; verified: boolean };

export type NotebookData = { version: 1; notes: Note[]; journal: Record<string, string>; pairs: Pair[] };

export function emptyData(): NotebookData {
  return { version: 1, notes: [], journal: {}, pairs: [] };
}

/* ---------- Đọc và kiểm tra dữ liệu ---------- */

const BOOKS = ["KIKAI", "DENRYOKU", "RIRON", "HOUKI"];
const MARKS: readonly Note["mark"][] = ["?", "!", "✓", "•"];
const MAX_PAGE = 10000;
/** Sai số làm tròn được chấp nhận ở mép trang. */
const EDGE = 0.02;

type Raw = Record<string, unknown>;

function fail(where: string, why: string): never {
  throw new Error(`Sổ tay không hợp lệ: ${where} ${why}.`);
}

function asObject(value: unknown, where: string): Raw {
  if (typeof value !== "object" || value === null || Array.isArray(value)) fail(where, "sai cấu trúc");
  return value as Raw;
}

function asArray(value: unknown, where: string): unknown[] {
  if (!Array.isArray(value)) fail(where, "phải là một danh sách");
  return value;
}

/** Chữ chép từ PDF có thể lẫn ký tự điều khiển: bỏ chúng đi thay vì từ chối cả sổ. */
function asText(value: unknown, where: string): string {
  if (typeof value !== "string") fail(where, "phải là chữ");
  return value.replace(/[\u000B\u000C]/g, "\n").replace(/[\u0000-\u0008\u000E-\u001F\u007F]/g, "");
}

function asBool(value: unknown, where: string): boolean {
  if (typeof value !== "boolean") fail(where, "phải là đúng hoặc sai");
  return value;
}

function asBook(value: unknown, where: string): string {
  if (typeof value !== "string" || !BOOKS.includes(value)) fail(where, "không phải môn đã biết");
  return value;
}

function asDate(value: unknown, where: string): string {
  const match =
    typeof value === "string"
      ? /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(value)
      : null;
  if (!match || Number.isNaN(Date.parse(match[0]))) fail(where, "không phải ngày hợp lệ");
  // Date.parse có thể tự đổi 30/02 thành 02/03.
  const month = Number(match[2]);
  const date = new Date(Date.UTC(Number(match[1]), month - 1, Number(match[3])));
  if (date.getUTCMonth() !== month - 1) fail(where, "không phải ngày hợp lệ");
  return match[0];
}

function asUnit(value: unknown, where: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < -EDGE || value > 1 + EDGE) {
    fail(where, "phải nằm trong khoảng 0 đến 1");
  }
  return clamp(value, 0, 1);
}

function asSpot(value: unknown, where: string): Spot {
  const raw = asObject(value, where);
  const page = raw.page;
  if (typeof page !== "number" || !Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
    fail(`${where}, số trang`, `phải là số nguyên từ 1 đến ${MAX_PAGE}`);
  }
  const spot: Spot = { page, y: asUnit(raw.y, `${where}, tọa độ y`) };
  for (const key of ["x", "w", "h"] as const) {
    const part = raw[key];
    if (part !== undefined && part !== null) spot[key] = asUnit(part, `${where}, tọa độ ${key}`);
  }
  // Khung lấn qua mép trang thì thu lại cho vừa trang.
  if (spot.w !== undefined) spot.w = Math.min(spot.w, 1 - (spot.x ?? 0));
  if (spot.h !== undefined) spot.h = Math.min(spot.h, 1 - spot.y);
  if (raw.stamp !== undefined && raw.stamp !== null) spot.stamp = asText(raw.stamp, `${where}, phiên bản sách`);
  return spot;
}

function asImage(value: unknown, where: string): string {
  const head = typeof value === "string" ? /^data:image\/(?:png|jpeg|webp|gif);base64,/.exec(value)?.[0] : undefined;
  if (typeof value !== "string" || !head) fail(where, "phải là ảnh PNG, JPEG, WebP hoặc GIF");
  // Tách thành hai phép thử tuyến tính để ảnh vài MB không làm tràn bộ nhớ của regex.
  const body = value.slice(head.length);
  const padding = body.indexOf("=");
  const badPadding = padding >= 0 && !/^={1,2}$/.test(body.slice(padding, padding + 3));
  const badTail = padding >= 0 && body.length - padding > 2;
  if (!body || body.length % 4 !== 0 || badPadding || badTail || /[^A-Za-z0-9+/=]/.test(body)) {
    fail(where, "có dữ liệu ảnh bị hỏng");
  }
  return value;
}

function asNote(value: unknown, where: string): Note {
  const raw = asObject(value, where);
  const text = (key: string) => asText(raw[key], `${where}, mục "${key}"`);
  const id = text("id");
  if (!id.trim()) fail(where, "thiếu mã ghi chú");
  const mark = MARKS.find((m) => m === raw.mark);
  if (!mark) fail(where, "có dấu ghi chú lạ");
  const origin = raw.origin;
  if (origin !== "jp" && origin !== "vi") fail(where, "không rõ ngôn ngữ gốc");

  const note: Note = {
    id,
    ma: text("ma"),
    book: asBook(raw.book, `${where}, môn học`),
    title: text("title"),
    quote: text("quote"),
    thought: text("thought"),
    answer: text("answer"),
    mine: text("mine"),
    source: text("source"),
    mark,
    ask: asBool(raw.ask, `${where}, mục "ask"`),
    star: asBool(raw.star, `${where}, mục "star"`),
    created: asDate(raw.created, `${where}, ngày tạo`),
    updated: asDate(raw.updated, `${where}, ngày sửa`),
    images: asArray(raw.images, `${where}, ảnh`).map((image, i) => asImage(image, `${where}, ảnh ${i + 1}`)),
    confidence: text("confidence"),
    jp: asSpot(raw.jp, `${where}, vị trí tiếng Nhật`),
    vi: asSpot(raw.vi, `${where}, vị trí tiếng Việt`),
    linked: asBool(raw.linked, `${where}, mục "linked"`),
    origin,
  };
  if (raw.errorId !== undefined && raw.errorId !== null) note.errorId = text("errorId");
  return note;
}

function asPair(value: unknown, where: string): Pair {
  const raw = asObject(value, where);
  return {
    book: asBook(raw.book, `${where}, môn học`),
    jp: asSpot(raw.jp, `${where}, vị trí tiếng Nhật`),
    vi: asSpot(raw.vi, `${where}, vị trí tiếng Việt`),
    label: asText(raw.label, `${where}, tên`),
    verified: asBool(raw.verified, `${where}, mục "verified"`),
  };
}

/** Chuỗi rỗng là lần mở đầu tiên. Mọi nội dung khác phải đúng định dạng, nếu không sẽ báo lỗi. */
export function parseData(text: string): NotebookData {
  if (text === "") return emptyData();
  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("Không đọc được sổ tay: nội dung không phải JSON hợp lệ.");
  }
  const raw = asObject(value, "tệp");
  if (raw.version !== 1) fail("tệp", "không phải sổ tay phiên bản 1");

  const ids = new Set<string>();
  const notes = asArray(raw.notes, "danh sách ghi chú").map((item, i) => {
    const note = asNote(item, `ghi chú ${i + 1}`);
    if (ids.has(note.id)) fail(`ghi chú ${i + 1}`, "bị trùng mã");
    ids.add(note.id);
    return note;
  });
  const journal: Record<string, string> = {};
  for (const [key, body] of Object.entries(asObject(raw.journal, "nhật ký"))) {
    if (!key.trim() || key === "__proto__" || asText(key, "nhật ký") !== key) fail("nhật ký", "có mục sai tên");
    journal[key] = asText(body, `nhật ký "${key}"`);
  }
  const pairs = asArray(raw.pairs, "danh sách đoạn ghép").map((item, i) => asPair(item, `đoạn ghép ${i + 1}`));
  return { version: 1, notes, journal, pairs };
}

/* ---------- Đối chiếu vị trí Nhật - Việt ---------- */

type Rect = Spot & { x: number; w: number; h: number };
type Landmark = { pair: Pair; src: number; dst: number };

/** Mốc điểm đã xác nhận cách chỗ đang xem không quá mức này thì coi là trùng. */
const CLOSE = 0.012;
/** Độ lệch dọc được chấp nhận khi chọn một công thức. */
const FORMULA_REACH = 0.02;
/** Vùng chọn cao hơn mức này không còn là chọn riêng một công thức. */
const FORMULA_MAX_HEIGHT = 0.15;
const FORMULA_BOX = { x: 0.25, w: 0.5, h: 0.045 };
/** Chỉ nêu tên mốc gần nhất nếu nó cách không quá một trang. */
const NEAR_REACH = 1;
const EPS = 1e-6;
/** Đủ lớn để một mốc đã xác nhận thắng mọi mốc tự dò mâu thuẫn với nó. */
const VERIFIED_WEIGHT = 10000;

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

function isRect(spot: Spot): spot is Rect {
  return spot.x !== undefined && spot.w !== undefined && spot.h !== undefined && spot.w > 0 && spot.h > 0;
}

function centerY(spot: Spot): number {
  return spot.y + (spot.h ?? 0) / 2;
}

function centerX(spot: Spot): number | undefined {
  return spot.x === undefined ? undefined : spot.x + (spot.w ?? 0) / 2;
}

/** Số trang cộng với độ cao, thành một trục liên tục suốt cuốn sách. */
function position(spot: Spot): number {
  return spot.page + clamp(centerY(spot), 0, 1 - EPS);
}

function covers(rect: Rect, at: Spot): boolean {
  const slack = 0.005;
  if (rect.page !== at.page) return false;
  if (at.y < rect.y - slack || at.y + (at.h ?? 0) > rect.y + rect.h + slack) return false;
  // Không biết vị trí ngang thì chỉ tin khung rộng gần hết trang.
  if (at.x === undefined) return rect.w >= 0.5;
  return at.x >= rect.x - slack && at.x + (at.w ?? 0) <= rect.x + rect.w + slack;
}

/** Hai mốc sát nhau nhưng dẫn tới hai nơi khác nhau thì không mốc nào đủ chắc chắn. */
function pickClear(found: { pair: Pair; gap: number }[], to: Lang): Pair | undefined {
  const [best, ...rest] = [...found].sort((a, b) => a.gap - b.gap);
  if (!best) return undefined;
  const target = position(best.pair[to]);
  const conflict = rest.some((o) => o.gap - best.gap < 0.003 && Math.abs(position(o.pair[to]) - target) > CLOSE);
  return conflict ? undefined : best.pair;
}

function findMapped(from: Lang, to: Lang, at: Spot, verified: Pair[]): Pair | undefined {
  const found: { pair: Pair; gap: number }[] = [];
  for (const pair of verified) {
    const rect = pair[from];
    // Khung nhỏ nhất chứa vùng chọn là khung sát nghĩa nhất.
    if (isRect(rect) && isRect(pair[to]) && covers(rect, at)) found.push({ pair, gap: rect.w * rect.h });
  }
  return pickClear(found, to);
}

function findFormula(from: Lang, to: Lang, at: Spot, verified: Pair[]): Pair | undefined {
  const x = centerX(at);
  if (x === undefined || x < 0.2 || x > 0.8 || (at.h ?? 0) > FORMULA_MAX_HEIGHT) return undefined;
  const middle = centerY(at);
  const top = at.y;
  const bottom = at.y + (at.h ?? 0);
  const inside: { pair: Pair; gap: number }[] = [];
  const around: { pair: Pair; gap: number }[] = [];
  for (const pair of verified) {
    const spot = pair[from];
    if (isRect(spot) || spot.page !== at.page || !/^(?:F\d|Công thức)/.test(pair.label)) continue;
    const y = centerY(spot);
    const item = { pair, gap: Math.abs(y - middle) };
    if (y >= top && y <= bottom) inside.push(item);
    else if (y >= top - FORMULA_REACH && y <= bottom + FORMULA_REACH) around.push(item);
  }
  // Vùng chọn chứa nhiều công thức thì không đoán là công thức nào.
  if (new Set(inside.map((item) => item.pair.label)).size > 1) return undefined;
  return pickClear(inside.length ? inside : around, to);
}

function findPoint(from: Lang, to: Lang, at: Spot, verified: Pair[]): Pair | undefined {
  const found: { pair: Pair; gap: number }[] = [];
  for (const pair of verified) {
    const spot = pair[from];
    if (spot.page !== at.page || isRect(spot)) continue;
    const gap = Math.abs(centerY(spot) - centerY(at));
    if (gap <= CLOSE) found.push({ pair, gap });
  }
  return pickClear(found, to);
}

function formulaSpot(target: Spot): Spot {
  if (isRect(target)) return { ...target };
  const { x, w, h } = (target.page===256 || target.page===253 || target.page===252 || target.page===257)
    ? {x:.397,w:.206,h:.034}:FORMULA_BOX;
  return { ...target, x, w, h, y: clamp(centerY(target) - h / 2, 0, 1 - h) };
}

/** Chuỗi mốc tăng dần ở cả hai bản có tổng trọng số lớn nhất, loại các mốc chéo nhau. */
function monotonic(marks: Landmark[]): Landmark[] {
  const sorted = [...marks].sort((a, b) => a.src - b.src || a.dst - b.dst);
  // The atlas is already monotone. Only reconcile overlaps when a manual edit crosses a landmark.
  if (sorted.every((m,i)=>!i || (sorted[i-1]!.src+EPS<m.src && sorted[i-1]!.dst+EPS<m.dst))) return sorted;
  const steps: { mark: Landmark; score: number; prev: number }[] = [];
  let last = -1;
  let top = 0;
  sorted.forEach((mark, i) => {
    let score = 0;
    let prev = -1;
    steps.forEach((step, j) => {
      if (step.score > score && step.mark.src + EPS < mark.src && step.mark.dst + EPS < mark.dst) {
        score = step.score;
        prev = j;
      }
    });
    score += mark.pair.verified ? VERIFIED_WEIGHT : 1;
    steps.push({ mark, score, prev });
    if (score > top) {
      top = score;
      last = i;
    }
  });
  const chain: Landmark[] = [];
  for (let step = steps[last]; step; step = steps[step.prev]) chain.push(step.mark);
  return chain.reverse();
}

// Input arrays are immutable; invalidate the route when a pair is added or unlinked.
const routes = new WeakMap<Pair[],Map<string,{chain:Landmark[];verified:Pair[]}>>();
export function matchSpot(
  from: Lang,
  at: Spot,
  pairs: Pair[],
  count: number,
): { spot: Spot; near?: Pair; exact: boolean } {
  const to: Lang = from === "jp" ? "vi" : "jp";
  // Chưa biết số trang (sách đang mở) thì tạm không giới hạn.
  const pages = count >= 1 ? Math.floor(count) : MAX_PAGE;
  const key = from + pages;
  let perBook = routes.get(pairs);
  if (!perBook) { perBook=new Map(); routes.set(pairs,perBook); }
  let route=perBook.get(key);
  if (!route) {
    const usable=pairs.filter(p=>p[to].page>=1 && p[to].page<=pages);
    route={verified:usable.filter(p=>p.verified),chain:monotonic(usable.map(pair => ({pair,src:position(pair[from]),dst:position(pair[to])})))};
    perBook.set(key,route);
  }
  const {verified,chain}=route;

  const mapped = findMapped(from, to, at, verified);
  if (mapped) return { spot: { ...mapped[to] }, near: mapped, exact: true };

  const formula = findFormula(from, to, at, verified);
  if (formula) return { spot: formulaSpot(formula[to]), near: formula, exact: true };

  const point = findPoint(from, to, at, verified);
  if (point) return { spot: { page: point[to].page, y: clamp(centerY(point[to]), 0, 1) }, near: point, exact: true };

  const here = position(at);

  let left: Landmark | undefined;
  let right: Landmark | undefined;
  for (const mark of chain) {
    if (mark.src <= here) left = mark;
    else {
      right = mark;
      break;
    }
  }

  let there = here;
  if (left && right) there = left.dst + ((here - left.src) / (right.src - left.src)) * (right.dst - left.dst);
  else {
    const edge = left ?? right;
    if (edge) there = edge.dst + here - edge.src;
  }
  there = clamp(there, 1, pages + 1 - EPS);
  const page = Math.floor(there);
  const spot: Spot = { page, y: there - page };

  const nearest = left && right ? (here - left.src <= right.src - here ? left : right) : (left ?? right);
  if (nearest && Math.abs(nearest.src - here) <= NEAR_REACH) return { spot, near: nearest.pair, exact: false };
  return { spot, exact: false };
}

/* ---------- Hiển thị ---------- */

/** Ngày theo giờ máy, dạng YYYY-MM-DD. Bỏ trống là hôm nay, ngày sai trả về chuỗi rỗng. */
export function day(iso?: string): string {
  // Chuỗi chỉ có ngày đã là ngày địa phương, đọc qua Date sẽ bị hiểu là UTC.
  if (iso !== undefined) {
    try { asDate(iso,"Ngày"); } catch { return ""; }
    if (iso.length===10) return iso;
  }
  const date = iso === undefined ? new Date() : new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number, size = 2) => String(n).padStart(size, "0");
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function labelFor(key: string): string {
  const match = /^([FVLHB§])\s*(\d.*)$/.exec(key.trim());
  if (!match) return key;
  const [, kind, ref = ""] = match;
  switch (kind) {
    case "F":
      return `Công thức (${ref})`;
    case "V":
      return `Ví dụ ${ref}`;
    case "L":
      return `Lời giải ví dụ ${ref}`;
    case "H":
      return `Hình ${ref}`;
    case "B":
      return `Bảng ${ref}`;
    default:
      return `Mục ${ref}`;
  }
}
