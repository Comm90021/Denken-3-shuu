/**
 * Nạp bộ "học theo sách" từ thư mục cũ `D:\denken 3` vào app.
 *
 *   node scripts/nap-hoc-sach.mjs ["D:\\denken 3"]
 *
 * Ghi ra:
 *   src/data/hoc/hoc.json        180 buổi học, mục sách, gắn 過去問 -> mục/dạng/buổi
 *   noi-dung/ghi-chu/**          bài giảng gốc (.md) + script vẽ hình
 *   noi-dung/phieu-python/**     bộ sinh phiếu đổi số bản Python (để đối chiếu khi port)
 *   noi-dung/de-goc-txt/**       chữ đề chính thức (OCR), để dành cho tính năng tìm kiếm
 *
 * Chạy MỘT LẦN trước khi xoá `D:\denken 3`. Sau đó hoc.json là nguồn chính,
 * sửa thẳng trong đó (hoặc sửa script này nếu còn thư mục cũ).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CU = process.argv[2] ?? "D:\\denken 3";
const KH = path.join(CU, "00_KE_HOACH");

const MON = [
  ["RIRON", "riron"],
  ["DENRYOKU", "denryoku"],
  ["KIKAI", "kikai"],
  ["HOUKI", "houki"],
];
const KEY = Object.fromEntries(MON);

const doc = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const ghi = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
};
function chepThuMuc(tu, den, loc = () => true) {
  let n = 0;
  for (const ten of fs.readdirSync(tu, { withFileTypes: true })) {
    const a = path.join(tu, ten.name);
    const b = path.join(den, ten.name);
    if (ten.isDirectory()) {
      if (ten.name === "__pycache__") continue;
      n += chepThuMuc(a, b, loc);
    } else if (loc(ten.name)) {
      fs.mkdirSync(den, { recursive: true });
      fs.copyFileSync(a, b);
      n += 1;
    }
  }
  return n;
}

/* ---------- bài giảng có sẵn ---------- */
const GHI_CHU_DIR = path.join(CU, "ghi_chu_md");
const coGhiChu = new Set();
for (const nhom of ["GOC", "KIKAI"]) {
  for (const f of fs.readdirSync(path.join(GHI_CHU_DIR, nhom))) {
    if (f.endsWith(".md")) coGhiChu.add(f.slice(0, -3));
  }
}
// Bài GOC dạy nền cho các mục sách này (Opus chốt 10/12, lap_du_lieu.py).
const GOC_SACH = {
  "GOC-01": ["RIRON-1-15"],
  "GOC-02": ["RIRON-1-6", "RIRON-2-2", "RIRON-2-3"],
  "GOC-03": ["RIRON-1-7", "RIRON-1-8", "RIRON-1-10"],
  "GOC-04": ["RIRON-1-11", "RIRON-1-12"],
  "GOC-05": ["RIRON-1-9"],
  "GOC-06": ["RIRON-2-7", "RIRON-2-8", "RIRON-2-9"],
  "GOC-07": ["RIRON-2-10"],
  "GOC-08": ["RIRON-2-13", "RIRON-2-14"],
  "GOC-09": ["KIKAI-2-6", "KIKAI-8-1"],
  "GOC-10": ["RIRON-3-3", "RIRON-3-6", "KIKAI-5-1"],
};
const gocCua = {};
for (const [g, ds] of Object.entries(GOC_SACH)) for (const m of ds) gocCua[m] ??= g;
const ghiChuCuaMuc = (id) =>
  coGhiChu.has(id) ? id : gocCua[id] && coGhiChu.has(gocCua[id]) ? gocCua[id] : null;

/* ---------- sách ---------- */
const cfg = doc(path.join(KH, "hoc_denken.json"));
const sach = {
  thuMuc: cfg.thu_muc_sach,
  mon: cfg.mon.map((m) => ({
    key: KEY[m.ma],
    ma: m.ma,
    ja: m.ja,
    vi: m.vi,
    jp: m.jp,
    vn: m.vn,
    phutThi: m.phut_thi,
  })),
};

