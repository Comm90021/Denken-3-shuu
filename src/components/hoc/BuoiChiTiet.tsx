import { openDesk } from "../sotay/Host";
/** Bảng chi tiết một buổi học, tự đánh giá và đồng hồ. */
import {
  BookOpen, Check, CheckCircle2, ExternalLink, Flame, LifeBuoy, Pause, Play, RotateCcw, ThumbsDown, ThumbsUp, X,
} from "lucide-react";
import { useChamCau } from "../SoLoi";
import { useEffect, useRef, useState } from "react";
import { itemById } from "../../lib/catalog";
import { t, t2 } from "../../lib/chu";
import type { TrangSo } from "../../lib/hoc-types";
import { cauCuaBuoi, ganCuaCau, moTrangSach, monSach, timBuoi, timChuong } from "../../lib/hoc";
import { statusOf } from "../../lib/stats";
import type { ItemStatus } from "../../lib/types";
import { chucMung, diToi, moBaiGiang } from "../../lib/vui-bus";
import { platform } from "../../platform";
import { batDau, dung, layDongHo, phutBuoi, tamDung, tiepTuc, useDongHo } from "../../state/useDongHo";
import type { Store } from "../../state/useStore";
import { DocTiep, useDongSachKhiRoi } from "../DocNhanh";
import { CHE_DO, cheDo, DOI_CHO, nhoCheDo } from "../sotay/tien-ich";

const TEN_TT: Record<ItemStatus, string> = {
  todo: "Chưa làm", correct: "Đúng", relearned: "Đã học lại", wrong: "Sai",
};
const MUC_DG: Array<[1 | 2 | 3, string]> = [[1, "Còn mơ hồ"], [2, "Tạm được"], [3, "Chắc"]];

interface Props {
  store: Store;
  ma: string;
  onDong(): void;
  onMo(ma: string): void;
}

