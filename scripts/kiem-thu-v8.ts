/** Dữ liệu dựng trong bộ nhớ. Không mở kho dữ liệu của người học. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyAppData, SCHEMA_VERSION } from "../src/lib/defaults";
import { canLamLai, ghiLuotTinh } from "../src/lib/lam-lai";
import { normalise, parseBackup } from "../src/lib/normalise";
import { nhomCuaDang, TAT_CA_DANG } from "../src/lib/phieu";
import { addDays, emptyProgress, todayISO } from "../src/lib/srs";
import { mergeData } from "../src/lib/sync";
import { danhDauTroGiup, tinhTuLam } from "../src/lib/tu-lam";
import type { AppData, LuyenTinhDang, MucSoLoi, ReviewEvent } from "../src/lib/types";

// hoc.ts nhập cầu nối nền tảng. Chỉ dùng các bảng tra cứu tĩnh.
Object.assign(globalThis, { window: {} });
const { HOC, mucCuaChuong } = require("../src/lib/hoc") as typeof import("../src/lib/hoc");
const { banDoChuong } = require("../src/lib/ban-do-chuong") as typeof import("../src/lib/ban-do-chuong");
const {
  NHAN_LOAI_LOI, taoId, viTriTuCau, viTriTuDang, themSoLoi, suaSoLoi, danhDauDaSua,
  xoaSoLoi, soLoiDangMo, locSoLoi, tongHopLoai,
} = require("../src/lib/so-loi") as typeof import("../src/lib/so-loi");

const ngay = "2026-12-10";
const som = "2026-12-09T10:00:00.000Z";
const muon = "2026-12-10T10:00:00.000Z";
const itemId = "kikai:kikair7-1-9";
const dangId = "KIKAI-1-3.hieu_suat";
const phieu = { lam: 12, dung: 8, lanCuoi: ngay, chuoi: 2, chuoiMax: 5 };
const v7 = {
  schemaVersion: 7, createdAt: som, updatedAt: muon,
  settings: {
    dailyGoal: 15, examDate: "2027-03-21", backupsToKeep: 24, mirrorDir: "D:/sao-luu",
    uiLang: "ja", thuMucSach: "D:/sach", amThanh: false, hieuUng: true, phutBuoi: [50, 35, 35],
  },
  progress: {
    [itemId]: {
      status: "relearned", updatedAt: muon, doneDate: ngay, reviewedAt: muon, starred: true,
      notes: [{ id: "n", text: "Xem lại tổn hao", createdAt: som, attachments: [
        { id: "f", name: "Hình.png", file: "f.png", kind: "image", size: 124, addedAt: som },
      ] }],
      links: [{ id: "l", url: "https://example.org/hieu-suat", label: "Hiệu suất" }],
      srsLevel: 2, nextReview: "2026-12-13",
      history: [
        { date: "2026-12-09", result: "wrong", level: 1 },
        { date: ngay, result: "correct", level: 2 },
      ],
    },
  },
  dailyLog: {
    "2026-12-09": { reviewed: 1, correct: 0, wrong: 1, bySubject: { kikai: 1 } },
    [ngay]: { reviewed: 1, correct: 1, wrong: 0, bySubject: { kikai: 1 } },
  },
  badges: { first: ngay },
  examResults: [{ id: "thi", exam: "R07上", takenAt: muon, scores: [
    { subject: "kikai", score: 65, correct: 13, total: 20, passed: true,
      answers: [{ id: itemId, picked: [3, null], truth: [3, 2] }] },
  ] }],
  hocSach: { K03: { xong: ngay, hieu: [0, 2], danhGia: 2, ghiChu: "Ôn lại", phut: 55, updatedAt: muon } },
  hoatDong: { [ngay]: { buoiXong: 1, phutHoc: 55, tinhLam: 2, tinhDung: 1, hieu: 2, docBai: 1, quay: 3 } },
  luyenTinh: { [dangId]: phieu },
  thiThang: [
    { id: "t1", mon: "kikai", phamVi: "機械", tu: ngay, den: ngay, nguong: 60, diem: 70, ghiChu: "", updatedAt: muon },
    { id: "t2", mon: "houki", phamVi: "法規", tu: ngay, den: ngay, nguong: 70, diem: null, ghiChu: "Hoãn", daXoa: true, updatedAt: muon },
  ],
} satisfies Omit<AppData, "soLoi" | "batDauTuLam">;

const loi: MucSoLoi = {
  id: "loi-abc-xyz", taoLuc: som, updatedAt: muon, loai: "don-vi", ghiChu: "",
  sach: "KIKAI_JP.pdf", trang: 47, maBuoi: "K03", itemId, dangId, daSua: ngay, daXoa: true,
};
const v8: AppData = {
  ...v7, schemaVersion: 8, soLoi: [loi], batDauTuLam: "2026-12-09",
  luyenTinh: { [dangId]: {
    ...phieu, tuLam: 5, dungGoiY: 3, moGoiY: 4, henLamLai: "2026-12-17",
    chang: 2, lamLai1: [3, 2], lamLai7: [1, 0],
  } },
  progress: { [itemId]: {
    ...v7.progress[itemId],
    history: [
      { date: "2026-12-09", result: "correct", level: 1, troGiup: true },
      { date: "2026-12-09", result: "wrong", level: 1, lapLai: true },
      { date: ngay, result: "correct", level: 2 },
    ],
  } },
};
const doc = (x: unknown) => normalise(structuredClone(x), emptyAppData());

test("v7 giữ nguyên mọi trường qua di trú, lưu JSON, đọc sao lưu và đồng bộ", () => {
  assert.equal(SCHEMA_VERSION, 8);
  const moi = { ...v7, schemaVersion: 8, soLoi: [], batDauTuLam: todayISO() };
  assert.deepEqual(doc(v7), moi);
  assert.deepEqual(parseBackup(JSON.stringify(v7), emptyAppData()), { data: moi });
  const ghi = JSON.parse(JSON.stringify(doc(v7)));
  assert.deepEqual(doc(ghi), moi);
  const gop = mergeData(moi, ghi, doc(v7)).data;
  assert.deepEqual({ ...gop, updatedAt: muon }, moi);
});

test("sổ v7 chưa qua di trú vẫn mở được sổ lỗi và chưa biết câu nào tự làm", () => {
  const cu: AppData = JSON.parse(JSON.stringify(v7));
  assert.deepEqual(soLoiDangMo(cu), []);
  const them = themSoLoi(cu, { loai: "quen", ghiChu: "Ôn lại", itemId }, muon);
  assert.deepEqual(doc(them).soLoi, them.soLoi);
  assert.equal(soLoiDangMo(them).length, 1);
  assert.equal(tinhTuLam(cu, ngay).cauHoi["1–2"].lan, 0);
  assert.ok(banDoChuong(cu, "kikai").some(ch => ch.dungChuaRo.includes(itemId)));
});

test("v8 đủ mọi trường, đọc lại hai lần vẫn y nguyên", () => {
  const lanDau = doc(v8);
  assert.deepEqual(lanDau, v8);
  assert.deepEqual(doc(lanDau), lanDau);
  assert.deepEqual(parseBackup(JSON.stringify(v8), emptyAppData()), { data: v8 });
  assert.ok("error" in parseBackup('{"schemaVersion":8}', emptyAppData()));
});

for (const [phienBan, moc, giu] of [
  [7, "2024-02-29", false], [8, "2024-02-29", true], [8, undefined, false],
  [8, "2026-02-29", false], [8, "2026-9-1", false], [8, 20261010, false],
] as const) {
  test(`v${phienBan} mốc tự làm ${moc}`, () => {
    const data = doc({ ...v7, schemaVersion: phienBan, batDauTuLam: moc });
    assert.equal(data.batDauTuLam, giu ? moc : todayISO());
    assert.deepEqual(data.soLoi, []);
  });
}

test("sổ lỗi bỏ mục hỏng, giữ bia mộ mới hơn, đổi loại lạ thành Khác", () => {
  const ds = [null, 7, {}, { ...loi, id: "" }, { ...loi, updatedAt: "x" },
    { ...loi, taoLuc: null }, { ...loi, daSua: "2026-02-30" },
    { ...loi, updatedAt: som, daXoa: false }, { ...loi, loai: "toString" }];
  assert.deepEqual(doc({ ...v8, soLoi: ds }).soLoi, [{ ...loi, loai: "khac" }]);
});

for (const [sach, trang, giu] of [
  ["../KIKAI_JP.pdf", 1, {}], ["KIKAI_EN.pdf", 1, {}], [undefined, 2, {}],
  ["HOUKI_VI.pdf", 1.2, { sach: "HOUKI_VI.pdf" }], ["KIKAI_JP.pdf", 0, { sach: "KIKAI_JP.pdf" }],
  ["RIRON_JP.pdf", 1, { sach: "RIRON_JP.pdf", trang: 1 }],
] as const) {
  test(`lọc sách ${sach}, trang ${trang}`, () => {
    const goc = { id: loi.id, taoLuc: som, updatedAt: muon, loai: "quen", ghiChu: "", daSua: null };
    const raw = { ...goc, sach, trang, daXoa: false, itemId: "", dangId: 1, maBuoi: " " };
    assert.deepEqual(doc({ ...v8, soLoi: [raw] }).soLoi, [{ ...goc, ...giu }]);
  });
}

for (const rac of [
  { tuLam: 0, moGoiY: -1, dungGoiY: "2", chang: 3, henLamLai: "2026-04-31", lamLai1: [0, 0], lamLai7: [1, 2] },
  { tuLam: 1.2, moGoiY: Infinity, dungGoiY: false, chang: "1", henLamLai: "", lamLai1: [2], lamLai7: [1, -1] },
]) {
  test(`bỏ trường luyện tính hỏng, không thêm mặc định (tuLam = ${rac.tuLam})`, () => {
    assert.deepEqual(doc({ ...v8, luyenTinh: { a: { ...phieu, ...rac } } }).luyenTinh.a, phieu);
  });
}

const mai = { henLamLai: "2026-12-11", chang: 1 } as const;
const tuan = { henLamLai: "2026-12-17", chang: 2 } as const;
const dau = { lam: 1, dung: 0, lanCuoi: ngay, chuoi: 0, chuoiMax: 0 };
const dungDau = { ...dau, dung: 1, chuoi: 1, chuoiMax: 1, tuLam: 1 };
const dungTiep = { lam: 13, dung: 9, lanCuoi: ngay, chuoi: 3, chuoiMax: 5, tuLam: 1 };
const denHan = { ...phieu, henLamLai: ngay, chang: 1 } as const;
const quaHan = { ...phieu, henLamLai: "2026-12-07", chang: 2 } as const;
const luot: [string, LuyenTinhDang | undefined, boolean, boolean, LuyenTinhDang][] = [
  ["lần đầu tự làm đúng", undefined, true, false, dungDau],
  ["sai", undefined, false, false, { ...dau, ...mai }],
  ["sai dù xem gợi ý", undefined, false, true, { ...dau, moGoiY: 1, ...mai }],
  ["đúng nhờ gợi ý", undefined, true, true, { ...dau, dung: 1, dungGoiY: 1, moGoiY: 1, ...mai }],
  ["giữ chuỗi cũ v7", phieu, true, false, dungTiep],
  ["tự làm sớm giữ lịch", { ...phieu, ...tuan }, true, false, { ...dungTiep, ...tuan }],
  ["đúng hạn 1 ngày", denHan, true, false, { ...dungTiep, ...tuan, lamLai1: [1, 1] }],
  ["quá hạn 7 ngày", quaHan, true, false, { ...dungTiep, lamLai7: [1, 1] }],
  ["hỏng chặng 1", { ...denHan, lamLai1: [2, 1] }, false, false,
    { ...phieu, lam: 13, chuoi: 0, ...mai, lamLai1: [3, 1] }],
  ["xem gợi ý chặng 7", { ...quaHan, lamLai7: [1, 1], moGoiY: 3, dungGoiY: 2 }, true, true,
    { ...phieu, lam: 13, dung: 9, chuoi: 0, ...mai, lamLai7: [2, 1], moGoiY: 4, dungGoiY: 3 }],
];
for (const [ten, cu, dung, goiY, moi] of luot) {
  test(`nộp phiếu – ${ten}`, () => {
    const goc = structuredClone(cu);
    assert.deepEqual(ghiLuotTinh(cu, dung, goiY, ngay), moi);
    assert.deepEqual(cu, goc);
  });
}

test("lịch qua năm mới, chỉ lấy dạng đến hạn, cũ trước", () => {
  const sai = ghiLuotTinh(undefined, false, false, "2026-12-31");
  assert.equal(sai.henLamLai, "2027-01-01");
  const lai = ghiLuotTinh(sai, true, false, "2027-01-02");
  assert.equal(lai.henLamLai, "2027-01-09");
  const data = { ...v8, luyenTinh: { lai, denHan, phieu, quaHan, sai } };
  assert.deepEqual(canLamLai(data, "2027-01-01"), ["quaHan", "denHan", "sai"]);
  assert.deepEqual(canLamLai(data, "2026-12-06"), []);
});

const dung: ReviewEvent = { date: ngay, result: "correct", level: 4 };
const sai: ReviewEvent = { ...dung, result: "wrong", level: 1 };
const lap: ReviewEvent = { ...dung, lapLai: true };
const goiY: ReviewEvent = { ...dung, troGiup: true, level: 1 };
const tienDo = (...history: ReviewEvent[]) => ({ ...v7.progress[itemId], history });

for (const history of [[], [dung, sai], [dung, lap], [sai, dung]]) {
  test(`đánh dấu trợ giúp – ${JSON.stringify(history)}`, () => {
    const p = tienDo(...history);
    const goc = structuredClone(p);
    const moi = danhDauTroGiup(p, ngay);
    if (history.at(-1) !== dung) assert.equal(moi, p);
    else assert.deepEqual(moi, { ...goc, srsLevel: 1, nextReview: "2026-12-11", history: [sai, goiY] });
    assert.deepEqual(p, goc);
  });
}

const nhom = (lan: number, tuLamDung: number) => ({ lan, tuLamDung, duDuLieu: lan >= 5 });
for (const [cach, khoa] of [
  [0, null], [1, "1–2"], [2, "1–2"], [3, "3–6"], [6, "3–6"], [7, "≥7"], [40, "≥7"],
] as const) {
  test(`tự làm sau ${cach} ngày, kể cả lượt trước mốc v8`, () => {
    const truoc = { ...sai, date: addDays(ngay, -cach) };
    const data = { ...emptyAppData(), batDauTuLam: ngay, progress: { a: tienDo(truoc, dung) } };
    const { cauHoi } = tinhTuLam(data, ngay);
    for (const [k, n] of Object.entries(cauHoi)) {
      assert.deepEqual(n, khoa === k ? nhom(1, 1) : nhom(0, 0));
    }
  });
}

test("tự làm theo từng câu, bỏ lượt lặp, đếm trợ giúp cả lần đầu và phiếu sai", () => {
  const data: AppData = {
    ...v8, batDauTuLam: ngay,
    progress: {
      a: tienDo({ ...goiY, date: "2026-12-08" }, { ...dung, date: "2026-12-09" },
        dung, { ...lap, date: "2026-12-12", troGiup: true }, { ...sai, date: "2026-12-13" }),
      b: tienDo(goiY, { ...goiY, date: "2026-12-17" }, { ...goiY, date: "2026-12-18" }),
      c: tienDo(...[0, 1, 2, 3, 4].map(i => ({ ...dung, date: addDays(ngay, i) }))),
    },
    luyenTinh: { ...v8.luyenTinh, b: { ...phieu, moGoiY: 2, lamLai1: [2, 2], lamLai7: [3, 2] }, c: phieu },
  };
  assert.deepEqual(tinhTuLam(data, "2026-12-17"), {
    cauHoi: { "1–2": nhom(5, 5), "3–6": nhom(1, 0), "≥7": nhom(1, 0) },
    lamLai1: nhom(5, 4), lamLai7: nhom(4, 2), troGiup: 8,
  });
});

const viTri = { sach: "KIKAI_JP.pdf", trang: 47, maBuoi: "K03" };
for (const [tim, id, mong] of [
  [viTriTuCau, itemId, viTri], [viTriTuCau, "?", undefined],
  [viTriTuDang, dangId, viTri], [viTriTuDang, "GOC-02.dien_tro", undefined],
  [viTriTuDang, "KIKAI-11-2.doi_co_so", { sach: "KIKAI_JP.pdf", trang: 410, maBuoi: "K45" }],
  [viTriTuDang, "KIKAI-99-1.x", undefined],
] as const) {
  test(`tra vị trí ${id}`, () => assert.deepEqual(tim(id), mong));
}

test("sổ lỗi – thêm, sửa, đóng, mở lại, xoá, không sửa bản cũ", () => {
  assert.deepEqual(Object.values(NHAN_LOAI_LOI),
    ["Khái niệm", "Công thức", "Đơn vị", "Tính toán", "Đọc đề", "Quên", "Khác"]);
  assert.match(taoId(), /^loi-[a-z0-9]+-[a-z0-9]+$/);
  const trang = emptyAppData();
  const input = { loai: "quen" as const, ghiChu: "", ...viTri, itemId };
  const them = themSoLoi(trang, input, som);
  const id = them.soLoi[0]!.id;
  const sua = suaSoLoi(them, id, { ghiChu: "Nhớ đổi đơn vị", loai: "don-vi", sach: undefined }, muon);
  const dong = danhDauDaSua(sua, id, ngay, muon);
  const mo = danhDauDaSua(dong, id, null, muon);
  const xoa = xoaSoLoi(mo, id, muon);
  assert.deepEqual(trang.soLoi, []);
  assert.deepEqual(them.soLoi, [{ ...input, id, taoLuc: som, updatedAt: som, daSua: null }]);
  assert.deepEqual(sua.soLoi, [{ id, taoLuc: som, updatedAt: muon, loai: "don-vi",
    ghiChu: "Nhớ đổi đơn vị", itemId, maBuoi: "K03", daSua: null }]);
  assert.equal(dong.soLoi[0]?.daSua, ngay);
  assert.deepEqual(soLoiDangMo(dong), []);
  assert.deepEqual(soLoiDangMo(mo), sua.soLoi);
  assert.deepEqual(xoa.soLoi, [{ ...mo.soLoi[0], daXoa: true }]);
  assert.deepEqual(locSoLoi(xoa.soLoi, { caDaSua: true }), []);
  for (const d of [them, sua, dong, mo, xoa]) {
    assert.equal(d.updatedAt, d === them ? som : muon);
    assert.equal(d.updatedAt, d.soLoi[0]?.updatedAt);
    assert.deepEqual(doc(d), d);
  }
});

const a: MucSoLoi = { id: "a", taoLuc: som, updatedAt: muon, loai: "quen", ghiChu: "", daSua: null, dangId };
const b: MucSoLoi = { ...a, id: "b", taoLuc: muon, dangId: undefined, itemId, loai: "doc-de" };
const c: MucSoLoi = { ...a, id: "c", dangId: undefined, sach: "HOUKI_VI.pdf", daSua: ngay };
const list = [a, b, c, loi];
for (const [loc, ids] of [
  [{ mon: "kikai" }, ["a", "b"]], [{ loai: "quen" }, ["a"]],
  [{ mon: "houki" }, []], [{ mon: "houki", caDaSua: true }, ["c"]],
  [{ loai: "doc-de", mon: "kikai", caDaSua: true }, ["b"]],
] as const) {
  test(`lọc sổ lỗi ${JSON.stringify(loc)}`, () => {
    assert.deepEqual(locSoLoi(list, loc).map(m => m.id), ids);
  });
}
test("lỗi đang mở theo ngày tạo, đếm loại theo danh sách đã chọn", () => {
  assert.deepEqual(soLoiDangMo({ ...v8, soLoi: list }), [b, a]);
  assert.deepEqual(tongHopLoai(list), [{ loai: "quen", so: 2 }, { loai: "doc-de", so: 1 }]);
});

const bang = [
  [[], "chuaLam"], [[lap], "chuaLam"], [[dung, sai, lap], "canLamLai"],
  [[goiY], "canLamLai"], [[{ ...dung, date: "2026-12-09" }, lap], "dungChuaRo"],
  [[sai, dung, { ...sai, lapLai: true }], "tuLamDung"],
] as const;
const data = { ...emptyAppData(), batDauTuLam: ngay };
const cau = Object.keys(HOC.gan);
for (const [i, id] of cau.entries()) {
  data.progress[id] = tienDo(...bang[i % bang.length]![0]);
}
for (const [i, d] of TAT_CA_DANG.entries()) {
  data.luyenTinh[d.id] = [phieu, dungDau, { ...dungDau, ...mai }][i % 3]!;
}

for (const mon of HOC.sach.mon) {
  const ds = banDoChuong(data, mon.key);
  test(`đủ chương của môn ${mon.key} theo thứ tự sách`, () => {
    assert.deepEqual(ds.map(d => d.chuong), HOC.chuong.filter(ch => ch.mon === mon.key));
  });
  for (const d of ds) {
    test(`${d.chuong.id} – mỗi câu đúng một nhóm, đếm dạng chắc`, () => {
      const muc = mucCuaChuong(d.chuong.id);
      const tatCa = [...d.chuaLam, ...d.canLamLai, ...d.dungChuaRo, ...d.tuLamDung];
      assert.equal(tatCa.length, muc.reduce((n, m) => n + m.soCau, 0));
      assert.equal(new Set(tatCa).size, tatCa.length);
      for (const [i, id] of cau.entries()) {
        if (muc.some(m => m.id === HOC.gan[id]![0])) {
          assert.ok(d[bang[i % bang.length]![1]].includes(id), id);
        }
      }
      const dang = TAT_CA_DANG.filter(p => nhomCuaDang(p) === d.chuong.id);
      assert.equal(d.tongDang, dang.length || undefined);
      assert.equal(d.dangChac, dang.length ? dang.filter(p => data.luyenTinh[p.id] === dungDau).length : undefined);
    });
  }
}
