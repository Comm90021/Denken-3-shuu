/** Thẻ cấp độ: Volt + cấp + danh hiệu + thanh XP + lời nhắn của ngày. */
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

import "../../styles/vui.css";
import { t, t2 } from "../../lib/chu";
import { demNhiemVuXong } from "../../lib/nhiem-vu";
import { todayISO } from "../../lib/srs";
import type { AppData } from "../../lib/types";
import { tinhXp } from "../../lib/xp";
import { useGiamChuyenDong } from "./dung-chung";
import { loiNhanCuaNgay } from "./loi-nhan";
import Volt from "./Volt";
import type { TamTrang } from "./Volt";

/** Hôm nay đã làm bất cứ điều gì chưa. */
function daLamHomNay(data: AppData, ngay: string): boolean {
  const h = data.hoatDong?.[ngay];
  if ((data.dailyLog?.[ngay]?.reviewed ?? 0) > 0) return true;
  return !!h && h.buoiXong + h.phutHoc + h.tinhLam + h.hieu + h.docBai > 0;
}

export default function TheCapDo({ data }: { data: AppData }) {
  const ngay = todayISO();
  const info = useMemo(() => tinhXp(data), [data]);
  const [mo, setMo] = useState(false);
  const giam = useGiamChuyenDong();

  const tam: TamTrang =
    demNhiemVuXong(data, ngay) === 3 ? "haoHung" : daLamHomNay(data, ngay) ? "vui" : "ngu";

  return (
    <section className={`vui-the vui-the-cap ${giam ? "vui-tinh" : ""}`}>
      <div className="vui-cap-trai">
        <Volt tamTrang={tam} size={84} />
      </div>
      <div className="vui-cap-giua">
        <div className="vui-eyebrow">{t("Cấp độ")}</div>
        <div className="vui-cap-dong">
          <span className="vui-cap-so">Lv {info.cap}</span>
          <span className="vui-cap-ten">{t(info.danhHieu)}</span>
        </div>
        <div className="vui-xp-thanh" title={`${info.xpTrongCap}/${info.xpCanCap} XP`}>
          <i style={{ width: `${Math.round(info.tiLe * 100)}%` }} />
        </div>
        <div className="vui-xp-chu">
          {t2("{du}/{can} XP tới cấp sau · tổng {tong} XP", {
            du: info.xpTrongCap,
            can: info.xpCanCap,
            tong: info.tong,
          })}
          <button className="vui-lien-ket" onClick={() => setMo(!mo)}>
            {t("Nguồn XP")} <ChevronDown size={12} className={mo ? "vui-xoay" : ""} />
          </button>
        </div>
        <p className="vui-loi-nhan">
          <b>Volt:</b> {t(loiNhanCuaNgay(ngay))}
        </p>
        {mo && (
          <ul className="vui-nguon">
            {info.nguon
              .filter((n) => n.soLuong > 0)
              .map((n) => (
                <li key={n.id}>
                  <span>{t(n.nhan)}</span>
                  <span>
                    {n.soLuong} · <b>{n.xp} XP</b>
                  </span>
                </li>
              ))}
          </ul>
        )}
      </div>
    </section>
  );
}
