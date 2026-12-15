import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

// p.113 例題22 giải thích tỉ số 1/a² của khởi động tự ngẫu.
// Phần này không có phương án số với nấc cụ thể; mẫu Y–Δ là chuẩn số của dạng.
export const DANG: Dang = {
  id: "KIKAI-2-5.khoi_dong",
  muc: "KIKAI-2-5",
  ten: "Khởi động Y–Δ và biến áp tự ngẫu",
  saiSo: 0.001,
  golden: [{ thamSo: { q: "ratio", kind: "star" }, dapAn: 1 / 3, nguon: "KIKAI_JP p.114 例題23 (5)" }],
  tao(rng) {
    const q = rng.choice(["i", "torque"]);
    return { q, kind: rng.choice(["star", "auto"]), tap: rng.randint(55, 80) / 100, base: rng.randrange(45, 601, 5) };
  },
  giai(p) {
    const { kind, q } = p;
    let k: number;
    let step: string;
    let factor: string;
    if (kind === "star") {
      k = 1 / Math.sqrt(3);
      step = buoc("Áp pha khi đấu Y so với Δ (GOC-08)", "k = 1/√3", k);
      factor = buoc("Dòng dây và mô-men đều giảm còn một phần ba", "r = (1/√3)²", k * k);
    } else {
      k = p.tap;
      step = buoc("Đổi tỉ số áp từ nấc đã cho", `a = 1/${k}`, 1 / k);
      const explanation = q === "i" ? "Dòng động cơ nhân k và khi quy về lưới nhân thêm k" : "Mô-men tỉ lệ bình phương điện áp";
      factor = buoc(explanation + " (KIKAI_JP p.113 例題22)", `r = 1/a² = ${k}²`, k * k);
    }
    const ratio = k * k;
    if (q === "ratio") return ketQua(ratio, "", step, factor);
    const base = p.base;
    const unit = q === "i" ? "A" : "N·m";
    return ketQua(base * ratio, unit, step, factor, buoc("Nhân với giá trị khi khởi động trực tiếp", `${base} × ${fmtG(ratio, 5)}`, base * ratio, unit));
  },
  de(p) {
    const { q, kind } = p;
    let ja = "三相かご形誘導電動機がある。";
    let vi = "Xét một động cơ cảm ứng ba pha rotor lồng sóc.";
    if (kind === "star") {
      ja += "通常は Δ 結線で運転し，Y–Δ 始動では始動時に Y 結線とする。";
      vi += " Vận hành nối Δ, lúc khởi động Y–Δ thì nối Y.";
    } else {
      const tap = 100 * p.tap;
      ja += `理想単巻変圧器の ${fmtG(tap, 3)} % タップで始動する。始動時の電流は電動機端子電圧に比例するものとする。`;
      vi += ` Dùng biến áp tự ngẫu lý tưởng nấc ${fmtG(tap, 3)}%. Giả sử dòng động cơ lúc khởi động tỉ lệ điện áp đầu cực.`;
    }
    if (q === "ratio") {
      return {
        ja: ja + "Y 始動時の線電流の Δ 直接始動時に対する比",
        vi: vi + " Tính tỉ số dòng dây khởi động Y so với khởi động trực tiếp Δ.",
      };
    }
    const base = p.base;
    const [a, b, unit] = q === "i" ? ["電源側の始動線電流", "dòng dây khởi động phía lưới", "A"] : ["始動トルク", "mô-men khởi động", "N·m"];
    const direct = kind === "star" ? "Δ 直接始動時" : "全電圧で直接始動した場合";
    return {
      ja: ja + `${direct}の${a}が ${base} ${unit} であるとき，上記の方法で始動した場合の${a}`,
      vi: vi + ` Khi khởi động trực tiếp, ${b} là ${base} ${unit}. Tính ${b} với phương pháp đã nêu.`,
    };
  },
  loiSai: [["Chỉ nhân tỉ số điện áp một lần", (p) => (p.base ?? 1) * (p.kind === "star" ? 1 / Math.sqrt(3) : p.tap)]],
};
