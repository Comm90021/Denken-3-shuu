/**
 * Kiểm toàn bộ dạng phiếu đổi số (npm run test:phieu).
 * Port của tests/*.py trong noi-dung/phieu-python: hợp đồng, GOLDEN khớp sách,
 * 300 hạt giống mỗi dạng (đáp án hữu hạn, nằm trong KHOANG, đề không rỗng, 5 phương án).
 */
import { TAT_CA_DANG } from "../src/lib/phieu";
import { cachNhau, chon5, chuSoPhieu, dinhDang, phanTramLon, Rng } from "../src/lib/phieu/khung";
import type { Dang } from "../src/lib/phieu/kieu";

type Khoang = Record<string, Record<string, [number, number]>>;

// Khoảng kiểm độc lập theo đơn vị (chép từ tests/test_phieu.py).
// (KIKAI-1-1 dòng sơ cấp: Python chỉ thấy ≤ 400 A trên 300 hạt của nó, tối đa lý thuyết 22000/6600 V, Z = 3 Ω là 660 A.)
const KHOANG: Khoang = {
  "GOC-02.dien_tro": { A: [0.4, 5], W: [4, 300] },
  "GOC-03.khe_ho": { mWb: [0.01, 1.2] },
  "GOC-04.cam_ung": { V: [50, 3000], mWb: [2, 30] },
  "GOC-05.luc_tu": { N: [0.2, 55], "N/m": [0.1, 9] },
  "GOC-06.rl_rc": { A: [1, 25], "°": [15, 82], V: [12, 231] },
  "GOC-07.cong_suat_ac": { "": [0.69, 0.83], W: [300, 6700], var: [260, 6000], "V·A": [490, 8100], kvar: [5, 300] },
  "GOC-08.ba_pha": { "": [2.99, 3.01], A: [2, 90], W: [460, 65000] },
  "GOC-09.cong_suat_co": { kW: [0.5, 260] },
  "GOC-10.bien_doi": { V: [18, 300] },
  "KIKAI-1-1.quy_doi": { "": [2.9, 73], V: [100, 7000], A: [0.004, 700], "Ω": [26, 104000] },
  "KIKAI-1-2.ngan_mach": { "%": [1.7, 8.1] },
  "KIKAI-1-3.hieu_suat": { "": [0.35, 0.7], "%": [75, 100] },
  "KIKAI-1-4.chia_tai": { "kV·A": [10, 610] },
  "KIKAI-1-4.vv": { "kV·A": [4, 870], "%": [86, 87] },
  "KIKAI-2-1.truot": { "min⁻¹": [700, 3601], "%": [1.9, 6.1], Hz: [0.99, 3.61] },
  "KIKAI-2-2.dong_cong_suat": { kW: [0.1, 161], "N·m": [25, 2200], "%": [83, 95] },
  "KIKAI-2-3.dien_tro_phu": { "Ω": [0.02, 3.5] },
  "KIKAI-2-5.khoi_dong": { A: [13, 390], "N·m": [13, 390] },
};

const SO_HAT = 300;
const loi: string[] = [];
const bao = (id: string, msg: string) => {
  if (loi.length < 400) loi.push(`${id}: ${msg}`);
  else if (loi.length === 400) loi.push("… (còn nhiều lỗi nữa, đã cắt)");
};

/** Như math.isclose(a, b, rel_tol, abs_tol=1e-12). */
function gan(a: number, b: number, rel: number): boolean {
  return Math.abs(a - b) <= Math.max(rel * Math.max(Math.abs(a), Math.abs(b)), 1e-12);
}

function kiemHopDong(d: Dang, daCo: Set<string>) {
  const ok = (c: boolean, m: string) => {
    if (!c) bao(d.id, `hợp đồng: ${m}`);
  };
  const m = /^(.+?)\.([a-z0-9]+(?:[-_][a-z0-9]+)*)$/.exec(d.id);
  ok(!!m, "id phải có dạng <muc>.<slug>");
  ok(!!m && m[1] === d.muc, "id không khớp muc");
  ok(/^[A-Z]+-\d+(?:-(?:\d+|LT|TH))?$/.test(d.muc), "mã mục sai định dạng");
  ok(!daCo.has(d.id), "id trùng");
  daCo.add(d.id);
  ok(typeof d.ten === "string" && d.ten.trim() !== "", "ten rỗng");
  ok(Number.isFinite(d.saiSo) && d.saiSo >= 0 && d.saiSo < 1, "saiSo phải thuộc [0, 1)");
  ok(Array.isArray(d.golden) && d.golden.length > 0, "golden rỗng");
  for (const g of d.golden ?? []) {
    ok(typeof g.thamSo === "object" && g.thamSo !== null, "golden thiếu thamSo");
    const hopLe = (typeof g.dapAn === "string" && g.dapAn.trim() !== "") || (typeof g.dapAn === "number" && Number.isFinite(g.dapAn));
    ok(hopLe, "golden thiếu dapAn");
    ok(typeof g.nguon === "string" && g.nguon.trim() !== "", "golden thiếu nguon");
  }
  for (const [mt, fn] of d.loiSai ?? []) ok(typeof mt === "string" && mt.trim() !== "" && typeof fn === "function", "loiSai sai cấu trúc");
}

