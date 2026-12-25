/**
 * Tiến trình chính của Electron: mở cửa sổ và làm người gác cổng.
 *
 * Giao diện chạy trong môi trường cách ly, không đụng được vào ổ đĩa.
 * Mọi thao tác đọc/ghi file và mở link đều phải đi qua các kênh IPC dưới đây,
 * nên phạm vi những gì giao diện có thể làm là đúng bằng danh sách này.
 */

import { app, BrowserWindow, dialog, ipcMain, Menu, shell } from "electron";
import path from "node:path";
import { promises as fs } from "node:fs";
import { pathToFileURL } from "node:url";
import { registerNotebook } from "./so-tay";
import { registerDeCu } from "./de-cu";
import { docTrang, dungDocNhanh } from "./doc-nhanh";
import { sach } from "../src/data/hoc/hoc.json";

import * as attachments from "./attachments";
import { writeWorkbook } from "./export-xlsx";
import { importWorkbook } from "./import-xlsx";
import { exportZip, mirrorTo } from "./mirror";
import type { ImportReport } from "./import-xlsx";
import { countBackups, load, normalise, paths, referencedFiles, save } from "./store";
import type { Attachment, AppData, OpResult, StoreInfo } from "../src/lib/types";
import { sideName, tenDeThiAnToan } from "../src/platform/types";

const isDev = process.env.NODE_ENV === "development";
const DEV_URL = "http://localhost:5173";

/**
 * Khoá cứng thư mục dữ liệu. KHÔNG BAO GIỜ đổi chuỗi này.
 *
 * Mặc định Electron đặt tên thư mục dữ liệu theo productName của bản đóng gói.
 * Nếu sau này ai đó đổi productName trong electron-builder.yml, Electron sẽ trỏ
 * sang thư mục khác và người dùng mở app lên thấy trống trơn — đúng cái tai nạn
 * mà cả thiết kế này sinh ra để tránh.
 *
 * `setName` thôi thì chưa chắc, vì nó chỉ có tác dụng nếu chạy trước lần đầu
 * đọc userData. Nên gọi thẳng `setPath` để đường dẫn là tuyệt đối tất định:
 *
 *   Windows  %APPDATA%\Denken 3-shuu\data.json
 *   macOS    ~/Library/Application Support/Denken 3-shuu/data.json
 *   Linux    ~/.config/Denken 3-shuu/data.json
 */
const DATA_DIR_NAME = "Denken 3-shuu";
app.setName(DATA_DIR_NAME);
// DENKEN_USER_DATA chỉ để kiểm thử/chụp màn hình bằng dữ liệu tạm; bản cài không
// đặt biến này nên vẫn dùng đúng thư mục cố định ở trên. Phải đặt trước app ready.
app.setPath(
  "userData",
  process.env.DENKEN_USER_DATA
    ? path.resolve(process.env.DENKEN_USER_DATA)
    : path.join(app.getPath("appData"), DATA_DIR_NAME),
);

/** Thư mục ra ảnh chụp từng tab (chỉ khi chạy bằng scripts/chup-man-hinh.mjs). */
const THU_MUC_CHUP = process.env.DENKEN_CHUP || "";

let mainWindow: BrowserWindow | null = null;

/* ------------------------------------------------------------------ */
/* Cửa sổ                                                              */
/* ------------------------------------------------------------------ */

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: THU_MUC_CHUP ? 1400 : 1320,
    height: 900,
    minWidth: 1000,
    minHeight: 680,
    show: false,
    backgroundColor: "#0e1420",
    title: "電験三種 — Sổ ôn thi",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      // Đồng hồ làm bài phải chạy đúng giờ cả khi cửa sổ bị che hay thu nhỏ —
      // mà đúng quy trình thì bạn mở đề trên trình duyệt rồi rời khỏi app.
      backgroundThrottling: false,
    },
  });

  mainWindow.once("ready-to-show", () => mainWindow?.show());

  // Link ngoài luôn mở bằng trình duyệt mặc định, không mở cửa sổ Electron mới.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void openExternal(url);
    return { action: "deny" };
  });

  // Chặn mọi điều hướng ra khỏi giao diện của app.
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (isDev && url.startsWith(DEV_URL)) return;
    event.preventDefault();
    void openExternal(url);
  });

  if (isDev) {
    void mainWindow.loadURL(DEV_URL);
  } else {
    const win = mainWindow;
    const loadUi = async (): Promise<void> => {
      try { await win.loadFile(path.join(__dirname, "../renderer/index.html")); }
      catch (error) {
        if (win.isDestroyed()) return;
        const result = await dialog.showMessageBox({
          type:"error", title:"Denken 3-shuu", message:"Không mở được giao diện. Kiểm tra thư mục cài đặt.",
          detail:String(error), buttons:["Thử lại","Đóng"], defaultId:0, cancelId:1,
        });
        if (win.isDestroyed()) return;
        if (result.response===0) void loadUi();
        else win.close();
      }
    };
    void loadUi();
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  if (THU_MUC_CHUP) {
    mainWindow.webContents.once("did-finish-load", () => {
      setTimeout(() => void chupTatCaTab(THU_MUC_CHUP), 2000);
    });
  }
}

