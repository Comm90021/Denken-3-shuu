import { DeskHost } from "./components/sotay/Host";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType } from "react";
import {
  BookMarked,
  BookOpen,
  Calculator,
  CalendarClock,
  Flame,
  GraduationCap,
  House,
  Scale,
  Search,
  Settings as SettingsIcon,
  SquarePen,
  Target,
} from "lucide-react";

import mark from "./assets/mark.svg";
import About from "./components/About";
import BadgeCelebration from "./components/BadgeCelebration";
import { computeOverview } from "./lib/stats";
import { useStore } from "./state/useStore";
import { useSync } from "./state/useSync";
import { useSwipeTabs } from "./state/useSwipeTabs";
import { KeepAlive } from "./components/KeepAlive";
import { platform } from "./platform";
import Dashboard from "./views/Dashboard";
import Review from "./views/Review";
import Browse from "./views/Browse";
import Exam from "./views/Exam";
import Rules from "./views/Rules";
import Settings from "./views/Settings";
import HocSach from "./views/HocSach";
import TimNhanh, { moTimNhanh } from "./components/TimNhanh";
import { DocNhanh } from "./components/DocNhanh";
import { openDesk } from "./components/sotay/Host";
import LuyenTinh from "./views/LuyenTinh";
import VuiHost from "./components/vui/VuiHost";
import LevelChip from "./components/vui/LevelChip";
import BaiGiangHost from "./components/bai-giang/BaiGiangHost";
import DongHoNoi from "./components/hoc/DongHoNoi";
import { ngheDiToi } from "./lib/vui-bus";
import type { TabDich } from "./lib/vui-bus";
import type { TopicFocus } from "./views/Review";
import type { SubjectKey } from "./lib/types";

import { datNgon, t, t2 } from "./lib/chu";
/** Giữ khớp với `TabDich` trong lib/vui-bus.ts. */
type Tab = TabDich;

/**
 * Icon lấy từ bộ Lucide — SVG nét mảnh, cùng một tay vẽ.
 *
 * Trước đây chỗ này là emoji. Emoji do PHÔNG CHỮ CỦA MÁY vẽ chứ không phải app,
 * nên mỗi hệ điều hành ra một kiểu: Windows vẽ phẳng nhiều màu, Android vẽ tròn
 * mập, máy cũ thì vẽ như hồi 2015. Không chỉnh được nét, không chỉnh được màu,
 * và cạnh chữ tiếng Việt thì luôn lệch chân.
 */
const TABS: Array<{
  key: Tab;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
}> = [
  { key: "dashboard", icon: House, label: "Hôm nay" },
  { key: "hocSach", icon: BookOpen, label: "Học sách" },
  { key: "review", icon: Target, label: "Ôn tập" },
  { key: "luyenTinh", icon: Calculator, label: "Luyện tính" },
  { key: "browse", icon: BookMarked, label: "Danh sách bài" },
  { key: "exam", icon: SquarePen, label: "Thi thử" },
  { key: "rules", icon: Scale, label: "Luật thi" },
  { key: "settings", icon: SettingsIcon, label: "Cài đặt" },
];

const SAVE_TEXT: Record<string, string> = {
  idle: "Đã lưu",
  pending: "Đang chờ lưu…",
  saving: "Đang lưu…",
  saved: "Đã lưu",
  error: "Lỗi khi lưu",
};

