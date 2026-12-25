// Đo thời gian khởi động và kiểm tra phục hồi trên Electron thật, luôn dùng hồ sơ tạm mới.
// Chạy bằng Electron: DENKEN_TEST_OUT=<thư mục tuyệt đối> electron scripts/kiem-thu-khoi-dong.cjs
const T0=performance.now();
const electron=require("electron");
const {app,dialog,ipcMain,shell}=electron;
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {setTimeout:wait}=require("node:timers/promises");

const POLL=30,LAUNCHES=3,STEP_LIMIT=40000,TOTAL_LIMIT=240000;
const READY=".vui-hoc-mo",RETRY='.loading [data-action="retry-start"]';

const out=process.env.DENKEN_TEST_OUT;
if(!out||!path.isAbsolute(out))throw Error("Set DENKEN_TEST_OUT to an absolute path");
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(out,"khoi-dong-"));
process.env.DENKEN_USER_DATA=profile;
delete process.env.NODE_ENV;delete process.env.DENKEN_CHUP;
app.setPath("userData",profile);

const log=(...a)=>fs.appendFileSync(path.join(out,"result.txt"),a.join(" ")+"\n");
const dataFile=path.join(profile,"data.json"),noteFile=path.join(profile,"so-tay.json");
const sample={schemaVersion:8,progress:{},settings:{},dailyLog:{},badges:{},examResults:[],hocSach:{K01:{ghiChu:"Ghi chú cũ giữ nguyên",hieu:[1],danhGia:0,phut:0,xong:null,updatedAt:"1970-01-01T00:00:00.000Z"}},hoatDong:{},luyenTinh:{},soLoi:[]};
fs.writeFileSync(dataFile,JSON.stringify(sample));
log("\n=== Kiểm thử khởi động",new Date().toISOString(),"===");
log("Hồ sơ tạm:",profile);

let win,finished=false,stage="khởi động lần đầu";
async function finish(error){
  if(finished)return;
  finished=true;clearTimeout(watchdog);
  if(!error){
    log("PASS");
    // Nếu ứng dụng không tự thoát được thì vẫn kết thúc tiến trình kiểm thử.
    setTimeout(()=>{log("Lưu ý: app.quit() quá 10 giây, đã buộc thoát");app.exit(0)},10000);
    app.quit();return;
  }
  setTimeout(()=>app.exit(1),8000);
  log("FAIL ["+stage+"]",error?.stack||String(error));
  if(win&&!win.isDestroyed()){
    log("Màn hình:",await evaluate(win.webContents,"document.body.innerText.slice(-1400)").catch(()=>"?"));
    try{
      const img=await limit(win.webContents.capturePage(undefined,{stayHidden:true}),3000,"capturePage");
      fs.writeFileSync(path.join(out,"khoi-dong-failure.png"),img.toPNG());
    }catch{/* Ảnh chỉ để chẩn đoán. */}
  }
  app.exit(1);
}
const watchdog=setTimeout(()=>void finish(Error("Quá thời gian toàn bài "+TOTAL_LIMIT+" ms")),TOTAL_LIMIT);
process.on("uncaughtException",e=>void finish(e));
process.on("unhandledRejection",e=>void finish(e));

// Không để ứng dụng mở hộp thoại, chương trình khác hoặc trang web.
dialog.showSaveDialog=async()=>({canceled:true,filePath:""});
dialog.showOpenDialog=async()=>({canceled:true,filePaths:[]});
const cancel=args=>{
  const opts=args.at(-1)||{};
  log("Hộp thoại bị chặn:",opts.message||"");
  return opts.cancelId??0;
};
dialog.showMessageBox=async(...args)=>({response:cancel(args),checkboxChecked:false});
dialog.showMessageBoxSync=(...args)=>cancel(args);
dialog.showErrorBox=(title,text)=>void finish(Error("Ứng dụng báo lỗi: "+title+" "+text));
shell.openExternal=async()=>{log("Đã chặn openExternal")};
shell.openPath=async()=>{log("Đã chặn openPath");return "Bị chặn khi kiểm thử"};

