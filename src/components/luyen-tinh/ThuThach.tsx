import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Clock, RotateCcw, Swords, Trophy, XCircle } from "lucide-react";
import { t, t2 } from "../../lib/chu";
import { chucMung } from "../../lib/vui-bus";
import { chamDapAn, dinhDang, nhomCuaDang, TAT_CA_DANG, taoBai } from "../../lib/phieu";
import type { BaiTinh, Dang } from "../../lib/phieu";
import type { Store } from "../../state/useStore";
import { cacNhom, giay, tenNhom, type KieuTraLoi } from "./chung";
import { GhiLoi } from "../SoLoi";
import { canLamLai } from "../../lib/lam-lai";
import { todayISO } from "../../lib/srs";
import LoiGiaiBuoc, { cacGoiY } from "./LoiGiaiBuoc";
import TraLoi, { type BaiNop } from "./TraLoi";

const SO_BAI = 5;
const MS_BAI = 3 * 60 * 1000;
const MS_TONG = SO_BAI * MS_BAI;

interface KetBai {
  bai: BaiTinh;
  nhap: BaiNop | null; // null = không kịp trả lời
  dung: boolean;
  coGoiY?: boolean;
}

/** Chọn 5 dạng khác nhau nếu đủ; thiếu thì lặp vòng. */
function chonDang(pool: Dang[]): Dang[] {
  const tron = [...pool].sort(() => Math.random() - 0.5);
  const ra: Dang[] = [];
  for (let i = 0; i < SO_BAI && tron.length; i++) ra.push(tron[i % tron.length]!);
  return ra;
}

