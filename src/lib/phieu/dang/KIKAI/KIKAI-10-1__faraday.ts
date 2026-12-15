import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

const F = 96500; // C/mol, theo đề của 例題
const KIM_LOAI: ReadonlyArray<readonly [number, number]> = [
  [63.5, 2],
  [65.4, 2],
  [27.0, 3],
  [58.7, 2],
  [52.0, 3],
]; // (M, n)

function giai(p: ThamSo) {
  const { M, n, eta } = p as { M: number; n: number; eta: number };
  if (p["q"] === "mass") {
    const { i, t } = p;
    const charge = i * t * 3600;
    const m = (M * charge * eta) / (n * F);
    return ketQua(
      m,
      "g",
      buoc("Điện lượng Q = I·t, đổi giờ sang giây", `Q = ${i} × ${t} × 3600`, charge, "C"),
      buoc("Định luật Faraday: m = M·Q·η/(n·F)", `m = ${fmtG(M)} × ${fmtG(charge)} × ${fmtG(eta)}/(${n} × 96500)`, m, "g"),
    );
  }
  const m: number = p["m"];
  const charge = (n * F * m) / (M * eta);
  return ketQua(
    charge / 3600,
    "A·h",
    buoc("Giải điện lượng từ định luật Faraday: Q = n·F·m/(M·η)", `Q = ${n} × 96500 × ${fmtG(m)}/(${fmtG(M)} × ${fmtG(eta)})`, charge, "C"),
    buoc("Đổi sang ampe-giờ", `Ah = ${fmtG(charge)}/3600`, charge / 3600, "A·h"),
  );
}

export const DANG: Dang = {
  id: "KIKAI-10-1.faraday",
  muc: "KIKAI-10-1",
  ten: "Định luật Faraday: khối lượng thoát ra và điện lượng",
  saiSo: 0.013,
  golden: [
    // 例題4: I = 2 A, t = 5 h, Zn (65.4, n = 2), η = 0.65 -> 7.9 g.
    { thamSo: { q: "mass", i: 2, t: 5, M: 65.4, n: 2, eta: 0.65 }, dapAn: 7.9, nguon: "KIKAI_JP p.380 例題4" },
    // 例題5: Q = 2.7 kA·h, O (M = 16, n = 2), η = 1 -> 806 g (đề ghi 0.8 kg, đáp án (2)).
    { thamSo: { q: "mass", i: 2700, t: 1, M: 16, n: 2, eta: 1 }, dapAn: 806, nguon: "KIKAI_JP p.380 例題5 (806 g ≈ 0.8 kg)" },
    // 例題3: 2 g Al (M = 27, n = 3), η = 1 -> 5.96 A·h.
    { thamSo: { q: "charge", m: 2, M: 27, n: 3, eta: 1 }, dapAn: 5.96, nguon: "KIKAI_JP p.379 例題3" },
    // 例題14: 0.15 g hợp chất hydrua (M = 1, n = 1) -> 4.0 A·h.
    { thamSo: { q: "charge", m: 0.15, M: 1, n: 1, eta: 1 }, dapAn: 4.0, nguon: "KIKAI_JP p.393 例題14" },
  ],
  tao(rng) {
    const [M, n] = rng.choice(KIM_LOAI);
    const eta = rng.choice([0.6, 0.65, 0.7, 0.8, 0.9]);
    if (rng.random() < 0.5) {
      return { q: "mass", i: rng.randrange(10, 1001, 10), t: rng.choice([1, 2, 3, 4, 5, 6, 8, 10, 12, 24]), M, n, eta };
    }
    return { q: "charge", m: rng.choice([0.5, 1, 2, 5, 10, 20, 50, 100]), M, n, eta };
  },
  giai,
  de(p) {
    const { M, n, eta } = p as { M: number; n: number; eta: number };
    if (p["q"] === "mass") {
      const { i, t } = p;
      return {
        ja:
          `原子量 ${fmtG(M)}，原子価 ${n} の金属イオンを含む水溶液を電流 ${i} A で ${t} 時間電気分解する。` +
          `電流効率は ${fmtG(eta)} である。析出する金属の質量`,
        vi:
          `Điện phân dung dịch chứa ion kim loại (nguyên tử khối ${fmtG(M)}, hóa trị ${n}) với dòng ${i} A ` +
          `trong ${t} giờ. Hiệu suất dòng điện ${fmtG(eta)}. Tính khối lượng kim loại thoát ra [g]. ` +
          "Cho F = 96 500 C/mol.",
      };
    }
    const m: number = p["m"];
    return {
      ja: `原子量 ${fmtG(M)}，原子価 ${n} の金属イオンの電解で ${fmtG(m)} g の金属を析出させる。電流効率は ${fmtG(eta)} である。このときに必要な電気量`,
      vi:
        `Điện phân ion kim loại (nguyên tử khối ${fmtG(M)}, hóa trị ${n}) để thu ${fmtG(m)} g kim loại. ` +
        `Hiệu suất dòng điện ${fmtG(eta)}. Tính điện lượng cần thiết [A·h]. Cho F = 96 500 C/mol.`,
    };
  },
  loiSai: [
    ["Quên hóa trị n (coi n = 1)", (p) => giai({ ...p, n: 1 }).dapAn as number],
    [
      "Quên đổi giờ sang giây, hoặc nhầm C với A·h",
      (p) => {
        const value = giai(p).dapAn as number;
        return p["q"] === "mass" ? value / 3600 : value * 3600;
      },
    ],
    ["Quên hiệu suất η (coi η = 1)", (p) => giai({ ...p, eta: 1 }).dapAn as number],
  ],
};
