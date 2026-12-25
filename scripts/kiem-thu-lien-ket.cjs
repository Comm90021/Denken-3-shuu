// Electron integration check. Always use a new temporary user profile.
const {app,BrowserWindow,dialog}=require("electron");
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {setTimeout:wait}=require("node:timers/promises");
const out=process.env.DENKEN_TEST_OUT;
if(!out||!path.isAbsolute(out)) throw Error("Set DENKEN_TEST_OUT");
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(out,"trial-"));
process.env.DENKEN_USER_DATA=profile;
delete process.env.NODE_ENV;delete process.env.DENKEN_CHUP;
const log=(...a)=>fs.appendFileSync(path.join(out,"result.txt"),a.join(" ")+"\n");
const savePath=path.join(out,"notebook.json");
dialog.showSaveDialog=async(_arg,opts)=>({canceled:false,filePath:opts?.defaultPath?.endsWith(".zip")?path.join(out,"all.zip"):savePath});
const sample={schemaVersion:8,progress:{},settings:{},dailyLog:{},badges:{},examResults:[],hocSach:{K01:{ghiChu:"Ghi chú cũ giữ nguyên",hieu:[1]}},hoatDong:{},luyenTinh:{},soLoi:[]};
fs.writeFileSync(path.join(profile,"data.json"),JSON.stringify(sample));
log("Start",new Date().toISOString(),profile);
let win;
app.on("browser-window-created",(_,w)=>{
 w.setSkipTaskbar(true); w.setOpacity(0);w.setIgnoreMouseEvents(true);
 w.show=()=>w.showInactive();
 if(win)return;
 win=w; const wc=w.webContents;
 wc.on("render-process-gone",(_,i)=>{log("CRASH",i.reason);app.exit(1)});
 wc.on("console-message",(_,i)=>{if(i?.level==="error"||i?.level==="warning")log(i.level,i.message?.slice(0,270))});
 wc.once("did-finish-load",()=>run(w).then(()=>{log("PASS");app.quit()}).catch(async e=>{
   log("FAIL",e.stack);log(await wc.executeJavaScript("document.body.innerText.slice(-1400)").catch(()=>"?"));await snap("failure").catch(()=>{});app.exit(1);
 }));
});
async function snap(name){
 await wait(320);
 // Chụp cửa sổ ẩn đôi khi hụt (UnknownVizError) khi máy bận: thử lại vài lần.
 let img;
 for(let i=0;!img;i++)try{img=await win.webContents.capturePage(undefined,{stayHidden:true})}catch(e){if(i>=5)throw e;await wait(500)}
 fs.writeFileSync(path.join(out,name+".png"),img.resize({width:1150}).toPNG());
}
async function run(w){
 const wc=w.webContents;
 const js=s=>wc.executeJavaScript(s,true);
 const Q=sel=>"document.querySelector("+JSON.stringify(sel)+")";
 const until=async(exp,timeout=43000)=>{
  const t=Date.now();let result;
  while(Date.now()-t<timeout){result=await js(exp);if(result)return result;await wait(120)}
  throw Error("Timeout "+exp);
 };
 const click=async sel=>{await until("!!"+Q(sel));await js(Q(sel)+".click()");await wait(120)};
 const action=x=>click('[data-action="'+x+'"]');
 const set=async(sel,value)=>{
   await until("!!"+Q(sel));
   await js("(()=>{const el="+Q(sel)+";Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,"+JSON.stringify(value)+");el.dispatchEvent(new Event('input',{bubbles:true}))})()");
   await wait(140)
 };
 const open=async detail=>{await js('window.dispatchEvent(new CustomEvent("denken:so-tay",{detail:'+JSON.stringify(detail)+'}))');await until('!!document.querySelector(".st-desk [data-action=notes]")')};
 const ready=async(l,p)=>{
  const s='.st-pane[data-lang="'+l+'"] [data-page="'+p+'"]';
  await until(Q(s+" canvas")+"?.width>0",105000);
  await until(Q(s+" .st-text")+"?.textContent.length>30",60000);
  return await js(Q(s+" .st-text")+".textContent.slice(0,30)");
 };
 const close=async()=>{await action("close");await until('!document.querySelector(".st-desk")')};
 const getData=async()=>JSON.parse(await js("window.denken.soTay.load()"));
 const reset=async()=>{await until('!!document.querySelector(".vui-hoc-mo")',40000)};
 await reset();
 assert.equal(await js("typeof window.denken.soTay.read"),"function");

 await wait(400);
 const clickLike=async(sel,label)=>{
   const cmd='Array.from(document.querySelectorAll('+JSON.stringify(sel)+')).find(el=>el.textContent.includes('+JSON.stringify(label)+'))';
   await until("!!"+cmd);await js(cmd+".click()");await wait(190);
 };
 const link=label=>clickLike(".k01-link",label);
 const why=async()=>{await clickLike(".k01-section-head button","Vì sao");await click(".k01-levels button:nth-child(2)")};
 await open({ma:"K01",panel:"lesson"});await why();
 await link("R06");await ready("jp",83);
 await until('document.querySelector(".st-foot b")?.textContent.includes("R06")');await snap("01-R06");
 await action("back");await ready("jp",29);await why();
 await link("(1.5)");await ready("jp",32);
 await action("new-note");await set(".nb-title","Tại sao phải bình phương tỉ số vòng dây?");
 await click(".nb-more summary");
 await until('!!document.querySelector(".nb-more[open] .nb-error-row select")');
 await js('(()=>{const e=document.querySelector(".nb-error-row select");e.value="cong-thuc";e.dispatchEvent(new Event("change",{bubbles:true}))})()');
 await click(".nb-error-row button");await until('document.querySelector(".nb-note")?.innerText.includes("đã có trong Sổ lỗi")');
 await js('document.querySelector(".nb-more").scrollIntoView({block:"center"})');await snap("02-error");await close();await wait(1600);
 const n=(await getData()).notes[0],d=await js("window.denken.load()");
 assert(n.errorId);assert.equal(n.jp.page,32);assert.equal(d.soLoi.length,1);
 assert.equal(d.soLoi[0].id,n.errorId);assert.equal(d.soLoi[0].dangId,"KIKAI-1-1.quy_doi");
 assert.equal(d.hocSach.K01.xong,null);assert.deepEqual(d.progress,{});
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"review"}}))');
 await click(".sl-mode");await until('!!document.querySelector(".sl-trang")');
 await snap("03-so-loi");
 await clickLike("button","Sổ tay");await ready("jp",32);await until('!!document.querySelector(".nb-note")');
 log("R06 and K01 return, tagged error, no XP OK");await close();
 await open({ma:"K02"});await ready("jp",37);
 await until('document.querySelector(".st-foot b")?.innerText.includes("K02")');await snap("04-K02");await close();
 missing=true;
 await open({ma:"K01",page:32,dual:true});await ready("jp",32);
 await until('!!document.querySelector(".st-pane[data-lang=vi] [role=alert]")');
 await snap("05-one-book");await action("notes");await click(".nb-item");await ready("jp",32);
 await until('!!document.querySelector(".nb-note")');
 await close();assert.equal((await getData()).notes.length,1);
 log("K02, missing VI still reads JP and notes OK");
}
let missing=false;
const ipc=require("electron").ipcMain;
const handle=ipc.handle.bind(ipc);
ipc.handle=(channel,handler)=>channel!=="st:read"?handle(channel,handler):handle(channel,(e,dir,file,...rest)=>{
 if(missing&&file==="KIKAI_VI.pdf")throw Error("Missing book (test)");
 return handler(e,dir,file,...rest);
});
require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"));
