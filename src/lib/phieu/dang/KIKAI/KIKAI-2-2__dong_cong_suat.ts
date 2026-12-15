import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, roundTo } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-2-2.dong_cong_suat",
  muc: "KIKAI-2-2",
  ten: "Cân bằng công suất, mô-men và hiệu suất động cơ",
  saiSo: 0.007,
  golden: [
    { thamSo: { q: "torque", f: 60, poles: 6, slip: 0.05, out: 15, mech: 0 }, dapAn: 126, nguon: "KIKAI_JP p.87 例題9 (a)(3)" },
    { thamSo: { q: "speed", f: 50, poles: 8, out: 200, mech: 4, copper: 6 }, dapAn: 729, nguon: "KIKAI_JP p.120 練習問題4 (a)(3)" },
    { thamSo: { q: "eta", f: 60, poles: 4, n: 1710, torque: 100, up: 2.2 }, dapAn: 85, nguon: "KIKAI_JP p.120 練習問題5 (a)(2)" },
  ],
  tao(rng) {
    const f = rng.choice([50, 60]);
    const poles = rng.choice([2, 4, 6, 8]);
    const ns = (120 * f) / poles;
    const slip = rng.randint(20, 60) / 1000;
    const q = rng.choice(["po", "pc", "p2", "torque", "eta"]);
    if (q === "eta") {
      const torque = rng.randrange(35, 201, 5);
      const up = roundTo((((torque * ((2 * Math.PI * ns) / 60)) / 1000) * rng.randint(5, 12)) / 100, 2);
      return { q, f, poles, n: roundTo(ns * (1 - slip), 1), torque, up };
    }
    const power = rng.randrange(10, 161, 2);
    return { q, f, poles, slip, p2: power, out: roundTo(power * (1 - slip), 2), mech: 0 };
  },
  giai(p) {
    const q = p.q;
    if (q === "po" || q === "pc") {
      const { slip, p2 } = p;
      if (q === "pc") {
        const pc = p2 * slip;
        return ketQua(pc, "kW", buoc("Công suất mất ở rotor", `Pc₂ = sP₂ = ${slip} × ${p2}`, pc, "kW"));
      }
      const out = p2 * (1 - slip);
      return ketQua(out, "kW", buoc("Công suất cơ phát triển", `Po = (1 − ${slip}) × ${p2}`, out, "kW"));
    }
    if (q === "p2") {
      const { slip, out } = p;
      const p2 = out / (1 - slip);
      return ketQua(p2, "kW", buoc("Từ tỉ lệ Po/P₂ = 1 − s", `P₂ = ${out}/(1 − ${slip})`, p2, "kW"));
    }
    const { f, poles } = p;
    const ns = (120 * f) / poles;
    const sync = buoc("Tốc độ đồng bộ", `Ns = 120 × ${f}/${poles}`, ns, "min⁻¹");
    if (q === "speed") {
      const { out, mech, copper } = p;
      const p2 = out + mech + copper;
      const slip = copper / p2;
      const n = ns * (1 - slip);
      return ketQua(
        n,
        "min⁻¹",
        sync,
        buoc("Cộng công suất trục và hai tổn hao", `P₂ = ${out} + ${mech} + ${copper}`, p2, "kW"),
        buoc("Tính độ trượt", `s = Pc₂/P₂ = ${copper}/${fmtG(p2, 5)}`, slip),
        buoc("Tốc độ rotor", `n = ${fmtG(ns, 5)} × (1 − ${fmtG(slip, 5)})`, n, "min⁻¹"),
      );
    }
    if (q === "torque") {
      const { slip, out, mech } = p;
      const p2 = (out + mech) / (1 - slip);
      const omega = (2 * Math.PI * ns) / 60;
      const torque = (1000 * p2) / omega;
      return ketQua(
        torque,
        "N·m",
        sync,
        buoc("Tính công suất qua khe hở", `P₂ = (${out} + ${mech})/(1 − ${slip})`, p2, "kW"),
        buoc("Tốc độ góc đồng bộ (GOC-09)", `ωs = 2π × ${fmtG(ns, 5)}/60`, omega, "rad/s"),
        buoc("Mô-men điện từ", `T = ${fmtG(p2, 5)} × 1000/${fmtG(omega, 5)}`, torque, "N·m"),
      );
    }
    const { n, torque, up } = p;
    const p2 = (torque * 2 * Math.PI * ns) / 60000;
    const out = (torque * 2 * Math.PI * n) / 60000;
    const efficiency = (100 * out) / (p2 + up);
    return ketQua(
      efficiency,
      "%",
      sync,
      buoc("Công suất qua khe hở (GOC-09)", `P₂ = ${torque} × 2π × ${fmtG(ns, 5)}/60000`, p2, "kW"),
      buoc("Công suất ra, bỏ qua tổn hao cơ", `Po = ${torque} × 2π × ${n}/60000`, out, "kW"),
      buoc("Hiệu suất", `η = 100 × ${fmtG(out, 5)}/(${fmtG(p2, 5)} + ${up})`, efficiency, "%"),
    );
  },
  de(p) {
    const q = p.q;
    if (q === "po" || q === "pc" || q === "p2") {
      const slip = 100 * p.slip;
      const ja = `滑り ${fmtG(slip, 3)} % で運転する三相誘導電動機がある。`;
      const vi = `Động cơ cảm ứng ba pha có độ trượt ${fmtG(slip, 3)}%.`;
      if (q === "p2") {
        const out = p.out;
        return {
          ja: ja + `機械損を無視し，軸出力が ${out} kW のときの二次入力`,
          vi: vi + ` Công suất trục ${out} kW, bỏ qua tổn hao cơ. Tính công suất qua khe hở.`,
        };
      }
      const p2 = p.p2;
      const [a, b] = q === "po" ? ["発生機械出力", "công suất cơ phát triển"] : ["二次銅損", "tổn hao đồng rotor"];
      return { ja: ja + `二次入力が ${p2} kW のときの${a}`, vi: vi + ` Công suất qua khe hở ${p2} kW. Tính ${b}.` };
    }
    const { f, poles } = p;
    const ja = `周波数 ${f} Hz，${poles} 極の三相誘導電動機がある。`;
    const vi = `Động cơ cảm ứng ba pha ${f} Hz, ${poles} cực.`;
    if (q === "eta") {
      const { n, torque, up } = p;
      return {
        ja: ja + `回転速度 ${fmtG(n)} min⁻¹ で発生トルクが ${torque} N·m である。一次銅損と鉄損の合計が ${up} kW であり，機械損を無視できるときの効率`,
        vi: vi + ` Rotor quay ${fmtG(n)} vòng/phút, mô-men điện từ ${torque} N·m, tổng tổn hao đồng stator và sắt ${up} kW. Bỏ qua tổn hao cơ. Tính hiệu suất.`,
      };
    }
    if (q === "speed") {
      const { out, mech, copper } = p;
      return {
        ja: ja + `軸出力が ${out} kW，機械損が ${mech} kW，二次銅損が ${copper} kW であるときの回転速度`,
        vi: vi + ` Công suất trục ${out} kW, tổn hao cơ ${mech} kW, tổn hao đồng rotor ${copper} kW. Tính tốc độ rotor.`,
      };
    }
    const slip = 100 * p.slip;
    const out = p.out;
    return {
      ja: ja + `滑りが ${fmtG(slip, 3)} %，軸出力が ${out} kW である。機械損を無視したときの発生トルク`,
      vi: vi + ` Độ trượt ${fmtG(slip, 3)}%, công suất trục ${out} kW. Bỏ qua tổn hao cơ. Tính mô-men điện từ.`,
    };
  },
};
