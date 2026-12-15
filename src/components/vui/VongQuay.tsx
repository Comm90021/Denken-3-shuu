/** Vòng quay "Hôm nay học gì?": 6 ô, quay ~3 giây, kết quả dẫn tới đúng việc. */
import { useEffect, useRef, useState } from "react";
import { Dices, X } from "lucide-react";

import "../../styles/vui.css";
import { phatAm } from "../../lib/am-thanh";
import { subjectName, subjectViName } from "../../lib/catalog";
import { t, t2 } from "../../lib/chu";
import { buoiTiepTheo } from "../../lib/hoc";
import type { BuoiHoc } from "../../lib/hoc-types";
import type { AppData, SubjectKey } from "../../lib/types";
import { diToi } from "../../lib/vui-bus";
import type { Store } from "../../state/useStore";
import { giamChuyenDong } from "./dung-chung";

type O =
  | { loai: "mon"; mon: SubjectKey; nhan: string }
  | { loai: "tinh"; nhan: string }
  | { loai: "on"; nhan: string };

const O_VONG: O[] = [
  { loai: "mon", mon: "riron", nhan: "理論" },
  { loai: "mon", mon: "denryoku", nhan: "電力" },
  { loai: "mon", mon: "kikai", nhan: "機械" },
  { loai: "mon", mon: "houki", nhan: "法規" },
  { loai: "tinh", nhan: "Luyện tính" },
  { loai: "on", nhan: "Ôn 過去問" },
];
const MAU = ["#ff6363", "#ff9f0a", "#32d74b", "#0a84ff", "#bf5af2", "#ffd60a"];
const THOI_GIAN = 3000;
const R = 100;

function toaDo(goc: number, r: number): [number, number] {
  const rad = ((goc - 90) * Math.PI) / 180;
  return [110 + r * Math.cos(rad), 110 + r * Math.sin(rad)];
}

function nem(i: number): string {
  const [x1, y1] = toaDo(i * 60, R);
  const [x2, y2] = toaDo((i + 1) * 60, R);
  return `M110 110 L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`;
}

