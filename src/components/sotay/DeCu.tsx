/** Đề cũ của buổi đang đọc, làm ngay ở cột bên cạnh sách. */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Layers, RotateCcw, Sparkles } from "lucide-react";
import { items, itemById } from "../../lib/catalog";
import { ganCuaCau, timBuoi } from "../../lib/hoc";
import { statusOf } from "../../lib/stats";
import type { AppData, CatalogItem, ItemStatus } from "../../lib/types";
import { platform } from "../../platform";
import { ChonDapAn, coDapAn, dapAnChu } from "../ChonDapAn";
import { anhGhi, coDe, dsCau, hopLoc, khoaDe, taiCaMon, veCau, type Loc } from "./de-cu";
import { tenDeThiCuaBai } from "../../lib/de-thi";
import "./de-cu.css";

type Ket = "correct" | "wrong";
const TT: Record<ItemStatus, string> = { todo: "Chưa làm", correct: "Đúng", relearned: "Đã học lại", wrong: "Sai" };
const LOC: [Loc, string][] = [["tat", "Tất cả"], ["chua", "Chưa làm"], ["sai", "Từng sai"]];

export interface DeCuProps {
  ma: string; data: AppData; cau?: string; chon: (id?: string) => void;
  ket?: Ket; cham: (id: string, kq: Ket, anh?: string) => void; lamLai: (id: string) => void;
  tuyChon: (id: string, kq?: Ket) => ReactNode;
  coThe: boolean; themThe: (id: string, anh?: string) => void; hoi: (i: CatalogItem, anh?: string) => void;
}

export default function DeCu(p: DeCuProps) {
  const i = p.cau ? itemById.get(p.cau) : undefined;
  return i ? <MotCau key={i.id} {...p} i={i} /> : <DanhSach {...p} />;
}

function DanhSach({ ma, data, chon }: DeCuProps) {
  const [loc, setLoc] = useState<Loc>("tat");
  const [tai, setTai] = useState<{ n: number; tong: number; loi?: string }>();
  const con = useRef(true);
  useEffect(() => { con.current = true; return () => { con.current = false; }; }, []);
  const ds = useMemo(() => dsCau(ma), [ma]);
  const hien = ds.filter((i) => hopLoc(data, i, loc));
  const nen = timBuoi(ma)?.deNghi ?? [];
  const xong = ds.filter((i) => statusOf(data, i.id) !== "todo").length;
  const mon = timBuoi(ma)?.mon;
  if (!ds.length) return <div className="dc-goc"><h2>Đề cũ của {ma}</h2><p>Buổi này không có câu đề cũ riêng. Mở một buổi học khác trong Mục lục.</p></div>;
  const tiep = ds.find((i) => statusOf(data, i.id) === "todo") ?? ds.find((i) => statusOf(data, i.id) === "wrong") ?? ds[0]!;
  const dangTai = !!tai && !tai.loi && tai.n < tai.tong;
  return <div className="dc-goc">
    <h2>Đề cũ của {ma}</h2>
    <div className="dc-dem"><progress max={ds.length} value={xong} /><span>{xong}/{ds.length} câu đã làm</span></div>
    <button type="button" className="dc-chinh" data-action="de-lam" onClick={() => chon(tiep.id)}>{xong && xong < ds.length ? "Làm tiếp" : xong ? "Làm lại từ câu cần nhất" : "Bắt đầu làm"} · {tiep.exam} {tiep.question}</button>
    <div className="dc-loc" role="group" aria-label="Lọc câu">{LOC.map(([k, ten]) => <button key={k} type="button" aria-pressed={loc === k} onClick={() => setLoc(k)}>{ten}</button>)}</div>
    {hien.map((i) => {
      const tt = statusOf(data, i.id);
      return <button key={i.id} type="button" className="dc-hang" data-cau={i.id} onClick={() => chon(i.id)}>
        <b>{i.exam} {i.question}</b>
        <span className="dc-ten">{i.nameVi || i.name}</span>
        <span className="dc-phu">{nen.includes(i.id) && <em>Nên làm trước</em>}<i>{"★".repeat(Math.max(0, Math.min(5, i.stars)))}</i><small data-tt={tt}>{TT[tt]}</small></span>
      </button>;
    })}
    {!hien.length && <p>{loc === "chua" ? "Buổi này đã làm hết." : "Chưa có câu nào từng sai."}</p>}
    <div className="dc-tai">
      <button type="button" disabled={dangTai} data-action="de-tai-mon" onClick={() => {
        setTai({ n: 0, tong: 1 });
        void taiCaMon(items.filter((x) => x.subject === mon), (n, tong) => { if (con.current) setTai({ n, tong }); }, () => con.current)
          .then((loi) => { if (loi && con.current) setTai((t) => ({ ...t!, loi })); });
      }}>Tải sẵn đề môn này để làm khi không có mạng</button>
      <span role="status">{tai && (tai.loi || (dangTai ? `Đang tải ${tai.n}/${tai.tong} đề…` : `Đã có đủ ${tai.tong} đề.`))}</span>
      <small>Đề lấy từ trang của trung tâm thi 電気技術者試験センター, khoảng 1,7 MB mỗi đề. Mở câu nào thì app chỉ tải đề của câu đó.</small>
    </div>
  </div>;
}

