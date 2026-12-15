import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

/** Nhiệt cần đưa vào, kJ. */
function nangLuong(p: ThamSo): number {
  return p["m"] * (p["c"] * (p["t2"] - p["t1"]) + p["L"]);
}

function giai(p: ThamSo) {
  const q = p["q"];
  const heatKj = nangLuong(p);
  const stepQ = buoc(
    "Nhiệt cần đưa vào: cảm nhiệt và nhiệt nóng chảy (nếu có)",
    `Q = m·(c·(t₂ − t₁) + L) = ${p["m"]} × (${p["c"]} × (${p["t2"]} − ${p["t1"]}) + ${p["L"]})`,
    heatKj / 1000,
    "MJ",
  );
  if (q === "heat") return ketQua(heatKj / 1000, "MJ", stepQ);
  if (q === "power") {
    const power = heatKj / (3600 * p["eta"] * p["t"]);
    return ketQua(
      power,
      "kW",
      stepQ,
      buoc(
        "Công suất điện: đổi thời gian sang giây, chia hiệu suất",
        `P = Q/(3600·η·t) = ${fmtG(heatKj / 1000)} × 1000/(3600 × ${p["eta"]} × ${fmtG(p["t"])})`,
        power,
        "kW",
      ),
    );
  }
  const hours = heatKj / (3600 * p["eta"] * p["p"]);
  return ketQua(
    hours,
    "h",
    stepQ,
    buoc(
      "Thời gian đun: đổi kW sang kJ/s, đổi s sang h",
      `t = Q/(3600·η·P) = ${fmtG(heatKj / 1000)} × 1000/(3600 × ${p["eta"]} × ${p["p"]})`,
      hours,
      "h",
    ),
  );
}

function saiHieuSuat(p: ThamSo): number {
  return p["q"] !== "heat" ? (giai({ ...p, eta: 1 }).dapAn as number) : nangLuong(p);
}

function saiDonViThoiGian(p: ThamSo): number {
  if (p["q"] === "power") return (giai(p).dapAn as number) / 60; // đổi phút thành giờ nhầm
  if (p["q"] === "time") return (giai(p).dapAn as number) * 60;
  return nangLuong({ ...p, L: p["L"] === 0 ? 2260 : 0 }) / 1000; // nhầm nhiệt hóa hơi hoặc bỏ nhiệt nóng chảy
}

function saiKhoiLuong(p: ThamSo): number {
  return giai({ ...p, m: p["m"] / 1000 }).dapAn as number; // nhầm tấn với kg
}

export const DANG: Dang = {
  id: "KIKAI-7-3.nung_nong",
  muc: "KIKAI-7-3",
  ten: "Nung nóng, nung chảy và đun nước bằng điện",
  saiSo: 0.01,
  golden: [
    { thamSo: { q: "power", m: 500, c: 0.67, t1: 15, t2: 1535, L: 314, eta: 0.8, t: 20 / 60 }, dapAn: 694, nguon: "KIKAI_JP p.289 例題12" },
    { thamSo: { q: "heat", m: 1000, c: 0.67, t1: 20, t2: 1535, L: 314, eta: 0.75, t: 40 / 60 }, dapAn: 1330, nguon: "KIKAI_JP p.289 例題13 (a)" },
    { thamSo: { q: "power", m: 1000, c: 0.67, t1: 20, t2: 1535, L: 314, eta: 0.75, t: 40 / 60 }, dapAn: 738, nguon: "KIKAI_JP p.289 例題13 (b)" },
    { thamSo: { q: "time", m: 370, c: 4.18, t1: 20, t2: 90, L: 0, eta: 0.9, p: 4.44 }, dapAn: 7.53, nguon: "KIKAI_JP p.307 例題30 (a)" },
  ],
  tao(rng) {
    const q = rng.choice(["power", "time", "heat"]);
    let m: number, c: number, t1: number, t2: number, L: number;
    if (q !== "time" && rng.random() < 0.5) {
      // Kim loại nung chảy: lấy nhiệt dung và nhiệt nóng chảy của thép như 例題12–13.
      m = rng.randrange(100, 2001, 100);
      c = 0.67;
      t1 = rng.choice([15, 20, 25]);
      t2 = 1535;
      L = 314;
    } else {
      // Nước đun: 例題30, không có nhiệt nóng chảy.
      m = rng.randrange(100, 501, 10);
      c = 4.18;
      t1 = rng.choice([10, 15, 20]);
      t2 = rng.choice([80, 85, 90]);
      L = 0;
    }
    const eta = rng.choice([0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9]);
    const p: ThamSo = { q, m, c, t1, t2, L, eta };
    if (q === "time") p["p"] = rng.choice([2, 3, 4, 4.44, 6]);
    else p["t"] = rng.choice([0.5, 1, 2, 4, 8]);
    return p;
  },
  giai,
  de(p) {
    const q = p["q"];
    const { m, t1, t2, L, eta } = p;
    let ja: string;
    let vi: string;
    if (L) {
      ja =
        `質量 ${m} kg の鋳鋼を，初温 ${t1} °C から ${t2} °C（融点）まで加熱し，完全に融解させる。` +
        `鋳鋼の比熱は ${p["c"]} kJ/(kg·K)，融解潜熱は ${L} kJ/kg とする。`;
      vi =
        `Nung ${m} kg thép từ ${t1} °C đến ${t2} °C (điểm nóng chảy) rồi nóng chảy hoàn toàn. ` +
        `Thép có c = ${p["c"]} kJ/(kg·K), nhiệt nóng chảy L = ${L} kJ/kg.`;
    } else {
      ja = `水 ${m} kg を ${t1} °C から ${t2} °C まで加熱する。水の比熱は ${p["c"]} kJ/(kg·K) とする。`;
      vi = `Đun ${m} kg nước từ ${t1} °C đến ${t2} °C. Nhiệt dung riêng của nước c = ${p["c"]} kJ/(kg·K).`;
    }
    if (q === "heat") {
      return { ja: ja + "必要な理論熱量（炉効率は考えない）", vi: vi + " Tính nhiệt lượng lý thuyết cần cung cấp [MJ], bỏ qua tổn thất." };
    }
    if (q === "power") {
      return {
        ja: ja + `効率 ${eta} の電気炉で ${fmtG(p["t"] * 60)} 分間に加熱するための所要電力`,
        vi: vi + ` Lò điện hiệu suất η = ${eta}, thời gian gia nhiệt ${fmtG(p["t"] * 60)} phút. Tính công suất điện cần [kW].`,
      };
    }
    return {
      ja: ja + `総合効率 ${eta} の電熱器の容量 ${p["p"]} kW で加熱するのに必要な時間`,
      vi: vi + ` Thiết bị có công suất ${p["p"]} kW, hiệu suất tổng η = ${eta}. Tính thời gian cần [h].`,
    };
  },
  loiSai: [
    ["Quên hiệu suất η, hoặc quên đổi MJ sang kJ", saiHieuSuat],
    ["Đổi nhầm đơn vị thời gian, hoặc bỏ/cộng nhầm nhiệt nóng chảy", saiDonViThoiGian],
    ["Nhầm đơn vị khối lượng (tấn thay cho kg)", saiKhoiLuong],
  ],
};
