/** Màn "Luyện tính": phiếu đổi số, mỗi dạng bài sinh vô số bài mới, đáp án do code tính. */
import { useEffect, useMemo, useState } from "react";
import { Calculator, Swords } from "lucide-react";
import { t } from "../lib/chu";
import { ngheDiToi } from "../lib/vui-bus";
import { dangCua, dangTheoId, nhomCuaDang, TAT_CA_DANG } from "../lib/phieu";
import type { Dang } from "../lib/phieu";
import type { Store } from "../state/useStore";
import DanhSachDang from "../components/luyen-tinh/DanhSachDang";
import TheBai from "../components/luyen-tinh/TheBai";
import ThuThach from "../components/luyen-tinh/ThuThach";
import { dangNgauNhien, docKieu, type KieuTraLoi } from "../components/luyen-tinh/chung";
import "../styles/luyen-tinh.css";

export default function LuyenTinh({ store }: { store: Store }) {
  const [dangId, setDangId] = useState<string | null>(null);
  const [kieu, setKieu] = useState<KieuTraLoi>(docKieu);
  const [thuThach, setThuThach] = useState(false);

  // Mở sẵn dạng đầu tiên khi danh sách đã nạp.
  useEffect(() => {
    if (!dangId && TAT_CA_DANG.length > 0) setDangId(TAT_CA_DANG[0]!.id);
  }, [dangId]);

  useEffect(
    () =>
      ngheDiToi((d) => {
        if (d.tab !== "luyenTinh") return;
        if (d.dang && dangTheoId.has(d.dang)) {
          setDangId(d.dang);
          setThuThach(false);
        } else if (d.muc) {
          const ds = dangCua(d.muc);
          if (ds[0]) {
            setDangId(ds[0].id);
            setThuThach(false);
          }
        }
      }, "luyenTinh"),
    [],
  );

  const dang: Dang | undefined = dangId ? dangTheoId.get(dangId) : undefined;
  const thongKe = store.data?.luyenTinh ?? {};
  const cungNhom = useMemo(() => (dang ? dangCua(nhomCuaDang(dang)) : []), [dang]);

  const dangKhac = () => {
    const d = dangNgauNhien(cungNhom, dang?.id);
    if (d) setDangId(d.id);
  };

  return (
    <div className="view lt-man">
      <div className="lt-tieu-de">
        <h2><Calculator size={20} /> {t("Luyện tính")}</h2>
        <button type="button" className={"btn" + (thuThach ? " chosen" : "")} onClick={() => setThuThach((v) => !v)}>
          <Swords size={15} /> {t("Thử thách 5 bài")}
        </button>
      </div>
      <div className="lt-luoi">
        <aside className="lt-trai">
          <DanhSachDang
            dangId={dangId}
            thongKe={thongKe}
            onChon={(d) => {
              setDangId(d.id);
              setThuThach(false);
            }}
          />
        </aside>
        <main className="lt-phai">
          {thuThach ? (
            <ThuThach store={store} kieu={kieu} onThoat={() => setThuThach(false)} />
          ) : dang ? (
            <TheBai key={dang.id} dang={dang} store={store} kieu={kieu} setKieu={setKieu} onDangKhac={dangKhac} />
          ) : (
            <div className="card lt-trong">{t("Các dạng bài đang được nạp…")}</div>
          )}
        </main>
      </div>
    </div>
  );
}
