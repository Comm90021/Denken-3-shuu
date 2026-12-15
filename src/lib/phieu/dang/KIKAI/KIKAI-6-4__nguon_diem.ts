import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

function giai(p: ThamSo) {
  const q = p["q"];
  if (q === "flux") {
    const i = p["i"];
    return ketQua(
      4 * Math.PI * i,
      "lm",
      buoc("Nguồn đều mọi hướng, góc khối toàn phần 4π sr", `F = 4π × I = 4π × ${i}`, 4 * Math.PI * i, "lm"),
    );
  }
  if (q === "mean") {
    const { f, w, s } = p as { f: number; w: number; s: number };
    const fluxTable = (f * w) / (4 * Math.PI);
    return ketQua(
      fluxTable / s,
      "lx",
      buoc("Quang thông rơi lên bàn tỉ lệ với góc khối", `F₁ = F·ω/(4π) = ${f} × ${w}/(4π)`, fluxTable, "lm"),
      buoc("Độ rọi trung bình bằng quang thông chia diện tích", `E = F₁/S = ${fmtG(fluxTable)}/${s}`, fluxTable / s, "lx"),
    );
  }
  const { n, f, h, d } = p as { n: number; f: number; h: number; d: number };
  const intensity = f / (4 * Math.PI);
  const r2 = h * h + d * d;
  const eOne = (intensity * h) / r2 ** 1.5;
  return ketQua(
    n * eOne,
    "lx",
    buoc("Cường độ sáng của mỗi đèn đều mọi hướng", `I = F/(4π) = ${f}/(4π)`, intensity, "cd"),
    buoc(
      "Độ rọi ngang của một đèn, cosθ = h/r",
      `E₁ = I·cosθ/r² = I·h/r³ = ${fmtG(intensity)} × ${h}/(${h}² + ${d}²)^(3/2)`,
      eOne,
      "lx",
    ),
    buoc("Hai đèn trở lên chiếu cùng một điểm thì cộng độ rọi", `E = ${n} × E₁`, n * eOne, "lx"),
  );
}

function sai4pi(p: ThamSo): number {
  const q = p["q"];
  if (q === "flux") return p["i"]; // quên nhân 4π
  if (q === "mean") return (p["f"] * p["w"]) / p["s"];
  return giai({ ...p, f: 4 * Math.PI * p["f"] }).dapAn as number; // I = F thay vì F/(4π)
}

function saiCongThuc(p: ThamSo): number {
  const q = p["q"];
  if (q === "flux") return 2 * Math.PI * p["i"]; // dùng 2π thay 4π
  if (q === "mean") return (p["f"] * p["w"]) / (4 * Math.PI); // quên chia diện tích
  return (p["n"] * (p["f"] / (4 * Math.PI)) * p["h"]) / (p["h"] ** 2 + p["d"] ** 2); // quên lũy thừa 3/2 của r
}

function saiSoLuong(p: ThamSo): number {
  const q = p["q"];
  if (q === "flux") return p["i"] / (4 * Math.PI); // chia thay vì nhân 4π
  if (q === "mean") return p["f"] / p["s"]; // quên góc khối
  return (giai(p).dapAn as number) / p["n"]; // chỉ tính một đèn
}

export const DANG: Dang = {
  id: "KIKAI-6-4.nguon_diem",
  muc: "KIKAI-6-4",
  ten: "Độ rọi của nguồn sáng điểm và quang thông",
  saiSo: 0.01,
  golden: [
    { thamSo: { q: "flux", i: 200 }, dapAn: 2510, nguon: "KIKAI_JP p.259 例題12" },
    { thamSo: { q: "mean", f: 1500, w: 0.74, s: 2 }, dapAn: 44, nguon: "KIKAI_JP p.261 例題16" },
    { thamSo: { q: "illum", n: 4, f: 5000, h: 5, d: 5 }, dapAn: 22.5, nguon: "KIKAI_JP p.261 例題18" },
  ],
  tao(rng) {
    const q = rng.choice(["flux", "mean", "illum"]);
    if (q === "flux") return { q, i: rng.randrange(100, 5001, 50) };
    if (q === "mean") {
      return {
        q,
        f: rng.randrange(500, 5001, 100),
        w: rng.choice([0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.5]),
        s: rng.choice([2, 4, 5, 8, 10]),
      };
    }
    return {
      q,
      n: rng.choice([2, 3, 4, 6]),
      f: rng.randrange(5000, 20001, 500),
      h: rng.randrange(2, 13),
      d: rng.randrange(1, 11),
    };
  },
  giai,
  de(p) {
    const q = p["q"];
    if (q === "flux") {
      const i = p["i"];
      return {
        ja: `点光源の平均球面光度が ${i} cd である。この光源の全光束`,
        vi: `Nguồn điểm có cường độ sáng trung bình cầu ${i} cd. Tính quang thông toàn phần [lm].`,
      };
    }
    if (q === "mean") {
      const { f, w, s } = p;
      return {
        ja:
          `全光束 ${f} lm で均等放射する電球が，面積 ${s} m² の円形テーブルの中心の真上に取り付けられている。` +
          `電球からテーブル面を見た立体角は ${w} sr である。テーブル面の平均照度`,
        vi:
          `Bóng đèn đẳng hướng có quang thông ${f} lm được treo ngay trên tâm bàn tròn diện tích ${s} m². ` +
          `Từ bóng nhìn bàn có góc khối ${w} sr. Tính độ rọi trung bình của mặt bàn [lx].`,
      };
    }
    const { n, f, h, d } = p;
    return {
      ja:
        `全光束 ${f} lm の均等放射光源が ${n} 個，床面から高さ ${h} m の天井に，点 O の周りに対称に取り付けられている。` +
        `各光源の真下から点 O までの水平距離は ${d} m である。点 O の水平面照度`,
      vi:
        `Có ${n} bóng đẳng hướng, mỗi bóng quang thông ${f} lm, treo ở độ cao ${h} m, đặt đối xứng quanh điểm O. ` +
        `Khoảng cách ngang từ chân mỗi đèn đến O là ${d} m. Tính độ rọi ngang tại O [lx].`,
    };
  },
  loiSai: [
    ["Quên hoặc nhầm hệ số 4π của góc khối", sai4pi],
    ["Thiếu thừa số trong công thức (2π, diện tích, lũy thừa của r)", saiCongThuc],
    ["Nhầm đồng thời cộng nhiều nguồn hoặc góc khối", saiSoLuong],
  ],
};
