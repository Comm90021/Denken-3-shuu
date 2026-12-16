/**
 * Đồng hồ buổi học. Tính theo mốc giờ thật để giữ đúng thời lượng khi
 * cửa sổ ở nền và trình duyệt gọi bộ đếm trễ.
 */
import { useSyncExternalStore } from "react";

export const TEN_CHANG = ["Học", "Làm", "Chữa"] as const;
const PHUT = 60_000;
const KHOA = "hocSach.dongHo.v1";
type PhutBuoi = [number, number, number];

/** Cùng giới hạn với Cài đặt, kể cả khi đọc sổ cũ hoặc số liệu nhập tay. */
export function phutBuoi(p?: readonly number[]): PhutBuoi {
  const phut = (i: number, macDinh: number) => {
    const n = p?.[i];
    return typeof n === "number" && Number.isFinite(n)
      ? Math.min(240, Math.max(1, Math.round(n)))
      : macDinh;
  };
  return [phut(0, 60), phut(1, 30), phut(2, 30)];
}

export interface TrangThaiDongHo {
  ma: string;
  /** Chốt thời lượng lúc bắt đầu. Đổi cài đặt chỉ ảnh hưởng buổi sau. */
  phut: PhutBuoi;
  chang: number;
  chay: boolean;
  /** Thời gian còn lại tính tại mốc tuLuc. Tạm dừng thì giữ nguyên. */
  conLaiMs: number;
  tuLuc: number;
  /** Hết chặng cuối, đang chờ người học xác nhận. */
  hetHet: boolean;
  /** Phần thời gian đã học chưa cộng vào sổ. */
  chuaGhiMs: number;
  /** Chỉ dùng trong lúc hỏi đổi buổi, không ghi vào bản khôi phục. */
  doi?: { ma: string; phut: PhutBuoi; tiep: boolean };
}

let cur: TrangThaiDongHo | null = null;
const nguoiNghe = new Set<() => void>();

function phat(s: TrangThaiDongHo | null) {
  cur = s;
  luuDongHo();
  nguoiNghe.forEach((f) => f());
}

export function subscribeDongHo(f: () => void): () => void {
  nguoiNghe.add(f);
  return () => nguoiNghe.delete(f);
}
export function layDongHo(): TrangThaiDongHo | null {
  return cur;
}
export function useDongHo(): TrangThaiDongHo | null {
  return useSyncExternalStore(subscribeDongHo, layDongHo, layDongHo);
}

function daQua(s: TrangThaiDongHo, now: number) {
  return s.chay ? Math.max(0, now - s.tuLuc) : 0;
}

export function giayConLai(s: TrangThaiDongHo, now = Date.now()): number {
  return Math.max(0, Math.ceil((s.conLaiMs - daQua(s, now)) / 1000));
}

function sangChang(s: TrangThaiDongHo) {
  if (s.chang + 1 >= s.phut.length) {
    s.chay = false;
    s.hetHet = true;
    s.conLaiMs = 0;
  } else {
    s.chang += 1;
    s.conLaiMs = s.phut[s.chang]! * PHUT;
  }
}

/** Chỉ cộng thời gian ở các chặng đang chạy, tối đa tới hết chặng cuối. */
function tinhDen(s: TrangThaiDongHo, now: number): TrangThaiDongHo {
  const moi = { ...s, tuLuc: now };
  let du = daQua(s, now);
  while (du > 0 && moi.chay) {
    const them = Math.min(moi.conLaiMs, du);
    moi.chuaGhiMs += them;
    moi.conLaiMs -= them;
    du -= them;
    if (moi.conLaiMs === 0) sangChang(moi);
  }
  return moi;
}

/** Chỉ lưu phần chưa ghi và vị trí, không dùng giờ lúc đóng để tính phút khi mở lại. */
export function luuDongHo(): void {
  try {
    if (!cur) {
      localStorage.removeItem(KHOA);
      return;
    }
    const { ma, phut, chang, conLaiMs, chuaGhiMs, hetHet } = tinhDen(cur, Date.now());
    localStorage.setItem(KHOA, JSON.stringify({ ma, phut, chang, conLaiMs, chuaGhiMs, hetHet }));
  } catch {
    // Nếu WebView chặn lưu cục bộ, buổi hiện tại vẫn chạy bình thường.
  }
}

