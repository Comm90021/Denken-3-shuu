import { chuongCuaMon, HOC, timMuc } from "./hoc";
import type { ChuongSach } from "./hoc-types";
import { nhomCuaDang, TAT_CA_DANG } from "./phieu";
import type { AppData, ReviewEvent, SubjectKey } from "./types";

export interface DongChuong {
  chuong: ChuongSach;
  chuaLam: string[];
  canLamLai: string[];
  dungChuaRo: string[];
  tuLamDung: string[];
  tongDang?: number;
  dangChac?: number;
}

function nhomCau(lichSu: ReviewEvent[], batDau: string) {
  for (let i = lichSu.length - 1; i >= 0; i--) {
    const e = lichSu[i]!;
    if (e.lapLai) continue;
    if (e.result === "wrong" || e.troGiup) return "canLamLai";
    return batDau && e.date >= batDau ? "tuLamDung" : "dungChuaRo";
  }
  return "chuaLam";
}

/** Mỗi câu thuộc đúng một chương và một nhóm, kể cả chương chưa học. */
export function banDoChuong(data: AppData, mon: SubjectKey): DongChuong[] {
  const dong = new Map<string, DongChuong>();
  for (const chuong of chuongCuaMon(mon)) {
    dong.set(chuong.id, { chuong, chuaLam: [], canLamLai: [], dungChuaRo: [], tuLamDung: [] });
  }
  for (const [id, [maMuc]] of Object.entries(HOC.gan)) {
    const muc = timMuc(maMuc);
    const d = muc && dong.get(muc.chuong);
    if (d) d[nhomCau(data.progress[id]?.history ?? [], data.batDauTuLam)].push(id);
  }
  for (const dang of TAT_CA_DANG) {
    const d = dong.get(nhomCuaDang(dang));
    if (!d) continue;
    const p = data.luyenTinh[dang.id];
    d.tongDang = (d.tongDang ?? 0) + 1;
    d.dangChac = (d.dangChac ?? 0) + Number((p?.tuLam ?? 0) > 0 && !p?.henLamLai);
  }
  return [...dong.values()];
}
