// Dùng bản PDFium x64 có sẵn khi build. Máy chạy app chỉ cần Windows và .NET Framework.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.platform !== "win32") process.exit(0);
const root = fileURLToPath(new URL("../", import.meta.url));
const out = path.join(root, "dist", "reader");
const base = process.env.DENKEN_PDFIUM_PACKAGES;
const src = base
  ? path.join(base, "pypdfium2_raw", "pdfium.dll")
  : path.join(root, "vendor", "pdfium", "pdfium.dll");
const licenses = base
  ? path.join(base, "pypdfium2-5.13.0.dist-info/licenses/data/windows_x64/BUILD_LICENSES")
  : path.join(root, "vendor", "pdfium", "BUILD_LICENSES");
const dll = path.join(out, "pdfium.dll");
const hash = "54f25765d8636b5a1753b0feda1b7301e517236ce5cce88475126120049cdd72";
const valid = p => fs.existsSync(p) && createHash("sha256").update(fs.readFileSync(p)).digest("hex") === hash;
const notice = path.join(out, "BUILD_LICENSES");
fs.mkdirSync(out, { recursive: true });
if (valid(src) && fs.existsSync(licenses)) {
  if (!valid(dll)) fs.copyFileSync(src, dll);
  fs.cpSync(licenses, notice, {recursive: true});
}
if (!valid(dll) || !fs.existsSync(notice)) {
  throw new Error("Cần pdfium.dll (pypdfium2 5.13.0 Windows x64) và BUILD_LICENSES trong vendor/pdfium, hoặc trỏ DENKEN_PDFIUM_PACKAGES tới thư mục site-packages. Xem docs/DOC-NHANH.md.");
}
execFileSync(path.join(process.env.SystemRoot, "Microsoft.NET/Framework64/v4.0.30319/csc.exe"),
  ["/nologo", "/optimize+", "/platform:x64", "/target:exe", "/r:System.Drawing.dll",
   "/out:" + path.join(out, "DenkenReader.exe"), path.join(root, "electron/DenkenReader.cs")],
  {windowsHide:true, stdio:"inherit"});
