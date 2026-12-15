import type { Dang, ThamSo } from "../../kieu";
import { buoc, degrees, fmtG, ketQua } from "../../khung";

function giai(p: ThamSo) {
  const { q, k, t } = p as { q: string; k: number; t: number };
  if (q === "break") {
    const wc = 1 / t;
    return ketQua(wc, "rad/s", buoc("Tần số gãy của khâu bậc 1 là ω_c = 1/T", `ω_c = 1/${fmtG(t)}`, wc, "rad/s"));
  }
  const w: number = p["w"];
  const x = w * t;
  if (q === "phase") {
    const deg = degrees(Math.atan(x));
    return ketQua(
      deg,
      "°",
      buoc("Pha của khâu 1/(1 + jωT) là −arctan(ωT), lấy độ lớn", `φ = arctan(${fmtG(w)} × ${fmtG(t)}) = arctan(${fmtG(x)})`, deg, "°"),
    );
  }
  const g = 20 * Math.log10(k) - 10 * Math.log10(1 + x * x);
  return ketQua(
    g,
    "dB",
    buoc("Độ lợi 20log10|G| với |G| = K/√(1 + (ωT)²)", `g = 20·log10(${k}) − 10·log10(1 + (${fmtG(w)} × ${fmtG(t)})²)`, g, "dB"),
  );
}

function sai1(p: ThamSo): number {
  const q = p["q"];
  if (q === "break") return (2 * Math.PI) / p["t"]; // nhầm ω = 2π/T
  if (q === "phase") return Math.atan(p["w"] * p["t"]); // quên đổi rad sang độ
  return 20 * Math.log10(p["k"]); // bỏ hẳn phần khâu trễ
}

function sai2(p: ThamSo): number {
  const q = p["q"];
  if (q === "break") return 1 / (2 * Math.PI * p["t"]); // đổi ω sang tần số f [Hz]
  if (q === "phase") return 2 * degrees(Math.atan(p["w"] * p["t"])); // nhân đôi
  const x2 = 2 * p["w"] * p["t"];
  return 20 * Math.log10(p["k"]) - 10 * Math.log10(1 + x2 * x2); // tính tại 2ω
}

export const DANG: Dang = {
  id: "KIKAI-9-3.khau_bac_1",
  muc: "KIKAI-9-3",
  ten: "Khâu bậc 1 trong miền tần số: độ lợi, pha, tần số gãy",
  saiSo: 0.01,
  golden: [
    // 例題13 (b): g = 20 − 10log10{1+(0.2ω)²} với W = 10/(1+j0.2ω); ω = 5 -> 16.99 dB.
    { thamSo: { q: "gain", k: 10, t: 0.2, w: 5 }, dapAn: 16.99, nguon: "KIKAI_JP p.362 例題13 (b), công thức g(ω)" },
    // 例題13 (b): 折れ点角周波数 ω = 5 rad/s khi T = 0.2 s.
    { thamSo: { q: "break", k: 10, t: 0.2 }, dapAn: 5, nguon: "KIKAI_JP p.362 例題13 (b)" },
    // 例題12 (a): pha −135° = −90° − 45° của khâu (1 + j0.2ω) tại ω = 5.
    { thamSo: { q: "phase", k: 10, t: 0.2, w: 5 }, dapAn: 45, nguon: "KIKAI_JP p.361 例題12 (a)" },
  ],
  tao(rng) {
    for (;;) {
      const q = rng.choice(["gain", "phase", "break"]);
      const k = rng.choice([2, 4, 5, 8, 10, 20]);
      const t = rng.choice([0.02, 0.05, 0.1, 0.2, 0.5, 1, 2]);
      const w = rng.choice([0.5, 1, 2, 5, 10, 20, 50]);
      if (q === "break") return { q, k, t };
      if (q === "phase") return { q, k, t, w };
      // Độ lợi: chỉ lấy ωT >= 0.5 để đáp án khác rõ ràng với phương án nhiễu, và g > 0.
      if (w * t >= 0.5 && 20 * Math.log10(k) - 10 * Math.log10(1 + (w * t) ** 2) >= 1) return { q, k, t, w };
    }
  },
  giai,
  de(p) {
    const { q, k, t } = p as { q: string; k: number; t: number };
    const base = `一次遅れ要素 G(jω) = ${k}/(1 + jωT) で，T = ${fmtG(t)} s である。`;
    if (q === "break") {
      return { ja: base + "折れ点角周波数", vi: `Khâu bậc 1 G(jω) = ${k}/(1 + jωT), T = ${fmtG(t)} s. Tìm tần số gãy ω_c [rad/s].` };
    }
    const w: number = p["w"];
    if (q === "phase") {
      return {
        ja: base + `角周波数 ω = ${fmtG(w)} rad/s における位相遅れの大きさ`,
        vi: `Khâu bậc 1 G(jω) = ${k}/(1 + jωT), T = ${fmtG(t)} s. Tính độ trễ pha [°] tại ω = ${fmtG(w)} rad/s.`,
      };
    }
    return {
      ja: base + `角周波数 ω = ${fmtG(w)} rad/s におけるゲイン 20log10|G(jω)|`,
      vi: `Khâu bậc 1 G(jω) = ${k}/(1 + jωT), T = ${fmtG(t)} s. Tính độ lợi 20log10|G(jω)| [dB] tại ω = ${fmtG(w)} rad/s.`,
    };
  },
  loiSai: [
    ["Nhầm đổi tần số (2π/T), quên đổi rad sang độ, hoặc bỏ khâu trễ", sai1],
    ["Đổi ω sang Hz, nhân đôi pha, hoặc tính tại 2ω", sai2],
  ],
};
