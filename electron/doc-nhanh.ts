import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { sach } from "../src/data/hoc/hoc.json";
import type { AnhTrang } from "../src/lib/types";

const files = new Set(sach.mon.flatMap(m => [m.jp, m.vn]));
const exe = path.join(__dirname, "../reader/DenkenReader.exe")
  .replace("app.asar" + path.sep, "app.asar.unpacked" + path.sep);
const cache = new Map<string, AnhTrang>();
const boQua: AnhTrang = { ok: false, cancelled: true };
let worker: ChildProcessWithoutNullStreams | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
let serial = 0;
let tail = Promise.resolve();
let closed = false;

export function dungDocNhanh() {
  closed = true;
  clearTimeout(idle);
  ++serial;
  cache.clear();
  worker?.kill();
  worker = undefined;
}

function tuDongDong() {
  clearTimeout(idle);
  idle = setTimeout(() => {
    worker?.stdin.end();
    worker = undefined;
    cache.clear();
  }, 5 * 60_000);
  idle.unref();
}

// Chỉ giao cho bộ đọc một trang tại một thời điểm. Mỗi phản hồi có phần đầu 8 byte.
function veTrang(file: string, stamp: string, page: number, width: number): Promise<AnhTrang> {
  clearTimeout(idle);
  if (!worker) {
    const p = spawn(exe, [], { windowsHide: true, cwd: path.dirname(exe), stdio: "pipe" });
    worker = p;
    p.stderr.resume();
    p.on("close", () => { if (worker === p) worker = undefined; });
    p.on("error", () => { if (worker === p) worker = undefined; });
    p.stdin.on("error", () => p.kill());
  }
  const child = worker;
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let n = 0, done = false;
    const watchdog = setTimeout(failed, 10000);
    function finish(r: AnhTrang) {
      if (done) return;
      done = true;
      clearTimeout(watchdog);
      child.stdout.off("data", read);
      child.off("close", failed);
      child.off("error", failed);
      if (!closed) tuDongDong();
      resolve(r);
    }
    function failed() {
      if (worker === child) worker = undefined;
      child.kill();
      finish({ ok: false, error: "Bộ đọc nhanh chưa sẵn sàng. Thử lại hoặc mở bản PDF đầy đủ." });
    }
    let size = -1, total = 0;
    function read(chunk: Buffer) {
      chunks.push(chunk);
      n += chunk.length;
      if (n < 8) return;
      if (size < 0) {
        const header = chunks.length === 1 ? chunk : Buffer.concat(chunks, 8);
        total = header.readInt32LE(0);
        size = header.readInt32LE(4);
        if (size < 0 || size > 40 * 1024 * 1024) return failed();
      }
      if (n < 8 + size) return;
      if (n !== 8 + size) return failed();
      if (total < 1 || size === 0) {
        return finish({ ok:false, error: total === -2 ? "Trang này nằm ngoài sách." : "Không đọc được trang này. Kiểm tra tệp hoặc mở PDF đầy đủ." });
      }
      const bytes = Buffer.concat(chunks, n).subarray(8);
      finish({ ok: true, tong: total, png: bytes, trang: page });
    }
    child.once("close", failed);
    child.once("error", failed);
    child.stdout.on("data", read);
    child.stdin.write([page, width, stamp, Buffer.from(file).toString("base64")].join("\t") + "\n");
  });
}

// Loại bỏ yêu cầu chưa chạy khi người học chuyển trang liên tục.
// Cache ảnh đã nén tối đa 32 MiB, mỗi lần truy cập đều xác nhận lại phiên bản tệp.
export async function docTrang(dir: string, file: string, page: number, width: number): Promise<AnhTrang> {
  if (!files.has(file) || !Number.isInteger(page) || page < 1 || page > 10000 ||
      ![1200, 1800, 2400].includes(width) || !path.isAbsolute(dir)) {
    return { ok:false, error:"Sách hoặc số trang không hợp lệ." };
  }
  const id = ++serial;
  const full = path.join(dir, file);
  const info = await fs.stat(full).catch(() => null);
  if (!info?.isFile()) return { ok:false, error:"Không thấy " + file + ". Kiểm tra thư mục sách trong Cài đặt." };
  const stamp = [info.size, info.mtimeMs, info.ino].join("-");
  const key = (p: number) => JSON.stringify([full, stamp, p, width]);
  const current = () => id === serial && !closed;
  async function get(p: number) {
    if (!current()) return boQua;
    const k = key(p);
    const hit = cache.get(k);
    if (hit) {
      cache.delete(k);
      cache.set(k, hit);
      return hit;
    }
    const result = await veTrang(full, stamp, p, width);
    if (result.png && !closed) {
      cache.set(k, result);
      let used = 0;
      for (const [k2, img] of [...cache].reverse()) {
        used += img.png?.byteLength ?? 0;
        if (used > 32 * 1024 * 1024 || cache.size > 12 && k2 === cache.keys().next().value) cache.delete(k2);
      }
    }
    return result;
  }
  function queue(p: number): Promise<AnhTrang> {
    const request = tail.then(() => get(p));
    tail = request.then(() => {}, () => {});
    return request;
  }
  if (!current()) return boQua;
  const result = cache.get(key(page)) ?? await queue(page).catch(() => ({ok:false, error:"Không thể khởi động bộ đọc."} as AnhTrang));
  if (!current()) return boQua;
  if (result.ok && result.tong) {
    const count = result.tong;
    // Chỉ nạp trang kề ở mức đọc thông thường, nhường cho thao tác chuyển trang trước.
    if (width === 1200) setTimeout(() => {
      if (!current()) return;
      if (page < count) void queue(page + 1);
      if (page > 1) void queue(page - 1);
    }, 450).unref();
  }
  return result;
}
