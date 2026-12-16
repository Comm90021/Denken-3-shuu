/**
 * Tra cứu bộ "học theo sách" (src/data/hoc/hoc.json).
 *
 * Mọi màn hình mới (Học sách, Luyện tính, Bài giảng, Hôm nay) và các chỗ sửa
 * trong màn cũ (chi tiết bài, danh sách bài) đều đi qua file này, không ai
 * tự đọc hoc.json. Xem docs/TIEN-ICH.md.
 */

import raw from "../data/hoc/hoc.json";
import { moTrongApp } from "./doc-nhanh";
import { items } from "./catalog";
import { doiChieuHouki } from "./houki-vi";
import type { BuoiHoc, ChuongSach, HocData, MonSach, MucSach } from "./hoc-types";
import type { AppData, BuoiTienDo, CatalogItem, OpResult, Settings, SubjectKey } from "./types";

const goc = raw as unknown as HocData;
export const HOC: HocData = { ...goc, buoi: goc.buoi.map(doiChieuHouki) };

export const MON_THU_TU: SubjectKey[] = ["riron", "denryoku", "kikai", "houki"];

export const monSach = new Map<SubjectKey, MonSach>(HOC.sach.mon.map((m) => [m.key, m]));
const buoiTheoMa = new Map(HOC.buoi.map((b) => [b.ma, b]));
const mucTheoId = new Map(HOC.muc.map((m) => [m.id, m]));
const chuongTheoId = new Map(HOC.chuong.map((c) => [c.id, c]));

export function timBuoi(ma: string): BuoiHoc | undefined {
  return buoiTheoMa.get(ma);
}
export function timMuc(id: string): MucSach | undefined {
  return mucTheoId.get(id);
}
export function timChuong(id: string): ChuongSach | undefined {
  return chuongTheoId.get(id);
}

/** Các buổi của một môn, đúng thứ tự học. */
export function buoiCuaMon(mon: SubjectKey): BuoiHoc[] {
  return HOC.buoi.filter((b) => b.mon === mon);
}
export function chuongCuaMon(mon: SubjectKey): ChuongSach[] {
  return HOC.chuong.filter((c) => c.mon === mon);
}
export function mucCuaChuong(chuongId: string): MucSach[] {
  return HOC.muc.filter((m) => m.chuong === chuongId);
}
export function buoiCuaChuong(chuongId: string): BuoiHoc[] {
  return HOC.buoi.filter((b) => b.chuong === chuongId);
}

/** Tên dạng 過去問 theo mã ("KIKAI-1-1.1"). */
export function tenDang(ma: string): string {
  return HOC.dang[ma] ?? "";
}

export interface GanCau {
  muc: MucSach;
  maDang: string;
  tenDang: string;
  buoi: BuoiHoc | undefined;
  /** "Tính" | "Lý thuyết" | "Điền chỗ trống" | "Chọn đáp án" | "Khác" */
  loai: string;
}

/** Câu 過去問 (id catalog) nằm ở mục nào của sách, dạng nào, học ở buổi nào. */
export function ganCuaCau(itemId: string): GanCau | null {
  const g = HOC.gan[itemId];
  if (!g) return null;
  const muc = mucTheoId.get(g[0]);
  if (!muc) return null;
  return {
    muc,
    maDang: g[1],
    tenDang: HOC.dang[g[1]] ?? "",
    buoi: g[2] ? buoiTheoMa.get(g[2]) : undefined,
    loai: g[3],
  };
}

/** id các câu 過去問 thuộc một mục (hoặc một dạng nếu truyền maDang). */
export function cauCuaMuc(mucId: string, maDang?: string): string[] {
  const out: string[] = [];
  for (const [id, g] of Object.entries(HOC.gan)) {
    if (g[0] === mucId && (maDang === undefined || g[1] === maDang)) out.push(id);
  }
  return out;
}

// Một buổi có thể học nhiều mục, hoặc chỉ một phần của một mục dài.
// Dùng mã buổi trong bảng gắn câu và giữ cùng thứ tự với Danh sách bài.
let cauTheoBuoi: Map<string, CatalogItem[]> | undefined;
export function cauCuaBuoi(ma: string): readonly CatalogItem[] {
  if (!cauTheoBuoi) {
    cauTheoBuoi = new Map();
    for (const item of items) {
      const buoi = HOC.gan[item.id]?.[2];
      if (!buoi) continue;
      const ds = cauTheoBuoi.get(buoi);
      if (ds) ds.push(item);
      else cauTheoBuoi.set(buoi, [item]);
    }
  }
  return cauTheoBuoi.get(ma) ?? [];
}

/* ---------------- tiến độ ---------------- */

export function daXong(hocSach: AppData["hocSach"], ma: string): boolean {
  return Boolean(hocSach[ma]?.xong);
}

export function tienDoMon(
  hocSach: AppData["hocSach"],
  mon: SubjectKey,
): { xong: number; tong: number } {
  const ds = buoiCuaMon(mon);
  return { xong: ds.filter((b) => daXong(hocSach, b.ma)).length, tong: ds.length };
}

/** Buổi chưa xong đầu tiên của môn (theo thứ tự sách); undefined nếu đã xong hết. */
export function buoiTiepTheo(hocSach: AppData["hocSach"], mon: SubjectKey): BuoiHoc | undefined {
  return buoiCuaMon(mon).find((b) => !daXong(hocSach, b.ma));
}

export function tienDoBuoi(hocSach: AppData["hocSach"], ma: string): BuoiTienDo | undefined {
  return hocSach[ma];
}

/* ---------------- sách PDF ---------------- */

/** Thư mục sách đang dùng: cài đặt của người học, không có thì mặc định. */
export function thuMucSach(settings: Settings): string {
  return settings.thuMucSach?.trim() || HOC.sach.thuMuc;
}

/** Tên file sách của môn: bản "jp" (gốc) hay "vi" (dịch). */
export function fileSach(mon: SubjectKey, ban: "jp" | "vi"): string {
  const m = monSach.get(mon);
  if (!m) return "";
  return ban === "jp" ? m.jp : m.vn;
}

/** Tất cả tên file sách (8 file), để kiểm tra thư mục. */
export function tatCaFileSach(): string[] {
  return HOC.sach.mon.flatMap((m) => [m.jp, m.vn]);
}

/** Mở sách của môn ở trang `trang` (số trang file PDF). */
export function moTrangSach(
  settings: Settings,
  mon: SubjectKey,
  ban: "jp" | "vi",
  trang: number,
  ma?: string,
): Promise<OpResult> {
  return moTrongApp(thuMucSach(settings), fileSach(mon, ban), trang, ma);
}

/**
 * Mở sách theo mã kiểu trong bài giảng: "KIKAI_JP", "RIRON_VI"…
 * (link `[[sach:KIKAI_JP:33]]` trong ghi chú).
 */
export function moSachTheoMa(settings: Settings, maSach: string, trang: number): Promise<OpResult> {
  const file = /\.pdf$/i.test(maSach) ? maSach : `${maSach}.pdf`;
  return moTrongApp(thuMucSach(settings), file, trang);
}
