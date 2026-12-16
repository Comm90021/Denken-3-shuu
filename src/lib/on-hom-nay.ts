/** Gợi ý trên Hôm nay và danh sách chữa lỗi dùng cùng một nguồn. */
import { items } from "./catalog";
import { HOC, buoiTiepTheo, timBuoi } from "./hoc";
import { toISO } from "./srs";
import type { AppData, CatalogItem, ThiThang } from "./types";

export function kyGanNhat(ds: ThiThang[], ngay: string): ThiThang | undefined {
  return ds
    .filter((k) => !k.daXoa && k.diem === null && k.den >= ngay)
    .sort((a, b) => a.tu.localeCompare(b.tu))[0];
}

/** Ưu tiên việc đang làm. Buổi cần học trước là gợi ý riêng, vẫn cho vào môn sắp thi. */
export function goiYBuoi(hs: AppData["hocSach"], dongHo: string | undefined, ky?: Pick<ThiThang, "mon">) {
  const dangChay = dongHo ? timBuoi(dongHo) : undefined;
  const ganDay = Object.keys(hs)
    .filter((ma) => timBuoi(ma))
    .sort((a, b) => hs[b]!.updatedAt.localeCompare(hs[a]!.updatedAt));
  const doDang = ganDay.find((ma) => !hs[ma]!.xong);
  const monGanDay = ganDay[0] ? timBuoi(ganDay[0])?.mon : undefined;
  const buoi = dangChay
    ?? (doDang ? timBuoi(doDang) : undefined)
    ?? (ky && buoiTiepTheo(hs, ky.mon))
    ?? (monGanDay && buoiTiepTheo(hs, monGanDay))
    ?? HOC.buoi.find((b) => !hs[b.ma]?.xong);
  const canTruoc = buoi?.canTruoc.find((b) => !hs[b.ma]?.xong && timBuoi(b.ma));
  return { buoi, tiepTuc: !!(dangChay || doDang), canTruoc };
}

/**
 * Lấy mỗi câu một lần, dù đã chữa lại đúng trong ngày hoặc sai cả hai ý.
 * Với đề thi, chỉ tính ý có đáp án chuẩn. Thời điểm làm đề được lưu theo UTC.
 */
export function loiHomNay(
  data: Pick<AppData, "progress" | "examResults">,
  ngay: string,
): CatalogItem[] {
  const loi = new Set<string>();
  for (const [id, bai] of Object.entries(data.progress)) {
    if (bai.history.some((lan) => lan.date === ngay && lan.result === "wrong")) loi.add(id);
  }
  for (const de of data.examResults) {
    if (toISO(new Date(de.takenAt)) !== ngay) continue;
    for (const mon of de.scores) {
      for (const cau of mon.answers ?? []) {
        if (cau.truth.some((dapAn, i) => dapAn != null && cau.picked[i] !== dapAn)) {
          loi.add(cau.id);
        }
      }
    }
  }
  return items.filter((b) => loi.has(b.id)).sort((a, b) =>
    Number(data.progress[b.id]?.status === "wrong") - Number(data.progress[a.id]?.status === "wrong"),
  );
}