// Chỉ từ chối đúng một lần store:load, sau khi armed được bật.
const fault={registered:false,armed:false,injected:0,calls:0};
const handle=ipcMain.handle.bind(ipcMain);
ipcMain.handle=(channel,listener)=>{
  if(channel!=="store:load")return handle(channel,listener);
  fault.registered=true;
  return handle(channel,(...args)=>{
    fault.calls++;
    if(fault.armed){
      fault.armed=false;fault.injected++;
      throw Error("Lỗi IPC tạm thời do kiểm thử tạo ra");
    }
    return listener(...args);
  });
};

app.on("browser-window-created",(_,w)=>{
  w.setSkipTaskbar(true);w.setOpacity(0);w.setIgnoreMouseEvents(true);
  w.show=()=>w.showInactive();w.focus=()=>{};
  if(win)return;
  win=w;const wc=w.webContents;
  wc.setBackgroundThrottling(false);
  wc.on("render-process-gone",(_e,i)=>{if(!finished)void finish(Error("Renderer dừng: "+i.reason))});
  wc.on("did-fail-load",(_e,code,text)=>log("did-fail-load",code,text));
  wc.on("console-message",(_e,i)=>{if(i?.level==="error"||i?.level==="warning")log(i.level,i.message?.slice(0,270))});
  wc.once("dom-ready",()=>void run(wc).then(()=>finish(),finish));
});

function limit(promise,ms,label){
  let timer;
  return Promise.race([
    promise,
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Timeout "+ms+" ms: "+label)),ms)})
  ]).finally(()=>clearTimeout(timer));
}
// mainFrame không đợi did-stop-loading như webContents.executeJavaScript, nên không cộng thêm thời gian chờ đó.
function evaluate(wc,code){return limit(wc.mainFrame.executeJavaScript(code,true),5000,code.slice(0,160))}

