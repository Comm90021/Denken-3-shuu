import type { Dang } from "../../kieu";
import { buoc, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "GOC-10.bien_doi",
  muc: "GOC-10",
  ten: "Chopper hạ áp và chỉnh lưu cầu một pha",
  saiSo: 0.001,
  golden: [
    { thamSo: { v: 200, on: 30, period: 50, q: "buck" }, dapAn: 120, nguon: "GOC-10 ví dụ" },
    { thamSo: { v: 100, q: "bridge" }, dapAn: 90.03, nguon: "GOC-10 ví dụ" },
  ],
  tao(rng) {
    const v = rng.randrange(80, 321, 5);
    if (rng.choice([true, false])) {
      const period = rng.randrange(40, 101, 5);
      return { v, on: rng.randint(Math.floor(period / 4), Math.floor((period * 3) / 4)), period, q: "buck" };
    }
    return { v, q: "bridge" };
  },
  giai(p) {
    const v = p.v;
    if (p.q === "buck") {
      const { on, period } = p;
      const duty = on / period;
      return ketQua(
        v * duty,
        "V",
        buoc("Tỉ số đóng", `D = ${on}/${period}`, duty),
        buoc("Điện áp trung bình (GOC-10)", `Vo = ${fmt5(duty)} × ${v}`, v * duty, "V"),
      );
    }
    const peak = Math.sqrt(2) * v;
    const avg = (2 * peak) / Math.PI;
    return ketQua(
      avg,
      "V",
      buoc("Đổi sang biên độ", `Vm = √2 × ${v}`, peak, "V"),
      buoc("Trung bình sin chỉnh lưu toàn sóng (GOC-10)", `Vd = 2 × ${fmt5(peak)}/π`, avg, "V"),
    );
  },
  de(p) {
    const v = p.v;
    if (p.q === "buck") {
      const { on, period } = p;
      return {
        ja: `理想的な降圧チョッパの直流入力電圧は ${v} V，スイッチのオン時間は ${on} μs，周期は ${period} μs である。定常状態における出力電圧の平均値`,
        vi: `Chopper hạ áp lý tưởng, vào ${v} V một chiều, đóng ${on} μs trong chu kỳ ${period} μs. Tính điện áp ra trung bình.`,
      };
    }
    return {
      ja: `理想ダイオードで構成した単相全波ブリッジ整流回路に抵抗負荷を接続し，実効値 ${v} V の正弦波電圧を加える。負荷電圧の平均値`,
      vi: `Cầu diode một pha lý tưởng cấp tải thuần trở từ nguồn sin ${v} V hiệu dụng. Tính điện áp tải trung bình.`,
    };
  },
  loiSai: [
    ["Dùng thời gian ngắt hoặc nhầm giá trị hiệu dụng", (p) => (p.q === "buck" ? (p.v * p.on) / (p.period - p.on) : p.v)],
  ],
};

import { fmtG } from "../../khung";
const fmt5 = (x: number) => fmtG(x, 5);
