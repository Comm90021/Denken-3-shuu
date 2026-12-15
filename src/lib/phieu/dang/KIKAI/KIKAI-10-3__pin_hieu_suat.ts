import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundTo } from "../../khung";

/** Python in float nguyên là "2.0" (điện áp phóng 2.0 V). */
const pf = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));

function giai(p: ThamSo) {
  const ahD = p["id"] * p["td"];
  const ahC = p["ic"] * p["tc"];
  if (p["q"] === "ah") {
    const eff = ahD / ahC;
    return ketQua(
      eff,
      "",
      buoc("Hiệu suất ampe-giờ: η_Ah = Ah phóng / Ah nạp", `η_Ah = (${p["id"]} × ${p["td"]})/(${p["ic"]} × ${fmtG(p["tc"])})`, eff, ""),
    );
  }
  const whD = p["vd"] * ahD;
  const whC = p["vc"] * ahC;
  const eff = whD / whC;
  return ketQua(
    eff,
    "",
    buoc(
      "Điện năng phóng và nạp: Wh = V × Ah",
      `Wh phóng = ${fmtG(p["vd"])} × ${fmtG(ahD)} = ${fmtG(whD)}; Wh nạp = ${fmtG(p["vc"])} × ${fmtG(ahC)} = ${fmtG(whC)}`,
      whD,
      "Wh",
    ),
    buoc("Hiệu suất watt-giờ: η_Wh = Wh phóng / Wh nạp", `η_Wh = ${fmtG(whD)}/${fmtG(whC)}`, eff, ""),
  );
}

export const DANG: Dang = {
  id: "KIKAI-10-3.pin_hieu_suat",
  muc: "KIKAI-10-3",
  ten: "Hiệu suất ampe-giờ và watt-giờ của ắc quy",
  saiSo: 0.013,
  golden: [
    // 例題16: phóng 60 A × 4 h ở 1.9 V; nạp 50 A × 5.5 h ở 2.2 V.
    { thamSo: { q: "ah", vd: 1.9, id: 60, td: 4, vc: 2.2, ic: 50, tc: 5.5 }, dapAn: 0.87, nguon: "KIKAI_JP p.394 例題16 (アンペア時効率)" },
    { thamSo: { q: "wh", vd: 1.9, id: 60, td: 4, vc: 2.2, ic: 50, tc: 5.5 }, dapAn: 0.75, nguon: "KIKAI_JP p.394 例題16 (ワット時効率)" },
  ],
  tao(rng) {
    const boiMuoi = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    for (;;) {
      const vd = rng.choice([1.8, 1.9, 2.0]);
      const vc = rng.choice([2.1, 2.2, 2.3]);
      const idis = rng.choice(boiMuoi);
      const td = rng.choice([2, 3, 4, 5, 6, 8]);
      const ic = rng.choice(boiMuoi);
      const eta = rng.choice([0.8, 0.85, 0.9, 0.95]);
      const tc = roundTo(((idis * td) / eta / ic), 1);
      if (tc >= 2) {
        // thời gian nạp đủ dài để làm tròn 0.1 h không làm sai hiệu suất
        return { q: rng.choice(["ah", "wh"]), vd, id: idis, td, vc, ic, tc };
      }
    }
  },
  giai,
  de(p) {
    const { vd, vc, tc } = p as { vd: number; vc: number; tc: number };
    const idis = p["id"];
    const { td, ic } = p;
    const ja =
      `二次電池を平均電圧 ${pf(vd)} V，電流 ${idis} A で ${td} 時間放電した後，平均電圧 ${pf(vc)} V，` +
      `電流 ${ic} A で ${fmtG(tc)} 時間充電して元の状態に戻した。`;
    const vi =
      `Ắc quy phóng điện ở điện áp trung bình ${pf(vd)} V, dòng ${idis} A trong ${td} giờ, rồi nạp lại ` +
      `ở ${pf(vc)} V, dòng ${ic} A trong ${fmtG(tc)} giờ để về trạng thái ban đầu. `;
    if (p["q"] === "ah") return { ja: ja + "アンペア時効率", vi: vi + "Tính hiệu suất ampe-giờ." };
    return { ja: ja + "ワット時効率", vi: vi + "Tính hiệu suất watt-giờ." };
  },
  loiSai: [
    ["Nhầm hiệu suất Wh với Ah (bỏ điện áp)", (p) => giai({ ...p, q: p["q"] === "ah" ? "wh" : "ah" }).dapAn as number],
    ["Lấy phần tổn hao 1 − η làm hiệu suất", (p) => 1 - (giai(p).dapAn as number)],
  ],
};
