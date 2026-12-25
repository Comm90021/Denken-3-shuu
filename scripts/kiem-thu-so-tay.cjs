// Electron integration check. Always use a new temporary user profile.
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
 assert.equal(await js("typeof window.denken.soTay.read"),"function");
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"hocSach"}}))');
 await click('.hs-tab[data-mon="kikai"]');await click('button[title^="K25 "]');
 await until('document.querySelector(".hs-ct-ma")?.textContent==="K25"');
 const firstBook=Date.now();assert.equal(await js('[...document.querySelectorAll(".hs-ct button")].filter(b=>/Mở sách|Đọc tiếp/.test(b.textContent)).length'),0);
 await click("[data-mo=dual]");log("opened K25",await ready("jp",250));log("First JP text ms",Date.now()-firstBook);await snap("01-JP");
 assert(!await js('!!document.querySelector(".st-desk [data-action=mentors]")'));
 await action("settings");await snap("15-menu");
 await js('document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');
 await until('!document.querySelector(".stt-menu")');assert(await js('!!document.querySelector(".st-desk")'));
 await set("[data-action=page-input]","256");
 await js('document.querySelector("[data-action=page-input]").dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,key:"Enter"}))');
 await ready("jp",256);
 await ready("vi",252);assert.equal(await js('document.querySelector("[data-action=mode-dual]").getAttribute("aria-pressed")'),"true");
 await scroll("jp",256,.371);await until('document.querySelector(".st-foot b")?.innerText.includes("VI 252")');
 await snap("02-JP256-VI252");
 await js('window.__watch=new MutationObserver(()=>{if(document.querySelector(".st-foot b").innerText.includes("VI 253")){window.__syncMs=performance.now()-window.__scrollStart;window.__watch.disconnect()}});window.__watch.observe(document.querySelector(".st-foot b"),{childList:true,subtree:true,characterData:true})');
 await scroll("jp",256,.712);await until('document.querySelector(".st-foot b")?.innerText.includes("VI 253")');
 log("Scroll sync label ms",await js("window.__syncMs"));log("sync",await ready("vi",253));await snap("03-JP256-VI253");
 await scroll("vi",253,.681);await until('document.querySelector(".st-foot b")?.innerText.includes("JP 257")');
 await scroll("vi",253,.323);await until('document.querySelector(".st-foot b")?.innerText.includes("JP 256")');
 // Bôi đen một dòng rồi chép: đúng chữ trong sách, một dòng ra một dòng.
 await js('Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async t=>{window.__clip=t},readText:async()=>window.__clip||""}});0');
 await js('(()=>{const s=[...document.querySelectorAll(".st-pane[data-lang=vi] [data-page=\\"253\\"] .textLayer span")].find(e=>e.textContent.startsWith("Độ rọi")&&e.textContent.length>30);s.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,button:0}));const r=document.createRange();r.selectNodeContents(s);getSelection().removeAllRanges();getSelection().addRange(r);window.dispatchEvent(new MouseEvent("mouseup",{bubbles:true}))})()');
 await action("copy");const chep=await js("window.__clip");log("copy",chep);assert(chep.startsWith("Độ rọi")&&!chep.includes("\n"));
 // Tìm chữ trong sách.
 await click(".st-pane[data-lang=vi] .st-find-open");await set(".st-find input","quang thông");await until('/^\\d+\\/\\d+/.test(document.querySelector(".st-find-status").innerText)');
 await click('.st-find button[aria-label="Đóng tìm chữ"]');await scroll("vi",253,.323);
 const winSize=w.getSize();
 w.setSize(1000,740);await wait(600);
 const fits='[...document.querySelectorAll(".st-scroll")].length===2 && [...document.querySelectorAll(".st-scroll")].every(s=>s.querySelector(".st-page")?.offsetWidth<=s.clientWidth+1)';
 await until(fits,15000);
 await ready("jp",256);await ready("vi",253);
 await snap("16-small");
 assert(await js('document.querySelector(".stt-root").scrollWidth<=document.querySelector(".stt-root").clientWidth+1'));
 assert(await js('document.querySelector(".st-desk [data-action=close]").getBoundingClientRect().right<=window.innerWidth'));
 w.setSize(...winSize);await wait(800);
 await until('[...document.querySelectorAll(".st-scroll")].every(s=>s.querySelector(".st-page")?.offsetWidth>s.clientWidth*.85)',15000);
 await scroll("vi",253,.323);
 await action("box");
 const rect=await js('(()=>{const r=document.querySelector(".st-pane[data-lang=vi] [data-page=\\"253\\"]").getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()');
 function mouse(type,x,y){
   wc.sendInputEvent({type,x:Math.round(rect[0]+x*rect[2]),y:Math.round(rect[1]+y*rect[3]),button:"left",clickCount:1,modifiers:type==="mouseMove"?["leftButtonDown"]:[]});
 }
 mouse("mouseDown",.395,.29);await wait(120);mouse("mouseMove",.61,.35);await wait(120);mouse("mouseUp",.61,.35);
 await until('!!document.querySelector("[data-mark]")',5000);
 await click('[data-mark="?"]');
 await until('document.querySelector(".st-status")?.innerText==="Đã lưu"');await wait(400);
 const n=(await getData()).notes[0];
 log("note",n?.mark,n?.origin,n?.linked,JSON.stringify(n?.jp),JSON.stringify(n?.vi),n?.images?.length);
 assert.equal(n.origin,"vi");assert.equal(n.jp.page,256);assert.equal(n.vi.page,253);assert(n.linked);assert.equal(n.images.length,1);
 await click('.st-pane[data-lang="jp"] .st-marker');
 // Ba cột: hai sách và sổ tay cùng hiện, đúng thứ tự, không cột nào bị bóp mất.
 const ba=await js('[".st-pane[data-lang=jp]",".st-pane[data-lang=vi]",".st-side"].map(s=>{const r=document.querySelector(s)?.getBoundingClientRect();return r?[Math.round(r.left),Math.round(r.right)]:null})');
 log("three columns",JSON.stringify(ba));assert(ba.every(Boolean));assert(ba[0][1]<=ba[1][0]&&ba[1][1]<=ba[2][0]);assert(ba.every(([a,b])=>b-a>250));
 await ready("jp",256);await ready("vi",253);
 await set(".nb-title","Diện tích tăng gấp đôi thì sao?");
 const answer="**Độ rọi**\n\n$$E=\\frac{F}{S}$$\n\n- 1.200 lm / 4 m² = 300 lx\n- 1.200 lm / 8 m² = 150 lx\n\n$S_2 = 2^1 S_1$\n\n| S | E |\n|---|---|\n| 4 | 300 |\n| 8 | 150 |\n\n```js\nconst x = \"$a$\";\n```";
 await set(".nb-input-answer",answer);await until('document.querySelector(".st-status")?.innerText==="Đã lưu"');await snap("04-note");
 assert.equal((await getData()).notes[0].answer,answer);
 // Ô công thức: chọn mẫu, xem trước, chèn vào giữa câu; dán LaTeX trần cũng hiện.
 await action("formula-mine");await set(".nb-formula-input","\\frac{V_1}{V_2");await until('document.querySelector(".nb-formula-view")?.innerText.includes("Chưa xong")');
 assert(await js('document.querySelector(".nb-formula-actions .nb-primary").disabled'));
 await set(".nb-formula-input","$\\frac{V_1}{V_2}=\\frac{N_1}{N_2}$");await until('!!document.querySelector(".nb-formula-view .katex")');
 await js('document.querySelector(".nb-formula").scrollIntoView({block:"center"})');await snap("17-cong-thuc");
 await click(".nb-formula-actions .nb-secondary");await until('!!document.querySelector(".nb-mine .nb-preview .katex")&&!document.querySelector(".nb-formula")');
 await until('document.querySelector(".st-status")?.innerText==="Đã lưu"');await wait(400);
 assert.equal((await getData()).notes[0].mine,"$\\frac{V_1}{V_2}=\\frac{N_1}{N_2}$");
 await set(".nb-mine textarea","P=\\sqrt{3}VI\\cos\\theta");await until('document.querySelector(".nb-mine .nb-preview annotation")?.textContent.startsWith("P=")');
 // Tiện ích: dán lời giải nối vào sau, hỏi Gemini chỉ chép và mở trang, nền tối, phím tắt.
 // Clipboard giả trong trang, không đụng tới thứ người dùng đang chép.
 await js('Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async t=>{window.__clip=t},readText:async()=>window.__clip||""}});0');
 await js("window.__clip="+JSON.stringify("Thêm: $I=\\frac{V}{R}$"));
 await action("paste-answer");await until('document.querySelector(".nb-input-answer")?.value.endsWith("{R}$")');
 assert(await js('document.querySelector(".nb-input-answer").value.startsWith("**Độ rọi**")'));
 await set(".nb-input-quote","照度 E");await action("note-gemini");await until('document.querySelector(".st-pop")?.innerText.includes("Đã chép")');
 const cau=await js("window.__clip");
 assert.deepEqual(opened,["https://gemini.google.com/app"]);assert(cau.includes("照度 E")&&cau.includes("KIKAI VI trang 253"));
 await set(".nb-input-answer",answer);await set(".nb-input-quote","");
 const key=k=>js('(()=>{const e=document.querySelector(".st-pane[data-lang=vi] .st-scroll");e.focus();e.dispatchEvent(new KeyboardEvent("keydown",{key:'+JSON.stringify(k)+',bubbles:true,cancelable:true}))})()');
 await key("d");await until('document.querySelector(".st-desk").dataset.mau==="toi"');await snap("18-nen-toi");
 await key("d");await until('document.querySelector(".st-desk").dataset.mau==="sang"');
 await js('document.querySelector(".st-pane .st-scroll").dispatchEvent(new WheelEvent("wheel",{ctrlKey:true,deltaY:-100,bubbles:true,cancelable:true}))');
 await until('document.querySelector("[data-action=zoom-reset]").innerText==="110%"');await action("zoom-reset");
 // Phím tắt không được cướp chữ đang gõ.
 await js('(()=>{const e=document.querySelector(".nb-title");e.focus();e.dispatchEvent(new KeyboardEvent("keydown",{key:"n",bubbles:true,cancelable:true}))})()');
 await wait(600);assert.equal((await getData()).notes.length,1);
 log("Gemini, paste, dark, zoom, keys OK");
 const reshow=Date.now();await click(".st-side>header button");await ready("vi",253);log("Resume other PDF ms",Date.now()-reshow);await action("zoom-in");await wait(610);await action("sync");await close();
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"dashboard"}}))');
 await until('document.querySelector("[data-action=doc-tiep]")?.innerText.includes("K25")');await snap("19-hom-nay");
 log("Saved before reload");
 const state=JSON.parse(fs.readFileSync(path.join(profile,"so-tay.json"),"utf8"));
 assert.equal(state.notes.length,1);
 state.notes[0].created=new Date(Date.now()-86400000).toISOString();
 fs.writeFileSync(path.join(profile,"so-tay.json"),JSON.stringify(state));
 await new Promise(resolve=>{wc.once("did-finish-load",resolve);wc.reload()});
 await reset();await open({ma:"K01",dual:true});await ready("jp",29);await action("notes");
 await until('document.querySelector(".nb-root")?.innerText.includes("Hôm qua")');
 await click(".nb-item");await ready("jp",256);
 await until('!!document.querySelector(".nb-md .katex")');await until('document.querySelectorAll(".nb-md .katex").length>=2');
 assert.equal(await js('document.querySelectorAll(".nb-md table tbody tr").length'),2);
 assert(await js('document.querySelector(".nb-md pre code").textContent.includes("$a$")'));
 await snap("05-reopen");await click(".nb-answer button");await until('!!document.querySelector(".nb-try")');await click(".nb-try input");await until('!!document.querySelector(".st-cover")');await click(".nb-try .nb-primary");await until('!document.querySelector(".st-cover")');
 assert.equal((await getData()).notes.length,1);
 await click(".st-side>header button");await ready("vi",253);await action("back");
 await ready("jp",29);await action("settings");await action("lesson");
 await until('!!document.querySelector(".k01-section")');await snap("06-k01");

 const clickLike=async(sel,label)=>{
   const cmd='Array.from(document.querySelectorAll('+JSON.stringify(sel)+')).find(el=>el.textContent.includes('+JSON.stringify(label)+'))';
   await until("!!"+cmd);await js(cmd+".click()");await wait(190);
 };
 const center=async sel=>{await js(Q(sel)+'.scrollIntoView({block:"center"})');await wait(260)};
 const section=async key=>clickLike(".k01-section-head button",key);
 await section("Ngoài đời");
 await center(".k01-photos");
 await until('[...document.querySelectorAll(".k01-photos img")].length===2 && [...document.querySelectorAll(".k01-photos img")].every(el=>el.naturalWidth>1000)');
 await snap("08-anh");
 await section("Bên trong có gì");await center(".k01-svg");await snap("09-so-do");
 await section("Đoán rồi thử");
 await click(".k01-presets button:first-child");
 await until('!!document.querySelector(".k01-actions .k01-primary")?.disabled');
 for(const label of [".k01-choice:first-of-type",".k01-choice:nth-of-type(2)"])await click(label+" label input");
 await until('!document.querySelector(".k01-actions .k01-primary").disabled');await click(".k01-actions .k01-primary");
 await center(".k01-table");await snap("10-thay-tai");
 const val=()=>js('[...document.querySelectorAll(".k01-table tbody tr")].map(t=>[...t.cells].map(d=>d.innerText)).flat().join(" | ")');
 log("K01 replace",await val());assert.match(await val(),/0[,.]1/);assert.match(await val(),/20/);
 await click(".k01-presets button:nth-child(2)");
 for(const label of [".k01-choice:first-of-type",".k01-choice:nth-of-type(2)"])await click(label+" label input");
 await click(".k01-actions .k01-primary");log("K01 parallel",await val());assert.match(await val(),/0[,.]4/);assert.match(await val(),/80/);
 await clickLike("button","Cất thẻ vào sổ");await until('!!document.querySelector(".k01-owned")');
 await clickLike(".k01-link","Ví dụ 3");await ready("jp",37);await ready("vi",37);await until('document.querySelector(".st-foot b").innerText.includes("K01")');
 await snap("11-K01-Vi-du-3");await action("back");await until('!!document.querySelector(".k01-section")');
 await action("review");await until('!!document.querySelector(".stu-root")');
 await snap("13-onnhanh");
 await js('[...document.querySelectorAll(".stu-root details")].forEach(el=>el.open=true)');
 await set(".stu-search input","変圧器");await until('document.querySelector(".stu-terms")?.textContent.includes("biến áp")');
 await set(".stu-root textarea","Tự giải thích hệ số quy đổi.");await clickLike(".stu-root button","Chốt buổi");await until('document.querySelector(".st-status")?.innerText==="Đã lưu"');await wait(480);
 assert(!await js('document.querySelector(".st-desk").innerText.includes("Lời senpai dặn")'));
 await close();
 await js('window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"hocSach"}}))');
 await until('!!document.querySelector(".sidebar .st-mentors")');await snap("14-hoc-sach");
 const tAdvice=Date.now();await click(".sidebar .st-mentors");await until('document.querySelectorAll(".mentor-portrait").length>=5');
 log("Open advice ms",Date.now()-tAdvice);
 assert(!await js('!!document.querySelector(".st-pane,.stt-root")'));
 assert.equal(await js('document.querySelectorAll(".mentor-job").length'),5);
 await snap("07-mentors");
 assert.equal(await js('document.querySelectorAll(".mentor-row").length'),12);
 await click(".mentor-step:first-child .mentor-step-button");
 assert.equal(await js('document.querySelectorAll(".mentor-row").length'),60);
 for (const i of [1,2,4,5,3]){
   await click(".mentor-step:nth-child("+i+") .mentor-step-button");
   await until('document.querySelectorAll(".mentor-row").length===12');
 }
 await click(".mentor-row-open");
 await until('!!document.querySelector(".mentor-detail")');
 assert.equal(await js('document.querySelector(".mentor-person-name").textContent'),"Tanaka");
 await click(".mentor-detail .mentor-mark");
 await set(".mentor-detail textarea","Tôi đã thử tự vẽ mạch.");await snap("12-tanaka");
 await until('document.querySelector(".st-status")?.innerText==="Đã lưu"');await wait(450);
 const journal=(await getData()).journal;
 assert.equal(journal["k01:card"],"1");assert(Object.keys(journal).some(k=>k.startsWith("mentor:saved:Tanaka")));
 assert(Object.values(journal).includes("Tôi đã thử tự vẽ mạch."));assert(Object.keys(journal).some(k=>k.startsWith("stu:buoi:")));
 log("K01, 5 x 12, reflection, glossary, review OK");

 await close();
 assert.equal((await js("window.denken.load()")).hocSach.K01.ghiChu,"Ghi chú cũ giữ nguyên");
 const json=await js("window.denken.soTay.load()");
 assert.equal((await js("window.denken.soTay.save("+JSON.stringify(json)+",true)")).ok,true);
 assert.deepEqual(JSON.parse(fs.readFileSync(savePath,"utf8")),JSON.parse(json));
 log("export and existing data OK");
}
require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"));
