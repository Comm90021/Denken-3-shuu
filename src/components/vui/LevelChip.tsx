/** Ô cấp độ trên thanh đầu: tia sét, "Lv 5", thanh XP mảnh. Cùng dáng với .header-stat. */
import { useMemo } from "react";
import { Zap } from "lucide-react";

import "../../styles/vui.css";
import { t2 } from "../../lib/chu";
import { tinhXp } from "../../lib/xp";
import type { AppData } from "../../lib/types";

export default function LevelChip({ data }: { data: AppData | null }) {
  const info = useMemo(() => (data ? tinhXp(data) : null), [data]);
  if (!info) return null;
  return (
    <div
      className="header-stat vui-chip"
      title={t2("{ten} · {du}/{can} XP trong cấp · tổng {tong} XP", {
        ten: info.danhHieu,
        du: info.xpTrongCap,
        can: info.xpCanCap,
        tong: info.tong,
      })}
    >
      <Zap className="h-3.5 w-3.5" strokeWidth={2.2} style={{ color: "#ffd60a" }} />
      <span>Lv {info.cap}</span>
      <span className="vui-chip-thanh">
        <i style={{ width: `${Math.round(info.tiLe * 100)}%` }} />
      </span>
    </div>
  );
}
