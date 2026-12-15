import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "GOC-02.dien_tro",
  muc: "GOC-02",
  ten: "Dòng nhánh và công suất điện trở",
  saiSo: 0.001,
  golden: [
    { thamSo: { e: 100, r1: 10, r2: 20, r3: 30, q: "i" }, dapAn: 2.727, nguon: "GOC-02 ví dụ" },
    { thamSo: { e: 100, r1: 10, r2: 20, r3: 30, q: "p" }, dapAn: 148.8, nguon: "GOC-02 ví dụ" },
  ],
  tao(rng) {
    return {
      e: rng.randrange(48, 121, 2),
      r1: rng.randint(8, 18),
      r2: rng.randint(20, 32),
      r3: rng.randint(36, 60),
      q: rng.choice(["i", "p"]),
    };
  },
  giai(p) {
    const { e, r1, r2, r3 } = p;
    const rp = (r2 * r3) / (r2 + r3);
    const total = r1 + rp;
    const v = (e * rp) / total;
    const i = v / r2;
    const steps = [
      buoc("Ghép song song", `R₂₃ = ${r2} × ${r3} / (${r2} + ${r3})`, rp, "Ω"),
      buoc("Ghép nối tiếp", `R = ${r1} + ${fmtG(rp, 5)}`, total, "Ω"),
      buoc("Chia áp (GOC-02)", `V₂₃ = ${e} × ${fmtG(rp, 5)} / ${fmtG(total, 5)}`, v, "V"),
      buoc("Tính dòng nhánh", `I₂ = ${fmtG(v, 5)} / ${r2}`, i, "A"),
    ];
    if (p.q === "i") return ketQua(i, "A", ...steps);
    const power = i * i * r2;
    return ketQua(power, "W", ...steps, buoc("Tính công suất", `P₂ = ${fmtG(i, 5)}² × ${r2}`, power, "W"));
  },
  de(p) {
    const { e, r1, r2, r3 } = p;
    const [ja, vi] = p.q === "i" ? ["電流 I₂", "dòng I₂"] : ["消費電力 P₂", "công suất P₂"];
    return {
      ja: `直流電源 ${e} V に抵抗 R₁ = ${r1} Ω と，抵抗 R₂ = ${r2} Ω，R₃ = ${r3} Ω の並列回路を直列に接続した。R₂ の${ja}`,
      vi: `Nguồn ${e} V cấp cho ${r1} Ω nối tiếp với nhánh ${r2} Ω song song ${r3} Ω. Tính ${vi} trên điện trở ${r2} Ω.`,
    };
  },
  loiSai: [["Dùng điện áp nguồn trên R₂", (p) => (p.q === "i" ? p.e / p.r2 : p.e ** 2 / p.r2)]],
};
