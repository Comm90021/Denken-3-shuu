import { itemById } from "./catalog";
import { HOC, monSach, timMuc } from "./hoc";
import { lienKetSoLoi } from "./normalise";
import type { AppData, LoaiLoi, MucSoLoi, SubjectKey } from "./types";

export { NHAN_LOAI_LOI } from "./defaults";

export function taoId(): string {
  const duoi = Math.floor(Math.random() * 36 ** 8).toString(36);
  return `loi-${Date.now().toString(36)}-${duoi}`;
}

export interface ViTri {
  sach: string;
  trang: number;
  maBuoi?: string;
}

function viTriMuc(id: string, maBuoi?: string): ViTri | undefined {
  const muc = timMuc(id);
  if (!muc) return;
  const sach = monSach.get(muc.mon)?.jp;
  if (!sach) return;
  return { sach, trang: muc.tu, ...(maBuoi ? { maBuoi } : {}) };
}

export function viTriTuCau(itemId: string): ViTri | undefined {
  const gan = HOC.gan[itemId];
  if (gan) return viTriMuc(gan[0], gan[2]);
}

function mucCuaDang(dangId: string): string {
  return dangId.split(".", 1)[0]!;
}

export function viTriTuDang(dangId: string): ViTri | undefined {
  const id = mucCuaDang(dangId);
  // Phiếu không gắn riêng với buổi nào. Nếu mục chia nhiều buổi, lấy buổi đầu.
  const buoi = HOC.buoi.find((b) => b.muc.some((m) => m.id === id));
  return viTriMuc(id, buoi?.ma);
}

export type NoiDungLoi = Omit<MucSoLoi, "id" | "taoLuc" | "updatedAt" | "daSua" | "daXoa">;

export function themSoLoi(data: AppData, input: NoiDungLoi, now: string): AppData {
  const muc: MucSoLoi = {
    id: taoId(), taoLuc: now, updatedAt: now,
    loai: input.loai, ghiChu: input.ghiChu, ...lienKetSoLoi(input), daSua: null,
  };
  return { ...data, updatedAt: now, soLoi: [...(data.soLoi ?? []), muc] };
}

function doiMuc(
  data: AppData,
  id: string,
  patch: Partial<NoiDungLoi & Pick<MucSoLoi, "daSua" | "daXoa">>,
  now: string,
): AppData {
  const soLoi = (data.soLoi ?? []).map((m) => {
    if (m.id !== id || m.daXoa) return m;
    const moi = { ...m, ...patch };
    return {
      id: m.id, taoLuc: m.taoLuc, updatedAt: now,
      loai: moi.loai, ghiChu: moi.ghiChu, ...lienKetSoLoi(moi), daSua: moi.daSua,
      ...(moi.daXoa ? { daXoa: true } : {}),
    };
  });
  return { ...data, updatedAt: now, soLoi };
}

export function suaSoLoi(data: AppData, id: string, patch: Partial<NoiDungLoi>, now: string): AppData {
  return doiMuc(data, id, patch, now);
}

export function danhDauDaSua(data: AppData, id: string, ngay: string | null, now: string): AppData {
  return doiMuc(data, id, { daSua: ngay }, now);
}

export function xoaSoLoi(data: AppData, id: string, now: string): AppData {
  return doiMuc(data, id, { daXoa: true }, now);
}

function monCuaLoi(m: MucSoLoi): SubjectKey | undefined {
  const sach = HOC.sach.mon.find((s) => s.jp === m.sach || s.vn === m.sach);
  return sach?.key ?? (m.itemId ? itemById.get(m.itemId)?.subject : undefined)
    ?? (m.dangId ? timMuc(mucCuaDang(m.dangId))?.mon : undefined);
}

export function locSoLoi(
  list: readonly MucSoLoi[],
  loc: { mon?: SubjectKey; loai?: LoaiLoi; caDaSua?: boolean },
): MucSoLoi[] {
  return list.filter((m) => !m.daXoa && (loc.caDaSua || !m.daSua) &&
    (!loc.loai || loc.loai === m.loai) && (!loc.mon || loc.mon === monCuaLoi(m)));
}

export function soLoiDangMo(data: AppData): MucSoLoi[] {
  return locSoLoi(data.soLoi ?? [], {}).sort((a, b) => b.taoLuc.localeCompare(a.taoLuc));
}

export function tongHopLoai(list: readonly MucSoLoi[]) {
  const dem = new Map<LoaiLoi, number>();
  for (const m of list) {
    if (!m.daXoa) dem.set(m.loai, (dem.get(m.loai) ?? 0) + 1);
  }
  return [...dem].map(([loai, so]) => ({ loai, so })).sort((a, b) => b.so - a.so);
}
