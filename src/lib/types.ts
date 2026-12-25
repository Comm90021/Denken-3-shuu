/**
 * Kiểu dữ liệu dùng chung giữa tiến trình chính (electron/) và giao diện (src/).
 *
 * Ranh giới quan trọng nhất của cả app:
 *
 *   CatalogItem  = CODE.  Đi kèm bản cài đặt, cập nhật app là cập nhật nó.
 *                         Chứa link bài tập denken-ou.com — ai cài cũng giống nhau.
 *
 *   ItemProgress = DATA.  Nằm ở thư mục dữ liệu riêng, update app không đụng tới.
 *                         Chứa link tham khảo, ghi chú, trạng thái — của riêng bạn.
 *
 * Hai bên nối nhau bằng `CatalogItem.id`.
 */

export type SubjectKey = "riron" | "denryoku" | "kikai" | "houki";

export interface Subject {
  key: SubjectKey;
  name: string;
  viName: string;
  sheet: string;
}

/** Một bài tập trong danh mục. Bất biến với người dùng. */
export interface CatalogItem {
  id: string;
  subject: SubjectKey;
  topic: string;
  no: number;
  /** Tên bài tiếng Nhật, y như trên denken-ou.com. */
  name: string;
  /**
   * Bản dịch tiếng Việt của tên bài, do người dùng tự viết trong file Excel gốc.
   * Rỗng với bài chưa được dịch.
   */
  nameVi: string;
  stars: number;
  category: string;
  exam: string;
  question: string;
  url: string;
}

export interface Catalog {
  version: number;
  generatedAt: string;
  source: string;
  srsIntervals: number[];
  subjects: Subject[];
  items: CatalogItem[];
}

export type ItemStatus = "todo" | "correct" | "relearned" | "wrong";

export interface ReviewEvent {
  lapLai?: true;
  /** Ngày ôn, dạng YYYY-MM-DD theo giờ máy. */
  date: string;
  result: "correct" | "wrong";
  /** Cấp độ ôn SAU khi ghi nhận kết quả. */
  level: number;
  /** v8: làm đúng nhưng đã xem gợi ý hoặc lời giải trước khi trả lời. */
  troGiup?: true;
}

export type AttachmentKind = "image" | "pdf" | "docx" | "other";

/**
 * File đính kèm một ghi chú.
 *
 * Chỉ phần mô tả nằm trong data.json; nội dung file nằm riêng ở thư mục
 * `attachments/`. Nhồi cả file vào JSON sẽ khiến mỗi lần gõ một chữ trong ghi
 * chú là phải ghi lại vài chục MB xuống đĩa.
 */
export interface Attachment {
  id: string;
  /** Tên gốc, hiện cho người dùng thấy. */
  name: string;
  /** Tên file trong thư mục attachments/ — luôn là tên trơn, không có đường dẫn. */
  file: string;
  kind: AttachmentKind;
  size: number;
  addedAt: string;
}

/** Một ghi chú. Mỗi bài có thể có nhiều ghi chú, mỗi ghi chú kèm nhiều file. */
export interface NoteEntry {
  id: string;
  text: string;
  createdAt: string;
  attachments: Attachment[];
}

/** Một link tham khảo riêng của người dùng (Gemini, YouTube, blog…). */
export interface LinkEntry {
  id: string;
  url: string;
  /** Tên tự đặt cho dễ nhớ; để trống thì hiện chính đường link. */
  label: string;
}

