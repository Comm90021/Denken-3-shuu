// Đo thời gian mở và độ mượt khi cuộn trình đọc song ngữ. Luôn dùng hồ sơ tạm.
const {app}=require("electron");
const fs=require("node:fs"),path=require("node:path");
const {setTimeout:wait}=require("node:timers/promises");
const out=process.env.DENKEN_TEST_OUT;
if(!out||!path.isAbsolute(out))throw Error("Set DENKEN_TEST_OUT");
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(out,"trial-"));
process.env.DENKEN_USER_DATA=profile;
delete process.env.NODE_ENV;delete process.env.DENKEN_CHUP;
fs.writeFileSync(path.join(profile,"data.json"),JSON.stringify({schemaVersion:8,progress:{},settings:{},dailyLog:{},badges:{},examResults:[],hocSach:{},hoatDong:{},luyenTinh:{},soLoi:[]}));
const log=(...a)=>fs.appendFileSync(path.join(out,"result.txt"),a.join(" ")+"\n");
let win;
app.on("browser-window-created",(_,w)=>{
  w.setSkipTaskbar(true);w.setOpacity(0);w.setIgnoreMouseEvents(true);w.show=()=>w.showInactive();
  if(win)return;win=w;
  w.webContents.once("did-finish-load",()=>run(w).then(()=>{log("PASS");app.quit()}).catch(e=>{log("FAIL",e.stack);app.exit(1)}));
});
async function run(w){
  const wc=w.webContents,js=s=>wc.executeJavaScript(s,true);
  const until=async(exp,ms=40000)=>{const t=Date.now();while(Date.now()-t<ms){if(await js(exp))return Date.now()-t;await wait(25)}throw Error("Timeout "+exp)};
  await until('!!document.querySelector(".vui-hoc-mo")');await wait(1500);
  for(const [ma,jp,vi] of (process.env.DENKEN_DO||"H02,K25").split(",").map(m=>[m])){
    const t0=Date.now();
    await js(`window.dispatchEvent(new CustomEvent("denken:so-tay",{detail:{ma:${JSON.stringify(ma)},dual:true}}))`);
    const pic=l=>`[...document.querySelectorAll('.st-pane[data-lang="${l}"] .st-canvas canvas')].some(c=>c.width>0)`;
    const text=l=>`[...document.querySelectorAll('.st-pane[data-lang="${l}"] .textLayer')].some(c=>c.childElementCount>5)`;
    const at={};
    await Promise.all([["jp anh",pic("jp")],["vi anh",pic("vi")],["jp chu",text("jp")],["vi chu",text("vi")]].map(async([k,e])=>{await until(e);at[k]=Date.now()-t0}));
    log(ma,"mo (ms)",JSON.stringify(at));
    await wait(2500);
    if(process.env.DENKEN_PROFILE){wc.debugger.attach();await wc.debugger.sendCommand('Profiler.enable');await wc.debugger.sendCommand('Profiler.start')}
    // Cuộn chuột thật trong 6 giây, ghi khoảng cách giữa các khung hình.
    await js(`(()=>{const g=window.__g={d:[],blank:0,n:0,on:true,long:0};let p=performance.now();
      new PerformanceObserver(l=>{for(const e of l.getEntries())g.long+=e.duration}).observe({entryTypes:["longtask"]});
      const f=t=>{g.d.push(t-p);p=t;for(const s of document.querySelectorAll(".st-scroll")){g.n++;const r=s.getBoundingClientRect();
        const y=r.y+r.height*.45;const pg=[...s.querySelectorAll(".st-page")].find(e=>{const q=e.getBoundingClientRect();return q.top<=y&&q.bottom>=y});
        if(pg&&!pg.querySelector("canvas"))g.blank++}if(g.on)requestAnimationFrame(f)};requestAnimationFrame(f)})()`);
    const b=await js('(()=>{const r=document.querySelector(".st-pane[data-lang=jp]").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()');
    for(let i=0;i<60;i++){wc.sendInputEvent({type:"mouseWheel",x:Math.round(b[0]),y:Math.round(b[1]),deltaX:0,deltaY:-120,canScroll:true});await wait(100)}
    if(process.env.DENKEN_PROFILE){const {profile:q}=await wc.debugger.sendCommand('Profiler.stop');fs.writeFileSync(path.join(out,ma+'.cpuprofile'),JSON.stringify(q));wc.debugger.detach()}
    const r=await js('(()=>{const g=window.__g;g.on=false;const d=g.d.slice(2).sort((a,b)=>a-b);const q=x=>Math.round(d[Math.floor(d.length*x)]);return {khung:d.length,p50:q(.5),p95:q(.95),p99:q(.99),max:Math.round(d.at(-1)),tren50ms:d.filter(x=>x>50).length,longtask:Math.round(g.long),trang_trang:(100*g.blank/g.n).toFixed(1)+"%"}})()');
    log(ma,"cuon",JSON.stringify(r),await js('document.querySelector(".st-foot b").innerText'));
    await js('document.querySelector(".st-desk [data-action=close]").click()');await until('!document.querySelector(".st-desk")');
  }
}
require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"));
