// Chạy bằng electron, nạp dist/electron/main.js hoặc app.asar trên hồ sơ thử độc lập.
// Không dùng phiên học thật, không cần công tắc kiểm thử trong bản phát hành.
const {app, BrowserWindow} = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {setTimeout: wait} = require("node:timers/promises");
const dir=process.env.DENKEN_TEST_OUT;
if (!dir || !path.isAbsolute(dir)) throw Error("Cần DENKEN_TEST_OUT");
fs.mkdirSync(dir,{recursive:true});
const temp=fs.mkdtempSync(path.join(dir,"profile-"));
process.env.DENKEN_USER_DATA = temp;
delete process.env.DENKEN_CHUP;
delete process.env.NODE_ENV;
const target=process.env.DENKEN_TEST_APP || process.cwd();
const log=(...args)=>fs.appendFileSync(path.join(dir,"result.txt"),args.join(" ")+"\n");
const localDate=new Date();
const day=new Date(localDate.getTime()-localDate.getTimezoneOffset()*60000).toISOString().slice(0,10);
const data=JSON.parse(fs.readFileSync(path.join(process.cwd(),"src/data/catalog.json"),"utf8"));
const id=data.items[0].id;
const sample={schemaVersion:7,progress:{[id]:{status:"wrong",history:[{date:day,result:"wrong",level:1}],notes:[],links:[],nextReview:day,srsLevel:1}},settings:{phutBuoi:[25,10,5]},dailyLog:{},badges:{},examResults:[],hocSach:{},hoatDong:{},luyenTinh:{}};
sample.thiThang=[{id:"thi-thu",mon:"kikai",tu:day,den:day,diem:null,nguong:60}];
for (const dang of ["KIKAI-1-1.quy_doi","KIKAI-1-2.ngan_mach","KIKAI-1-3.hieu_suat"]) {
  sample.luyenTinh[dang]={lam:1,dung:0,lanCuoi:day,chuoi:0,chuoiMax:0};
}
fs.writeFileSync(path.join(temp,'data.json'),JSON.stringify(sample));
let main;
app.on("browser-window-created",(_,win)=>{
  win.setSkipTaskbar(true);
  win.setOpacity(0);
  win.setIgnoreMouseEvents(true);
  win.show=()=>win.showInactive();
  if (main) {
    win.focus=()=>{};
    return;
  }
  main=win;
  win.webContents.once("render-process-gone",(_,info)=>{
    log("FAIL renderer",info.reason,info.exitCode);
    app.exit(1);
  });
  win.webContents.on("console-message",(_ev,info)=>{ if(info?.level==="error")log("ERR",info.message?.slice(0,300)); });
  win.webContents.once("did-finish-load",()=>run(win).then(()=>{log("PASS");app.quit()}).catch(async err=>{
    log("FAIL",err.stack);
    log(await win.webContents.executeJavaScript("document.body.innerText.slice(-700)").catch(()=>"?"));
    app.exit(1);
  }));
});
async function run(win) {
 const js=source=>win.webContents.executeJavaScript(source);
 const snap=async name=>{
   if(!process.env.DENKEN_TEST_CAPTURE) return;
   await wait(520);
   const im=await win.webContents.capturePage(undefined,{stayHidden:true});
   fs.writeFileSync(path.join(dir,name+".png"),im.resize({width:1120}).toPNG());
 };
 // Đọc đĩa (window.denken.load) thì thưa hơn, kẻo chính bài thử giữ data.json lúc app đang ghi.
 async function until(q,timeout=9000) {
  const nhip=q.includes("denken.load")?300:45;
  const t=Date.now();while(Date.now()-t<timeout){if(await js(q))return;await wait(nhip)}
  throw Error("Timeout: "+q);
 }
 const click=async sel=>{await until("!!document.querySelector("+JSON.stringify(sel)+")");await js("document.querySelector("+JSON.stringify(sel)+").click()")};
 const session=async ma=>{
  await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"hocSach",buoi:"'+ma+'"}}))');
  await until('document.querySelector(".hs-ct-ma")?.textContent==="'+ma+'"');
 };
 const ready=async (file,p)=>{
  await until('document.querySelector(".dn-reader")?.dataset.file==="'+file+'.pdf" && document.querySelector(".dn-zone img[data-ready]")?.dataset.page==="'+p+'"');
  const status=await js('(()=>{const el=document.querySelector(".dn-zone img");const c=document.createElement("canvas");c.width=40;c.height=50;const ctx=c.getContext("2d");ctx.drawImage(el,0,0,40,50);let h=0;for(const b of ctx.getImageData(0,0,40,50).data)h=(31*h+b)|0;return [el.dataset.ready,h,el.naturalWidth]})()');
  log(file,p,"ms",...status);
  return status[1];
 };
 // Đọc nhanh giờ chỉ mở từ 例題 / 練習問題, rồi gõ số trang.
 const toiTrang=async p=>{
  await until('!!document.querySelector(".dn-reader form input")');
  await js('(()=>{const f=document.querySelector(".dn-reader form");f.querySelector("input").value="'+p+'";f.requestSubmit()})()');
 };
 await until('!!document.querySelector(".vui-hoc-mo")',15000);
 log("profile",await js("typeof window.denken.docTrang"),target);
 const doc=()=>js("window.denken.load()");
 const v8=await doc();
 assert.equal(v8.schemaVersion,8);
 assert.equal(v8.batDauTuLam,day);
 assert.deepEqual(v8.soLoi,[]);
 assert.partialDeepStrictEqual(v8,{...sample,schemaVersion:8});
 log("v7 -> v8 OK");
 await snap("dashboard");
 await click(".vui-the .btn.lt-thi-sau");
 await until('!!document.querySelector(".lt-kiem-tra .lt-input")');
 assert(await js('!document.querySelector(".lt-kiem-tra .lt-buoc")'));
 await snap("kiem-tra-6");
 for (let i=1;i<=6;i++) {
   await until('document.querySelector(".lt-kiem-tra .lt-the-ten")?.textContent.startsWith("'+i+'/6")');
   await js('(()=>{const o=document.querySelector(".lt-kiem-tra input");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(o,"123");o.dispatchEvent(new Event("input",{bubbles:true}))})()');
   await click(".lt-kiem-tra .lt-nhap button");
   await until('!!document.querySelector(".lt-kiem-tra .lt-buoc")');
   await click(".lt-kiem-tra .lt-the > button.primary");
 }
 await until('document.querySelectorAll(".lt-kiem-tra section").length===3');
 await snap("ket-qua-6");
 await click(".lt-kiem-tra .lt-tieu-de button");
 await click(".lt-mo-kiem-tra");
 await until('!!document.querySelector(".lt-kiem-tra .lt-input")');
 await click(".lt-kiem-tra .lt-tieu-de button");
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"exam"}}))');
 const batThi='[...document.querySelectorAll("button")].find(b=>b.textContent.includes("Bắt đầu thi"))';
 await until("!!"+batThi);
 await js(batThi+".click()");
 await until('!!document.querySelector(".thi-chuan-bi")');
 assert(await js('!document.querySelector(".exam-clock")'));
 await snap("chuan-bi-thi");
 await click(".thi-chuan-bi .ghost");
 await click(".nav-tabs .nav-item:first-child");
 await wait(360);
 await click('.vui-hoc-on:last-child');
 await until('!!document.querySelector("button.chip.on[aria-pressed=true]") || document.body.innerText.includes("Chữa lỗi hôm nay (1)")');
 await wait(400);
 await snap("review");
 await click('.nav-tabs .nav-item:first-child');
 await wait(360);
 await click('.vui-hoc-mo');
 await until('document.querySelector(".hs-ct-ma")?.textContent==="K01"');
 assert(await js('document.querySelector(".hs-chang").textContent.includes("25")'));
 await click(".hs-trang button");await toiTrang(29);
 const a=await ready('KIKAI_JP',29);
 await snap("reader");
 await click(".dn-reader .sl-mo");
 await click(".sl-hop .chip");
 await snap("ghi-loi");
 await click(".sl-hop .primary");
 await until('!!document.querySelector(".sl-hop .sl-xong")');
 await click(".sl-mo");
 await click('.hs-trang button');
 const b=await ready('KIKAI_JP',35);
 assert.notEqual(a,b);
 await click('.hs-trang button:nth-of-type(2)');
 const c=await ready('KIKAI_JP',36);
 assert.notEqual(c,b);
 await click('.dn-tools button[aria-pressed]');
 await until('!!document.querySelector(".dn-mark")');
 await click('.dn-lang');
 await ready("KIKAI_VI",29);
 await click('.dn-lang');
 assert.equal(await ready("KIKAI_JP",29),a);
 if (process.env.DENKEN_TEST_FULL) {
  const openPdf=async p=>{
   await click('.dn-reader button[title^="Mở PDF đầy đủ"]');
   const start=Date.now();
   while(Date.now()-start<30000){
    const child=BrowserWindow.getAllWindows().find(w=>w!==win);
    if(child && child.webContents.getURL().endsWith("KIKAI_JP.pdf#page="+p) && !child.webContents.isLoadingMainFrame()){
     log("PDF",p,child.id,child.getTitle());
     return child;
    }
    await wait(100);
   }
   throw Error("Không mở được PDF đầy đủ trang "+p);
  };
  const pdf=await openPdf(29);
  await click('.hs-trang button');
  assert.equal(await ready("KIKAI_JP",35),b);
  assert.equal((await openPdf(35)).id,pdf.id);
  pdf.close();
 }
 await js('const btns=document.querySelectorAll(".hs-trang button");btns[0].click();btns[1].click();');
 assert.equal(await ready("KIKAI_JP",36),c);
 await click('.dn-reader button[title="Phóng to"]');
 await until('document.querySelector(".dn-zone img[data-ready]")?.naturalWidth===1800');
 await click('.dn-reader button[aria-label="Đóng sách"]');
 await until('!document.querySelector(".dn-reader")');
 assert(!await js('[...document.querySelectorAll(".hs-ct button")].some(b=>/Mở sách|Đọc tiếp/.test(b.textContent))'));
 await click('.hs-trang button:nth-of-type(2)');
 assert.equal(await ready("KIKAI_JP",36),c);
 await click('.dn-reader button[aria-label="Đóng sách"]');
 const cau=require(path.join(process.cwd(),"src/data/hoc/hoc.json")).buoi.find(b=>b.ma==="K01").deNghi[0];
 const truoc=(await doc()).progress[cau]?.history.length ?? 0;
 await click(".hs-de-it .success");
 await until('document.querySelector(".hs-de-it .pill").classList.contains("correct")');
 await click(".hs-de-it .sl-giup");
 await until('!!document.querySelector(".hs-de-it .sl-ghi")');
 await js('document.querySelector(".hs-de-it .sl-giup").scrollIntoView({block:"center"})');
 await snap("tro-giup");
 await until('window.denken.load().then(d=>!!d.progress['+JSON.stringify(cau)+']?.history.at(-1)?.troGiup)');
 const saved=await doc();
 assert.equal(saved.progress[cau].history.length,truoc+1);
 assert.equal(saved.progress[cau].history.at(-1).result,"correct");
 assert.equal(saved.dailyLog[day].correct,1);
 assert.equal(saved.soLoi.length,1);
 assert.partialDeepStrictEqual(saved.soLoi[0],{sach:"KIKAI_JP.pdf",trang:29,maBuoi:"K01",loai:"khai-niem"});
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"review"}}))');
 await until('!document.querySelector(".hs-ngankeo")');
 await click(".sl-mode");
 await until('!!document.querySelector(".sl-trang")');
 await snap("so-loi");
 await click(".sl-trang");
 assert.equal(await ready("KIKAI_JP",29),a);
 await snap("mo-trang");
 await click('.dn-reader button[aria-label="Đóng sách"]');
 await session('K25');
 await wait(200);
 await click('.hs-trang button');await toiTrang(250);
 await ready("KIKAI_JP",250);
 await click('.dn-lang');
 await ready("KIKAI_VI",247);
 for(const [ma,file,jp,vi] of [["D01","DENRYOKU",32,32],["R01","RIRON",25,25],["H43","HOUKI",483,490]]){
  await session(ma);await wait(120);
  await click('.hs-trang button');await toiTrang(jp);await ready(file+"_JP",jp);
  await click('.dn-lang');await ready(file+"_VI",vi);
 }
 await session('K04');await wait(100);
 await click('.hs-link');
 await until('!!document.querySelector("button[aria-label*=K04]")');
 await until('!document.querySelector(".dn-reader")');
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"luyenTinh"}}))');
 await until('!!document.querySelector(".lt-hanh-dong")');
 await js('Array.from(document.querySelectorAll(".lt-hanh-dong button")).find(b=>b.textContent.includes("Gợi ý")).click()');
 await until('!!document.querySelector(".lt-buoc li")');
 await snap("hint");
 await js('(()=>{const o=document.querySelector(".lt-phai .lt-input");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(o,"123");o.dispatchEvent(new Event("input",{bubbles:true}))})()');
 await click(".lt-phai .lt-nhap button");
 await until('!!document.querySelector(".lt-phai .sl-ghi")');
 await snap("tinh-goi-y");
 await until('window.denken.load().then(d=>Object.values(d.luyenTinh).some(x=>x.moGoiY===1))');
 const daTinh=Object.values((await doc()).luyenTinh).filter(x=>x.moGoiY);
 assert.equal(daTinh.length,1);
 const mai=new Date(day+"T00:00:00Z");
 mai.setUTCDate(mai.getUTCDate()+1);
 assert.equal(daTinh[0].henLamLai,mai.toISOString().slice(0,10));
 assert.equal(daTinh[0].chang,1);
 await session('K01');
 await click('.hs-chan button');
 await until('!!document.querySelector(".hs-dongho")');
 await wait(150);
 log("clock",await js('document.querySelector(".hs-dongho").innerText.split("\\n").join(" ")'));
 await session("K02");
 await click(".hs-chan button");
 await until('!!document.querySelector("#doi-buoi")');
 await snap("doi-buoi");
 await js('window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))');
 await until('!!document.querySelector(".hs-dongho.chay") && !document.querySelector("#doi-buoi")');
 await click(".hs-chan button");
 await click(".modal-body .primary");
 await until('document.querySelector(".hs-dongho-ma")?.textContent.includes("K02")');
 const errors=await js('(async()=>{const dir='+JSON.stringify(require(path.join(process.cwd(),'src/data/hoc/hoc.json')).sach.thuMuc)+';const res=[];for(const [file,p] of [["../test.pdf",1],["KIKAI_JP.pdf",9999],["KIKAI_JP.pdf",0]])res.push((await window.denken.docTrang(dir,file,p,1200)).ok);return res})()');
 assert.deepEqual(errors,[false,false,false]);
 await click(".hs-man");
 await click(".bd-mo");
 await until('!!document.querySelector(".bd-thanh button")');
 await js('document.querySelector(".bd-mo").scrollIntoView({block:"start"})');
 await snap("ban-do-chuong");
 const n=Number(await js('document.querySelector(".bd-thanh button").dataset.so'));
 assert(n>0);
 await click(".bd-thanh button");
 await until('!!document.querySelector(".bd-loc")');
 assert.equal(Number(await js('document.querySelector(".bd-dem").textContent')),n);
 await snap("loc-chuong");
 await click(".bd-loc");
 await until('!!document.querySelector("button[aria-label*=K04]")');
 log("B2 OK",n);
 // Luyện tính: nút "Xem mạch" lấy hình của bài giảng cùng mã (KIKAI-2-2) ngay trên thẻ bài, bấm hình để phóng to, Esc đóng.
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"luyenTinh",dang:"KIKAI-2-2.dong_cong_suat"}}))');
 const nutMach='[...document.querySelectorAll("button")].find(b=>/Xem mạch|Ẩn mạch/.test(b.textContent))';
 await until('!!'+nutMach);
 if(await js(nutMach+'.getAttribute("aria-pressed")!=="true"')) await js(nutMach+'.click()');
 await until('document.querySelectorAll(".lt-hinh-dai img").length>0',20000);
 log("Xem mach OK",await js('document.querySelectorAll(".lt-hinh-dai img").length'));
 await snap("xem-mach");
 await js('document.querySelector(".lt-hinh-nut").click()');
 await until('!!document.querySelector(".lt-hinh-phong img")');
 await snap("xem-mach-phong-to");
 await js('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');
 await until('!document.querySelector(".lt-hinh-phong")');
}
process.on("uncaughtException",err=>{log(err.stack);app.exit(1)});
setTimeout(()=>{log("Timeout app");app.exit(2)},process.env.DENKEN_TEST_FULL ? 150000 : 90000).unref();
require(path.join(target,"dist/electron/main.js"));