/** Tiến độ của một bài. Đây là dữ liệu của người dùng. */
export interface ItemProgress {
  status: ItemStatus;
  notes: NoteEntry[];
  links: LinkEntry[];
  /**
   * Lần cuối bản ghi này thay đổi.
   *
   * Chưa dùng tới trong bản chạy trên máy tính, nhưng phải ghi từ bây giờ:
   * đồng bộ với app Android sau này gộp theo từng bài dựa trên mốc này, mà dữ
   * liệu ghi ra hôm nay thiếu mốc thì sau không gộp được nữa.
   * Xem docs/SAO-LUU-VA-DONG-BO.md.
   */
  updatedAt: string;
  doneDate: string | null;
  /**
   * Bạn tự đánh dấu bài này là đáng chú ý.
   *
   * Khác hẳn với trạng thái đúng/sai: đúng/sai là app tự suy ra từ việc bạn
   * chấm, còn dấu sao là ý kiến của bạn. Một bài làm đúng ngay lần đầu vẫn có
   * thể là bài hay đáng xem lại trước hôm thi.
   */
  starred: boolean;
  /** 0 = chưa vào chu kỳ ôn; 1..6 ứng với 1/3/7/14/30/90 ngày. */
  srsLevel: number;
  /**
   * Mốc của lần CHẤM BÀI gần nhất, đủ chính xác tới giây.
   *
   * Khác `updatedAt` ở chỗ: `updatedAt` nhảy theo MỌI lần sửa, kể cả lúc bạn
   * chỉ ghi thêm một dòng ghi chú. Đồng bộ hai máy cần biết bên nào CHẤM sau,
   * chứ không phải bên nào SỬA sau — xem `gopOnTap` trong lib/sync.ts.
   *
   * `doneDate` không thay được vai này vì nó chỉ tới ngày: chấm bài buổi sáng
   * rồi ghi chú buổi chiều là cùng một ngày.
   *
   * Không bắt buộc: sổ ghi bằng bản cũ chưa có trường này, lúc đó lùi về
   * `doneDate` rồi tới `updatedAt` như cũ.
   */
  reviewedAt?: string;
  nextReview: string | null;
  history: ReviewEvent[];
}

/** Thống kê của một ngày, dùng cho streak, biểu đồ và lịch nhiệt. */
export interface DayLog {
  reviewed: number;
  correct: number;
  wrong: number;
  bySubject: Partial<Record<SubjectKey, number>>;
}

export interface Settings {
  dailyGoal: number;
  /**
   * Thư mục nhân bản dữ liệu, thường trỏ vào thư mục Google Drive/OneDrive.
   * Rỗng = tắt. Đây là thứ cứu bạn khi ổ cứng hỏng.
   */
  mirrorDir: string;
  /** Ngày thi, dạng YYYY-MM-DD. Người dùng tự chỉnh trong Cài đặt. */
  examDate: string;
  /** Số ngày tối đa giữ bản sao lưu tự động. */
  backupsToKeep: number;
  /**
   * Thứ tiếng của CHỮ TRÊN MÀN HÌNH: "vi" | "en" | "ja".
   *
   * Chỉ đổi chữ của app. Tên bài, đề bài và ghi chú của bạn vẫn nguyên như bạn
   * đã viết — đổi ngôn ngữ giao diện mà làm chữ của người dùng biến dạng thì
   * còn tệ hơn là không có nút này.
   */
  uiLang?: "vi" | "en" | "ja";

  /* ---- v7: học theo sách + vui vẻ (bản riêng, xem docs/TIEN-ICH.md) ---- */

  /**
   * Thư mục chứa 8 file sách PDF (RIRON_JP.pdf, RIRON_VI.pdf…).
   * Rỗng/thiếu = dùng thư mục mặc định ghi trong src/data/hoc/hoc.json.
   */
  thuMucSach?: string;
  /** Âm thanh hiệu ứng khi chấm, xong buổi, lên cấp. Thiếu = bật. */
  amThanh?: boolean;
  /** Pháo giấy và hoạt hình chúc mừng. Thiếu = bật. */
  hieuUng?: boolean;
  /** Số phút ba chặng Học / Làm / Chữa của một buổi. Thiếu = [60, 30, 30]. */
  phutBuoi?: [number, number, number];
}

/* ------------------------------------------------------------------ */
/* v7: dữ liệu người học của phần "học theo sách", "luyện tính", "vui" */
/* ------------------------------------------------------------------ */

