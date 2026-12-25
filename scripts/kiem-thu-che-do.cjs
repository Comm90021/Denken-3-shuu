// Kiểm đọc một bản, hai bản và việc nhớ lựa chọn. Luôn dùng hồ sơ tạm.
const {app,dialog,ipcMain}=require("electron");
// Không mở trình duyệt thật khi thử nút Hỏi Gemini.
const opened=[],handle0=ipcMain.handle.bind(ipcMain);
ipcMain.handle=(c,f)=>handle0(c,c==="shell:open-external"?async(_e,url)=>{opened.push(url);return {ok:true}}:f);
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
const pdfPath=path.join(out,"ghi-chu.pdf");
dialog.showSaveDialog=async()=>({canceled:false,filePath:pdfPath});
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
 const scroll=async (l,p,y)=>{
  const sel='.st-pane[data-lang="'+l+'"] [data-page="'+p+'"]';
  await until('!!'+Q(sel));
  await js('(()=>{const el='+Q(sel)+',s=el.closest(".st-scroll"),r=el.getBoundingClientRect();window.__scrollStart=performance.now();s.dispatchEvent(new WheelEvent("wheel",{bubbles:true,deltaY:1}));s.scrollTop+=r.y-s.getBoundingClientRect().y+'+y+'*r.height-s.clientHeight*.32})()');
  await wait(720);
 };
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
 const phim=(key,o={})=>js('(()=>{(document.activeElement||document.body).dispatchEvent(new KeyboardEvent("keydown",{key:'+JSON.stringify(key)+',bubbles:true,cancelable:true,...'+JSON.stringify(o)+'}))})()');
 const pane=()=>js('[...document.querySelectorAll(".st-pane")].map(e=>e.dataset.lang).join()');
 const la=async x=>{await until('[...document.querySelectorAll(".st-pane")].map(e=>e.dataset.lang).join()==='+JSON.stringify(x));for(const l of x.split(","))await until('document.querySelector(".st-pane[data-lang='+l+'] .st-canvas canvas")?.width>0')};
 const buoi=async ma=>{await phim("k",{ctrlKey:true});await set(".tn-o input",ma);const m='[...document.querySelectorAll(".tn-muc")].find(e=>e.innerText.includes("Buổi học")&&e.innerText.includes("'+ma+' "))';await until("!!"+m);await js(m+".click()");await until('document.querySelector(".hs-ct-ma")?.textContent==="'+ma+'"')};
 const sang=()=>js('[...document.querySelectorAll(".hs-mo-sach .primary")].map(e=>e.dataset.mo).join()');
 // Mặc định cả hai; chọn bản Việt thì chỉ mở bản Việt, đúng đầu bài.
 await buoi("K25");assert.equal(await sang(),"dual");await snap("30-buoi");
 await click("[data-mo=vi]");await la("vi");await ready("vi",246).catch(()=>{});log("viet",await js('document.querySelector(".st-foot b").innerText'));await snap("31-viet");
 // Đổi bằng phím giữ đúng đoạn, rồi nhớ.
 await set("[data-action=page-input]","253");await js('document.querySelector("[data-action=page-input]").dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,key:"Enter"}))');
 await until('document.querySelector(".st-foot b").innerText.includes("VI 253")');await js('document.activeElement.blur()');
 await phim("1");await la("jp");log("nhat",await js('document.querySelector(".st-foot b").innerText'));assert.match(await js('document.querySelector(".st-foot b").innerText'),/JP 25[67]/);await ready("jp",256);
 await phim("2");await la("jp,vi");await snap("32-ca-hai");await action("mode-jp");await la("jp");
 // Ghi chú bên cạnh một bản: hai cột, sách vẫn là bản Nhật.
 await action("notes");await until('!!document.querySelector(".nb-root")');assert.equal(await pane(),"jp");await snap("33-mot-ban-ghi-chu");
 await close();assert.equal(await sang(),"jp");await wait(500);await snap("34-buoi");
 // Bài chưa mở bao giờ, và Đọc tiếp, đều theo lựa chọn đã nhớ.
 await buoi("K05");await open({ma:"K05"});await la("jp");await close();
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"dashboard"}}))');await until('!!document.querySelector("[data-action=doc-tiep]")');
 const nut=await js('document.querySelector("[data-action=doc-tiep]").innerText');log(nut);assert(nut.includes("JP")&&!nut.includes("VI"));
 await action("doc-tiep");await la("jp");await close();
 // Đòi đúng trang bản Việt thì mở bản Việt; "Đối chiếu" vẫn ra hai bản mà không đổi lựa chọn.
 await open({ma:"K25",book:"KIKAI",lang:"vi",page:253});await la("vi");await close();
 await open({ma:"K25",book:"KIKAI",lang:"jp",page:256,dual:true});await la("jp,vi");await close();
 await open({ma:"K25",resume:true});await la("jp");await close();
 // Khởi động lại vẫn nhớ.
 await new Promise(ok=>{wc.once("did-finish-load",ok);wc.reload()});await reset();await open({resume:true});await la("jp");await close();
}
require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"));
