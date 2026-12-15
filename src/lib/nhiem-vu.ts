/**
 * Nhiệm vụ hằng ngày — 3 việc mỗi ngày, KHÔNG lưu, tính lại từ AppData.
 *
 * Chọn tất định theo chuỗi ngày (băm), nên mở app lúc nào trong ngày cũng ra
 * cùng ba việc, và ngày cũ tính lại được cho phần XP ("đủ 3 nhiệm vụ +40").
 *
 * Cố ý KHÔNG dựa vào mục tiêu ôn mỗi ngày (settings.dailyGoal): người học đặt
 * con số đó rất cao, nhiệm vụ phải làm được trong một buổi bình thường.
 */

import type { AppData, HoatDongNgay } from "./types";

export type LoaiNhiemVu = "hoc" | "luyen" | "them";

export interface NhiemVu {
  id: string;
  loai: LoaiNhiemVu;
  tieuDe: string;
  hienTai: number;
  dich: number;
  xong: boolean;
}

interface Mau {
  id: string;
  tieuDe: string;
  dich: number;
  /** Lấy số đã làm trong ngày. */
  lay(data: AppData, ngay: string, hd: HoatDongNgay | undefined): number;
}

const HOC: Mau[] = [
  { id: "hoc-buoi", tieuDe: "Xong 1 buổi học sách", dich: 1, lay: (_d, _n, h) => h?.buoiXong ?? 0 },
  { id: "hoc-phut", tieuDe: "Học 25 phút có đồng hồ", dich: 25, lay: (_d, _n, h) => h?.phutHoc ?? 0 },
];

const LUYEN: Mau[] = [
  { id: "luyen-on", tieuDe: "Ôn 10 bài 過去問", dich: 10, lay: (d, n) => d.dailyLog[n]?.reviewed ?? 0 },
  { id: "luyen-dung", tieuDe: "Chấm đúng 5 bài 過去問", dich: 5, lay: (d, n) => d.dailyLog[n]?.correct ?? 0 },
];

const THEM: Mau[] = [
  { id: "them-tinh", tieuDe: "Giải đúng 5 bài luyện tính", dich: 5, lay: (_d, _n, h) => h?.tinhDung ?? 0 },
  { id: "them-hieu", tieuDe: "Tự trả lời 3 câu hỏi hiểu", dich: 3, lay: (_d, _n, h) => h?.hieu ?? 0 },
  { id: "them-bai", tieuDe: "Đọc 1 bài giảng", dich: 1, lay: (_d, _n, h) => h?.docBai ?? 0 },
];

/** Băm chuỗi (FNV-1a 32 bit) — chỉ cần rải đều, không cần mật mã. */
export function bamChuoi(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function chon(ds: Mau[], ngay: string, muoi: string): Mau {
  return ds[bamChuoi(ngay + "|" + muoi) % ds.length]!;
}

/** Ba nhiệm vụ của một ngày kèm tiến độ hiện tại. */
export function nhiemVuCuaNgay(data: AppData, ngay: string): NhiemVu[] {
  const hd = data.hoatDong?.[ngay];
  const ba: Array<[LoaiNhiemVu, Mau]> = [
    ["hoc", chon(HOC, ngay, "hoc")],
    ["luyen", chon(LUYEN, ngay, "luyen")],
    ["them", chon(THEM, ngay, "them")],
  ];
  return ba.map(([loai, m]) => {
    const hienTai = m.lay(data, ngay, hd);
    return { id: m.id, loai, tieuDe: m.tieuDe, hienTai, dich: m.dich, xong: hienTai >= m.dich };
  });
}

/** Số nhiệm vụ đã xong của ngày (0..3). */
export function demNhiemVuXong(data: AppData, ngay: string): number {
  return nhiemVuCuaNgay(data, ngay).filter((n) => n.xong).length;
}