function MotCau({ i, data, chon, ket, cham, lamLai, tuyChon, coThe, themThe, hoi }: DeCuProps & { i: CatalogItem }) {
  const khungCau = useRef<HTMLDivElement>(null), hinh = useRef<HTMLDivElement>(null), tiepNut = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(undefined);
  const [loi, setLoi] = useState("");
  const [cho, setCho] = useState(coDe(i));
  const [lan, setLan] = useState(0);
  const [to, setTo] = useState(false);
  /** Câu đã chấm từ trước khi mở lại: chỉ nhắc đáp án, không bày ô chọn như chưa làm. */
  const [cu, setCu] = useState(!!ket);
  const [luot, setLuot] = useState(0);
  const ma = ganCuaCau(i.id)?.buoi?.ma ?? "";
  const ds = useMemo(() => dsCau(ma), [ma]);
  const at = ds.findIndex((x) => x.id === i.id), sau = ds[at + 1], truoc = ds[at - 1];

  useEffect(() => {
    let song = true;
    // Con trỏ vào câu hỏi thì phím 1–5 chọn đáp án; bấm lại vào sách thì phím trở về việc của sách.
    khungCau.current?.focus({ preventScroll: true });
    khungCau.current?.closest(".st-inside")?.scrollTo(0, 0);
    if (!coDe(i)) return;
    setLoi(""); setCho(true);
    veCau(i).then((c) => {
      if (!song) { c.width = 0; return; }
      canvas.current = c;
      c.setAttribute("role", "img");
      c.setAttribute("aria-label", `Đề ${i.exam} ${i.question}`);
      hinh.current?.replaceChildren(c);
      setCho(false);
      // Lấy trước đề của câu kế để bấm Câu tiếp là thấy ngay.
      if (sau && coDe(sau) && khoaDe(sau) !== khoaDe(i)) void platform.soTay!.deCo(khoaDe(sau), tenDeThiCuaBai(sau)!).catch(() => undefined);
    }).catch((e) => { if (song) { setCho(false); setLoi(e instanceof Error ? e.message.replace(/^Error invoking.*?Error: /, "") : String(e)); } });
    return () => { song = false; if (canvas.current) canvas.current.width = 0; canvas.current = undefined; };
  }, [i, lan]);
  useEffect(() => { if (ket) tiepNut.current?.focus({ preventScroll: true }); }, [ket]);

  const anh = () => (canvas.current ? anhGhi(canvas.current) : undefined);
  function phim(e: KeyboardEvent<HTMLDivElement>) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || !/^[1-5]$/.test(e.key) || (e.target as Element).closest("input,textarea,select")) return;
    const o = [...khungCau.current!.querySelectorAll(".exam-choices")].find((x) => !x.querySelector(".on,:disabled"));
    o?.querySelectorAll<HTMLButtonElement>("button")[Number(e.key) - 1]?.click();
  }
  const coSan = coDapAn(i);
  return <div className="dc-goc dc-cau" ref={khungCau} tabIndex={-1} onKeyDown={phim} aria-label={`${i.exam} ${i.question}`}>
    <div className="dc-dau">
      <button type="button" data-action="de-ds" onClick={() => chon()}><ArrowLeft size={15} aria-hidden /> Các câu của {ma}</button>
      <span><button type="button" aria-label="Câu trước" title="Câu trước" disabled={!truoc} onClick={() => chon(truoc!.id)}><ChevronLeft size={17} /></button>
        {at + 1}/{ds.length}
        <button type="button" aria-label="Câu sau" title="Câu sau" disabled={!sau} onClick={() => chon(sau!.id)}><ChevronRight size={17} /></button></span>
    </div>
    <h2>{i.exam} {i.question} <i>{"★".repeat(Math.max(0, Math.min(5, i.stars)))}</i></h2>
    <p className="dc-mo">{i.nameVi || i.name}{!ket && <small data-tt={statusOf(data, i.id)}>{TT[statusOf(data, i.id)]}</small>}</p>
    {cho && <p className="dc-cho" role="status">Đang lấy đề…</p>}
    {loi && <div className="dc-loi" role="alert"><p>{loi}</p><button type="button" onClick={() => setLan((n) => n + 1)}>Thử lại</button></div>}
    {!coDe(i) && <div className="dc-loi"><p>Trung tâm thi không còn đăng đề {i.exam}. Đề có trên denken-ou, nhưng trang đó có cả lời giải ở dưới.</p>
      <button type="button" onClick={() => void platform.openExternal(i.url)}><ExternalLink size={14} aria-hidden /> Mở đề trên denken-ou</button></div>}
    <div className="dc-hinh" data-to={to || undefined} hidden={cho || !!loi || !coDe(i)} ref={hinh} title={to ? "Bấm để thu vừa cột" : "Bấm để phóng to"} onClick={() => setTo(!to)} />
    <div className="dc-tra">
      {coSan && !(ket && cu) && <ChonDapAn key={luot} item={i} onCham={(k) => cham(i.id, k, k === "wrong" ? anh() : undefined)} />}
      {coSan && !ket && <p className="dc-meo">Con trỏ ở cột này thì phím 1–5 chọn đáp án.</p>}
      {!coSan && !ket && <div className="dc-nut"><button type="button" onClick={() => cham(i.id, "correct")}>Làm đúng</button><button type="button" onClick={() => cham(i.id, "wrong", anh())}>Làm sai</button></div>}
      {ket && <p className="dc-ket" data-kq={ket} role="status">{ket === "correct" ? "Đúng rồi." : "Chưa đúng."}{cu && coSan ? ` Đáp án đúng: ${dapAnChu(i)}.` : ""} {ket === "wrong" && coThe ? "Câu này đã vào thẻ ôn, mai hỏi lại." : "Đã ghi vào lịch Ôn tập."}</p>}
      {tuyChon(i.id, ket)}
    </div>
    <div className="dc-nut">
      {ket && sau && <button type="button" ref={tiepNut} className="dc-chinh" data-action="de-tiep" onClick={() => chon(sau.id)}>Câu tiếp <ChevronRight size={16} aria-hidden /></button>}
      {ket && coDe(i) && <button type="button" onClick={() => void platform.openExternal(i.url)}><ExternalLink size={14} aria-hidden /> Xem lời giải</button>}
      <button type="button" data-action="de-hoi" title="Chép hình câu này rồi mở Gemini" onClick={() => hoi(i, anh())}><Sparkles size={14} aria-hidden /> Hỏi Gemini</button>
      {coThe ? <span className="dc-co"><Layers size={14} aria-hidden /> Đã có trong thẻ ôn</span>
        : <button type="button" data-action="de-the" onClick={() => themThe(i.id, anh())}><Layers size={14} aria-hidden /> Thêm vào thẻ ôn</button>}
      {ket && <button type="button" data-action="de-lai" onClick={() => { setCu(false); setLuot((n) => n + 1); lamLai(i.id); khungCau.current?.focus({ preventScroll: true }); }}><RotateCcw size={14} aria-hidden /> Làm lại</button>}
    </div>
  </div>;
}
