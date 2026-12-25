import { openDesk } from "./sotay/Host";
import { platform } from "../platform";
import { useRef, useState } from "react";
import { coDapAn } from "./ChonDapAn";
import { itemById, subjectName } from "../lib/catalog";
import { t, t2 } from "../lib/chu";
import { moTrongApp } from "../lib/doc-nhanh";
import { HOC, MON_THU_TU } from "../lib/hoc";
import { dangTheoId } from "../lib/phieu";
import { locSoLoi, NHAN_LOAI_LOI, soLoiDangMo, tongHopLoai, viTriTuCau, viTriTuDang, type ViTri } from "../lib/so-loi";
import type { CatalogItem, LoaiLoi, SubjectKey } from "../lib/types";
import { diToi } from "../lib/vui-bus";
import type { Store } from "../state/useStore";
import "../styles/so-loi.css";

const cacLoai = Object.keys(NHAN_LOAI_LOI) as LoaiLoi[];

export function GhiLoi({ store, itemId, dangId, trang, dong }: {
  store: Store; itemId?: string; dangId?: string; trang?: ViTri; dong?(): void;
}) {
  const [loai, chon] = useState<LoaiLoi>();
  const [ghiChu, ghi] = useState("");
  const [id, daGhi] = useState("");
  if (id) return <div className="sl-dong sl-xong" role="status">
    {t("Đã ghi vào sổ lỗi")}
    <button className="btn xs" onClick={() => { store.xoaSoLoi(id); daGhi(""); }}>{t("Hoàn tác")}</button>
    {dong && <button className="btn xs" onClick={dong}>{t("Đóng")}</button>}
  </div>;
  function luu() {
    if (!loai) return;
    const viTri = itemId ? viTriTuCau(itemId) : dangId ? viTriTuDang(dangId) : trang;
    daGhi(store.themSoLoi({ ...viTri, itemId, dangId, loai, ghiChu: ghiChu.trim() }));
  }
  return <div className="sl-ghi">
    <div className="chip-row">
      <strong>{t("Lỗi gì?")}</strong>
      {cacLoai.map(k => <button key={k} className={"chip" + (k === loai ? " on" : "")}
        aria-pressed={k === loai} onClick={() => chon(k)}>{t(NHAN_LOAI_LOI[k])}</button>)}
    </div>
    <div className="sl-dong">
      <input className="input" placeholder={t("Ghi chú (không bắt buộc)")} value={ghiChu} onChange={e => ghi(e.target.value)} />
      <button className="btn sm primary" disabled={!loai} onClick={luu}>{t("Lưu")}</button>
      {dong && <button className="btn sm" onClick={dong}>{t("Huỷ")}</button>}
    </div>
  </div>;
}

export function GhiTrang({ store, trang }: { store: Store; trang: ViTri }) {
  const [mo, datMo] = useState(false);
  return <>
    <button className="sl-mo" aria-expanded={mo} onClick={() => datMo(!mo)}>{t("Ghi lỗi trang này")}</button>
    {mo && <div className="sl-hop card">
      <GhiLoi store={store} trang={trang} dong={() => datMo(false)} />
    </div>}
  </>;
}

// Giữ lựa chọn theo câu trong cùng phiên, kể cả khi sửa Đúng → Sai → Đúng.
export function useChamCau(store: Store, phien: symbol) {
  const [bo, dat] = useState<{ phien: symbol; co: Record<string, boolean> }>({ phien, co: {} });
  const co = bo.phien === phien ? bo.co : {};
  // Câu chọn đáp án hiện đáp án đúng ngay khi chấm. Chỉ lượt đầu trong phiên được
  // giữ ảnh chụp (để bật/tắt trợ giúp). Chọn lại sau đó, ví dụ quay lại câu cũ,
  // chỉ ghi như lượt lặp trong ngày, không sửa lượt đầu thành đúng.
  const tuDong = useRef({ phien, ids: new Set<string>() });
  function cham(id: string, kq: "correct" | "wrong") {
    if (tuDong.current.phien !== phien) tuDong.current = { phien, ids: new Set() };
    const item = itemById.get(id);
    if (item && coDapAn(item)) {
      if (tuDong.current.ids.has(id)) return store.review(id, kq, undefined, !!co[id]);
      tuDong.current.ids.add(id);
    }
    store.suaCham(id, kq, phien, !!co[id]);
  }
  function tuyChon(id: string, kq?: "correct" | "wrong", luyenThem = false) {
    const cuoi = store.data?.progress[id]?.history.at(-1);
    return <div key={id}>
      <label className="sl-dong">
        <input type="checkbox" className="sl-giup" checked={!!co[id]} onChange={e => {
          const bat = e.target.checked;
          dat({ phien, co: { ...co, [id]: bat } });
          if (!luyenThem && kq === "correct") store.doiTroGiup(id, phien, bat);
        }} />
        {t("Có xem gợi ý / lời giải trước khi làm")}
      </label>
      {(kq === "wrong" || (kq === "correct" && (luyenThem ? co[id] : cuoi?.troGiup))) && <GhiLoi store={store} itemId={id} />}
    </div>;
  }
  return { cham, tuyChon };
}

