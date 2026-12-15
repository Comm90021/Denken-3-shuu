import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, roundHalfEven } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-2-4.tan_so_truot",
  muc: "KIKAI-2-4",
  ten: "Điều khiển tốc độ với V/f không đổi",
  saiSo: 0.001,
  golden: [{ thamSo: { poles: 4, f1: 50, n1: 1455, f2: 20, q: "speed" }, dapAn: 555, nguon: "KIKAI_JP p.105 例題20" }],
  tao(rng) {
    const poles = rng.choice([2, 4, 6, 8]);
    const f1 = rng.choice([50, 60]);
    const f2 = rng.randrange(Math.floor(f1 / 2) + 6, f1 - 2, 2);
    const n1 = Math.floor((120 * f1) / poles) - rng.choice([45, 50, 60, 70]);
    const n2 = n1 + Math.floor((120 * (f2 - f1)) / poles);
    return { poles, f1, n1, f2, n2, q: rng.choice(["speed", "frequency"]) };
  },
  giai(p) {
    const { poles, f1, n1 } = p;
    const slipF = f1 - (poles * n1) / 120;
    const step = buoc(
      "Mô-men không đổi ở cùng V/f nên giữ tần số trượt (KIKAI-2-1)",
      `sf = f₁ − pN₁/120 = ${f1} − ${poles} × ${n1}/120`,
      slipF,
      "Hz",
    );
    if (p.q === "speed") {
      const f2 = p.f2;
      const speed = roundHalfEven(n1 + (120 * (f2 - f1)) / poles);
      return ketQua(
        speed,
        "min⁻¹",
        step,
        buoc("Giữ nguyên độ chênh tốc độ đồng bộ và rotor", `N₂ = N₁ + 120(f₂ − f₁)/p = ${n1} + 120 × (${f2} − ${f1})/${poles}`, speed, "min⁻¹"),
      );
    }
    const n2 = p.n2;
    const f2 = (poles * n2) / 120 + slipF;
    return ketQua(f2, "Hz", step, buoc("Cộng tần số trượt", `f₂ = pN₂/120 + sf = ${poles} × ${n2}/120 + ${fmtG(slipF)}`, f2, "Hz"));
  },
  de(p) {
    const { poles, f1, n1 } = p;
    const ja =
      `${poles} 極のかご形三相誘導電動機が，${f1} Hz で ${n1} min⁻¹ で運転している。` +
      "一次抵抗の電圧降下を無視し，V/f と負荷トルクを一定に保つ。";
    const vi =
      `Động cơ cảm ứng lồng sóc ba pha ${poles} cực quay ${n1} vòng/phút ở ${f1} Hz. ` +
      "Bỏ qua sụt áp điện trở stator, giữ V/f và mô-men tải không đổi.";
    if (p.q === "speed") {
      const f2 = p.f2;
      return { ja: ja + `周波数を ${f2} Hz に変えたときの回転速度`, vi: vi + ` Tính tốc độ rotor khi đổi sang ${f2} Hz.` };
    }
    const n2 = p.n2;
    return { ja: ja + `回転速度を ${n2} min⁻¹ とするために必要な周波数`, vi: vi + ` Tính tần số cần đặt để rotor quay ${n2} vòng/phút.` };
  },
  loiSai: [
    [
      "Đổi dấu độ chênh tốc độ do trượt",
      (p) =>
        p.q === "speed"
          ? (240 * p.f1) / p.poles - p.n1 + (120 * (p.f2 - p.f1)) / p.poles
          : (p.poles * (p.n1 + p.n2)) / 120 - p.f1,
    ],
    [
      "Dùng số đôi cực thay cho số cực trong hệ số 120",
      (p) =>
        p.q === "speed" ? p.n1 + (240 * (p.f2 - p.f1)) / p.poles : p.f1 + (p.poles * (p.n2 - p.n1)) / 240,
    ],
  ],
};
