/** Thẻ 3 nhiệm vụ hôm nay. */
import { useMemo } from "react";
import { BookOpen, Check, Dumbbell, Sparkles } from "lucide-react";

import "../../styles/vui.css";
import { t, t2 } from "../../lib/chu";
import { nhiemVuCuaNgay } from "../../lib/nhiem-vu";
import { todayISO } from "../../lib/srs";
import type { AppData } from "../../lib/types";
import { XP_NHIEM_VU_DU } from "../../lib/xp";

const ICON = { hoc: BookOpen, luyen: Dumbbell, them: Sparkles };

export default function TheNhiemVu({ data }: { data: AppData }) {
  const ds = useMemo(() => nhiemVuCuaNgay(data, todayISO()), [data]);
  const xong = ds.filter((n) => n.xong).length;
  return (
    <section className="vui-the">
      <div className="vui-the-dau">
        <span className="vui-eyebrow">{t("Nhiệm vụ hôm nay")}</span>
        <span className="vui-the-phai">{xong}/3</span>
      </div>
      <ul className="vui-nv">
        {ds.map((n) => {
          const Ic = ICON[n.loai];
          const pt = Math.min(100, Math.round((n.hienTai / n.dich) * 100));
          return (
            <li key={n.id} className={n.xong ? "vui-nv-xong" : ""}>
              <span className="vui-nv-dau">{n.xong ? <Check size={14} strokeWidth={3} /> : <Ic size={14} />}</span>
              <div className="vui-nv-giua">
                <div className="vui-nv-ten">{t(n.tieuDe)}</div>
                <div className="vui-nv-thanh">
                  <i style={{ width: `${pt}%` }} />
                </div>
              </div>
              <span className="vui-nv-so">
                {Math.min(n.hienTai, n.dich)}/{n.dich}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="vui-nv-chan">
        {xong === 3 ? t("Đủ cả 3 rồi, giỏi lắm!") : t2("+{xp} XP khi xong cả 3", { xp: XP_NHIEM_VU_DU })}
      </div>
    </section>
  );
}
