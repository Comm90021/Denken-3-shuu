import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, roundHalfEven } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-1-4.chia_tai",
  muc: "KIKAI-1-4",
  ten: "Chia tải khi hai máy biến áp chạy song song",
  saiSo: 0.001,
  golden: [
    { thamSo: { a: 30, b: 20, za: 5, zb: 10, q: "max", ohm: true }, dapAn: 45, nguon: "KIKAI_JP p.65 例題21 (4)" },
  ],
  tao(rng) {
    const a = rng.randrange(25, 301, 5);
    const b = rng.randrange(25, 301, 5);
    const za = rng.randint(30, 58) / 10;
    const zb = rng.randint(60, 85) / 10;
    return {
      a,
      b,
      za,
      zb,
      total: roundHalfEven(rng.uniform(0.45, 0.85) * (a + (b * za) / zb)),
      q: rng.choice(["max", "share"]),
      ohm: false,
    };
  },
  giai(p) {
    const { a, b, za, zb, ohm } = p;
    const [wa, wb] = ohm ? [1 / za, 1 / zb] : [a / za, b / zb];
    const fa = wa / (wa + wb);
    const fb = wb / (wa + wb);
    const expression = ohm ? `(1/${za})/(1/${za} + 1/${zb})` : `(${a}/${za})/(${a}/${za} + ${b}/${zb})`;
    const split = buoc("Chia tải nghịch với trở kháng trên cùng cơ sở", `S_A/S = ${expression}`, fa);
    if (p.q === "share") {
      const total = p.total;
      return ketQua(total * fa, "kV·A", split, buoc("Tải máy A", `S_A = ${total} × ${fmtG(fa, 5)}`, total * fa, "kV·A"));
    }
    const limitA = a / fa;
    const limitB = b / fb;
    const total = Math.min(limitA, limitB);
    return ketQua(
      total,
      "kV·A",
      split,
      buoc("Giới hạn tải tổng để hai máy không quá tải", `Smax = min(${a}/${fmtG(fa, 5)}, ${b}/${fmtG(fb, 5)})`, total, "kV·A"),
    );
  },
  de(p) {
    const { a, b, za, zb } = p;
    const u = p.ohm ? "Ω" : "%";
    const zJa = p.ohm ? "同一側の短絡インピーダンス" : "自己容量基準の百分率短絡インピーダンス";
    const zVi = p.ohm ? "trở kháng ngắn mạch quy về cùng phía" : "phần trăm trở kháng trên định mức riêng";
    const ja = `定格電圧，巻数比及び巻線抵抗と漏れリアクタンスの比が等しい変圧器 A，B を並行運転する。定格容量はそれぞれ ${a}，${b} kV·A，${zJa}はそれぞれ ${za}，${zb} ${u} である。`;
    const vi = `Hai MBA song song cùng điện áp định mức, tỉ số vòng dây và R/X. A: ${a} kV·A, ${za} ${u}. B: ${b} kV·A, ${zb} ${u}. Các giá trị ${u} là ${zVi}.`;
    if (p.q === "share") {
      const total = p.total;
      return { ja: ja + `総負荷 ${total} kV·A のときの A の分担容量`, vi: vi + ` Tổng tải ${total} kV·A. Tính phần A gánh.` };
    }
    return { ja: ja + "どちらも過負荷とならない最大総負荷", vi: vi + " Tính tổng tải tối đa khi cả hai máy đều không quá tải." };
  },
};
