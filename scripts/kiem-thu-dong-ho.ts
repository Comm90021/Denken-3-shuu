/** Kiểm thử ngoại tuyến. Dùng thời gian và localStorage giả, không mở sổ học. */
import assert from "node:assert/strict";
import {
  batDau, dung, giayConLai, kiemTra, khoiPhucDongHo, layDongHo, luuDongHo, phutBuoi,
  quaChang, tamDung, tiepTuc, xuLyDoiBuoi,
} from "../src/state/useDongHo";

let now = 0;
const nowCu = Date.now;
const khoCu = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
let banLuu: string | null = null;
const kho = {
  setItem: (_k: string, v: string) => { banLuu = v; },
  getItem: () => banLuu,
  removeItem: () => { banLuu = null; },
};
const ghiNhan: Array<[string, number]> = [];
const ghi = (ma: string, phut: number) => { ghiNhan.push([ma, phut]); };
const luc = (giay: number) => { now += giay * 1000; };
const con = () => giayConLai(layDongHo()!);

try {
  Date.now = () => now;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: kho });
  assert.deepEqual(phutBuoi(), [60, 30, 30]);
  assert.deepEqual(phutBuoi([NaN, 0, 999]), [60, 1, 240]);
  const phut = [25, 10, 5];
  batDau("K01", phut);
  phut[0] = 15;
  assert.equal(con(), 25 * 60);
  luc(12);
  batDau("K01");
  batDau("K02");
  assert.equal(layDongHo()?.doi?.ma, "K02");
  luc(55);
  xuLyDoiBuoi();
  assert.equal(layDongHo()?.chay, true);
  assert.equal(layDongHo()?.ma, "K01");
  assert.equal(con(), 25 * 60 - 12);
  luc(48);
  assert.equal(kiemTra()?.phut, 1);
  assert.equal(kiemTra(), null);
  luc(24 * 60 + 5);
  assert.deepEqual(kiemTra(), { ma: "K01", phut: 24, hetChang: 0, phutChang: 25, sang: 1 });
  assert.equal(con(), 595);
  tamDung();
  luc(300);
  assert.equal(con(), 595);
  tiepTuc();
  luc(595);
  assert.deepEqual(kiemTra(), { ma: "K01", phut: 10, hetChang: 1, phutChang: 10, sang: 2 });
  luc(1024);
  assert.deepEqual(kiemTra(), { ma: "K01", phut: 5, hetChang: 2, phutChang: 5, sang: null });
  assert.equal(layDongHo()?.hetHet, true);
  assert.equal(kiemTra(), null);
  dung(ghi);
  assert.deepEqual(ghiNhan, []);

  batDau("K02");
  luc(89);
  tamDung();
  quaChang();
  assert.equal(layDongHo()?.chay, false);
  assert.equal(con(), 30 * 60);
  luc(120);
  assert.equal(kiemTra()?.phut, 1);
  tiepTuc();
  luc(1);
  dung(ghi);
  dung(ghi);
  assert.deepEqual(ghiNhan, [["K02", 1]]);
  assert.equal(banLuu, null);

  batDau("K03", [1, 2, 3]);
  luc(60);
  quaChang();
  assert.equal(layDongHo()?.chang, 1);
  assert.equal(kiemTra()?.phut, 1);
  luc(35);
  luuDongHo();
  const tam = banLuu;
  dung(() => {});
  luc(86400);
  banLuu = tam;
  khoiPhucDongHo((ma) => ma === "K03");
  assert.equal(layDongHo()?.chay, false);
  assert.equal(con(), 85);
  luc(86400);
  assert.equal(kiemTra(), null);
  assert.equal(con(), 85);
  tiepTuc();
  luc(25);
  assert.equal(kiemTra()?.phut, 1);
  assert.equal(kiemTra(), null);
  dung(ghi);
  assert.deepEqual(ghiNhan, [["K02", 1]]);
  banLuu = tam;
  khoiPhucDongHo(() => false);
  assert.equal(layDongHo(), null);
  banLuu = "{";
  khoiPhucDongHo(() => true);
  assert.equal(layDongHo(), null);

  batDau("K04", [1, 2, 3]);
  luc(7200);
  assert.deepEqual(kiemTra(), { ma: "K04", phut: 6, hetChang: 2, phutChang: 3, sang: null });
  assert.equal(kiemTra(), null);
  dung(ghi);
  assert.deepEqual(ghiNhan, [["K02", 1]]);
  batDau("K05");
  luc(40);
  luuDongHo();
  const truocKhiTat = banLuu;
  dung(() => {});
  luc(7200);
  banLuu = truocKhiTat;
  khoiPhucDongHo(() => true);
  assert.equal(con(), 3560);
  assert.equal(layDongHo()?.chay, false);
  batDau("K06");
  xuLyDoiBuoi();
  assert.equal(layDongHo()?.chay, false);
  batDau("K06", [10, 11, 12]);
  xuLyDoiBuoi(ghi);
  xuLyDoiBuoi(ghi);
  assert.deepEqual(ghiNhan, [["K02", 1], ["K05", 1]]);
  assert.equal(layDongHo()?.ma, "K06");
  assert.equal(con(), 600);
  dung(ghi);
  console.log("Đồng hồ OK · 25/10/5, tạm dừng, qua chặng, đổi buổi, mở lại, không đếm trùng.");
} finally {
  Date.now = nowCu;
  if (khoCu) Object.defineProperty(globalThis, "localStorage", khoCu);
  else Reflect.deleteProperty(globalThis, "localStorage");
}
