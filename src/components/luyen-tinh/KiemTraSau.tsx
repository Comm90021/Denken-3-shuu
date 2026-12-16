import { useRef, useState } from "react";
import { subjectName } from "../../lib/catalog";
import { t, t2 } from "../../lib/chu";
import { HOC, MON_THU_TU, moTrangSach, timMuc } from "../../lib/hoc";
import { chonSau, type CauKiemTra } from "../../lib/kiem-tra-6";
import { goiYBuoi } from "../../lib/on-hom-nay";
import { chamDapAn, dinhDang } from "../../lib/phieu";
import { todayISO } from "../../lib/srs";
import type { SubjectKey } from "../../lib/types";
import { chucMung, diToi, moBaiGiang } from "../../lib/vui-bus";
import { platform } from "../../platform";
import type { Store } from "../../state/useStore";
import { GhiLoi, useChamCau } from "../SoLoi";
import { ChonDapAn } from "../ChonDapAn";
import type { KieuTraLoi } from "./chung";
import LoiGiaiBuoc from "./LoiGiaiBuoc";
import TraLoi, { type BaiNop } from "./TraLoi";

interface Props {
  store: Store;
  mon: SubjectKey;
  kieu: KieuTraLoi;
  doiMon(mon: SubjectKey): void;
  thoat(): void;
}

export default function KiemTraSau({ store, mon, kieu, doiMon, thoat }: Props) {
  const data = store.data!;
  // Chốt cả sáu câu khi vào màn. Chấm từng câu không bốc lại đề.
  const [ds] = useState(() => chonSau(data, mon, todayISO(), kieu === "trac", Math.random));
  const [ket, setKet] = useState<boolean[]>([]);
  const [i, setI] = useState(0);
  const [nop, setNop] = useState<(BaiNop & { dung: boolean })>();
  const [phien] = useState(() => Symbol());
  const { cham, tuyChon } = useChamCau(store, phien);
  const daCham = useRef(new Set<number>());
  const cau = ds[i];
  const tong = ket.filter(Boolean).length;
  const goiY = !ds.length && goiYBuoi(data.hocSach, undefined, { mon });
  const buoi = goiY && (goiY.canTruoc ?? goiY.buoi);

  function ghi(dung: boolean, baiNop?: BaiNop) {
    if (!cau || daCham.current.has(i)) return;
    daCham.current.add(i);
    if (cau.loai === "de") cham(cau.cau.id, dung ? "correct" : "wrong");
    else store.ghiLuyenTinh(cau.id, dung, false);
    if (baiNop) setNop({ ...baiNop, dung });
    setKet([...ket, dung]);
  }

  function tiep() {
    if (i === 5 && tong === 6) chucMung({ loai: "thu-thach", tieuDe: t("Đúng cả 6 câu!") });
    setNop(undefined);
    setI(i + 1);
  }

  return (
    <div className="view lt-man lt-kiem-tra">
      <div className="lt-tieu-de">
        <h2>{t("Kiểm tra 6 câu")}</h2>
        <button className="btn" onClick={thoat}>{t("Quay lại")}</button>
      </div>
      <div className="chip-row">
        {MON_THU_TU.map((m) => <button key={m} className={"chip" + (m === mon ? " on" : "")}
          aria-pressed={m === mon} onClick={() => { if (m !== mon) doiMon(m); }}>{subjectName(m)}</button>)}
      </div>
      {!ds.length ? (
        <div className="card lt-the">
          <strong>{t2("Chưa đủ dạng đã học cho {mon}", { mon: subjectName(mon) })}</strong>
          {buoi && <button className="btn primary" onClick={() => diToi({ tab: "hocSach", buoi: buoi.ma })}>
            {t2("Về buổi {a}", { a: buoi.ma })}
          </button>}
        </div>
      ) : cau ? (
        <section key={i} className="card lt-the">
          <div className="lt-the-ten">{i + 1}/6 · {cau.ten}</div>
          {cau.loai === "tinh" ? <>
            <div className="lt-de" lang="ja">{cau.bai.de.ja}</div>
            <div className="lt-de-vi">{cau.bai.de.vi}</div>
            <TraLoi bai={cau.bai} kieu={kieu} daNop={nop} onNop={(n) => {
              const b = cau.bai;
              ghi(b.phuongAn ? n.viTri === b.phuongAn.dung : chamDapAn(b.loiGiai, n.nhap, b.dang.saiSo), n);
            }} />
            {nop && <>
              <strong className={"graded-note " + (nop.dung ? "dung" : "sai")}>
                {nop.dung ? t("Đúng") : t("Sai")} · {dinhDang(cau.bai.loiGiai.dapAn, cau.bai.loiGiai.donVi, cau.bai.phuongAn?.chuSo)}
              </strong>
              {!nop.dung && <GhiLoi store={store} dangId={cau.id} />}
              <LoiGiaiBuoc bai={cau.bai} />
            </>}
          </> : <>
            <div className="lt-de">{cau.cau.exam} · {cau.cau.question} · {cau.cau.name}</div>
            <button className="btn" onClick={() => void platform.openExternal(cau.cau.url)}>{t("Mở đề")} · denken-ou</button>
            {tuyChon(cau.cau.id, ket[i] === undefined ? undefined : ket[i] ? "correct" : "wrong")}
            {/* Chấm xong là hiện đáp án đúng nên không cho chọn lại, giống màn Ôn tập. */}
            <ChonDapAn item={cau.cau} onCham={(k) => ghi(k === "correct")} />
          </>}
          {ket[i] !== undefined && <button className="btn primary" onClick={tiep}>
            {i === 5 ? t("Xem kết quả") : t("Câu tiếp theo")}
          </button>}
        </section>
      ) : <>
        <h3>{t("Kết quả")} · {tong}/6</h3>
        {ds.slice(0, 3).map((c, j) => <KetQua key={c.id} cau={c} store={store} diem={Number(ket[j]) + Number(ket[j + 3])} />)}
        <button className="btn" onClick={() => doiMon(mon)}>{t("Làm lại")}</button>
      </>}
    </div>
  );
}

