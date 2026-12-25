// Run with Electron. Exercise the actual preload + IPC with a new local Chrome test profile.
const {app}=require("electron");
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
const {setTimeout:wait}=require("node:timers/promises");
const out=process.env.DENKEN_TEST_OUT;
if(!out||!path.isAbsolute(out))throw Error("Set DENKEN_TEST_OUT");
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(out,"trial-"));
const chromeProfile=fs.mkdtempSync(path.join(out,"chrome-"));
process.env.DENKEN_USER_DATA=profile;
const {sach}=require("../src/data/hoc/hoc.json");
const expected=["KIKAI_JP.pdf","KIKAI_VI.pdf"].map((name,i)=>pathToFileURL(path.join(sach.thuMuc,name)).href+"#page="+(i?253:256));
const log=(...args)=>fs.appendFileSync(path.join(out,"result.txt"),args.join(" ")+"\n");
let child,launch;
const spawn=cp.spawn;
cp.spawn=function(exe,args,opts){
 if(path.basename(exe).toLowerCase()!=="chrome.exe")return spawn(exe,args,opts);
 launch={exe,args,opts};
 // Preserve the app-generated URLs and the actual Chrome binary. Never use a real browser profile.
 child=spawn(exe,["--start-minimized","--window-position=-32000,-32000","--user-data-dir="+chromeProfile,"--remote-debugging-address=127.0.0.1",
   "--remote-debugging-port=0","--no-first-run","--no-default-browser-check","--disable-background-networking",
   "--disable-sync",...args],{...opts,stdio:["ignore","ignore","pipe"]});
 child.stderr.on("data",b=>fs.appendFileSync(path.join(out,"isolated-chrome.log"),b));
 return child;
};
async function test(wc){
 const js=s=>wc.executeJavaScript(s,true);
 const bad=await js("window.denken.soTay.chrome("+JSON.stringify(sach.thuMuc)+",'KIKAI',-4,253)");
 assert.equal(bad.ok,false);assert.equal(launch,undefined);
 const start=Date.now();
 const res=await js("window.denken.soTay.chrome("+JSON.stringify(sach.thuMuc)+",'KIKAI',256,253)");
 assert.equal(res.ok,true,res.error);
 assert.deepEqual(launch.args,expected);assert.equal(launch.opts.shell,false);
 log("Chrome",launch.exe,JSON.stringify(launch.args));
 const portFile=path.join(chromeProfile,"DevToolsActivePort");
 let urls=[],port,endpoint;
 for(let i=0;i<120;i++){
   await wait(350);
   if(!fs.existsSync(portFile))continue;
   [port,endpoint]=fs.readFileSync(portFile,"utf8").trim().split(/\r?\n/);
   if(!/^\d+$/.test(port))continue;
   const data=await fetch("http://127.0.0.1:"+port+"/json/list").then(r=>r.json()).catch(()=>[]);
   urls=data.filter(x=>x.type==="page").map(x=>x.url);
   if(expected.every(a=>urls.includes(a)))break;
 }
 log("Local test tab URLs",JSON.stringify(urls),"elapsed ms",Date.now()-start);
 for(const u of expected)assert.ok(urls.includes(u),u);
 assert.equal(urls.filter(x=>x.startsWith("file:")).length,2);
 if(endpoint && endpoint.startsWith("/devtools/browser/")){
   const ws=new WebSocket("ws://127.0.0.1:"+port+endpoint);
   ws.onopen=()=>ws.send(JSON.stringify({id:1,method:"Browser.close"}));
   await wait(1500);
 }
}
app.once("browser-window-created",(_,w)=>{
 w.setSkipTaskbar(true);w.setOpacity(0);w.setIgnoreMouseEvents(true);w.show=()=>w.showInactive();
 w.webContents.once("did-finish-load",async()=>{
   let code=1;
   try{await test(w.webContents);log("PASS");code=0}catch(e){log("FAIL",e.stack)}
   finally{if(child&&child.exitCode===null)child.kill();app.exit(code)}
 });
});
require(process.env.DENKEN_TEST_APP||path.resolve("dist/electron/main.js"));
