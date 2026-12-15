import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

/** Python in float nguyên là "1.0" (nhiệt dung riêng c = 1.0). */
const pf = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));

function giai(p: ThamSo) {
  const { kw, dt, rho, c } = p as { kw: number; dt: number; rho: number; c: number };
  const heatKjMin = kw * 60;
  const flow = heatKjMin / (rho * c * dt);
  return ketQua(
    flow,
    "m³/min",
    buoc("Đổi công suất nhiệt sang kJ/min", `Q = ${fmtG(kw)} kW × 60 s`, heatKjMin, "kJ/min"),
    buoc(
      "Lưu lượng không khí từ Q = ρ·c·ΔT·V̇",
      `V̇ = Q/(ρ·c·ΔT) = ${fmtG(heatKjMin)}/(${pf(rho)} × ${pf(c)} × ${dt})`,
      flow,
      "m³/min",
    ),
  );
}

export const DANG: Dang = {
  id: "KIKAI-7-2.quat_thong_gio",
  muc: "KIKAI-7-2",
  ten: "Quạt thông gió thải nhiệt ra ngoài",
  saiSo: 0.01,
  golden: [
    { thamSo: { q: "flow", kw: 50, dt: 5, rho: 1.2, c: 1.0 }, dapAn: 500, nguon: "KIKAI_JP p.286 例題10" },
    { thamSo: { q: "flow", kw: (500 + 50) * (1 / 0.98 - 1), dt: 5, rho: 1.2, c: 1.0 }, dapAn: 112, nguon: "KIKAI_JP p.286 例題11" },
  ],
  tao(rng) {
    return { q: "flow", kw: rng.randrange(10, 201, 5), dt: rng.choice([3, 5, 8, 10]), rho: 1.2, c: 1.0 };
  },
  giai,
  de(p) {
    const { kw, dt, rho, c } = p as { kw: number; dt: number; rho: number; c: number };
    return {
      ja:
        `電気室で発生する熱量 ${fmtG(kw, 4)} kW を室外に排出するための換気扇の容量を求める。` +
        `吸排気の温度差は ${dt} °C，空気の密度は ${pf(rho)} kg/m³，比熱は ${pf(c)} kJ/(kg·K) とする。この換気扇の必要な容量`,
      vi:
        `Phòng điện thải ra ${fmtG(kw, 4)} kW nhiệt ra ngoài. Chênh lệch nhiệt độ khí vào và ra ${dt} °C, ` +
        `khối lượng riêng không khí ${pf(rho)} kg/m³, nhiệt dung riêng ${pf(c)} kJ/(kg·K). ` +
        `Tính lưu lượng quạt [m³/min].`,
    };
  },
  loiSai: [
    ["Quên đổi kW sang kJ/min (không nhân 60)", (p) => (giai(p).dapAn as number) / 60],
    ["Nhân ΔT thay vì chia", (p) => (giai(p).dapAn as number) * p["dt"] ** 2],
    ["Quên khối lượng riêng của không khí", (p) => giai({ ...p, rho: 1.0 }).dapAn as number],
  ],
};