async function run(wc){
  const js=code=>evaluate(wc,code);
  const Q=sel=>"document.querySelector("+JSON.stringify(sel)+")";
  const until=async(code,ms=STEP_LIMIT)=>{
    const start=performance.now();let last;
    while(performance.now()-start<ms){
      if(finished)throw Error("Đã dừng kiểm thử");
      // Trang có thể đang thay ngữ cảnh; thử lại đến hết hạn.
      try{const value=await js(code);if(value)return value}catch(e){last=e}
      await wait(POLL);
    }
    throw Error("Timeout "+code+(last?" | "+last.message:""));
  };
  const visible=sel=>until("!!"+Q(sel));
  const click=async sel=>{await visible(sel);await js(Q(sel)+".click()")};
  const reload=async()=>{
    const start=performance.now();
    const loaded=new Promise(resolve=>wc.once("dom-ready",resolve));
    wc.reload();
    await limit(loaded,STEP_LIMIT,"dom-ready sau reload");
    return start;
  };
  const disk=()=>JSON.parse(fs.readFileSync(dataFile,"utf8"));
  const loadData=()=>js("window.denken.load()");

  await visible(READY);
  const cold=performance.now()-T0;
  assert(fault.registered,"Không thấy ứng dụng đăng ký kênh store:load");

  stage="tải lại bình thường";
  // Bộ chuẩn hóa thêm các mốc giờ còn thiếu. Lưu một lần trên hồ sơ giả trước khi so sánh.
  fs.writeFileSync(dataFile,JSON.stringify(await loadData()));
  const times=[];
  for(let i=0;i<LAUNCHES;i++){
    await wait(500);
    const start=await reload();
    await visible(READY);
    times.push(performance.now()-start);
    assert.equal(await js("!!"+Q(RETRY)),false,"Lần tải bình thường không được hiện nút thử lại");
  }

  stage="store:load lỗi một lần";
  await wait(500);
  const diskBefore=disk(),dataBefore=await loadData();
  assert.deepEqual(dataBefore.hocSach.K01,sample.hocSach.K01);
  fault.armed=true;
  const failedAt=await reload();
  await visible(RETRY);
  const retryShown=performance.now()-failedAt;
  assert.equal(fault.injected,1);
  assert.equal(await js("!!"+Q(READY)),false,"Màn hình học không được hiện khi chưa tải được dữ liệu");
  await wait(500);
  assert.deepEqual(disk(),diskBefore,"data.json đổi trong lúc báo lỗi");
  const callsBefore=fault.calls,clickedAt=performance.now();
  await click(RETRY);
  await visible(READY);
  const recovered=performance.now()-clickedAt;
  assert(fault.calls>callsBefore,"Nút thử lại không gọi lại store:load");
  assert.equal(fault.injected,1);
  await wait(500);
  assert.deepEqual(disk(),diskBefore,"data.json đổi sau khi phục hồi");
  assert.deepEqual(await loadData(),dataBefore,"Dữ liệu ứng dụng đổi sau khi phục hồi");
  log("OK: lỗi IPC một lần, thử lại được, dữ liệu giữ nguyên");

  stage="so-tay.json hỏng";
  assert(!fs.existsSync(noteFile+".prev"),"Hồ sơ mới không được có sẵn so-tay.json.prev");
  const broken=Buffer.from('{"notes":[{"title":"Bản hỏng dùng để kiểm thử"','utf8');
  fs.writeFileSync(noteFile,broken);
  const untouched=when=>assert(fs.readFileSync(noteFile).equals(broken),"so-tay.json bị thay đổi "+when);
  await js('void window.dispatchEvent(new CustomEvent("denken:so-tay",{detail:{ma:"K01"}}))');
  await until(Q(".st-desk.st-wait")+'?.innerText.includes("Dữ liệu vẫn còn trên máy")');
  const message=await js(Q(".st-desk.st-wait p")+".innerText.trim()");
  assert(message&&!message.includes("Đang mở"),"Thiếu nội dung lỗi");
  log("Thông báo Sổ tay:",message.slice(0,300));
  untouched("khi đang báo lỗi");
  await click(".st-desk.st-wait button");
  await until("!"+Q(".st-desk"));
  untouched("ngay khi đóng");
  await wait(1200);
  untouched("sau khi đóng");
  assert.deepEqual(disk(),diskBefore,"data.json đổi khi Sổ tay bị lỗi");

  stage="dùng tiếp sau khi đóng Sổ tay";
  await js('void window.dispatchEvent(new CustomEvent("denken:di-toi",{detail:{tab:"hocSach"}}))');
  await click('.hs-tab[data-mon="kikai"]');
  await click('button[title^="K25 "]');
  await until(Q(".hs-ct-ma")+'?.textContent==="K25"');
  assert.deepEqual((await loadData()).hocSach.K01,sample.hocSach.K01);
  untouched("khi dùng tiếp ứng dụng");
  log("OK: Sổ tay báo lỗi, đóng được, tệp gốc nguyên vẹn, phần còn lại vẫn dùng được");

  const sorted=[...times].sort((a,b)=>a-b),ms=n=>n.toFixed(0)+" ms";
  log("--- Báo cáo hiệu năng (thời gian tới "+READY+", dò mỗi "+POLL+" ms) ---");
  log("Lần đầu, từ lúc chạy script:",ms(cold));
  times.forEach((n,i)=>log("Tải lại lần "+(i+1)+":",ms(n)));
  log("Tải lại: nhanh nhất",ms(sorted[0]),"| trung vị",ms(sorted[Math.floor(sorted.length/2)]),"| chậm nhất",ms(sorted.at(-1)));
  log("Khi lỗi, từ tải lại tới nút thử lại:",ms(retryShown));
  log("Từ bấm thử lại tới khi dùng được:",ms(recovered));
}

require(process.env.DENKEN_TEST_APP?path.resolve(process.env.DENKEN_TEST_APP):path.resolve(__dirname,"../dist/electron/main.js"));