/** Tiến độ một buổi học theo sách. Khoá là mã buổi (BuoiHoc.ma, ví dụ "K01"). */
export interface BuoiTienDo {
  /** Ngày đánh dấu xong (YYYY-MM-DD giờ máy); null = chưa xong / đã bỏ đánh dấu. */
  xong: string | null;
  /** Chỉ số các câu trong BuoiHoc.cauHoi mà người học đã tự trả lời được. */
  hieu: number[];
  /** Tự đánh giá mức hiểu sau buổi: 0 chưa đánh giá, 1 còn mơ hồ, 2 tạm được, 3 chắc. */
  danhGia: 0 | 1 | 2 | 3;
  /** Ghi chú tự do của người học cho buổi này. */
  ghiChu: string;
  /** Tổng số phút đồng hồ buổi học đã chạy cho buổi này. */
  phut: number;
  /** Mốc sửa gần nhất (ISO), dùng để gộp khi đồng bộ: bên mới hơn thắng. */
  updatedAt: string;
}

/**
 * Đếm hoạt động mới trong MỘT ngày (khoá YYYY-MM-DD giờ máy).
 * Chỉ cộng dồn, không bao giờ trừ — nên gộp hai máy lấy max từng trường.
 */
export interface HoatDongNgay {
  /** Lượt đánh dấu xong buổi học sách. */
  buoiXong: number;
  /** Phút đồng hồ buổi học đã chạy. */
  phutHoc: number;
  /** Bài luyện tính (phiếu đổi số) đã nộp. */
  tinhLam: number;
  /** Bài luyện tính nộp đúng. */
  tinhDung: number;
  /** Câu hỏi hiểu vừa đánh dấu "tự trả lời được". */
  hieu: number;
  /** Lượt mở bài giảng. */
  docBai: number;
  /** Lượt quay vòng "Hôm nay học gì?". */
  quay: number;
}

/** Thống kê luyện tính của một dạng phiếu (khoá = Dang.id, ví dụ "KIKAI-1-3.hieu_suat"). */
export interface LuyenTinhDang {
  lam: number;
  dung: number;
  /** Ngày làm gần nhất YYYY-MM-DD. */
  lanCuoi: string;
  /** Từ v8 chỉ tính chuỗi tự làm đúng, sai hoặc xem gợi ý thì về 0. */
  chuoi: number;
  /** Chuỗi đúng liên tiếp dài nhất từng đạt. */
  chuoiMax: number;
  /** v8: số lần tự làm đúng, đúng nhờ gợi ý, mở gợi ý trước khi nộp (kể cả sai). */
  tuLam?: number;
  dungGoiY?: number;
  moGoiY?: number;
  /** Ngày hẹn làm lại không xem gợi ý (YYYY-MM-DD), chặng 1 ngày hoặc 7 ngày. */
  henLamLai?: string;
  chang?: 1 | 2;
  /** [số lần làm lại khi đến hạn, số lần tự làm đúng] của từng chặng. */
  lamLai1?: [number, number];
  lamLai7?: [number, number];
}

/** v8: loại lỗi trong sổ lỗi. */
export type LoaiLoi = "khai-niem" | "cong-thuc" | "don-vi" | "tinh-toan" | "doc-de" | "quen" | "khac";

/** v8: một mục trong sổ lỗi, gắn với chỗ cần xem lại. */
export interface MucSoLoi {
  id: string;
  taoLuc: string;
  /** Mốc sửa gần nhất (ISO), kể cả khi xoá. */
  updatedAt: string;
  loai: LoaiLoi;
  ghiChu: string;
  /** Tên file sách và số trang trong PDF (đếm từ 1). */
  sach?: string;
  trang?: number;
  maBuoi?: string;
  itemId?: string;
  dangId?: string;
  /** Ngày đánh dấu đã sửa (YYYY-MM-DD), null nếu còn mở. */
  daSua: string | null;
  daXoa?: boolean;
}

/** Một kỳ thi tháng của lớp (học bổng: cần ≥ nguong %). */
export interface ThiThang {
  id: string;
  mon: SubjectKey;
  /** Phạm vi thi, chữ tự do: "機械 ch1–4". */
  phamVi: string;
  /** Ngày đầu khoảng thi (YYYY-MM-DD). */
  tu: string;
  /** Ngày cuối khoảng thi; bằng `tu` nếu đã biết chính xác ngày. */
  den: string;
  /** Ngưỡng đạt, %. */
  nguong: number;
  /** Điểm thật 0–100; null = chưa thi / chưa ghi. */
  diem: number | null;
  ghiChu: string;
  /** Bia mộ: đã xoá. Giữ lại để đồng bộ hai máy không làm kỳ đã xoá sống lại. */
  daXoa?: boolean;
  updatedAt: string;
}