export default function BuoiChiTiet({ store, ma, onDong, onMo }: Props) {
  useDongSachKhiRoi(ma);
  const b = timBuoi(ma);
  const dongHo = useDongHo();
  const data = store.data;
  const [loi, setLoi] = useState<string | null>(null);
  const td = data?.hocSach[ma];
  const [ghiChu, setGhiChu] = useState(td?.ghiChu ?? "");
  const choGhi = useRef<number | null>(null);
  const daSua = useRef(false);
  const ghiRef = useRef(ghiChu);
  ghiRef.current = ghiChu;
  const setGhiStore = useRef(store.setBuoiGhiChu);
  setGhiStore.current = store.setBuoiGhiChu;

  // Ghi chú ghi sau khi ngừng gõ ~600ms; rời buổi khác thì ghi nốt phần chưa lưu.
  useEffect(() => {
    return () => {
      if (choGhi.current !== null) window.clearTimeout(choGhi.current);
      if (daSua.current) setGhiStore.current(ma, ghiRef.current);
    };
  }, [ma]);

  if (!b || !data) return null;
  const mon = monSach.get(b.mon);
  const chuong = timChuong(b.chuong);
  const xong = td?.xong ?? null;
  const hieu = td?.hieu ?? [];

  const moSach = async (ban: "jp" | "vi", trang: number) => {
    setLoi(null);
    const r = await moTrangSach(data.settings, b.mon, ban, trang, ma);
    if (!r.ok) {
      setLoi((r.error ?? t("Không mở được sách")) + " — " + t("hãy kiểm tra thư mục sách trong Cài đặt."));
    }
  };

  const nhapGhiChu = (v: string) => {
    setGhiChu(v);
    daSua.current = true;
    if (choGhi.current !== null) window.clearTimeout(choGhi.current);
    choGhi.current = window.setTimeout(() => {
      choGhi.current = null;
      daSua.current = false;
      store.setBuoiGhiChu(ma, v);
    }, 600);
  };

  const phien = dongHo?.ma === ma ? dongHo : null;
  const phut = phien?.phut ?? phutBuoi(data.settings.phutBuoi);
  const bamDongHo = () => {
    const cu = layDongHo();
    if (cu?.ma === ma) {
      if (cu.chay) tamDung();
      else tiepTuc();
      return;
    }
    batDau(ma, phut);
  };

  const xongBuoi = () => {
    if (layDongHo()?.ma === ma) dung(store.themPhutHoc);
    store.setBuoiXong(ma, true);
    chucMung({
      loai: "buoi", xp: 60, tieuDe: t2("Xong buổi {ma}!", { ma }),
      noiDung: b.muc.map((m) => m.vi || m.ja).join(" · ") || t("Ôn chương"),
    });
  };

  const trangVi = b.trangVi;
  // Một buổi có thể gộp nhiều mục, một mục cũng có thể chia cho nhiều buổi.
  const soCau = b.loai === "hoc" ? cauCuaBuoi(b.ma).length : b.soDe;

  return (
    <div className="hs-ct">
      <div className="hs-ct-dau" data-mon={b.mon}>
        <div className="hs-ct-ma">{b.ma}</div>
        <div className="hs-ct-tieude">
          <div className="hs-ct-chuong">
            {chuong ? `${chuong.ja} · ${chuong.vi}` : b.chuong}
            {mon ? <span className="hs-nho"> — {mon.ja}</span> : null}
          </div>
          {b.loai === "on_chuong" ? (
            <div className="hs-ct-muc">{t("Ôn chương bằng 練習問題")}</div>
          ) : (
            b.muc.map((m) => (
              <div key={m.id} className="hs-ct-muc">
                {m.ja} <span className="hs-nho">{m.vi}</span>
              </div>
            ))
          )}
          {b.phan && <div className="hs-nho">{b.phan}</div>}
          <div className="hs-ct-hay">
            {b.hayRa >= 1 && <Flame size={14} className="hs-lua" />}
            {t2("Hay ra {x} câu/kỳ", { x: b.hayRa })} · {b.loai === "hoc"
              ? t2("{y} câu 過去問 của buổi", { y: soCau })
              : t2("{y} câu 過去問 trong chương", { y: soCau })}
          </div>
        </div>
        <button className="hs-ib" onClick={onDong} aria-label={t("Đóng")} title={t("Đóng")}><X size={18} /></button>
      </div>

      {b.canTruoc.length > 0 && (
        <div className="hs-khoi">
          <div className="hs-khoi-ten">{t("Cần học trước")}</div>
          <div className="chip-row">
            {b.canTruoc.map((c) => (
              <button key={c.ma} className="chip" onClick={() => onMo(c.ma)} title={c.ten}>
                <b>{c.ma}</b> {c.ten}
                {timBuoi(c.ma) && data.hocSach[c.ma]?.xong ? <Check size={12} /> : null}
              </button>
            ))}
          </div>
        </div>
      )}

      <section className="hs-khoi">
        <div className="hs-khoi-ten hs-chang">{t("Học").toUpperCase()} {phut[0]}'</div>
          {platform.soTay && <div className="hs-sotay" style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
            <MoSach ma={ma} jp={b.trangJp} vi={trangVi} uoc={b.trangViUoc}/>
            {ma==="K01"&&<button className="btn sm st-k01" onClick={()=>openDesk({ma,panel:"lesson"})}>Ngoài đời và vì sao</button>}
          </div>}
        {!platform.soTay && <div className="btn-row">
          <button className="btn sm" onClick={() => moSach("jp", b.trangJp[0])}>
            <BookOpen size={14} /> {t2("Mở sách JP tr. {a}–{b}", { a: b.trangJp[0], b: b.trangJp[1] })}
          </button>
          {trangVi && (
            <button className="btn sm" onClick={() => moSach("vi", trangVi[0])}>
              <BookOpen size={14} />{" "}
              {t2("Mở sách VI tr. {a}–{b}", {
                a: (b.trangViUoc ? "~" : "") + trangVi[0],
                b: String(trangVi[1]),
              })}
            </button>
          )}
          <DocTiep ma={ma} settings={data.settings} />
        </div>}
        {loi && <div className="hs-loi">{loi}</div>}
        {b.cauHoi.length > 0 && (
          <>
            <div className="hs-nho hs-mt">
              {phut[0] > 10 ? t("Trong 10 phút cuối, gấp sách và tự trả lời") : t("Cuối chặng, gấp sách và tự trả lời")} ({hieu.length}/{b.cauHoi.length})
            </div>
            <ul className="hs-cauhoi">
              {b.cauHoi.map((q, i) => {
                const bat = hieu.includes(i);
                return (
                  <li key={i} className={bat ? "on" : ""}>
                    <span>{q}</span>
                    <button
                      className={`chip ${bat ? "on" : ""}`}
                      onClick={() => {
                        if (store.toggleHieu(ma, i)) chucMung({ loai: "hieu", xp: 5 });
                      }}
                    >
                      {bat ? <CheckCircle2 size={14} /> : null} {t("Trả lời được")}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <section className="hs-khoi">
        <div className="hs-khoi-ten hs-chang">{t("Làm").toUpperCase()} {phut[1]}'</div>
        {platform.soTay && ma==="K01" && <button type="button" className="btn sm" onClick={()=>openDesk({ma,page:37})}>Ví dụ 3 · tr. 37</button>}
        {b.vidu.length > 0 && <HangTrang nhan={t("例題")} ds={platform.soTay&&ma==="K02"?b.vidu.filter(v=>v.trang!==37):b.vidu} mo={(tr) => moSach("jp", tr)} />}
        {b.luyenTap.length > 0 && <HangTrang nhan={t("練習問題")} ds={b.luyenTap} mo={(tr) => moSach("jp", tr)} />}
        {b.deNghi.length > 0 && (
          <>
            <div className="hs-nho hs-mt">{t("過去問 đề nghị")}</div>
            <div className="hs-de">
              {b.deNghi.map((id) => (
                <DeNghi key={id} store={store} id={id} />
              ))}
            </div>
          </>
        )}
        {b.loai === "hoc" && soCau > 0 && (
          <button className="hs-link" onClick={() => diToi({ tab: "browse", buoi: b.ma })}>
            {t2("Xem tất cả {n} câu của buổi {ma}", { n: soCau, ma: b.ma })} →
          </button>
        )}
      </section>

      <section className="hs-khoi">
        <div className="hs-khoi-ten hs-chang">{t("Chữa").toUpperCase()} {phut[2]}'</div>
        <Chua text={b.chua} />
      </section>

      {b.ghiChu.length > 0 && (
        <section className="hs-khoi">
          <div className="hs-khoi-ten"><LifeBuoy size={14} /> {t("Kẹt thì mở")}</div>
          <div className="chip-row">
            {b.ghiChu.map((id) => (
              <button key={id} className="chip" onClick={() => moBaiGiang(id)}>{id}</button>
            ))}
          </div>
        </section>
      )}

      <section className="hs-khoi">
        <div className="hs-khoi-ten">{t("Tự đánh giá")}</div>
        <div className="chip-row">
          {MUC_DG.map(([v, ten]) => (
            <button
              key={v}
              className={`chip hs-dg hs-dg-${v} ${td?.danhGia === v ? "on" : ""}`}
              onClick={() => store.setBuoiDanhGia(ma, td?.danhGia === v ? 0 : v)}
            >
              {t(ten)}
            </button>
          ))}
        </div>
        <textarea
          className="hs-ghichu"
          rows={3}
          placeholder={t("Ghi chú cho buổi này (chỗ chưa hiểu, mẹo nhớ…)")}
          value={ghiChu}
          onChange={(e) => nhapGhiChu(e.target.value)}
        />
      </section>

      <div className="hs-chan">
        {!xong && !phien?.hetHet && (
          <button className="btn" onClick={bamDongHo}>
            {phien?.chay ? <Pause size={16} /> : <Play size={16} />}
            {phien ? (phien.chay ? t("Tạm dừng") : t("Tiếp tục")) : t("Bắt đầu buổi học")}
          </button>
        )}
        {xong ? (
          <div className="hs-xong">
            <CheckCircle2 size={18} /> {t2("Xong ngày {d}", { d: xong })}
            <button className="btn sm ghost" onClick={() => store.setBuoiXong(ma, false)}>
              <RotateCcw size={14} /> {t("Bỏ đánh dấu")}
            </button>
          </div>
        ) : (
          <button className="btn success lg hs-xong-nut" onClick={xongBuoi}>
            <Check size={18} /> {t("Xong buổi này")}
          </button>
        )}
      </div>
    </div>
  );
}

function HangTrang({ nhan, ds, mo }: { nhan: string; ds: TrangSo[]; mo(tr: number): void }) {
  return (
    <div className="hs-trang">
      <span className="hs-nho">{nhan}</span>
      {ds.map((x, i) => (
        <button key={i} className="chip" onClick={() => mo(x.trang)} title={t2("Mở sách JP tr. {a}", { a: x.trang })}>
          {x.so} <span className="hs-nho">tr.{x.trang}</span>
        </button>
      ))}
    </div>
  );
}

function DeNghi({ store, id }: { store: Store; id: string }) {
  const phienCham = useRef(Symbol());
  const { cham, tuyChon } = useChamCau(store, phienCham.current);
  const [ket, datKet] = useState<"correct" | "wrong">();
  const ghi = (k: "correct" | "wrong") => { cham(id, k); datKet(k); };
  const it = itemById.get(id);
  if (!it || !store.data) return <div className="hs-nho">{id}</div>;
  const tt = statusOf(store.data, id);
  return (
    <div className="hs-de-it">
      <div className="hs-de-ten">
        {it.nameVi || it.name}
        {it.nameVi && <div className="hs-nho">{it.name}</div>}
      </div>
      <div className="hs-de-phu">
        <span>{it.exam} {it.question}</span>
        <span className="hs-sao">{"★".repeat(Math.max(0, Math.min(5, it.stars)))}</span>
        <span className={`pill ${tt}`}>{t(TEN_TT[tt])}</span>
      </div>
      <div className="btn-row">
        {platform.soTay && <button className="btn xs" data-action="de-canh-sach" title={t("Mở sách và câu này cạnh nhau")}
          onClick={() => openDesk({ ma: ganCuaCau(id)?.buoi?.ma, resume: true, panel: "de", cau: id })}>
          <BookOpen size={12} /> {t("Làm cạnh sách")}
        </button>}
        <button className="btn xs" onClick={() => void platform.openExternal(it.url)}>
          <ExternalLink size={12} /> denken-ou
        </button>
        <button className="btn xs success" onClick={() => ghi("correct")}>
          <ThumbsUp size={12} /> {t("Đúng")}
        </button>
        <button className="btn xs danger" onClick={() => ghi("wrong")}>
          <ThumbsDown size={12} /> {t("Sai")}
        </button>
      </div>
      {tuyChon(id, ket)}
    </div>
  );
}

/** Chữ hướng dẫn chặng Chữa; dòng có nhiều "·" (đáp án 練習問題) tách thành danh sách chip. */
function Chua({ text }: { text: string }) {
  const dong = text.split(/\r?\n/);
  return (
    <div className="hs-chua">
      {dong.map((d, i) => {
        const phan = d.split("·").map((x) => x.trim()).filter(Boolean);
        if (phan.length >= 4) {
          return (
            <div key={i} className="chip-row">
              {phan.map((p, j) => <span key={j} className="hs-dapan">{p}</span>)}
            </div>
          );
        }
        return <div key={i}>{d || " "}</div>;
      })}
    </div>
  );
}

/** Một chỗ mở sách, chọn bản Nhật, bản Việt hay cả hai. Nút sáng là lựa chọn lần trước. */
function MoSach({ ma, jp, vi, uoc }: { ma: string; jp: [number, number]; vi: [number, number] | null; uoc: boolean }) {
  const [chon, setChon] = useState(cheDo);
  useEffect(() => {
    const doi = () => setChon(cheDo());
    window.addEventListener(DOI_CHO, doi);
    return () => window.removeEventListener(DOI_CHO, doi);
  }, []);
  const trang = {
    jp: `tr. ${jp[0]}–${jp[1]}`,
    vi: vi ? `tr. ${uoc ? "~" : ""}${vi[0]}–${vi[1]}` : "",
    dual: "cạnh nhau",
  };
  return (
    <div className="hs-mo-sach" role="group" aria-label={t("Mở sách")}>
      <BookOpen size={15} aria-hidden />
      {CHE_DO.filter((c) => vi || c.id === "jp").map((c) => (
        <button
          key={c.id} type="button" className={`btn sm${chon === c.id || !vi ? " primary" : ""}`} data-mo={c.id} title={c.mo}
          onClick={() => { if (vi) nhoCheDo(c.id); openDesk({ ma, resume: true, mode: c.id }); }}
        >
          {c.id === "jp" ? "Bản Nhật" : c.id === "vi" ? "Bản Việt" : "Cả hai"} <small>{trang[c.id]}</small>
        </button>
      ))}
    </div>
  );
}
