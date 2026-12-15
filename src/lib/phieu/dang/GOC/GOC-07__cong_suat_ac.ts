import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "GOC-07.cong_suat_ac",
  muc: "GOC-07",
  ten: "Công suất xoay chiều và bù hệ số công suất",
  saiSo: 0.001,
  golden: [
    { thamSo: { v: 100, i: 10, pf: 0.6, q: "S" }, dapAn: 1000, nguon: "GOC-07 ví dụ" },
    { thamSo: { v: 100, i: 10, pf: 0.6, q: "P" }, dapAn: 600, nguon: "GOC-07 ví dụ" },
    { thamSo: { v: 100, i: 10, pf: 0.6, q: "Q" }, dapAn: 800, nguon: "GOC-07 ví dụ" },
    { thamSo: { p: 300, pf: 0.6, pf2: 0.8, q: "C" }, dapAn: 175, nguon: "GOC-07 ví dụ" },
    { thamSo: { v: 100, i: 10, P: 600, q: "pf" }, dapAn: 0.6, nguon: "GOC-07 ví dụ" },
  ],
  tao(rng) {
    const pf = rng.randint(70, 82) / 100;
    const q = rng.choice(["S", "P", "Q", "C", "pf"]);
    if (q === "C") return { p: rng.randrange(30, 401, 5), pf, pf2: rng.randint(89, 95) / 100, q };
    const v = rng.choice([100, 120, 200, 220, 230]);
    const i = rng.randint(5, 35);
    return { v, i, P: v * i * pf, pf, q };
  },
  giai(p) {
    const q = p.q;
    if (q === "C") {
      const { p: power, pf: a, pf2: b } = p;
      const q1 = (power * Math.sqrt(1 - a * a)) / a;
      const q2 = (power * Math.sqrt(1 - b * b)) / b;
      const cap = q1 - q2;
      return ketQua(
        cap,
        "kvar",
        buoc("Công suất phản kháng trước bù", `Q₁ = ${power} × √(1 − ${a}²)/${a}`, q1, "kvar"),
        buoc("Công suất phản kháng sau bù", `Q₂ = ${power} × √(1 − ${b}²)/${b}`, q2, "kvar"),
        buoc("Dung lượng tụ bù (GOC-07)", `Qc = ${fmtG(q1, 5)} − ${fmtG(q2, 5)}`, cap, "kvar"),
      );
    }
    const { v, i } = p;
    const s = v * i;
    const step = buoc("Công suất biểu kiến (GOC-07)", `S = ${v} × ${i}`, s, "V·A");
    if (q === "S") return ketQua(s, "V·A", step);
    if (q === "pf") {
      const power = p.P;
      const pf = power / s;
      return ketQua(pf, "", step, buoc("Hệ số công suất", `cosθ = ${fmtG(power, 5)}/${s}`, pf));
    }
    const pf = p.pf;
    if (q === "P") {
      const power = s * pf;
      return ketQua(power, "W", step, buoc("Công suất tác dụng", `P = ${s} × ${pf}`, power, "W"));
    }
    const reactive = s * Math.sqrt(1 - pf * pf);
    return ketQua(reactive, "var", step, buoc("Công suất phản kháng", `Q = ${s} × √(1 − ${pf}²)`, reactive, "var"));
  },
  de(p) {
    const q = p.q;
    if (q === "C") {
      const { p: w, pf: a, pf2: b } = p;
      return {
        ja: `有効電力 ${w} kW，遅れ力率 ${a} の負荷にコンデンサを並列に接続し，遅れ力率を ${b} に改善する。必要なコンデンサ容量`,
        vi: `Tải ${w} kW có cosθ ${a} trễ. Tính dung lượng tụ mắc song song để nâng hệ số công suất lên ${b} trễ.`,
      };
    }
    const { v, i } = p;
    if (q === "pf") {
      const power = p.P;
      return {
        ja: `単相負荷の電圧と電流の実効値は ${v} V，${i} A であり，有効電力は ${fmtG(power)} W である。この負荷の力率`,
        vi: `Tải một pha ${v} V, ${i} A hiệu dụng, tiêu thụ ${fmtG(power)} W. Tính hệ số công suất.`,
      };
    }
    const [ja, vi] = (
      {
        S: ["皮相電力", "công suất biểu kiến"],
        P: ["有効電力", "công suất tác dụng"],
        Q: ["無効電力", "công suất phản kháng"],
      } as Record<string, [string, string]>
    )[q]!;
    const pf = p.pf;
    return {
      ja: `単相負荷の電圧と電流の実効値は ${v} V，${i} A であり，力率は ${pf}（遅れ）である。この負荷の${ja}`,
      vi: `Tải một pha ${v} V, ${i} A hiệu dụng, cosθ = ${pf} trễ. Tính ${vi}.`,
    };
  },
};
