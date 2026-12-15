import type { Dang } from "../../kieu";
import { buoc, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "GOC-04.cam_ung",
  muc: "GOC-04",
  ten: "Sức điện động và từ thông khi đổi tần số",
  saiSo: 0.001,
  golden: [
    { thamSo: { f: 50, n: 200, phi: 10, q: "e" }, dapAn: 444.3, nguon: "GOC-04 ví dụ" },
    { thamSo: { f: 50, f2: 60, n: 200, phi: 10, q: "phi" }, dapAn: 8.333, nguon: "GOC-04 ví dụ" },
  ],
  tao(rng) {
    const f = rng.choice([50, 60]);
    return { f, f2: 110 - f, n: rng.randrange(120, 501, 10), phi: rng.randint(3, 22), q: rng.choice(["e", "phi"]) };
  },
  giai(p) {
    const { f, n, phi } = p;
    const e = ((2 * Math.PI) / Math.sqrt(2)) * f * n * phi / 1000;
    const step = buoc("Áp dụng Faraday cho từ thông sin (GOC-04)", `E = (2π/√2) × ${f} × ${n} × ${phi}/1000`, e, "V");
    if (p.q === "e") return ketQua(e, "V", step);
    const f2 = p.f2;
    const phi2 = (phi * f) / f2;
    return ketQua(phi2, "mWb", step, buoc("Giữ E và N cố định", `Φ₂ = Φ₁f₁/f₂ = ${phi} × ${f}/${f2}`, phi2, "mWb"));
  },
  de(p) {
    const { f, n, phi } = p;
    const ja = `巻数 ${n} の巻線を，周波数 ${f} Hz，最大値 ${phi} mWb の正弦波磁束が鎖交している。`;
    const vi = `Cuộn ${n} vòng móc vòng với từ thông sin ${f} Hz, biên độ ${phi} mWb.`;
    if (p.q === "e") return { ja: ja + "誘導起電力の実効値", vi: vi + " Tính sức điện động hiệu dụng." };
    const f2 = p.f2;
    return {
      ja: ja + `誘導起電力の実効値を一定に保って周波数を ${f2} Hz に変えたときの磁束の最大値`,
      vi: vi + ` Giữ sức điện động hiệu dụng, đổi tần số thành ${f2} Hz. Tính biên độ từ thông mới.`,
    };
  },
  loiSai: [
    [
      "Nhầm hệ số hiệu dụng hoặc đảo tỉ số tần số",
      (p) => (p.q === "e" ? (2 * Math.PI * p.f * p.n * p.phi) / 1000 : (p.phi * p.f2) / p.f),
    ],
  ],
};