/* ---------- 過去問: mục, dạng, buổi ---------- */
const gan = {};
const dang = {};
const thongKeMuc = {}; // id mục -> { soCau, soCau9, soCauB, dang: Map }
for (const [MA] of MON) {
  const d = doc(path.join(KH, "de_that", `de_${MA}.json`));
  for (const c of d.cau) {
    if (!c.muc) continue;
    gan[c.id] = [c.muc, c.ma_dang ?? "", c.buoi ?? "", c.loai ?? ""];
    if (c.ma_dang) dang[c.ma_dang] = c.dang;
    const tk = (thongKeMuc[c.muc] ??= { soCau: 0, soCau9: 0, soCauB: 0, dang: new Map() });
    tk.soCau += 1;
    if (c.ky_so >= 17) tk.soCau9 += 1; // 9 kỳ gần nhất: R4上 (17) .. R08上 (25)
    if (c.ab === "B") tk.soCauB += 1;
    if (c.ma_dang) tk.dang.set(c.ma_dang, (tk.dang.get(c.ma_dang) ?? 0) + 1);
  }
}

/* ---------- chương, mục ---------- */
const tenVi = doc(path.join(KH, "buoi", "ten_vi.json"));
const chuong = [];
const muc = [];
const chuongVi = {}; // lấy tên Việt của chương từ file buổi
const tatCaBuoi = {};
const mucViTuBuoi = {}; // ten_vi.json thiếu 機械: lấy tên Việt từ file buổi
for (const [MA] of MON) {
  tatCaBuoi[MA] = doc(path.join(KH, "buoi", `buoi_${MA}.json`)).buoi;
  for (const b of tatCaBuoi[MA]) {
    chuongVi[b.chuong] ??= b.chuong_vi;
    for (const m of b.muc) if (m.vi) mucViTuBuoi[m.id] ??= m.vi;
  }
}
for (const [MA, key] of MON) {
  const ml = doc(path.join(CU, "nguon", MA, "muc_luc.json"));
  for (const ch of ml.chuong) {
    chuong.push({
      id: ch.id,
      mon: key,
      so: ch.so,
      ja: ch.ja,
      vi: chuongVi[ch.id] ?? "",
      tu: ch.tu,
      den: ch.den,
    });
    for (const m of ch.muc ?? []) {
      const tk = thongKeMuc[m.id];
      muc.push({
        id: m.id,
        mon: key,
        chuong: ch.id,
        so: m.so,
        ja: m.ja,
        vi: tenVi[m.id] ?? mucViTuBuoi[m.id] ?? "",
        tu: m.tu,
        den: m.den,
        soCau: tk?.soCau ?? 0,
        soCau9: tk?.soCau9 ?? 0,
        soCauB: tk?.soCauB ?? 0,
        dang: tk
          ? [...tk.dang]
              .sort((a, b) => b[1] - a[1])
              .map(([ma, so]) => ({ ma, ten: dang[ma] ?? "", so }))
          : [],
        ghiChu: ghiChuCuaMuc(m.id),
      });
    }
  }
}

/* ---------- buổi học ---------- */
const buoi = [];
for (const [MA, key] of MON) {
  for (const b of tatCaBuoi[MA]) {
    const ghiChu = [];
    for (const m of b.muc) {
      const g = ghiChuCuaMuc(m.id);
      if (g && !ghiChu.includes(g)) ghiChu.push(g);
    }
    if (b.loai === "on_chuong" && b.chuong === "KIKAI-4" && coGhiChu.has("KIKAI-4-TH")) {
      ghiChu.push("KIKAI-4-TH");
    }
    buoi.push({
      ma: b.ma,
      mon: key,
      chuong: b.chuong,
      loai: b.loai,
      muc: b.muc.map((m) => ({ id: m.id, ja: m.ja, vi: m.vi })),
      phan: b.phan ?? "",
      trangJp: b.trang_jp,
      trangVi: b.trang_vi ?? null,
      trangViUoc: Boolean(b.trang_vi_uoc),
      canTruoc: (b.can_truoc ?? []).map((s) => {
        const i = s.indexOf(" ");
        return i > 0 ? { ma: s.slice(0, i), ten: s.slice(i + 1) } : { ma: s, ten: "" };
      }),
      cauHoi: b.cau_hoi ?? [],
      vidu: b.vidu ?? [],
      luyenTap: b.luyen_tap ?? [],
      chua: b.chua ?? "",
      deNghi: b.de_nghi ?? [],
      soDe: b.so_de ?? 0,
      hayRa: b.hay_ra ?? 0,
      ghiChu,
    });
  }
}

