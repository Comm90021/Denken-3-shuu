import type { Dang } from "../../kieu";
import { buoc, degrees, fmtG, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "GOC-06.rl_rc",
  muc: "GOC-06",
  ten: "Mạch RL hoặc RC nối tiếp",
  saiSo: 0.001,
  golden: [
    { thamSo: { v: 100, r: 6, x: 8, kind: "L", q: "i" }, dapAn: 10, nguon: "GOC-06 ví dụ" },
    { thamSo: { v: 100, r: 6, x: 8, kind: "L", q: "theta" }, dapAn: 53.13, nguon: "GOC-06 ví dụ" },
    { thamSo: { v: 100, r: 6, x: 8, kind: "L", q: "vr" }, dapAn: 60, nguon: "GOC-06 ví dụ" },
    { thamSo: { v: 100, r: 6, x: 8, kind: "L", q: "vx" }, dapAn: 80, nguon: "GOC-06 ví dụ" },
  ],
  tao(rng) {
    return {
      v: rng.choice([80, 100, 120, 150, 200, 230]),
      r: rng.randint(6, 24),
      x: rng.randint(7, 35),
      kind: rng.choice(["L", "C"]),
      q: rng.choice(["i", "theta", "vr", "vx"]),
    };
  },
  giai(p) {
    const { v, r, x, kind, q } = p;
    const z = Math.hypot(r, x);
    const i = v / z;
    const step = buoc("Độ lớn trở kháng (GOC-06)", `|Z| = √(${r}² + ${x}²)`, z, "Ω");
    if (q === "theta") {
      const direction = kind === "L" ? "trễ" : "sớm";
      const angle = degrees(Math.atan2(x, r));
      return ketQua(angle, "°", step, buoc(`Dòng ${direction} pha so với áp`, `|θ| = arctan(${x}/${r})`, angle, "°"));
    }
    const current = buoc("Dòng hiệu dụng", `I = ${v}/${fmtG(z, 5)}`, i, "A");
    if (q === "i") return ketQua(i, "A", step, current);
    const [component, impedance] = q === "vr" ? ["R", r] : [kind, x];
    const voltage = i * impedance;
    return ketQua(
      voltage,
      "V",
      step,
      current,
      buoc("Điện áp thành phần", `V(${component}) = ${fmtG(i, 5)} × ${impedance}`, voltage, "V"),
    );
  },
  de(p) {
    const { v, r, x, kind, q } = p;
    const [jaPart, viPart] = kind === "L" ? ["理想コイル", "cuộn cảm"] : ["理想コンデンサ", "tụ điện"];
    const targets: Record<string, [string, string]> = {
      i: ["電流の実効値", "dòng hiệu dụng"],
      theta: ["電圧と電流の位相差の大きさ", "độ lớn góc lệch pha"],
      vr: ["抵抗の端子電圧の実効値", "áp hiệu dụng trên điện trở"],
      vx: [jaPart + "の端子電圧の実効値", `áp hiệu dụng trên ${viPart}`],
    };
    const [ja, vi] = targets[q]!;
    return {
      ja: `抵抗 ${r} Ω とリアクタンスの大きさが ${x} Ω の${jaPart}を直列に接続し，実効値 ${v} V の正弦波電圧を加えた。このときの${ja}`,
      vi: `Mạch nối tiếp ${r} Ω với ${viPart} có độ lớn điện kháng ${x} Ω, nguồn ${v} V hiệu dụng. Tính ${vi}.`,
    };
  },
};
