/**
 * Tầng trạng thái của giao diện.
 *
 * Nguyên tắc: mọi thay đổi đi qua `update()`. Hàm này nhận dữ liệu cũ, trả về
 * dữ liệu mới, rồi tự động chấm huy hiệu và hẹn giờ ghi xuống đĩa.
 * Nhờ vậy không có đường nào sửa được dữ liệu mà quên lưu.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ghiLuotTinh } from "../lib/lam-lai";
import { danhDauTroGiup } from "../lib/tu-lam";
import * as so from "../lib/so-loi";
import { newlyEarned } from "../lib/badges";
import { itemById } from "../lib/catalog";
import { applyReview, demHieu, suaLuot, emptyProgress, todayISO } from "../lib/srs";
import { computeOverview } from "../lib/stats";
import { platform } from "../platform";
import type {
  AppData,
  Attachment,
  BuoiTienDo,
  ExamResult,
  HoatDongNgay,
  ItemProgress,
  ItemStatus,
  LinkEntry,
  Settings,
  StoreInfo,
  ThiThang,
} from "../lib/types";

/** Chờ 600ms sau thao tác cuối mới ghi, tránh ghi đĩa liên tục khi gõ ghi chú. */
const SAVE_DELAY_MS = 600;

export type SaveState = "idle" | "pending" | "saving" | "saved" | "error";

export interface Store {
  data: AppData | null;
  info: StoreInfo | null;
  loading: boolean;
  error: string | null;
  saveState: SaveState;
  /** Huy hiệu vừa mở khoá, để hiện thông báo chúc mừng. */
  justEarned: string[];
  clearJustEarned(): void;

  review(id: string, result: "correct" | "wrong", phien?: symbol, coGoiY?: boolean): void;
  suaCham(id: string, result: "correct" | "wrong", phien: symbol, coGoiY?: boolean): void;
  doiTroGiup(id: string, phien: symbol, bat: boolean): void;
  themSoLoi(input: so.NoiDungLoi): string;
  suaSoLoi(id: string, ghiChu: string): void;
  danhDauDaSua(id: string, daSua: boolean): void;
  xoaSoLoi(id: string): void;

  addNote(id: string): string;
  setNoteText(id: string, noteId: string, text: string): void;
  removeNote(id: string, noteId: string): void;
  addAttachments(id: string, noteId: string, files: Attachment[]): void;
  removeAttachment(id: string, noteId: string, attachmentId: string): void;

  addLink(id: string, url?: string): void;
  setLink(id: string, linkId: string, patch: Partial<LinkEntry>): void;
  removeLink(id: string, linkId: string): void;
  setStatus(id: string, status: ItemStatus): void;
  resetItem(id: string): void;
  snooze(id: string, days: number): void;
  /** Bật/tắt dấu sao "bài này đáng chú ý". */
  toggleStar(id: string): void;

  updateSettings(patch: Partial<Settings>): void;
  saveExamResult(result: ExamResult): void;
  removeExamResult(id: string): void;

  reload(): Promise<void>;
  replaceAll(data: AppData): void;
  flush(): Promise<void>;

