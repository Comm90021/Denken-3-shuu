import {lazy,Suspense,useEffect,useState} from "react";
import Recovery from "../Recovery";
import {createPortal} from "react-dom";
import {platform} from "../../platform";
import type {Store} from "../../state/useStore";
const Reader=lazy(()=>import("./Reader"));
export type Panel="notes"|"mentors"|"lesson"|"toc"|"backup"|"review"|"";
export type Start={ma?:string;lang?:"jp"|"vi";page?:number;book?:string;panel?:Panel;errorId?:string;dual?:boolean;resume?:boolean};
export function openDesk(start:Start={}){
  window.dispatchEvent(new CustomEvent("denken:so-tay",{detail:start}));
}
export function DeskHost({store}:{store:Store}){
  const [start,setStart]=useState<Start>();
  useEffect(()=>{
    function open(e:Event){
      const next:Start=(e as CustomEvent).detail||{};
      // Nạp song song mã vẽ trang và khung đọc. Trang lời dặn không cần PDF.
      if(next.panel!=="mentors")void import("./Pane").catch(()=>{});
      setStart(next);
    }
    window.addEventListener("denken:so-tay",open);
    return ()=>window.removeEventListener("denken:so-tay",open);
  },[]);
  if(!platform.soTay||!start||!store.data)return null;
  return createPortal(<Recovery close={()=>setStart(undefined)}><Suspense fallback={<div style={{position:"fixed",inset:0,background:"#fcfbf6",color:"#075b45",zIndex:99990,display:"grid",placeItems:"center"}}>Đang mở Sổ tay…</div>}>
    <Reader start={start} store={store} close={()=>setStart(undefined)}/>
  </Suspense></Recovery>,document.body);
}
