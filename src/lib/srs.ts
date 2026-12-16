/**
 * Ôn tập giãn cách (spaced repetition) — giữ đúng chu kỳ trong file Excel gốc.
 *
 * Làm đúng  -> lên một cấp, hẹn ôn lại xa hơn: 1 → 3 → 7 → 14 → 30 → 90 ngày.
 * Làm sai   -> về cấp 1, mai ôn lại.
 *
 * Mọi ngày tháng đều là chuỗi "YYYY-MM-DD" theo giờ máy, không dùng UTC,
 * vì "hôm nay" với người học là ngày trên lịch treo tường chứ không phải mốc UTC.
 */

import type { DayLog, ItemProgress, ItemStatus, ReviewEvent } from "./types";

export const SRS_INTERVALS = [1, 3, 7, 14, 30, 90] as const;
export const MAX_LEVEL = SRS_INTERVALS.length;

const MS_PER_DAY = 86_400_000;

export function todayISO(): string {
  return toISO(new Date());
}

export function toISO(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Đọc "YYYY-MM-DD" thành Date lúc 0h giờ máy (tránh lệch múi giờ của Date.parse). */
export function fromISO(iso: string): Date {
  const [year = 1970, month = 1, day = 1] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(iso: string, days: number): string {
  const date = fromISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

/** Số ngày từ `from` đến `to`. Dương = `to` ở tương lai. */
export function daysBetween(from: string, to: string): number {
  return Math.round((fromISO(to).getTime() - fromISO(from).getTime()) / MS_PER_DAY);
}

export function emptyProgress(): ItemProgress {
  return {
    status: "todo",
    notes: [],
    links: [],
    updatedAt: new Date().toISOString(),
    doneDate: null,
    starred: false,
    srsLevel: 0,
    nextReview: null,
    history: [],
  };
}

/** Bài đã đến hạn ôn (kể cả quá hạn). Bài chưa từng làm không tính là đến hạn. */
export function isDue(progress: ItemProgress | undefined, today: string): boolean {
  if (!progress?.nextReview) return false;
  return daysBetween(today, progress.nextReview) <= 0;
}

/** Số ngày quá hạn; 0 nghĩa là đúng hạn hôm nay. */
export function overdueDays(progress: ItemProgress | undefined, today: string): number {
  if (!progress?.nextReview) return 0;
  return Math.max(0, -daysBetween(today, progress.nextReview));
}

/**
 * Trạng thái mới sau khi chấm một lần ôn.
 * Giữ nguyên quy ước của Excel: đã từng sai mà nay làm đúng thì là "Sai → Đúng",
 * để bạn nhìn ra ngay đâu là chỗ từng vấp.
 */
function nextStatus(current: ItemStatus, result: "correct" | "wrong"): ItemStatus {
  if (result === "wrong") return "wrong";
  return current === "wrong" || current === "relearned" ? "relearned" : "correct";
}

/** Ghi nhận kết quả một lần ôn, trả về bản tiến độ mới (không sửa bản cũ). */
export function applyReview(
  current: ItemProgress | undefined,
  result: "correct" | "wrong",
  today: string = todayISO(),
  /** Mốc chính xác của lượt chấm này. Tách khỏi `today` để bài thử đặt được. */
  nowIso: string = new Date().toISOString(),
): ItemProgress {
  const base = current ?? emptyProgress();
  const lapLai = base.history.some((h) => h.date === today);
  const giu = lapLai && result === "correct";
  const level = giu ? base.srsLevel :
    result === "correct" ? Math.min(base.srsLevel + 1, MAX_LEVEL) : 1;
  const interval = SRS_INTERVALS[level - 1] ?? 1;

  const luot: ReviewEvent = { date: today, result, level };
  if (lapLai) luot.lapLai = true;
  const history = [...base.history, luot];
  // Ưu tiên bỏ lượt lặp cũ để luyện thêm không làm mất XP.
  // Nếu đã có đủ 50 lượt tính điểm, dành thêm một chỗ cho lần lặp mới nhất.
  while (history.length > 50) {
    const i = history.findIndex((h) => h.lapLai);
    if (i === history.length - 1 && history.length === 51) break;
    history.splice(i < 0 || i === history.length - 1 ? 0 : i, 1);
  }
  return {
    ...base,
    status: giu ? base.status : nextStatus(base.status, result),
    srsLevel: level,
    reviewedAt: nowIso,
    doneDate: today,
    nextReview: giu ? base.nextReview : addDays(today, interval),
    history,
  };
}

/** Chỉ tua lại phần ôn, giữ ghi chú và dấu sao vừa sửa. */
export function suaLuot(truoc: ItemProgress, sau: ItemProgress, ketQua: ReviewEvent["result"], log: DayLog) {
  const cu = sau.history.at(-1)!;
  const { status, srsLevel, nextReview, history } = truoc;
  const moi = applyReview({ ...sau, status, srsLevel, nextReview, history }, ketQua, cu.date);
  const doi = cu.lapLai || cu.result === ketQua ? 0 : ketQua === "correct" ? 1 : -1;
  return { moi, ngay: { ...log, correct: log.correct + doi, wrong: log.wrong - doi } };
}

export function demHieu(daDem: readonly string[], ma: string, i: number) {
  const khoa = ma + ":" + i;
  return daDem.includes(khoa) ? daDem : [...daDem, khoa];
}

/** Nhãn tiếng Việt cho chu kỳ hiện tại, ví dụ "Cấp 3 · 7 ngày". */
export function levelLabel(level: number): string {
  if (level <= 0) return "Chưa vào chu kỳ";
  const interval = SRS_INTERVALS[Math.min(level, MAX_LEVEL) - 1];
  return `Cấp ${level} · ${interval} ngày`;
}