function KetQua({ cau, diem, store }: { cau: CauKiemTra; diem: number; store: Store }) {
  const [loi, setLoi] = useState("");
  // Dạng nền không có sách riêng. Tìm mục đầu tiên dùng bài giảng đó.
  // Riêng GOC-09 ghi KIKAI_JP 116–118 trong bài giảng, không có liên kết ngược.
  const muc = timMuc(cau.muc === "GOC-09" ? "KIKAI-2-6" : cau.muc)
    ?? HOC.muc.find((m) => m.ghiChu === cau.muc);
  const bai = cau.muc.startsWith("GOC") ? cau.muc : muc?.ghiChu;
  return (
    <section className="card lt-the">
      <div className="lt-the-ten">{cau.ten} · {diem}/2 · {diem === 2 ? t("Chắc") : diem ? t("Cần ôn") : t("Yếu")}</div>
      <div className="btn-row">
        <button className="btn primary sm" onClick={() => diToi(cau.loai === "tinh"
          ? { tab: "luyenTinh", dang: cau.id }
          : { tab: "browse", muc: cau.muc, dang: cau.id })}>{t("Luyện dạng này")}</button>
        {muc && <button className="btn sm" onClick={async () => {
          const r = await moTrangSach(store.data!.settings, muc.mon, "jp", muc.tu);
          setLoi(r.ok ? "" : r.error || t("Không mở được sách."));
        }}>{t("Mở trang sách")} · {muc.tu}</button>}
        {bai && <button className="btn sm" onClick={() => moBaiGiang(bai)}>{t("Mở bài giảng")}</button>}
      </div>
      {loi && <div role="alert">{loi}</div>}
    </section>
  );
}
