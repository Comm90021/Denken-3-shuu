/** Lịch ôn lại ghi chú. Lưu trong nhật ký Sổ tay (khoá "on:" + mã ghi chú), nên bản xuất cũ và mới vẫn đọc được nhau. */
import { day, type Note, type NotebookData } from "./model";

export interface Lich { den: string; buoc: number }
export type KetQua = "quen" | "tam" | "nho";
type Nhat = Record<string, string>;

/** Số ngày nghỉ sau mỗi lần nhớ được. */
const NGHI = [2, 5, 12, 25, 50, 90];
export const khoa = (id: string) => "on:" + id;

export function congNgay(ngay: string, them: number): string {
  const [y = 1970, m = 1, d = 1] = ngay.split("-").map(Number);
  const r = new Date(Date.UTC(y, m - 1, d + them));
  return r.toISOString().slice(0, 10);
}

/** Vết tô vàng đơn thuần không thành thẻ; chỗ hỏi, chỗ quan trọng và ghi chú có lời thì có. */
export function laThe(n: Note): boolean {
  return n.mark === "?" || n.mark === "!" || n.star || !!n.answer.trim() || !!n.mine.trim();
}

/** Ghi chú chưa ôn lần nào thì hẹn từ hôm sau ngày viết. */
export function lichCua(nhat: Nhat, n: Note): Lich {
  try {
    const v = JSON.parse(nhat[khoa(n.id)] || "null") as Lich | null;
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v.den) && Number.isInteger(v.buoc) && v.buoc >= 0 && v.buoc <= NGHI.length) return v;
  } catch { /* lịch hỏng thì coi như chưa ôn */ }
  return { den: congNgay(day(n.created) || day(), 1), buoc: 0 };
}

export function cham(cu: Lich, kq: KetQua, homNay: string): Lich {
  if (kq === "quen") return { den: congNgay(homNay, 1), buoc: 0 };
  if (kq === "tam") return { den: congNgay(homNay, Math.ceil((NGHI[cu.buoc - 1] ?? 1) / 2)), buoc: cu.buoc };
  const buoc = Math.min(NGHI.length, cu.buoc + 1);
  return { den: congNgay(homNay, NGHI[buoc - 1]!), buoc };
}

/** Thẻ đến hạn, thẻ hẹn sớm nhất trước. */
export function denHan(d: Pick<NotebookData, "notes" | "journal">, homNay: string): Note[] {
  return d.notes.filter(laThe).map((n) => ({ n, den: lichCua(d.journal, n).den }))
    .filter((x) => x.den <= homNay).sort((a, b) => a.den.localeCompare(b.den)).map((x) => x.n);
}

/** Màn Hôm nay chỉ cần các ngày hẹn, khỏi đọc cả sổ (có ảnh) mỗi lần mở app. */
const KHO = "soTay.on";
export const DOI_ON = "denken:doi-on";
export function nhoHen(d: Pick<NotebookData, "notes" | "journal">) {
  try {
    const moi = JSON.stringify(d.notes.filter(laThe).map((n) => lichCua(d.journal, n).den).sort());
    if (localStorage.getItem(KHO) === moi) return;
    localStorage.setItem(KHO, moi);
    window.dispatchEvent(new Event(DOI_ON));
  } catch { /* không bắt buộc */ }
}
/** null = chưa đếm bao giờ. */
export function soDenHan(homNay: string): number | null {
  try {
    const v = JSON.parse(localStorage.getItem(KHO) || "null");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string" && x <= homNay).length : null;
  } catch { return null; }
}
