import { addDays, daysBetween } from "./srs";
import type { AppData, ItemProgress } from "./types";

/** Dùng ngay sau khi chấm đúng. Cấp trong lịch sử cũng là cấp SAU khi chấm. */
export function danhDauTroGiup(p: ItemProgress, today: string): ItemProgress {
  const cuoi = p.history.at(-1);
  if (cuoi?.result !== "correct" || cuoi.lapLai) return p;
  return {
    ...p,
    srsLevel: 1,
    nextReview: addDays(today, 1),
    history: [...p.history.slice(0, -1), { ...cuoi, level: 1, troGiup: true }],
  };
}

function nhom(lan = 0, tuLamDung = 0) {
  return { lan, tuLamDung, duDuLieu: lan >= 5 };
}

/** Tính trên lịch sử còn lưu của từng câu và bộ đếm tích luỹ của từng dạng. */
export function tinhTuLam(data: AppData, today: string) {
  const cauHoi = { "1–2": nhom(), "3–6": nhom(), "≥7": nhom() };
  let troGiup = 0;
  for (const p of Object.values(data.progress)) {
    let truoc: string | undefined;
    for (const e of p.history) {
      if (e.lapLai || e.date > today) continue;
      // Lượt cũ vẫn cho biết lần ôn trước cách bao lâu, dù chưa biết có xem gợi ý.
      const cach = truoc ? daysBetween(truoc, e.date) : 0;
      truoc = e.date;
      // Sổ v7 đọc thẳng từ kho Android có thể chưa qua normalise.
      if (!data.batDauTuLam || e.date < data.batDauTuLam) continue;
      if (e.troGiup) troGiup++;
      if (cach < 1) continue;
      const k = cach <= 2 ? "1–2" : cach <= 6 ? "3–6" : "≥7";
      const n = cauHoi[k];
      cauHoi[k] = nhom(n.lan + 1, n.tuLamDung + Number(e.result === "correct" && !e.troGiup));
    }
  }

  const tinh = { lamLai1: nhom(), lamLai7: nhom() };
  for (const d of Object.values(data.luyenTinh)) {
    troGiup += d.moGoiY ?? 0;
    for (const k of ["lamLai1", "lamLai7"] as const) {
      const cap = d[k];
      if (cap) tinh[k] = nhom(tinh[k].lan + cap[0], tinh[k].tuLamDung + cap[1]);
    }
  }
  return { cauHoi, ...tinh, troGiup };
}
