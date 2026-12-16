import { coDapAn } from "../components/ChonDapAn";
import { canLamLai } from "./lam-lai";
import { items } from "./catalog";
import { HOC, tenDang, timBuoi, timMuc } from "./hoc";
import { kyGanNhat } from "./on-hom-nay";
import { TAT_CA_DANG, taoBai, type BaiTinh, type Dang } from "./phieu";
import { daysBetween, isDue } from "./srs";
import type { AppData, CatalogItem, SubjectKey } from "./types";

export type CauKiemTra = { id: string; ten: string; muc: string } & (
  | { loai: "tinh"; bai: BaiTinh }
  | { loai: "de"; cau: CatalogItem }
);

export function monMacDinh(data: AppData, ngay: string): SubjectKey {
  const ky = kyGanNhat(data.thiThang, ngay);
  if (ky) return ky.mon;
  const ma = Object.keys(data.hocSach).filter((m) => timBuoi(m))
    .sort((a, b) => data.hocSach[b]!.updatedAt.localeCompare(data.hocSach[a]!.updatedAt))[0];
  return (ma && timBuoi(ma)?.mon) || "riron";
}

/** Bốc số một lần cho mỗi phần tử, không gọi ngẫu nhiên trong hàm so sánh. */
function xep<T>(ds: T[], diem: (x: T) => number, boc: () => number) {
  return ds.map((x) => ({ x, diem: diem(x), phu: boc() }))
    .sort((a, b) => a.diem - b.diem || a.phu - b.phu).map((a) => a.x);
}

export function chonSau(data: AppData, mon: SubjectKey, ngay: string, trac: boolean, boc: () => number): CauKiemTra[] {
  const daHoc = new Set(HOC.buoi.filter((b) => data.hocSach[b.ma]?.xong).flatMap((b) => b.muc.map((m) => m.id)));
  const daTinh = TAT_CA_DANG.filter((d) => daHoc.has(d.muc) || (data.luyenTinh[d.id]?.lam ?? 0) > 0);
  const denHan = new Set(canLamLai(data, ngay));
  const diemTinh = (d: Dang) => {
    const p = data.luyenTinh[d.id];
    if (!p) return 0.5;
    return (denHan.has(d.id) ? -2 : 0) + (p.dung + 1) / (p.lam + 2) - (p.lam && !p.chuoi ? 0.2 : 0)
      - (p.lanCuoi && daysBetween(p.lanCuoi, ngay) > 7 ? 0.1 : 0);
  };
  const dang = xep(daTinh.filter((d) => timMuc(d.muc)?.mon === mon), diemTinh, boc).slice(0, 3);
  if (dang.length && dang.length < 3) {
    dang.push(...xep(daTinh.filter((d) => d.muc.startsWith("GOC")), diemTinh, boc).slice(0, 3 - dang.length));
  }
  if (dang.length === 3) {
    const hat = new Set<number>();
    return [...dang, ...dang].map((d) => {
      let seed = Math.floor(boc() * 0x100000000);
      let bai = taoBai(d, seed, trac);
      // taoBai có thể tự đổi hạt nếu gặp bộ số xấu.
      while (hat.has(bai.seed)) {
        seed = (seed + 1) >>> 0;
        bai = taoBai(d, seed, trac);
      }
      hat.add(bai.seed);
      return { loai: "tinh", id: d.id, ten: d.ten, muc: d.muc, bai };
    });
  }

  const nhom = new Map<string, CatalogItem[]>();
  const daGap = new Set<string>();
  for (const cau of items) {
    const gan = HOC.gan[cau.id];
    if (cau.subject !== mon || !gan || !gan[1]) continue;
    const [, id, ma] = gan;
    if (data.hocSach[ma]?.xong || data.progress[cau.id]) daGap.add(id);
    if (!coDapAn(cau)) continue;
    if (!nhom.has(id)) nhom.set(id, []);
    nhom.get(id)!.push(cau);
  }
  const doChac = (cau: CatalogItem) => {
    const tt = data.progress[cau.id]?.status ?? "todo";
    return { wrong: 0, relearned: 1, todo: 2, correct: 3 }[tt];
  };
  const uuTien = (cau: CatalogItem) => {
    const p = data.progress[cau.id];
    return isDue(p, ngay) ? 0 : p?.status === "wrong" ? 1 : !p || p.status === "todo" ? 2 : 3;
  };
  const ds = [...nhom].filter(([id, cacCau]) => daGap.has(id) && cacCau.length >= 2);
  if (ds.length < 3) return [];
  const ba = xep(ds, ([, cau]) => cau.reduce((s, c) => s + doChac(c), 0) / cau.length, boc)
    .slice(0, 3).map(([id, cau]) => ({ id, cap: xep(cau, uuTien, boc) }));
  return [0, 1].flatMap((i) => ba.map(({ id, cap }): CauKiemTra => {
    const cau = cap[i]!;
    return { loai: "de", id, ten: tenDang(id) || id, muc: HOC.gan[cau.id]![0], cau };
  }));
}