/**
 * Bài làm của một câu trong một lần thi: chọn gì, đáp án đúng là gì.
 *
 * Lưu cả `truth` chứ không tra lại bảng đáp án lúc xem: bảng đáp án còn được bổ
 * sung dần, tra lại sau này sẽ ra bảng phân tích không khớp với điểm đã lưu.
 * Mỗi mảng một phần tử cho A問題, hai phần tử cho B問題 — ý (a) và ý (b).
 */
export interface ExamAnswerRecord {
  /** id bài trong danh mục, để tra ngược ra môn, chủ đề, tên bài và link. */
  id: string;
  /** Đáp án đã chọn từng ý; null = bỏ trống. */
  picked: (number | null)[];
  /** Đáp án đúng từng ý lúc chấm; thiếu phần tử = lúc đó chưa có đáp án. */
  truth: (number | null)[];
}

/** Điểm một môn trong một lần thi thử. */
export interface ExamSubjectScore {
  subject: SubjectKey;
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  /**
   * Chi tiết từng câu, dùng cho bảng phân tích và thống kê chỗ yếu.
   * Lượt thi lưu từ bản cũ không có trường này — giao diện phải chịu được.
   */
  answers?: ExamAnswerRecord[];
}

/** Một lần thi thử đã lưu. */
export interface ExamResult {
  id: string;
  /** Kỳ thi, ví dụ "R07下". */
  exam: string;
  takenAt: string;
  scores: ExamSubjectScore[];
}

export interface AppData {
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
  settings: Settings;
  progress: Record<string, ItemProgress>;
  dailyLog: Record<string, DayLog>;
  /** id huy hiệu -> ngày đạt được (YYYY-MM-DD). */
  badges: Record<string, string>;
  examResults: ExamResult[];

  /** v7: tiến độ học theo sách, mã buổi -> tiến độ. */
  hocSach: Record<string, BuoiTienDo>;
  /** v7: đếm hoạt động mới theo ngày (YYYY-MM-DD). */
  hoatDong: Record<string, HoatDongNgay>;
  /** v7: luyện tính theo dạng phiếu, Dang.id -> thống kê. */
  luyenTinh: Record<string, LuyenTinhDang>;
  /** v7: lịch thi tháng của lớp (kể cả bia mộ daXoa). */
  thiThang: ThiThang[];
  /** v8: sổ lỗi, kể cả bia mộ daXoa. */
  soLoi: MucSoLoi[];
  /** v8: trước ngày này (YYYY-MM-DD) chưa phân biệt tự làm với xem gợi ý. */
  batDauTuLam: string;
}

/** Kết quả sau một lần nhập từ Excel, để báo lại cho người dùng. */
export interface ImportReport {
  matched: number;
  unmatched: number;
  notes: number;
  refLinks: number;
  scheduled: number;
  samples: string[];
}

export interface StoreInfo {
  dataFile: string;
  dataDir: string;
  backupDir: string;
  appVersion: string;
  backupCount: number;
}

export interface OpResult {
  ok: boolean;
  /** Đường dẫn file đã ghi, nếu có. */
  path?: string;
  /** Lý do thất bại, để hiển thị cho người dùng. */
  error?: string;
  /** Người dùng bấm huỷ ở hộp thoại chọn file. */
  cancelled?: boolean;
}

export interface AnhTrang extends OpResult {
  png?: Uint8Array;
  tong?: number;
  trang?: number;
}

