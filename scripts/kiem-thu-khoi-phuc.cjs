// Restore check: import a notebook exported by kiem-thu-so-tay.cjs into another clean profile.
// Env: DENKEN_TEST_OUT (absolute dir), DENKEN_TEST_IMPORT (absolute .json), DENKEN_TEST_APP (optional).
const {app,dialog,shell}=require("electron");
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {setTimeout:wait}=require("node:timers/promises");
const out=process.env.DENKEN_TEST_OUT,source=process.env.DENKEN_TEST_IMPORT;
const log=(...a)=>{
 console.log(...a);
 if(out&&path.isAbsolute(out)&&fs.existsSync(out))fs.appendFileSync(path.join(out,"result-khoi-phuc.txt"),a.join(" ")+"\n");
};
// An uncaught error in the main process would otherwise open a system dialog.
const stop=e=>{log("FAIL",e?.stack||e);process.exit(1)};
process.on("uncaughtException",stop);process.on("unhandledRejection",stop);
const external=[];
const block=(owner,name,value)=>{owner[name]=()=>{external.push(name);log("BLOCKED",name);return value}};
block(dialog,"showOpenDialog",Promise.resolve({canceled:true,filePaths:[]}));
block(dialog,"showSaveDialog",Promise.resolve({canceled:true}));
block(dialog,"showMessageBox",Promise.resolve({response:0,checkboxChecked:false}));
block(dialog,"showOpenDialogSync");block(dialog,"showSaveDialogSync");block(dialog,"showMessageBoxSync",0);block(dialog,"showErrorBox");
block(shell,"openExternal",Promise.resolve());block(shell,"openPath",Promise.resolve(""));

const sample={schemaVersion:8,progress:{},settings:{},dailyLog:{},badges:{},examResults:[],hocSach:{K01:{ghiChu:"Ghi chú cũ giữ nguyên",hieu:[1]}},hoatDong:{},luyenTinh:{},soLoi:[]};
let win,profile,text,fixture,origin;
try{
 if(!out||!path.isAbsolute(out))throw Error("Set DENKEN_TEST_OUT");
 if(!source||!path.isAbsolute(source))throw Error("Set DENKEN_TEST_IMPORT");
 fs.mkdirSync(out,{recursive:true});
 text=fs.readFileSync(source,"utf8");fixture=JSON.parse(text.replace(/^\uFEFF/,""));
 assert.equal(fixture.notes.length,1,"The export must contain exactly one note");
 origin=fixture.notes[0];
 assert.equal(origin.jp.page,256);assert.equal(origin.vi.page,253);assert.equal(origin.origin,"vi");
 assert.equal(origin.images.length,1);assert(origin.answer.includes("$$"));
 profile=fs.mkdtempSync(path.join(out,"restore-"));
 process.env.DENKEN_USER_DATA=profile;
 delete process.env.NODE_ENV;delete process.env.DENKEN_CHUP;
 fs.writeFileSync(path.join(profile,"data.json"),JSON.stringify(sample));
 log("Start",new Date().toISOString(),profile);
}catch(e){stop(e)}