/* ---------- thi tháng, mốc, ghi nhận về sách ---------- */
const thiThangMau = [
  {
    id: "2026-12-08",
    mon: "kikai",
    phamVi: "機械 ch1–4",
    tu: "2026-12-08",
    den: "2026-12-08",
    nguong: 60,
    diem: 20,
    ghiChu: "Thi khi chưa học (khoanh bừa cũng ~20).",
  },
  {
    id: "2026-12",
    mon: "kikai",
    phamVi: "機械 (dự kiến cả quyển)",
    tu: "2026-12-25",
    den: "2026-12-31",
    nguong: 60,
    diem: null,
    ghiChu:
      "Ngày cụ thể chưa chốt. Học cho hiểu các buổi 4 loại máy (~52 % đề) và パワエレ, 情報 (~21 % đề, 44 % câu B). Tuần cuối: luyện 過去問 theo dạng (đích ≥ 70 %), thi thử 1 kỳ 機械 90 phút.",
  },
  {
    id: "2027-01",
    mon: "denryoku",
    phamVi: "電力 (phạm vi lớp sẽ báo)",
    tu: "2027-01-25",
    den: "2027-01-31",
    nguong: 60,
    diem: null,
    ghiChu:
      "Dự kiến cuối tháng 1, sửa khi lớp báo. Học theo các buổi D.. của phạm vi; tuần cuối luyện 過去問 theo dạng và thi thử 1 kỳ.",
  },
];

const tienDo = fs.readFileSync(path.join(KH, "TIEN_DO.md"), "utf8");
const doanSach = tienDo.split("## 3. Ghi nhận về sách và dữ liệu")[1]?.split("\n## ")[0] ?? "";
const doanGoiY = tienDo.split("## 4. Gợi ý cho kỳ thi 機械 25–31/12 (không ép)")[1]?.split("\n## ")[0] ?? "";

const hoc = {
  phienBan: 1,
  taoLuc: new Date().toISOString().slice(0, 10),
  nguon:
    "Bộ học theo sách do Claude Opus soạn ngày 10/12/2026 trong D:\\denken 3 (HOC_DENKEN.xlsx), chuyển vào app ngày 15/12/2026.",
  sach,
  huongDan: cfg.huong_dan,
  moc3shu: "2027-08-29",
  thiThangMau,
  ghiNhanSach: doanSach.trim(),
  goiYThi: { kikai: doanGoiY.trim() },
  chuong,
  muc,
  buoi,
  gan,
  dang,
};
ghi(path.join(ROOT, "src", "data", "hoc", "hoc.json"), JSON.stringify(hoc) + "\n");

/* ---------- nguồn gốc giữ lại trong repo ---------- */
const nGhiChu = chepThuMuc(GHI_CHU_DIR, path.join(ROOT, "noi-dung", "ghi-chu"), (f) =>
  /\.(md|py)$/.test(f),
);
const nPhieu = chepThuMuc(path.join(CU, "tools", "phieu"), path.join(ROOT, "noi-dung", "phieu-python"), (f) =>
  /\.(py|md|json)$/.test(f),
);
const nDe = chepThuMuc(
  path.join(KH, "de_that", "de_goc_txt"),
  path.join(ROOT, "noi-dung", "de-goc-txt"),
  (f) => f.endsWith(".txt"),
);

console.log(
  `hoc.json: ${chuong.length} chương, ${muc.length} mục, ${buoi.length} buổi, ` +
    `${Object.keys(gan).length} câu gắn mục, ${Object.keys(dang).length} dạng; ` +
    `bài giảng ${coGhiChu.size}; chép ${nGhiChu} file ghi chú, ${nPhieu} file phiếu, ${nDe} đề.`,
);
