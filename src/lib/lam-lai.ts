import { addDays } from "./srs";
import type { AppData, LuyenTinhDang } from "./types";

/** Chỉ lần tự làm đúng khi đã đến hẹn mới đưa dạng này sang chặng kế. */
export function ghiLuotTinh(
  cu: LuyenTinhDang | undefined,
  dung: boolean,
  coGoiY: boolean,
  ngay: string,
): LuyenTinhDang {
  const tuLam = dung && !coGoiY;
  const chuoi = tuLam ? (cu?.chuoi ?? 0) + 1 : 0;
  const moi: LuyenTinhDang = {
    ...cu,
    lam: (cu?.lam ?? 0) + 1,
    dung: (cu?.dung ?? 0) + Number(dung),
    lanCuoi: ngay,
    chuoi,
    chuoiMax: Math.max(cu?.chuoiMax ?? 0, chuoi),
  };
  if (tuLam) moi.tuLam = (cu?.tuLam ?? 0) + 1;
  if (coGoiY) {
    moi.moGoiY = (cu?.moGoiY ?? 0) + 1;
    if (dung) moi.dungGoiY = (cu?.dungGoiY ?? 0) + 1;
  }

  const laLamLai = cu?.henLamLai !== undefined && cu.henLamLai <= ngay;
  if (laLamLai) {
    // Ghi vào chặng vừa làm trước khi đặt lịch mới, kể cả khi làm sai.
    const k = cu.chang === 2 ? "lamLai7" : "lamLai1";
    const [lan, dat] = cu[k] ?? [0, 0];
    moi[k] = [lan + 1, dat + Number(tuLam)];
  }

  if (!tuLam) {
    moi.henLamLai = addDays(ngay, 1);
    moi.chang = 1;
  } else if (laLamLai) {
    if (cu.chang === 2) {
      delete moi.henLamLai;
      delete moi.chang;
    } else {
      moi.henLamLai = addDays(ngay, 7);
      moi.chang = 2;
    }
  }
  return moi;
}

export function canLamLai(data: AppData, ngay: string): string[] {
  return Object.entries(data.luyenTinh)
    .filter(([, d]) => d.henLamLai !== undefined && d.henLamLai <= ngay)
    .sort(([, a], [, b]) => a.henLamLai!.localeCompare(b.henLamLai!))
    .map(([id]) => id);
}
