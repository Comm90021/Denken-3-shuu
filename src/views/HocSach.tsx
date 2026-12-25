import { openDesk } from "../components/sotay/Host";
import { platform } from "../platform";
/** Màn "Học sách": bản đồ đường đi theo chương, bấm một buổi để mở chi tiết. */
import { ChevronDown, ChevronRight, Flame, Library, Star, Trophy, Check } from "lucide-react";
import MarkdownIt from "markdown-it";
import BanDoChuong from "../components/hoc/BanDoChuong";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { usePaneActive } from "../components/KeepAlive";
import BuoiChiTiet from "../components/hoc/BuoiChiTiet";
import { t, t2 } from "../lib/chu";
import {
  buoiCuaChuong, buoiCuaMon, buoiTiepTheo, chuongCuaMon, HOC, MON_THU_TU, monSach, tienDoMon, timBuoi,
} from "../lib/hoc";
import type { BuoiHoc } from "../lib/hoc-types";
import type { SubjectKey } from "../lib/types";
import { moBaiGiang, ngheDiToi } from "../lib/vui-bus";
import type { Store } from "../state/useStore";
import "../styles/hoc-sach.css";

const md = new MarkdownIt({ html: false, linkify: false, breaks: true });
const KHOA_MON = "hocSach.mon";

function monDau(): SubjectKey {
  try {
    const v = localStorage.getItem(KHOA_MON);
    if (v && (MON_THU_TU as string[]).includes(v)) return v as SubjectKey;
  } catch {
    /* localStorage không bắt buộc */
  }
  return "kikai";
}

/** Lệch ngang (px) của nút thứ i trong đường đi zig-zag. */
const LECH = [0, 46, 70, 46, 0, -46, -70, -46];
const lech = (i: number): number => LECH[i % LECH.length] ?? 0;
const GAP = 34;