app.on("browser-window-created",(_,w)=>{
 w.setSkipTaskbar(true);w.setOpacity(0);w.setIgnoreMouseEvents(true);
 w.show=()=>w.showInactive();
 if(win)return;
 win=w;const wc=w.webContents;
 wc.on("render-process-gone",(_,i)=>{log("CRASH",i.reason);app.exit(1)});
 wc.on("console-message",(_,i)=>{if(i?.level==="error"||i?.level==="warning")log(i.level,i.message?.slice(0,270))});
 wc.once("did-finish-load",()=>{
  const limit=wait(600000,undefined,{ref:false}).then(()=>{throw Error("Test exceeded 10 minutes")});
  Promise.race([run(w),limit]).then(()=>{log("PASS");app.exit(0)}).catch(async e=>{
   log("FAIL",e.stack);log(await wc.executeJavaScript("document.body.innerText.slice(-1400)").catch(()=>"?"));
   await snap("failure").catch(()=>{});app.exit(1);
  });
 });
});
async function snap(name){
 await wait(320);
 // Chụp cửa sổ ẩn đôi khi hụt (UnknownVizError) khi máy bận: thử lại vài lần.
 let img;
 for(let i=0;!img;i++)try{img=await win.webContents.capturePage(undefined,{stayHidden:true})}catch(e){if(i>=5)throw e;await wait(500)}
 fs.writeFileSync(path.join(out,"khoi-phuc-"+name+".png"),img.resize({width:1150}).toPNG());
}
async function run(w){
 const wc=w.webContents;
 const js=s=>wc.executeJavaScript(s,true);
 const Q=sel=>"document.querySelector("+JSON.stringify(sel)+")";
 const until=async(exp,timeout=28000)=>{
  const t=Date.now();
  while(Date.now()-t<timeout){const r=await js(exp);if(r)return r;await wait(120)}
  throw Error("Timeout "+exp);
 };
 const click=async sel=>{await until("!!"+Q(sel));await js(Q(sel)+".click()");await wait(120)};
 const action=x=>click('[data-action="'+x+'"]');
 const ready=async(l,p)=>{
  const s='.st-pane[data-lang="'+l+'"] [data-page="'+p+'"]';
  await until(Q(s+" canvas")+"?.width>0",105000);
  await until(Q(s+" .st-text")+"?.textContent.length>30",60000);
 };
 const foot=s=>until(Q(".st-foot b")+"?.textContent.includes("+JSON.stringify(s)+")");
 const scroll=async(l,p,y)=>{
  const sel='.st-pane[data-lang="'+l+'"] [data-page="'+p+'"]';
  await until("!!"+Q(sel));
  await js("(()=>{const el="+Q(sel)+',s=el.closest(".st-scroll"),r=el.getBoundingClientRect();s.dispatchEvent(new WheelEvent("wheel",{bubbles:true,deltaY:1}));s.scrollTop+=r.y-s.getBoundingClientRect().y+'+y+"*r.height-s.clientHeight*.32})()");
  await wait(720);
 };
 const open=async detail=>{
  await js('window.dispatchEvent(new CustomEvent("denken:so-tay",{detail:'+JSON.stringify(detail)+"}))");
  await until("!!"+Q(".st-desk [data-action=notes]"));
 };
 const home=()=>until("!!"+Q(".vui-hoc-mo"),40000);
 // Autosave is debounced, so wait for the saved content instead of the status label.
 const saved=async(label,test)=>{
  const t=Date.now();
  while(Date.now()-t<15000){
   const raw=await js("window.denken.soTay.load()");
   if(raw){const d=JSON.parse(raw);if(test(d))return d}
   await wait(150);
  }
  throw Error("Not saved: "+label);
 };
 // Reading positions legitimately change; every other journal entry must survive.
 const journal=d=>Object.fromEntries(Object.entries(d.journal).filter(([k])=>k!=="last"&&!k.startsWith("last:")));
 const checkNote=async()=>{
  await until("!!"+Q(".nb-md .katex"));
  assert.equal(await js(Q(".nb-md annotation")+".textContent"),"E=\\frac{F}{S}");
  assert.equal(await js("!!"+Q(".nb-md .nb-math-raw")),false);
  const answer=await js(Q(".nb-md")+".textContent");
  assert(answer.includes("300 lx")&&answer.includes("150 lx"));
  const pages=await js('[...document.querySelectorAll(".nb-meta .nb-page")].map(e=>e.textContent).join("|")');
  assert.equal(pages,"JP tr. 256|VI tr. 253");
  await until(Q(".nb-image img")+"?.naturalWidth>0");
  assert.equal(await js(Q(".nb-image img")+'.getAttribute("src")')===origin.images[0],true,"Image differs from the export");
 };
 const checkSample=async()=>{
  const d=await js("window.denken.load()");
  assert.equal(d.hocSach.K01.ghiChu,sample.hocSach.K01.ghiChu);
  assert.deepEqual(d.hocSach.K01.hieu,sample.hocSach.K01.hieu);
  for(const k of ["progress","examResults","soLoi"])assert.deepEqual(d[k],sample[k],k);
 };

 // 1. Import through the real file input.
 await home();await wait(300);await open({ma:"K01"});
 await saved("empty notebook",d=>d.notes.length===0&&d.pairs.length===0);
 await action("settings");await action("backup");
 await until("!!"+Q('.st-side input[type="file"]'));
 await js("(()=>{window.__confirms=[];window.confirm=m=>{window.__confirms.push(m);return true};"+
  "const dt=new DataTransfer();dt.items.add(new File(["+JSON.stringify(text)+'],"so-tay.json",{type:"application/json"}));'+
  "const el="+Q('.st-side input[type="file"]')+';el.files=dt.files;el.dispatchEvent(new Event("change",{bubbles:true}))})()');
 await until('document.querySelectorAll(".nb-item").length===1');
 const asked=await js("window.__confirms");
 assert.equal(asked.length,1);assert(asked[0].startsWith("Khôi phục 1 ghi chú"));
 const restored=await saved("restored notebook",d=>d.notes.length===1);
 assert.deepEqual(restored.notes,fixture.notes);assert.deepEqual(restored.pairs,fixture.pairs);
 assert.deepEqual(journal(restored),journal(fixture));
 await click(".nb-item");await checkNote();await foot("JP 256 ↔ VI 253");await snap("01-ghi-chu");
 log("import OK");

 // 2. Switch JP / VI / dual, then turn sync off and on.
 await click(".st-side>header button");
 await ready("jp",256);await ready("vi",253);
 const synced=()=>js(Q("[data-action=sync]")+'.getAttribute("aria-pressed")==="true"');
 if(!await synced())await action("sync");
 await action("settings");await action("mode-jp");await ready("jp",256);
 assert.equal(await js('document.querySelectorAll(".st-pane").length'),1);
 await action("settings");await action("mode-vi");await ready("vi",253);
 assert.equal(await js("!!"+Q('.st-pane[data-lang="jp"]')),false);await foot("JP 256 ↔ VI 253");
 await action("mode-dual");await ready("jp",256);await ready("vi",253);
 await action("sync");assert.equal(await synced(),false);
 await scroll("jp",256,.371);
 await saved("independent scroll",d=>{const p=JSON.parse(d.journal.last);return !p.sync&&p.jp.page===256&&Math.abs(p.jp.y-.371)<.02&&p.vi.page===253});
 await action("sync");assert.equal(await synced(),true);
 await foot("JP 256 ↔ VI 252");await ready("vi",252);
 log("JP / VI / sync OK");

 // 3. Pair again by dragging a wider box on the JP page with real mouse input.
 await action("notes");await click(".nb-item");await click(".nb-meta .nb-text-button");
 await until(Q(".st-pop")+'?.textContent.includes("trên bản JP")');
 await ready("jp",256);await wait(700);
 const middle=origin.jp.y+(origin.jp.h||0)/2,box={x:.34,y:middle-.03,w:.32,h:.06};
 const r=await js("(()=>{const r="+Q('.st-pane[data-lang="jp"] [data-page="256"]')+".getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");
 const from=[Math.round(r[0]+box.x*r[2]),Math.round(r[1]+box.y*r[3])];
 const to=[Math.round(r[0]+(box.x+box.w)*r[2]),Math.round(r[1]+(box.y+box.h)*r[3])];
 for(const [x,y] of [from,to])
  assert.equal(await js("document.elementFromPoint("+x+","+y+')?.closest("[data-page]")?.dataset.page'),"256","Drag point is not on JP 256");
 const mouse=(type,[x,y])=>wc.sendInputEvent({type,x,y,button:"left",clickCount:1,modifiers:type==="mouseMove"?["leftButtonDown"]:[]});
 mouse("mouseDown",from);await wait(120);mouse("mouseMove",to);await wait(120);mouse("mouseUp",to);
 await until("!!"+Q(".nb-note"));
 const paired=await saved("new pair",d=>["x","y","w","h"].every(k=>Math.abs((d.notes[0]?.jp[k]??-1)-box[k])<.01));
 const note=paired.notes[0];
 assert.equal(paired.notes.length,1);assert.equal(note.jp.page,256);assert.equal(note.linked,true);
 assert.deepEqual(note,{...origin,jp:note.jp,linked:true,updated:note.updated});
 const pair=paired.pairs[0];
 assert.equal(pair.verified,true);assert.deepEqual(pair.jp,note.jp);assert.deepEqual(pair.vi,origin.vi);
 await checkNote();await snap("02-ghep-lai");
 log("manual pair OK");

 // 4. Close, reload and reopen.
 await action("close");await until("!"+Q(".st-desk"));
 const disk=JSON.parse(fs.readFileSync(path.join(profile,"so-tay.json"),"utf8"));
 assert.deepEqual(disk.notes,paired.notes);
 await new Promise(resolve=>{wc.once("did-finish-load",resolve);wc.reload()});
 await home();await open({resume:true,panel:"notes"});
 await until('document.querySelectorAll(".nb-item").length===1');
 await click(".nb-item");await checkNote();
 await click(".st-side>header button");
 await ready("jp",256);await ready("vi",253);assert.equal(await synced(),true);await snap("03-mo-lai");
 const last=await saved("reopened notebook",d=>d.notes.length===1);
 assert.deepEqual(last.notes,paired.notes);assert.deepEqual(last.pairs,paired.pairs);
 assert.deepEqual(journal(last),journal(fixture));
 await action("close");await until("!"+Q(".st-desk"));
 await checkSample();
 assert.equal(fs.readFileSync(source,"utf8")===text,true,"The export file was modified");
 assert.deepEqual(external,[],"A dialog or external app was requested");
 log("persistence and existing data OK");
}
try{require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"))}catch(e){stop(e)}
