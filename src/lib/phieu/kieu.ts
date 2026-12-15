/**
 * Hợp đồng một DẠNG phiếu đổi số — bản TypeScript của noi-dung/phieu-python/khung.py.
 *
 * Mỗi dạng sinh vô số bài cùng kiểu với số mới: tao() bốc tham số ngẫu nhiên,
 * de() viết đề (tiếng Nhật như đề thi + bản Việt), giai() tính đáp án kèm từng
 * bước. Đáp án do code tính, và mỗi dạng có GOLDEN khớp 例題/練習問題 trong
 * sách (có ghi trang) — scripts/kiem-thu-phieu.ts chạy lại toàn bộ.
 */

import type { Rng } from "./khung";

/** Tham số của một bài. Như dict của bản Python: số, chuỗi hoặc boolean. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ThamSo = Record<string, any>;

export interface LoiGiai {
  /** Đáp án: số (chấm theo sai số tương đối) hoặc chuỗi (chấm đúng nguyên văn). */
  dapAn: number | string;
  /** Đơn vị của đáp án: "V", "%", "kV·A"… ; "" nếu không có. */
  donVi: string;
  /** Các bước giải, mỗi bước một câu: "Tên. công thức = giá trị đơn vị." */
  buoc: string[];
}

export interface DeBai {
  /** Đề tiếng Nhật, văn phong đề thi. */
  ja: string;
  /** Bản tiếng Việt. */
  vi: string;
}

/** Một bộ tham số lấy từ sách, phải cho đúng đáp án sách in. */
export interface Golden {
  thamSo: ThamSo;
  dapAn: number | string;
  /** Nguồn: "KIKAI_JP p.53 例題13 (2)(ウ)". */
  nguon: string;
}

export interface Dang {
  /** "<MUC>.<slug>", ví dụ "KIKAI-1-3.hieu_suat". Khoá bền: lưu trong AppData.luyenTinh. */
  id: string;
  /** Mã mục sách: "KIKAI-1-3", "GOC-04"… (GOC = bài nền, không thuộc quyển nào). */
  muc: string;
  /** Tên dạng tiếng Việt. */
  ten: string;
  /** Sai số tương đối cho phép khi chấm đáp án số, thuộc [0, 1). */
  saiSo: number;
  tao(rng: Rng): ThamSo;
  giai(p: ThamSo): LoiGiai;
  de(p: ThamSo): DeBai;
  golden: Golden[];
  /** Lỗi hay gặp -> giá trị sai tương ứng, dùng làm phương án nhiễu khi trắc nghiệm. */
  loiSai?: Array<[string, (p: ThamSo) => number]>;
}

/** Một bài đã sinh, sẵn để hiện và chấm. */
export interface BaiTinh {
  dang: Dang;
  /** Hạt giống: cùng dạng + cùng hạt giống = cùng bài. */
  seed: number;
  thamSo: ThamSo;
  de: DeBai;
  loiGiai: LoiGiai;
  /** Có khi chế độ trắc nghiệm: 5 phương án (số) và vị trí đúng, đánh số từ 1. */
  phuongAn?: { giaTri: number[]; dung: number; chuSo: number };
}