/* ------------------------------------------------------------------ */
/* Chụp màn hình từng tab (kiểm thử giao diện)                         */
/* ------------------------------------------------------------------ */

const cho = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function chupTatCaTab(thuMuc: string): Promise<void> {
  try {
    const win = mainWindow;
    if (!win) return;
    await fs.mkdir(thuMuc, { recursive: true });

    const nhan = (await win.webContents.executeJavaScript(
      `Array.from(document.querySelectorAll(".nav-tabs .nav-item")).map((b) => (b.textContent || "").trim())`,
    )) as string[];

    for (let i = 0; i < nhan.length; i += 1) {
      await win.webContents.executeJavaScript(
        `document.querySelectorAll(".nav-tabs .nav-item")[${i}]?.click()`,
      );
      await cho(1200);
      const anh = await win.webContents.capturePage();
      const ten = (nhan[i] ?? "").replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "") || "tab";
      const so = String(i + 1).padStart(2, "0");
      await fs.writeFile(path.join(thuMuc, `${so}-${ten}.png`), anh.toPNG());
    }

    // Vài cảnh phải bấm mới thấy: ngăn chi tiết buổi học, trình đọc bài giảng.
    const canh: [string, string][] = [
      ["09-ngan-buoi-K01", `window.dispatchEvent(new CustomEvent("denken:di-toi", { detail: { tab: "hocSach", buoi: "K01" } }))`],
      ["10-bai-giang", `window.dispatchEvent(new CustomEvent("denken:bai-giang", { detail: "KIKAI-4-TH" }))`],
    ];
    for (const [ten, js] of canh) {
      await win.webContents.executeJavaScript(js);
      await cho(2500);
      const anh = await win.webContents.capturePage();
      await fs.writeFile(path.join(thuMuc, `${ten}.png`), anh.toPNG());
    }
  } catch (error) {
    console.error("Chụp màn hình lỗi:", error);
  } finally {
    app.quit();
  }
}

/* ------------------------------------------------------------------ */
/* Cửa sổ đọc sách PDF                                                 */
/* ------------------------------------------------------------------ */

/** Mỗi file sách một cửa sổ, khoá bằng đường dẫn tuyệt đối. */
const cuaSoSach = new Map<string, BrowserWindow>();

/** Tên file trơn đuôi .pdf: không dấu phân cách đường dẫn, không "..", không ký tự điều khiển. */
function tenSachHopLe(file: unknown): file is string {
  return (
    typeof file === "string" &&
    file.length > 4 &&
    file.length < 200 &&
    /\.pdf$/i.test(file) &&
    !/[\\/\u0000-\u001f]/.test(file) &&
    !file.includes("..")
  );
}

function thuMucSachHopLe(thuMuc: unknown): thuMuc is string {
  return typeof thuMuc === "string" && thuMuc.length > 0 && path.isAbsolute(thuMuc);
}

