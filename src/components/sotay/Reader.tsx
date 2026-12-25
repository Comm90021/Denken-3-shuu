import {lazy,Suspense,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from "react";
import {ArrowLeft,Bookmark,ChevronRight,X,Download,Upload} from "lucide-react";
import {platform} from "../../platform";
import {monSach,thuMucSach,timBuoi} from "../../lib/hoc";
import {diToi} from "../../lib/vui-bus";
import type {Store} from "../../state/useStore";
import {day,matchSpot,parseData,type Lang,type Note,type NotebookData,type Spot} from "./model";
import {atlas,lessons,mappings,startAt,other,point,atPage,textFile,type Position} from "./navigation";
import type {Start,Panel} from "./Host";
const Pane=lazy(()=>import("./Pane"));
const StudyTools=lazy(()=>import("./StudyTools"));
const K01=lazy(()=>import("./K01"));
import Toolbar from "./Toolbar";
const Mentors=lazy(()=>import("./Mentors"));
const Notebook=lazy(()=>import("./Notebook"));
import "./reader.css";

type Args={start:Start;store:Store;close:()=>void};
type Frame={pos:Position;panel:Panel;id?:string};
type Pick={lang:Lang;spot:Spot;text:string;image?:string};
type FileInfo={size:number;stamp:string;pages:number};
const api=platform.soTay!;
const titles={review:"Ôn nhanh và tra từ",notes:"Sổ tay",mentors:"Lời thầy dặn",lesson:"Ngoài đời và vì sao",toc:"Mục lục",backup:"Dữ liệu Sổ tay","":""};
const langs:Lang[]=["jp","vi"];
function atNote(p:Position,n:Note):Position{
  return {...p,book:n.book,ma:n.ma,jp:point(n.jp),vi:point(n.vi)};
}
function init(start:Start,d:NotebookData):Frame{
  const n=start.errorId?d.notes.find(m=>m.errorId===start.errorId):undefined;
  const pos=startAt(start,d);
  return {pos:n?atNote(pos,n):pos,panel:start.panel||"",id:n?.id};
}
export default function Reader(args:Args){
  const [initial,set]=useState<NotebookData>();
  const [error,fail]=useState("");
  useEffect(()=>{
    let alive=true;
    api.load().then(raw=>{if(alive)set(parseData(raw))}).catch(e=>fail(e instanceof Error?e.message:String(e)));
    return ()=>{alive=false};
  },[]);
  return initial?<Workspace {...args} initial={initial}/>:<div className="st-desk st-wait" role="alert">
    <p>{error||"Đang mở Sổ tay…"}</p>
    {error&&<p>Dữ liệu vẫn còn trên máy. Kiểm tra so-tay.json và bản dự phòng so-tay.json.prev.</p>}
    <button onClick={args.close}>Đóng</button>
  </div>;
}

function Workspace({start,store,close,initial}:Args&{initial:NotebookData}){
  const dir=thuMucSach(store.data!.settings);
  const [data,update]=useState(initial);
  const [{pos:p,panel,id},setFrame]=useState(()=>init(start,initial));
  const [targets,setTargets]=useState({jp:p.jp,vi:p.vi});
  const [history,setHistory]=useState<Frame[]>([]);
  const [files,setFiles]=useState<Record<string,FileInfo>>({});
  const [pick,select]=useState<Pick>();
  const [pairing,setPairing]=useState<Note>();
  const [query,setQuery]=useState("");
  const [box,setBox]=useState(false);
  const [cover,setCover]=useState(false);
  const [message,say]=useState("");
  const [status,setStatus]=useState("");
  const [failed,setFailed]=useState("");
  const [undo,setUndo]=useState<{label:string;run:()=>void}>();
  const side=useRef<HTMLDivElement>(null);
  const area=useRef<HTMLDivElement>(null);
  const frame={pos:p,panel,id};
  const book=p.book,active=p.active;
  const info=(l:Lang)=>files[textFile(book,l)];
  const count=(l:Lang)=>info(l)?.pages||atlas(book)?.count[l==="jp"?0:1]||10000;
  const valid=langs.every((s,i)=>!info(s)||!atlas(book)||info(s)!.size===atlas(book)!.size[i]);
  const pairs=useMemo(()=>mappings(book,data.pairs.filter(m=>langs.every(l=>{
    const known=files[textFile(m.book,l)]?.stamp;
    return !m[l].stamp||!known||known===m[l].stamp;
  })),valid),[book,data.pairs,valid,files]);
  const notes=useMemo(()=>data.notes.filter(n=>n.book===book),[data.notes,book]);
  const selected=data.notes.find(n=>n.id===id);
  const pinKey="pin:"+p.ma;
  const pinned=data.journal[pinKey];
  const linked=(s:Lang,at:Spot)=>matchSpot(s,at,pairs,count(other(s)));
  const near=useMemo(()=>linked(active,p[active]),[active,p,pairs]);
  const visible:Lang[]=panel?[active]:p.mode==="dual"?langs:[p.mode];
  const fields=JSON.stringify(p);
  const last=useRef({data,pos:p});
  // Vị trí mới nhất của từng bài trong phiên này, luôn mới hơn data.journal.
  const visited=useRef<Record<string,string>>({});
  const asked=useRef(new Set<string>());
  const seq=useRef(0);
  const serialise=useCallback(()=>{
    const {data:d,pos}=last.current;
    const current=JSON.stringify(pos);
    return JSON.stringify({...d,journal:{...d.journal,...visited.current,last:current}});
  },[]);
  const flush=useCallback(async()=>{
    const i=++seq.current;
    try{
      const res=await api.save(serialise());
      if(!res.ok)throw Error(res.error||"Lưu thất bại");
      if(i===seq.current){setFailed("");setStatus("Đã lưu")}
      return true;
    }catch(e){if(i===seq.current)setFailed(String(e));return false}
  },[serialise]);
  useLayoutEffect(()=>{
    last.current={data,pos:p};
    visited.current["last:"+p.ma]=JSON.stringify(p);
  },[data,p]);
  // Pane chỉ báo phiên bản của sách đang mở; bản còn lại được hỏi trước, một lần cho mỗi môn.
  useEffect(()=>{
    if(panel==="mentors"||asked.current.has(book))return;
    asked.current.add(book);
    const key=textFile(book,other(active));
    api.read(dir,key).then(({size,stamp})=>setFiles(f=>f[key]?f:{...f,[key]:{size,stamp,pages:0}}))
      .catch(()=>{/* Pane sẽ báo lỗi nếu người đọc mở bản này. */});
  },[dir,book,active,panel]);
  useEffect(()=>{
    setStatus("Đang lưu…");
    const timer=window.setTimeout(()=>void flush(),330);
    return ()=>clearTimeout(timer);
  },[data,fields,flush]);
  useEffect(()=>{
    const before=()=>{void flush()};
    window.addEventListener("beforeunload",before);
    return ()=>window.removeEventListener("beforeunload",before);
  },[flush]);
  useEffect(()=>{
    if(!message)return;
    const t=setTimeout(()=>say(""),4700);
    return ()=>clearTimeout(t);
  },[message]);
  useEffect(()=>{
    if(!undo)return;
    const t=setTimeout(()=>setUndo(undefined),8000);
    return ()=>clearTimeout(t);
  },[undo]);
  useLayoutEffect(()=>{side.current?.scrollTo(0,0);setCover(false)},[panel,id]);
  const leave=async(action?:()=>void)=>{
    if(await flush()){close();if(action)window.setTimeout(action,50)}
  };
  function save(key:string,val:string){
    update(d=>{const journal={...d.journal};if(val)journal[key]=val;else delete journal[key];return {...d,journal}});
  }
  function patch(diff:Partial<Note>){
    if(!id)return;
    const updated=new Date().toISOString();
    update(d=>({...d,notes:d.notes.map(n=>n.id===id?{...n,...diff,updated}:n)}));
  }
  function remember(){
    setHistory(h=>[...h.slice(-29),frame]);
    save("last:"+p.ma,fields);
  }
  function resume(ma:string){
    return startAt({ma,resume:true},{...data,journal:{...data.journal,...visited.current}});
  }
  function restore(next:Frame){
    setFrame(next); setTargets({jp:{...next.pos.jp},vi:{...next.pos.vi}});
    setBox(false);setPairing(undefined);select(undefined);setCover(false);
  }
  function back(){
    if(history.length){restore(history[history.length-1]!);setHistory(h=>h.slice(0,-1))}
  }
  function show(which:Panel){
    const next=which===panel&&!id?"":which;
    restore({pos:p,panel:next});
  }
  function openNote(n:Note,lang?:Lang){
    if(id!==n.id)remember();
    const pos=atNote(p,n);
    if(lang){pos.active=lang;if(pos.mode!=="dual")pos.mode=lang}
    setUndo(undefined);
    restore({pos,panel:"notes",id:n.id});
  }
  function jump(ma:string,page:number,y:number){
    remember();
    const b=timBuoi(ma)!;
    const to=monSach.get(b.mon)!.ma;
    const pt={page,y};
    const vi=matchSpot("jp",pt,mappings(to,data.pairs,true),atlas(to)?.count[1]||10000).spot;
    restore({pos:{...p,book:to,ma,jp:pt,vi},panel:""});
  }
  function position(lang:Lang,at:Spot,manual=false,align=false){
    const peer=other(lang);
    const snap=align||p.sync||p.mode!=="dual";
    const to=snap?point(linked(lang,at).spot):null;
    setFrame(old=>({...old,pos:{...old.pos,active:lang,ma:atPage(book,lang,at,old.pos.ma),[lang]:at,...(to?{[peer]:to}:{})}}));
    if(to||manual)setTargets(t=>({...t,...(manual?{[lang]:{...at}}:{}),...(to?{[peer]:to}:{})}));
  }
  function changeMode(mode:Position["mode"]){
    let pos={...p,mode};
    if(mode!=="dual"&&mode!==active){
      if(p.sync||p.mode!=="dual")pos[mode]=point(linked(active,p[active]).spot);
      pos.active=mode;pos.ma=atPage(book,mode,pos[mode],pos.ma);
    }
    if(mode==="dual"&&p.mode!=="dual"&&p.sync)pos[other(active)]=point(linked(active,p[active]).spot);
    restore({pos,panel:mode==="dual"?"":panel,id:mode==="dual"?undefined:id});
  }
  function finishPair(n:Note,l:Lang,spot:Spot){
    const revised={...n,[l]:spot,linked:true,updated:new Date().toISOString()};
    const pair={book,jp:revised.jp,vi:revised.vi,label:n.title||"Mốc tự ghép",verified:true};
    // Ghép lại cùng một vùng nguồn thì thay mốc cũ, nếu không hai mốc sẽ mâu thuẫn nhau.
    const o=other(l),from=n[o];
    const same=(v:NotebookData["pairs"][number])=>v.book===book&&
      (["page","x","y","w","h"] as const).every(k=>v[o][k]===from[k])&&
      (!v[o].stamp||!from.stamp||v[o].stamp===from.stamp);
    const prior=data.pairs.filter(same);
    update(d=>({...d,notes:d.notes.map(v=>v.id===n.id?revised:v),pairs:[pair,...d.pairs.filter(v=>!same(v))]}));
    setUndo({label:"Đã ghép hai vùng",run:()=>{
      update(d=>({...d,notes:d.notes.map(v=>v.id===n.id?{...v,[l]:n[l],linked:n.linked}:v),pairs:[...prior,...d.pairs.filter(v=>v!==pair)]}));
    }});
    restore({pos:atNote(history.at(-1)?.pos||p,revised),panel:"notes",id:n.id});
    setHistory(h=>h.slice(0,-1));
  }
  function create(mark:Note["mark"],editNow:boolean,chosen?:Pick){
    const l=chosen?.lang||active,peer=other(l),spot=chosen?.spot||p[l];
    const m=linked(l,spot);
    const time=new Date().toISOString();
    const ma=atPage(book,l,spot,p.ma);
    const n:Note={book,ma,id:crypto.randomUUID(),origin:l,linked:m.exact,mark,created:time,updated:time,quote:chosen?.image?"":chosen?.text||"",
      title:(!chosen?.image&&chosen?.text.trim().slice(0,84))||ma+" · "+(m.near?.label||l.toUpperCase()+" "+spot.page),
      jp:p.jp,vi:p.vi,images:chosen?.image?[chosen.image]:[],thought:"",source:"Gemini",mine:"",answer:"",ask:false,star:false,confidence:""};
    n[l]={...spot,stamp:info(l)?.stamp};n[peer]={...m.spot,stamp:info(peer)?.stamp??m.spot.stamp};
    update(d=>({...d,notes:[n,...d.notes]}));select(undefined);setBox(false);
    if(editNow)openNote(n,l);
    else setUndo({label:"Đã đánh dấu "+mark,run:()=>update(d=>({...d,notes:d.notes.filter(v=>v.id!==n.id)}))});
  }
  function handleKey(e:KeyboardEvent){
    if(e.isComposing)return;
    const el=e.target instanceof Element?e.target:null;
    if(e.key==="Escape"){
      // Ô tìm chữ, ô số trang và bảng tùy chọn tự xử lý Esc và tự chặn lan truyền.
      if(el?.closest(".st-find,.stt-page-input")||document.querySelector(".stt-menu"))return;
      e.stopImmediatePropagation();e.preventDefault();
      // Giữ Esc để đóng ô tìm chữ không được đóng luôn trình đọc.
      if(e.repeat)return;
      if(pick)select(undefined);else if(pairing)back();else if(box)setBox(false);else if(panel&&panel!=="mentors")show("");else void leave();
    }else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!el?.closest(".st-desk,input,textarea,select,[contenteditable]")){
      // Trong .st-desk, phím phải tới được Pane; khung ngoài cùng đã chặn lan ra ứng dụng.
      if(["1","2","3","4","5"," "].includes(e.key))e.stopPropagation();
    }
  }
  useEffect(()=>{window.addEventListener("keydown",handleKey,true);return ()=>window.removeEventListener("keydown",handleKey,true)});
  function practice(key:string){
    void leave(()=>diToi(key.includes(":")?{tab:"browse",ids:[key],tieuDe:"K01 · Máy biến áp"}:{tab:"luyenTinh",dang:key}));
  }
  async function chrome(){
    const outcome=await api.chrome(dir,book,p.jp.page,p.vi.page);
    say(outcome.ok?"Đã gửi tới Chrome · JP "+p.jp.page+" và VI "+p.vi.page:outcome.error||"Chưa mở được Chrome.");
  }
  async function importFile(file:File){
    try{
      if(!file.size||file.size>100*1024*1024)throw Error("Kiểm tra lại dung lượng bản sao.");
      const next=parseData((await file.text()).replace(/^\uFEFF/,""));
      if(!confirm("Khôi phục "+next.notes.length+" ghi chú và "+next.pairs.length+" mốc riêng? Sổ tay hiện tại sẽ được thay thế. Hãy xuất bản sao trước nếu cần giữ lại."))return;
      if(!await flush())return;
      const r=await api.save(JSON.stringify(next));if(!r.ok)throw Error(r.error);
      setHistory([]);setUndo(undefined);visited.current={};update(next);restore(init({resume:true,panel:"notes"},next));say("Đã khôi phục Sổ tay.");
    }catch(e){say(String(e))}
  }
  function renderSide(){
    if(panel==="review")return <StudyTools ma={p.ma} book={book} journal={data.journal} save={save} notes={data.notes}
      errors={store.data!.soLoi.filter(v=>!v.daXoa&&v.maBuoi===p.ma).map(v=>v.ghiChu||v.loai)}
      open={openNote} go={jump} query={query}
      lesson={()=>{remember();restore({pos:resume("K01"),panel:"lesson"})}}/>;
    if(panel==="notes")return <Notebook selected={selected} notes={data.notes} open={openNote} back={()=>restore({pos:p,panel:"notes"})}
      today={day()} hideBook={setCover} patch={patch} remove={()=>{
        update(d=>({...d,notes:d.notes.filter(n=>n.id!==id)}));restore({pos:p,panel:"notes"});
      }} error={kind=>{
        if(!selected||selected.errorId)return;
        const errorId=store.themSoLoi({loai:kind,sach:textFile(book,selected.origin),trang:selected[selected.origin].page,
          maBuoi:selected.ma,ghiChu:[selected.title,selected.thought].filter(Boolean).join(" · "),
          ...(selected.ma==="K01"&&kind==="cong-thuc"&&selected.jp.page===32?{dangId:"KIKAI-1-1.quy_doi"}:{})});
        patch({errorId});say("Đã liên kết Sổ lỗi.");
      }} link={()=>{
        if(!selected)return;
        remember();
        const l=other(selected.origin);
        restore({pos:{...p,mode:l,active:l},panel:""});setPairing(selected);setBox(true);
      }}/>;
    if(panel==="mentors")return <Mentors notes={data.notes} journal={data.journal} save={save}
      onNote={noteId=>{const n=data.notes.find(a=>a.id===noteId);if(n)openNote(n)}}
      lesson={()=>{remember();restore({pos:resume("K01"),panel:"lesson"})}}/>;
    if(panel==="lesson")return <K01 journal={data.journal} save={save} jump={jump} practice={practice}
      notes={()=>show("notes")}
      errors={store.data!.soLoi.filter(v=>!v.daXoa&&v.maBuoi==="K01").map(v=>v.ghiChu||v.loai)}/>;
    if(panel==="toc")return <div className="st-list">
      <h2>{book}</h2>
      <div className="st-tabs">{Array.from(monSach.values()).map(m=><button key={m.ma} aria-pressed={book===m.ma}
        onClick={()=>{const b=lessons(m.ma)[0];if(b){remember();restore({pos:resume(b.ma),panel:"toc"})}}}>{m.vi}</button>)}</div>
      {Object.entries(data.journal).filter(([k])=>k.startsWith("pin:")).map(([k])=>{
        const ma=k.slice(4);if(!timBuoi(ma))return null;
        return <button key={k} className="st-row" onClick={()=>{remember();restore({pos:startAt({ma,resume:true},{...data,journal:{["last:"+ma]:data.journal[k]!}}),panel:""})}}>
          <Bookmark size={16}/>Đã ghim · {ma}<ChevronRight size={16}/></button>
      })}
      {lessons(book).map(b=><div key={b.ma}>
        <button className="st-row" aria-current={b.ma===p.ma} onClick={()=>jump(b.ma,b.trangJp[0],b.ma==="K02"?.871:.05)}>
          <strong>{b.ma}</strong><span>{b.muc.map(v=>v.vi||v.ja).join(" · ")}</span><small>{b.trangJp[0]}</small>
        </button>
        {b.ma==="K01"&&<button className="st-short" onClick={()=>jump("K01",37,.294)}>Ví dụ 3 · Quy đổi về sơ cấp</button>}
        {b.ma==="K25"&&<button className="st-short" onClick={()=>jump("K25",256,.712)}>6-4 · Độ rọi (6·7)</button>}
      </div>)}
      </div>;
    return <div className="st-list">
      <h2>Sao lưu và khôi phục</h2>
      <p>{data.notes.length} ghi chú · {data.pairs.length} mốc tự ghép</p>
      <p>Sổ tay lưu riêng trên máy, gồm ảnh, ghi chú, lời dặn, vị trí đọc và mốc tự ghép. Tệp này không chứa hai sách gốc. Dùng bản xuất để mang theo khi chuyển máy.</p>
      <button className="st-row" onClick={async()=>{const r=await api.save(serialise(),true);if(!r.cancelled)say(r.ok?"Đã xuất bản sao.":r.error||"Chưa xuất được.")}}><Download size={17}/>Xuất Sổ tay (.json)</button>
      <label className="st-row"><Upload size={17}/>Khôi phục từ bản đã lưu<input hidden type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void importFile(f);e.target.value=""}}/></label>
      <h3>Đối chiếu {book}</h3>
      <p>{pairs.length} mốc khả dụng. Mốc tự động chỉ giúp tìm vùng gần nhất. Hãy chọn “Ghép đúng đoạn” trong ghi chú để xác nhận hai vùng.</p>
      <button className="st-row" onClick={async()=>{try{await navigator.clipboard.writeText(langs.map(l=>dir+"\\"+textFile(book,l)+" · tr. "+p[l].page).join("\n"));say("Đã chép đường dẫn và số trang.")}catch{say("Chưa chép được đường dẫn.")}}}>Chép đường dẫn hai sách</button>
      <h3>Bài học</h3>
      <button className="st-row" onClick={()=>{remember();restore({pos:startAt({ma:"K01"},data),panel:"lesson"})}}>K01 · {data.journal["k01:card"]?"Thẻ 変圧器 đã lưu":"Khám phá máy biến áp"}</button>
    </div>;
  }
  // Trang lời dặn đứng riêng, không khởi tạo PDF hoặc che phần bài học.
  if(panel==="mentors")return <div className="st-desk st-advice" role="dialog" aria-modal="true" aria-label="Lời thầy dặn" onKeyDown={e=>e.stopPropagation()}>
    <header className="st-advice-bar">
      <button type="button" data-action="close" onClick={()=>void leave()}><ArrowLeft size={17}/> Học sách</button>
      <span className="st-status">{failed?<button onClick={()=>void flush()}>Lưu lại · {failed}</button>:status}</span>
    </header>
    <div className="st-inside" ref={side}><Suspense fallback={<p className="st-waiting">Đang mở lời dặn…</p>}>{renderSide()}</Suspense></div>
  </div>;
  const primaryWidth=panel?Math.min(.60,Math.max(.39,p.split)):p.split;
  const focus=(l:Lang)=>setFrame(f=>f.pos.active===l?f:{...f,pos:{...f.pos,active:l,ma:atPage(f.pos.book,l,f.pos[l],f.pos.ma)}});
  return <div className="st-desk" role="dialog" aria-modal="true" aria-label="Đọc song ngữ" onKeyDown={e=>e.stopPropagation()}>
    <Toolbar book={book} ma={p.ma} mode={p.mode} active={active} jp={p.jp.page} vi={p.vi.page} total={count(active)} panel={panel}
      zoom={p.zoom} setZoom={zoom=>setFrame(f=>({...f,pos:{...f.pos,zoom}}))}
      sync={p.sync} toggleSync={()=>{
        setFrame(f=>({...f,pos:{...f.pos,sync:!p.sync}}));
        if(!p.sync)position(active,p[active],false,true);
      }}
      align={()=>position(active,p[active],false,true)} setMode={changeMode}
      show={show} chrome={()=>void chrome()} close={()=>void leave()} back={history.length?back:undefined}
      go={page=>{if(Number.isInteger(page)&&page>=1&&page<=count(active)){if(!pairing)remember();position(active,{page,y:.05},true)}}}
      pinned={!!pinned&&pinned===fields} pin={()=>{const keep=pinned!==fields;save(pinKey,keep?fields:"");say(keep?"Đã ghim trong Mục lục.":"Đã bỏ ghim.")}}
      box={box} toggleBox={()=>{setBox(!box);select(undefined)}} newNote={()=>create("?",true,pick)}
      />
    <div className="st-body" ref={area} style={{gridTemplateColumns:panel||p.mode==="dual"?(primaryWidth*100)+"% 9px minmax(0,1fr)":"minmax(0,1fr)"}}>
      {visible.map((l,i)=><div className="st-column" key={l} style={{gridColumn:i?3:1,gridRow:1}}>
        <Suspense fallback={<p className="st-waiting">Đang mở sách…</p>}><Pane key={textFile(book,l)} dir={dir} file={textFile(book,l)} lang={l} target={targets[l]} zoom={p.zoom} notes={notes}
          activeId={id} boxMode={box} hiddenBook={cover} onFocus={()=>focus(l)}
          onPosition={pt=>position(l,pt)} onSelect={(spot,text,image)=>{
            if(pairing){finishPair(pairing,l,spot);return}
            select({lang:l,spot,text,image});setBox(false);focus(l);
          }} onOpen={n=>openNote(n,l)} onReady={(pages,stamp,size)=>{
            const key=textFile(book,l);
            setFiles(f=>f[key]?.stamp===stamp&&f[key]?.pages===pages?f:{...f,[key]:{size,stamp,pages}});
          }}/></Suspense>
      </div>)}
      {(panel||p.mode==="dual")&&<div className="st-divider" role="separator" aria-label="Độ rộng sách" tabIndex={0} aria-orientation="vertical"
        onKeyDown={e=>{if(["ArrowLeft","ArrowRight"].includes(e.key))setFrame({...frame,pos:{...p,split:Math.max(.32,Math.min(.68,p.split+(e.key==="ArrowLeft"?-.025:.025)))}})}}
        onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return;const r=area.current!.getBoundingClientRect();const split=Math.min(.68,Math.max(.32,(e.clientX-r.left)/r.width));setFrame(f=>({...f,pos:{...f.pos,split}}))}}/>}
      {panel&&<aside className="st-side">
        <header><span>{titles[panel]}</span><button title="Đóng bảng" aria-label="Đóng bảng" onClick={()=>show("")}><X size={17}/></button></header>
        <div className="st-inside" ref={side}><Suspense fallback={<p className="st-waiting">Đang mở…</p>}>{renderSide()}</Suspense></div>
      </aside>}
    </div>
    <footer className="st-foot">
      <b>{p.ma} · JP {p.jp.page} ↔ VI {p.vi.page}</b>
      <span>{!valid?"Phiên bản sách khác · kiểm tra mốc":(near.near?(near.exact?"":"Gần ")+near.near.label:"Vị trí ước lượng")}</span>
      <button data-action="review" onClick={()=>{setQuery("");show("review")}}>Ôn nhanh · Tra từ</button>
      <span className="st-status">{failed?<button onClick={()=>void flush()}>Lưu lại · {failed}</button>:status}</span>
    </footer>
    {(pick||pairing||box||message||undo)&&<div className="st-pop" role="status">
      {pairing?<><span>Khoanh hoặc chọn vùng tương ứng trên bản {active.toUpperCase()}</span><button onClick={back}>Hủy ghép</button></>:
      pick?<><span>{pick.lang.toUpperCase()} {pick.spot.page} · {pick.text.slice(0,44)||"Vùng đã chọn"}</span>
        {(["•","?","!","✓"] as const).map((m,i)=><button key={m} data-mark={m} onClick={()=>create(m,false,pick)} title={["Tô vàng","Chưa hiểu","Cần nhớ","Đã hiểu"][i]}>{i===0?"Tô vàng":m}</button>)}
        {pick.text&&<button onClick={()=>{setQuery(pick.text.slice(0,180));restore({pos:p,panel:"review"})}}>Tra từ</button>}
        <button onClick={()=>create("?",true,pick)}>Viết ghi chú</button>
        <button onClick={()=>select(undefined)} title="Bỏ chọn"><X size={16}/></button></>:
      box?<><span>Kéo chuột quanh hình hoặc công thức</span><button onClick={()=>setBox(false)}>Hủy</button></>:
      message?<><span>{message}</span><button onClick={()=>say("")}><X size={16}/></button></>:
      undo&&<><span>{undo.label}</span><button onClick={()=>{undo.run();setUndo(undefined)}}>Hoàn tác</button></>}
    </div>}
  </div>;
}
