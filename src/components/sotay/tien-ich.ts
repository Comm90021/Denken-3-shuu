/** Tiện ích nhỏ của trình đọc: hỏi Gemini, màu nền, chỗ đọc gần nhất. */
import { platform } from "../../platform";

/** App không tự gửi gì: chỉ chép câu hỏi rồi mở trang Gemini để người học tự dán. */
const GEMINI = "https://gemini.google.com/app";

export function cauHoi(nguon: string, chu: string): string {
  return [
    "Mình đang ôn thi 電験三種. Hãy giải thích đoạn dưới đây bằng tiếng Việt, dễ hiểu, theo từng bước:",
    "ý chính, vì sao như vậy, ý nghĩa và đơn vị từng ký hiệu, chỗ hay nhầm khi thi. Giữ thuật ngữ tiếng Nhật trong ngoặc.",
    "Viết công thức bằng LaTeX trong $...$ hoặc $$...$$.",
    "",
    `Nguồn: ${nguon}`,
    "",
    chu.trim(),
  ].join("\n");
}

async function anhPng(src: string): Promise<Blob> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext("2d")!.drawImage(img, 0, 0);
  return new Promise((ok, hong) => c.toBlob((b) => (b ? ok(b) : hong(Error("Không chép được hình"))), "image/png"));
}

/** Chép chữ (hoặc hình khi không có chữ) rồi mở Gemini. Trả về lời nhắn cho người học. */
export async function hoiGemini(nguon: string, chu: string, anh?: string): Promise<string> {
  try {
    if (anh) await navigator.clipboard.write([new ClipboardItem({ "image/png": await anhPng(anh) })]);
    else await navigator.clipboard.writeText(cauHoi(nguon, chu));
  } catch {
    return "Chưa chép được. Hãy thử lại.";
  }
  const r = await platform.openExternal(GEMINI);
  if (!r.ok) return r.error || "Đã chép, nhưng chưa mở được Gemini.";
  return `Đã chép ${anh ? "hình" : "câu hỏi"}. Sang Gemini bấm Ctrl+V, xong về bấm “Dán lời giải”.`;
}

export type Mau = "sang" | "am" | "toi";
export const MAU: { id: Mau; ten: string }[] = [
  { id: "sang", ten: "Nền sáng" }, { id: "am", ten: "Nền giấy ấm" }, { id: "toi", ten: "Nền tối" },
];
export function mauDaChon(): Mau {
  try {
    const v = localStorage.getItem("soTay.mau");
    return v === "am" || v === "toi" ? v : "sang";
  } catch { return "sang"; }
}
export function nhoMau(m: Mau) {
  try { localStorage.setItem("soTay.mau", m); } catch { /* không bắt buộc */ }
}

/** Mở bản Nhật, bản Việt hay cả hai. Nhớ lựa chọn gần nhất cho mọi bài. */
export type CheDo = "jp" | "vi" | "dual";
export const CHE_DO: { id: CheDo; ten: string; mo: string }[] = [
  { id: "jp", ten: "Nhật", mo: "Chỉ đọc bản Nhật" }, { id: "dual", ten: "Cả hai", mo: "Hai bản cạnh nhau" }, { id: "vi", ten: "Việt", mo: "Chỉ đọc bản Việt" },
];
export function cheDo(): CheDo {
  try {
    const v = localStorage.getItem("soTay.cheDo");
    return v === "jp" || v === "vi" ? v : "dual";
  } catch { return "dual"; }
}
export function nhoCheDo(m: CheDo) {
  try {
    localStorage.setItem("soTay.cheDo", m);
    window.dispatchEvent(new Event(DOI_CHO));
  } catch { /* không bắt buộc */ }
}

export interface ChoDoc { ma: string; book: string; jp: number; vi: number }
export const DOI_CHO = "denken:cho-song-ngu";
export function choDoc(): ChoDoc | null {
  try {
    const d = JSON.parse(localStorage.getItem("soTay.cho") || "null");
    return d && typeof d.ma === "string" && typeof d.book === "string" && d.jp > 0 && d.vi > 0 ? d : null;
  } catch { return null; }
}
export function nhoCho(d: ChoDoc) {
  try {
    localStorage.setItem("soTay.cho", JSON.stringify(d));
    window.dispatchEvent(new Event(DOI_CHO));
  } catch { /* không bắt buộc */ }
}

export function toanManHinh() {
  void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => undefined);
}
