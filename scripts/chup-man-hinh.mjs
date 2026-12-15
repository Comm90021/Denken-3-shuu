/**
 * Chụp màn hình từng tab của app bằng Electron thật, để soi giao diện mà không
 * cần mở tay. Chạy qua `npm run chup` (đã build electron + renderer trước).
 *
 * An toàn cho dữ liệu thật: CHỈ ĐỌC %APPDATA%\Denken 3-shuu\data.json, chép sang
 * thư mục tạm rồi cho app chạy trên bản chép (DENKEN_USER_DATA). Không bao giờ
 * ghi vào thư mục dữ liệu thật.
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ra = path.join(repo, "dist", "chup");
const electronExe = path.join(repo, "node_modules", "electron", "dist", "electron.exe");
const GIOI_HAN_MS = 90_000;

if (!fs.existsSync(electronExe)) {
  console.error("Không thấy electron.exe: " + electronExe);
  process.exit(1);
}

// Làm sạch ảnh cũ, giữ lại thư mục.
fs.mkdirSync(ra, { recursive: true });
for (const f of fs.readdirSync(ra)) if (f.toLowerCase().endsWith(".png")) fs.rmSync(path.join(ra, f));

const tam = fs.mkdtempSync(path.join(os.tmpdir(), "denken-chup-"));
const that = path.join(process.env.APPDATA ?? "", "Denken 3-shuu", "data.json");
if (process.env.APPDATA && fs.existsSync(that)) {
  fs.copyFileSync(that, path.join(tam, "data.json"));
  console.log("Đã chép data.json (chỉ đọc) sang " + tam);
} else {
  console.log("Không có data.json thật, app sẽ chạy trên sổ trống: " + tam);
}

const con = spawn(electronExe, ["."], {
  cwd: repo,
  env: { ...process.env, DENKEN_USER_DATA: tam, DENKEN_CHUP: ra },
  stdio: "inherit",
});

let hetGio = false;
const dongHo = setTimeout(() => {
  hetGio = true;
  console.error(`Quá ${GIOI_HAN_MS / 1000} giây, tắt cả cây tiến trình.`);
  spawnSync("taskkill", ["/T", "/F", "/PID", String(con.pid)], { stdio: "ignore" });
}, GIOI_HAN_MS);

con.on("exit", (ma) => {
  clearTimeout(dongHo);
  fs.rmSync(tam, { recursive: true, force: true });
  const anh = fs.readdirSync(ra).filter((f) => f.toLowerCase().endsWith(".png")).sort();
  console.log(`Electron thoát (mã ${ma}${hetGio ? ", do quá giờ" : ""}). ${anh.length} ảnh trong ${ra}:`);
  for (const f of anh) console.log("  " + path.join(ra, f));
  process.exit(hetGio || anh.length === 0 ? 1 : 0);
});
