/**
 * XP và cấp độ — KHÔNG lưu, tính thuần từ AppData mỗi lần cần.
 *
 * Vì sao không lưu: hai máy đồng bộ với nhau gộp theo từng trường; một con số
 * XP lưu riêng sẽ lệch ngay khi gộp. Tính lại từ lịch sử thì máy nào cũng ra
 * cùng một con số, và sửa bảng điểm ở đây thì mọi ngày cũ tính lại theo.
 *
 * Bảng điểm (xem NGUON_BANG bên dưới):
 *   chấm 過去問 đúng +10 (có trợ giúp +6), sai +4 · xong buổi học +60 · câu hỏi hiểu +5
 *   mỗi phút học có đồng hồ +1 (tối đa 240/ngày) · luyện tính nộp +3, đúng thêm +9 (có trợ giúp +4)
 *   đọc bài giảng +2 (tối đa 10 lượt/ngày) · thi thử mỗi môn round(điểm/2), đạt +40
 *   mỗi huy hiệu +30 · mỗi ngày đủ 3 nhiệm vụ +40
 */

import { nhiemVuCuaNgay } from "./nhiem-vu";
import type { AppData } from "./types";

export interface NguonXp {
  id: string;
  nhan: string;
  soLuong: number;
  xp: number;
}

export interface ThongTinXp {
  tong: number;
  cap: number;
  /** XP đã có trong cấp hiện tại. */
  xpTrongCap: number;
  /** XP cần để đi hết cấp hiện tại (tức từ cấp này lên cấp sau). */
  xpCanCap: number;
  /** 0..1 */
  tiLe: number;
  danhHieu: string;
  nguon: NguonXp[];
}

export const XP_CHAM_DUNG = 10;
export const XP_CHAM_GOI_Y = 6;
export const XP_TINH_GOI_Y = 4;
export const XP_CHAM_SAI = 4;
export const XP_BUOI = 60;
export const XP_HIEU = 5;
export const XP_PHUT = 1;
export const PHUT_TOI_DA_NGAY = 240;
export const XP_TINH_NOP = 3;
export const XP_TINH_DUNG = 9;
export const XP_BAI_GIANG = 2;
export const BAI_GIANG_TOI_DA_NGAY = 10;
export const XP_THI_DAT = 40;
export const XP_HUY_HIEU = 30;
export const XP_NHIEM_VU_DU = 40;

/** XP cần để lên từ cấp L (L >= 1) lên cấp L+1. */
export function xpDeLenCap(cap: number): number {
  return 120 + 40 * (cap - 1);
}

/** Danh hiệu theo khoảng cấp: [cấp bắt đầu, tên]. Xếp tăng dần. */
const DANH_HIEU: Array<[number, string]> = [
  [1, "Electron lạc lối"],
  [3, "Dòng điện rò"],
  [6, "Thợ đấu dây"],
  [10, "Kỹ thuật viên ba pha"],
  [15, "Người thuần hoá máy biến áp"],
  [21, "Chủ trạm biến áp"],
  [28, "電験三種 dự bị"],
  [36, "電験三種"],
  [46, "Thách thức 二種"],
  [61, "Thần sấm 一種"],
];

export function danhHieuCuaCap(cap: number): string {
  let ten = DANH_HIEU[0]![1];
  for (const [tu, t] of DANH_HIEU) if (cap >= tu) ten = t;
  return ten;
}

/** Từ tổng XP ra cấp và phần dư trong cấp. */
export function capTuXp(tong: number): { cap: number; du: number; can: number } {
  let cap = 1;
  let con = Math.max(0, Math.floor(tong));
  while (con >= xpDeLenCap(cap)) {
    con -= xpDeLenCap(cap);
    cap += 1;
  }
  return { cap, du: con, can: xpDeLenCap(cap) };
}