export default function App() {
  const store = useStore();
  const sync = useSync(store);

  /*
   * Đặt thứ tiếng NGAY TRONG lượt vẽ này, trước khi các màn con vẽ.
   *
   * `t()` được gọi ở hàng trăm chỗ, kể cả ngoài component (bảng huy hiệu, tên
   * môn…), nên nó đọc một biến của module chứ không phải state của React. Chỗ
   * duy nhất đặt được biến đó cho kịp cả cây là ở đây — cài đặt nằm trong dữ
   * liệu, mà đổi dữ liệu thì cả cây vẽ lại sẵn rồi.
   */
  datNgon(store.data?.settings.uiLang);
  const [tab, setTabState] = useState<Tab>("dashboard");

  /**
   * Chồng tab đã đi qua, để nút Quay lại của Android lùi từng bước.
   *
   * Không có cái này thì vuốt về là **thoát thẳng app** dù đang ở giữa màn nào —
   * đúng cái cảm giác "vuốt về không mượt". Giữ trong ref chứ không phải state:
   * nó không vẽ ra gì cả, mà để trong state thì mỗi lần đổi tab lại vẽ lại cả
   * cây một lần thừa.
   */
  const lichSu = useRef<Tab[]>(["dashboard"]);

  /** Chiều đi của lần chuyển tab gần nhất: +1 sang phải, -1 sang trái. */
  const [huong, setHuong] = useState(1);

  const setTab = useCallback((next: Tab) => {
    setTabState((hienTai) => {
      const tu = TABS.findIndex((e) => e.key === hienTai);
      const den = TABS.findIndex((e) => e.key === next);
      if (tu >= 0 && den >= 0 && tu !== den) setHuong(den > tu ? 1 : -1);
      if (next !== hienTai) {
        // Quay lại một tab đã ở trong chồng thì cắt bớt thay vì chất thêm, để
        // đi tới đi lui vài lần không sinh ra một chồng dài vô tận.
        const cu = lichSu.current.indexOf(next);
        lichSu.current =
          cu >= 0 ? lichSu.current.slice(0, cu + 1) : [...lichSu.current, next];
      }
      return next;
    });
  }, []);
  // Bấm một môn ở sidebar thì nhảy sang danh sách bài đã lọc sẵn môn đó.
  const [jumpSubject, setJumpSubject] = useState<SubjectKey | "all">("all");
  // Bấm một chủ đề yếu (ở Hôm nay hoặc ở bảng phân tích bài thi) thì mở màn Ôn
  // tập với đúng chủ đề đó, để ôn lại cả mảng kiến thức chứ không vá từng bài.
  const [reviewFocus, setReviewFocus] = useState<TopicFocus | null>(null);
  const [showAbout, setShowAbout] = useState(false);

  /* --- Vuốt ngang để đổi tab --- */
  const soTab = TABS.findIndex((entry) => entry.key === tab);
  useSwipeTabs(soTab, TABS.length, (toi) => {
    const dich = TABS[toi];
    if (dich) setTab(dich.key);
  });

  /*
   * Các phần mới gọi `diToi({ tab, ... })` (lib/vui-bus.ts) để chuyển màn mà
   * không cần biết App. Màn đích tự nghe cùng sự kiện để mở đúng buổi/mục/dạng.
   */
  useEffect(() => ngheDiToi((d) => setTab(d.tab)), [setTab]);

  /* --- Nút Quay lại của Android --- */
  useEffect(() => {
    return platform.onBack(() => {
      // Có gì đang mở đè lên thì đóng cái đó trước, đúng như người ta mong đợi.
      if (showAbout) {
        setShowAbout(false);
        return;
      }
      if (store.justEarned.length > 0) {
        store.clearJustEarned();
        return;
      }
      if (lichSu.current.length > 1) {
        lichSu.current = lichSu.current.slice(0, -1);
        // Nút Quay lại luôn là đi lùi, nên nội dung trôi về bên phải.
        setHuong(-1);
        setTabState(lichSu.current[lichSu.current.length - 1]!);
        return;
      }
      // Đang ở màn gốc rồi thì mới thật sự thoát.
      platform.exitApp();
    });
  }, [showAbout, store]);

  const view = useMemo(
    () => (store.data ? computeOverview(store.data) : null),
    [store.data],
  );

  const [slowStart, setSlowStart] = useState(false);
  useEffect(() => {
    if (!store.loading) return;
    setSlowStart(false);
    const timer = setTimeout(() => setSlowStart(true), 15000);
    return () => clearTimeout(timer);
  }, [store.loading]);

  if (!store.loading && !store.data && store.error) {
    return (
      <div className="loading" role="alert">
        <div style={{maxWidth:520, padding:24, overflowWrap:"anywhere"}}>
          <h2>Chưa đọc được dữ liệu học</h2>
          <p>{store.error}</p>
          <button type="button" className="btn primary" data-action="retry-start" onClick={()=>void store.reload()}>Thử lại</button>
        </div>
      </div>
    );
  }
  if (store.loading || !store.data || !view) {
    return (
      <div className="loading">
        <div>
          <div className="spinner" />
          {t("Đang mở sổ ôn thi…")}
            {slowStart && <p><button type="button" className="btn" onClick={()=>window.location.reload()}>Đợi lâu quá? Tải lại</button></p>}
        </div>
      </div>
    );
  }

  const goSubject = (subject: SubjectKey) => {
    setJumpSubject(subject);
    setTab("browse");
  };

  const goTopic = (subject: SubjectKey, topic: string) => {
    setReviewFocus({ subject, topic });
    setTab("review");
  };

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <img src={mark} alt="" />
          <div className="brand-text">
            <div className="brand-title ja">電験三種</div>
            <div className="brand-sub">{t("Sổ ôn thi")}</div>
          </div>
        </div>

        <div className="header-spacer" />

        <button type="button" className="header-stat tn-nut" data-action="tim-nhanh" title="Tìm bài, công thức, trang sách, ghi chú (Ctrl+K)" onClick={moTimNhanh}>
          <Search className="h-3.5 w-3.5" strokeWidth={2} /> {t("Tìm")}<kbd className="label">Ctrl K</kbd>
        </button>

        <LevelChip data={store.data} />

        <div className="header-stat" title={t("Chuỗi ngày liên tiếp đạt mục tiêu")}>
          <Flame className="h-3.5 w-3.5" strokeWidth={2} /> {view.streak.current}
          <span className="label">{t("ngày")}</span>
        </div>
        <div className="header-stat" title={t("Số bài đã ôn hôm nay trên mục tiêu")}>
          {view.today.reviewed}/{view.today.goal}
          <span className="label">{t("hôm nay")}</span>
        </div>
        <div className="header-stat" title={t2("Ngày thi {ngay}", { ngay: view.examDate })}>
          <CalendarClock className="h-3.5 w-3.5" strokeWidth={2} /> {view.daysToExam}
          <span className="label">{t("ngày tới kỳ thi")}</span>
        </div>
        <div className="header-stat" title={t(SAVE_TEXT[store.saveState] ?? "")}>
          <span className={`save-dot ${store.saveState}`} />
          <span className="label">{t(SAVE_TEXT[store.saveState] ?? "")}</span>
        </div>
      </header>

      <nav className="sidebar">
        {/* Năm tab chính. Trên điện thoại, đúng nhóm này biến thành thanh tab
            dưới đáy màn hình; phần còn lại của thanh bên bị ẩn đi. */}
        <div className="nav-tabs">
          {TABS.map((entry) => (
          <Fragment key={entry.key}>
          <button
            className={`nav-item${tab === entry.key ? " active" : ""}`}
            onClick={() => setTab(entry.key)}
          >
            <span className="nav-icon">
              <entry.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <span className="nav-label">{t(entry.label)}</span>
            {entry.key === "review" && view.dueToday > 0 && (
              <span className="nav-badge">{view.dueToday}</span>
            )}
            </button>
            {/* Lời các senpai ở một chỗ riêng, thấy được từ mọi màn. */}
            {entry.key === "hocSach" && platform.soTay && (
              <button className="nav-item st-mentors" data-action="mentors" title="60 lời dặn của Tú, Suzuki, Tanaka, Mori, Yamamoto"
                onClick={() => openDesk({ resume: true, panel: "mentors" })}>
                <span className="nav-icon"><GraduationCap className="h-[18px] w-[18px]" strokeWidth={1.75} /></span>
                <span className="nav-label">Lời senpai dặn</span>
              </button>
            )}
          </Fragment>
          ))}
        </div>

        <div className="nav-extra">
        <div className="sidebar-divider" />
        <div className="sidebar-section">{t("Bốn môn")}</div>
        {view.bySubject.map((subject) => (
          <button
            key={subject.key}
            className="nav-item"
            onClick={() => goSubject(subject.key)}
            title={t2("{da}/{tong} bài đã làm", { da: subject.attempted, tong: subject.total })}
          >
            <span className="subject-row" style={{ flex: 1, padding: 0 }}>
              <span className="ja">{subject.name}</span>
              <span className="vi">{subject.viName}</span>
              <span className="pct">{Math.round(subject.progress * 100)}%</span>
            </span>
          </button>
        ))}

        <div className="sidebar-divider" />
        <div className="sidebar-section">{t("Tổng tiến độ")}</div>
        <div style={{ padding: "4px 12px 12px" }}>
          <div className="row between small muted" style={{ marginBottom: 6 }}>
            <span>{t2("{da} / {tong} bài", { da: view.attempted, tong: view.total })}</span>
            <span>{Math.round(view.progress * 100)}%</span>
          </div>
          <div className="bar thin">
            <div
              className="bar-fill"
              style={{ width: `${view.progress * 100}%`, background: "var(--blue)" }}
            />
          </div>
        </div>

        </div>
      </nav>

      {/* Mỗi màn mount một lần rồi ở lại, chỉ ẩn đi khi sang tab khác. Nhờ vậy
          bộ lọc, vị trí cuộn và bài thi đang làm dở không bị mất. Xem
          components/KeepAlive.tsx. */}
      <main className="main">
        <KeepAlive active={tab === "dashboard"} direction={huong}>
          <Dashboard
            store={store}
            view={view}
            onStartReview={() => setTab("review")}
            onOpenSubject={goSubject}
            onOpenTopic={goTopic}
          />
        </KeepAlive>
        <KeepAlive active={tab === "hocSach"} direction={huong}>
          <HocSach store={store} />
        </KeepAlive>
        <KeepAlive active={tab === "review"} direction={huong}>
          <Review
            store={store}
            view={view}
            focus={reviewFocus}
            onFocusHandled={() => setReviewFocus(null)}
          />
        </KeepAlive>
        <KeepAlive active={tab === "luyenTinh"} direction={huong}>
          <LuyenTinh store={store} />
        </KeepAlive>
        <KeepAlive active={tab === "browse"} direction={huong}>
          <Browse
            store={store}
            initialSubject={jumpSubject}
            onSubjectHandled={() => setJumpSubject("all")}
          />
        </KeepAlive>
        <KeepAlive active={tab === "exam"} direction={huong}>
          <Exam store={store} onOpenTopic={goTopic} />
        </KeepAlive>
        <KeepAlive active={tab === "rules"} direction={huong}>
          <Rules store={store} />
        </KeepAlive>
        <KeepAlive active={tab === "settings"} direction={huong}>
          <Settings
            store={store}
            view={view}
            sync={sync}
            onAbout={() => setShowAbout(true)}
          />
        </KeepAlive>
      </main>

      {/* Bản riêng v7: các lớp phủ dùng chung, gắn một lần. */}
      <DongHoNoi store={store} />
      <BaiGiangHost store={store} />
      <DocNhanh store={store} />
      <TimNhanh />
      <DeskHost store={store} />
      <VuiHost store={store} />

      {showAbout && <About onClose={() => setShowAbout(false)} />}

      {/* Chạm mốc lúc đang học thì popup này nhảy lên; người dùng tự tắt. */}
      {store.justEarned.length > 0 && (
        <BadgeCelebration earned={store.justEarned} onClose={store.clearJustEarned} />
      )}
    </div>
  );
}