export default function VongQuay({
  store,
  data,
  dueToday,
  onClose,
}: {
  store: Store;
  data: AppData;
  dueToday: number;
  onClose(): void;
}) {
  const [goc, setGoc] = useState(0);
  const [dangQuay, setDangQuay] = useState(false);
  const [ra, setRa] = useState<number | null>(null);
  const hen = useRef<number[]>([]);

  useEffect(() => () => hen.current.forEach((h) => window.clearTimeout(h)), []);

  function quay() {
    if (dangQuay) return;
    const i = Math.floor(Math.random() * 6);
    const lech = (Math.random() - 0.5) * 36;
    // Ô i nằm ở giữa cung i*60+30; cần xoay tới khi nó chạm đỉnh (≡ 0 mod 360).
    const dich = -(i * 60 + 30 + lech);
    const vong = Math.ceil((goc - dich) / 360) + 4;
    const moi = dich + vong * 360;
    const giam = giamChuyenDong();
    setRa(null);
    setDangQuay(true);
    setGoc(moi);
    store.demHoatDong("quay");

    // Tiếng tạch rải theo đường cong chậm dần của easing ~ cubic-out.
    const N = 20;
    hen.current.forEach((h) => window.clearTimeout(h));
    hen.current = [];
    const dai = giam ? 50 : THOI_GIAN;
    for (let n = 1; n <= N; n++) {
      const tg = dai * (1 - Math.pow(1 - n / N, 1 / 3));
      hen.current.push(window.setTimeout(() => phatAm("tach"), tg));
    }
    hen.current.push(
      window.setTimeout(() => {
        setDangQuay(false);
        setRa(i);
        phatAm("ting");
      }, dai + 80),
    );
  }

  const o = ra !== null ? O_VONG[ra]! : null;
  let buoi: BuoiHoc | undefined;
  if (o?.loai === "mon") buoi = buoiTiepTheo(data.hocSach, o.mon);

  function batDau() {
    if (!o) return;
    if (o.loai === "mon") {
      if (buoi) diToi({ tab: "hocSach", buoi: buoi.ma, mon: o.mon });
      else diToi({ tab: "hocSach", mon: o.mon });
    } else if (o.loai === "tinh") diToi({ tab: "luyenTinh" });
    else diToi({ tab: "review" });
    onClose();
  }

  return (
    <div className="vui-nen" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="vui-hop" onClick={(e) => e.stopPropagation()}>
        <button className="vui-dong" onClick={onClose} aria-label={t("Đóng")}>
          <X size={16} />
        </button>
        <div className="vui-eyebrow">{t("Vòng quay may mắn")}</div>
        <div className="vui-hop-tieu-de">{t("Hôm nay học gì?")}</div>

        <div className="vui-vong-khung">
          <div className="vui-vong-kim" />
          <svg
            viewBox="0 0 220 220"
            className="vui-vong"
            style={{
              transform: `rotate(${goc}deg)`,
              transition: dangQuay ? `transform ${giamChuyenDong() ? 0 : THOI_GIAN}ms cubic-bezier(0.17, 0.67, 0.12, 1)` : "none",
            }}
          >
            {O_VONG.map((v, i) => (
              <g key={i}>
                <path d={nem(i)} fill={MAU[i]} stroke="#1c1c1e" strokeWidth="2" opacity={ra === i ? 1 : 0.92} />
                <text
                  x={toaDo(i * 60 + 30, 66)[0]}
                  y={toaDo(i * 60 + 30, 66)[1]}
                  transform={`rotate(${i * 60 + 30} ${toaDo(i * 60 + 30, 66)[0]} ${toaDo(i * 60 + 30, 66)[1]})`}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={v.loai === "mon" ? 17 : 11}
                  fontWeight="700"
                  fill="#1c1c1e"
                >
                  {v.loai === "mon" ? v.nhan : t(v.nhan)}
                </text>
              </g>
            ))}
            <circle cx="110" cy="110" r="14" fill="#1c1c1e" stroke="#ffd60a" strokeWidth="3" />
          </svg>
        </div>

        {o ? (
          <div className="vui-ket-qua">
            {o.loai === "mon" && (
              <>
                <div className="vui-ket-qua-ten">
                  <span className="ja">{subjectName(o.mon)}</span> · {subjectViName(o.mon)}
                </div>
                {buoi ? (
                  <p className="vui-nho">
                    {t("Buổi tiếp theo")}: <b>{buoi.ma}</b> ·{" "}
                    {buoi.muc.length > 0
                      ? buoi.muc.map((m) => m.vi || m.ja).join(", ")
                      : t("Ôn chương")}
                    {buoi.phan ? ` (${buoi.phan})` : ""}
                  </p>
                ) : (
                  <p className="vui-nho">{t("Môn này đã học xong hết các buổi. Mở lại để ôn cũng được.")}</p>
                )}
              </>
            )}
            {o.loai === "tinh" && (
              <>
                <div className="vui-ket-qua-ten">{t("Luyện tính")}</div>
                <p className="vui-nho">{t("Vài bài đổi số cho tay quen với phép tính.")}</p>
              </>
            )}
            {o.loai === "on" && (
              <>
                <div className="vui-ket-qua-ten">
                  {t("Ôn")} <span className="ja">過去問</span>
                </div>
                <p className="vui-nho">
                  {dueToday > 0 ? t2("{n} bài đang đến hạn ôn.", { n: dueToday }) : t("Hôm nay không có bài đến hạn, học bài mới cũng được.")}
                </p>
              </>
            )}
            <button className="vui-nut vui-nut-chinh" onClick={batDau}>
              {t("Bắt đầu")}
            </button>
          </div>
        ) : (
          <div className="vui-ket-qua">
            <button className="vui-nut vui-nut-chinh" disabled={dangQuay} onClick={quay}>
              <Dices size={16} /> {dangQuay ? t("Đang quay…") : t("Quay!")}
            </button>
          </div>
        )}
        {o && (
          <button className="vui-lien-ket vui-quay-lai" onClick={quay}>
            {t("Quay lại lần nữa")}
          </button>
        )}
      </div>
    </div>
  );
}
