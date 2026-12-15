/**
 * Sổ đăng ký các dạng phiếu đổi số + hàm sinh bài.
 *
 *   dang/phan-1.ts   GOC (9 dạng) + 機械 ch1–4       (thợ C1)
 *   dang/phan-2.ts   機械 ch5–11                      (thợ C2)
 *
 * Màn Luyện tính chỉ nhập từ file này.
 */

import { DANG_PHAN_1 } from "./dang/phan-1";
import { DANG_PHAN_2 } from "./dang/phan-2";
import { chon5, chuSoPhieu, hatGiongMoi, Rng } from "./khung";
import type { BaiTinh, Dang } from "./kieu";

export type { BaiTinh, Dang, DeBai, Golden, LoiGiai, ThamSo } from "./kieu";
export { chamDapAn, dinhDang, fmtG } from "./khung";

/** Mọi dạng, theo thứ tự GOC rồi 機械 ch1 → ch11. */
export const TAT_CA_DANG: Dang[] = [...DANG_PHAN_1, ...DANG_PHAN_2];

export const dangTheoId = new Map(TAT_CA_DANG.map((d) => [d.id, d]));

/** Nhóm: "GOC" hoặc mã chương "KIKAI-3". */
export function nhomCuaDang(d: Dang): string {
  if (d.muc.startsWith("GOC")) return "GOC";
  const m = /^([A-Z]+-\d+)/.exec(d.muc);
  return m ? m[1]! : d.muc;
}

/** Các dạng của một mục sách ("KIKAI-1-3") hoặc một nhóm ("GOC", "KIKAI-3"). */
export function dangCua(mucHoacNhom: string): Dang[] {
  return TAT_CA_DANG.filter((d) => d.muc === mucHoacNhom || nhomCuaDang(d) === mucHoacNhom);
}

/**
 * Sinh một bài. `tracNghiem` = kèm 5 phương án (chỉ với đáp án số; dạng nào
 * không tạo đủ 5 phương án thì trả về bài không có phương án).
 * Gặp bộ tham số làm giai() ném lỗi hoặc ra số không hữu hạn thì bốc lại,
 * tối đa 20 lần.
 */
export function taoBai(dang: Dang, seed = hatGiongMoi(), tracNghiem = false): BaiTinh {
  let s = seed >>> 0;
  for (let lan = 0; lan < 20; lan++, s = (s + 0x9e3779b9) >>> 0) {
    try {
      const rng = new Rng(s);
      const thamSo = dang.tao(rng);
      const loiGiai = dang.giai(thamSo);
      if (typeof loiGiai.dapAn === "number" && !Number.isFinite(loiGiai.dapAn)) continue;
      const de = dang.de(thamSo);
      const bai: BaiTinh = { dang, seed: s, thamSo, de, loiGiai };
      if (tracNghiem && typeof loiGiai.dapAn === "number") {
        try {
          const { options, dung } = chon5(dang, thamSo, loiGiai.dapAn, new Rng(s ^ 0x5bd1e995), loiGiai.donVi);
          bai.phuongAn = { giaTri: options, dung, chuSo: chuSoPhieu(options, loiGiai.donVi) };
        } catch {
          /* không đủ phương án: để bài tự luận */
        }
      }
      return bai;
    } catch {
      /* tham số xấu, bốc lại */
    }
  }
  throw new Error(`${dang.id}: không sinh được bài sau 20 lần`);
}
