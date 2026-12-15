import type { Dang, ThamSo } from "../../kieu";
import { buoc, degrees, fmtG, ketQua, radians, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

function saiSin(p: ThamSo): number {
  const q = p.q;
  if (q === "angle") return 90 - dapAn(p);
  if (q === "torque_current") return (dapAn(p) * 2 * Math.PI) / 60;
  const angle = radians(p.delta);
  return (dapAn(p) * Math.cos(angle)) / Math.sin(angle);
}

function saiPha(p: ThamSo): number {
  if (p.q === "angle") return dapAn({ ...p, x: p.x / 3 });
  return dapAn(p) * 3;
}

export const DANG: Dang = {
  id: "KIKAI-4-4.dong_co_dong_bo",
  muc: "KIKAI-4-4",
  ten: "Công suất, mô-men và góc tải động cơ đồng bộ",
  saiSo: 0.003,
  golden: [
    { thamSo: { q: "torque", line: 440, e_line: 400, x: 3.52, delta: 60, f: 60, poles: 6 }, dapAn: 345, nguon: "KIKAI_JP p.197 練習問題6 (3)" },
    { thamSo: { q: "torque_current", line: 400, i: 200, pf: 1, f: 60, poles: 4 }, dapAn: 735, nguon: "KIKAI_JP p.195 例題21 (a)" },
  ],
  tao(rng) {
    const q = rng.choice(["power", "torque", "angle"]);
    const line = rng.choice([3300, 6600, 11000, 22000]);
    const f = rng.choice([50, 60]);
    const poles = rng.choice([2, 4, 6, 8]);
    const s = rng.choice([0.3, 0.5, 1, 2, 5, 10, 20, 50, 100]);
    const x = roundTo((line ** 2 / (s * 1e6)) * rng.choice([0.9, 1, 1.1]), 4);
    const eLine = Math.floor((line * rng.randint(90, 120)) / 100);
    const delta = rng.randrange(15, 41, 5);
    const power = roundTo((line * eLine * Math.sin(radians(delta))) / (1000 * x), 2);
    return { q, line, e_line: eLine, x, delta, f, poles, power };
  },
  giai(p) {
    const { q, line } = p;
    let power: number;
    let steps: string[];
    if (q === "torque_current") {
      const { i, pf } = p;
      power = (Math.sqrt(3) * line * i * pf) / 1000;
      steps = [buoc("Công suất tác dụng ba pha (GOC-08)", `P = √3 × ${line} × ${i} × ${pf}/1000`, power, "kW")];
    } else {
      const { e_line, x } = p;
      const v = line / Math.sqrt(3);
      const e = e_line / Math.sqrt(3);
      steps = [buoc("Điện áp pha (GOC-08)", `V = ${line}/√3`, v, "V"), buoc("Sức điện động pha", `E = ${e_line}/√3`, e, "V")];
      const maximum = (3 * v * e) / (1000 * x);
      if (q === "angle") {
        power = p.power;
        const delta = degrees(Math.asin(power / maximum));
        return ketQua(
          delta,
          "°",
          ...steps,
          buoc("Biên độ của đặc tính công suất", `P_max = 3VE/(1000Xₛ) = 3 × ${fmtG(v, 6)} × ${fmtG(e, 6)}/(1000 × ${fmtG(x)})`, maximum, "kW"),
          buoc("Giải theo góc tải trong khoảng 0–90°", `δ = arcsin(${fmtG(power)}/${fmtG(maximum, 6)})`, delta, "°"),
        );
      }
      const delta = p.delta;
      power = maximum * Math.sin(radians(delta));
      steps.push(buoc("Công suất ba pha", `P = 3VE sin δ/(1000Xₛ) = 3 × ${fmtG(v, 6)} × ${fmtG(e, 6)} × sin ${delta}°/(1000 × ${fmtG(x)})`, power, "kW"));
    }
    if (q === "power") return ketQua(power, "kW", ...steps);
    const { f, poles } = p;
    const n = Math.floor((120 * f) / poles);
    const omega = (2 * Math.PI * n) / 60;
    const torque = (1000 * power) / omega;
    return ketQua(
      torque,
      "N·m",
      ...steps,
      buoc("Tốc độ đồng bộ", `Nₛ = 120 × ${f}/${poles}`, n, "min⁻¹"),
      buoc("Tốc độ góc đồng bộ (GOC-09)", `ωₛ = 2π × ${n}/60`, omega, "rad/s"),
      buoc("Mô-men", `T = 1000P/ωₛ = 1000 × ${fmtG(power, 6)}/${fmtG(omega, 6)}`, torque, "N·m"),
    );
  },
  de(p) {
    const { q, line } = p;
    let ja = `Y 結線の円筒形三相同期電動機を線間電圧 ${line} V で運転する。電機子抵抗と損失は無視する。`;
    let vi = `Động cơ đồng bộ ba pha cực ẩn nối Y, điện áp dây ${line} V. Bỏ qua điện trở phần ứng và tổn hao.`;
    if (q === "torque" || q === "torque_current") {
      const { f, poles } = p;
      ja += `周波数は ${f} Hz，極数は ${poles} である。`;
      vi += ` Tần số ${f} Hz, ${poles} cực.`;
    }
    if (q === "torque_current") {
      return {
        ja: ja + `電流が ${p.i} A，力率が ${p.pf} のときのトルク`,
        vi: vi + ` Tính mô-men tại dòng ${p.i} A và cosθ = ${p.pf}.`,
      };
    }
    const { e_line, x } = p;
    ja += `内部誘導起電力の線間値は ${e_line} V，1 相当たりの同期リアクタンスは ${fmtG(x)} Ω である。`;
    vi += ` Sức điện động nội dây ${e_line} V, Xₛ = ${fmtG(x)} Ω mỗi pha.`;
    if (q === "angle") {
      return {
        ja: ja + `安定運転時の軸出力が ${fmtG(p.power)} kW であるときの負荷角`,
        vi: vi + ` Tính góc tải ở nhánh ổn định khi công suất trục ${fmtG(p.power)} kW.`,
      };
    }
    const delta = p.delta;
    const [jp, vn] = q === "power" ? ["軸出力", "công suất trục"] : ["トルク", "mô-men"];
    return { ja: ja + `負荷角が ${delta}° のときの${jp}`, vi: vi + ` Tính ${vn} khi góc tải ${delta}°.` };
  },
  loiSai: [
    ["Nhầm sin δ với cos δ hoặc rpm với rad/s", saiSin],
    ["Thay điện áp pha bằng điện áp dây trong công thức ba pha", saiPha],
  ],
};
