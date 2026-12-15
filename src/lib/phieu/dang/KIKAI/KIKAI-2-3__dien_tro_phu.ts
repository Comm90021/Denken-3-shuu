import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, soDep } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-2-3.dien_tro_phu",
  muc: "KIKAI-2-3",
  ten: "Chuyển dịch tỉ lệ và điện trở phụ rotor",
  saiSo: 0.002,
  golden: [{ thamSo: { r: 0.05, s1: 0.03, s2: 1, factor: 1.2 }, dapAn: 1.34, nguon: "KIKAI_JP p.101 例題18 (a)(1)" }],
  tao(rng) {
    return { r: soDep(rng.uniform(0.04, 0.3), 2), s1: rng.randint(20, 60) / 1000, s2: rng.randint(10, 25) / 100, factor: 1 };
  },
  giai(p) {
    const { r, s1, s2, factor } = p;
    const reference = s1 * factor;
    const total = (r * s2) / reference;
    const added = total - r;
    const steps: string[] = [];
    if (factor !== 1) {
      steps.push(buoc("Quy về độ trượt ứng với cùng mô-men trước khi lắp R", `s′ = ${s1} × ${factor}`, reference));
    }
    steps.push(
      buoc("Dùng r₂/s không đổi theo chuyển dịch tỉ lệ", `Rtổng = ${r} × ${s2}/${fmtG(reference, 5)}`, total, "Ω"),
      buoc("Trừ điện trở sẵn có (GOC-02)", `Rphụ = ${fmtG(total, 5)} − ${r}`, added, "Ω"),
    );
    return ketQua(added, "Ω", ...steps);
  },
  de(p) {
    const { r, s1, s2, factor } = p;
    let ja = `巻線形三相誘導電動機の二次巻線抵抗は 1 相当たり ${r} Ω である。二次端子を短絡したとき，滑り ${fmtG(100 * s1, 4)} % で運転している。`;
    let vi = `Động cơ rotor dây quấn có điện trở ${r} Ω mỗi pha, chạy ở độ trượt ${fmtG(100 * s1, 4)}% khi ngắn mạch rotor.`;
    if (factor === 1) {
      ja += `電源電圧と周波数を一定に保ち，同じトルクを滑り ${fmtG(100 * s2, 4)} % で発生させるために必要な 1 相当たりの外部抵抗`;
      vi += ` Giữ điện áp, tần số và mô-men, chuyển đến độ trượt ${fmtG(100 * s2, 4)}%. Tính điện trở phụ mỗi pha.`;
    } else {
      ja += `抵抗追加前の低滑り域ではトルクは滑りに比例する。滑り ${fmtG(100 * s2, 4)} % でこのトルクの ${factor} 倍を得るための 1 相当たりの外部抵抗`;
      vi += ` Vùng trượt nhỏ trước khi thêm điện trở có mô-men tỉ lệ độ trượt. Tính điện trở phụ mỗi pha để đạt ${factor} lần mô-men ban đầu ở độ trượt ${fmtG(100 * s2, 4)}%.`;
    }
    return { ja, vi };
  },
  loiSai: [["Quên trừ điện trở sẵn có", (p) => (p.r * p.s2) / (p.s1 * p.factor)]],
};