async function moSachPdf(thuMuc: unknown, file: unknown, trang: unknown): Promise<OpResult> {
  if (!thuMucSachHopLe(thuMuc)) return { ok: false, error: "Thư mục sách không hợp lệ." };
  if (!tenSachHopLe(file)) return { ok: false, error: "Tên file sách không hợp lệ." };
  if (typeof trang !== "number" || !Number.isInteger(trang) || trang < 1 || trang > 10000) {
    return { ok: false, error: "Số trang không hợp lệ." };
  }

  const duongDan = path.join(path.resolve(thuMuc), file);
  try {
    await fs.access(duongDan);
  } catch {
    return {
      ok: false,
      error: `Không thấy ${file} trong ${thuMuc}. Chỉnh thư mục sách trong Cài đặt.`,
    };
  }

  const url = `${pathToFileURL(duongDan).href}#page=${trang}`;
  const tieuDe = `${file.replace(/\.pdf$/i, "")} — tr. ${trang}`;

  const co = cuaSoSach.get(duongDan);
  if (co && !co.isDestroyed()) {
    co.setTitle(tieuDe);
    // Chỉ đổi #page có thể đổi URL mà không đổi trang trong trình đọc Chromium.
    try {
      await co.loadURL("about:blank");
      await co.loadURL(url);
    } catch {
      return { ok: false, error: "Không tải được bản PDF đầy đủ." };
    }
    if (co.isMinimized()) co.restore();
    co.focus();
    return { ok: true, path: duongDan };
  }

  const win = new BrowserWindow({
    width: 1000,
    height: 900,
    title: tieuDe,
    autoHideMenuBar: true,
    backgroundColor: "#202124",
    webPreferences: {
      // plugins: true là thứ bật trình đọc PDF có sẵn của Chromium.
      plugins: true,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  cuaSoSach.set(duongDan, win);
  win.on("closed", () => cuaSoSach.delete(duongDan));

  // Cửa sổ này chỉ được ở lại đúng file sách: không mở cửa sổ con, không đi đâu khác.
  const goc = pathToFileURL(duongDan).href;
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (event, dich) => {
    if (dich.split("#")[0] !== goc) event.preventDefault();
  });
  // Tiêu đề do trình đọc PDF đặt ghi đè tiêu đề của mình; giữ tiêu đề của app.
  win.on("page-title-updated", (event) => event.preventDefault());

  try {
    await win.loadURL(url);
  } catch {
    if (!win.isDestroyed()) win.close();
    return { ok: false, error: "Không tải được bản PDF đầy đủ." };
  }
  return { ok: true, path: duongDan };
}

/* ------------------------------------------------------------------ */
/* Mở link ra ngoài                                                    */
/* ------------------------------------------------------------------ */

/** Chỉ cho phép http/https — chặn file:, javascript: và các giao thức khác. */
async function openExternal(rawUrl: string): Promise<OpResult> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, error: "Link không hợp lệ." };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: `Không mở được link dạng ${parsed.protocol}` };
  }
  await shell.openExternal(parsed.toString());
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Tên file gợi ý khi xuất dữ liệu                                     */
/* ------------------------------------------------------------------ */

function stamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
}

/* ------------------------------------------------------------------ */
/* Kênh IPC                                                            */
/* ------------------------------------------------------------------ */

