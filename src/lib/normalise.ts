/**
 * Nhận vào JSON bất kỳ, trả về AppData hợp lệ.
 *
 * Thà giữ lại được phần lớn dữ liệu còn hơn từ chối cả file vì một trường lạ.
 * Đây cũng là toàn bộ đường di trú schema: v1 bỏ decks/vocab, v2→v3 đổi
 * note/refLink dạng chuỗi thành notes[]/links[], v4→v5 lượt thi cũ không có
 * `scores[].answers` thì để trống — không dựng lại được bài làm từ điểm số, và
 * cũng không nên đoán.
 *
 * Nằm ở src/lib/ chứ không ở electron/store.ts vì có ba nơi cần dùng: kho dữ
 * liệu trên Windows, kho dữ liệu trên Android, và lúc gộp file sao lưu của máy
 * khác ngay trong giao diện. Ba bản chép tay sẽ lệch nhau, mà lệch ở đây là
 * hỏng dữ liệu.
 */

import {
  DEFAULT_SETTINGS,
  EXAM_DATE_CU,
  MOC_3SHU,
  SCHEMA_VERSION,
  THI_THANG_MAU,
} from "./defaults";
import type {
  AppData,
  Attachment,
  DayLog,
  ExamAnswerRecord,
  ExamResult,
  BuoiTienDo,
  HoatDongNgay,
  ItemProgress,
  LinkEntry,
  LuyenTinhDang,
  NoteEntry,
  SubjectKey,
  ThiThang,
} from "./types";

const KHOA_NGAY = /^\d{4}-\d{2}-\d{2}$/;
const CAC_MON: SubjectKey[] = ["riron", "denryoku", "kikai", "houki"];