export function tinhXp(data: AppData): ThongTinXp {
  let dung = 0;
  let nho = 0;
  let sai = 0;
  for (const p of Object.values(data.progress ?? {})) {
    for (const h of p.history ?? []) {
      if (h.lapLai) continue;
      if (h.result === "correct" && h.troGiup) nho += 1;
      else if (h.result === "correct") dung += 1;
      else sai += 1;
    }
  }

  let buoi = 0;
  let hieu = 0;
  for (const b of Object.values(data.hocSach ?? {})) {
    if (b.xong) buoi += 1;
    hieu += b.hieu?.length ?? 0;
  }

  let phut = 0;
  let bai = 0;
  for (const h of Object.values(data.hoatDong ?? {})) {
    phut += Math.min(PHUT_TOI_DA_NGAY, Math.max(0, h.phutHoc ?? 0));
    bai += Math.min(BAI_GIANG_TOI_DA_NGAY, Math.max(0, h.docBai ?? 0));
  }

  let nop = 0;
  let tinhDung = 0;
  let tinhNho = 0;
  for (const d of Object.values(data.luyenTinh ?? {})) {
    nop += d.lam ?? 0;
    tinhDung += (d.dung ?? 0) - (d.dungGoiY ?? 0);
    tinhNho += d.dungGoiY ?? 0;
  }

  let monThi = 0;
  let diemThi = 0;
  let monDat = 0;
  for (const r of data.examResults ?? []) {
    for (const s of r.scores) {
      monThi += 1;
      diemThi += Math.round(s.score / 2);
      if (s.passed) monDat += 1;
    }
  }

  const huyHieu = Object.keys(data.badges ?? {}).length;

  // Ngày đủ 3 nhiệm vụ: chỉ ngày nào có dấu vết hoạt động mới đáng xét.
  const ngay = new Set<string>([
    ...Object.keys(data.hoatDong ?? {}),
    ...Object.keys(data.dailyLog ?? {}),
  ]);
  let ngayDu = 0;
  for (const n of ngay) {
    if (nhiemVuCuaNgay(data, n).every((v) => v.xong)) ngayDu += 1;
  }

  const nguon: NguonXp[] = [
    { id: "dung", nhan: "Chấm đúng 過去問", soLuong: dung, xp: dung * XP_CHAM_DUNG },
    { id: "goi-y", nhan: "Đúng nhờ gợi ý/lời giải", soLuong: nho, xp: nho * XP_CHAM_GOI_Y },
    { id: "sai", nhan: "Chấm sai 過去問 (vẫn học được)", soLuong: sai, xp: sai * XP_CHAM_SAI },
    { id: "buoi", nhan: "Buổi học sách đã xong", soLuong: buoi, xp: buoi * XP_BUOI },
    { id: "hieu", nhan: "Câu hỏi hiểu đã trả lời", soLuong: hieu, xp: hieu * XP_HIEU },
    { id: "phut", nhan: "Phút học có đồng hồ", soLuong: phut, xp: phut * XP_PHUT },
    { id: "tinh-nop", nhan: "Bài luyện tính đã nộp", soLuong: nop, xp: nop * XP_TINH_NOP },
    { id: "tinh-dung", nhan: "Bài luyện tính đúng", soLuong: tinhDung, xp: tinhDung * XP_TINH_DUNG },
    { id: "tinh-goi-y", nhan: "Bài luyện tính đúng nhờ gợi ý", soLuong: tinhNho, xp: tinhNho * XP_TINH_GOI_Y },
    { id: "bai-giang", nhan: "Lượt đọc bài giảng", soLuong: bai, xp: bai * XP_BAI_GIANG },
    { id: "thi", nhan: "Thi thử (điểm từng môn)", soLuong: monThi, xp: diemThi },
    { id: "thi-dat", nhan: "Môn thi thử đạt", soLuong: monDat, xp: monDat * XP_THI_DAT },
    { id: "huy-hieu", nhan: "Huy hiệu", soLuong: huyHieu, xp: huyHieu * XP_HUY_HIEU },
    { id: "nhiem-vu", nhan: "Ngày đủ 3 nhiệm vụ", soLuong: ngayDu, xp: ngayDu * XP_NHIEM_VU_DU },
  ];

  const tong = nguon.reduce((a, n) => a + n.xp, 0);
  const { cap, du, can } = capTuXp(tong);
  return {
    tong,
    cap,
    xpTrongCap: du,
    xpCanCap: can,
    tiLe: Math.min(1, du / can),
    danhHieu: danhHieuCuaCap(cap),
    nguon,
  };
}
