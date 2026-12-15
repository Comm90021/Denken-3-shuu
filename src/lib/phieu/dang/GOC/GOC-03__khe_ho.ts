import type { Dang } from "../../kieu";
import { buoc, ketQua, soDep } from "../../khung";

const MU0 = 4 * Math.PI * 1e-7;

export const DANG: Dang = {
  id: "GOC-03.khe_ho",
  muc: "GOC-03",
  ten: "Từ thông của mạch từ có khe hở",
  saiSo: 0.001,
  golden: [
    { thamSo: { l: 0.5, area: 4, mur: 2000, n: 200, i: 1, gap: 1 }, dapAn: 0.08042, nguon: "GOC-03 ví dụ" },
  ],
  tao(rng) {
    return {
      l: rng.randint(3, 7) / 10,
      area: rng.randint(3, 12),
      mur: rng.randrange(1200, 2600, 100),
      n: rng.randrange(150, 350, 10),
      i: soDep(rng.uniform(0.6, 1.6), 2),
      gap: soDep(rng.uniform(0.6, 1.5), 2),
    };
  },
  giai(p) {
    const { l, area, mur, n, i, gap } = p;
    const rf = l / (MU0 * mur * area * 1e-4);
    const rg = (gap * 1e-3) / (MU0 * area * 1e-4);
    const phi = ((n * i) / (rf + rg)) * 1000;
    return ketQua(
      phi,
      "mWb",
      buoc("Đổi tiết diện", `S = ${area} × 10⁻⁴`, area * 1e-4, "m²"),
      buoc("Từ trở lõi", `Rfe = ${l} / (4π × 10⁻⁷ × ${mur} × ${area} × 10⁻⁴)`, rf, "H⁻¹"),
      buoc("Từ trở khe", `Rg = (${gap} × 10⁻³) / (4π × 10⁻⁷ × ${area} × 10⁻⁴)`, rg, "H⁻¹"),
      buoc("Định luật mạch từ (GOC-03)", `Φ = ${n} × ${i} × 1000 / (${fmt5(rf)} + ${fmt5(rg)})`, phi, "mWb"),
    );
  },
  de(p) {
    const { l, area, mur, n, i, gap } = p;
    return {
      ja: `鉄心部の平均磁路長が ${l} m，断面積が ${area} cm²，比透磁率が ${mur}，空隙長が ${gap} mm の磁気回路がある。${n} 回の巻線に ${i} A の直流を流す。漏れ磁束と空隙での磁束の広がりを無視したときの磁束`,
      vi: `Lõi dài ${l} m, tiết diện ${area} cm², μr = ${mur}, khe ${gap} mm. Cuộn ${n} vòng mang ${i} A. Bỏ qua tản từ và loe từ, tính từ thông.`,
    };
  },
  loiSai: [["Bỏ qua khe hở", (p) => (p.n * p.i * MU0 * p.mur * p.area * 0.1) / p.l]],
};

import { fmtG } from "../../khung";
function fmt5(x: number): string {
  return fmtG(x, 5);
}
