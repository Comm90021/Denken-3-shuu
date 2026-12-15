/**
 * Đồng hồ buổi học (Học 60' / Làm 30' / Chữa 30').
 *
 * Giữ ngoài React (biến module + subscribe) để đồng hồ sống qua việc đổi tab và
 * để cả màn Học sách lẫn ô nổi DongHoNoi cùng đọc một nguồn. Thời gian tính theo
 * Date.now() chứ không đếm số lần setInterval: máy bận hay cửa sổ bị ẩn thì
 * setInterval trễ, còn mốc giờ thật thì không lệch.
 */
import { useSyncExternalStore } from "react";

export const TEN_CHANG = ["Học", "Làm", "Chữa"] as const;

export interface TrangThaiDongHo {
  ma: string;
  /** Số phút của từng chặng. */
  phut: number[];
  chang: number;
  /** Đang chạy hay tạm dừng. */
  chay: boolean;
  /** Mốc Date.now() hết chặng (chỉ có nghĩa khi đang chạy). */
  hetLuc: number;
  /** Số ms còn lại của chặng khi đang tạm dừng. */
  conLaiMs: number;
  /** Hết chặng cuối, đang chờ người học quyết định đánh dấu xong. */
  hetHet: boolean;
  /** Tổng ms đã chạy thật (không tính lúc tạm dừng). */
  daChayMs: number;
  /** Mốc bắt đầu đoạn chạy hiện tại. */
  tuLuc: number;
  /** Số phút đã báo cho store (tránh đếm trùng). */
  daBao: number;
}

let cur: TrangThaiDongHo | null = null;
const nguoiNghe = new Set<() => void>();

function phat() {
  // Đổi tham chiếu để useSyncExternalStore thấy thay đổi.
  if (cur) cur = { ...cur };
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

/** Số giây còn lại của chặng hiện tại, tính tại thời điểm gọi. */
export function giayConLai(s: TrangThaiDongHo, now = Date.now()): number {
  const ms = s.chay ? s.hetLuc - now : s.conLaiMs;
  return Math.max(0, Math.ceil(ms / 1000));
}

export function batDau(ma: string, phut: number[] = [60, 30, 30]): void {
  const p = phut.length ? phut.map((x) => Math.max(1, x)) : [60, 30, 30];
  const now = Date.now();
  cur = {
    ma, phut: p, chang: 0, chay: true,
    hetLuc: now + (p[0] ?? 60) * 60000, conLaiMs: (p[0] ?? 60) * 60000,
    hetHet: false, daChayMs: 0, tuLuc: now, daBao: 0,
  };
  phat();
}

/** Cộng đoạn đang chạy vào daChayMs rồi mở đoạn mới (hoặc dừng nếu `giuChay` sai). */
function chot(s: TrangThaiDongHo, now: number) {
  if (s.chay) {
    s.daChayMs += Math.max(0, now - s.tuLuc);
    s.tuLuc = now;
  }
}

export function tamDung(): void {
  if (!cur || !cur.chay) return;
  const now = Date.now();
  cur.conLaiMs = Math.max(0, cur.hetLuc - now);
  chot(cur, now);
  cur.chay = false;
  phat();
}
export function tiepTuc(): void {
  if (!cur || cur.chay || cur.hetHet) return;
  const now = Date.now();
  cur.chay = true;
  cur.tuLuc = now;
  cur.hetLuc = now + cur.conLaiMs;
  phat();
}
/** Sang chặng sau; hết chặng cuối thì chuyển sang trạng thái "hỏi xong buổi". */
export function quaChang(): void {
  if (!cur) return;
  const now = Date.now();
  chot(cur, now);
  if (cur.chang + 1 >= cur.phut.length) {
    cur.chay = false;
    cur.hetHet = true;
    cur.conLaiMs = 0;
  } else {
    cur.chang += 1;
    cur.conLaiMs = (cur.phut[cur.chang] ?? 30) * 60000;
    cur.hetLuc = now + cur.conLaiMs;
    cur.tuLuc = now;
    cur.chay = true;
  }
  phat();
}
/** Dừng hẳn. Trả số phút chưa báo (làm tròn, để không mất phút lẻ ≥ 30 giây). */
export function dung(): { ma: string; phutConLai: number } | null {
  if (!cur) return null;
  const now = Date.now();
  chot(cur, now);
  const tong = Math.round(cur.daChayMs / 60000);
  const r = { ma: cur.ma, phutConLai: Math.max(0, tong - cur.daBao) };
  cur = null;
  phat();
  return r;
}

/**
 * Gọi định kỳ (DongHoNoi). Trả:
 *  - phut: số phút tròn mới chạy được, chưa báo (người gọi cộng vào store);
 *  - hetChang: chặng vừa hết giờ (đã tự chuyển sang chặng sau / trạng thái hết).
 */
export function kiemTra(): { ma: string; phut: number; hetChang: number | null; sang: number | null } | null {
  if (!cur) return null;
  const now = Date.now();
  const ma = cur.ma;
  let hetChang: number | null = null;
  let sang: number | null = null;
  if (cur.chay && now >= cur.hetLuc) {
    hetChang = cur.chang;
    // Chặng hết đúng mốc hetLuc; quaChang tính phần dư từ `now` cho đơn giản.
    quaChang();
    sang = cur && !cur.hetHet ? cur.chang : null;
  }
  const s = cur;
  if (!s) return null;
  const tong = s.daChayMs + (s.chay ? now - s.tuLuc : 0);
  const phut = Math.floor(tong / 60000) - s.daBao;
  if (phut > 0) s.daBao += phut;
  return { ma, phut: Math.max(0, phut), hetChang, sang };
}
