/** Phần dùng chung của màn Luyện tính: tên nhóm, huy chương, nhớ lựa chọn. */
import { timChuong } from "../../lib/hoc";
import type { LuyenTinhDang } from "../../lib/types";
import { nhomCuaDang, TAT_CA_DANG } from "../../lib/phieu";
import type { Dang } from "../../lib/phieu";

export type KieuTraLoi = "nhap" | "trac";

const KHOA_KIEU = "denken.luyenTinh.kieu";

export function docKieu(): KieuTraLoi {
  try {
    return localStorage.getItem(KHOA_KIEU) === "trac" ? "trac" : "nhap";
  } catch {
    return "nhap";
  }
}
export function ghiKieu(k: KieuTraLoi): void {
  try {
    localStorage.setItem(KHOA_KIEU, k);
  } catch {
    /* không nhớ được cũng không sao */
  }
}

const TEN_MON: Record<string, string> = { kikai: "機械", riron: "理論", denryoku: "電力", houki: "法規" };

/** "GOC" -> "Nền tảng"; "KIKAI-3" -> "機械 ch3 誘導機". Trả { ja, vi } để phần vi bọc t(). */
export function tenNhom(nhom: string): { chinh: string; phu: string } {
  if (nhom === "GOC") return { chinh: "Nền tảng", phu: "" };
  const c = timChuong(nhom);
  if (!c) return { chinh: nhom, phu: "" };
  return { chinh: `${TEN_MON[c.mon] ?? ""} ch${c.so} ${c.ja}`.trim(), phu: c.vi };
}

/** Các nhóm theo thứ tự xuất hiện trong TAT_CA_DANG. */
export function cacNhom(): string[] {
  const ra: string[] = [];
  for (const d of TAT_CA_DANG) {
    const n = nhomCuaDang(d);
    if (!ra.includes(n)) ra.push(n);
  }
  return ra;
}

export type Huy = "vang" | "bac" | "dong" | null;
export function huyChuong(s?: LuyenTinhDang): Huy {
  const m = s?.chuoiMax ?? 0;
  return m >= 8 ? "vang" : m >= 5 ? "bac" : m >= 3 ? "dong" : null;
}

export function tiLeDung(s?: LuyenTinhDang): number {
  return s && s.lam > 0 ? Math.round((s.dung / s.lam) * 100) : 0;
}

export function dangNgauNhien(ds: Dang[], tru?: string): Dang | undefined {
  const pool = ds.length > 1 && tru ? ds.filter((d) => d.id !== tru) : ds;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function giay(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const KHOA_XEM_HINH = "denken.luyenTinh.xemHinh";
export function docXemHinh(): boolean {
  try {
    return localStorage.getItem(KHOA_XEM_HINH) === "1";
  } catch {
    return false;
  }
}
export function ghiXemHinh(b: boolean): void {
  try {
    localStorage.setItem(KHOA_XEM_HINH, b ? "1" : "0");
  } catch {
    /* không nhớ được cũng không sao */
  }
}
