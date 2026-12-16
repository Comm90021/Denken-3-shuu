import { useMemo, useState } from "react";
import { Medal, Search } from "lucide-react";
import { t, t2 } from "../../lib/chu";
import { timMuc } from "../../lib/hoc";
import { nhomCuaDang, TAT_CA_DANG } from "../../lib/phieu";
import type { Dang } from "../../lib/phieu";
import type { LuyenTinhDang } from "../../lib/types";
import { cacNhom, huyChuong, tenNhom, tiLeDung } from "./chung";

function tenMuc(d: Dang): string {
  if (d.muc.startsWith("GOC")) return t("Nền tảng");
  const m = timMuc(d.muc);
  return m ? `${m.so} ${m.ja}` : d.muc;
}

export default function DanhSachDang({
  dangId,
  denHan,
  thongKe,
  onChon,
}: {
  dangId: string | null;
  denHan: string[];
  thongKe: Record<string, LuyenTinhDang>;
  onChon: (d: Dang) => void;
}) {
  const [tim, setTim] = useState("");
  const nhom = useMemo(() => cacNhom(), []);
  const q = tim.trim().toLowerCase();

  if (TAT_CA_DANG.length === 0) {
    return <div className="lt-trong">{t("Các dạng bài đang được nạp…")}</div>;
  }

  return (
    <div className="lt-ds">
      <label className="lt-tim">
        <Search size={15} />
        <input
          className="lt-tim-o"
          placeholder={t("Tìm theo tên dạng")}
          value={tim}
          onChange={(e) => setTim(e.target.value)}
        />
      </label>
      <div className="lt-ds-cuon">
        {nhom.map((n) => {
          const ds = TAT_CA_DANG.filter(
            (d) => nhomCuaDang(d) === n && (!q || d.ten.toLowerCase().includes(q) || d.id.toLowerCase().includes(q)),
          );
          if (ds.length === 0) return null;
          const ten = tenNhom(n);
          return (
            <section key={n} className="lt-nhom">
              <h3 className="lt-nhom-ten">
                {t(ten.chinh)} {ten.phu && <small>{ten.phu}</small>}
              </h3>
              {ds.map((d) => {
                const s = thongKe[d.id];
                const huy = huyChuong(s);
                return (
                  <button
                    key={d.id}
                    type="button"
                    className={"lt-dang" + (d.id === dangId ? " dang-chon" : "")}
                    onClick={() => onChon(d)}
                  >
                    <span className="lt-dang-ten">{d.ten} {denHan.includes(d.id) && <small className="pill wrong">{t("Làm lại")}</small>}</span>
                    <span className="lt-dang-muc">{tenMuc(d)}</span>
                    <span className="lt-dang-tk">
                      {s && s.lam > 0
                        ? t2("{lam} bài, {tl}% đúng", { lam: s.lam, tl: tiLeDung(s) })
                        : t("Chưa làm")}
                      {s && s.chuoi > 0 && <b> {t2("chuỗi {n}", { n: s.chuoi })}</b>}
                    </span>
                    {huy && <Medal size={16} className={"lt-huy " + huy} />}
                  </button>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
}