/** Gọi khi sổ đã nạp xong. Buổi cũ luôn được khôi phục ở trạng thái tạm dừng. */
export function khoiPhucDongHo(conHoc: (ma: string) => boolean): void {
  if (cur) return;
  try {
    const raw = localStorage.getItem(KHOA);
    if (!raw) return;
    const { ma, phut, chang, conLaiMs, chuaGhiMs, hetHet } = JSON.parse(raw);
    if (typeof ma !== "string" || !conHoc(ma)
      || !Array.isArray(phut) || phut.length !== TEN_CHANG.length
      || !phut.every((x) => Number.isInteger(x) && x >= 1 && x <= 240)
      || !Number.isInteger(chang) || chang < 0 || chang >= phut.length
      || !Number.isInteger(conLaiMs) || conLaiMs < 0 || conLaiMs > phut[chang] * PHUT
      || typeof hetHet !== "boolean" || hetHet !== (conLaiMs === 0) || (hetHet && chang !== phut.length - 1)
      || !Number.isInteger(chuaGhiMs) || chuaGhiMs < 0 || chuaGhiMs > phut.reduce((a, b) => a + b, 0) * PHUT
    ) {
      localStorage.removeItem(KHOA);
      return;
    }
    phat({ ma, phut: phutBuoi(phut), chang, conLaiMs, chuaGhiMs, hetHet, chay: false, tuLuc: 0 });
  } catch {
    // Bản lưu hỏng không được cản mở sổ.
  }
}

export function batDau(ma: string, phut?: readonly number[]): void {
  if (cur) {
    if (cur.ma !== ma && !cur.doi) {
      const doi = { ma, phut: phutBuoi(phut), tiep: cur.chay };
      phat({ ...tinhDen(cur, Date.now()), chay: false, doi });
    }
    return;
  }
  const p = phutBuoi(phut);
  phat({
    ma, phut: p, chang: 0, chay: true, tuLuc: Date.now(),
    conLaiMs: p[0] * PHUT, hetHet: false, chuaGhiMs: 0,
  });
}

export function xuLyDoiBuoi(ghi?: (ma: string, phut: number) => void) {
  if (!cur?.doi) return;
  const { doi, ...cu } = cur;
  if (!ghi) {
    phat({ ...cu, chay: doi.tiep && !cu.hetHet, tuLuc: Date.now() });
    return;
  }
  dung(ghi);
  batDau(doi.ma, doi.phut);
}

export function tamDung(): void {
  if (!cur?.chay) return;
  phat({ ...tinhDen(cur, Date.now()), chay: false });
}

export function tiepTuc(): void {
  if (!cur || cur.chay || cur.hetHet) return;
  phat({ ...cur, chay: true, tuLuc: Date.now() });
}

/** Bỏ qua phần còn lại của chặng, giữ trạng thái đang chạy hay tạm dừng. */
export function quaChang(): void {
  if (!cur || cur.hetHet) return;
  const moi = tinhDen(cur, Date.now());
  // Tránh nhảy hai chặng nếu vừa hết giờ ngay lúc bấm.
  if (moi.chang === cur.chang) sangChang(moi);
  phat(moi);
}

/** Chốt một lần khi dừng, đổi hoặc hoàn thành buổi. Từ 30 giây lẻ tính thêm 1 phút. */
export function dung(ghi: (ma: string, phut: number) => void): void {
  if (!cur) return;
  const s = tinhDen(cur, Date.now());
  phat(null);
  const phut = Math.round(s.chuaGhiMs / PHUT);
  if (phut > 0) ghi(s.ma, phut);
}

/** Báo số phút tròn mới tích lũy và chặng vừa hết giờ cho đồng hồ nổi. */
export function kiemTra(): {
  ma: string; phut: number; hetChang: number | null; phutChang: number; sang: number | null;
} | null {
  if (!cur) return null;
  const now = Date.now();
  const qua = daQua(cur, now);
  if (qua < cur.conLaiMs && cur.chuaGhiMs + qua < PHUT) return null;
  const cu = cur;
  const moi = tinhDen(cu, now);
  const doiChang = cu.chang !== moi.chang || cu.hetHet !== moi.hetHet;
  const phut = Math.floor(moi.chuaGhiMs / PHUT);
  if (!doiChang && !phut) return null;
  moi.chuaGhiMs -= phut * PHUT;
  phat(moi);
  // Nếu máy gọi trễ qua nhiều chặng, chỉ báo chặng vừa kết thúc.
  const hetChang = doiChang ? (moi.hetHet ? moi.chang : moi.chang - 1) : null;
  return {
    ma: moi.ma, phut, hetChang,
    phutChang: hetChang === null ? 0 : moi.phut[hetChang]!,
    sang: moi.hetHet ? null : moi.chang,
  };
}