function kiemGolden(d: Dang): number {
  for (const g of d.golden) {
    const nhan = `golden [${g.nguon}] ${JSON.stringify(g.thamSo)}`;
    try {
      const de = d.de(g.thamSo);
      if (!de.ja.trim() || !de.vi.trim()) bao(d.id, `${nhan}: đề rỗng`);
      const kq = d.giai(g.thamSo).dapAn;
      if (typeof g.dapAn === "string") {
        if (kq !== g.dapAn) bao(d.id, `${nhan}: ${kq} khác ${g.dapAn}`);
      } else if (typeof kq !== "number" || !gan(kq, g.dapAn, d.saiSo)) {
        bao(d.id, `${nhan}: ${kq} khác ${g.dapAn} (saiSo=${d.saiSo})`);
      }
    } catch (e) {
      bao(d.id, `${nhan}: ném lỗi ${(e as Error).message}`);
    }
  }
  return d.golden.length;
}

function kiemNgauNhien(d: Dang, seeds: number[]): number {
  let dem = 0;
  for (const seed of seeds) {
    dem++;
    const nhan = `hạt ${seed}`;
    try {
      const rng = new Rng(seed);
      const p = d.tao(rng);
      const kq = d.giai(p);
      const { dapAn, donVi } = kq;
      if (!kq.buoc.length || kq.buoc.some((s) => !s.trim())) bao(d.id, `${nhan}: buoc rỗng`);
      const de = d.de(p);
      for (const [ng, v] of [["ja", de.ja], ["vi", de.vi]] as const) {
        if (!v.trim()) bao(d.id, `${nhan}: de.${ng} rỗng`);
        if (v.includes("{")) bao(d.id, `${nhan}: de.${ng} còn dấu {`);
        if (/undefined|NaN|\[object/.test(v)) bao(d.id, `${nhan}: de.${ng} có undefined/NaN: ${v}`);
      }
      if (kq.buoc.some((s) => /undefined|NaN|\[object/.test(s))) bao(d.id, `${nhan}: buoc có undefined/NaN`);
      if (typeof dapAn !== "number") continue;
      if (!Number.isFinite(dapAn)) {
        bao(d.id, `${nhan}: đáp án không hữu hạn`);
        continue;
      }
      const [lo, hi] = KHOANG[d.id]?.[donVi] ?? [1e-15, 1e12];
      if (dapAn < lo || dapAn > hi) bao(d.id, `${nhan}: đáp án ${dapAn} ${donVi} ngoài [${lo}, ${hi}]`);
      for (const [mt, fn] of d.loiSai ?? []) {
        const sai = fn(p);
        if (!Number.isFinite(sai)) bao(d.id, `${nhan}: loiSai "${mt}" không hữu hạn`);
        else if (!(cachNhau(dapAn, sai) > 0.02)) bao(d.id, `${nhan}: loiSai "${mt}" quá gần đáp án (${sai} ~ ${dapAn})`);
      }
      const { options, dung } = chon5(d, p, dapAn, new Rng(seed ^ 0x5bd1e995), donVi);
      if (options.length !== 5) bao(d.id, `${nhan}: không đủ 5 phương án`);
      if (options[dung - 1] !== dapAn) bao(d.id, `${nhan}: vị trí đúng sai`);
      if (new Set(options.map((x) => dinhDang(x, donVi))).size !== 5) bao(d.id, `${nhan}: phương án trùng khi hiện`);
      const so = chuSoPhieu(options, donVi);
      const hien = options.map((x) => dinhDang(x, donVi, so));
      if (new Set(hien).size !== 5) bao(d.id, `${nhan}: phương án trùng sau chuSoPhieu`);
      for (let a = 0; a < 5; a++) {
        for (let b = a + 1; b < 5; b++) {
          const x = options[a]!;
          const y = options[b]!;
          if (phanTramLon(dapAn, donVi) ? Math.abs(x - y) < 0.3 : !(cachNhau(x, y) > 0.03)) {
            bao(d.id, `${nhan}: phương án ${x} và ${y} quá gần`);
          }
        }
      }
    } catch (e) {
      bao(d.id, `${nhan}: ném lỗi ${(e as Error).message}`);
    }
  }
  return dem;
}

function main() {
  const gen = new Rng(831606);
  const seeds = Array.from({ length: SO_HAT }, () => gen.randint(0, 2 ** 32 - 1));
  const daCo = new Set<string>();
  let nGolden = 0;
  let nBai = 0;
  for (const d of TAT_CA_DANG) {
    kiemHopDong(d, daCo);
    nGolden += kiemGolden(d);
    nBai += kiemNgauNhien(d, seeds);
  }
  const hong = loi.length > 0;
  for (const l of loi) console.error("  LỖI " + l);
  console.log(`${TAT_CA_DANG.length} dạng, ${nGolden} golden, ${nBai} bài ngẫu nhiên: ${hong ? "HỎNG" : "OK"}`);
  process.exit(hong ? 1 : 0);
}

main();