/** Số đếm: hữu hạn, không âm, làm tròn xuống. Rác -> 0. */
function dem(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function isoHopLe(value: unknown, fallback: string): string {
  return typeof value === "string" && value ? value : fallback;
}

function cleanHocSach(input: unknown): Record<string, BuoiTienDo> {
  const out: Record<string, BuoiTienDo> = {};
  if (typeof input !== "object" || input === null || Array.isArray(input)) return out;
  for (const [ma, value] of Object.entries(input)) {
    if (typeof value !== "object" || value === null) continue;
    const e = value as Record<string, unknown>;
    const hieu = Array.isArray(e.hieu)
      ? [
          ...new Set(
            e.hieu
              .filter((v): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0),
          ),
        ]
      : [];
    const danhGia = [0, 1, 2, 3].includes(e.danhGia as number)
      ? (e.danhGia as 0 | 1 | 2 | 3)
      : 0;
    out[ma] = {
      xong: typeof e.xong === "string" && e.xong ? e.xong : null,
      hieu,
      danhGia,
      ghiChu: typeof e.ghiChu === "string" ? e.ghiChu : "",
      phut: dem(e.phut),
      updatedAt: isoHopLe(e.updatedAt, new Date(0).toISOString()),
    };
  }
  return out;
}

function cleanHoatDong(input: unknown): Record<string, HoatDongNgay> {
  const out: Record<string, HoatDongNgay> = {};
  if (typeof input !== "object" || input === null || Array.isArray(input)) return out;
  for (const [day, value] of Object.entries(input)) {
    if (!KHOA_NGAY.test(day)) continue;
    if (typeof value !== "object" || value === null) continue;
    const e = value as Record<string, unknown>;
    out[day] = {
      buoiXong: dem(e.buoiXong),
      phutHoc: dem(e.phutHoc),
      tinhLam: dem(e.tinhLam),
      tinhDung: dem(e.tinhDung),
      hieu: dem(e.hieu),
      docBai: dem(e.docBai),
      quay: dem(e.quay),
    };
  }
  return out;
}

function cleanLuyenTinh(input: unknown): Record<string, LuyenTinhDang> {
  const out: Record<string, LuyenTinhDang> = {};
  if (typeof input !== "object" || input === null || Array.isArray(input)) return out;
  for (const [id, value] of Object.entries(input)) {
    if (typeof value !== "object" || value === null) continue;
    const e = value as Record<string, unknown>;
    const chuoi = dem(e.chuoi);
    out[id] = {
      lam: dem(e.lam),
      dung: dem(e.dung),
      lanCuoi: typeof e.lanCuoi === "string" && KHOA_NGAY.test(e.lanCuoi) ? e.lanCuoi : "",
      chuoi,
      chuoiMax: Math.max(dem(e.chuoiMax), chuoi),
    };
  }
  return out;
}

function cleanThiThang(input: unknown): ThiThang[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: ThiThang[] = [];
  for (const value of input) {
    if (typeof value !== "object" || value === null) continue;
    const e = value as Record<string, unknown>;
    if (typeof e.id !== "string" || !e.id || seen.has(e.id)) continue;
    if (!CAC_MON.includes(e.mon as SubjectKey)) continue;
    seen.add(e.id);
    const diem = typeof e.diem === "number" && Number.isFinite(e.diem) ? e.diem : null;
    const nguong = Number(e.nguong);
    out.push({
      id: e.id,
      mon: e.mon as SubjectKey,
      phamVi: typeof e.phamVi === "string" ? e.phamVi : "",
      tu: typeof e.tu === "string" ? e.tu : "",
      den: typeof e.den === "string" ? e.den : typeof e.tu === "string" ? e.tu : "",
      nguong: Number.isFinite(nguong) && e.nguong !== null && e.nguong !== "" ? nguong : 60,
      diem,
      ghiChu: typeof e.ghiChu === "string" ? e.ghiChu : "",
      ...(e.daXoa === true ? { daXoa: true } : {}),
      updatedAt: isoHopLe(e.updatedAt, new Date(0).toISOString()),
    });
  }
  return out;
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

/** id ổn định cho ghi chú/link sinh ra lúc chuyển đổi dữ liệu cũ. */
let counter = 0;
function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}`;
}

function cleanAttachments(input: unknown): Attachment[] {
  if (!Array.isArray(input)) return [];
  return input.flatMap((raw) => {
    if (typeof raw !== "object" || raw === null) return [];
    const entry = raw as Partial<Attachment>;
    // Không có tên file trên đĩa thì mô tả này vô dụng, bỏ đi.
    if (typeof entry.file !== "string" || !entry.file) return [];
    return [
      {
        id: entry.id ?? newId("att"),
        name: typeof entry.name === "string" ? entry.name : entry.file,
        file: entry.file,
        kind: entry.kind ?? "other",
        size: Number(entry.size) || 0,
        addedAt: entry.addedAt ?? new Date().toISOString(),
      },
    ];
  });
}

/**
 * Đọc phần ghi chú, chấp nhận cả dạng cũ (một chuỗi) lẫn dạng mới (danh sách).
 * Đây là toàn bộ đường di trú v2 -> v3 cho ghi chú.
 */
function cleanNotes(entry: Record<string, unknown>): NoteEntry[] {
  if (Array.isArray(entry.notes)) {
    return entry.notes.flatMap((raw) => {
      if (typeof raw !== "object" || raw === null) return [];
      const note = raw as Partial<NoteEntry>;
      const text = typeof note.text === "string" ? note.text : "";
      const attachments = cleanAttachments(note.attachments);
      // Ghi chú rỗng và không có file thì không giữ lại làm gì.
      if (!text.trim() && attachments.length === 0) return [];
      return [
        {
          id: note.id ?? newId("note"),
          text,
          createdAt: note.createdAt ?? new Date().toISOString(),
          attachments,
        },
      ];
    });
  }

  // Dạng cũ: một chuỗi ghi chú duy nhất.
  const legacy = typeof entry.note === "string" ? entry.note : "";
  if (!legacy.trim()) return [];
  return [
    {
      id: newId("note"),
      text: legacy,
      createdAt:
        typeof entry.doneDate === "string" ? entry.doneDate : new Date().toISOString(),
      attachments: [],
    },
  ];
}

/** Như trên, cho link tham khảo. */
function cleanLinks(entry: Record<string, unknown>): LinkEntry[] {
  if (Array.isArray(entry.links)) {
    return entry.links.flatMap((raw) => {
      if (typeof raw !== "object" || raw === null) return [];
      const link = raw as Partial<LinkEntry>;
      const url = typeof link.url === "string" ? link.url.trim() : "";
      if (!url) return [];
      return [
        {
          id: link.id ?? newId("link"),
          url,
          label: typeof link.label === "string" ? link.label : "",
        },
      ];
    });
  }

  const legacy = typeof entry.refLink === "string" ? entry.refLink.trim() : "";
  return legacy ? [{ id: newId("link"), url: legacy, label: "" }] : [];
}

/**
 * Lọc lịch sử thi thử về đúng hình dạng.
 *
 * Bài làm từng câu (`answers`) chỉ có ở lượt thi lưu từ v5 trở đi; lượt cũ giữ
 * nguyên phần điểm, chỉ là không có bảng phân tích chi tiết.
 */
function cleanExamResults(input: unknown): ExamResult[] {
  if (!Array.isArray(input)) return [];
  const out: ExamResult[] = [];

  for (const entry of input) {
    if (typeof entry !== "object" || entry === null) continue;
    const raw = entry as Partial<ExamResult>;
    if (typeof raw.id !== "string" || !Array.isArray(raw.scores)) continue;

    out.push({
      id: raw.id,
      exam: typeof raw.exam === "string" ? raw.exam : "",
      takenAt: typeof raw.takenAt === "string" ? raw.takenAt : new Date().toISOString(),
      scores: raw.scores.map((score) => {
        const answers = Array.isArray(score?.answers)
          ? score.answers
              .filter(
                (record): record is ExamAnswerRecord =>
                  typeof record?.id === "string" &&
                  Array.isArray(record.picked) &&
                  Array.isArray(record.truth),
              )
              .map((record) => ({
                id: record.id,
                picked: record.picked.map((value) =>
                  typeof value === "number" ? value : null,
                ),
                truth: record.truth.map((value) =>
                  typeof value === "number" ? value : null,
                ),
              }))
          : undefined;

        return {
          subject: score.subject,
          score: Number(score.score) || 0,
          correct: Number(score.correct) || 0,
          total: Number(score.total) || 0,
          passed: Boolean(score.passed),
          ...(answers ? { answers } : {}),
        };
      }),
    });
  }
  return out;
}

/**
 * @param fallback Sổ trống dùng khi file thiếu hẳn phần nào đó. Trên Windows là
 *   sổ dựng từ seed.json, trên Android và lúc gộp file là sổ trắng.
 */
export function normalise(input: unknown, fallback: AppData): AppData {
  if (typeof input !== "object" || input === null) return fallback;
  const raw = input as Partial<AppData>;

  const progress: Record<string, ItemProgress> = {};
  for (const [id, value] of Object.entries(raw.progress ?? {})) {
    if (typeof value !== "object" || value === null) continue;
    const entry = value as Record<string, unknown> & Partial<ItemProgress>;
    progress[id] = {
      status: entry.status ?? "todo",
      notes: cleanNotes(entry),
      links: cleanLinks(entry),
      updatedAt:
        typeof entry.updatedAt === "string" ? entry.updatedAt : new Date().toISOString(),
      doneDate: entry.doneDate ?? null,
      // v5 -> v6: sổ cũ chưa có dấu sao, mặc định là chưa đánh.
      starred: entry.starred === true,
      srsLevel: Number.isFinite(entry.srsLevel) ? Number(entry.srsLevel) : 0,
      // Chỉ đặt khi sổ THẬT SỰ có. Thêm một trường vào mọi bản ghi là mọi sổ cũ
      // đều "khác" bản trên máy chủ ở lần đồng bộ kế tiếp, rồi hai bên ghi qua
      // ghi lại một vòng chẳng để làm gì.
      ...(typeof entry.reviewedAt === "string" ? { reviewedAt: entry.reviewedAt } : {}),
      nextReview: entry.nextReview ?? null,
      history: Array.isArray(entry.history) ? entry.history : [],
    };
  }

  const dailyLog: Record<string, DayLog> = {};
  for (const [day, value] of Object.entries(raw.dailyLog ?? {})) {
    if (typeof value !== "object" || value === null) continue;
    const entry = value as Partial<DayLog>;
    dailyLog[day] = {
      reviewed: Number(entry.reviewed) || 0,
      correct: Number(entry.correct) || 0,
      wrong: Number(entry.wrong) || 0,
      bySubject: entry.bySubject ?? {},
    };
  }

  const settings = { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) };
  // v6 -> v7: người dùng chưa từng tự đổi ngày thi (vẫn là mặc định cũ) thì dời
  // sang kỳ 電験三種 thật của họ. Ngày nào khác là họ tự đặt, giữ nguyên.
  const cu = !(Number(raw.schemaVersion) >= 7);
  if (cu && settings.examDate === EXAM_DATE_CU) settings.examDate = MOC_3SHU;

  // v6 -> v7: sổ chưa từng có lịch thi tháng (undefined) thì gieo 3 kỳ mẫu. Có mà
  // rỗng là người dùng đã xoá hết, không gieo lại.
  const bayGio = new Date().toISOString();
  const thiThang =
    (raw as { thiThang?: unknown }).thiThang === undefined
      ? THI_THANG_MAU.map((k) => ({ ...k, updatedAt: bayGio }))
      : cleanThiThang(raw.thiThang);

  return {
    schemaVersion: SCHEMA_VERSION,
    createdAt: raw.createdAt ?? fallback.createdAt,
    updatedAt: raw.updatedAt ?? fallback.updatedAt,
    settings,
    progress: Object.keys(progress).length > 0 ? progress : fallback.progress,
    dailyLog,
    badges: raw.badges ?? {},
    examResults: cleanExamResults(raw.examResults),
    hocSach: cleanHocSach(raw.hocSach),
    hoatDong: cleanHoatDong(raw.hoatDong),
    luyenTinh: cleanLuyenTinh(raw.luyenTinh),
    thiThang,
  };
}

/**
 * Đọc một file sao lưu người ta gửi sang: kiểm tra sơ bộ rồi nắn về AppData.
 * Trả về `null` kèm lý do nếu đó không phải sổ ôn thi.
 */
export function parseBackup(
  text: string,
  fallback: AppData,
): { data: AppData } | { error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { error: "File này không phải JSON đọc được." };
  }
  if (typeof raw !== "object" || raw === null) {
    return { error: "File này không phải bản sao lưu của app." };
  }
  const shape = raw as Partial<AppData>;
  // Sổ nào cũng có hai thứ này; thiếu cả hai thì gần như chắc chắn là file khác.
  if (typeof shape.progress !== "object" || shape.progress === null) {
    return { error: "File này không có phần tiến độ — không phải sổ ôn thi." };
  }
  return { data: normalise(raw, fallback) };
}
