/** Khối "vui" ở đầu màn Hôm nay: cấp độ, nhiệm vụ, vòng quay, thi tháng, câu hỏi hiểu. */
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Dices, Zap } from "lucide-react";

import "../../styles/vui.css";
import { t } from "../../lib/chu";
import { kyGanNhat } from "../../lib/on-hom-nay";
import { todayISO } from "../../lib/srs";
import type { AppData } from "../../lib/types";
import type { Store } from "../../state/useStore";
import CauHoiNgay from "./CauHoiNgay";
import HocTiep from "./HocTiep";
import TheCapDo from "./TheCapDo";
import TheNhiemVu from "./TheNhiemVu";
import TheThiThang from "./TheThiThang";
import VongQuay from "./VongQuay";

export default function KhoiVui({
  store,
  data,
  dueToday,
  overdue,
}: {
  store: Store;
  data: AppData;
  dueToday: number;
  overdue: number;
}) {
  const [mo, setMo] = useState(false);
  const [moXp, setMoXp] = useState(false);
  const ngay = todayISO();
  const ky = useMemo(() => kyGanNhat(data.thiThang, ngay), [data.thiThang, ngay]);
  return (
    <div className="vui-khoi">
      <HocTiep data={data} ngay={ngay} ky={ky} denHan={dueToday} quaHan={overdue} />
      <div className="vui-luoi">
        <TheThiThang data={data} />
        <CauHoiNgay ngay={ngay} mon={ky?.mon} />
        <TheNhiemVu data={data} />
      </div>
      <div className="vui-phu">
        <button type="button" aria-expanded={moXp} onClick={() => setMoXp(!moXp)}>
          <Zap size={15} /> {t("Cấp độ và XP")} <ChevronDown size={14} className={moXp ? "vui-xoay" : ""} />
        </button>
      </div>
      <button className="vui-quay-nut" onClick={() => setMo(true)}>
        <Dices size={20} strokeWidth={2} /> {t("Hôm nay học gì?")}
      </button>
      {moXp && <TheCapDo data={data} />}
      {mo && createPortal(
        <VongQuay store={store} data={data} dueToday={dueToday} onClose={() => setMo(false)} />,
        document.body,
      )}
    </div>
  );
}