  /* ---- v7: học theo sách, luyện tính, thi tháng (docs/TIEN-ICH.md) ---- */
  /**
   * Đánh dấu buổi học xong (ngày hôm nay) hoặc bỏ đánh dấu.
   * Xong lần đầu trong ngày thì hoatDong[hôm nay].buoiXong += 1.
   */
  setBuoiXong(ma: string, xong: boolean): void;
  /**
   * Bật/tắt "tự trả lời được" cho câu hỏi hiểu thứ `i` của buổi `ma`.
   * Mỗi câu chỉ cộng lần đầu bật trong ngày trên máy này.
   */
  toggleHieu(ma: string, i: number): boolean;
  setBuoiDanhGia(ma: string, danhGia: 0 | 1 | 2 | 3): void;
  setBuoiGhiChu(ma: string, text: string): void;
  /**
   * Cộng phút đồng hồ học: vào hocSach[ma].phut (nếu ma khác null) và
   * hoatDong[hôm nay].phutHoc. Bỏ qua nếu phut <= 0.
   */
  themPhutHoc(ma: string | null, phut: number): void;
  /**
   * Ghi một bài luyện tính đã nộp: luyenTinh[dangId] (lam, dung, lanCuoi,
   * chuoi, chuoiMax) và hoatDong[hôm nay].tinhLam / tinhDung.
   */
  ghiLuyenTinh(dangId: string, dung: boolean, coGoiY: boolean): void;
  /** Cộng một đếm hoạt động khác của hôm nay. */
  demHoatDong(loai: "docBai" | "quay"): void;
  /** Thêm mới hoặc sửa một kỳ thi tháng (theo id), đóng dấu updatedAt. */
  luuThiThang(k: ThiThang): void;
  /** Xoá kỳ thi tháng: đặt bia mộ daXoa = true (không xoá khỏi mảng). */
  xoaThiThang(id: string): void;
}

/**
 * Cửa duy nhất để sửa tiến độ một bài.
 *
 * Đóng dấu `updatedAt` ngay tại đây, chứ không rải ở từng hành động — chỉ cần
 * một chỗ quên là dữ liệu sau này không gộp được khi đồng bộ.
 */
function withProgress(
  data: AppData,
  id: string,
  change: (current: ItemProgress) => ItemProgress,
): AppData {
  const current = data.progress[id] ?? emptyProgress();
  const next = { ...change(current), updatedAt: new Date().toISOString() };
  return { ...data, progress: { ...data.progress, [id]: next } };
}

/* ---- v7: helper cho học theo sách / hoạt động / luyện tính ---- */

function buoiMacDinh(): BuoiTienDo {
  return { xong: null, hieu: [], danhGia: 0, ghiChu: "", phut: 0, updatedAt: "" };
}

/** Cửa duy nhất sửa một buổi học sách; đóng dấu updatedAt để đồng bộ gộp đúng. */
function withBuoi(
  data: AppData,
  ma: string,
  change: (current: BuoiTienDo) => BuoiTienDo,
): AppData {
  const current = data.hocSach?.[ma] ?? buoiMacDinh();
  const next = { ...change(current), updatedAt: new Date().toISOString() };
  return { ...data, hocSach: { ...(data.hocSach ?? {}), [ma]: next } };
}

/** Cộng vào đếm hoạt động của hôm nay (chỉ cộng, không bao giờ trừ). */
function congHoatDong(
  data: AppData,
  cong: Partial<HoatDongNgay>,
): AppData {
  const today = todayISO();
  const cur: HoatDongNgay = {
    buoiXong: 0,
    phutHoc: 0,
    tinhLam: 0,
    tinhDung: 0,
    hieu: 0,
    docBai: 0,
    quay: 0,
    ...(data.hoatDong?.[today] ?? {}),
  };
  const next = { ...cur };
  for (const k of Object.keys(cong) as (keyof HoatDongNgay)[]) {
    next[k] = cur[k] + (cong[k] ?? 0);
  }
  return { ...data, hoatDong: { ...(data.hoatDong ?? {}), [today]: next } };
}

