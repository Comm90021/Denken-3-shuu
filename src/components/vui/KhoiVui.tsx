/** Khối "vui" ở đầu màn Hôm nay: cấp độ, nhiệm vụ, vòng quay, thi tháng, câu hỏi hiểu. */
import { useState } from "react";
import { Dices } from "lucide-react";

import "../../styles/vui.css";
import { t } from "../../lib/chu";
import type { AppData } from "../../lib/types";
import type { Store } from "../../state/useStore";
import CauHoiNgay from "./CauHoiNgay";
import TheCapDo from "./TheCapDo";
import TheNhiemVu from "./TheNhiemVu";
import TheThiThang from "./TheThiThang";
import VongQuay from "./VongQuay";

export default function KhoiVui({
  store,
  data,
  dueToday,
}: {
  store: Store;
  data: AppData;
  dueToday: number;
}) {
  const [mo, setMo] = useState(false);
  return (
    <div className="vui-khoi">
      <TheCapDo data={data} />
      <div className="vui-luoi">
        <TheNhiemVu data={data} />
        <TheThiThang data={data} />
        <CauHoiNgay />
      </div>
      <button className="vui-quay-nut" onClick={() => setMo(true)}>
        <Dices size={20} strokeWidth={2} /> {t("Hôm nay học gì?")}
      </button>
      {mo && <VongQuay store={store} data={data} dueToday={dueToday} onClose={() => setMo(false)} />}
    </div>
  );
}
