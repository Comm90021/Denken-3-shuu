// Kiểm làm đề cũ cạnh sách, thành thẻ ôn và lúc mất mạng. Luôn dùng hồ sơ tạm.
// DENKEN_TEST_DE: thư mục có R08上_kikai.pdf... thì khỏi dùng mạng; bỏ trống thì tải thật từ trung tâm thi.
const {app,dialog,ipcMain,net}=require("electron");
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
let win,mang=true;const tai=[];
// Nguồn đề giả lập: trả tệp có sẵn hoặc báo mất mạng, để kết quả không tùy đường truyền.
const LINK=require("../src/data/de-thi-link.json").links,that=net.fetch.bind(net);
net.fetch=async(url,o)=>{
 tai.push(url);
 if(!mang)throw Error("net::ERR_INTERNET_DISCONNECTED");
 const k=Object.keys(LINK).find(x=>LINK[x]===url);assert(k,"Địa chỉ lạ "+url);
 const dir=process.env.DENKEN_TEST_DE;
 return dir?new Response(fs.readFileSync(path.join(dir,k.replace("|","_")+".pdf"))):that(url,o);
};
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
 const nguon=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/data/answers.json"),"utf8")).answers;
 const cat=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/data/catalog.json"),"utf8")).items;
 const cau=()=>js('document.querySelector(".dc-cau")?.getAttribute("aria-label")||""');
 const cuaCau=async()=>{const [e,q]=(await cau()).split(" ");return cat.filter(i=>i.exam===e&&i.question===q)};
 const hinh=()=>until('(()=>{const c=document.querySelector(".dc-hinh:not([hidden]) canvas");return c&&c.width>300?[c.width,c.height].join("x"):""})()');
 // Từ sách: phím E mở cột đề, hai sách vẫn ở nguyên.
 await open({ma:"K25",dual:true});await la("jp,vi");await phim("e");
 await until('document.querySelectorAll(".dc-hang").length>3');assert.equal(await pane(),"jp,vi");await snap("40-danh-sach");
 const tong=await js('document.querySelectorAll(".dc-hang").length');log("K25",tong,"câu");
 assert.equal(tai.length,0,"Chưa mở câu nào thì chưa được tải gì");
 // Mất mạng thì báo rõ, có mạng lại thì thử lại được.
 const co='[...document.querySelectorAll(".dc-hang")].find(e=>!/H(18|19|20) /.test(e.innerText))';
 mang=false;await js(co+".click()");await until('!!document.querySelector(".dc-loi")');
 assert.match(await js('document.querySelector(".dc-loi").innerText'),/Kiểm tra mạng/);await snap("41-mat-mang");
 mang=true;await click(".dc-loi button");let t=Date.now();const c1=await hinh();log("tải và vẽ",Date.now()-t,"ms",c1);await snap("42-cau");
 // Con trỏ ở câu hỏi: phím số chọn đáp án, không đổi bản sách.
 const i=(await cuaCau()).find(x=>x.subject==="kikai"),da=nguon[i.id];assert(da,"thiếu đáp án "+i.id);
 const kp=JSON.stringify;assert.equal(await js('!!document.activeElement.closest(".dc-cau")'),true);
 const y=await js('document.querySelectorAll(".dc-cau .exam-choices").length');
 for(let n=0;n<y;n++)await phim(String(da[n]%5+1));
 await until('document.querySelector(".dc-ket")?.dataset.kq==="wrong"');assert.equal(await pane(),"jp,vi");await snap("43-sai");
 await until('!!document.querySelector(".dc-co")');await wait(700);
 let d=await getData(),n=d.notes.find(x=>x.id==="de:"+i.id);assert(n,"Chưa có thẻ");
 assert.equal(n.ma,"K25");assert.equal(n.book,"KIKAI");assert.match(n.images[0],/^data:image\/webp;base64,/);assert(n.answer.includes(String(da[0])));log("ảnh thẻ",Math.round(n.images[0].length/1024),"KB");
 const td=async()=>JSON.parse(fs.readFileSync(path.join(profile,"data.json"),"utf8")).progress[i.id];
 for(let k=0;k<40&&!(await td());k++)await wait(150);
 assert.equal((await td()).history.length,1);assert.equal((await td()).history[0].result,"wrong");
 // Đổi sang Sổ tay rồi về: kết quả còn đó, không chấm hai lần.
 await phim("s");await until('!!document.querySelector(".nb-root")');await phim("e");await until('document.querySelector(".dc-ket")?.innerText.includes("Đáp án đúng")');
 assert.equal(await js('document.querySelectorAll(".dc-cau .exam-choice").length'),0);
 // Làm lại vẫn sai: không sinh thẻ thứ hai.
 await action("de-lai");await until('document.querySelectorAll(".dc-cau .exam-choice").length>4');for(let n=0;n<y;n++)await phim(String(da[n]%5+1));
 await until('document.querySelector(".dc-ket")?.dataset.kq==="wrong"');await wait(700);
 d=await getData();assert.equal(d.notes.filter(x=>x.id==="de:"+i.id).length,1);
 // Câu tiếp, làm đúng: không tự thêm thẻ; bấm vào thì có.
 await action("de-tiep");await until('document.querySelector(".dc-cau")?.getAttribute("aria-label")!=='+kp(i.exam+" "+i.question));
 const j=(await cuaCau()).find(x=>x.subject==="kikai"),db=nguon[j.id];if(!/^H(18|19|20)$/.test(j.exam))await hinh();
 for(let n=0;n<await js('document.querySelectorAll(".dc-cau .exam-choices").length');n++)await phim(String(db[n]));
 await until('document.querySelector(".dc-ket")?.dataset.kq==="correct"');await wait(600);assert.equal((await getData()).notes.length,1);await snap("44-dung");
 await action("de-the");await wait(700);assert.equal((await getData()).notes.length,2);
 // Bấm về sách thì phím 1 lại đổi bản đọc.
 await js('document.activeElement.blur()');await phim("1");await la("jp");await snap("45-mot-ban");await phim("2");await la("jp,vi");
 // Đã tải rồi thì mất mạng vẫn mở được.
 mang=false;await action("de-ds");const truoc=tai.length;await js('document.querySelector('+kp('[data-cau="'+i.id+'"]')+').click()');await hinh();assert.equal(tai.length,truoc);
 // Kỳ trung tâm không còn đăng: nói rõ, vẫn làm được.
 const cu=cat.find(x=>x.subject==="kikai"&&x.exam==="H19");const g=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/data/hoc/hoc.json"),"utf8")).gan[cu.id][2];
 await open({ma:g,resume:true,panel:"de",cau:cu.id});await until('document.querySelector(".dc-loi")?.innerText.includes("không còn đăng")');assert(await js('document.querySelectorAll(".dc-cau .exam-choice").length>4'));await snap("46-khong-de");
 // Mọi câu nằm vắt hai trang phải ghép lại được: thử một câu như thế.
 mang=true;const kh=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/data/de-thi-khung.json"),"utf8")),gan=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/data/hoc/hoc.json"),"utf8")).gan;
 const vat=cat.find(x=>x.subject==="riron"&&gan[x.id]?.[2]&&kh[x.exam+"|riron"]?.c[parseInt(x.question.slice(1))-1].length===2);
 await open({ma:gan[vat.id][2],resume:true,panel:"de",cau:vat.id});await until('document.querySelector(".dc-cau")?.getAttribute("aria-label")==='+kp(vat.exam+" "+vat.question));log("hai trang",vat.id,await hinh());await js('document.querySelector(".dc-hinh").click()');await snap("47-hai-trang");
 // Thẻ ôn có hình câu.
 await close();await open({resume:true,panel:"notes"});await until('document.body.innerText.includes("Đề cũ '+i.exam+'")');await snap("48-so-tay");
 // Từ trang buổi học: nút Làm cạnh sách mở đúng câu.
 await close();await buoi("K25");await until('!!document.querySelector("[data-action=de-canh-sach]")');await action("de-canh-sach");await until('!!document.querySelector(".dc-cau")');await hinh();await close();
 // Tệp đề lạ mang tên hợp lệ và địa chỉ lạ đều bị từ chối.
 assert.equal((await js('window.denken.soTay.deCo("http://x|kikai","kikaih99.pdf")')).ok,false);
 assert.equal((await js('window.denken.soTay.deCo("R08上|kikai","../a.pdf")')).ok,false);
 assert(tai.every(u=>u.startsWith("https://www.shiken.or.jp/")));
 assert.equal(fs.readdirSync(path.join(profile,"de-thi")).filter(x=>!/^[a-z0-9-]+\.pdf$/.test(x)).length,0);
}
require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"));
