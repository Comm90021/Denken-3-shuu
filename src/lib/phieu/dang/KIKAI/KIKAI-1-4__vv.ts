import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-1-4.vv",
  muc: "KIKAI-1-4",
  ten: "Dung lượng và mức sử dụng máy biến áp nối V–V",
  saiSo: 0.001,
  golden: [{ thamSo: { s: 500, q: "gain" }, dapAn: 232, nguon: "KIKAI_JP p.62 例題17 (2)" }],
  tao(rng) {
    return { s: rng.randrange(10, 501, 5), q: rng.choice(["vv", "util", "gain"]) };
  },
  giai(p) {
    const { s, q } = p;
    const vv = Math.sqrt(3) * s;
    const capacity = buoc("Dung lượng một tổ V–V (GOC-08)", `SV = √3 × ${s}`, vv, "kV·A");
    if (q === "vv") return ketQua(vv, "kV·A", capacity);
    if (q === "util") {
      const use = (100 * vv) / (2 * s);
      return ketQua(use, "%", capacity, buoc("Chia cho tổng dung lượng hai máy", `u = 100 × ${fmtG(vv, 5)}/(2 × ${s})`, use, "%"));
    }
    const extra = 2 * vv - 3 * s;
    return ketQua(extra, "kV·A", capacity, buoc("So sánh hai tổ V–V với một tổ Δ–Δ", `ΔS = 2 × ${fmtG(vv, 5)} − 3 × ${s}`, extra, "kV·A"));
  },
  de(p) {
    const { s, q } = p;
    const start = `定格容量 ${s} kV·A の同一単相変圧器`;
    if (q === "gain") {
      return {
        ja: start + " 3 台を Δ–Δ 結線 1 バンクで用いている。同一仕様の 1 台を追加し，V–V 結線 2 バンクとした場合の三相容量の増加分",
        vi: `Ba MBA một pha ${s} kV·A ghép Δ–Δ. Bổ sung máy thứ tư giống hệt, ghép thành hai tổ V–V. Tính dung lượng ba pha tăng thêm.`,
      };
    }
    const ja = ({ vv: "得られる最大三相容量", util: "最大三相容量の 2 台の定格容量の合計に対する百分率" } as Record<string, string>)[q]!;
    const vi = (
      {
        vv: "dung lượng ba pha tối đa",
        util: "tỉ lệ phần trăm dung lượng ba pha tối đa trên tổng dung lượng định mức hai máy",
      } as Record<string, string>
    )[q]!;
    return { ja: start + ` 2 台を V–V 結線で用いる。このときの${ja}`, vi: `Hai MBA một pha giống nhau ${s} kV·A, nối V–V. Tính ${vi}.` };
  },
};
