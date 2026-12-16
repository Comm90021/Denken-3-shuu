import { platform } from "../platform";
import type { OpResult } from "./types";

export interface TrangSach {
  dir: string;
  file: string;
  trang: number;
  ma?: string;
}

const KHOA = "sach.docNhanh";
let mo: ((d: TrangSach) => void) | undefined;
export function nhanLenhDoc(fn: (d: TrangSach) => void) {
  mo = fn;
  return () => { if (mo === fn) mo = undefined; };
}
export function docNhanhBat() {
  if (!platform.docTrang) return false;
  try { return localStorage.getItem(KHOA) !== "off"; } catch { return true; }
}
export function doiDocNhanh(bat: boolean) {
  try { localStorage.setItem(KHOA, bat ? "on" : "off"); } catch { /* không bắt buộc */ }
}
export async function moTrongApp(dir: string, file: string, trang: number, ma?: string): Promise<OpResult> {
  if (mo && docNhanhBat() && /^(KIKAI|DENRYOKU|RIRON|HOUKI)_(JP|VI)\.pdf$/i.test(file)) {
    mo({dir, file: file.slice(0,-4).toUpperCase() + ".pdf", trang, ma});
    return { ok: true };
  }
  return platform.moSach(dir, file, trang);
}