export function SoLoi({ store, lamLai }: { store: Store; lamLai(cau: CatalogItem): void }) {
  const data = store.data!;
  const [mon, chonMon] = useState<SubjectKey>();
  const [loai, chonLoai] = useState<LoaiLoi>();
  const [caDaSua, hien] = useState(false);
  const [loi, bao] = useState("");
  const mo = soLoiDangMo(data);
  const ds = locSoLoi(caDaSua ? data.soLoi ?? [] : mo, { mon, loai, caDaSua });
  if (caDaSua) ds.sort((a,b) => b.taoLuc.localeCompare(a.taoLuc));
  return <section className="card sl-so">
    <div className="chip-row">
      <strong>{t("Lỗi thường gặp")}</strong>
      {tongHopLoai(mo).map(x => <button className="chip" key={x.loai} onClick={() => chonLoai(x.loai)}>
        {t(NHAN_LOAI_LOI[x.loai])} · {x.so}
      </button>)}
      {!mo.length && t("Không còn lỗi cần chữa.")}
    </div>
    <div className="sl-dong">
      <select className="select" value={mon ?? ""} onChange={e => chonMon(e.target.value as SubjectKey || undefined)}>
        <option value="">{t("Tất cả môn")}</option>
        {MON_THU_TU.map(k => <option key={k} value={k}>{subjectName(k)}</option>)}
      </select>
      <select className="select" value={loai ?? ""} onChange={e => chonLoai(e.target.value as LoaiLoi || undefined)}>
        <option value="">{t("Tất cả loại lỗi")}</option>
        {cacLoai.map(k => <option key={k} value={k}>{t(NHAN_LOAI_LOI[k])}</option>)}
      </select>
      <label><input type="checkbox" checked={caDaSua} onChange={e => hien(e.target.checked)} /> {t("Hiện cả lỗi đã chữa")}</label>
    </div>
    {loi && <p role="alert">{loi}</p>}
    {!ds.length && <p>{t("Không có lỗi phù hợp.")}</p>}
    {ds.map(m => {
      const cau = m.itemId && itemById.get(m.itemId);
      const dang = m.dangId && dangTheoId.get(m.dangId);
      return <article key={m.id}>
        <div className="sl-dong">
          <span className="chip">{t(NHAN_LOAI_LOI[m.loai])}</span>
          <strong>{cau ? cau.nameVi || cau.name : dang ? dang.ten : m.maBuoi && t2("Buổi {ma}", { ma: m.maBuoi })}</strong>
          {m.sach && <span>{m.sach} · {t("Trang")} {m.trang}</span>}
          <small>{new Date(m.taoLuc).toLocaleDateString("vi-VN")}</small>
          {m.daSua && <small>{t("Đã chữa")} · {m.daSua}</small>}
        </div>
        <input className="input" placeholder={t("Ghi chú")} value={m.ghiChu} onChange={e => store.suaSoLoi(m.id, e.target.value)} />
        <div className="sl-dong">
          {m.sach && m.trang && <button className="btn sm sl-trang" onClick={async () => {
            const r = await moTrongApp(data.settings.thuMucSach || HOC.sach.thuMuc, m.sach!, m.trang!, m.maBuoi);
            bao(r.ok ? "" : r.error || t("Không mở được sách."));
          }}>{t("Mở trang")}</button>}
          {platform.soTay && m.sach && m.trang && <button className="btn sm" onClick={()=>openDesk({ma:m.maBuoi,book:m.sach!.split("_")[0],lang:m.sach!.includes("_VI")?"vi":"jp",page:m.trang,errorId:m.id,panel:"notes"})}>Sổ tay</button>}
          {(cau || dang) && <button className="btn sm primary" onClick={() => cau ? lamLai(cau) :
            diToi({ tab: "luyenTinh", dang: m.dangId })}>{t("Làm lại")}</button>}
          <button className="btn sm" onClick={() => store.danhDauDaSua(m.id, !m.daSua)}>{m.daSua ? t("Mở lại") : t("Đã chữa")}</button>
          <button className="btn sm ghost" onClick={() => store.xoaSoLoi(m.id)}>{t("Xoá")}</button>
        </div>
      </article>;
    })}
  </section>;
}