export default function HocSach({ store }: { store: Store }) {
  const [mon, setMon] = useState<SubjectKey>(monDau);
  const [mo, setMo] = useState<string | null>(null);
  const [huongDan, setHuongDan] = useState(false);
  const [ghiNhan, setGhiNhan] = useState(false);

  const chonMon = (m: SubjectKey) => {
    setMon(m);
    try {
      localStorage.setItem(KHOA_MON, m);
    } catch {
      /* bỏ qua */
    }
  };

  // Màn khác nhờ mở đúng buổi / mục (ví dụ bấm mã buổi trên đồng hồ nổi).
  useEffect(
    () =>
      ngheDiToi((d) => {
        if (d.tab !== "hocSach") return;
        let b: BuoiHoc | undefined = d.buoi ? timBuoi(d.buoi) : undefined;
        const mucId = d.muc;
        if (!b && mucId) b = HOC.buoi.find((x) => x.muc.some((m) => m.id === mucId));
        const m = (d.mon as SubjectKey | undefined) ?? b?.mon;
        if (m && (MON_THU_TU as string[]).includes(m)) chonMon(m);
        if (b) setMo(b.ma);
      }, "hocSach"),
    [],
  );

  const dangHien = usePaneActive();
  const data = store.data;
  const hs = data?.hocSach ?? {};
  const tiep = buoiTiepTheo(hs, mon);
  const chuongs = useMemo(() => chuongCuaMon(mon), [mon]);
  const html = useMemo(() => md.render(HOC.ghiNhanSach ?? ""), []);
  const tongMon = buoiCuaMon(mon).length;

  if (!data) return <div className="view">{t("Đang tải…")}</div>;

  return (
    <div className="view hs" data-mon={mon}>
      <div className="hs-dau">
        <div className="hs-tabs" role="tablist">
          {MON_THU_TU.map((k) => {
            const m = monSach.get(k);
            const td = tienDoMon(hs, k);
            return (
              <button
                key={k}
                role="tab"
                aria-selected={mon === k}
                className={`hs-tab ${mon === k ? "on" : ""}`}
                data-mon={k}
                onClick={() => chonMon(k)}
              >
                <Vong ti={td.tong ? td.xong / td.tong : 0} />
                <span className="hs-tab-chu">
                  <b>{m?.ja}</b>
                  <small>{m?.vi}</small>
                  <small>{td.xong}/{td.tong}</small>
                </span>
              </button>
            );
          })}
        </div>
        {platform.soTay && <button className="btn primary st-launch" onClick={()=>openDesk({resume:true,panel:"notes"})}>Sổ tay</button>}
        <button className="btn" onClick={() => moBaiGiang("")}>
          <Library size={16} /> {t("Bài giảng")}
        </button>
      </div>

      <div className="hs-gap">
        {platform.soTay && <button type="button" className="hs-gap-dau st-mentors" data-action="mentors" onClick={()=>openDesk({resume:true,panel:"mentors"})}>
          <ChevronRight size={16}/> Lời thầy dặn
        </button>}
        <button className="hs-gap-dau" onClick={() => setHuongDan(!huongDan)}>
          {huongDan ? <ChevronDown size={16} /> : <ChevronRight size={16} />} {t("Cách học một buổi")}
        </button>
        {huongDan && (
          <div className="hs-gap-than">
            {HOC.huongDan.map((d, i) => <p key={i}>{d}</p>)}
          </div>
        )}
        <button className="hs-gap-dau" onClick={() => setGhiNhan(!ghiNhan)}>
          {ghiNhan ? <ChevronDown size={16} /> : <ChevronRight size={16} />} {t("Ghi nhận về sách")}
        </button>
        {ghiNhan && <div className="hs-gap-than hs-md" dangerouslySetInnerHTML={{ __html: html }} />}
      </div>

      {tiep ? (
        <button className="hs-tiep" onClick={() => setMo(tiep.ma)}>
          <Flame size={16} /> {t2("Buổi tiếp theo: {ma}", { ma: tiep.ma })} ·{" "}
          {tiep.muc[0]?.vi || tiep.muc[0]?.ja || t("Ôn chương")}
        </button>
      ) : (
        tongMon > 0 && <div className="hs-tiep xong"><Trophy size={16} /> {t("Đã xong hết môn này!")}</div>
      )}

      <BanDoChuong data={data} mon={mon} />
      {chuongs.map((c) => {
        const ds = buoiCuaChuong(c.id);
        const xong = ds.filter((b) => hs[b.ma]?.xong).length;
        return (
          <section key={c.id} className="hs-chuong">
            <h3 className="hs-chuong-ten">
              <span>{c.ja} <small>{c.vi}</small></span>
              <span className="hs-chuong-dem">{xong}/{ds.length}</span>
            </h3>
            <div className="hs-duong">
              {ds.map((b, i) => (
                <Nut
                  key={b.ma}
                  b={b}
                  i={i}
                  xong={Boolean(hs[b.ma]?.xong)}
                  tiep={tiep?.ma === b.ma}
                  chon={mo === b.ma}
                  onClick={() => setMo(b.ma)}
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* Đưa ra thẳng <body>: màn đang hiện là một lớp xếp chồng riêng (z-index 1)
          nên ngăn kéo để trong đó sẽ bị thanh trên cùng của app che mất đầu.
          Chỉ hiện khi tab này đang mở, kẻo ngăn kéo nổi đè lên tab khác. */}
      {mo &&
        dangHien &&
        createPortal(
          <>
            <div className="hs-man" onClick={() => setMo(null)} />
            <aside className="hs-ngankeo" data-mon={timBuoi(mo)?.mon ?? mon}>
              <BuoiChiTiet key={mo} store={store} ma={mo} onDong={() => setMo(null)} onMo={setMo} />
            </aside>
          </>,
          document.body,
        )}
    </div>
  );
}

function Vong({ ti }: { ti: number }) {
  const R = 16;
  const C = 2 * Math.PI * R;
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" className="hs-vong">
      <circle cx="20" cy="20" r={R} className="nen" />
      <circle cx="20" cy="20" r={R} className="tien" strokeDasharray={C} strokeDashoffset={C * (1 - ti)} transform="rotate(-90 20 20)" />
    </svg>
  );
}

function Nut({ b, i, xong, tiep, chon, onClick }: {
  b: BuoiHoc; i: number; xong: boolean; tiep: boolean; chon: boolean; onClick(): void;
}) {
  const dx = lech(i);
  const dxTruoc = i > 0 ? lech(i - 1) : dx;
  const dd = dx - dxTruoc;
  const dai = Math.sqrt(dd * dd + GAP * GAP);
  const goc = (Math.atan2(dd, GAP) * 180) / Math.PI;
  const on = b.loai === "on_chuong";
  const ten = on ? t("Ôn chương") : b.muc[0]?.vi || b.muc[0]?.ja || "";
  return (
    <>
      {i > 0 && (
        <div className="hs-noi" style={{ height: GAP }}>
          <span
            style={{
              height: dai,
              transform: `translateX(${(dx + dxTruoc) / 2}px) rotate(${-goc}deg)`,
            }}
            className={xong ? "xong" : ""}
          />
        </div>
      )}
      <div className="hs-hang">
        <button
          className={`hs-nut ${on ? "on-chuong" : ""} ${xong ? "xong" : ""} ${tiep ? "tiep" : ""} ${chon ? "chon" : ""}`}
          style={{ transform: `translateX(${dx}px)` }}
          onClick={onClick}
          title={`${b.ma} ${ten}`}
        >
          <span className="hs-nut-vong">
            {xong ? <Check size={22} strokeWidth={3} /> : on ? <Trophy size={20} /> : <span>{b.ma.slice(1)}</span>}
            {b.hayRa >= 1 && <Flame size={14} className="hs-nut-lua" />}
            {on && !xong && <Star size={10} className="hs-nut-sao" />}
          </span>
          <span className="hs-nut-chu" style={{ [dx >= 0 ? "left" : "right"]: "calc(50% + 34px)" } as React.CSSProperties}>
            <b>{b.ma}</b> {ten}
          </span>
        </button>
      </div>
    </>
  );
}
