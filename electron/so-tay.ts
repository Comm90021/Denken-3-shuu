import {app,BrowserWindow,dialog,ipcMain,type IpcMainInvokeEvent} from "electron";
import {spawn} from "node:child_process";
import {promises as fs} from "node:fs";
import path from "node:path";
import {pathToFileURL} from "node:url";
import {sach} from "../src/data/hoc/hoc.json";
import {chuTrang,dungTrangNhanh,veTrang} from "./trang-nhanh";

const books = new Set(sach.mon.flatMap(m=>[m.jp,m.vn]));
const notFound = "Không đọc được sách. Kiểm tra thư mục PDF trong Cài đặt.";
export function registerNotebook(authorized:(e:IpcMainInvokeEvent)=>boolean, currentDir:()=>string) {
  const file = path.join(app.getPath("userData"),"so-tay.json");
  let queue=Promise.resolve();
  function check(e:IpcMainInvokeEvent,dir:string,name:string) {
    if(!authorized(e) || !books.has(name) || typeof dir!=="string" || !path.isAbsolute(dir) ||
       (dir!==sach.thuMuc && dir!==currentDir())) throw Error(notFound);
    return path.join(dir,name);
  }
  // Read only a small slice at a time. No file paths or Node APIs are exposed to PDF.js.
  ipcMain.handle("st:read",async(e,dir,name,start,end)=>{
    const book=check(e,dir,name);
    const stat=await fs.lstat(book);
    if(!stat.isFile()) throw Error(notFound);
    const stamp=stat.size+"-"+stat.mtimeMs;
    if(start===undefined && end===undefined) return {size:stat.size,stamp};
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end>stat.size||end<=start||end-start>16*1024*1024) throw Error("Vùng PDF không hợp lệ");
    const f=await fs.open(book,"r");
    try{
      const buf=Buffer.alloc(end-start);
      const {bytesRead}=await f.read(buf,0,buf.length,start);
      if(bytesRead!==buf.length) throw Error(notFound);
      return {size:stat.size,stamp,bytes:new Uint8Array(buf.buffer,buf.byteOffset,buf.length)};
    }finally{await f.close()}
  });
  // Hình của một trang, vẽ ở tiến trình riêng để giao diện luôn rảnh tay.
  ipcMain.handle("st:page",async(e,dir,name,page,width)=>{
    const book=check(e,dir,name);
    if(!Number.isInteger(page)||page<1||page>10000||!Number.isInteger(width)||width<200||width>2400)throw Error("Trang không hợp lệ");
    const stat=await fs.lstat(book);
    if(!stat.isFile()) throw Error(notFound);
    const stamp=stat.size+"-"+stat.mtimeMs;
    return {stamp,...await veTrang(book,stamp,page,width)};
  });
  ipcMain.handle("st:text",async(e,dir,name,page)=>{
    const book=check(e,dir,name);
    if(!Number.isInteger(page)||page<1||page>10000)throw Error("Trang không hợp lệ");
    const stat=await fs.lstat(book);
    if(!stat.isFile()) throw Error(notFound);
    const stamp=stat.size+"-"+stat.mtimeMs;
    return {stamp,chars:await chuTrang(book,stamp,page)};
  });
  app.on("will-quit",dungTrangNhanh);
  ipcMain.handle("st:chrome",async(e,dir,subject,jp,vi)=>{
    try {
      const m=sach.mon.find(x=>x.ma===subject);
      if(!m||![jp,vi].every(p=>Number.isInteger(p)&&p>=1&&p<=10000)) throw Error(notFound);
      const paths=[check(e,dir,m.jp),check(e,dir,m.vn)];
      const urls=await Promise.all(paths.map(async(p,i)=>{
        if(!(await fs.lstat(p)).isFile())throw Error(notFound);
        return pathToFileURL(p).href+"#page="+(i?vi:jp);
      }));
      for(const base of [process.env.ProgramFiles,process.env["ProgramFiles(x86)"],process.env.LOCALAPPDATA]){
        if(!base)continue;
        const exe=path.join(base,"Google","Chrome","Application","chrome.exe");
        if(!await fs.access(exe).then(()=>true,()=>false)) continue;
        await new Promise<void>((resolve,reject)=>{
          const child=spawn(exe,urls,{stdio:"ignore",windowsHide:true,shell:false});
          child.once("error",reject);child.once("spawn",()=>{child.unref();resolve()});
        });
        return {ok:true};
      }
      return {ok:false,error:"Chưa tìm thấy Chrome. Hãy mở hai tệp bằng đường dẫn đã chép."};
    }catch{return {ok:false,error:notFound}}
  });
  ipcMain.handle("st:pdf",async(e,name)=>{
    if(!authorized(e)||typeof name!=="string"||!/^[\w-]{1,80}\.pdf$/.test(name))return {ok:false,error:"Tên tệp không hợp lệ."};
    try{
      const r=await dialog.showSaveDialog({defaultPath:path.join(app.getPath("documents"),name),filters:[{name:"PDF",extensions:["pdf"]}]});
      if(r.canceled||!r.filePath)return {ok:false,cancelled:true};
      const file=path.extname(r.filePath).toLowerCase()===".pdf"?r.filePath:r.filePath+".pdf";
      // Lề giấy lấy màu nền của cửa sổ (đang tối): đổi sang trắng đúng lúc in rồi trả lại.
      const win=BrowserWindow.fromWebContents(e.sender),nen=win?.getBackgroundColor();
      win?.setBackgroundColor("#ffffff");
      let pdf:Buffer;
      try{pdf=await e.sender.printToPDF({pageSize:"A4",printBackground:true,margins:{top:.6,bottom:.6,left:.6,right:.6}})}
      finally{if(win&&!win.isDestroyed()&&nen)win.setBackgroundColor(nen)}
      await fs.writeFile(file,pdf);
      return {ok:true,path:file};
    }catch(err){return {ok:false,error:"Chưa lưu được PDF. Nếu tệp đang mở thì đóng lại rồi thử. "+(err as Error).message}}
  });
  ipcMain.handle("st:load",async e=>{
    if(!authorized(e))throw Error("Sai cửa sổ");
    await queue;
    try{return await fs.readFile(file,"utf8")}
    catch(err){if((err as NodeJS.ErrnoException).code==="ENOENT")return "";throw err}
  });
  ipcMain.handle("st:save",async(e,body:string,exportCopy:boolean)=>{
    if(!authorized(e)||typeof body!=="string"||body.length>100*1024*1024)return {ok:false,error:"Sổ tay vượt 100 MB."};
    try{
      const obj=JSON.parse(body);
      if(obj.version!==1||!Array.isArray(obj.notes))throw Error("Sai định dạng sổ tay.");
      if(exportCopy){
        const result=await dialog.showSaveDialog({defaultPath:"Denken-So-tay-"+new Date().toISOString().slice(0,10)+".json",filters:[{name:"Sổ tay",extensions:["json"]}]});
        if(result.canceled||!result.filePath)return {ok:false,cancelled:true};
        if(path.extname(result.filePath).toLowerCase()!==".json"||path.resolve(result.filePath).toLowerCase().startsWith(path.resolve(app.getPath("userData")).toLowerCase()+path.sep)) throw Error("Chọn một file .json ngoài thư mục dữ liệu.");
        await fs.writeFile(result.filePath,body,"utf8");
      }else{
        const writing=queue.then(async()=>{
          await fs.mkdir(path.dirname(file),{recursive:true});
          await fs.writeFile(file+".tmp",body,{encoding:"utf8",flush:true});
          await fs.copyFile(file,file+".prev").catch(err=>{if(err.code!=="ENOENT")throw err});
          await fs.rename(file+".tmp",file);
        });
        queue=writing.catch(()=>{});
        await writing;
      }
      return {ok:true};
    }catch(err){return {ok:false,error:String(err)}}
  });
  let quitting=false;
  app.on("before-quit",event=>{
    if(quitting)return;
    quitting=true;event.preventDefault();
    void queue.finally(()=>app.quit());
  });
}
