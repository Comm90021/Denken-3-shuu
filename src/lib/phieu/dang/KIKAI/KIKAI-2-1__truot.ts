import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, roundTo } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-2-1.truot",
  muc: "KIKAI-2-1",
  ten: "Tốc độ, độ trượt và tần số rotor",
  saiSo: 0.001,
  golden: [
    { thamSo: { f: 66, poles: 6, slip: 0.05, q: "n" }, dapAn: 1254, nguon: "KIKAI_JP p.76 例題1 (3)" },
    { thamSo: { f: 60, poles: 4, n: 1746, q: "f2" }, dapAn: 1.8, nguon: "KIKAI_JP p.78 例題4 (a)(2)" },
  ],
  tao(rng) {
    const f = rng.choice([50, 60]);
    const poles = rng.choice([2, 4, 6, 8]);
    const slip = rng.randint(20, 60) / 1000;
    const n = roundTo(((120 * f) / poles) * (1 - slip), 1);
    return { f, poles, n, slip, q: rng.choice(["ns", "n", "s", "f2"]) };
  },
  giai(p) {
    const { f, poles, q } = p;
    const ns = (120 * f) / poles;
    const sync = buoc("Tốc độ đồng bộ", `Ns = 120 × ${f}/${poles}`, ns, "min⁻¹");
    if (q === "ns") return ketQua(ns, "min⁻¹", sync);
    if (q === "n") {
      const slip = p.slip;
      const n = ns * (1 - slip);
      return ketQua(n, "min⁻¹", sync, buoc("Tốc độ rotor", `n = ${fmtG(ns, 5)} × (1 − ${slip})`, n, "min⁻¹"));
    }
    const n = p.n;
    const slip = (ns - n) / ns;
    const step = buoc("Độ trượt", `s = (${fmtG(ns, 5)} − ${n})/${fmtG(ns, 5)}`, slip);
    if (q === "s") return ketQua(100 * slip, "%", sync, step, buoc("Đổi sang phần trăm", `100 × ${fmtG(slip, 5)}`, 100 * slip, "%"));
    const f2 = slip * f;
    return ketQua(f2, "Hz", sync, step, buoc("Tần số thứ cấp", `f₂ = ${fmtG(slip, 5)} × ${f}`, f2, "Hz"));
  },
  de(p) {
    const { f, poles, q } = p;
    const ja = `${poles} 極の三相誘導電動機を周波数 ${f} Hz で運転する。`;
    const vi = `Động cơ cảm ứng ba pha ${poles} cực, nguồn ${f} Hz.`;
    if (q === "ns") return { ja: ja + "回転磁界の同期速度", vi: vi + " Tính tốc độ đồng bộ." };
    if (q === "n") {
      const slip = 100 * p.slip;
      return { ja: ja + `滑りが ${fmtG(slip, 3)} % のときの回転速度`, vi: vi + ` Độ trượt ${fmtG(slip, 3)}%. Tính tốc độ rotor.` };
    }
    const n = p.n;
    const [a, b] = q === "s" ? ["滑り", "độ trượt"] : ["二次周波数", "tần số rotor"];
    return { ja: ja + `回転速度 ${fmtG(n)} min⁻¹ のときの${a}`, vi: vi + ` Rotor quay ${fmtG(n)} vòng/phút. Tính ${b}.` };
  },
};