export default function ThuThach({ store, kieu, onThoat }: { store: Store; kieu: KieuTraLoi; onThoat: () => void }) {
  const [pham, setPham] = useState("all");
  const [bai, setBai] = useState<BaiTinh[] | null>(null);
  const [ket, setKet] = useState<KetBai[]>([]);
  const [xong, setXong] = useState(false);
  const [batDau, setBatDau] = useState(0);
  const [batDauBai, setBatDauBai] = useState(0);
  const [, setNhip] = useState(0);
  const guiXong = useRef(false);
  const nhom = useMemo(() => cacNhom(), []);

  const bat = () => {
    const pool = pham === "all" ? TAT_CA_DANG : TAT_CA_DANG.filter((d) => nhomCuaDang(d) === pham);
    if (pool.length === 0) return;
    const ds = chonDang(pool).map((d) => taoBai(d, undefined, kieu === "trac"));
    datBuoc(0); datGiai(false);
    setBai(ds);
    setKet([]);
    setXong(false);
    guiXong.current = false;
    const now = Date.now();
    setBatDau(now);
    setBatDauBai(now);
  };

  const idx = ket.length;
  const cur = bai && !xong ? bai[idx] : undefined;

  const [buoc, datBuoc] = useState(0);
  const [giai, datGiai] = useState(false);
  const goiY = cur ? cacGoiY(cur) : [];
  const khoa = cur && !buoc && !giai && canLamLai(store.data!, todayISO()).includes(cur.dang.id);
  const daCham = useRef(new WeakSet<BaiTinh>());
  const ghi = (b: BaiTinh, nhap: BaiNop | null) => {
    if (daCham.current.has(b)) return;
    daCham.current.add(b);
    const coGoiY = buoc > 0 || giai;
    datBuoc(0); datGiai(false);
    let dung = false;
    if (nhap) {
      dung = b.phuongAn && kieu === "trac" ? nhap.viTri === b.phuongAn.dung : chamDapAn(b.loiGiai, nhap.nhap, b.dang.saiSo);
      store.ghiLuyenTinh(b.dang.id, dung, coGoiY);
    }
    const moi = [...ket, { bai: b, nhap, dung, coGoiY }];
    setKet(moi);
    setBatDauBai(Date.now());
    if (moi.length >= SO_BAI) setXong(true);
  };

  // Nhịp đồng hồ; hết giờ bài hoặc hết giờ tổng thì tự chuyển.
  useEffect(() => {
    if (!cur) return;
    const h = setInterval(() => {
      setNhip((n) => n + 1);
      const now = Date.now();
      if (now - batDau >= MS_TONG) {
        if (daCham.current.has(cur)) return;
        daCham.current.add(cur);
        // hết giờ tổng: các bài còn lại tính là chưa làm
        setKet((k) => [...k, ...(bai ?? []).slice(k.length).map((b) => ({ bai: b, nhap: null, dung: false }))]);
        setXong(true);
      } else if (now - batDauBai >= MS_BAI) {
        ghi(cur, null);
      }
    }, 250);
    return () => clearInterval(h);
  });

  const soDung = ket.filter((k) => k.dung).length;
  const xp = ket.reduce((s, k) => s + (k.nhap ? (k.dung ? k.coGoiY ? 7 : 12 : 3) : 0), 0);

  useEffect(() => {
    if (xong && !guiXong.current) {
      guiXong.current = true;
      chucMung({ loai: "thu-thach", xp, tieuDe: t2("Xong thử thách: {d}/{n}", { d: soDung, n: SO_BAI }) });
    }
  }, [xong, xp, soDung]);

  if (!bai) {
    return (
      <div className="card lt-the">
        <div className="lt-the-ten"><Swords size={18} /> {t("Thử thách 5 bài")}</div>
        <p className="lt-ghi-chu">{t("5 bài ngẫu nhiên, mỗi bài 3 phút, tổng 15 phút. Tự làm đúng +12 XP, đúng có trợ giúp +7 XP, sai +3 XP.")}</p>
        <div className="chip-row">
          <button type="button" className={"chip" + (pham === "all" ? " on" : "")} onClick={() => setPham("all")}>{t("Tất cả")}</button>
          {nhom.map((n) => (
            <button key={n} type="button" className={"chip" + (pham === n ? " on" : "")} onClick={() => setPham(n)}>
              {t(tenNhom(n).chinh)}
            </button>
          ))}
        </div>
        {TAT_CA_DANG.length === 0 && <div className="lt-trong">{t("Các dạng bài đang được nạp…")}</div>}
        <div className="btn-row">
          <button type="button" className="btn primary" disabled={TAT_CA_DANG.length === 0} onClick={bat}>{t("Bắt đầu")}</button>
          <button type="button" className="btn ghost" onClick={onThoat}>{t("Quay lại luyện tự do")}</button>
        </div>
      </div>
    );
  }

  if (xong) {
    const tong = Math.min(Date.now() - batDau, MS_TONG);
    return (
      <div className="card lt-the">
        <div className="lt-the-ten"><Trophy size={18} /> {t2("Kết quả: {d}/{n} bài đúng", { d: soDung, n: SO_BAI })}</div>
        <div className="lt-tong-ket">
          <span><Clock size={14} /> {giay(tong)}</span>
          <span>{t2("+{x} XP", { x: xp })}</span>
        </div>
        <div className="lt-kq-ds">
          {ket.map((k, i) => (
            <details key={i} className={"lt-kq " + (k.dung ? "dung" : "sai")}>
              <summary>
                {k.dung ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                <span className="lt-kq-ten">{i + 1}. {k.bai.dang.ten}</span>
                <span className="lt-kq-da">
                  {k.nhap ? "" : t("Hết giờ") + " · "}
                  {dinhDang(k.bai.loiGiai.dapAn, k.bai.loiGiai.donVi, k.bai.phuongAn?.chuSo)}
                </span>
              </summary>
              <div className="lt-de" lang="ja">{k.bai.de.ja}</div>
              {k.nhap && (!k.dung || k.coGoiY) && <GhiLoi store={store} dangId={k.bai.dang.id} />}
              <LoiGiaiBuoc bai={k.bai} />
            </details>
          ))}
        </div>
        <div className="btn-row">
          <button type="button" className="btn primary" onClick={() => setBai(null)}>
            <RotateCcw size={15} /> {t("Làm lại")}
          </button>
          <button type="button" className="btn ghost" onClick={onThoat}>{t("Quay lại luyện tự do")}</button>
        </div>
      </div>
    );
  }

  const conBai = Math.max(0, MS_BAI - (Date.now() - batDauBai));
  const conTong = Math.max(0, MS_TONG - (Date.now() - batDau));
  const kieuDung: KieuTraLoi = kieu === "trac" && cur?.phuongAn ? "trac" : "nhap";
  return (
    <div className="card lt-the">
      <div className="lt-the-dau">
        <div className="lt-the-ten">{t2("Bài {i}/{n}", { i: idx + 1, n: SO_BAI })} · {cur?.dang.ten}</div>
        <div className="lt-dong-ho"><Clock size={14} /> {giay(conBai)} <small>/ {giay(conTong)}</small></div>
      </div>
      <div className="lt-thanh"><div className={"lt-thanh-tien" + (conBai < 30000 ? " gap" : "")} style={{ width: `${(conBai / MS_BAI) * 100}%` }} /></div>
      {cur && (
        <>
          <div className="lt-de" lang="ja">{cur.de.ja}</div>
          <TraLoi bai={cur} kieu={kieuDung} onNop={(n) => ghi(cur, n)} />
          {khoa ? <div className="lt-ghi-chu">
            {t("Tự làm trước — nộp xong mới mở gợi ý")}{" "}
            <button className="btn xs ghost" onClick={() => goiY.length ? datBuoc(1) : datGiai(true)}>{t("Vẫn mở gợi ý")}</button>
          </div> : giai ? <LoiGiaiBuoc bai={cur} /> : <>
            {buoc > 0 && <ol className="lt-buoc">{goiY.slice(0, buoc).map((s,i) => <li key={i}>{s}</li>)}</ol>}
            <div className="btn-row">
              {buoc < goiY.length && <button className="btn" onClick={() => datBuoc(buoc + 1)}>
                {buoc ? t("Gợi ý tiếp") : t("Gợi ý từng bước")}
              </button>}
              <button className="btn" onClick={() => datGiai(true)}>{t("Xem lời giải")}</button>
            </div>
          </>}
        </>
      )}
    </div>
  );
}
