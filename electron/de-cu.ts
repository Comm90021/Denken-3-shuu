/**
 * Đề cũ nằm cạnh sách: tải đề PDF chính thức khi người học mở một câu, rồi vẽ trang.
 * Địa chỉ chỉ lấy từ bảng link có sẵn trong app, giao diện không đưa được địa chỉ lạ vào.
 */
import { ipcMain, net, type IpcMainInvokeEvent } from "electron";
import { promises as fs } from "node:fs";
import path from "node:path";
import { links } from "../src/data/de-thi-link.json";
import { tenDeThiAnToan } from "../src/platform/types";
import { veDe } from "./trang-nhanh";

const LINK = new Map(Object.entries(links as Record<string, string>));
const NHA = "https://www.shiken.or.jp/";
const TOI_DA = 30 * 1024 * 1024;
const CHO_MS = 40_000;

export function registerDeCu(authorized: (e: IpcMainInvokeEvent) => boolean, thuMuc: () => string[]) {
  const dangTai = new Map<string, Promise<void>>();

  async function tim(ten: string): Promise<{ file: string; size: number; stamp: string } | null> {
    for (const dir of thuMuc()) {
      const file = path.join(dir, ten);
      const s = await fs.stat(file).catch(() => null);
      if (s?.isFile() && s.size) return { file, size: s.size, stamp: s.size + "-" + s.mtimeMs };
    }
    return null;
  }

  async function taiVe(url: string, dich: string): Promise<void> {
    const r = await net.fetch(url, { signal: AbortSignal.timeout(CHO_MS), credentials: "omit" });
    if (!r.ok) throw Error(`Trang của trung tâm thi báo lỗi ${r.status}.`);
    if (Number(r.headers.get("content-length")) > TOI_DA) throw Error("Tệp đề lớn bất thường.");
    const bytes = Buffer.from(await r.arrayBuffer());
    if (bytes.length > TOI_DA || bytes.subarray(0, 5).toString("latin1") !== "%PDF-") throw Error("Tệp tải về không phải đề PDF.");
    await fs.mkdir(path.dirname(dich), { recursive: true });
    const tam = dich + ".tmp";
    await fs.writeFile(tam, bytes, { flush: true });
    await fs.rename(tam, dich);
  }

  /** Có sẵn thì dùng luôn; chưa có thì tải một lần rồi giữ lại để lần sau khỏi cần mạng. */
  ipcMain.handle("dc:co", async (e, khoa: unknown, name: unknown) => {
    if (!authorized(e)) return { ok: false, error: "Sai cửa sổ." };
    const ten = typeof name === "string" ? tenDeThiAnToan(name) : null;
    const url = typeof khoa === "string" ? LINK.get(khoa) : undefined;
    if (!ten) return { ok: false, error: "Tên đề không hợp lệ." };
    try {
      let co = await tim(ten);
      if (!co) {
        if (!url?.startsWith(NHA)) return { ok: false, error: "Trung tâm thi không còn đăng đề kỳ này." };
        let viec = dangTai.get(ten);
        if (!viec) {
          viec = taiVe(url, path.join(thuMuc()[0]!, ten)).finally(() => dangTai.delete(ten));
          dangTai.set(ten, viec);
        }
        await viec;
        co = await tim(ten);
      }
      return co ? { ok: true, size: co.size } : { ok: false, error: "Chưa lưu được đề." };
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      return { ok: false, error: /ERR_|timeout|aborted|fetch failed/i.test(m) ? "Chưa tải được đề. Kiểm tra mạng rồi thử lại." : m };
    }
  });

  ipcMain.handle("dc:trang", async (e, name: unknown, page: unknown, width: unknown) => {
    const ten = typeof name === "string" ? tenDeThiAnToan(name) : null;
    if (!authorized(e) || !ten || !Number.isInteger(page) || (page as number) < 1 || (page as number) > 200 ||
      !Number.isInteger(width) || (width as number) < 200 || (width as number) > 2400) throw Error("Trang đề không hợp lệ.");
    const co = await tim(ten);
    if (!co) throw Error("Chưa có tệp đề.");
    return veDe(co.file, co.stamp, page as number, width as number);
  });
}
