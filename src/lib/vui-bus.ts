/**
 * Kênh sự kiện giữa các phần mới — để các màn không phải biết nhau.
 *
 *   chucMung(...)   -> lớp phủ "vui" (components/vui/VuiHost) bắn pháo giấy, phát âm thanh, hiện "+XP"
 *   diToi(...)      -> App đổi tab; màn đích tự mở đúng buổi / mục / dạng
 *   moBaiGiang(id)  -> trình đọc bài giảng (components/bai-giang/BaiGiangHost) mở bài `id`
 *
 * Dùng CustomEvent trên window: không thêm thư viện, không thêm context React.
 * Xem docs/TIEN-ICH.md.
 */

export type ChucMungLoai =
  /** Xong một buổi học sách. */
  | "buoi"
  /** Nộp đúng một bài luyện tính. */
  | "tinh-dung"
  /** Nộp sai một bài luyện tính (an ủi nhẹ, không pháo giấy). */
  | "tinh-sai"
  /** Tự trả lời được một câu hỏi hiểu. */
  | "hieu"
  /** Xong một thử thách (chuỗi bài có bấm giờ). */
  | "thu-thach"
  /** Hoàn thành một nhiệm vụ hằng ngày. */
  | "nhiem-vu"
  /** Lên cấp. */
  | "len-cap"
  /** Hết một chặng của đồng hồ buổi học. */
  | "het-chang";

export interface ChucMung {
  loai: ChucMungLoai;
  /** XP vừa nhận, để hiện "+15 XP". Bỏ trống thì không hiện. */
  xp?: number;
  tieuDe?: string;
  noiDung?: string;
}

/** Tên tab của App. Giữ khớp với `Tab` trong App.tsx. */
export type TabDich =
  | "dashboard"
  | "hocSach"
  | "review"
  | "luyenTinh"
  | "browse"
  | "exam"
  | "rules"
  | "settings";

export interface DiToi {
  kiemTra?: import("./types").SubjectKey;
  tab: TabDich;
  ids?: string[];
  tieuDe?: string;
  /** Học sách: mở chi tiết buổi này. */
  buoi?: string;
  /** Học sách / Luyện tính: cuộn tới / lọc theo mục sách này ("KIKAI-1-3"). */
  muc?: string;
  /** Luyện tính: mở dạng phiếu này (Dang.id). */
  dang?: string;
  /** Học sách: chọn môn. */
  mon?: string;
}

const EV_CHUC_MUNG = "denken:chuc-mung";
const EV_DI_TOI = "denken:di-toi";
const EV_BAI_GIANG = "denken:bai-giang";

function phat<T>(ten: string, chiTiet: T): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<T>(ten, { detail: chiTiet }));
}

function nghe<T>(ten: string, xuLy: (chiTiet: T) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const fn = (e: Event) => xuLy((e as CustomEvent<T>).detail);
  window.addEventListener(ten, fn);
  return () => window.removeEventListener(ten, fn);
}

export const chucMung = (c: ChucMung) => phat(EV_CHUC_MUNG, c);
export const ngheChucMung = (xuLy: (c: ChucMung) => void) => nghe(EV_CHUC_MUNG, xuLy);

/**
 * Lệnh đi tới vừa bắn mà màn đích có thể CHƯA dựng: KeepAlive chỉ dựng một màn
 * ở lần mở đầu tiên, nên lúc sự kiện bắn thì màn đó chưa có ai nghe. Giữ lại
 * một lúc để màn đó nhận ngay khi vừa dựng xong (xem `ngheDiToi(xuLy, tab)`).
 */
let diToiCho: { d: DiToi; luc: number } | null = null;
const DI_TOI_CHO_MS = 3000;

export const diToi = (d: DiToi) => {
  diToiCho = { d, luc: Date.now() };
  phat(EV_DI_TOI, d);
};

/**
 * Nghe lệnh đi tới.
 * - Không truyền `tab` (App): nghe mọi lệnh, không nhận lệnh cũ.
 * - Truyền `tab` (màn đích): chỉ nghe lệnh cho tab đó; lúc vừa đăng ký thì nhận
 *   luôn lệnh đang chờ cho tab đó (bắn trước khi màn kịp dựng). Mỗi lệnh chỉ
 *   được một màn nhận một lần.
 */
export function ngheDiToi(xuLy: (d: DiToi) => void, tab?: TabDich): () => void {
  if (!tab) return nghe(EV_DI_TOI, xuLy);
  const nhan = (d: DiToi) => {
    if (d.tab !== tab) return;
    if (diToiCho?.d === d) diToiCho = null;
    xuLy(d);
  };
  const huy = nghe(EV_DI_TOI, nhan);
  let conNghe = true;
  const cho = diToiCho;
  if (cho && cho.d.tab === tab && Date.now() - cho.luc < DI_TOI_CHO_MS) {
    // Đợi hết lượt hiện tại: StrictMode (dev) dựng–tháo–dựng lại hiệu ứng liền một lèo.
    queueMicrotask(() => {
      if (conNghe && diToiCho === cho) nhan(cho.d);
    });
  }
  return () => {
    conNghe = false;
    huy();
  };
}

export const moBaiGiang = (id: string) => phat(EV_BAI_GIANG, id);
export const ngheMoBaiGiang = (xuLy: (id: string) => void) => nghe(EV_BAI_GIANG, xuLy);