function registerHandlers(): void {
  let thuMucDaChon = sach.thuMuc;
  registerNotebook(e=>e.sender===mainWindow?.webContents && e.senderFrame===e.sender.mainFrame,()=>thuMucDaChon);
  ipcMain.handle("store:load", async (): Promise<AppData> => {
    const data = await load();
    thuMucDaChon = data.settings.thuMucSach?.trim() || sach.thuMuc;
    return data;
  });

  ipcMain.handle("store:save", async (_event, data: AppData): Promise<OpResult> => {
    try {
      // Không tin thẳng dữ liệu từ giao diện: vá lại cho đúng khuôn rồi mới ghi.
      const clean = normalise(data);
      await save(clean);
      thuMucDaChon = clean.settings.thuMucSach?.trim() || sach.thuMuc;

      // Nhân bản chạy sau lưng và không được phép làm hỏng thao tác ghi chính:
      // thư mục Drive có thể đang bận, ổ ngoài có thể đã rút ra.
      const target = clean.settings.mirrorDir;
      if (target) void mirrorTo(target).catch(() => undefined);

      return { ok: true };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  });

  ipcMain.handle("mirror:pick", async (): Promise<OpResult & { dir?: string }> => {
    const picked = await dialog.showOpenDialog(mainWindow!, {
      title: "Chọn thư mục để nhân bản dữ liệu (nên chọn trong Google Drive)",
      properties: ["openDirectory", "createDirectory"],
    });
    if (picked.canceled || !picked.filePaths[0]) return { ok: false, cancelled: true };
    return { ok: true, dir: picked.filePaths[0] };
  });

  ipcMain.handle("mirror:now", async (): Promise<OpResult & { files?: number }> => {
    const target = (await load()).settings.mirrorDir;
    if (!target) return { ok: false, error: "Chưa chọn thư mục nhân bản." };
    try {
      const report = await mirrorTo(target);
      return { ok: true, path: target, files: report.filesCopied };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  });

  ipcMain.handle("store:export-zip", async (): Promise<OpResult & { bytes?: number }> => {
    const target = await dialog.showSaveDialog(mainWindow!, {
      title: "Xuất toàn bộ dữ liệu kèm file đính kèm",
      defaultPath: `denken-toan-bo-${stamp()}.zip`,
      filters: [{ name: "ZIP", extensions: ["zip"] }],
    });
    if (target.canceled || !target.filePath) return { ok: false, cancelled: true };
    try {
      const { bytes } = await exportZip(target.filePath);
      return { ok: true, path: target.filePath, bytes };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  });

  ipcMain.handle("store:info", async (): Promise<StoreInfo> => ({
    dataFile: paths.file,
    dataDir: paths.dir,
    backupDir: paths.backupDir,
    appVersion: app.getVersion(),
    backupCount: await countBackups(),
  }));

  ipcMain.handle("store:export-json", async (): Promise<OpResult> => {
    const target = await dialog.showSaveDialog(mainWindow!, {
      title: "Xuất dữ liệu ra file JSON",
      defaultPath: `denken-backup-${stamp()}.json`,
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (target.canceled || !target.filePath) return { ok: false, cancelled: true };

    try {
      const data = await load();
      await fs.writeFile(target.filePath, JSON.stringify(data, null, 2), "utf8");
      return { ok: true, path: target.filePath };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  });

  ipcMain.handle("store:export-xlsx", async (): Promise<OpResult> => {
    const target = await dialog.showSaveDialog(mainWindow!, {
      title: "Xuất dữ liệu ra file Excel",
      defaultPath: `Bai tap dien hang 3 - ${stamp()}.xlsx`,
      filters: [{ name: "Excel", extensions: ["xlsx"] }],
    });
    if (target.canceled || !target.filePath) return { ok: false, cancelled: true };

    try {
      await writeWorkbook(target.filePath, await load());
      return { ok: true, path: target.filePath };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  });

  /**
   * Kho phụ cạnh data.json: cấu hình đồng bộ (có token GitHub) và bản chụp của
   * lần đồng bộ trước. Cố ý không nhét vào data.json — data.json còn được xuất
   * ra rồi gửi đi nơi khác, token đi kèm là cho không quyền ghi vào repo.
   *
   * `sideName()` chỉ cho qua đúng dạng `[a-z0-9-]+.json`, nên tên file không
   * bao giờ leo ra khỏi thư mục dữ liệu.
   */
  ipcMain.handle(
    "store:side-read",
    async (_event, name: unknown): Promise<string | null> => {
      const safe = typeof name === "string" ? sideName(name) : null;
      if (!safe) return null;
      try {
        return await fs.readFile(path.join(paths.dir, safe), "utf8");
      } catch {
        return null; // chưa có file — lần đầu chạy
      }
    },
  );

  ipcMain.handle(
    "store:side-write",
    async (_event, name: unknown, text: unknown): Promise<OpResult> => {
      const safe = typeof name === "string" ? sideName(name) : null;
      if (!safe || typeof text !== "string") {
        return { ok: false, error: "Tên file hoặc nội dung không hợp lệ." };
      }
      const target = path.join(paths.dir, safe);
      try {
        await fs.mkdir(paths.dir, { recursive: true });
        // Ghi nguyên tử như data.json: mất điện giữa chừng không để lại file cụt.
        const tmp = `${target}.tmp`;
        await fs.writeFile(tmp, text, { encoding: "utf8", mode: 0o600 });
        await fs.rename(tmp, target);
        return { ok: true, path: target };
      } catch (error) {
        return { ok: false, error: (error as Error).message };
      }
    },
  );

  /**
   * Chỉ đọc nguyên văn file người dùng chọn, không tự quyết làm gì với nó.
   * Việc gộp nằm ở giao diện, dùng chung một bộ luật với bản Android.
   */
  ipcMain.handle(
    "store:pick-json-text",
    async (): Promise<OpResult & { text?: string }> => {
      const picked = await dialog.showOpenDialog(mainWindow!, {
        title: "Chọn file sao lưu của máy kia",
        filters: [{ name: "JSON", extensions: ["json"] }],
        properties: ["openFile"],
      });
      if (picked.canceled || !picked.filePaths[0]) return { ok: false, cancelled: true };
      try {
        return {
          ok: true,
          path: picked.filePaths[0],
          text: await fs.readFile(picked.filePaths[0], "utf8"),
        };
      } catch (error) {
        return { ok: false, error: (error as Error).message };
      }
    },
  );

  ipcMain.handle(
    "store:import-json",
    async (): Promise<OpResult & { data?: AppData }> => {
      const picked = await dialog.showOpenDialog(mainWindow!, {
        title: "Chọn file sao lưu để khôi phục",
        filters: [{ name: "JSON", extensions: ["json"] }],
        properties: ["openFile"],
      });
      if (picked.canceled || !picked.filePaths[0]) return { ok: false, cancelled: true };

      let incoming: AppData;
      try {
        incoming = normalise(JSON.parse(await fs.readFile(picked.filePaths[0], "utf8")));
      } catch (error) {
        return { ok: false, error: `File không đọc được: ${(error as Error).message}` };
      }

      const entries = Object.keys(incoming.progress).length;
      const confirm = await dialog.showMessageBox(mainWindow!, {
        type: "warning",
        buttons: ["Huỷ", "Ghi đè dữ liệu hiện tại"],
        defaultId: 0,
        cancelId: 0,
        title: "Xác nhận khôi phục",
        message: `Khôi phục ${entries} bài từ file sao lưu?`,
        detail:
          "Toàn bộ tiến độ hiện tại sẽ bị thay thế. " +
          "Bản hiện tại vẫn còn trong thư mục backups nếu bạn cần lấy lại.",
      });
      if (confirm.response !== 1) return { ok: false, cancelled: true };

      try {
        await save(incoming);
        return { ok: true, path: picked.filePaths[0], data: incoming };
      } catch (error) {
        return { ok: false, error: (error as Error).message };
      }
    },
  );

  ipcMain.handle(
    "store:import-xlsx",
    async (): Promise<OpResult & { data?: AppData; report?: ImportReport }> => {
      const picked = await dialog.showOpenDialog(mainWindow!, {
        title: "Chọn file Excel bài tập điện hạng 3",
        filters: [{ name: "Excel", extensions: ["xlsx", "xlsm"] }],
        properties: ["openFile"],
      });
      if (picked.canceled || !picked.filePaths[0]) return { ok: false, cancelled: true };

      let outcome: Awaited<ReturnType<typeof importWorkbook>>;
      try {
        outcome = await importWorkbook(picked.filePaths[0], await load());
      } catch (error) {
        return { ok: false, error: `Không đọc được file: ${(error as Error).message}` };
      }

      const { report } = outcome;
      const confirm = await dialog.showMessageBox(mainWindow!, {
        type: "question",
        buttons: ["Huỷ", "Nhập dữ liệu"],
        defaultId: 1,
        cancelId: 0,
        title: "Xác nhận nhập từ Excel",
        message: `Khớp được ${report.matched} bài trong file Excel.`,
        detail:
          `Sẽ nhập: ${report.notes} ghi chú, ${report.refLinks} link tham khảo, ` +
          `${report.scheduled} bài đang trong chu kỳ ôn.\n\n` +
          (report.unmatched > 0
            ? `${report.unmatched} dòng không khớp bài nào trong danh mục và sẽ bị bỏ qua.\n\n`
            : "") +
          "Tiến độ hiện có của các bài trùng sẽ bị ghi đè bằng dữ liệu trong Excel.",
      });
      if (confirm.response !== 1) return { ok: false, cancelled: true };

      try {
        await save(outcome.data);
        return { ok: true, path: picked.filePaths[0], data: outcome.data, report };
      } catch (error) {
        return { ok: false, error: (error as Error).message };
      }
    },
  );

  ipcMain.handle("store:reveal", async (): Promise<OpResult> => {
    await shell.openPath(paths.dir);
    return { ok: true, path: paths.dir };
  });

  /* ------------------------ Đề thi PDF ------------------------ */

  /**
   * Hai chỗ chứa đề, cố ý khác nhau về vai:
   *
   *   Kèm bản cài  <resources>/de-thi/   — bộ đề đi theo app, cập nhật thì thay.
   *   Của người dùng <userData>/de-thi/  — đề tự bỏ vào, không ai ghi đè.
   *
   * Trùng tên thì lấy bản của người dùng: họ bỏ tay vào là có ý thay.
   */
  const thuMucDeThi = (): string[] => [
    paths.examDir,
    // Đề đi kèm bản build nằm trong `dist/renderer/de-thi` — cùng chỗ mà bản
    // Android lấy, nên một bộ nguồn duy nhất cho cả hai nền tảng.
    //
    // Lúc đóng gói, chỗ đó nằm trong `app.asar`. File trong asar KHÔNG có đường
    // dẫn thật trên đĩa, mà `shell.openPath` thì cần đường dẫn thật để trao cho
    // trình đọc PDF. Nên `electron-builder.yml` bung riêng thư mục này ra
    // (`asarUnpack`), và `app.asar.unpacked` là chỗ nó nằm sau khi bung.
    //
    // Cách khác là `extraResources`, nhưng như thế mỗi PDF vào bản cài hai lần
    // — một bản trong asar cho Vite, một bản ngoài cho Electron.
    // Neo vào `__dirname` — chỗ của chính file main.js này — chứ không vào
    // `app.getAppPath()`. getAppPath() trả về giá trị khác nhau tuỳ cách khởi
    // động app, nên bộ kiểm thử (nạp main.js bằng đường dẫn tuyệt đối) không
    // bao giờ chạm tới được thư mục thật, và lỗi ở đây sẽ lọt qua kiểm thử.
    //
    //   dist/electron/main.js  ->  dist/renderer/de-thi
    path.join(__dirname, "..", "renderer", "de-thi").replace(
      `app.asar${path.sep}`,
      `app.asar.unpacked${path.sep}`,
    ),
  ];

  registerDeCu((e) => e.sender === mainWindow?.webContents && e.senderFrame === e.sender.mainFrame, thuMucDeThi);

  ipcMain.handle("dethi:list", async (): Promise<string[]> => {
    const co = new Set<string>();
    for (const dir of thuMucDeThi()) {
      try {
        for (const ten of await fs.readdir(dir)) {
          if (tenDeThiAnToan(ten)) co.add(ten);
        }
      } catch {
        // Chưa có thư mục đó — bình thường, chưa ai bỏ đề nào vào.
      }
    }
    return [...co].sort();
  });

  ipcMain.handle("dethi:open", async (_event, name: string): Promise<OpResult> => {
    const safe = tenDeThiAnToan(name);
    if (!safe) return { ok: false, error: "Tên file đề không hợp lệ." };

    for (const dir of thuMucDeThi()) {
      const target = path.join(dir, safe);
      try {
        await fs.access(target);
      } catch {
        continue;
      }
      // Trả về chuỗi rỗng là mở được; có chữ là thông báo lỗi của hệ điều hành.
      const loi = await shell.openPath(target);
      return loi ? { ok: false, error: loi } : { ok: true, path: target };
    }
    return { ok: false, error: "Máy này chưa có file đề đó." };
  });

  /* ------------------------ Sách PDF ------------------------ */

  ipcMain.handle("sach:trang", (e, dir, file, page, width) => {
    if (e.sender !== mainWindow?.webContents || e.senderFrame !== e.sender.mainFrame ||
        !thuMucSachHopLe(dir) || typeof file !== "string" ||
        (dir !== sach.thuMuc && dir !== thuMucDaChon)) {
      return { ok: false, error: "Hãy kiểm tra thư mục sách trong Cài đặt." };
    }
    return docTrang(dir, file, page, width);
  });

  ipcMain.handle(
    "sach:mo",
    async (_event, thuMuc: unknown, file: unknown, trang: unknown): Promise<OpResult> =>
      moSachPdf(thuMuc, file, trang),
  );

  ipcMain.handle(
    "sach:kiem",
    async (_event, thuMuc: unknown, files: unknown): Promise<Record<string, boolean>> => {
      const out: Record<string, boolean> = {};
      if (!thuMucSachHopLe(thuMuc) || !Array.isArray(files)) return out;
      for (const file of files.slice(0, 100)) {
        if (!tenSachHopLe(file)) continue;
        try {
          await fs.access(path.join(path.resolve(thuMuc), file));
          out[file] = true;
        } catch {
          out[file] = false;
        }
      }
      return out;
    },
  );

  ipcMain.handle("sach:chon-thu-muc", async (): Promise<OpResult & { dir?: string }> => {
    const picked = await dialog.showOpenDialog(mainWindow!, {
      title: "Chọn thư mục chứa các file sách PDF",
      properties: ["openDirectory"],
    });
    if (picked.canceled || !picked.filePaths[0]) return { ok: false, cancelled: true };
    thuMucDaChon = picked.filePaths[0];
    return { ok: true, dir: picked.filePaths[0] };
  });

  ipcMain.handle("shell:open-external", async (_event, url: string) => openExternal(url));

  /* ------------------------ File đính kèm ------------------------ */

  ipcMain.handle(
    "attach:pick",
    async (): Promise<OpResult & { attachments?: Attachment[] }> => {
      const picked = await dialog.showOpenDialog(mainWindow!, {
        title: "Chọn file đính kèm vào ghi chú",
        properties: ["openFile", "multiSelections"],
        filters: [
          {
            name: "Ảnh và tài liệu",
            extensions: ["png", "jpg", "jpeg", "gif", "webp", "bmp", "pdf", "docx", "doc"],
          },
          { name: "Tất cả", extensions: ["*"] },
        ],
      });
      if (picked.canceled || picked.filePaths.length === 0) {
        return { ok: false, cancelled: true };
      }

      const saved: Attachment[] = [];
      const failed: string[] = [];
      for (const source of picked.filePaths) {
        try {
          saved.push(await attachments.copyIn(source));
        } catch (error) {
          failed.push((error as Error).message);
        }
      }
      // Chép được file nào tính file nấy; chỉ báo lỗi khi không được file nào.
      if (saved.length === 0) return { ok: false, error: failed.join("\n") };
      return { ok: true, attachments: saved, error: failed.join("\n") || undefined };
    },
  );

  ipcMain.handle(
    "attach:save",
    async (
      _event,
      name: string,
      bytes: ArrayBuffer,
    ): Promise<OpResult & { attachment?: Attachment }> => {
      try {
        const saved = await attachments.writeBytes(name, new Uint8Array(bytes));
        return { ok: true, attachment: saved };
      } catch (error) {
        return { ok: false, error: (error as Error).message };
      }
    },
  );

  ipcMain.handle(
    "attach:data-url",
    async (_event, file: string): Promise<OpResult & { dataUrl?: string }> => {
      try {
        return { ok: true, dataUrl: await attachments.dataUrl(file) };
      } catch (error) {
        return { ok: false, error: (error as Error).message };
      }
    },
  );

  ipcMain.handle("attach:open", async (_event, file: string): Promise<OpResult> => {
    try {
      await attachments.openWithSystem(file);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  });

  ipcMain.handle("attach:delete", async (_event, file: string): Promise<OpResult> => {
    try {
      await attachments.remove(file);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  });
}

/* ------------------------------------------------------------------ */
/* Vòng đời                                                            */
/* ------------------------------------------------------------------ */

// Một bản chạy duy nhất: hai cửa sổ cùng ghi vào data.json sẽ đè lên nhau.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    registerHandlers();
    createWindow();

    // Xoá ghi chú chỉ bỏ phần mô tả trong data.json, file vẫn nằm lại trên đĩa.
    // Dọn một lượt lúc khởi động để thư mục đính kèm không phình mãi.
    void load()
      .then((data) => attachments.pruneOrphans(referencedFiles(data)))
      .catch(() => 0);

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
  app.on("will-quit", dungDocNhanh);
}
