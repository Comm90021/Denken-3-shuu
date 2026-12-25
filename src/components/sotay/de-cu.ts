/** Câu đề cũ của một buổi: thứ tự làm, khung câu trong đề PDF và cách ghép hình. */
import khung from "../../data/de-thi-khung.json";
import { cauCuaBuoi, timBuoi } from "../../lib/hoc";
import { tenDeThiCuaBai } from "../../lib/de-thi";
import { statusOf } from "../../lib/stats";
import type { AppData, CatalogItem } from "../../lib/types";
import { platform } from "../../platform";

/** Trang, trên, dưới, trái, phải; đo khi vẽ trang rộng 1000 điểm. */
export type Doan = [number, number, number, number, number];
const KHUNG = khung as unknown as Record<string, { b: number; c: Doan[][] }>;
const LE = 14;
const GIUA = 18;

export const khoaDe = (i: Pick<CatalogItem, "exam" | "subject">) => `${i.exam}|${i.subject}`;
export const coDe = (i: CatalogItem) => !!KHUNG[khoaDe(i)];
export function doanCua(i: CatalogItem): Doan[] {
  return KHUNG[khoaDe(i)]?.c[Number(i.question.replace(/\D/g, "")) - 1] ?? [];
}

/** Câu nên làm trước đứng đầu, còn lại giữ thứ tự danh mục. */
export function dsCau(ma: string): CatalogItem[] {
  const nen = timBuoi(ma)?.deNghi ?? [], thu = (i: CatalogItem) => { const k = nen.indexOf(i.id); return k < 0 ? nen.length : k; };
  return [...cauCuaBuoi(ma)].sort((a, b) => thu(a) - thu(b));
}
export type Loc = "tat" | "chua" | "sai";
export function hopLoc(data: AppData, i: CatalogItem, loc: Loc): boolean {
  const tt = statusOf(data, i.id);
  return loc === "tat" || (loc === "chua" ? tt === "todo" : tt === "wrong" || tt === "relearned");
}

/** Vùng cắt của từng đoạn, theo điểm ảnh của trang rộng `w`. Các đoạn dùng chung lề trái phải để chữ thẳng hàng. */
export function vungCat(ds: Doan[], w: number, cao: number, ca = false) {
  const k = w / 1000, trai = Math.min(...ds.map((d) => d[3])), phai = Math.max(...ds.map((d) => d[4]));
  // Bảng sát mép giấy bị dò thiếu đường kẻ ngoài: lấy hết lề.
  const x = ca || trai < 80 ? 0 : Math.round((trai - LE) * k), r = ca || phai > 940 ? w : Math.round((phai + LE) * k);
  return ds.map(([trang, t, d]) => {
    const y = ca ? 0 : Math.max(0, Math.round((t - LE) * k)), b = ca ? cao : Math.min(cao, Math.round((d + LE) * k));
    return { trang, x, y, w: r - x, h: b - y };
  });
}

/** Tải đề nếu máy chưa có, rồi ghép các đoạn của câu thành một hình. */
export async function veCau(i: CatalogItem, rong = 1700): Promise<HTMLCanvasElement> {
  const api = platform.soTay!, ten = tenDeThiCuaBai(i), ds = doanCua(i);
  if (!ten || !ds.length) throw Error("Trung tâm thi không còn đăng đề kỳ này.");
  const co = await api.deCo(khoaDe(i), ten);
  if (!co.ok) throw Error(co.error || "Chưa tải được đề.");
  // Tệp đề khác bản đã đo (người học tự bỏ vào, hoặc trung tâm thay tệp): đưa cả trang, không cắt nhầm.
  const ca = co.size !== KHUNG[khoaDe(i)]!.b;
  const trang = await Promise.all([...new Set(ds.map((d) => d[0]))].map(async (p) => [p, await api.deTrang(ten, p, rong)] as const));
  const theo = new Map(trang);
  const cat = ds.map((d) => theo.get(d[0])!).map((r, n) => vungCat(ds, r.width, r.height, ca)[n]!);
  const c = document.createElement("canvas");
  c.width = Math.max(...cat.map((v) => v.w));
  c.height = cat.reduce((s, v) => s + v.h, GIUA * (cat.length - 1));
  const ctx = c.getContext("2d", { alpha: false })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  let y = 0;
  for (const v of cat) {
    const r = theo.get(v.trang)!;
    const px = new Uint8ClampedArray(r.bytes.buffer as ArrayBuffer, r.bytes.byteOffset, r.bytes.byteLength);
    ctx.putImageData(new ImageData(px, r.width, r.height), -v.x, y - v.y, v.x, v.y, v.w, v.h);
    y += v.h + GIUA;
  }
  return c;
}

/** Hình đủ nét để ôn lại và hỏi Gemini, nhưng nhẹ để sổ tay không phình. */
export function anhGhi(c: HTMLCanvasElement): string {
  const w = Math.min(1000, c.width), o = document.createElement("canvas");
  o.width = w;
  o.height = Math.round((c.height * w) / c.width);
  const ctx = o.getContext("2d", { alpha: false })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(c, 0, 0, o.width, o.height);
  return o.toDataURL("image/webp", 0.8);
}

/** Tải sẵn mọi đề của môn. Trả về số đề đã có; dừng ngay khi mất mạng. */
export async function taiCaMon(ds: readonly CatalogItem[], bao: (xong: number, tong: number) => void, con: () => boolean): Promise<string> {
  const de = [...new Map(ds.filter(coDe).map((i) => [khoaDe(i), i])).values()];
  let n = 0;
  bao(0, de.length);
  for (const i of de) {
    if (!con()) return "";
    const r = await platform.soTay!.deCo(khoaDe(i), tenDeThiCuaBai(i)!);
    if (!r.ok) return r.error || "Chưa tải được đề.";
    bao(++n, de.length);
  }
  return "";
}
