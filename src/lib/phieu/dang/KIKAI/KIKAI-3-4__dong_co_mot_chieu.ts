import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundHalfEven, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

function saiTiLe(p: ThamSo): number {
  const q = p.q;
  if (q === "eta") return 100 * (1 - p.loss / (p.v * p.i));
  if (q === "torque") return (dapAn(p) * 2 * Math.PI) / 60;
  if (q === "series_torque") return (p.t * p.i2) / p.i;
  if (q === "series_current") return p.i * p.ratio;
  if (q === "series_speed") return dapAn({ ...p, ratio: p.ratio ** 2 });
  if (p.flux !== 1) return dapAn({ ...p, flux: 1 / p.flux });
  if (p.v2 !== p.v) return dapAn({ ...p, v2: 2 * p.v - p.v2 });
  return dapAn({ ...p, i2: 2 * p.i - p.i2 });
}

function saiSutAp(p: ThamSo): number {
  const q = p.q;
  if (q === "eta" && !("r" in p)) return 100 * (1 - p.start / p.i);
  if (q === "series_current") return p.i / Math.sqrt(p.ratio);
  if (q === "series_speed") return p.n * Math.sqrt(p.ratio);
  if (q === "series_torque") return p.t * (p.i / p.i2) ** 2;
  if (q === "speed" && p.v2 !== p.v) return p.n; // Giữ nguyên E dù điện áp phần ứng đã đổi.
  if (q === "speed" && p.flux !== 1) return dapAn({ ...p, flux: 1 });
  return dapAn({ ...p, r: -p.r });
}

