import {
  CalendarCheck,
  CheckCircle2,
  Star,
  Moon,
  PartyPopper,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import { SoLoi, useChamCau } from "../components/SoLoi";
import { soLoiDangMo } from "../lib/so-loi";
import { Ic } from "../components/ui/icon";
import { useEffect, useMemo, useRef, useState } from "react";

import { ChonDapAn, coDapAn } from "../components/ChonDapAn";
import { usePaneActive } from "../components/KeepAlive";
import ItemDetail from "../components/ItemDetail";
import Timer, { useCountdown } from "../components/Timer";
import { Bar, Empty, Stars, StatusPill } from "../components/ui";
import { subjectName, topicsBySubject } from "../lib/catalog";
import { loiHomNay } from "../lib/on-hom-nay";
import { levelLabel, overdueDays, todayISO } from "../lib/srs";
import { ngheDiToi } from "../lib/vui-bus";
import {
  dueQueue,
  freshQueue,
  starredCount,
  starredQueue,
  topicQueue,
  wrongQueue,
} from "../lib/stats";
import type { Overview } from "../lib/stats";
import type { AppData, CatalogItem, SubjectKey } from "../lib/types";
import type { Store } from "../state/useStore";
import { platform } from "../platform";
import { topicVi } from "../lib/vi";

import { t, t2 } from "../lib/chu";
type Mode = "due" | "wrong" | "fresh" | "starred" | "topic" | "mistakes" | "soLoi" | "lamLai";

/** Yêu cầu mở thẳng một chủ đề, gửi từ trang Hôm nay hoặc từ bảng phân tích bài thi. */
export interface TopicFocus {
  subject: SubjectKey;
  topic: string;
}

const SUBJECT_FILTERS: Array<{ key: SubjectKey | "all"; label: string }> = [
  { key: "all", label: "Tất cả" },
  { key: "riron", label: "理論" },
  { key: "denryoku", label: "電力" },
  { key: "kikai", label: "機械" },
  { key: "houki", label: "法規" },
];

/** Dựng danh sách bài cho một bộ lọc. */
function buildQueue(
  data: AppData,
  mode: Mode,
  subject: SubjectKey | "all",
  topic: string,
  stars: Set<number>,
  mistakes: CatalogItem[],
): CatalogItem[] {
  if (mode === "topic") {
    // Ôn lại cả một chủ đề: lấy hết bài của chủ đề, không lọc thêm gì nữa.
    return subject === "all" ? [] : topicQueue(data, subject, topic);
  }

  const base =
    mode === "due"
      ? dueQueue(data)
      : mode === "wrong"
        ? wrongQueue(data)
        : mode === "mistakes"
          ? mistakes
          : mode === "starred"
            ? starredQueue(data)
            : freshQueue(data);

  return base.filter(
    (item) =>
      (subject === "all" || item.subject === subject) &&
      (topic === "all" || item.topic === topic) &&
      (stars.size === 0 || stars.has(item.stars)),
  );
}

export default function Review({
  store,
  view,
  focus,
  onFocusHandled,
}: {
  store: Store;
  view: Overview;
  focus?: TopicFocus | null;
  onFocusHandled?(): void;
}) {
  const data = store.data!;
  const today = todayISO();
  const mistakes = useMemo(
    () => loiHomNay({ progress: data.progress, examResults: data.examResults }, today),
    [data.progress, data.examResults, today],
  );
  const head = useRef<HTMLDivElement>(null);
  // Chưa có bài nào đến hạn (người mới, hoặc đã ôn hết) thì mở thẳng sang bài
  // chưa làm, để không rơi vào một danh sách trống rồi phải tự mò.
  const [mode, setMode] = useState<Mode>(view.dueToday > 0 ? "due" : "fresh");
  const [subject, setSubject] = useState<SubjectKey | "all">("all");
  const [topic, setTopic] = useState("all");
  // Lọc theo độ khó: tập sao nào đang bật. Rỗng = không lọc.
  const [stars, setStars] = useState<Set<number>>(new Set());
  const [cursor, setCursor] = useState(0);
  const [done, setDone] = useState(0);
  /** Bài đã chấm trong phiên này: id -> kết quả, để đánh dấu ngay trên thẻ bài. */
  const [graded, setGraded] = useState<Record<string, "correct" | "wrong">>({});
  // Chữa lỗi chỉ tính trong màn hiện tại. Sổ ôn và điểm của ngày vẫn giữ nguyên.
  const [practice, setPractice] = useState<Record<string, "correct" | "wrong">>({});
  const [retry, setRetry] = useState(0);
  const extra = mode === "mistakes";
  /** Tăng lên khi người dùng bấm dựng lại danh sách. */
  const [rebuild, setRebuild] = useState(0);
  const phien = useMemo(() => Symbol(), [today, mode, subject, topic, stars, rebuild]);

  /**
   * Danh sách bài của phiên ôn — **đứng yên** cho tới khi đổi bộ lọc.
   *
   * Cố ý không tính lại theo `data`: chấm một bài là trạng thái bài đó đổi, mà
   * tính lại thì bài vừa chấm rơi khỏi danh sách và app tự nhảy sang bài kế —
   * đúng lúc bạn còn đang ghi chú dở. Giữ nguyên danh sách thì chấm xong vẫn ở
   * lại bài đó, và quay lại bài trước lúc nào cũng được.
   */
  const [cauLoi, chonCauLoi] = useState<CatalogItem>();
  const { cham, tuyChon } = useChamCau(store, phien);
  const [queue, setQueue] = useState<CatalogItem[]>(() =>
    buildQueue(data, view.dueToday > 0 ? "due" : "fresh", "all", "all", new Set(), mistakes),
  );

  useEffect(() => {
    setGraded({});
    setQueue(mode === "soLoi" ? [] : mode === "lamLai" && cauLoi ? [cauLoi] : buildQueue(data, mode, subject, topic, stars, mistakes));
    setCursor(0);
    // `data` cố tình không nằm trong danh sách phụ thuộc — xem ghi chú ở `queue`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, subject, topic, stars, rebuild, today]);

  useEffect(() => setPractice({}), [today]);

  // Các nút trên Hôm nay yêu cầu một danh sách cụ thể dù tab Ôn tập đã mở từ trước.
  useEffect(() => ngheDiToi(({ dang }) => {
    if (dang !== "due" && dang !== "mistakes" && dang !== "fresh") return;
    setMode(dang);
    setSubject("all");
    setTopic("all");
    setStars(new Set());
    setGraded({});
    head.current?.closest(".pane")?.scrollTo({ top: 0 });
  }, "review"), []);

  // Yêu cầu mở một chủ đề từ màn khác: chuyển hẳn sang chế độ ôn cả chủ đề.
  useEffect(() => {
    if (!focus) return;
    setMode("topic");
    setSubject(focus.subject);
    setTopic(focus.topic);
    setStars(new Set()); // bộ lọc sao cũ sẽ giấu mất bài của chủ đề
    setGraded({});
    onFocusHandled?.();
  }, [focus, onFocusHandled]);

  const item = queue[cursor];
  const progress = item ? data.progress[item.id] : undefined;
  const late = item ? overdueDays(progress, todayISO()) : 0;
  const clock = useCountdown(item);

  // Danh sách đứng yên, nên đếm ngay trên đó xem còn bao nhiêu bài chưa xử lý.
  const pending = useMemo(
    () =>
      queue.filter((entry) => {
        const status = data.progress[entry.id]?.status ?? "todo";
        return status === "todo" || status === "wrong";
      }).length,
    [queue, data],
  );

  /** Mở bài trên denken-ou.com và bắt đầu tính giờ cùng lúc. */
  const openAndTime = () => {
    if (!item) return;
    void platform.openExternal(item.url);
    clock.start();
  };

  const toggleStar = (value: number) => {
    setStars((current) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  /**
   * Chấm một bài — và **ở nguyên tại bài đó**.
   *
   * Chấm xong thường là lúc cần ghi lại cách giải hay chỗ nhầm; tự nhảy sang bài
   * sau sẽ cắt ngang đúng lúc đó. Chuyển bài là việc của người dùng.
   */
  const grade = (result: "correct" | "wrong") => {
    if (!item) return;
    if (extra) {
      setPractice((current) => ({ ...current, [item.id]: result }));
      return;
    }
    cham(item.id, result);
    setGraded((current) => ({ ...current, [item.id]: result }));
    if (!graded[item.id]) setDone((count) => count + 1);
  };

  const go = (delta: number) =>
    setCursor((index) => Math.min(queue.length - 1, Math.max(0, index + delta)));

  /**
   * Phím tắt: Space = mở bài, ← → = chuyển bài.
   *
   * Phím **1–5 là chọn đáp án**, do `ChonDapAn` tự nghe — không phải việc của
   * chỗ này.
   *
   * Trước đây 1 = làm đúng, 2 = làm sai. Bỏ hẳn hai phím đó: khi đã chọn được
   * đáp án thì tự khai không còn là cách chấm chính, mà để 1 và 2 mang hai
   * nghĩa tuỳ bài — chọn đáp án ở bài này, tự khai ở bài kia — là kiểu phím tắt
   * dễ bấm nhầm nhất, vì cùng một ngón tay ra hai kết quả khác nhau mà không
   * có gì trên màn hình báo trước.
   *
   * Bài chưa có đáp án thì vẫn còn hai nút bấm; chỉ là không có phím tắt.
   *
   * Chỉ nghe khi màn này đang hiện. Màn bị ẩn vẫn nằm trong DOM và vẫn chạy —
   * không chặn thì bấm phím lúc đang xem màn khác sẽ chuyển bài ở đây, lặng lẽ.
   */
  const dangHien = usePaneActive();
  useEffect(() => {
    if (!dangHien) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)) return;
      if (!item) return;

      if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.code === "Space" && !target?.closest("button")) {
        event.preventDefault();
        openAndTime();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const soSao = useMemo(() => starredCount(data), [data]);

  const justGraded = item ? (extra ? practice : graded)[item.id] : undefined;
  const tried = extra ? queue.filter((b) => practice[b.id]).length : 0;
  const right = extra ? queue.filter((b) => practice[b.id] === "correct").length : 0;

  return (
    <div className="container" ref={head}>
      <div className="card">
        <div className="row between wrap" style={{ gap: 12 }}>
          <div className="chip-row">
            <button
              className={`chip${mode === "due" ? " on" : ""}`}
              onClick={() => setMode("due")}
            >
              <Ic i={Target} /> {t2("Đến hạn hôm nay ({n})", { n: view.dueToday })}
            </button>
            <button
              className={`chip${extra ? " on" : ""}`}
              onClick={() => setMode("mistakes")}
              aria-pressed={extra}
            >
              <Ic i={RotateCcw} /> {t2("Chữa lỗi hôm nay ({n})", { n: mistakes.length })}
            </button>
            <button
              className={`chip${mode === "wrong" ? " on" : ""}`}
              onClick={() => setMode("wrong")}
            >
              <Ic i={XCircle} /> {t2("Đang làm sai ({n})", { n: view.counts.wrong })}
            </button>
            <button
              className={`chip${mode === "fresh" ? " on" : ""}`}
              onClick={() => setMode("fresh")}
            >
              <Ic i={Sparkles} /> {t2("Bài chưa làm ({n})", { n: view.counts.todo })}
            </button>
            <button
              className={`chip${mode === "starred" ? " on" : ""}`}
              onClick={() => setMode("starred")}
              title={t("Những bài bạn tự đánh dấu là đáng chú ý")}
            >
              <Star
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={0}
                fill="currentColor"
              />{" "}
              {t2("Đánh dấu sao ({n})", { n: soSao })}
            </button>
            <button className={"chip sl-mode" + (mode === "soLoi" ? " on" : "")} onClick={() => setMode("soLoi")}>
              {t2("Sổ lỗi ({n})", { n: soLoiDangMo(data).length })}
            </button>
          </div>
          <div className="small muted nowrap">
            {t("Đã ôn hôm nay:")} <strong>{view.today.reviewed}</strong>/{view.today.goal}
          </div>
        </div>

        {mode === "soLoi" || mode === "lamLai" ? null : mode === "topic" ? (
          <div className="callout" style={{ marginTop: 12 }}>
            <div className="row between wrap" style={{ gap: 10 }}>
              <div style={{ minWidth: 0 }}>
                {t("Đang ôn lại cả chủ đề")} <strong className="ja">{topic}</strong>{" "}
                <span className="small dim">
                  ({subject !== "all" && subjectName(subject)}{" "}
                  {t2("· {tong} bài, còn {con} bài chưa xử lý)", { tong: queue.length, con: pending })}
                </span>
              </div>
              <button className="btn ghost sm" onClick={() => setMode("due")}>
                <Ic i={X} /> {t("Thoát chế độ chủ đề")}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="chip-row" style={{ marginTop: 12 }}>
              {SUBJECT_FILTERS.map((entry) => (
                <button
                  key={entry.key}
                  className={`chip${subject === entry.key ? " on" : ""}`}
                  onClick={() => {
                    setSubject(entry.key);
                    setTopic("all");
                  }}
                >
                  <span className={entry.key === "all" ? "" : "ja"}>{t(entry.label)}</span>
                </button>
              ))}
            </div>

            {subject !== "all" && (
              <div className="row" style={{ marginTop: 10 }}>
                <select
                  className="select"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                >
                  <option value="all">
                    {t2("Tất cả chủ đề ({n})", { n: topicsBySubject[subject].length })}
                  </option>
                  {topicsBySubject[subject].map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="chip-row" style={{ marginTop: 10 }}>
              <span className="small dim">{t("Độ khó:")}</span>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  className={`chip star-chip${stars.has(value) ? " on" : ""}`}
                  onClick={() => toggleStar(value)}
                  title={t2("Chỉ ôn bài {n} sao", { n: value })}
                >
                  {[1, 2, 3, 4, 5].map((level) => (
                    <Star
                      key={level}
                      className={`h-3 w-3 shrink-0${level > value ? " star-off" : ""}`}
                      strokeWidth={level > value ? 1.75 : 0}
                      fill={level > value ? "none" : "currentColor"}
                    />
                  ))}
                </button>
              ))}
              {stars.size > 0 && (
                <button className="chip" onClick={() => setStars(new Set())}>
                  <Ic i={X} /> {t("Bỏ lọc")}
                </button>
              )}
            </div>
          </>
        )}

        {extra && (
          <div className="callout" style={{ marginTop: 12 }}>
            <div className="row between wrap" style={{ gap: 8 }}>
              <strong>{t("Luyện thêm · Giữ nguyên lịch ôn, XP và số lượt đã chấm")}</strong>
              {queue.length > 0 && (
                <span aria-live="polite">
                  {t2("Đã thử {so}/{tong} câu · Đúng {dung}", { so: tried, tong: queue.length, dung: right })}
                </span>
              )}
            </div>
            {t("Gồm câu từng sai hôm nay, kể cả câu đã sửa đúng và câu sai hoặc bỏ trống khi thi thử.")}
          </div>
        )}
        {mode !== "soLoi" && !extra && done > 0 && (
          <div className="queue-progress" style={{ marginTop: 14 }}>
            <span className="nowrap">{t2("Phiên này: {n} lượt", { n: done })}</span>
            <Bar
              ratio={view.today.ratio}
              color={view.today.metGoal ? "var(--green)" : "var(--blue)"}
            />
            <span className="nowrap">
              {view.today.metGoal ? t("Đạt mục tiêu") : t2("còn {n}", { n: view.today.remaining })}
            </span>
            <button
              className="btn ghost xs"
              onClick={() => setRebuild((n) => n + 1)}
              title={t("Bỏ những bài đã xử lý xong khỏi danh sách rồi dựng lại từ đầu")}
            >
              <Ic i={RotateCcw} /> {t("Dựng lại danh sách")}
            </button>
          </div>
        )}
      </div>

      {mode === "soLoi" ? <SoLoi store={store} lamLai={cau => {
        chonCauLoi(cau);
        setMode("lamLai");
        head.current?.closest(".pane")?.scrollTo({ top: 0 });
      }} /> : !item ? (
        <div className="card">
          {mode === "topic" ? (
            <Empty icon={Search} title={t("Chủ đề này chưa có bài nào")}>
              <p className="muted">
                {t("Có thể tên chủ đề đã đổi ở bản danh mục mới. Thử tìm trong Danh sách bài.")}
              </p>
            </Empty>
          ) : extra ? (
            <Empty icon={CheckCircle2} title={t("Không có câu cần chữa")}>
              <p className="muted">
                {mistakes.length
                  ? t("Không có câu nào khớp bộ lọc. Hãy thử chọn tất cả các môn và bỏ lọc sao.")
                  : t("Câu sai khi ôn tập hoặc thi thử hôm nay sẽ xuất hiện ở đây.")}
              </p>
            </Empty>
          ) : mode === "wrong" ? (
            <Empty icon={PartyPopper} title={t("Không còn bài nào đang sai")}>
              <p className="muted">
                {stars.size > 0 || subject !== "all" || topic !== "all"
                  ? t("Không có bài sai nào khớp bộ lọc.")
                  : t("Mọi bài từng sai đều đã được sửa thành đúng. Quá tốt!")}
              </p>
            </Empty>
          ) : mode === "starred" ? (
            <Empty icon={Star} title={t("Chưa đánh dấu bài nào")}>
              <p>
                {t("Gặp bài hay hoặc bài dễ nhầm thì bấm ngôi sao ở góc thẻ bài. Sát ngày thi, đây là danh sách đáng lật lại nhất.")}
              </p>
            </Empty>
          ) : mode === "due" ? (
            <Empty icon={CalendarCheck} title={t("Không còn bài nào đến hạn")}>
              <p className="muted">
                {stars.size > 0 || subject !== "all" || topic !== "all"
                  ? t("Không có bài nào khớp bộ lọc. Thử bỏ bớt điều kiện xem sao.")
                  : t("Bàn học sạch sẽ. Muốn học thêm thì chuyển sang “Bài chưa làm”.")}
              </p>
              {view.counts.todo > 0 && (
                <button
                  className="btn primary"
                  style={{ marginTop: 12 }}
                  onClick={() => setMode("fresh")}
                >
                  {t2("Học bài mới ({n} bài)", { n: view.counts.todo })}
                </button>
              )}
            </Empty>
          ) : (
            <Empty icon={Trophy} title={t("Đã đụng tới toàn bộ giáo trình")}>
              <p className="muted">
                {t("Không còn bài nào chưa làm khớp bộ lọc. Quay lại ôn theo lịch nhé.")}
              </p>
            </Empty>
          )}
        </div>
      ) : (
        <>
          <div className="review-card">
            <div className="review-topic">
              <span className="ja" style={{ fontWeight: 700, color: "var(--blue)" }}>
                {subjectName(item.subject)}
              </span>
              <span>·</span>
              <span className="ja">{item.topic}</span>
              <span>·</span>
              <span>
                {item.exam} {item.question}
              </span>
              <Stars count={item.stars} />
              <StatusPill status={progress?.status ?? "todo"} />
              {late > 0 && <span className="pill overdue">{t2("Quá hạn {n} ngày", { n: late })}</span>}
              <span className="spacer" />
              <button
                className={`star-toggle${progress?.starred ? " on" : ""}`}
                onClick={() => store.toggleStar(item.id)}
                title={
                  progress?.starred
                    ? t("Bỏ đánh dấu bài này")
                    : t("Đánh dấu bài này là đáng chú ý")
                }
                aria-pressed={progress?.starred ?? false}
              >
                <Star
                  className="h-4 w-4"
                  strokeWidth={progress?.starred ? 0 : 1.75}
                  fill={progress?.starred ? "currentColor" : "none"}
                />
              </button>
              <span className="small dim nowrap">
                {cursor + 1} / {queue.length}
              </span>
            </div>

            <div className="review-title ja">{item.name}</div>
            {(item.nameVi || topicVi(item.topic)) && (
              <div className="review-title-vi">
                {item.nameVi || topicVi(item.topic)}
              </div>
            )}

            <div className="small dim">{levelLabel(progress?.srsLevel ?? 0)}</div>

            {tuyChon(item.id, justGraded, extra)}
            {coDapAn(item) ? (
              /* `key` để đổi bài là ô chọn trắng lại. Thiếu nó thì đáp án vừa
                 chọn ở bài trước dính sang bài sau. */
              <ChonDapAn key={`${mode}-${item.id}-${retry}`} item={item} onCham={grade} banPhim={dangHien} />
            ) : (
              <div className="review-actions">
                <button
                  className={`btn success${justGraded === "correct" ? " chosen" : ""}`}
                  onClick={() => grade("correct")}
                >
                  <Ic i={CheckCircle2} /> {t("Làm đúng")}
                </button>
                <button
                  className={`btn danger${justGraded === "wrong" ? " chosen" : ""}`}
                  onClick={() => grade("wrong")}
                >
                  <Ic i={XCircle} /> {t("Làm sai")}
                </button>
              </div>
            )}

            {justGraded && extra && (
              <div className={`graded-note ${justGraded === "correct" ? "dung" : "sai"}`}>
                {justGraded === "correct"
                  ? t("Lần luyện gần nhất đã đúng. Lịch ôn vẫn giữ nguyên.")
                  : t("Lần luyện gần nhất còn sai. Xem lại mục sách bên dưới rồi thử lại.")}
              </div>
            )}
            {justGraded && !extra && (
              <div className={`graded-note ${justGraded === "correct" ? "dung" : "sai"}`}>
                {t("Đã ghi nhận")}{" "}
                <strong>{justGraded === "correct" ? t("làm đúng") : t("làm sai")}</strong>{" "}
                {justGraded === "correct"
                  ? progress?.history.at(-1)?.troGiup ? t("và hẹn tự làm lại ngày mai.") : progress?.history.at(-1)?.lapLai ? t("và giữ nguyên lịch ôn.") : t("và đẩy bài lên cấp tiếp theo.")
                  : t("và đưa bài về cấp 1.")}{" "}
                {t("Vẫn đang ở bài này — cứ ghi chú thoải mái, chuyển bài lúc nào là quyền của bạn.")}
                {/* Chỉ bài tự khai mới chấm lại được. Bài chọn đáp án thì khoá
                    sau khi chấm, nên đừng hứa một cái nút không còn ở đó. */}
                {!coDapAn(item) && <> {t("Bấm nhầm thì sửa bằng nút kia, không tính thêm lượt.")}</>}
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <Timer item={item} clock={clock} />
            </div>

            <div className="btn-row" style={{ marginTop: 12 }}>
              <button
                className="btn ghost sm"
                onClick={() => go(-1)}
                disabled={cursor === 0}
                title={t("Phím ←")}
              >
                {t("← Bài trước")}
              </button>
              <button
                className={`btn sm${justGraded ? " primary" : " ghost"}`}
                onClick={() => go(1)}
                disabled={cursor >= queue.length - 1}
                title={t("Phím →")}
              >
                {t("Bài sau →")}
              </button>
              <span className="spacer" />
              {extra && justGraded && (
                <button className="btn ghost sm" onClick={() => setRetry((n) => n + 1)}>
                  <Ic i={RotateCcw} /> {t("Thử lại")}
                </button>
              )}
              {!extra && (
                <>
                  <button className="btn ghost sm" onClick={() => store.snooze(item.id, 1)}>
                    <Ic i={Moon} /> {t("Hoãn 1 ngày")}
                  </button>
                  <button className="btn ghost sm" onClick={() => store.snooze(item.id, 7)}>
                    {t("Hoãn 1 tuần")}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="card">
            <ItemDetail
              item={item}
              progress={progress}
              store={store}
              compact
              onOpenExercise={openAndTime}
            />
          </div>

          <div className="callout">
            <strong>{t("Phím tắt")}</strong> ·{" "}
            {coDapAn(item) && <><span className="mono">1–5</span> {t("chọn đáp án")} ·{" "}</>}
            <span className="mono">Space</span> {t("mở bài và bắt đầu tính giờ")} ·{" "}
            <span className="mono">←</span> <span className="mono">→</span> {t("chuyển bài. Chấm xong app không tự nhảy bài — bạn tự chuyển khi đã ghi chú xong.")}
          </div>
        </>
      )}
    </div>
  );
}
