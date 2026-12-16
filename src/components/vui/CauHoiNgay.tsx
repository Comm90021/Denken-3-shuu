/** "Câu hỏi hiểu của ngày": một câu trong HOC.buoi[*].cauHoi, chọn tất định theo ngày. */
import { useMemo } from "react";
import { HelpCircle } from "lucide-react";

import "../../styles/vui.css";
import { t } from "../../lib/chu";
import { HOC } from "../../lib/hoc";
import { bamChuoi } from "../../lib/nhiem-vu";
import type { SubjectKey } from "../../lib/types";
import { diToi } from "../../lib/vui-bus";

export default function CauHoiNgay({ ngay, mon }: { ngay: string; mon?: SubjectKey }) {
  const chon = useMemo(() => {
    const tatCa = HOC.buoi.filter((b) => b.cauHoi.length > 0);
    const uuTien = tatCa.filter((b) => b.mon === mon);
    const ds = uuTien.length ? uuTien : tatCa;
    if (ds.length === 0) return null;
    const b = ds[bamChuoi("cau|" + ngay) % ds.length]!;
    const i = bamChuoi("cau-i|" + ngay) % b.cauHoi.length;
    return { buoi: b, cau: b.cauHoi[i]! };
  }, [ngay, mon]);
  if (!chon) return null;
  return (
    <section className="vui-the">
      <div className="vui-the-dau">
        <span className="vui-eyebrow">
          <HelpCircle size={12} strokeWidth={2.2} /> {t("Câu hỏi hiểu của ngày")}
        </span>
        <span className="vui-the-phai">{chon.buoi.ma}</span>
      </div>
      <p className="vui-cau">{chon.cau}</p>
      <p className="vui-nho">{t("Gấp sách lại, thử tự trả lời bằng lời của mình.")}</p>
      <button className="vui-nut" onClick={() => diToi({ tab: "hocSach", buoi: chon.buoi.ma })}>
        {t("Mở buổi")} {chon.buoi.ma}
      </button>
    </section>
  );
}