/** Cầu nối được preload gắn vào window.denken. */
export interface DenkenBridge {
  soTay?: {
    read(dir:string,file:string,start?:number,end?:number):Promise<{size:number;stamp:string;bytes?:Uint8Array}>;
    /** Hình một trang (RGBA), vẽ ở tiến trình riêng. `ratio` là cao / rộng của trang. */
    page(dir:string,file:string,page:number,width:number):Promise<{stamp:string;total:number;width:number;height:number;ratio:number;bytes:Uint8Array}>;
    /** Chữ của một trang: năm số nguyên mỗi ký tự (mã, trái, trên, phải, dưới; phần triệu khổ trang). */
    text(dir:string,file:string,page:number):Promise<{stamp:string;chars:Int32Array}>;
    chrome(dir:string,book:string,jp:number,vi:number):Promise<OpResult>;
    /** Có đề PDF của kỳ này trong máy; chưa có thì tải từ trung tâm thi. `khoa` là "kỳ|môn". */
    deCo(khoa:string,ten:string):Promise<OpResult&{size?:number}>;
    deTrang(ten:string,page:number,width:number):Promise<{total:number;width:number;height:number;ratio:number;bytes:Uint8Array}>;
    load():Promise<string>;
    /** Lưu phần bản in của cửa sổ thành PDF; người học tự chọn chỗ lưu. */
    pdf(name:string):Promise<OpResult>;
    save(text:string,exportCopy?:boolean):Promise<OpResult>;
  };
  load(): Promise<AppData>;
  save(data: AppData): Promise<OpResult>;
  info(): Promise<StoreInfo>;
  exportJson(): Promise<OpResult>;
  exportXlsx(): Promise<OpResult>;
  importJson(): Promise<OpResult & { data?: AppData }>;
  /** Nhập tiến độ từ file Excel gốc — cách đưa dữ liệu riêng của bạn vào app. */
  importXlsx(): Promise<OpResult & { data?: AppData; report?: ImportReport }>;
  /** Đọc nguyên văn một file sao lưu người dùng chọn, để giao diện tự gộp. */
  pickJsonText(): Promise<OpResult & { text?: string }>;
  /** Kho phụ cạnh data.json: cấu hình đồng bộ (có token) và bản chụp lần trước. */
  sideRead(name: string): Promise<string | null>;
  sideWrite(name: string, text: string): Promise<OpResult>;
  revealDataFolder(): Promise<OpResult>;

  /** Tên các file đề PDF máy này đang có. */
  deThiCo(): Promise<string[]>;
  /** Mở một đề PDF bằng trình đọc của hệ điều hành. */
  moDeThi(name: string): Promise<OpResult>;
  /** Chọn thư mục nhân bản (thường là thư mục Google Drive trên máy). */
  pickMirrorDir(): Promise<OpResult & { dir?: string }>;
  /** Nhân bản ngay lập tức, không chờ lần ghi kế tiếp. */
  mirrorNow(): Promise<OpResult & { files?: number }>;
  /** Xuất gói .zip gồm cả dữ liệu lẫn file đính kèm. */
  exportZip(): Promise<OpResult & { bytes?: number }>;
  openExternal(url: string): Promise<OpResult>;

  /** Mở hộp thoại chọn file, chép vào thư mục dữ liệu, trả về mô tả file. */
  attachPick(): Promise<OpResult & { attachments?: Attachment[] }>;
  /** Lưu file dán từ clipboard hoặc kéo thả. */
  attachSave(
    name: string,
    bytes: ArrayBuffer,
  ): Promise<OpResult & { attachment?: Attachment }>;
  /** Đọc file ảnh thành data URL để hiện ngay trong app. */
  attachDataUrl(file: string): Promise<OpResult & { dataUrl?: string }>;
  /** Mở file bằng ứng dụng mặc định của hệ điều hành. */
  attachOpen(file: string): Promise<OpResult>;
  /** Xoá file khỏi thư mục dữ liệu. */
  attachDelete(file: string): Promise<OpResult>;

  /* ---- v7: sách PDF ---- */
  /**
   * Mở `<thuMuc>/<file>` ở trang `trang` (số trang của file PDF, đếm từ 1) trong
   * cửa sổ đọc PDF của app. `file` chỉ được là tên trơn (không đường dẫn).
   */
  moSach(thuMuc: string, file: string, trang: number): Promise<OpResult>;
  docTrang?: (thuMuc: string, file: string, trang: number, rong: number) => Promise<AnhTrang>;
  /** File nào trong danh sách có thật trong thư mục: tên -> có/không. */
  kiemSach(thuMuc: string, files: string[]): Promise<Record<string, boolean>>;
  /** Hộp thoại chọn thư mục sách. */
  chonThuMucSach(): Promise<OpResult & { dir?: string }>;
}

declare global {
  interface Window {
    denken: DenkenBridge;
  }
}
