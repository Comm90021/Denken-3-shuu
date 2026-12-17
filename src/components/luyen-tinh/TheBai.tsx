import { useMemo, useRef, useState } from "react";
import { GhiLoi } from "../SoLoi";
import { Eye, EyeOff, Languages, Shapes, ListChecks, PenLine, Shuffle, Sparkles, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { t, t2 } from "../../lib/chu";
import { chucMung } from "../../lib/vui-bus";
import { chamDapAn, dinhDang, taoBai } from "../../lib/phieu";
import type { Dang } from "../../lib/phieu";
import { hatGiongMoi } from "../../lib/phieu/khung";
import type { Store } from "../../state/useStore";
import { docXemHinh, ghiKieu, ghiXemHinh, type KieuTraLoi } from "./chung";
import HinhBai from "./HinhBai";
import LoiGiaiBuoc, { cacGoiY } from "./LoiGiaiBuoc";
import TraLoi, { type BaiNop } from "./TraLoi";

export default function TheBai({
  dang,
  store,
  kieu,
  setKieu,
  onDangKhac,
  denHan,
  hatBanDau,
}: {
  dang: Dang;
  store: Store;
  kieu: KieuTraLoi;
  setKieu: (k: KieuTraLoi) => void;
  onDangKhac: () => void;
  denHan: boolean;
  hatBanDau?: number;
}) {
  // Mỗi dạng một hạt giống; đổi dạng thì bốc hạt mới (hoặc dùng hạt được truyền vào).
  const [seed, setSeed] = useState<{ id: string; v: number }>({ id: dang.id, v: hatBanDau ?? hatGiongMoi() });
  const seedHienTai = seed.id === dang.id ? seed.v : (hatBanDau ?? hatGiongMoi());
  if (seed.id !== dang.id) setSeed({ id: dang.id, v: seedHienTai });

  const [nop, setNop] = useState<(BaiNop & { dung: boolean; khoaSeed: number }) | null>(null);
  const [hienVi, setHienVi] = useState(false);
  const [hienGiai, setHienGiai] = useState(false);
  const [troGiup, setTroGiup] = useState<{id:string; seed:number; so:number} | null>(null);

  const [xemHinh, setXemHinh] = useState<boolean>(docXemHinh);
  const maBaiGiang = dang.id.split(".")[0] ?? "";
  const coHinh = maBaiGiang.startsWith("GOC-") || maBaiGiang.startsWith("KIKAI-");

  const bai = useMemo(() => {
    try {
      return taoBai(dang, seedHienTai, kieu === "trac");
    } catch {
      return null;
    }
  }, [dang, seedHienTai, kieu]);

  const daNop = nop && bai && nop.khoaSeed === bai.seed ? nop : null;
  const goiY = bai ? cacGoiY(bai) : [];
  const nho = troGiup?.id === dang.id && troGiup.seed === seedHienTai ? troGiup : null;

  const baiMoi = () => {
    setSeed({ id: dang.id, v: hatGiongMoi() });
    setNop(null);
    setHienGiai(false);
    setHienVi(false);
    setTroGiup(null);
  };

  const daGhi = useRef<string>("");
  const chamVaGhi = (n: BaiNop) => {
    if (!bai || daNop) return;
    const khoa = dang.id + ":" + bai.seed;
    if (daGhi.current === khoa) return;
    daGhi.current = khoa;
    let dung: boolean;
    if (bai.phuongAn && kieu === "trac") dung = n.viTri === bai.phuongAn.dung;
    else dung = chamDapAn(bai.loiGiai, n.nhap, dang.saiSo);
    setNop({ ...n, dung, khoaSeed: bai.seed });
    store.ghiLuyenTinh(dang.id, dung, !!nho);
    if (dung) chucMung({ loai: "tinh-dung", xp: nho ? 7 : 12, tieuDe: t("Chính xác!") });
    else chucMung({ loai: "tinh-sai", xp: 3 });
  };

  if (!bai) {
    return (
      <div className="card lt-the">
        <p>{t("Không sinh được bài cho dạng này.")}</p>
        <button className="btn" onClick={baiMoi}>{t("Thử lại")}</button>
      </div>
    );
  }

  const khoa = denHan && !daNop && !nho;
  const kieuDung: KieuTraLoi = kieu === "trac" && bai.phuongAn ? "trac" : "nhap";

  return (
    <div className={"card lt-the" + (daNop ? (daNop.dung ? " ket-dung" : " ket-sai") : "")}>
      <div className="lt-the-dau">
        <div className="lt-the-ten">{dang.ten}</div>
        <div className="lt-cong-tac" role="group" aria-label={t("Cách trả lời")}>
          <button type="button" disabled={!!daNop} className={"chip" + (kieu === "nhap" ? " on" : "")} onClick={() => { setKieu("nhap"); ghiKieu("nhap"); }}>
            <PenLine size={14} /> {t("Tự nhập")}
          </button>
          <button type="button" disabled={!!daNop} className={"chip" + (kieu === "trac" ? " on" : "")} onClick={() => { setKieu("trac"); ghiKieu("trac"); }}>
            <ListChecks size={14} /> {t("Trắc nghiệm 5 phương án")}
          </button>
        </div>
      </div>

      <div className="lt-de" lang="ja">{bai.de.ja}</div>
      <button type="button" className="btn xs ghost" onClick={() => setHienVi((v) => !v)}>
        <Languages size={14} /> {hienVi ? t("Ẩn tiếng Việt") : t("Xem tiếng Việt")}
      </button>
      {hienVi && <div className="lt-de-vi">{bai.de.vi}</div>}
      {coHinh && (
        <button type="button" className={"btn xs ghost" + (xemHinh ? " on" : "")} aria-pressed={xemHinh} onClick={() => { const v = !xemHinh; setXemHinh(v); ghiXemHinh(v); }}>
          <Shapes size={14} /> {xemHinh ? t("Ẩn mạch") : t("Xem mạch")}
        </button>
      )}
      {coHinh && xemHinh && <HinhBai maBai={maBaiGiang} />}
      {kieu === "trac" && !bai.phuongAn && (
        <div className="lt-ghi-chu">{t("Dạng này chưa có phương án, hãy tự nhập đáp án.")}</div>
      )}

      <TraLoi bai={bai} kieu={kieuDung} daNop={daNop ?? undefined} onNop={chamVaGhi} />

      {daNop && (
        <div className={"lt-phan-hoi " + (daNop.dung ? "dung" : "sai")} role="status">
          {daNop.dung ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
          <div>
            <b>{daNop.dung ? t("Chính xác!") : t("Chưa đúng")}</b>
            {!daNop.dung && (
              <div>
                {t("Đáp án đúng")}: <b>{dinhDang(bai.loiGiai.dapAn, bai.loiGiai.donVi, bai.phuongAn?.chuSo)}</b>
              </div>
            )}
          </div>
          {daNop.dung && <Sparkles size={18} className="lt-lap-lanh" />}
        </div>
      )}

      {daNop && (!daNop.dung || nho) && <GhiLoi store={store} dangId={dang.id} />}
      {khoa && <div className="lt-ghi-chu">
        {t("Tự làm trước — nộp xong mới mở gợi ý")}{" "}
        <button className="btn xs ghost" onClick={() => {
          setTroGiup({ id: dang.id, seed: seedHienTai, so: goiY.length ? 1 : 0 });
          if (!goiY.length) setHienGiai(true);
        }}>{t("Vẫn mở gợi ý")}</button>
      </div>}
      {nho && <div className="lt-ghi-chu" role="status">
        {nho.so > 0 && <ol className="lt-buoc">{goiY.slice(0,nho.so).map((s,i) => <li key={i}>{s}</li>)}</ol>}
        {t("Lượt có trợ giúp. Sau khi nộp, bạn sẽ được hẹn tự làm lại vào ngày mai.")}
      </div>}
      <div className="btn-row lt-hanh-dong">
        {!daNop && !hienGiai && (nho?.so ?? 0) < goiY.length && (
          <button type="button" className="btn" disabled={khoa} onClick={() => setTroGiup({id:dang.id,seed:seedHienTai,so:(nho?.so ?? 0)+1})}>
            {nho?.so ? t("Gợi ý tiếp") : t("Gợi ý từng bước")}
          </button>
        )}
        <button type="button" className="btn" disabled={khoa} onClick={() => {
          if (!daNop && !nho) setTroGiup({id:dang.id,seed:seedHienTai,so:0});
          setHienGiai((v) => !v);
        }}>
          {hienGiai ? <EyeOff size={15} /> : <Eye size={15} />} {hienGiai ? t("Ẩn lời giải") : t("Xem lời giải")}
        </button>
        <button type="button" className="btn primary" onClick={baiMoi}>
          <RefreshCw size={15} /> {nho || (daNop && !daNop.dung) ? t("Đổi số, làm lại") : t("Bài khác")}
        </button>
        <button type="button" className="btn" onClick={onDangKhac}>
          <Shuffle size={15} /> {t("Dạng khác ngẫu nhiên")}
        </button>
      </div>

      {hienGiai && <LoiGiaiBuoc bai={bai} />}

      <div className="lt-meta">
        {t2("Mã dạng {id}", { id: dang.id })} · {t2("seed {s}", { s: bai.seed })} ·{" "}
        {t2("sai số cho phép {p}%", { p: +(dang.saiSo * 100).toFixed(2) })}
      </div>
    </div>
  );
}
