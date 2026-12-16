/** Thẻ thi tháng: kỳ gần nhất chưa qua + các kỳ đã có điểm. */
import { useMemo, useState } from "react";
import { CalendarCheck, ChevronDown } from "lucide-react";

import "../../styles/vui.css";
import { diToi } from "../../lib/vui-bus";
import { subjectName } from "../../lib/catalog";
import { t, t2 } from "../../lib/chu";
import { HOC, tienDoMon } from "../../lib/hoc";
import { daysBetween, todayISO } from "../../lib/srs";
import type { AppData } from "../../lib/types";

function ngayNgan(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

export default function TheThiThang({ data }: { data: AppData }) {
  const [goiY, setGoiY] = useState(false);
  const hom = todayISO();
  const { sapToi, daCo } = useMemo(() => {
    const ds = (data.thiThang ?? []).filter((k) => !k.daXoa);
    const sap = ds.filter((k) => k.den >= hom).sort((a, b) => a.tu.localeCompare(b.tu))[0];
    const co = ds.filter((k) => k.diem !== null).sort((a, b) => b.den.localeCompare(a.den));
    return { sapToi: sap, daCo: co };
  }, [data.thiThang, hom]);

  let dong: string | null = null;
  let tien = { xong: 0, tong: 0 };
  if (sapToi) {
    const a = daysBetween(hom, sapToi.tu);
    const b = daysBetween(hom, sapToi.den);
    dong =
      sapToi.tu === sapToi.den
        ? t2("còn {n} ngày", { n: b })
        : a <= 0
          ? t2("đang trong khoảng thi, hạn cuối còn {n} ngày", { n: b })
          : t2("còn {a}–{b} ngày", { a, b });
    if (sapToi.tu === sapToi.den && b === 0) dong = t("thi hôm nay");
    tien = tienDoMon(data.hocSach, sapToi.mon);
  }
  const goiYMon = sapToi ? HOC.goiYThi[sapToi.mon] : undefined;

  return (
    <section className="vui-the">
      <div className="vui-the-dau">
        <span className="vui-eyebrow">
          <CalendarCheck size={12} strokeWidth={2.2} /> {t("Thi tháng")}
        </span>
        {sapToi && <span className="vui-the-phai">≥ {sapToi.nguong}%</span>}
      </div>
      {sapToi ? (
        <>
          <div className="vui-thi-ten">
            <span className="ja">{subjectName(sapToi.mon)}</span>
            {(() => {
              // Phạm vi thường đã có sẵn tên môn ("機械 (dự kiến cả quyển)"): bỏ đi cho khỏi lặp.
              const conLai = sapToi.phamVi.replace(subjectName(sapToi.mon), "").trim();
              return conLai ? (conLai.startsWith("(") ? " " : " · ") + conLai : "";
            })()}
          </div>
          <div className="vui-nho">
            {sapToi.tu === sapToi.den
              ? ngayNgan(sapToi.tu)
              : `${ngayNgan(sapToi.tu)} – ${ngayNgan(sapToi.den)}`}{" "}
            · <b>{dong}</b>
          </div>
          <div className="vui-nv-thanh vui-thi-thanh" title={`${tien.xong}/${tien.tong}`}>
            <i style={{ width: `${tien.tong ? Math.round((tien.xong / tien.tong) * 100) : 0}%` }} />
          </div>
          <div className="vui-nho">{t2("Đã học {xong}/{tong} buổi của môn này", { xong: tien.xong, tong: tien.tong })}</div>
          <button className="btn xs lt-thi-sau" style={{ marginTop: 6 }} onClick={() => diToi({ tab: "luyenTinh", kiemTra: sapToi.mon })}>
            {t2("Kiểm tra 6 câu {mon}", { mon: subjectName(sapToi.mon) })}
          </button>
          {goiYMon && (
            <>
              <button className="vui-lien-ket" onClick={() => setGoiY(!goiY)}>
                {t("Gợi ý ôn")} <ChevronDown size={12} className={goiY ? "vui-xoay" : ""} />
              </button>
              {goiY && <p className="vui-goi-y">{goiYMon}</p>}
            </>
          )}
        </>
      ) : (
        <p className="vui-nho">{t("Chưa có kỳ thi tháng nào sắp tới. Thêm lịch thi trong Cài đặt nhé.")}</p>
      )}
      {daCo.length > 0 && (
        <ul className="vui-diem">
          {daCo.slice(0, 4).map((k) => (
            <li key={k.id}>
              <span>
                {ngayNgan(k.den)} <span className="ja">{subjectName(k.mon)}</span> {k.phamVi.replace(subjectName(k.mon), "").trim()}
              </span>
              <b className={(k.diem ?? 0) >= k.nguong ? "vui-dat" : "vui-chua"}>{k.diem}/100</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
