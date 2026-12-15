import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "GOC-09.cong_suat_co",
  muc: "GOC-09",
  ten: "Công suất trục, bơm và tời",
  saiSo: 0.001,
  golden: [
    { thamSo: { n: 1500, t: 100, q: "truc" }, dapAn: 15.71, nguon: "GOC-09 ví dụ" },
    { thamSo: { flow: 0.1, h: 30, eta: 0.75, q: "bom" }, dapAn: 39.2, nguon: "GOC-09 ví dụ" },
    { thamSo: { m: 2000, v: 0.5, eta: 0.8, q: "toi" }, dapAn: 12.25, nguon: "GOC-09 Tự kiểm 4" },
  ],
  tao(rng) {
    const q = rng.choice(["truc", "bom", "toi"]);
    const eta = rng.randint(70, 90) / 100;
    if (q === "truc") return { n: rng.randrange(720, 1781, 10), t: rng.randrange(40, 251, 5), q };
    if (q === "bom") return { flow: rng.randint(4, 25) / 100, h: rng.randrange(15, 71, 5), eta, q };
    return { m: rng.randrange(500, 4001, 100), v: rng.randint(2, 8) / 10, eta, q };
  },
  giai(p) {
    if (p.q === "truc") {
      const { n, t } = p;
      const omega = (2 * Math.PI * n) / 60;
      const power = (t * omega) / 1000;
      return ketQua(
        power,
        "kW",
        buoc("Đổi tốc độ", `ω = 2π × ${n}/60`, omega, "rad/s"),
        buoc("Công suất trục (GOC-09)", `P = ${t} × ${fmtG(omega, 5)}/1000`, power, "kW"),
      );
    }
    const eta = p.eta;
    let useful: number;
    let formula: string;
    if (p.q === "bom") {
      const { flow, h } = p;
      useful = 9.8 * flow * h;
      formula = `Ph = 9.8 × ${flow} × ${h}`;
    } else {
      const { m, v } = p;
      useful = (9.8 * m * v) / 1000;
      formula = `Ph = ${m} × 9.8 × ${v}/1000`;
    }
    const power = useful / eta;
    return ketQua(
      power,
      "kW",
      buoc("Công suất có ích", formula, useful, "kW"),
      buoc("Công suất động cơ cần cấp (GOC-09)", `P = ${fmtG(useful, 5)}/${eta}`, power, "kW"),
    );
  },
  de(p) {
    if (p.q === "truc") {
      const { n, t } = p;
      return {
        ja: `電動機が回転速度 ${n} min⁻¹，トルク ${t} N·m で運転している。このときの軸出力`,
        vi: `Động cơ quay ${n} vòng/phút với mô-men ${t} N·m. Tính công suất trục.`,
      };
    }
    const eta = p.eta;
    if (p.q === "bom") {
      const { flow, h } = p;
      return {
        ja: `流量 ${flow} m³/s の水を揚程 ${h} m でくみ上げるポンプがあり，ポンプの効率は ${eta} である。水の密度を 1000 kg/m³，重力加速度を 9.8 m/s² としたとき，必要な電動機の軸出力`,
        vi: `Bơm nước 1000 kg/m³, lưu lượng ${flow} m³/s, cột áp ${h} m, hiệu suất ${eta}. Lấy g = 9.8 m/s². Tính công suất trục cần cấp.`,
      };
    }
    const { m, v } = p;
    return {
      ja: `効率 ${eta} の巻上機で，質量 ${m} kg の荷を速さ ${v} m/s で鉛直に引き上げる。重力加速度を 9.8 m/s² としたとき，必要な電動機の軸出力`,
      vi: `Tời nâng đều ${m} kg với tốc độ ${v} m/s, hiệu suất ${eta}. Lấy g = 9.8 m/s². Tính công suất trục cần cấp.`,
    };
  },
};
