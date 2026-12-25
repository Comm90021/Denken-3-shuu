/**
 * Vẽ trang sách cho trình đọc song ngữ bằng PDFium ở tiến trình riêng.
 * Mỗi sách có tối đa hai tiến trình, nên hai bản Nhật - Việt không phải chờ nhau
 * và giao diện không bao giờ phải tự vẽ trang.
 */
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import path from "node:path";

export interface TrangTho { total: number; width: number; height: number; ratio: number; bytes: Uint8Array }

const exe = path.join(__dirname, "../reader/DenkenReader.exe")
  .replace("app.asar" + path.sep, "app.asar.unpacked" + path.sep);
type Kieu = "tho" | "chu";
interface TraLoi { total: number; data: Buffer }

const MOI_SACH = 2;
const SO_SACH = 2;
const NGHI_MS = 3 * 60_000;
const CHO_MS = 15_000;
const MAX_BYTES = 40 * 1024 * 1024;

class Tho {
  viec = 0;
  chet = false;
  private readonly p: ChildProcessWithoutNullStreams;
  private hang: Promise<unknown> = Promise.resolve();

  constructor() {
    this.p = spawn(exe, [], { windowsHide: true, cwd: path.dirname(exe), stdio: "pipe" });
    this.p.stderr.resume();
    this.p.on("close", () => { this.chet = true; });
    this.p.on("error", () => { this.chet = true; });
    this.p.stdin.on("error", () => this.dong());
  }

  dong() {
    this.chet = true;
    this.p.kill();
  }

  lam(file: string, stamp: string, page: number, width: number, kieu: Kieu): Promise<TraLoi> {
    this.viec++;
    const kq = this.hang.then(() => this.motTrang(file, stamp, page, width, kieu));
    this.hang = kq.catch(() => undefined);
    return kq.finally(() => { this.viec--; });
  }

  private motTrang(file: string, stamp: string, page: number, width: number, kieu: Kieu): Promise<TraLoi> {
    return new Promise((resolve, reject) => {
      if (this.chet) return reject(Error("Bộ vẽ trang đã dừng."));
      const chunks: Buffer[] = [];
      let n = 0, total = 0, size = -1;
      const xong = () => {
        clearTimeout(timer);
        this.p.stdout.off("data", doc);
        this.p.off("close", hong);
        this.p.off("error", hong);
      };
      const hong = () => { xong(); this.dong(); reject(Error("Bộ vẽ trang chưa sẵn sàng.")); };
      const doc = (chunk: Buffer) => {
        chunks.push(chunk);
        n += chunk.length;
        if (size < 0) {
          if (n < 8) return;
          const dau = Buffer.concat(chunks);
          total = dau.readInt32LE(0);
          size = dau.readInt32LE(4);
          if (size < 0 || size > MAX_BYTES) return hong();
        }
        if (n < 8 + size) return;
        if (n !== 8 + size) return hong();
        xong();
        const all = Buffer.concat(chunks, n);
        if (total < 1 || size < 4) return reject(Error(total === -2 ? "Trang này nằm ngoài sách." : "Không đọc được trang này."));
        resolve({ total, data: all.subarray(8) });
      };
      const timer = setTimeout(hong, CHO_MS);
      this.p.stdout.on("data", doc);
      this.p.once("close", hong);
      this.p.once("error", hong);
      this.p.stdin.write([page, width, stamp, Buffer.from(file).toString("base64"), kieu].join("\t") + "\n");
    });
  }
}

/** Sách đang mở, thứ tự cũ → mới. */
const sach = new Map<string, { tho: Tho[]; timer?: ReturnType<typeof setTimeout> }>();

function dongSach(file: string) {
  const s = sach.get(file);
  if (!s) return;
  sach.delete(file);
  clearTimeout(s.timer);
  for (const t of s.tho) t.dong();
}

export function dungTrangNhanh() {
  for (const file of [...sach.keys()]) dongSach(file);
  dongDe();
}

/** Đề cũ đi riêng một tiến trình để không đẩy sách đang đọc ra khỏi chỗ chờ. */
let de: Tho | undefined;
let nghiDe: ReturnType<typeof setTimeout> | undefined;
function dongDe() {
  clearTimeout(nghiDe);
  de?.dong();
  de = undefined;
}
export async function veDe(file: string, stamp: string, page: number, width: number): Promise<TrangTho> {
  clearTimeout(nghiDe);
  nghiDe = setTimeout(dongDe, NGHI_MS);
  nghiDe.unref();
  if (!de || de.chet) de = new Tho();
  return tachTrang(await de.lam(file, stamp, page, width, "tho"));
}

function giaoViec(file: string, stamp: string, page: number, width: number, kieu: Kieu): Promise<TraLoi> {
  const s = sach.get(file) ?? { tho: [] };
  sach.delete(file);
  sach.set(file, s);
  for (const [k, cu] of [...sach]) {
    if (sach.size <= SO_SACH) break;
    if (k !== file && cu.tho.every((t) => t.viec === 0)) dongSach(k);
  }
  clearTimeout(s.timer);
  s.timer = setTimeout(() => dongSach(file), NGHI_MS);
  s.timer.unref();

  s.tho = s.tho.filter((t) => !t.chet);
  let tho = s.tho.find((t) => t.viec === 0);
  if (!tho && s.tho.length < MOI_SACH) s.tho.push(tho = new Tho());
  tho ??= s.tho.reduce((a, b) => (a.viec <= b.viec ? a : b));
  return tho.lam(file, stamp, page, width, kieu);
}

export async function veTrang(file: string, stamp: string, page: number, width: number): Promise<TrangTho> {
  return tachTrang(await giaoViec(file, stamp, page, width, "tho"));
}

function tachTrang({ total, data }: TraLoi): TrangTho {
  const w = data.length >= 16 ? data.readInt32LE(0) : 0, h = w ? data.readInt32LE(4) : 0;
  if (!w || data.length !== 16 + w * h * 4) throw Error("Không vẽ được trang này.");
  return { total, width: w, height: h, ratio: data.readFloatLE(12) / data.readFloatLE(8), bytes: new Uint8Array(data.buffer, data.byteOffset + 16, w * h * 4) };
}

/** Năm số nguyên cho mỗi ký tự: mã, trái, trên, phải, dưới (phần triệu của khổ trang). */
export async function chuTrang(file: string, stamp: string, page: number): Promise<Int32Array> {
  const { data } = await giaoViec(file, stamp, page, 0, "chu");
  const n = data.readInt32LE(0), out = new Int32Array(n * 5);
  for (let i = 0; i < out.length; i++) out[i] = data.readInt32LE(4 + i * 4);
  return out;
}
