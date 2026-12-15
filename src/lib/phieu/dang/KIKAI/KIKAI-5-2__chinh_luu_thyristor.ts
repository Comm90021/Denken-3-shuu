import type { Dang, ThamSo } from "../../kieu";
import { buoc, degrees, fmtG, ketQua, radians, roundTo } from "../../khung";

const ID = "KIKAI-5-2.chinh_luu_thyristor";

function giai(p: ThamSo) {
  const q = p["q"];
  const v = p["v"];
  const single = p["kind"] === "single_r";
  const drop = 2 * (p["arm_drop"] ?? 0);
  if (q === "angle") {
    const vd = p["vd"];
    const c = single ? (2 * vd) / (0.9 * v) - 1 : (vd + drop) / (1.35 * v);
    const formula = single ? `2 × ${fmtG(vd)}/(0.9 × ${v}) − 1` : `(${fmtG(vd)} + ${drop})/(1.35 × ${v})`;
    const alpha = degrees(Math.acos(c));
    return ketQua(
      alpha,
      "°",
      buoc("Giải phương trình điện áp trung bình", `cos α = ${formula}`, c),
      buoc("Đổi góc kích sang độ", `α = arccos(${fmtG(c)})`, alpha, "°"),
    );
  }
  const alpha = p["alpha"];
  const angle = radians(alpha);
  if (q === "power") {
    const r = p["r"];
    // Hai nửa chu kỳ giống nhau, v(t) = √2 V sin θ khi α ≤ θ ≤ π.
    const rmsSq = v * v * (1 - angle / Math.PI + Math.sin(2 * angle) / (2 * Math.PI));
    return ketQua(
      rmsSq / r,
      "W",
      buoc(
        "Lấy trung bình bình phương điện áp trong cả chu kỳ",
        `V_rms² = V²[1 − α/π + sin(2α)/(2π)] = ${v}² × [1 − ${alpha}/180 + sin ${2 * alpha}°/(2π)]`,
        rmsSq,
        "V²",
      ),
      buoc("Công suất trên điện trở (GOC-02)", `P = V_rms²/R = ${fmtG(rmsSq)}/${r}`, rmsSq / r, "W"),
    );
  }
  const c = Math.cos(angle);
  let vd: number;
  let formula: string;
  if (single) {
    vd = (0.9 * v * (1 + c)) / 2;
    formula = `0.9 × ${v} × (1 + cos ${alpha}°)/2`;
  } else {
    vd = 1.35 * v * c - drop;
    formula = `1.35 × ${v} × cos ${alpha}° − ${drop}`;
  }
  const step = buoc("Điện áp chỉnh lưu trung bình (GOC-10)", `V_d = ${formula}`, vd, "V");
  if (q === "current") {
    const r = p["r"];
    return ketQua(vd / r, "A", step, buoc("Chia điện áp trung bình cho điện trở tải", `I_d = ${fmtG(vd)}/${r}`, vd / r, "A"));
  }
  return ketQua(vd, "V", step);
}

function saiHeSo(p: ThamSo): number {
  const q = p["q"];
  if (q === "angle") return radians(giai(p).dapAn as number);
  if (q === "power") {
    const vd = giai({ ...p, q: "voltage" }).dapAn as number;
    return vd ** 2 / p["r"];
  }
  if (p["kind"] === "single_r") return (giai(p).dapAn as number) / 2;
  // Dùng hệ số 0.9 của cầu một pha cho cầu ba pha (1.35), giữ nguyên sụt áp van.
  const drop = 2 * p["arm_drop"];
  const cosAlpha = ((giai(p).dapAn as number) + drop) / (1.35 * p["v"]);
  const wrong = 0.9 * p["v"] * cosAlpha - drop;
  return wrong > 0 ? wrong : NaN;
}

function saiGoc(p: ThamSo): number {
  const q = p["q"];
  if (q === "angle") return 180 - (giai(p).dapAn as number);
  if (q === "power") return 2 * (giai(p).dapAn as number);
  return giai({ ...p, alpha: p["kind"] === "single_r" ? 90 : 0 }).dapAn as number;
}

