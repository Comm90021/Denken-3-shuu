import { openDesk } from "./sotay/Host";
import { useEffect, useRef, useState } from "react";
import { GhiTrang } from "./SoLoi";
import type { Store } from "../state/useStore";
import { createPortal } from "react-dom";
import { ArrowLeft, Bookmark, ChevronLeft, ChevronRight, ExternalLink, Maximize2, Minimize2, Minus, Plus, X, BookOpen } from "lucide-react";
import { platform } from "../platform";
import { docNhanhBat, moTrongApp, nhanLenhDoc, type TrangSach } from "../lib/doc-nhanh";
import { HOC, monSach, thuMucSach, timBuoi } from "../lib/hoc";
import type { Settings } from "../lib/types";
import { t } from "../lib/chu";
import "../styles/doc-nhanh.css";

const doi = "denken:cho-doc";
const dongBuoi = "denken:dong-sach";
const ten = (file: string) => file.replace(/\.pdf$/i,"").replace("_"," ");
const khoa = (dir: string, ma: string, ghim = false) => JSON.stringify(["sach.v1",dir,ma,ghim]);

function layCho(dir: string, ma: string, ghim = false): TrangSach | null {
  try {
    const d = JSON.parse(localStorage.getItem(khoa(dir,ma,ghim)) || "null");
    const b = timBuoi(ma);
    const m = b && monSach.get(b.mon);
    if (m && (d?.file === m.jp || d?.file === m.vn) && Number.isInteger(d.trang) && d.trang > 0)
      return {dir, ma, file:d.file, trang:d.trang};
  } catch { /* Hỏng dấu trang không làm mất sổ học. */ }
  return null;
}
function luuCho(d: TrangSach, ghim = false, xoa = false) {
  if (!d.ma) return;
  try {
    if (xoa) localStorage.removeItem(khoa(d.dir,d.ma,ghim));
    else localStorage.setItem(khoa(d.dir,d.ma,ghim),JSON.stringify({file:d.file, trang:d.trang}));
    window.dispatchEvent(new Event(doi));
  } catch { /* Có thể đọc kể cả khi thiết bị hết chỗ lưu. */ }
}
/** Rời một buổi thì đóng luôn trang sách đọc nhanh mở từ buổi đó. */
export function useDongSachKhiRoi(ma: string) {
  useEffect(() => () => { window.dispatchEvent(new CustomEvent(dongBuoi,{detail:ma})); },[ma]);
}
export function DocTiep({ma,settings}: {ma:string;settings: Settings}) {
  const [,capNhat] = useState(0);
  useEffect(() => {
    const hien = () => capNhat(n => n+1);
    window.addEventListener(doi, hien);
    return () => window.removeEventListener(doi, hien);
  },[]);
  if (!docNhanhBat()) return null;
  const dir = thuMucSach(settings);
  const tiep = layCho(dir,ma);
  const ghim = layCho(dir,ma,true);
  return <>{[tiep,ghim].map((d,i) => d && (
    <button type="button" className="btn sm" key={i} onClick={() => void moTrongApp(dir,d.file,d.trang,ma)}>
      {i ? <Bookmark size={14}/> : <BookOpen size={14}/>}
      {i ? t("Đã ghim") : t("Đọc tiếp")} {d.file.endsWith("_VI.pdf") ? "VI" : "JP"} · {d.trang}
    </button>
  ))}</>;
}

type Dich = TrangSach & { canh: boolean };

export function DocNhanh({ store }: { store: Store }) {
  const [d,setD] = useState<Dich | null>(null);
  const history = useRef<Dich[]>([]);
  const go = (next: Dich) => {
    setD(old => {
      if (old && old.file === next.file && old.trang === next.trang && old.ma === next.ma && old.dir === next.dir)
        return old;
      return next;
    });
  };
  useEffect(() => {
    const close = (e: Event) => setD(o => o?.ma === (e as CustomEvent).detail ? null : o);
    window.addEventListener(dongBuoi,close);
    const stop = nhanLenhDoc(next => {
      const canh = !!next.ma && !!document.querySelector(".hs-ngankeo") && !document.querySelector(".bgi-nen");
      if (!canh || history.current.at(-1)?.ma !== next.ma) history.current = [];
      go({...next,canh});
    });
    return () => {
      stop();
      window.removeEventListener(dongBuoi,close);
    };
  },[]);
  useEffect(() => {
    if (!d) { history.current = []; return; }
    const h = history.current;
    if (h.at(-1) !== d) h.push(d);
    if (h.length > 60) h.shift();
  },[d]);
  if (!d) return null;
  return createPortal(<DocTrang store={store} d={d} go={go} close={() => setD(null)}
    back={history.current.length > 0 && (history.current.at(-1) !== d || history.current.length > 1) ? () => {
      history.current.pop();
      const prev = history.current.at(-1);
      if (prev) go(prev);
    } : undefined}
  />,document.body);
}

