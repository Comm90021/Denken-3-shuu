import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

/** Python in float nguyên là "1.0" (công suất điện 1.0 kW). */
const pf = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));

function giai(p: ThamSo) {
  const heat = p["m"] * p["c"] * (p["t2"] - p["t1"]); // kJ
  const work = 3600 * p["p"] * p["t"]; // kJ
  const cop = heat / work;
  return ketQua(
    cop,
    "",
    buoc("Nhiệt nước nhận được", `Q = m·c·(t₂ − t₁) = ${p["m"]} × ${p["c"]} × (${p["t2"]} − ${p["t1"]})`, heat, "kJ"),
    buoc("Điện năng tiêu thụ đổi sang kJ (1 kWh = 3600 kJ)", `W = 3600·P·t = 3600 × ${pf(p["p"])} × ${p["t"]}`, work, "kJ"),
    buoc("Hệ số hiệu quả COP = Q/W (đã đổi đơn vị)", `COP = ${fmtG(heat)}/${fmtG(work)}`, cop, ""),
  );
}

export const DANG: Dang = {
  id: "KIKAI-7-5.hieu_qua_bom_nhiet",
  muc: "KIKAI-7-5",
  ten: "Hệ số hiệu quả (COP) của bơm nhiệt đun nước",
  saiSo: 0.01,
  golden: [{ thamSo: { m: 370, c: 4.18, t1: 20, t2: 90, p: 1.25, t: 6 }, dapAn: 4.01, nguon: "KIKAI_JP p.307 例題30 (b)" }],
  tao(rng) {
    // Bơm nhiệt có COP trong khoảng 2–6 (dưới 1 thì vô lý với bơm nhiệt).
    for (;;) {
      const t1 = rng.choice([10, 15, 20, 25]);
      const p: ThamSo = {
        m: rng.randrange(100, 401, 10),
        c: 4.18,
        t1,
        t2: t1 + rng.choice([40, 50, 60, 70, 80]),
        p: rng.choice([0.8, 1.0, 1.2, 1.25, 1.5]),
        t: rng.choice([2, 3, 4, 6]),
      };
      const cop = giai(p).dapAn as number;
      if (cop >= 2 && cop <= 6) return p;
    }
  },
  giai,
  de(p) {
    return {
      ja:
        `ヒートポンプ式電気給湯器で，水 ${p["m"]} kg を ${p["t1"]} °C から ${p["t2"]} °C まで加熱する。` +
        `水の比熱は ${p["c"]} kJ/(kg·K) とし，消費電力は ${pf(p["p"])} kW，運転時間は ${p["t"]} h である。` +
        `電力損と熱損失はないものとする。ヒートポンプユニットの成績係数(COP)`,
      vi:
        `Bơm nhiệt đun ${p["m"]} kg nước từ ${p["t1"]} °C lên ${p["t2"]} °C, c = ${p["c"]} kJ/(kg·K). ` +
        `Công suất điện ${pf(p["p"])} kW, chạy ${p["t"]} giờ, bỏ qua tổn thất điện và nhiệt. Tính hệ số hiệu quả COP.`,
    };
  },
  loiSai: [
    ["Đảo tỉ số: lấy điện năng chia nhiệt lượng", (p) => 1 / (giai(p).dapAn as number)],
    ["Đổi 1 kWh nhầm thành 1000 kJ", (p) => (giai(p).dapAn as number) * 3.6],
    ["Quên thời gian vận hành", (p) => (giai(p).dapAn as number) * p["t"]],
  ],
};
