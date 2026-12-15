import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

/** Cột áp tổng (m): thực tế đã nhân hệ số dư, cộng tổn thất đường ống và đổi áp suất sang mét nước. */
function cotNuoc(p: ThamSo): number {
  return p["h"] * (1 + p["fx"]) + p["loss"] + p["pk"] / 9.8;
}

function giai(p: ThamSo) {
  const head = cotNuoc(p);
  const power = (9.8 * p["qm3"] * head * p["k"]) / p["eta"];
  return ketQua(
    power,
    "kW",
    buoc(
      "Cột áp tổng H (đổi áp suất kPa sang mét nước, cộng tổn thất)",
      `H = ${p["h"]}×(1 + ${p["fx"]}) + ${p["loss"]} + ${p["pk"]}/9.8`,
      head,
      "m",
    ),
    buoc(
      "Công suất điện P = 9.8·Q·H·K/η, Q tính m³/s",
      `P = 9.8 × ${fmtG(p["qm3"])} × ${fmtG(head)} × ${p["k"]}/${fmtG(p["eta"], 4)}`,
      power,
      "kW",
    ),
  );
}

export const DANG: Dang = {
  id: "KIKAI-8-2.bom",
  muc: "KIKAI-8-2",
  ten: "Công suất động cơ truyền động bơm nước",
  saiSo: 0.01,
  golden: [
    { thamSo: { qm3: 5 / 60, h: 10, loss: 0, pk: 0, fx: 0.05, k: 1.1, eta: 0.8 }, dapAn: 11.8, nguon: "KIKAI_JP p.319 例題8" },
    { thamSo: { qm3: 100 / 3600, h: 50, loss: 0.5, pk: 0, fx: 0, k: 1, eta: 0.74 * 0.92 }, dapAn: 20.2, nguon: "KIKAI_JP p.319 例題9" },
    { thamSo: { qm3: 0.1, h: 9, loss: 1, pk: 100, fx: 0, k: 1, eta: 0.7 }, dapAn: 28.3, nguon: "KIKAI_JP p.320 例題10" },
    { thamSo: { qm3: (1e6 * 0.06) / 3600 / 20, h: 12, loss: 0, pk: 0, fx: 0, k: 1.2, eta: 0.82 }, dapAn: 143, nguon: "KIKAI_JP p.320 例題11" },
  ],
  tao(rng) {
    return {
      qm3: rng.choice([0.02, 0.05, 0.1, 0.2, 0.5, 1.0]),
      h: rng.randrange(5, 101, 5),
      loss: rng.choice([0.5, 1, 2]),
      pk: rng.choice([50, 100, 150]),
      fx: rng.choice([0, 0.05]),
      k: rng.choice([1.05, 1.1, 1.2]),
      eta: rng.choice([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]),
    };
  },
  giai,
  de(p) {
    const qMin = p["qm3"] * 60;
    const tai: string[] = [];
    if (p["fx"]) tai.push("全揚程は実揚程の 1.05 倍とする");
    if (p["loss"]) tai.push(`損失水頭は ${p["loss"]} m`);
    if (p["pk"]) tai.push(`タンク内の圧力は ${p["pk"]} kPa`);
    const jaTai = tai.length ? tai.join("，") + "。" : "。";
    const viTai: string[] = [];
    if (p["fx"]) viTai.push("cột áp tổng bằng 1,05 lần cột áp thực tế");
    if (p["loss"]) viTai.push(`tổn thất đường ống ${p["loss"]} m`);
    if (p["pk"]) viTai.push(`áp suất bình chứa ${p["pk"]} kPa`);
    const viS = viTai.length ? viTai.join(", ") + ". " : "";
    return {
      ja:
        `毎分 ${fmtG(qMin, 4)} m³ の水を揚水するポンプを電動機で駆動する。実揚程 ${p["h"]} m，` +
        `${jaTai}ポンプ効率（総合効率）は ${fmtG(p["eta"], 3)}，余裕係数 K は ${p["k"]}，重力加速度 9.8 m/s² とする。` +
        `必要な電動機出力`,
      vi:
        `Bơm nước ${fmtG(qMin, 4)} m³/phút, cột áp thực tế ${p["h"]} m, ${viS}` +
        `Hiệu suất η = ${fmtG(p["eta"], 3)}, hệ số dự phòng K = ${p["k"]}, g = 9,8 m/s². ` +
        `Tính công suất động cơ [kW].`,
    };
  },
  loiSai: [
    ["Đổi nhầm m³/min thành m³/s (không chia 60)", (p) => (giai(p).dapAn as number) * 60],
    [
      "Bỏ tổn thất đường ống hoặc áp suất bình chứa khi tính cột áp",
      (p) => (9.8 * p["qm3"] * (p["h"] * (1 + p["fx"])) * p["k"]) / p["eta"],
    ],
    ["Đặt hiệu suất η ở tử số thay vì mẫu số", (p) => 9.8 * p["qm3"] * cotNuoc(p) * p["k"] * p["eta"]],
  ],
};
