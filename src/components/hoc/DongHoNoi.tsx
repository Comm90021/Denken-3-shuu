/** Đồng hồ buổi học nổi (thấy ở mọi tab). Gắn một lần ở gốc App. */
import { Pause, Play, SkipForward, Square, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { t, t2 } from "../../lib/chu";
import { timBuoi } from "../../lib/hoc";
import { chucMung, diToi } from "../../lib/vui-bus";
import {
  dung, giayConLai, khoiPhucDongHo, kiemTra, luuDongHo, quaChang, tamDung, tiepTuc, TEN_CHANG, useDongHo, xuLyDoiBuoi,
} from "../../state/useDongHo";
import type { Store } from "../../state/useStore";
import "../../styles/hoc-sach.css";

function thongBao(tieuDe: string, noiDung: string) {
  try {
    if (typeof Notification === "undefined") return;
    if (Notification.permission === "granted") new Notification(tieuDe, { body: noiDung });
    else if (Notification.permission === "default") {
      void Notification.requestPermission().then((p) => {
        if (p === "granted") new Notification(tieuDe, { body: noiDung });
      });
    }
  } catch {
    /* thông báo hệ thống không bắt buộc */
  }
}

const mmss = (g: number) => `${String(Math.floor(g / 60)).padStart(2, "0")}:${String(g % 60).padStart(2, "0")}`;

export default function DongHoNoi({ store }: { store: Store }) {
  const s = useDongHo();
  const [, bump] = useState(0);
  const { themPhutHoc } = store;
  const hocSach = store.data?.hocSach;

  useEffect(() => {
    if (!s && hocSach) khoiPhucDongHo((ma) => !!timBuoi(ma) && !hocSach[ma]?.xong);
  }, [s, hocSach]);

  useEffect(() => {
    if (!s) return;
    const dem = () => {
      const r = kiemTra();
      if (r) {
        if (r.phut > 0) themPhutHoc(r.ma, r.phut);
        if (r.hetChang !== null) {
          const ten = TEN_CHANG[r.hetChang] ?? "";
          const tieuDe = t2("Hết chặng {ten}", { ten: `${t(ten)} ${r.phutChang}'` });
          const nd = r.sang !== null ? t2("Sang chặng {ten}", { ten: t(TEN_CHANG[r.sang] ?? "") }) : t("Hết giờ buổi học");
          chucMung({ loai: "het-chang", tieuDe, noiDung: nd });
          thongBao(tieuDe, nd);
        }
      }
    };
    // Chốt nốt phút tròn nếu vừa tạm dừng hoặc bỏ qua chặng ngay trước một nhịp đếm.
    dem();
    if (!s.chay) return;
    const id = window.setInterval(() => {
      dem();
      bump((x) => x + 1);
    }, 1000);
    const henLuu = window.setInterval(luuDongHo, 10_000);
    window.addEventListener("beforeunload", luuDongHo);
    window.addEventListener("pagehide", luuDongHo);
    return () => {
      window.clearInterval(id);
      window.clearInterval(henLuu);
      window.removeEventListener("beforeunload", luuDongHo);
      window.removeEventListener("pagehide", luuDongHo);
    };
  }, [s, themPhutHoc]);

  useEffect(() => {
    if (!s?.doi) return;
    const thoat = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        xuLyDoiBuoi();
      }
    };
    window.addEventListener("keydown", thoat, true);
    return () => window.removeEventListener("keydown", thoat, true);
  }, [s?.doi]);

  if (!s) return null;
  const tong = (s.phut[s.chang] ?? 1) * 60;
  const con = giayConLai(s);
  const tiLe = s.hetHet ? 1 : 1 - con / tong;
  const R = 22;
  const C = 2 * Math.PI * R;

  const dungLai = () => dung(themPhutHoc);
  const xongBuoi = () => {
    const ma = s.ma;
    dungLai();
    store.setBuoiXong(ma, true);
    chucMung({ loai: "buoi", xp: 60, tieuDe: t2("Xong buổi {ma}!", { ma }) });
  };

  return (
    <>
    {s.doi && (
      <div className="modal-backdrop" onClick={() => xuLyDoiBuoi()}>
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="doi-buoi" onClick={(e) => e.stopPropagation()}>
          <div className="modal-head">
            <div className="modal-title" id="doi-buoi">{s.ma} · {t(TEN_CHANG[s.chang]!)} · {mmss(con)}</div>
          </div>
          <div className="modal-body" style={{ display: "grid", gap: 12 }}>
            <button autoFocus className="btn" onClick={() => xuLyDoiBuoi()}>{t2("Tiếp tục {a}", { a: s.ma })}</button>
            <button className="btn primary" onClick={() => xuLyDoiBuoi(themPhutHoc)}>
              {t2("Lưu {n} phút cho {a} rồi học {b}", { n: Math.round(s.chuaGhiMs / 60000), a: s.ma, b: s.doi.ma })}
            </button>
            <button className="btn ghost" onClick={() => { xuLyDoiBuoi(); diToi({ tab: "hocSach", buoi: s.ma }); }}>
              {t2("Về buổi {a}", { a: s.ma })}
            </button>
          </div>
        </div>
      </div>
    )}
    <div className={`hs-dongho ${s.chay ? "chay" : ""}`} role="timer" aria-live="off">
      <svg width="56" height="56" viewBox="0 0 56 56" className="hs-dongho-vong">
        <circle cx="28" cy="28" r={R} className="nen" />
        <circle
          cx="28" cy="28" r={R} className="tien"
          strokeDasharray={C} strokeDashoffset={C * (1 - tiLe)}
          transform="rotate(-90 28 28)"
        />
        <foreignObject x="14" y="14" width="28" height="28">
          <div className="hs-dongho-icon"><Timer size={20} /></div>
        </foreignObject>
      </svg>
      <div className="hs-dongho-than">
        {s.hetHet ? (
          <>
            <div className="hs-dongho-chang">{t("Hết giờ buổi học")} · {s.ma}</div>
            <div className="hs-dongho-hoi">{t("Đánh dấu xong buổi này?")}</div>
            <div className="hs-dongho-nut">
              <button className="btn sm primary" onClick={xongBuoi}>{t("Xong buổi")}</button>
              <button className="btn sm" onClick={dungLai}>{t("Chưa")}</button>
            </div>
          </>
        ) : (
          <>
            <div className="hs-dongho-chang">
              {t(TEN_CHANG[s.chang] ?? "")} {s.phut[s.chang]}'
              <span className="hs-dongho-dem">{s.chang + 1}/{s.phut.length}</span>
            </div>
            <div className="hs-dongho-gio">{mmss(con)}</div>
            <button className="hs-dongho-ma" onClick={() => diToi({ tab: "hocSach", buoi: s.ma })}>
              {s.ma}{!s.chay && <> · {t("Tạm dừng")}</>}
            </button>
          </>
        )}
      </div>
      {!s.hetHet && (
        <div className="hs-dongho-dk">
          <button className="hs-ib" onClick={s.chay ? tamDung : tiepTuc} title={s.chay ? t("Tạm dừng") : t("Tiếp tục")} aria-label={s.chay ? t("Tạm dừng") : t("Tiếp tục")}>
            {s.chay ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className="hs-ib" onClick={quaChang} title={t("Qua chặng")} aria-label={t("Qua chặng")}>
            <SkipForward size={16} />
          </button>
          <button className="hs-ib" onClick={dungLai} title={t("Dừng")} aria-label={t("Dừng")}>
            <Square size={16} />
          </button>
        </div>
      )}
    </div>
    </>
  );
}
