/**
 * Cầu nối duy nhất giữa giao diện và tiến trình chính.
 *
 * Giao diện chỉ nhìn thấy đúng những hàm liệt kê ở đây — không có `require`,
 * không có `fs`, không có `ipcRenderer` trần. Muốn thêm quyền gì cho giao diện
 * thì phải thêm một hàm ở đây và một handler tương ứng bên main.ts.
 */

import { contextBridge, ipcRenderer } from "electron";

import type { AppData, DenkenBridge } from "../src/lib/types";

const bridge: DenkenBridge = {
  load: () => ipcRenderer.invoke("store:load"),
  save: (data: AppData) => ipcRenderer.invoke("store:save", data),
  info: () => ipcRenderer.invoke("store:info"),
  exportJson: () => ipcRenderer.invoke("store:export-json"),
  exportXlsx: () => ipcRenderer.invoke("store:export-xlsx"),
  importJson: () => ipcRenderer.invoke("store:import-json"),
  pickJsonText: () => ipcRenderer.invoke("store:pick-json-text"),
  sideRead: (name: string) => ipcRenderer.invoke("store:side-read", name),
  sideWrite: (name: string, text: string) =>
    ipcRenderer.invoke("store:side-write", name, text),
  importXlsx: () => ipcRenderer.invoke("store:import-xlsx"),
  revealDataFolder: () => ipcRenderer.invoke("store:reveal"),

  deThiCo: () => ipcRenderer.invoke("dethi:list"),
  moDeThi: (name: string) => ipcRenderer.invoke("dethi:open", name),
  openExternal: (url: string) => ipcRenderer.invoke("shell:open-external", url),

  attachPick: () => ipcRenderer.invoke("attach:pick"),
  attachSave: (name: string, bytes: ArrayBuffer) =>
    ipcRenderer.invoke("attach:save", name, bytes),
  attachDataUrl: (file: string) => ipcRenderer.invoke("attach:data-url", file),
  attachOpen: (file: string) => ipcRenderer.invoke("attach:open", file),
  attachDelete: (file: string) => ipcRenderer.invoke("attach:delete", file),

  pickMirrorDir: () => ipcRenderer.invoke("mirror:pick"),
  mirrorNow: () => ipcRenderer.invoke("mirror:now"),
  exportZip: () => ipcRenderer.invoke("store:export-zip"),

  moSach: (thuMuc: string, file: string, trang: number) =>
    ipcRenderer.invoke("sach:mo", thuMuc, file, trang),
  soTay: process.platform === "win32" ? {
    read:(dir,file,start,end)=>ipcRenderer.invoke("st:read",dir,file,start,end),
    page:(dir,file,page,width)=>ipcRenderer.invoke("st:page",dir,file,page,width),
    text:(dir,file,page)=>ipcRenderer.invoke("st:text",dir,file,page),
    chrome:(dir,book,jp,vi)=>ipcRenderer.invoke("st:chrome",dir,book,jp,vi),
    deCo:(khoa,ten)=>ipcRenderer.invoke("dc:co",khoa,ten),
    deTrang:(ten,page,width)=>ipcRenderer.invoke("dc:trang",ten,page,width),
    load:()=>ipcRenderer.invoke("st:load"),
    pdf:(name)=>ipcRenderer.invoke("st:pdf",name),
    save:(body,copy)=>ipcRenderer.invoke("st:save",body,copy),
  } : undefined,
  docTrang: process.platform === "win32"
    ? (dir, file, page, width) => ipcRenderer.invoke("sach:trang", dir, file, page, width)
    : undefined,
  kiemSach: (thuMuc: string, files: string[]) =>
    ipcRenderer.invoke("sach:kiem", thuMuc, files),
  chonThuMucSach: () => ipcRenderer.invoke("sach:chon-thu-muc"),
};

contextBridge.exposeInMainWorld("denken", bridge);
