// Kiểm tìm nhanh (Ctrl+K), ôn thẻ ghi chú và xuất PDF. Luôn dùng hồ sơ tạm.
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
const xua=new Date(Date.now()-3*864e5).toISOString();
const note=(id,over)=>({id,ma:"K25",book:"KIKAI",title:"",quote:"",thought:"",answer:"",mine:"",source:"Gemini",mark:"?",ask:false,star:false,created:xua,updated:xua,images:[],confidence:"",jp:{page:256,y:.3},vi:{page:253,y:.3},linked:true,origin:"jp",...over});
const anh="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
fs.writeFileSync(path.join(profile,"so-tay.json"),JSON.stringify({version:1,journal:{},pairs:[],notes:[
 note("n1",{title:"Độ rọi là gì",quote:"照度 E",answer:"Quang thông trên diện tích: $$E=\\frac{F}{S}$$",images:[anh]}),
 note("n2",{title:"Tỷ số biến áp",ma:"K01",mark:"!",mine:"$a=N_1/N_2$",jp:{page:31,y:.3},vi:{page:31,y:.3}}),
 note("n3",{title:"Chỉ tô vàng",mark:"•"})]}));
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
 const mo=()=>phim("k",{ctrlKey:true});
 const ketQua=()=>js('[...document.querySelectorAll(".tn-muc")].map(e=>e.innerText.replace(/\\n/g," | "))');
 const tim=async(q,co)=>{await mo();await until('!!document.querySelector(".tn-o input")');await set(".tn-o input",q);await until('[...document.querySelectorAll(".tn-muc")].some(e=>e.innerText.includes('+JSON.stringify(co)+'))',8000);const k=await ketQua();log("tim",q,"->",k.slice(0,3).join(" // "));return k};
 const chan=re=>until('new RegExp('+JSON.stringify(re)+').test(document.querySelector(".st-foot b")?.innerText||"")',20000);
 const luu=async()=>{await until('document.querySelector(".st-status")?.innerText==="Đã lưu"');await wait(450)};
 // Màn Hôm nay đếm thẻ từ sổ đã có sẵn.
 await until('document.querySelector("[data-action=on-the]")?.innerText.includes("Ôn 2 thẻ")',15000);await snap("20-hom-nay");
 // Tìm: buổi, công thức, trang, ghi chú, màn.
 assert.match((await tim("k25","Đọc song ngữ K25"))[0],/Đọc song ngữ K25/);await snap("21-tim");
 await phim("Escape");await until('!document.querySelector(".tn-khung")');
 await click("[data-action=tim-nhanh]");await until('!!document.querySelector(".tn-khung")');await phim("Escape");
 assert.match((await tim("kikai vi 253","KIKAI VI trang 253"))[0],/KIKAI VI trang 253/);
 await phim("Enter");await chan("VI 253");await ready("vi",253);
 // Trong trình đọc: Esc chỉ đóng ô tìm, chọn thì nhảy ngay trong sách đang mở.
 await mo();await until('!!document.querySelector(".tn-khung")');await phim("Escape");await wait(200);assert(await js('!!document.querySelector(".st-desk")&&!document.querySelector(".tn-khung")'));
 for(const q of ["6·7","6.7","(6-7)"]){assert.match((await tim(q,"Công thức (6·7)")).join(),/Công thức/);await phim("Escape")}
 await tim("cong thuc 1.5 kikai","Công thức (1·5)");await phim("Enter");await chan("JP 32");await ready("jp",32);
 await tim("houki 40","HOUKI JP trang 40");await phim("Enter");await chan("JP 40");await until('document.querySelector(".stt-book").innerText==="HOUKI"');await ready("jp",40);
 await tim("quang thong","Độ rọi là gì");await phim("Enter");await until('document.querySelector(".nb-title")?.value==="Độ rọi là gì"');await chan("JP 256");
 assert.equal(await js('document.querySelectorAll(".st-pane").length'),2);
 await tim("luyen tinh","Luyện tính");await phim("Enter");await until('!document.querySelector(".st-desk")&&[...document.querySelectorAll(".nav-item.active")].some(e=>e.innerText.includes("Luyện tính"))');
 // Ôn thẻ: quên thì hỏi lại cuối lượt, chấm bằng phím.
 await tim("on the","Ôn thẻ ghi chú");await phim("Enter");await until('!!document.querySelector(".on-the")');
 assert(!await js('!!document.querySelector(".st-pane")'));assert(!await js('!!document.querySelector(".on-sau")'));
 // Ô nhập ở màn bên dưới giành con trỏ muộn cũng không được cướp phím của thẻ.
 await js('(()=>{const e=document.createElement("input");e.id="cuop";document.querySelector(".main").append(e);e.focus()})()');assert.equal(await js('document.activeElement.id'),"cuop");
 const dau=await js('document.querySelector(".on-the h2").innerText');
 await phim("3");assert.equal(await js('document.querySelector(".on-the h2").innerText'),dau);
 await phim(" ");await until('!!document.querySelector(".on-sau .katex")');await snap("22-the-on");
 await phim("1");await until('document.querySelector(".on-the h2").innerText!=='+JSON.stringify(dau));
 await phim(" ");await phim("3");await until('document.querySelector(".on-the h2")?.innerText==='+JSON.stringify(dau));
 await action("on-sach");await until('!!document.querySelector(".nb-root")&&document.querySelectorAll(".st-pane").length===2');await action("back");
 await until('!!document.querySelector(".st-advice")');await luu();
 let j=(await getData()).journal;const ngay=d=>{const t=new Date(Date.now()+d*864e5),p=n=>String(n).padStart(2,"0");return t.getFullYear()+"-"+p(t.getMonth()+1)+"-"+p(t.getDate())};
 const [quen,nho]=dau==="Độ rọi là gì"?["n1","n2"]:["n2","n1"];
 assert.deepEqual(JSON.parse(j["on:"+quen]),{den:ngay(1),buoc:0});assert.deepEqual(JSON.parse(j["on:"+nho]),{den:ngay(2),buoc:1});
 await until('!!document.querySelector(".on-het")');await snap("23-het-the");await phim("Escape");await until('!document.querySelector(".st-desk")');
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"dashboard"}}))');await wait(300);assert(!await js('!!document.querySelector("[data-action=on-the]")'));
 // Xuất PDF từ Sổ tay. Bản in phải là giấy trắng kể cả lề.
 await tim("so tay","Sổ tay ghi chú");await phim("Enter");await action("print-notes");await until('document.querySelector(".nb-list-tools")?.innerText.includes("Đã lưu PDF")',40000);
 assert(!await js('!!document.querySelector(".in-goc")'));const pdf=fs.readFileSync(pdfPath);assert.equal(pdf.subarray(0,5).toString(),"%PDF-");assert(pdf.length>15000);log("pdf",pdf.length);
 {const {execFileSync}=require("node:child_process"),exe=path.resolve("dist/reader/DenkenReader.exe");
  const b=execFileSync(exe,[],{input:[1,600,"thu",Buffer.from(pdfPath).toString("base64"),"tho"].join("\t")+"\n",maxBuffer:4e7,windowsHide:true}).subarray(8);
  const wd=b.readInt32LE(0),hg=b.readInt32LE(4),px=(x,y)=>[...b.subarray(16+(y*wd+x)*4,19+(y*wd+x)*4)].join();
  const le=[px(5,5),px(wd-6,5),px(5,hg-6),px(wd-6,hg-6),px(wd>>1,hg-60)];log("le giay",le.join(" / "));assert(le.every(v=>v==="255,255,255"),"Lề giấy phải trắng");}
await snap("24-so-tay");
 await luu();assert.equal((await getData()).notes.length,3);await close();
}
require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"));
