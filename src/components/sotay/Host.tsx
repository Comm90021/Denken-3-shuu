import {lazy,Suspense,useEffect,useState} from "react";
import Recovery from "../Recovery";
import {createPortal} from "react-dom";
import {platform} from "../../platform";
import type {Store} from "../../state/useStore";
const Reader=lazy(()=>import("./Reader"));
export type Panel="notes"|"mentors"|"lesson"|"toc"|"backup"|"review"|"cards"|"de"|"";
export type Start={ma?:string;lang?:"jp"|"vi";page?:number;book?:string;panel?:Panel;errorId?:string;noteId?:string;y?:number;dual?:boolean;/** Bỏ trống thì theo lựa chọn đã nhớ. */mode?:"jp"|"vi"|"dual";resume?:boolean;/** Câu đề cũ mở sẵn, đi cùng panel "de". */cau?:string};
export function openDesk(start:Start={}){
  window.dispatchEvent(new CustomEvent("denken:so-tay",{detail:start}));
}
export function DeskHost({store}:{store:Store}){
  const [start,setStart]=useState<Start>();
  useEffect(()=>{
    function open(e:Event){
      const next:Start=(e as CustomEvent).detail||{};
      // Nạp song song mã vẽ trang và khung đọc. Trang lời dặn không cần PDF.
      if(next.panel!=="mentors"&&next.panel!=="cards")void import("./Pane").catch(()=>{});
      // Ô nhập của màn bên dưới không được giữ con trỏ, nếu không phím tắt sẽ gõ vào đó.
      const giu=document.activeElement;
      if(giu instanceof HTMLElement&&!giu.closest(".st-desk"))giu.blur();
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
