import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, roundTo } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-1-2.ngan_mach",
  muc: "KIKAI-1-2",
  ten: "Phần trăm trở kháng và độ biến thiên điện áp",
  // 例題7(b) làm tròn 4.15% thành phương án 4.2%.
  saiSo: 0.013,
  golden: [
    { thamSo: { s: 1000, v: 20, vsc: 1.2, w: 7.2, pf: 0.8, q: "z" }, dapAn: 6, nguon: "KIKAI_JP p.45 例題7 (a)(4)" },
    { thamSo: { s: 1000, v: 20, vsc: 1.2, w: 7.2, pf: 0.8, q: "eps" }, dapAn: 4.2, nguon: "KIKAI_JP p.45 例題7 (b)(3)" },
  ],
  tao(rng) {
    const v = rng.choice([2, 3, 5, 10, 20]);
    const s = rng.randrange(25, 501, 5);
    return {
      s,
      v,
      vsc: roundTo((v * rng.randint(4, 8)) / 100, 2),
      w: roundTo((s * rng.randint(8, 18)) / 1000, 2),
      pf: rng.randint(70, 95) / 100,
      q: rng.choice(["z", "eps"]),
    };
  },
  giai(p) {
    const { s, v, vsc, w, pf } = p;
    const z = (100 * vsc) / v;
    const step = buoc("Đóng dòng định mức trong phép thử ngắn mạch", `%Z = 100 × ${vsc}/${v}`, z, "%");
    if (p.q === "z") return ketQua(z, "%", step);
    const r = (100 * w) / s;
    const x = Math.sqrt(z * z - r * r);
    const eps = r * pf + x * Math.sqrt(1 - pf * pf);
    return ketQua(
      eps,
      "%",
      step,
      buoc("Thành phần điện trở", `p = 100 × ${w}/${s}`, r, "%"),
      buoc("Thành phần điện kháng", `q = √(${fmtG(z, 5)}² − ${fmtG(r, 5)}²)`, x, "%"),
      buoc("Góc tải trễ (GOC-06)", `ε ≈ ${fmtG(r, 5)} × ${pf} + ${fmtG(x, 5)} × √(1 − ${pf}²)`, eps, "%"),
    );
  },
  de(p) {
    const { s, v, vsc, w, pf } = p;
    const ja = `定格容量 ${s} kV·A，定格一次電圧 ${v} kV の単相変圧器で二次側を短絡し，一次側に定格電流を流した。このとき，一次電圧は ${vsc} kV，入力電力は ${w} kW であった。`;
    const vi = `MBA một pha ${s} kV·A, sơ cấp định mức ${v} kV. Ngắn mạch thứ cấp, sơ cấp mang dòng định mức ở ${vsc} kV và nhận ${w} kW.`;
    if (p.q === "z") return { ja: ja + "百分率短絡インピーダンス", vi: vi + " Tính phần trăm trở kháng ngắn mạch." };
    return {
      ja: ja + `遅れ力率 ${pf} の定格負荷時の電圧変動率の近似値`,
      vi: vi + ` Tính gần đúng độ biến thiên điện áp ở tải định mức, cosθ ${pf} trễ.`,
    };
  },
};
