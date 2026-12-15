/**
 * Kiểu của src/data/hoc/hoc.json — bộ "học theo sách" chuyển từ D:\denken 3.
 *
 * Đây là CODE (đi kèm bản cài, ai cài cũng giống nhau), giống catalog.json.
 * Tiến độ của người học nằm ở AppData.hocSach, nối bằng BuoiHoc.ma.
 * Sinh bằng scripts/nap-hoc-sach.mjs. Xem docs/TIEN-ICH.md.
 */

import type { SubjectKey } from "./types";

/** Một quyển sách (bộ 完全マスター của Ohmsha), mỗi môn hai file JP và VI. */
export interface MonSach {
  key: SubjectKey;
  /** "KIKAI" */
  ma: string;
  /** "機械" */
  ja: string;
  /** "Máy điện" */
  vi: string;
  /** Tên file bản tiếng Nhật, ví dụ "KIKAI_JP.pdf". */
  jp: string;
  /** Tên file bản tiếng Việt, ví dụ "KIKAI_VI.pdf". */
  vn: string;
  /** Số phút làm bài của môn trong kỳ thi thật. */
  phutThi: number;
}

export interface ChuongSach {
  /** "KIKAI-1" */
  id: string;
  mon: SubjectKey;
  so: number;
  ja: string;
  vi: string;
  /** Trang đầu/cuối của chương trong file PDF JP (số trang file, đếm từ 1). */
  tu: number;
  den: number;
}

/** Một dạng 過去問 trong mục, kèm số câu đã ra trong 25 kỳ. */
export interface DangTrongMuc {
  /** "KIKAI-1-1.1" */
  ma: string;
  ten: string;
  so: number;
}

export interface MucSach {
  /** "KIKAI-1-1" */
  id: string;
  mon: SubjectKey;
  /** "KIKAI-1" */
  chuong: string;
  /** "1-1" */
  so: string;
  ja: string;
  vi: string;
  /** Trang đầu/cuối của mục trong file PDF JP. */
  tu: number;
  den: number;
  /** Số câu 過去問 gắn vào mục trong 25 kỳ (H18–R08上). */
  soCau: number;
  /** Số câu trong 9 kỳ gần nhất (R4上–R08上). */
  soCau9: number;
  /** Số câu B問題. */
  soCauB: number;
  /** Các dạng, nhiều câu nhất trước. */
  dang: DangTrongMuc[];
  /** id bài giảng "kẹt thì mở" cho mục này (bài cùng mã, hoặc bài GOC dạy nền); null nếu không có. */
  ghiChu: string | null;
}

export interface TrangSo {
  /** "例題1" hoặc số bài 練習問題 "3". */
  so: string;
  /** Trang trong file PDF JP. */
  trang: number;
}

/** Một buổi học ~2 tiếng: Học 60' / Làm 30' / Chữa 30'. */
export interface BuoiHoc {
  /** Mã buổi, khoá bền: R01.., D01.., K01.., H01.. */
  ma: string;
  mon: SubjectKey;
  /** "KIKAI-1" */
  chuong: string;
  /** "hoc" = học mục mới; "on_chuong" = ôn chương bằng 練習問題. */
  loai: "hoc" | "on_chuong";
  /** Các mục học trong buổi (rỗng với buổi ôn chương). */
  muc: Array<{ id: string; ja: string; vi: string }>;
  /** Mục dài chia nhiều buổi: "phần 1/2: ..."; rỗng nếu không chia. */
  phan: string;
  /** Trang đọc trong file JP [từ, đến]. */
  trangJp: [number, number];
  /** Trang đọc trong file VI; null nếu không có bản VI tương ứng. */
  trangVi: [number, number] | null;
  /** true = trang VI là ước tính (hiện kèm dấu "~"). */
  trangViUoc: boolean;
  /** Buổi nên học trước: mã buổi + tên mục. */
  canTruoc: Array<{ ma: string; ten: string }>;
  /** Câu hỏi hiểu: gấp sách, tự trả lời. */
  cauHoi: string[];
  /** 例題 làm trong chặng Làm 30'. */
  vidu: TrangSo[];
  /** 練習問題 (buổi ôn chương). */
  luyenTap: TrangSo[];
  /** Hướng dẫn chặng Chữa 30' (có đáp án 練習問題 nếu tìm được). */
  chua: string;
  /** 2–3 câu 過去問 đề nghị (id trong catalog.json). */
  deNghi: string[];
  /** Tổng số 過去問 cùng mục. */
  soDe: number;
  /** Mức hay ra đề, câu/kỳ. */
  hayRa: number;
  /** id các bài giảng "kẹt thì mở", bài đầu là bài chính. */
  ghiChu: string[];
}

/** Một kỳ thi tháng mẫu, dùng để gieo AppData.thiThang lần đầu. */
export interface ThiThangMau {
  id: string;
  mon: SubjectKey;
  phamVi: string;
  tu: string;
  den: string;
  nguong: number;
  diem: number | null;
  ghiChu: string;
}

export interface HocData {
  phienBan: number;
  taoLuc: string;
  nguon: string;
  sach: { thuMuc: string; mon: MonSach[] };
  /** Hướng dẫn chạy một buổi (mỗi phần tử một đoạn). */
  huongDan: string[];
  /** Ngày thi 電験三種 người học nhắm tới (YYYY-MM-DD). */
  moc3shu: string;
  thiThangMau: ThiThangMau[];
  /** Ghi nhận về sách: trang PDF, lỗi in, công thức vỡ… (markdown). */
  ghiNhanSach: string;
  /** Gợi ý ôn cho kỳ thi tháng theo môn (markdown). */
  goiYThi: Partial<Record<SubjectKey, string>>;
  chuong: ChuongSach[];
  muc: MucSach[];
  /** Theo thứ tự học trong từng môn. */
  buoi: BuoiHoc[];
  /** id 過去問 -> [mã mục, mã dạng, mã buổi, loại câu ("Tính" | "Lý thuyết" | "Điền chỗ trống"…)]. */
  gan: Record<string, [string, string, string, string]>;
  /** mã dạng -> tên dạng tiếng Việt. */
  dang: Record<string, string>;
}

/** Bài giảng tiếng Việt đã dựng sẵn ra HTML (src/data/hoc/ghi-chu.json). */
export interface GhiChu {
  /** "GOC-04", "KIKAI-1-1", "KIKAI-4-TH" */
  id: string;
  /** "GOC" | "KIKAI" */
  nhom: string;
  tieuDe: string;
  ja: string;
  /** "KIKAI_JP 29-36" (có thể rỗng). */
  sach: string;
  /** id bài nên đọc trước. */
  canTruoc: string[];
  /** Mức A (sâu) / B (vừa) / C (gọn cho thi). */
  muc: string;
  /**
   * HTML đã dựng: công thức đã qua KaTeX; link nội bộ là
   *   <a data-ghi-chu="GOC-04">…</a>            mở bài giảng khác
   *   <a data-sach="KIKAI_JP" data-trang="33">  mở sách ở trang
   */
  html: string;
}