/** Mỗi sổ có một bộ ảnh chụp riêng, chỉ tồn tại trong phiên đang mở. */
export function taoChamBai(update: (doi: (cu: AppData) => AppData) => void): Pick<Store, "review" | "suaCham" | "doiTroGiup"> {
  const banChup = new Map<string, { truoc: ItemProgress; sau: ItemProgress; phien: symbol }>();
  const review = (id: string, result: "correct" | "wrong", phien?: symbol, coGoiY = false) => {
    const anh = banChup.get(id);
    update((current) => {
      const today = todayISO();
      const item = itemById.get(id);
      const p = current.progress[id] ?? emptyProgress();
      const logCu = current.dailyLog[today];
      const ganCo = (moi: ItemProgress) => coGoiY ? danhDauTroGiup(moi, today) : moi;
      if (anh && phien === anh.phien && p.history === anh.sau.history && p.doneDate === today && (logCu || p.history.at(-1)?.lapLai)) {
        if (p.history.at(-1)?.result === result) return current;
        const { moi, ngay } = suaLuot(anh.truoc, p, result, logCu ?? { reviewed: 0, correct: 0, wrong: 0, bySubject: {} });
        const next = withProgress(current, id, () => ganCo(moi));
        banChup.set(id, { ...anh, sau: next.progress[id]! });
        return logCu ? { ...next, dailyLog: { ...current.dailyLog, [today]: ngay } } : next;
      }
      const next = withProgress(current, id, () => ganCo(applyReview(p, result, today)));
      const sau = next.progress[id]!;
      if (phien) banChup.set(id, { truoc: p, sau, phien });
      else banChup.delete(id);
      if (sau.history.at(-1)?.lapLai) return next;

      const log = current.dailyLog[today] ?? {
        reviewed: 0,
        correct: 0,
        wrong: 0,
        bySubject: {},
      };
      const subject = item?.subject;

      return {
        ...next,
        dailyLog: {
          ...next.dailyLog,
          [today]: {
            reviewed: log.reviewed + 1,
            correct: log.correct + (result === "correct" ? 1 : 0),
            wrong: log.wrong + (result === "wrong" ? 1 : 0),
            bySubject: subject
              ? { ...log.bySubject, [subject]: (log.bySubject[subject] ?? 0) + 1 }
              : log.bySubject,
          },
        },
      };
    });
  };
  return {
    review,
    suaCham: review,
    doiTroGiup(id, phien, bat) {
      const anh = banChup.get(id);
      if (!anh || anh.phien !== phien) return;
      update((current) => {
        const p = current.progress[id];
        const today = todayISO();
        const log = current.dailyLog[today];
        if (!log || p?.history !== anh.sau.history || p.doneDate !== today) return current;
        const cuoi = p.history.at(-1);
        if (cuoi?.result !== "correct" || cuoi.lapLai || !!cuoi.troGiup === bat) return current;
        const moi = bat ? danhDauTroGiup(p, today) : suaLuot(anh.truoc, p, "correct", log).moi;
        const next = withProgress(current, id, () => ({ ...moi, reviewedAt: new Date().toISOString() }));
        banChup.set(id, { ...anh, sau: next.progress[id]! });
        return next;
      });
    },
  };
}

