/**
 * Hình dạng gốc của dữ liệu, dùng chung cho mọi nền tảng.
 *
 * Trước đây phiên bản schema và bộ cài đặt mặc định nằm trong `electron/store.ts`.
 * Android không chạy được file đó, mà chép sang một bản thứ hai thì sớm muộn hai
 * bên lệch nhau — lệch phiên bản schema là hỏng đường di trú dữ liệu. Nên đưa về
 * đây, cả hai bên cùng nhập từ một chỗ.
 */

import { todayISO } from "./srs";
import type { AppData, LoaiLoi, Settings, ThiThang } from "./types";

// v2 bỏ phần từ vựng/Quizlet.
// v3 đổi một ghi chú/một link thành danh sách nhiều ghi chú và nhiều link.
// v4 thêm lịch sử thi thử.
// v5 mỗi lượt thi lưu thêm bài làm từng câu (scores[].answers).
// v6 thêm dấu sao do người dùng tự đánh (progress[].starred).
// v7 thêm hocSach, hoatDong, luyenTinh, thiThang.
// v8 thêm sổ lỗi, phân biệt tự làm với xem gợi ý và hẹn làm lại phiếu.
export const SCHEMA_VERSION = 8;

// Dùng cả khi đọc sổ trong Electron, nơi không thể nhập so-loi.ts (cần hoc.ts).
export const NHAN_LOAI_LOI: Record<LoaiLoi, string> = {
  "khai-niem": "Khái niệm",
  "cong-thuc": "Công thức",
  "don-vi": "Đơn vị",
  "tinh-toan": "Tính toán",
  "doc-de": "Đọc đề",
  quen: "Quên",
  khac: "Khác",
};

/** Ngày thi mặc định cũ của app; sổ chưa từng đổi ngày thi sẽ được dời sang MOC_3SHU. */
export const EXAM_DATE_CU = "2027-03-21";
/** Kỳ thi 電験三種 người dùng nhắm tới (29/8/2027). */
export const MOC_3SHU = "2027-08-29";

export const DEFAULT_SETTINGS: Settings = {
  dailyGoal: 30,
  examDate: MOC_3SHU,
  backupsToKeep: 30,
  mirrorDir: "",
};

/** Sổ trắng cho lần chạy đầu tiên. */
export function emptyAppData(): AppData {
  const now = new Date().toISOString();
  return {
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    settings: { ...DEFAULT_SETTINGS },
    progress: {},
    dailyLog: {},
    badges: {},
    examResults: [],
    hocSach: {},
    hoatDong: {},
    luyenTinh: {},
    thiThang: [],
    soLoi: [],
    batDauTuLam: todayISO(),
  };
}

/**
 * Ba kỳ thi tháng gieo sẵn cho sổ chưa có `thiThang` (sổ trước v7).
 * Chép tay từ `thiThangMau` trong src/data/hoc/hoc.json — không import hoc.ts/hoc.json
 * vì file này được gói vào tiến trình chính của Electron, còn hoc.ts dùng `window`.
 * `updatedAt` do normalise đóng dấu lúc gieo.
 */
export const THI_THANG_MAU: Omit<ThiThang, "updatedAt">[] = [
  {
    id: "2026-12-08",
    mon: "kikai",
    phamVi: "機械 ch1–4",
    tu: "2026-12-08",
    den: "2026-12-08",
    nguong: 60,
    diem: 20,
    ghiChu: "Thi khi chưa học (khoanh bừa cũng ~20).",
  },
  {
    id: "2026-12",
    mon: "kikai",
    phamVi: "機械 (dự kiến cả quyển)",
    tu: "2026-12-25",
    den: "2026-12-31",
    nguong: 60,
    diem: null,
    ghiChu:
      "Ngày cụ thể chưa chốt. Học cho hiểu các buổi 4 loại máy (~52 % đề) và パワエレ, 情報 (~21 % đề, 44 % câu B). Tuần cuối: luyện 過去問 theo dạng (đích ≥ 70 %), thi thử 1 kỳ 機械 90 phút.",
  },
  {
    id: "2027-01",
    mon: "denryoku",
    phamVi: "電力 (phạm vi lớp sẽ báo)",
    tu: "2027-01-25",
    den: "2027-01-31",
    nguong: 60,
    diem: null,
    ghiChu:
      "Dự kiến cuối tháng 1, sửa khi lớp báo. Học theo các buổi D.. của phạm vi; tuần cuối luyện 過去問 theo dạng và thi thử 1 kỳ.",
  },
];
