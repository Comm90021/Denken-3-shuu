import {HOC,monSach,timBuoi} from "../../lib/hoc";
import anchors from "./anchors.json";
import type {Start} from "./Host";
import {cheDo} from "./tien-ich";
import {labelFor,matchSpot,type Lang,type NotebookData,type Pair,type Spot} from "./model";

type Atlas={size:number[];count:number[];pairs:[string,number,number,number,number,boolean][]};
export type Position={book:string;ma:string;active:Lang;mode:Lang|"dual";jp:Spot;vi:Spot;zoom:number;sync:boolean;split:number;/** Phần bề ngang của bảng bên phải. */side?:number};
export const other=(s:Lang):Lang=>s==="jp"?"vi":"jp";
export const textFile=(book:string,s:Lang)=>book+"_"+s.toUpperCase()+".pdf";
export const atlas=(book:string)=>(anchors as unknown as Record<string,Atlas>)[book];
export function lessons(book:string){return HOC.buoi.filter(b=>b.mon===book.toLowerCase()&&b.loai==="hoc")}
export function atPage(book:string,lang:Lang,pt:Spot,fallback=""){
  if(book==="KIKAI"&&pt.page===37)return pt.y<(lang==="jp"?.865:.83)?"K01":"K02";
  const matches=lessons(book).filter(b=>{
    const r=lang==="jp"?b.trangJp:b.trangVi;
    return r&&r[0]<=pt.page&&r[1]>=pt.page;
  });
  return matches.find(b=>b.ma===fallback)?.ma||matches[0]?.ma||fallback;
}
export function mappings(book:string,manual:Pair[],valid:boolean){
  const base:Pair[]=valid?(atlas(book)?.pairs||[]).map(([key,p,y,q,z,verified])=>({book,label:labelFor(key),jp:{page:p,y},vi:{page:q,y:z},verified})):[];
  if(valid)for(const b of lessons(book)){
    if(!b.trangVi)continue;
    const p=b.trangJp[0],q=b.trangVi[0];
    if(base.some(v=>Math.abs(v.jp.page-p)<=1||Math.abs(v.vi.page-q)<=1))continue;
    const prev=base.filter(m=>m.jp.page<p).sort((a,b)=>b.jp.page-a.jp.page)[0];
    const next=base.filter(m=>m.jp.page>p).sort((a,b)=>a.jp.page-b.jp.page)[0];
    if((!prev||prev.vi.page<q)&&(!next||next.vi.page>q))base.push({book,jp:{page:p,y:.04},vi:{page:q,y:.04},verified:false,label:b.ma+" · Đầu bài"});
  }
  return [...manual.filter(m=>m.book===book),...base];
}
/** Đọc một bản thì bản đó phải là bản đang chọn. */
export const withMode=(p:Position,mode:Position["mode"]):Position=>mode==="dual"?{...p,mode}:{...p,mode,active:mode};
export function startAt(start:Start,data:NotebookData):Position{
  let mode=start.mode??(start.dual?"dual":cheDo());
  // Đòi đúng một trang của bản kia thì phải mở bản đó.
  if(mode!=="dual"&&start.lang&&start.page)mode=start.lang;
  if(start.resume){
    const old=data.journal[start.ma?"last:"+start.ma:"last"];
    if(old)try{
      const p=JSON.parse(old) as Position;
      if(atlas(p.book)&&["jp","vi"].includes(p.active)&&["dual","jp","vi"].includes(p.mode)&&typeof p.ma==="string"&&
        p.zoom>=60&&p.zoom<=220&&p.split>=.25&&p.split<=.75&&(p.side===undefined||p.side>=.2&&p.side<=.6)&&[p.jp,p.vi].every(a=>Number.isInteger(a.page)&&a.page>=1&&a.page<=10000&&a.y>=0&&a.y<=1))
        return withMode(p,mode);
    }catch{/* A broken bookmark must never lock the notebook. */}
  }
  const b=timBuoi(start.ma||"K01")||timBuoi("K01")!;
  const book=start.book||monSach.get(b.mon)!.ma;
  const active=start.lang||"jp";
  const page=start.page||(active==="jp"?b.trangJp[0]:b.trangVi?.[0])||1;
  const y=start.y??(book==="KIKAI"&&page===37?(b.ma==="K02"?(active==="jp"?.871:.836):(active==="jp"?.294:.276)):.05);
  let jp:Spot={page:b.trangJp[0],y:.05},vi:Spot={page:b.trangVi?.[0]||1,y:.05};
  if(start.page||page===37&&book==="KIKAI"){
    const pt={page,y};
    const peer=matchSpot(active,pt,mappings(book,data.pairs,true),atlas(book)?.count[active==="jp"?1:0]||10000).spot;
    jp=active==="jp"?pt:peer;vi=active==="vi"?pt:peer;
  }
  return withMode({book,ma:start.ma||atPage(book,active,{page,y},b.ma),active,mode,jp,vi,zoom:100,sync:true,split:.5},mode);
}
export function point(a:Spot){return {page:a.page,y:Math.min(1,a.y+(a.h||0)/2),stamp:a.stamp}}
