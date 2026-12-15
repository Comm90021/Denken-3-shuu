import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

function giai(p: ThamSo) {
  const qm3 = p["q_min"] / 60; // đổi m³/min sang m³/s
  const power = (((qm3 * p["p"]) / 1000) * p["k"]) / p["eta"];
  return ketQua(
    power,
    "kW",
    buoc("Đổi lưu lượng sang m³/s", `Q = ${p["q_min"]}/60`, qm3, "m³/s"),
    buoc("Công suất động cơ P = Q·p·K/(1000·η), p tính Pa", `P = ${fmtG(qm3)} × ${p["p"]} × ${p["k"]}/(1000 × ${p["eta"]})`, power, "kW"),
  );
}

export const DANG: Dang = {
  id: "KIKAI-8-2.quat_gio",
  muc: "KIKAI-8-2",
  ten: "Công suất động cơ quạt gió",
  saiSo: 0.01,
  golden: [{ thamSo: { q_min: 600, p: 1500, eta: 0.6, k: 1.2 }, dapAn: 30, nguon: "KIKAI_JP p.320 例題12" }],
  tao(rng) {
    return {
      q_min: rng.randrange(60, 1201, 60),
      p: rng.randrange(500, 2501, 100),
      eta: rng.choice([0.5, 0.6, 0.7, 0.8]),
      k: rng.choice([1.1, 1.2]),
    };
  },
  giai,
  de(p) {
    return {
      ja:
        `ビル空調用の送風機で，風量 ${p["q_min"]} m³/min，風圧 ${p["p"]} Pa の空気を送り出す。` +
        `送風機効率は ${p["eta"]}，設計製作上の余裕係数は ${p["k"]} とする。送風機用電動機の所要出力`,
      vi:
        `Quạt gió thổi ${p["q_min"]} m³/phút, áp suất ${p["p"]} Pa. Hiệu suất quạt η = ${p["eta"]}, ` +
        `hệ số dự phòng K = ${p["k"]}. Tính công suất động cơ [kW].`,
    };
  },
  loiSai: [
    ["Quên đổi Pa sang kPa (không chia 1000)", (p) => (giai(p).dapAn as number) * 1000],
    ["Bỏ hệ số dự phòng K", (p) => (giai(p).dapAn as number) / p["k"]],
    ["Dùng m³/min trực tiếp làm m³/s", (p) => (giai(p).dapAn as number) * 60],
  ],
};
