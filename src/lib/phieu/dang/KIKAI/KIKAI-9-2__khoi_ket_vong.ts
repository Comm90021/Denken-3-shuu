import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

function giai(p: ThamSo) {
  if (p["q"] === "k") {
    const n = p["ratio"];
    const k = n - 1;
    return ketQua(
      k,
      "",
      buoc("Hằng số thời gian vòng kín với hồi tiếp đơn vị là T′ = T/(1 + K)", `1 + K = T/T′ = ${n}`, n, ""),
      buoc("Giải K", `K = ${n} − 1`, k, ""),
    );
  }
  const { a, r, ks, vr } = p;
  const vp = (a * vr) / (1 + (a * ks) / r);
  const il = vp / r;
  return ketQua(
    il,
    "A",
    buoc("Vòng hồi tiếp: v_p = A(v_r − k_s·v_p/R)", `v_p = ${a} × (${vr} − ${fmtG(ks)} × v_p/${r})`, vp, "V"),
    buoc("Dòng tải từ điện áp ra", `i_L = v_p/R = ${fmtG(vp)}/${r}`, il, "A"),
  );
}

function sai1(p: ThamSo): number {
  if (p["q"] === "k") return p["ratio"]; // quên trừ 1: lấy K = T/T′
  return (p["a"] * p["vr"]) / p["r"]; // bỏ hồi tiếp, dùng khâu hở
}

function sai2(p: ThamSo): number {
  if (p["q"] === "k") return 1 / (p["ratio"] - 1); // đảo K
  return (p["a"] * p["vr"]) / (p["r"] + p["a"] / p["ks"]); // đảo tỉ lệ cảm biến
}

export const DANG: Dang = {
  id: "KIKAI-9-2.khoi_ket_vong",
  muc: "KIKAI-9-2",
  ten: "Hệ hồi tiếp: dòng tải và hằng số thời gian vòng kín",
  saiSo: 0.01,
  golden: [
    // 例題9: khuếch đại 90 V/V, tải 2 Ω, cảm biến 10 V ứng 50 A, vr = 8 V -> iL = 36 A.
    { thamSo: { q: "current", a: 90, r: 2, ks: 0.2, vr: 8 }, dapAn: 36, nguon: "KIKAI_JP p.357 例題9" },
    // 例題10: hồi tiếp đơn vị, T' = T/20 -> 1 + K = 20 -> K = 19.
    { thamSo: { q: "k", ratio: 20 }, dapAn: 19, nguon: "KIKAI_JP p.358 例題10" },
  ],
  tao(rng) {
    if (rng.random() < 0.5) return { q: "k", ratio: rng.choice([5, 10, 20, 25]) };
    return {
      q: "current",
      a: rng.randrange(20, 201, 10),
      r: rng.choice([1, 2, 4, 5, 10]),
      ks: rng.choice([0.05, 0.1, 0.2, 0.25]),
      vr: rng.choice([2, 4, 5, 6, 8, 10, 12]),
    };
  },
  giai,
  de(p) {
    if (p["q"] === "k") {
      const n = p["ratio"];
      return {
        ja:
          `理想的な一次遅れ要素 G(s) = K/(1+Ts) に単位フィードバックを施した制御系がある。` +
          `閉ループの時定数 T′ を開ループの時定数 T の 1/${n} にしたい。ゲイン K`,
        vi:
          `Khâu bậc 1 G(s) = K/(1 + Ts) có hồi tiếp đơn vị (hồi tiếp trực tiếp). ` +
          `Muốn hằng số thời gian vòng kín T′ bằng 1/${n} lần T của khâu hở, tìm K.`,
      };
    }
    const { a, r, ks, vr } = p;
    return {
      ja:
        `増幅器の入力電圧 1 V 当たりの出力電圧は ${a} V である。負荷は抵抗 ${r} Ω である。` +
        `電流検出器は負荷電流 1 A 当たり ${fmtG(ks)} V を出力し，その電圧を目標値電圧 ${vr} V から` +
        "減算して増幅器へ入力する。このとき負荷に流れる電流 i_L",
      vi:
        `Bộ khuếch đại có điện áp ra ${a} V trên mỗi 1 V vào. Tải là điện trở ${r} Ω. ` +
        `Cảm biến dòng cho ${fmtG(ks)} V trên mỗi A của dòng tải; điện áp này bị trừ khỏi điện áp đặt ` +
        `${vr} V rồi đưa vào khuếch đại. Tính dòng tải i_L [A].`,
    };
  },
  loiSai: [
    ["Quên hồi tiếp, hoặc quên trừ 1 trong (1 + K)", sai1],
    ["Đảo hệ số cảm biến, hoặc đảo K", sai2],
  ],
};