function DocTrang({d,go,close,back,store}:{
  store: Store;
  d:Dich;go:(next:Dich)=>void;close:()=>void;back?:(()=>void)
}) {
  const [zoom,setZoom] = useState(100);
  const [full,setFull] = useState(false);
  const [retry,setRetry] = useState(0);
  const [img,setImg] = useState<{key:string;url:string;total:number}>();
  const [err,setErr] = useState("");
  const [ngoai,setNgoai] = useState("");
  const [pin,setPin] = useState(0);
  const zone = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const start = useRef(0);
  const width = zoom > 160 ? 2400 : zoom > 110 ? 1800 : 1200;
  const key = JSON.stringify([d.file,d.dir,d.trang,width,retry]);
  const anh = img?.key === key ? img : null;
  const vi = d.file.endsWith("_VI.pdf");
  const mon = HOC.sach.mon.find(m => m.jp === d.file || m.vn === d.file);
  const buoi = (d.ma && timBuoi(d.ma)) || HOC.buoi.find(b => {
    const rg = vi ? b.trangVi : b.trangJp;
    return b.mon === mon?.key && rg && rg[0] <= d.trang && d.trang <= rg[1];
  });
  const dich = vi ? buoi?.trangJp : buoi?.trangVi;
  const ghim = d.ma ? layCho(d.dir,d.ma,true) : null;
  const daGhim = ghim?.trang === d.trang && ghim.file === d.file;
  const total = anh?.total;
  const next = (p:number) => {
    if (Number.isInteger(p) && p >= 1 && p <= (total || 10000)) go({...d,trang:p});
    else if (input.current) input.current.value = String(d.trang);
  };
  useEffect(() => {
    let active = true;
    let url: string | undefined;
    setErr(""); setNgoai("");
    start.current = performance.now();
    if (input.current) input.current.value = String(d.trang);
    const run = async () => {
      const res = await platform.docTrang!(d.dir,d.file,d.trang,width);
      if (!active) return;
      if (!res.ok || !res.tong || res.trang !== d.trang || !res.png) {
        setErr(res.error || t("Trang chưa tải được. Hãy thử lại."));
        return;
      }
      url = URL.createObjectURL(new Blob([new Uint8Array(res.png)], {type:"image/png"}));
      const preload = new Image();
      preload.src = url;
      await preload.decode();
      if (active) setImg({key,url,total:res.tong});
    };
    void run().catch(() => { if (active) setErr(t("Không đọc được trang. Hãy thử mở PDF đầy đủ.")); });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  },[key,d,width]);

  useEffect(() => {
    const zoneEl = zone.current;
    const old = document.activeElement;
    zoneEl?.focus({preventScroll:true});
    return () => { if (old instanceof HTMLElement && old.isConnected) old.focus({preventScroll:true}); };
  },[]);
  useEffect(() => {
    const keydown = (e:KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Escape") {
        e.preventDefault(); e.stopImmediatePropagation(); close();
        return;
      }
      if (e.target instanceof HTMLElement && (e.target.closest("input,select,textarea,[contenteditable=true]") ||
          (d.canh && !full && !e.target.closest(".dn-reader")))) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault(); e.stopImmediatePropagation();
        next(d.trang + (e.key === "ArrowLeft" ? -1 : 1));
      } else if (e.target instanceof HTMLElement && e.target.closest(".dn-reader")) {
        // Không cho phím tắt chấm bài của tab bên dưới nhận thao tác đọc sách.
        if (["1","2","3","4","5"," "].includes(e.key)) e.stopPropagation();
      }
    };
    window.addEventListener("keydown",keydown,true);
    return () => window.removeEventListener("keydown",keydown,true);
  });
  const openFull = async () => {
    setNgoai(t("Đang mở PDF…"));
    try {
      const r = await platform.moSach(d.dir,d.file,d.trang);
      setNgoai(r.ok ? "" : (r.error || t("Không mở được PDF.")));
    } catch { setNgoai(t("Không mở được PDF.")); }
  };
  return <section className={"dn-reader" + (d.canh && !full ? " dn-side" : "")} aria-label={t("Đọc nhanh")} data-file={d.file}>
    <div className="dn-tools">
      <div className="dn-row">
        {back && <button title={t("Quay lại trang trước đó")} onClick={back}><ArrowLeft size={16}/></button>}
        <b>{ten(d.file)}</b>
        {dich && mon && <button className="dn-lang" title={t("Mở đầu đoạn tương ứng của buổi học")}
          onClick={() => go({...d,file:vi?mon.jp:mon.vn,trang:dich[0]})}>
          {vi?"JP":"VI"} · {!vi && buoi?.trangViUoc ? "~" : ""}{dich[0]}
        </button>}
        {platform.soTay && <button className="st-dual" onClick={()=>openDesk({ma:d.ma,book:d.file.split("_")[0],lang:vi?"vi":"jp",page:d.trang,dual:true})}>Đối chiếu</button>}
        <GhiTrang key={JSON.stringify([d.file,d.trang,d.ma])} store={store} trang={{ sach: d.file, trang: d.trang, maBuoi: d.ma }} />
        <span className="dn-space"/>
        {d.ma && <button className={daGhim?"dn-mark":""} aria-pressed={daGhim}
          title={daGhim ? t("Bỏ ghim trang này") : t("Ghim trang này cho buổi học")}
          onClick={() => {luuCho(d,true,daGhim);setPin(pin+1);}} disabled={!anh}><Bookmark size={15} fill={daGhim ? "currentColor" : "none"}/></button>}
        <button onClick={() => void openFull()} title={t("Mở PDF đầy đủ để tìm chữ, sao chép và in")}><ExternalLink size={14}/>{t("PDF đầy đủ")}</button>
        {d.canh && <button onClick={() => setFull(v=>!v)} title={full?t("Xem cùng bài học"):t("Mở rộng")}>{full?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>}
        <button onClick={close} aria-label={t("Đóng sách")} title={t("Đóng sách (Esc)")}><X size={18}/></button>
      </div>
      <div className="dn-row">
        <button title={t("Trang trước")} disabled={d.trang<=1} onClick={() => next(d.trang-1)}><ChevronLeft size={17}/></button>
        <form onSubmit={e=>{e.preventDefault();next(Number(input.current?.value));zone.current?.focus();}}>
          <input ref={input} type="number" min={1} max={total||10000} aria-label={t("Đi tới trang")} defaultValue={d.trang} onFocus={e=>e.target.select()}/>
          <span> / {total ?? "…"}</span>
        </form>
        <button title={t("Trang sau")} disabled={!!total && d.trang>=total} onClick={()=> next(d.trang+1)}><ChevronRight size={17}/></button>
        <span className="dn-space"/>
        <button title={t("Thu nhỏ")} disabled={zoom<=60} onClick={()=>setZoom(zoom-20)}><Minus size={16}/></button>
        <button title={t("Vừa chiều rộng")} onClick={()=>setZoom(100)}>{zoom}%</button>
        <button title={t("Phóng to")} disabled={zoom>=240} onClick={()=>setZoom(zoom+20)}><Plus size={16}/></button>
      </div>
      {ngoai && <div role="status">{ngoai}</div>}
    </div>
    <div className="dn-zone" tabIndex={0} ref={zone} aria-busy={!anh&&!err}>
      {err ? <div className="dn-notice" role="alert">{err}<button onClick={() => setRetry(v=>v+1)}>{t("Thử lại")}</button>
        <button onClick={() => void openFull()}>{t("Mở PDF đầy đủ")}</button></div>
      : anh ? <img alt={ten(d.file)+" · "+t("Trang")+" "+d.trang} data-page={d.trang}
        key={anh.url} src={anh.url} style={{width:zoom+"%"}}
        onLoad={e=>{
          const target=e.currentTarget;
          zone.current?.scrollTo(0,0);
          requestAnimationFrame(()=>{
            if(!target.isConnected) return;
            target.dataset.ready=String(Math.round(performance.now()-start.current));
            luuCho(d);
          });
        }}/>
      : <div className="dn-notice" role="status"><div className="spinner"/>{t("Đang mở trang")} {d.trang}…</div>}
    </div>
  </section>;
}