export function useStore(): Store {
  const [data, setData] = useState<AppData | null>(null);
  const [info, setInfo] = useState<StoreInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [justEarned, setJustEarned] = useState<string[]>([]);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<AppData | null>(null);
  const loadedOnce = useRef(false);

  /* ---------------- ghi xuống đĩa ---------------- */

  const writeNow = useCallback(async () => {
    const snapshot = pending.current;
    if (!snapshot) return;
    pending.current = null;
    setSaveState("saving");
    try {
      const result = await platform.save(snapshot);
      setSaveState(result.ok ? "saved" : "error");
      if (!result.ok) setError(result.error ?? "Không ghi được dữ liệu.");
    } catch (cause) {
      setSaveState("error");
      setError((cause as Error).message);
    }
  }, []);

  const scheduleSave = useCallback(
    (next: AppData) => {
      pending.current = next;
      setSaveState("pending");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void writeNow(), SAVE_DELAY_MS);
    },
    [writeNow],
  );

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    await writeNow();
  }, [writeNow]);

  /* ---------------- cửa duy nhất để đổi dữ liệu ---------------- */

  const update = useCallback(
    (change: (current: AppData) => AppData) => {
      setData((current) => {
        if (!current) return current;
        const next = change(current);

        // Chấm huy hiệu ngay trên dữ liệu mới, huy hiệu cũ không bao giờ bị gỡ.
        const fresh = newlyEarned(computeOverview(next), next, todayISO());
        const withBadges =
          Object.keys(fresh).length > 0
            ? { ...next, badges: { ...next.badges, ...fresh } }
            : next;

        if (Object.keys(fresh).length > 0) {
          setJustEarned((seen) => [...seen, ...Object.keys(fresh)]);
        }
        scheduleSave(withBadges);
        return withBadges;
      });
    },
    [scheduleSave],
  );

  /* ---------------- nạp lần đầu ---------------- */

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [loaded, storeInfo] = await Promise.all([
        platform.load(),
        platform.info(),
      ]);
      setData(loaded);
      setInfo(storeInfo);
      setError(null);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loadedOnce.current) return; // React StrictMode gọi effect hai lần
    loadedOnce.current = true;
    void reload();
  }, [reload]);

  /**
   * Ghi nốt trước khi app biến mất.
   *
   * Ba đường vào, vì mỗi nền tảng chết một kiểu:
   *
   *   - `beforeunload` — đóng cửa sổ trên Windows.
   *   - `pagehide`     — WebView bị dọn; trên di động đây thường là tin cuối cùng
   *                      nhận được, `beforeunload` nhiều khi không nổ.
   *   - `platform.onPause` — app lui về chạy nền trên Android, lúc hệ điều hành
   *                      còn có thể giết nó bất cứ lúc nào mà không báo gì thêm.
   *
   * Thiếu đường thứ ba là bug người dùng đã gặp: chấm một bài rồi vuốt app ra
   * khỏi danh sách gần đây trong vòng 600ms, bài đó không bao giờ xuống đĩa.
   */
  useEffect(() => {
    const ghiNot = () => {
      if (pending.current) void writeNow();
    };
    window.addEventListener("beforeunload", ghiNot);
    window.addEventListener("pagehide", ghiNot);
    const thoi = platform.onPause(ghiNot);
    return () => {
      window.removeEventListener("beforeunload", ghiNot);
      window.removeEventListener("pagehide", ghiNot);
      thoi();
    };
  }, [writeNow]);

  /* ---------------- các hành động ---------------- */

  const chamBai = useMemo(() => taoChamBai(update), [update]);

  /* ---------------- ghi chú ---------------- */

  // id sinh tại chỗ và trả về ngay, để giao diện mở sẵn ô nhập của ghi chú mới.
  const nextId = useRef(0);
  const makeId = (prefix: string) => {
    nextId.current += 1;
    return `${prefix}-${Date.now().toString(36)}-${nextId.current.toString(36)}`;
  };

  const addNote = useCallback(
    (id: string) => {
      const noteId = makeId("note");
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          notes: [
            ...p.notes,
            { id: noteId, text: "", createdAt: new Date().toISOString(), attachments: [] },
          ],
        })),
      );
      return noteId;
    },
    [update],
  );

  const setNoteText = useCallback(
    (id: string, noteId: string, text: string) =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          notes: p.notes.map((note) => (note.id === noteId ? { ...note, text } : note)),
        })),
      ),
    [update],
  );

  const removeNote = useCallback(
    (id: string, noteId: string) =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          notes: p.notes.filter((note) => note.id !== noteId),
        })),
      ),
    [update],
  );

  const addAttachments = useCallback(
    (id: string, noteId: string, files: Attachment[]) =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          notes: p.notes.map((note) =>
            note.id === noteId
              ? { ...note, attachments: [...note.attachments, ...files] }
              : note,
          ),
        })),
      ),
    [update],
  );

  const removeAttachment = useCallback(
    (id: string, noteId: string, attachmentId: string) =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          notes: p.notes.map((note) =>
            note.id === noteId
              ? {
                  ...note,
                  attachments: note.attachments.filter((a) => a.id !== attachmentId),
                }
              : note,
          ),
        })),
      ),
    [update],
  );

  /* ---------------- link tham khảo ---------------- */

  const addLink = useCallback(
    (id: string, url = "") =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          links: [...p.links, { id: makeId("link"), url, label: "" }],
        })),
      ),
    [update],
  );

  const setLink = useCallback(
    (id: string, linkId: string, patch: Partial<LinkEntry>) =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          links: p.links.map((link) =>
            link.id === linkId ? { ...link, ...patch } : link,
          ),
        })),
      ),
    [update],
  );

  const removeLink = useCallback(
    (id: string, linkId: string) =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...p,
          links: p.links.filter((link) => link.id !== linkId),
        })),
      ),
    [update],
  );

  const setStatus = useCallback(
    (id: string, status: ItemStatus) =>
      update((current) => withProgress(current, id, (p) => ({ ...p, status }))),
    [update],
  );

  const resetItem = useCallback(
    (id: string) =>
      update((current) =>
        withProgress(current, id, (p) => ({
          ...emptyProgress(),
          // Giữ lại công sức đã bỏ ra: ghi chú và link tham khảo không xoá.
          notes: p.notes,
          links: p.links,
        })),
      ),
    [update],
  );

  const toggleStar = useCallback(
    (id: string) =>
      update((current) =>
        withProgress(current, id, (p) => ({ ...p, starred: !p.starred })),
      ),
    [update],
  );

  const snooze = useCallback(
    (id: string, days: number) =>
      update((current) => {
        const today = todayISO();
        return withProgress(current, id, (p) => {
          const base = p.nextReview && p.nextReview > today ? p.nextReview : today;
          const date = new Date(base);
          date.setDate(date.getDate() + days);
          return { ...p, nextReview: date.toISOString().slice(0, 10) };
        });
      }),
    [update],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) =>
      update((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
    [update],
  );

  const saveExamResult = useCallback(
    (result: ExamResult) =>
      // Giữ 100 lần gần nhất là đủ vẽ tiến bộ mà không phình file.
      update((current) => ({
        ...current,
        examResults: [...current.examResults, result].slice(-100),
      })),
    [update],
  );

  const removeExamResult = useCallback(
    (id: string) =>
      update((current) => ({
        ...current,
        examResults: current.examResults.filter((entry) => entry.id !== id),
      })),
    [update],
  );

  const replaceAll = useCallback(
    (incoming: AppData) => {
      setData(incoming);
      scheduleSave(incoming);
    },
    [scheduleSave],
  );

  const clearJustEarned = useCallback(() => setJustEarned([]), []);

  /* ---------------- v7: học theo sách, luyện tính, thi tháng ---------------- */

  const setBuoiXong = useCallback(
    (ma: string, xong: boolean) =>
      update((current) => {
        const cu = current.hocSach?.[ma];
        // Đã xong mà bấm "xong" nữa thì thôi: không đếm hai lần.
        if (xong && cu?.xong) return current;
        const moi = withBuoi(current, ma, (b) => ({ ...b, xong: xong ? todayISO() : null }));
        return xong ? congHoatDong(moi, { buoiXong: 1 }) : moi;
      }),
    [update],
  );

  // Sổ phụ cục bộ như đồng hồ, không thêm trường vào dữ liệu đồng bộ.
  const daDem = useRef<{ ngay: string; ds: readonly string[] }>({ ngay: "", ds: [] });
  const toggleHieu = useCallback(
    (ma: string, i: number) => {
      const ngay = todayISO();
      const khoa = "hocSach.demHieu";
      if (daDem.current.ngay !== ngay) {
        daDem.current = { ngay, ds: [] };
        try {
          const cu = JSON.parse(localStorage.getItem(khoa) ?? "null");
          if (cu?.ngay === ngay && Array.isArray(cu.ds)) daDem.current.ds = cu.ds;
        } catch { /* WebView có thể chặn lưu cục bộ */ }
      }
      const cuDem = daDem.current.ds;
      const ds = data?.hocSach?.[ma]?.hieu.includes(i) ? cuDem : demHieu(cuDem, ma, i);
      if (ds !== cuDem) {
        daDem.current.ds = ds;
        try { localStorage.setItem(khoa, JSON.stringify(daDem.current)); } catch { /* giữ trong phiên */ }
      }
      update((current) => {
        const cu = current.hocSach?.[ma]?.hieu ?? [];
        const dangBat = cu.includes(i);
        const moi = withBuoi(current, ma, (b) => ({
          ...b,
          hieu: dangBat
            ? b.hieu.filter((x) => x !== i)
            : [...b.hieu, i].sort((a, c) => a - c),
        }));
        // Tắt thì không trừ: hoạt động chỉ cộng.
        return dangBat || ds === cuDem ? moi : congHoatDong(moi, { hieu: 1 });
      });
      return ds !== cuDem;
    },
    [data, update],
  );

  const setBuoiDanhGia = useCallback(
    (ma: string, danhGia: 0 | 1 | 2 | 3) =>
      update((current) => withBuoi(current, ma, (b) => ({ ...b, danhGia }))),
    [update],
  );

  const setBuoiGhiChu = useCallback(
    (ma: string, text: string) =>
      update((current) => withBuoi(current, ma, (b) => ({ ...b, ghiChu: text }))),
    [update],
  );

  const themPhutHoc = useCallback(
    (ma: string | null, phut: number) => {
      if (!(phut > 0)) return;
      update((current) => {
        const moi = ma ? withBuoi(current, ma, (b) => ({ ...b, phut: b.phut + phut })) : current;
        return congHoatDong(moi, { phutHoc: phut });
      });
    },
    [update],
  );

  const ghiLuyenTinh = useCallback(
    (dangId: string, dung: boolean, coGoiY: boolean) =>
      update((current) => {
        const luot = ghiLuotTinh(current.luyenTinh[dangId], dung, coGoiY, todayISO());
        const moi = { ...current, luyenTinh: { ...current.luyenTinh, [dangId]: luot } };
        return congHoatDong(moi, { tinhLam: 1, tinhDung: dung ? 1 : 0 });
      }),
    [update],
  );

  const demHoatDong = useCallback(
    (loai: "docBai" | "quay") => update((current) => congHoatDong(current, { [loai]: 1 })),
    [update],
  );

  const luuThiThang = useCallback(
    (k: ThiThang) =>
      update((current) => {
        const ds = current.thiThang ?? [];
        const moi = { ...k, updatedAt: new Date().toISOString() };
        const co = ds.some((x) => x.id === k.id);
        return {
          ...current,
          thiThang: co ? ds.map((x) => (x.id === k.id ? moi : x)) : [...ds, moi],
        };
      }),
    [update],
  );

  const xoaThiThang = useCallback(
    (id: string) =>
      update((current) => ({
        ...current,
        thiThang: (current.thiThang ?? []).map((x) =>
          x.id === id ? { ...x, daXoa: true, updatedAt: new Date().toISOString() } : x,
        ),
      })),
    [update],
  );

  return {
    data,
    info,
    loading,
    error,
    saveState,
    justEarned,
    clearJustEarned,
    ...chamBai,
    themSoLoi(input) {
      // Sinh mã một lần ngoài hàm cập nhật để nút hoàn tác luôn trỏ đúng mục.
      const muc = so.themSoLoi(data!, input, new Date().toISOString()).soLoi.at(-1)!;
      update((cu) => ({ ...cu, updatedAt: muc.updatedAt, soLoi: [...(cu.soLoi ?? []), muc] }));
      return muc.id;
    },
    suaSoLoi: (id, ghiChu) => update((cu) => so.suaSoLoi(cu, id, { ghiChu }, new Date().toISOString())),
    danhDauDaSua: (id, daSua) => update((cu) => so.danhDauDaSua(cu, id, daSua ? todayISO() : null, new Date().toISOString())),
    xoaSoLoi: (id) => update((cu) => so.xoaSoLoi(cu, id, new Date().toISOString())),
    addNote,
    setNoteText,
    removeNote,
    addAttachments,
    removeAttachment,
    addLink,
    setLink,
    removeLink,
    setStatus,
    resetItem,
    snooze,
    toggleStar,
    updateSettings,
    saveExamResult,
    removeExamResult,
    setBuoiXong,
    toggleHieu,
    setBuoiDanhGia,
    setBuoiGhiChu,
    themPhutHoc,
    ghiLuyenTinh,
    demHoatDong,
    luuThiThang,
    xoaThiThang,
    reload,
    replaceAll,
    flush,
  };
}