export const DANG: Dang = {
  id: ID,
  muc: "KIKAI-5-2",
  ten: "Góc kích và đại lượng tải của cầu chỉnh lưu thyristor",
  saiSo: 0.002,
  golden: [
    { thamSo: { kind: "single_r", q: "current", v: 100, alpha: 60, r: 10 }, dapAn: 6.75, nguon: "KIKAI_JP p.215 例題8" },
    { thamSo: { kind: "three_l", q: "voltage", v: 200, alpha: 30, arm_drop: 2 }, dapAn: 230, nguon: "KIKAI_JP p.216 例題9" },
  ],
  tao(rng) {
    const kind = rng.choice(["single_r", "three_l"]);
    const v = rng.randrange(100, 441, 20);
    const alpha = rng.choice([15, 30, 45, 60, 75]);
    const armDrop = kind === "three_l" ? rng.choice([0, 1, 2]) : 0;
    const q = kind === "single_r" ? rng.choice(["voltage", "angle", "power", "current"]) : rng.choice(["voltage", "angle"]);
    const params: ThamSo = { kind, q, v, alpha, arm_drop: armDrop, r: rng.randrange(5, 51, 5) };
    if (q === "angle") params["vd"] = roundTo(giai({ ...params, q: "voltage" }).dapAn as number, 2);
    return params;
  },
  giai,
  de(p) {
    const q = p["q"];
    const v = p["v"];
    let ja: string;
    let vi: string;
    if (p["kind"] === "single_r") {
      ja = `サイリスタを用いた単相全波ブリッジ整流回路に実効値 ${v} V の正弦波交流を入力する。`;
      vi = `Cầu thyristor toàn sóng một pha nhận điện áp AC hình sin ${v} V hiệu dụng.`;
      if (q === "current" || q === "power") {
        ja += `負荷は ${p["r"]} Ω の純抵抗である。`;
        vi += ` Tải thuần trở ${p["r"]} Ω.`;
      } else {
        ja += "負荷は純抵抗である。";
        vi += " Tải thuần trở.";
      }
      ja += "素子の電圧降下は無視する。";
      vi += " Bỏ qua sụt áp linh kiện.";
    } else {
      const drop = p["arm_drop"];
      ja =
        `三相全制御ブリッジ整流回路に線間実効値 ${v} V の正弦波交流を入力する。` +
        `直流側電流は連続で，1 アーム当たりの順方向電圧降下は ${drop} V とし，転流重なりは無視する。`;
      vi =
        `Cầu thyristor điều khiển hoàn toàn ba pha, điện áp dây AC hình sin ${v} V hiệu dụng. ` +
        `Dòng tải liên tục, sụt áp mỗi nhánh van ${drop} V, bỏ qua trùng dẫn.`;
    }
    if (q === "angle") {
      return {
        ja: ja + `直流側の平均電圧を ${fmtG(p["vd"])} V とするための制御角`,
        vi: vi + ` Tính góc kích để điện áp trung bình bằng ${fmtG(p["vd"])} V.`,
      };
    }
    const targets: Record<string, [string, string]> = {
      voltage: ["直流側平均電圧", "điện áp trung bình"],
      current: ["直流側平均電流", "dòng điện trung bình"],
      power: ["負荷の消費電力", "công suất tải"],
    };
    const [jp, vn] = targets[q]!;
    return { ja: ja + `制御角が ${p["alpha"]}° のときの${jp}`, vi: vi + ` Tính ${vn} ở góc kích ${p["alpha"]}°.` };
  },
  loiSai: [
    ["Nhầm hệ số mạch, radian với độ hoặc dùng điện áp trung bình để tính nhiệt", saiHeSo],
    ["Đo góc ở sai mốc, nhầm khoảng dẫn hoặc dùng điện áp đỉnh khi tính công suất", saiGoc],
  ],
};