export const DANG: Dang = {
  id: "KIKAI-3-4.dong_co_mot_chieu",
  muc: "KIKAI-3-4",
  ten: "Tốc độ, mô-men và hiệu suất động cơ một chiều",
  saiSo: 0.013,
  golden: [
    { thamSo: { q: "speed", v: 220, i: 120, r: 0.098, n: 1480, v2: 220, i2: 0, flux: 1 }, dapAn: 1564, nguon: "KIKAI_JP p.149 例題14" },
    { thamSo: { q: "torque", v: 110, i: 20, r: 0.1, n: 1200 }, dapAn: 17, nguon: "KIKAI_JP p.150 例題16 (a)" },
    { thamSo: { q: "speed", v: 110, i: 20, r: 0.1, n: 1200, v2: 110, i2: 50, flux: 1.05 }, dapAn: 1110, nguon: "KIKAI_JP p.150 例題16 (b)" },
    { thamSo: { q: "series_torque", i: 40, i2: 20, t: 500 }, dapAn: 125, nguon: "KIKAI_JP p.161 練習問題9 (2)" },
    { thamSo: { q: "eta", v: 12, i: 1, start: 4, loss: 0 }, dapAn: 75, nguon: "KIKAI_JP p.160 練習問題6 (4)" },
  ],
  tao(rng) {
    const q = rng.choice(["speed", "torque", "series_current", "series_speed", "eta"]);
    const v = rng.randrange(150, 501, 10);
    const i = rng.randrange(20, 301, 10);
    const n = rng.randrange(900, 1701, 100);
    const drop = (v * rng.randint(4, 8)) / 100;
    const r = roundTo(drop / i, 6);
    if (q === "eta") return { q, v, i, r, loss: roundHalfEven((v * i * rng.randint(3, 8)) / 100) };
    if (q.startsWith("series")) {
      const ratio = rng.choice([0.36, 0.49, 0.64]);
      const e = v - i * r;
      return { q, v, i, r, n, ratio, t: roundTo((e * i) / ((2 * Math.PI * n) / 60), 2) };
    }
    if (q === "torque") return { q, v, i, r, n };
    const change = rng.choice(["load", "flux", "voltage"]);
    if (change === "load") return { q, v, i, r, n, v2: v, i2: i * rng.choice([0, 0.25, 1.75]), flux: 1 };
    if (change === "flux") {
      const flux = rng.choice([0.8, 0.85, 0.9]);
      return { q, v, i, r, n, v2: v, i2: i + 10, flux };
    }
    return { q, v, i, r, n, v2: v - 40, i2: i, flux: 1 };
  },
  giai(p) {
    const { q, i } = p;
    if (q === "series_torque") {
      const t = p.t * (p.i2 / i) ** 2;
      return ketQua(t, "N·m", buoc("Mạch từ chưa bão hòa, Φ ∝ I nên T ∝ I²", `T₂ = T₁(I₂/I₁)² = ${p.t} × (${p.i2}/${i})²`, t, "N·m"));
    }
    const v = p.v;
    if (q === "eta") {
      const r: number = "r" in p ? p.r : v / p.start;
      const e = v - i * r;
      const loss = p.loss;
      const out = e * i - loss;
      return ketQua(
        (100 * out) / (v * i),
        "%",
        buoc("Điện trở phần ứng", "start" in p ? `Rₐ = ${v}/${p.start}` : "Rₐ theo đề", r, "Ω"),
        buoc("Công suất cơ phát triển trừ tổn hao cơ", `P = (V − IₐRₐ)Iₐ − P_cơ = (${v} − ${i} × ${fmtG(r)}) × ${i} − ${loss}`, out, "W"),
        buoc("Chia công suất trục cho công suất điện vào (GOC-09)", `η = 100 × ${fmtG(out, 6)}/(${v} × ${i})`, (100 * out) / (v * i), "%"),
      );
    }
    if (q.startsWith("series")) {
      const i2 = i * Math.sqrt(p.ratio);
      const step = buoc("Mạch từ chưa bão hòa, Φ ∝ I nên T ∝ I²", `I₂ = I₁√(T₂/T₁) = ${i} × √${p.ratio}`, i2, "A");
      if (q === "series_current") return ketQua(i2, "A", step);
      const { r, n } = p;
      const n2 = roundHalfEven((((n * (v - i2 * r)) / (v - i * r)) * i) / i2);
      return ketQua(
        n2,
        "min⁻¹",
        step,
        buoc(
          "Tốc độ tỉ lệ với E/Φ, làm tròn đến vòng/phút",
          `N₂ ≈ ${n} × (${v} − ${fmtG(i2)} × ${fmtG(r)})/(${v} − ${i} × ${fmtG(r)}) × ${i}/${fmtG(i2)}`,
          n2,
          "min⁻¹",
        ),
      );
    }
    const { r, n } = p;
    const e = v - i * r;
    const step = buoc("Đổi điện áp cực thành sức phản điện động", `E₁ = V₁ − Iₐ₁Rₐ = ${v} − ${i} × ${fmtG(r)}`, e, "V");
    if (q === "torque") {
      const omega = (2 * Math.PI * n) / 60;
      return ketQua(
        (e * i) / omega,
        "N·m",
        step,
        buoc("Đổi tốc độ sang rad/s (GOC-09)", `ω = 2π × ${n}/60`, omega, "rad/s"),
        buoc("Mô-men điện từ", `T = E₁Iₐ₁/ω = ${fmtG(e, 6)} × ${i}/${fmtG(omega, 6)}`, (e * i) / omega, "N·m"),
      );
    }
    const { v2, i2, flux } = p;
    const e2 = v2 - i2 * r;
    const n2 = roundHalfEven((n * e2) / (e * flux));
    return ketQua(
      n2,
      "min⁻¹",
      step,
      buoc("Sức phản điện động ở chế độ mới", `E₂ = ${v2} − ${fmtG(i2)} × ${fmtG(r)}`, e2, "V"),
      buoc("Tốc độ tỉ lệ với E/Φ, làm tròn đến vòng/phút", `N₂ ≈ N₁(E₂/E₁)(Φ₁/Φ₂) = ${n} × ${fmtG(e2, 6)}/(${fmtG(e, 6)} × ${fmtG(flux)})`, n2, "min⁻¹"),
    );
  },
  de(p) {
    const { q, i } = p;
    if (q === "eta") {
      const { v, loss } = p;
      const extraJa = "start" in p ? `始動電流は ${p.start} A` : `電機子抵抗は ${fmtG(p.r)} Ω`;
      const extraVi = "start" in p ? `dòng khởi động ${p.start} A` : `Rₐ = ${fmtG(p.r)} Ω`;
      return {
        ja: `永久磁石界磁の直流電動機が定格電圧 ${v} V，定格電流 ${i} A で運転している。${extraJa}である。電機子銅損と機械損 ${loss} W だけを考えたときの効率`,
        vi: `Động cơ một chiều nam châm vĩnh cửu định mức ${v} V, ${i} A, ${extraVi}. Chỉ xét tổn hao đồng phần ứng và tổn hao cơ ${loss} W. Tính hiệu suất.`,
      };
    }
    if (q.startsWith("series")) {
      const ja = `直流直巻電動機が電流 ${i} A，トルク ${fmtG(p.t)} N·m で運転している。磁気飽和と機械損を無視する。`;
      const vi = `Động cơ nối tiếp chạy ở ${i} A, mô-men ${fmtG(p.t)} N·m. Bỏ qua bão hòa từ và tổn hao cơ.`;
      if (q === "series_torque") {
        return { ja: ja + `電流が ${p.i2} A になったときのトルク`, vi: vi + ` Tính mô-men khi dòng giảm còn ${p.i2} A.` };
      }
      const ratio = 100 * p.ratio;
      if (q === "series_current") {
        return { ja: ja + `トルクが初めの ${fmtG(ratio)} % になったときの電流`, vi: vi + ` Tính dòng khi mô-men còn ${fmtG(ratio)}% giá trị ban đầu.` };
      }
      const { v, r, n } = p;
      return {
        ja:
          ja +
          `初めの回転速度は ${n} min⁻¹，端子電圧は ${v} V，電機子と界磁の合計抵抗は ${fmtG(r)} Ω である。` +
          `端子電圧を一定とし，トルクが初めの ${fmtG(ratio)} % になったときの回転速度`,
        vi:
          vi +
          ` Tốc độ ban đầu ${n} vòng/phút, điện áp ${v} V, tổng trở thuần hai cuộn ${fmtG(r)} Ω. ` +
          `Giữ điện áp và tính tốc độ khi mô-men còn ${fmtG(ratio)}% giá trị ban đầu, làm tròn đến vòng/phút.`,
      };
    }
    const { v, r, n } = p;
    const ja = `他励直流電動機が電機子電圧 ${v} V，電機子電流 ${i} A，回転速度 ${n} min⁻¹ で運転している。電機子回路の抵抗は ${fmtG(r)} Ω である。`;
    const vi = `Động cơ một chiều kích từ độc lập chạy ở điện áp phần ứng ${v} V, dòng ${i} A và tốc độ ${n} vòng/phút. Rₐ = ${fmtG(r)} Ω.`;
    if (q === "torque") return { ja: ja + "このときの発生トルク", vi: vi + " Tính mô-men điện từ." };
    const { v2, i2 } = p;
    const flux = 100 * p.flux;
    return {
      ja: ja + `電機子電圧を ${v2} V，電機子電流を ${fmtG(i2)} A，界磁磁束を初めの ${fmtG(flux)} % としたときの回転速度`,
      vi:
        vi +
        ` Ở chế độ mới, điện áp phần ứng ${v2} V, dòng ${fmtG(i2)} A và từ thông bằng ${fmtG(flux)}% ban đầu. ` +
        "Tính tốc độ, làm tròn đến vòng/phút.",
    };
  },
  loiSai: [
    ["Nhầm quan hệ tỉ lệ, hệ số tốc độ góc hoặc bỏ tổn hao đồng", saiTiLe],
    ["Bỏ yếu tố điều khiển, đảo tỉ số hoặc cộng sụt áp phần ứng", saiSutAp],
  ],
};
