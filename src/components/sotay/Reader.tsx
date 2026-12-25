import {lazy,Suspense,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from "react";
import {ArrowLeft,Bookmark,ChevronRight,X,Download,Upload} from "lucide-react";
import {platform} from "../../platform";
import {ganCuaCau,monSach,thuMucSach,timBuoi} from "../../lib/hoc";
import {diToi} from "../../lib/vui-bus";
import type {Store} from "../../state/useStore";
import {day,matchSpot,parseData,type Lang,type Note,type NotebookData,type Spot} from "./model";
import {atlas,lessons,mappings,startAt,other,point,atPage,textFile,type Position} from "./navigation";
import type {Start,Panel} from "./Host";
const Pane=lazy(()=>import("./Pane"));
const StudyTools=lazy(()=>import("./StudyTools"));
const K01=lazy(()=>import("./K01"));
import Toolbar from "./Toolbar";
import {hoiGemini,mauDaChon,nhoCheDo,nhoCho,nhoMau,toanManHinh,type Mau} from "./tien-ich";
const Mentors=lazy(()=>import("./Mentors"));
const Notebook=lazy(()=>import("./Notebook"));
const Cards=lazy(()=>import("./Cards"));
const DeCu=lazy(()=>import("./DeCu"));
import {cham as chamThe,denHan,khoa,lichCua,nhoHen} from "./on-ghi-chu";
import {useChamCau} from "../SoLoi";
import {dapAnChu} from "../ChonDapAn";
import {itemById} from "../../lib/catalog";
import type {CatalogItem} from "../../lib/types";
import "./reader.css";

type Args={start:Start;store:Store;close:()=>void};
type Frame={pos:Position;panel:Panel;id?:string};
type Pick={lang:Lang;spot:Spot;text:string;image?:string};
type FileInfo={size:number;stamp:string;pages:number};
const api=platform.soTay!;
const titles={review:"Ôn nhanh và tra từ",notes:"Sổ tay",mentors:"Lời senpai dặn",cards:"Ôn ghi chú",lesson:"Ngoài đời và vì sao",toc:"Mục lục",backup:"Dữ liệu Sổ tay",de:"Đề cũ","":""};
const langs:Lang[]=["jp","vi"];
function atNote(p:Position,n:Note):Position{
  return {...p,book:n.book,ma:n.ma,jp:point(n.jp),vi:point(n.vi)};
}
function init(start:Start,d:NotebookData):Frame{
  const n=start.errorId?d.notes.find(m=>m.errorId===start.errorId):start.noteId?d.notes.find(m=>m.id===start.noteId):undefined;
  const pos=startAt(start,d);
  return {pos:n?atNote(pos,n):pos,panel:start.panel||(n&&start.noteId?"notes":""),id:n?.id};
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
  // Đề cũ: câu đang mở và kết quả trong lần đọc này, giữ nguyên khi đổi qua lại giữa các bảng.
  const [cau,setCau]=useState(start.cau);
  const [ketDe,setKetDe]=useState<Record<string,"correct"|"wrong">>({});
  const phienDe=useRef(Symbol());
  const chamDe=useChamCau(store,phienDe.current);
  const [cover,setCover]=useState(false);
  const [mau,setMau]=useState<Mau>(mauDaChon);
  const doiMau=(m:Mau)=>{setMau(m);nhoMau(m)};
  const [message,say]=useState("");
  const [status,setStatus]=useState("");
  const [failed,setFailed]=useState("");
  const [undo,setUndo]=useState<{label:string;run:()=>void}>();
  const side=useRef<HTMLDivElement>(null);
  const area=useRef<HTMLDivElement>(null);
  const frame={pos:p,panel,id};
  /** Trang đứng riêng, không mở sách. */
  const rieng=panel==="mentors"||panel==="cards";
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
  // Mở bảng bên phải không được cất bớt sách: hai sách và bảng thành ba cột.
  const visible:Lang[]=p.mode==="dual"?langs:[p.mode];
  const fields=JSON.stringify(p);
  const last=useRef({data,pos:p});
  // Vị trí mới nhất của từng bài trong phiên này, luôn mới hơn data.journal.
  const visited=useRef<Record<string,string>>({});
  const asked=useRef(new Set<string>());
  const seq=useRef(0);
  const serialise=useCallback(()=>{
    const {data:d,pos}=last.current;
    nhoHen(d);
    nhoCho({ma:pos.ma,book:pos.book,jp:pos.jp.page,vi:pos.vi.page});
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
    if(rieng||asked.current.has(book))return;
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
    return startAt({ma,resume:true,mode:p.mode},{...data,journal:{...data.journal,...visited.current}});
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
    if(next==="de"&&cau&&ganCuaCau(cau)?.buoi?.ma!==p.ma)setCau(undefined);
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
  /** Thôi trang đứng riêng: từ sách sang thì về sách, từ ngoài vào thì đóng. */
  function thoi(){if(panel==="cards"&&history.length)back();else void leave()}
  // Tìm nhanh (Ctrl+K) nhảy tới chỗ khác khi sách đang mở sẵn.
  useEffect(()=>{
    const di=(e:Event)=>{
      const next:Start=(e as CustomEvent).detail||{};
      setCau(next.cau);
      const to=init({...next,mode:next.mode??(next.dual?"dual":p.mode)},{...data,journal:{...data.journal,...visited.current,last:fields}});
      remember();
      restore({...to,pos:{...to.pos,zoom:p.zoom,sync:p.sync,split:p.split,side:p.side}});
    };
    const dong=(e:Event)=>void leave((e as CustomEvent).detail);
    window.addEventListener("denken:so-tay",di);
    window.addEventListener("denken:dong-so-tay",dong);
    return ()=>{window.removeEventListener("denken:so-tay",di);window.removeEventListener("denken:dong-so-tay",dong)};
  });
  function position(lang:Lang,at:Spot,manual=false,align=false){
    const peer=other(lang);
    const snap=align||p.sync||p.mode!=="dual";
    const to=snap?point(linked(lang,at).spot):null;
    setFrame(old=>({...old,pos:{...old.pos,active:lang,ma:atPage(book,lang,at,old.pos.ma),[lang]:at,...(to?{[peer]:to}:{})}}));
    if(to||manual)setTargets(t=>({...t,...(manual?{[lang]:{...at}}:{}),...(to?{[peer]:to}:{})}));
  }
  function changeMode(mode:Position["mode"]){
    if(mode===p.mode)return;
    nhoCheDo(mode);
    let pos={...p,mode};
    if(mode!=="dual"&&mode!==active){
      if(p.sync||p.mode!=="dual")pos[mode]=point(linked(active,p[active]).spot);
      pos.active=mode;pos.ma=atPage(book,mode,pos[mode],pos.ma);
    }
    if(mode==="dual"&&p.mode!=="dual"&&p.sync)pos[other(active)]=point(linked(active,p[active]).spot);
    restore({pos,panel,id});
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
  /** Đưa câu đề cũ vào thẻ ôn. Mỗi câu một thẻ: đã có thì chỉ hẹn lại từ mai. */
  function theDe(i:CatalogItem,anh?:string){
    const ma=ganCuaCau(i.id)?.buoi?.ma;
    if(!ma)return;
    const nid="de:"+i.id,time=new Date().toISOString();
    const co=data.notes.some(n=>n.id===nid);
    const cho=ma===p.ma?p:startAt({ma,mode:p.mode},data);
    update(d=>{
      const cu=d.notes.find(n=>n.id===nid);
      if(cu)return {...d,notes:!cu.images.length&&anh?d.notes.map(n=>n===cu?{...n,images:[anh]}:n):d.notes,
        journal:{...d.journal,[khoa(nid)]:JSON.stringify(chamThe(lichCua(d.journal,cu),"quen",day()))}};
      const n:Note={id:nid,book:cho.book,ma,origin:"jp",linked:false,mark:"?",created:time,updated:time,title:`Đề cũ ${i.exam} ${i.question} · ${i.nameVi||i.name}`.slice(0,140),
        quote:i.name,thought:"",answer:dapAnChu(i)&&"Đáp án đúng: **"+dapAnChu(i)+"**",mine:"",source:"過去問",images:anh?[anh]:[],
        jp:point(cho.jp),vi:point(cho.vi),ask:false,star:false,confidence:""};
      return {...d,notes:[n,...d.notes]};
    });
    if(!co)setUndo({label:"Đã thêm câu này vào thẻ ôn",run:()=>update(d=>({...d,notes:d.notes.filter(n=>n.id!==nid)}))});
  }
  const turn=(page:number)=>{
    if(Number.isInteger(page)&&page>=1&&page<=count(active)){if(!pairing)remember();position(active,{page,y:.05},true)}
  };
  /** Hỏi về vùng vừa chọn: tạo sẵn ghi chú để dán lời giải vào đúng chỗ. */
  async function ask(chosen:Pick){
    create("?",true,chosen);
    say(await hoiGemini(`${book} ${chosen.lang.toUpperCase()} trang ${chosen.spot.page} (bài ${p.ma})`,chosen.text,chosen.image));
  }
  function shortcut(e:KeyboardEvent,el:Element|null):boolean{
    if(e.key==="F11"){toanManHinh();return true}
    // Đang ở câu đề cũ thì 1–5 là chọn đáp án.
    if(/^[1-5]$/.test(e.key)&&el?.closest(".dc-cau"))return false;
    if(rieng||e.altKey)return false;
    const zoom=(z:number)=>{setFrame(f=>({...f,pos:{...f.pos,zoom:Math.min(220,Math.max(60,z))}}));return true};
    if(e.ctrlKey||e.metaKey){
      if(e.key==="="||e.key==="+")return zoom(p.zoom+10);
      if(e.key==="-")return zoom(p.zoom-10);
      if(e.key==="0")return zoom(100);
      return false;
    }
    if(e.repeat&&!e.key.startsWith("Arrow"))return false;
    if(el?.closest("input,textarea,select,[contenteditable],[role=separator],.stt-menu,.nb-formula"))return false;
    // Trang rộng hơn khung thì để mũi tên ngang kéo trang như thường.
    if(e.key==="ArrowLeft"&&p.zoom<=100){turn(p[active].page-1);return true}
    if(e.key==="ArrowRight"&&p.zoom<=100){turn(p[active].page+1);return true}
    switch(e.key.toLowerCase()){
      case "1":changeMode("jp");return true;
      case "2":changeMode("dual");return true;
      case "3":changeMode("vi");return true;
      case "n":create("?",true,pick);return true;
      case "s":show("notes");return true;
      case "e":show("de");return true;
      case "k":setBox(!box);select(undefined);return true;
      case "g":if(pick){void ask(pick);return true}return false;
      case "d":doiMau(mau==="toi"?"sang":"toi");return true;
    }
    return false;
  }
  function handleKey(e:KeyboardEvent){
    if(e.isComposing)return;
    const el=e.target instanceof Element?e.target:null;
    if(shortcut(e,el)){e.preventDefault();e.stopImmediatePropagation();return}
    if(e.key==="Escape"){
      // Ô tìm chữ, ô số trang và bảng tùy chọn tự xử lý Esc và tự chặn lan truyền.
      if(el?.closest(".st-find,.stt-page-input,.nb-formula")||document.querySelector(".stt-menu"))return;
      e.stopImmediatePropagation();e.preventDefault();
      // Giữ Esc để đóng ô tìm chữ không được đóng luôn trình đọc.
      if(e.repeat)return;
      if(pick)select(undefined);else if(pairing)back();else if(box)setBox(false);else if(panel&&!rieng)show("");else thoi();
    }else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!el?.closest(".st-desk,input,textarea,select,[contenteditable]")){
      // Trong .st-desk, phím phải tới được Pane; khung ngoài cùng đã chặn lan ra ứng dụng.
      if(["1","2","3","4","5"," "].includes(e.key))e.stopPropagation();
    }
  }
  useEffect(()=>{window.addEventListener("keydown",handleKey,true);return ()=>window.removeEventListener("keydown",handleKey,true)});
  // Ctrl + lăn chuột để phóng, như mọi trình đọc PDF. React gắn wheel ở chế độ passive nên phải tự gắn.
  const reading=!rieng;
  useEffect(()=>{
    const el=area.current;
    if(!el)return;
    const onWheel=(e:WheelEvent)=>{
      if(!e.ctrlKey||!(e.target instanceof Element)||!e.target.closest(".st-pane"))return;
      e.preventDefault();e.stopPropagation();
      setFrame(f=>({...f,pos:{...f.pos,zoom:Math.min(220,Math.max(60,f.pos.zoom+(e.deltaY<0?10:-10)))}}));
    };
    el.addEventListener("wheel",onWheel,{passive:false,capture:true});
    return ()=>el.removeEventListener("wheel",onWheel,true);
  },[reading]);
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
    if(panel==="notes")return <Notebook ask={async n=>say(await hoiGemini(`${n.book} ${n.origin.toUpperCase()} trang ${n[n.origin].page} (bài ${n.ma})`,[n.quote,n.thought&&"Mình đang nghĩ: "+n.thought].filter(Boolean).join("\n\n")||n.title,n.quote?undefined:n.images[0]))}
      review={()=>{remember();restore({pos:p,panel:"cards"})}} due={selected?0:denHan(data,day()).length}
      create={()=>create("•",true,pick)} selected={selected} notes={data.notes} open={openNote} back={()=>restore({pos:p,panel:"notes"})}
      today={day()} hideBook={setCover} patch={patch} remove={()=>{
        if(id)save(khoa(id),"");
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
    if(panel==="de")return <DeCu ma={p.ma} data={store.data!} cau={cau} chon={setCau} ket={cau?ketDe[cau]:undefined}
      cham={(c,kq,anh)=>{chamDe.cham(c,kq);setKetDe(k=>({...k,[c]:kq}));if(kq==="wrong")theDe(itemById.get(c)!,anh)}}
      lamLai={c=>setKetDe(({[c]:_,...con})=>con)} tuyChon={chamDe.tuyChon}
      coThe={!!cau&&data.notes.some(n=>n.id==="de:"+cau)} themThe={(c,anh)=>theDe(itemById.get(c)!,anh)}
      hoi={async(i,anh)=>say(await hoiGemini(`過去問 ${i.exam} ${i.question}`,[i.name,i.nameVi].filter(Boolean).join("\n"),anh))}/>;
    if(panel==="cards")return <Cards notes={data.notes} journal={data.journal} today={day()} save={save} open={n=>openNote(n)}/>;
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
        return <button key={k} className="st-row" onClick={()=>{remember();restore({pos:startAt({ma,resume:true,mode:p.mode},{...data,journal:{["last:"+ma]:data.journal[k]!}}),panel:""})}}>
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
  if(rieng)return <div className="st-desk st-advice" data-mau={mau} role="dialog" aria-modal="true" aria-label={titles[panel]} onKeyDown={e=>e.stopPropagation()}>
    <header className="st-advice-bar">
      <button type="button" data-action="close" onClick={thoi}><ArrowLeft size={17}/> Quay lại</button>
      <span className="st-status">{failed?<button onClick={()=>void flush()}>Lưu lại · {failed}</button>:status}</span>
    </header>
    <div className="st-inside" ref={side}><Suspense fallback={<p className="st-waiting">Đang mở…</p>}>{renderSide()}</Suspense></div>
  </div>;
  const dual=p.mode==="dual",sideWidth=p.side??.34;
  const columns=[
    dual?`minmax(0,${p.split}fr) 9px minmax(0,${1-p.split}fr)`:"minmax(0,1fr)",
    panel?`9px ${(sideWidth*100).toFixed(2)}%`:"",
  ].join(" ");
  const drag=(x:number,kind:"split"|"side")=>{
    const r=area.current!.getBoundingClientRect();
    setFrame(f=>{
      const s=f.pos.side??.34;
      if(kind==="side")return {...f,pos:{...f.pos,side:Math.min(.55,Math.max(.22,(r.right-x)/r.width))}};
      const books=r.width*(f.panel?1-s:1);
      return {...f,pos:{...f.pos,split:Math.min(.7,Math.max(.3,(x-r.left)/books))}};
    });
  };
  const divider=(kind:"split"|"side",column:number)=><div key={kind} className="st-divider" data-kind={kind} role="separator" tabIndex={0}
    aria-label={kind==="split"?"Độ rộng hai sách":"Độ rộng bảng bên phải"} aria-orientation="vertical" style={{gridColumn:column}}
    onKeyDown={e=>{
      if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
      const by=e.key==="ArrowLeft"?-.025:.025;
      setFrame(f=>({...f,pos:{...f.pos,...(kind==="split"
        ?{split:Math.min(.7,Math.max(.3,f.pos.split+by))}
        :{side:Math.min(.55,Math.max(.22,(f.pos.side??.34)-by))})}}));
    }}
    onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
    onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e.clientX,kind)}}/>;
  const focus=(l:Lang)=>setFrame(f=>f.pos.active===l?f:{...f,pos:{...f.pos,active:l,ma:atPage(f.pos.book,l,f.pos[l],f.pos.ma)}});
  return <div className="st-desk" data-mau={mau} role="dialog" aria-modal="true" aria-label="Đọc sách" onKeyDown={e=>e.stopPropagation()}>
    <Toolbar book={book} ma={p.ma} mode={p.mode} active={active} jp={p.jp.page} vi={p.vi.page} total={count(active)} panel={panel}
      zoom={p.zoom} setZoom={zoom=>setFrame(f=>({...f,pos:{...f.pos,zoom}}))}
      sync={p.sync} toggleSync={()=>{
        setFrame(f=>({...f,pos:{...f.pos,sync:!p.sync}}));
        if(!p.sync)position(active,p[active],false,true);
      }}
      align={()=>position(active,p[active],false,true)} setMode={changeMode}
      show={show} chrome={()=>void chrome()} close={()=>void leave()} back={history.length?back:undefined}
      go={turn} mau={mau} setMau={doiMau} fullscreen={toanManHinh}
      pinned={!!pinned&&pinned===fields} pin={()=>{const keep=pinned!==fields;save(pinKey,keep?fields:"");say(keep?"Đã ghim trong Mục lục.":"Đã bỏ ghim.")}}
      box={box} toggleBox={()=>{setBox(!box);select(undefined)}} newNote={()=>create("?",true,pick)}
      />
    <div className="st-body" ref={area} style={{gridTemplateColumns:columns}}>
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
      {dual&&divider("split",2)}
      {panel&&divider("side",dual?4:2)}
      {panel&&<aside className="st-side" style={{gridColumn:dual?5:3}}>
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
        {pick.text&&<button data-action="copy" onClick={async()=>{try{await navigator.clipboard.writeText(pick.text);select(undefined);say("Đã chép đoạn chữ.")}catch{say("Chưa chép được.")}}}>Chép</button>}
        <button data-action="ask-gemini" title="Chép câu hỏi, mở Gemini và tạo sẵn ghi chú để dán lời giải (G)" onClick={()=>void ask(pick)}>Hỏi Gemini</button>
        <button onClick={()=>create("?",true,pick)}>Viết ghi chú</button>
        <button onClick={()=>select(undefined)} title="Bỏ chọn"><X size={16}/></button></>:
      box?<><span>Kéo chuột quanh hình hoặc công thức</span><button onClick={()=>setBox(false)}>Hủy</button></>:
      message?<><span>{message}</span><button onClick={()=>say("")}><X size={16}/></button></>:
      undo&&<><span>{undo.label}</span><button onClick={()=>{undo.run();setUndo(undefined)}}>Hoàn tác</button></>}
    </div>}
  </div>;
}
