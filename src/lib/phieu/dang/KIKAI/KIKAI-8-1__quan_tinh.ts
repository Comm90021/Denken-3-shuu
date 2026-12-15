import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

const omega = (n: number): number => (2 * Math.PI * n) / 60;
const deltaE = (j: number, n1: number, n2: number): number => (0.5 * j * (omega(n1) ** 2 - omega(n2) ** 2)) / 1000; // kJ

function giai(p: ThamSo) {
  const q = p["q"];
  if (q === "J") {
    const { jm, jl, a } = p;
    const j = jm + jl / a ** 2;
    return ketQua(
      j,
      "kg·m²",
      buoc("Quy đổi mômen quán tính của tải về trục động cơ (GOC-09)", `J = Jₘ + J_L/a² = ${jm} + ${jl}/${a}²`, j, "kg·m²"),
    );
  }
  const e = deltaE(p["j"], p["n1"], p["n2"]);
  const step = buoc(
    "Động năng ½Jω² với ω = 2πN/60 (đổi min⁻¹ sang rad/s)",
    `ΔE = ½J(ω₁² − ω₂²) = ½ × ${p["j"]} × ((2π×${p["n1"]}/60)² − (2π×${p["n2"]}/60)²)`,
    e,
    "kJ",
  );
  if (q === "energy") return ketQua(e, "kJ", step);
  const power = e / p["t"];
  return ketQua(power, "kW", step, buoc("Công suất trung bình = năng lượng chia thời gian", `P = ΔE/t = ${fmtG(e)}/${p["t"]}`, power, "kW"));
}

function saiHeSo(p: ThamSo): number {
  if (p["q"] === "J") return p["jm"] + p["jl"] / p["a"]; // quên bình phương tỉ số truyền
  return p["q"] === "energy" ? 2 * deltaE(p["j"], p["n1"], p["n2"]) : (2 * deltaE(p["j"], p["n1"], p["n2"])) / p["t"];
}

function saiOmega(p: ThamSo): number {
  if (p["q"] === "J") return p["jl"] / p["a"] ** 2; // bỏ mômen quán tính của động cơ
  const value = (0.5 * p["j"] * (p["n1"] ** 2 - p["n2"] ** 2)) / 1000; // dùng vòng/phút thay cho rad/s
  return p["q"] === "energy" ? value : value / p["t"];
}

function saiDonVi(p: ThamSo): number {
  if (p["q"] === "J") return 4 * (p["jm"] + p["jl"] / p["a"] ** 2); // nhầm GD² với J (GD² = 4J)
  const value = deltaE(p["j"], p["n1"], p["n2"]);
  return p["q"] === "energy" ? value * 1000 : (value / p["t"]) * 1000; // J hoặc W thay cho kJ hoặc kW
}

export const DANG: Dang = {
  id: "KIKAI-8-1.quan_tinh",
  muc: "KIKAI-8-1",
  ten: "Mômen quán tính, động năng và thời gian tăng tốc",
  saiSo: 0.01,
  golden: [
    { thamSo: { q: "J", jm: 10, jl: 700, a: 5 }, dapAn: 38, nguon: "KIKAI_JP p.315 例題3" },
    { thamSo: { q: "energy", j: 30, n1: 1000, n2: 800 }, dapAn: 59.2, nguon: "KIKAI_JP p.316 例題5" },
    { thamSo: { q: "energy", j: 100, n1: 1200, n2: 0 }, dapAn: 790, nguon: "KIKAI_JP p.317 例題6 (a)" },
    { thamSo: { q: "power", j: 100, n1: 1200, n2: 1000, t: 4 }, dapAn: 60.3, nguon: "KIKAI_JP p.317 例題6 (b)" },
  ],
  tao(rng) {
    const q = rng.choice(["J", "energy", "power"]);
    if (q === "J") {
      const jl = rng.randrange(50, 1001, 50);
      const a = rng.choice([2, 3, 4, 5, 6, 10]);
      // Jₘ ≥ 3 % của J_L/a², kẻo phương án "bỏ Jₘ" sát đáp án đúng (dưới 2 %).
      const jm = rng.randrange(Math.max(1, Math.ceil((0.03 * jl) / a ** 2)), 51);
      return { q, jm, jl, a };
    }
    const n1 = rng.randrange(500, 2001, 100);
    const n2 = rng.randrange(100, n1 - 100 + 1, 100); // n2 > 0 để tránh trùng phương án
    const j = rng.randrange(5, 201, 5);
    if (q === "energy") return { q, j, n1, n2 };
    return { q, j, n1, n2, t: rng.randrange(2, 11) };
  },
  giai,
  de(p) {
    const q = p["q"];
    if (q === "J") {
      return {
        ja:
          `電動機の慣性モーメントは ${p["jm"]} kg·m²，減速比 ${p["a"]} の歯車を介して慣性モーメント ${p["jl"]} kg·m² の負荷を駆動する。` +
          `電動機軸に換算した全慣性モーメント`,
        vi:
          `Động cơ có mômen quán tính Jₘ = ${p["jm"]} kg·m², qua bánh răng tỉ số ${p["a"]} kéo tải có J_L = ${p["jl"]} kg·m². ` +
          `Tính mômen quán tính tổng quy về trục động cơ [kg·m²].`,
      };
    }
    if (q === "energy") {
      return {
        ja: `慣性モーメント ${p["j"]} kg·m² のはずみ車が ${p["n1"]} min⁻¹ から ${p["n2"]} min⁻¹ に低下したとき，放出したエネルギー`,
        vi:
          `Bánh đà mômen quán tính ${p["j"]} kg·m² giảm tốc từ ${p["n1"]} vòng/phút xuống ${p["n2"]} vòng/phút. ` +
          `Tính năng lượng bánh đà đã giải phóng [kJ].`,
      };
    }
    return {
      ja: `慣性モーメント ${p["j"]} kg·m² のはずみ車が ${p["n1"]} min⁻¹ から ${p["n2"]} min⁻¹ まで ${p["t"]} s の間に減速した。この間に放出した平均電力`,
      vi:
        `Bánh đà mômen quán tính ${p["j"]} kg·m² giảm tốc từ ${p["n1"]} xuống ${p["n2"]} vòng/phút trong ${p["t"]} s. ` +
        `Tính công suất trung bình bánh đà phát ra [kW].`,
    };
  },
  loiSai: [
    ["Quên hệ số ½ hoặc bình phương tỉ số truyền", saiHeSo],
    ["Bỏ mômen quán tính của động cơ hoặc dùng vòng/phút thay cho rad/s", saiOmega],
    ["Nhầm GD² với J, hoặc nhầm đơn vị J/W với kJ/kW", saiDonVi],
  ],
};
