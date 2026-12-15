import { t } from "../../lib/chu";
import type { BaiTinh } from "../../lib/phieu";

export default function LoiGiaiBuoc({ bai }: { bai: BaiTinh }) {
  return (
    <ol className="lt-buoc">
      {bai.loiGiai.buoc.length === 0 && <li>{t("Chưa có lời giải từng bước.")}</li>}
      {bai.loiGiai.buoc.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ol>
  );
}
