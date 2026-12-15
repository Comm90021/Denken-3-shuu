/**
 * Phần 1 của bộ dạng phiếu: GOC (9 dạng) + 機械 ch1–4 (17 dạng), theo thứ tự mục sách.
 * Thợ C1: mỗi dạng một file trong dang/GOC/ hoặc dang/KIKAI/.
 */
import type { Dang } from "../kieu";
import { DANG as D1 } from "./GOC/GOC-02__dien_tro";
import { DANG as D2 } from "./GOC/GOC-03__khe_ho";
import { DANG as D3 } from "./GOC/GOC-04__cam_ung";
import { DANG as D4 } from "./GOC/GOC-05__luc_tu";
import { DANG as D5 } from "./GOC/GOC-06__rl_rc";
import { DANG as D6 } from "./GOC/GOC-07__cong_suat_ac";
import { DANG as D7 } from "./GOC/GOC-08__ba_pha";
import { DANG as D8 } from "./GOC/GOC-09__cong_suat_co";
import { DANG as D9 } from "./GOC/GOC-10__bien_doi";
import { DANG as D10 } from "./KIKAI/KIKAI-1-1__quy_doi";
import { DANG as D11 } from "./KIKAI/KIKAI-1-2__ngan_mach";
import { DANG as D12 } from "./KIKAI/KIKAI-1-3__hieu_suat";
import { DANG as D13 } from "./KIKAI/KIKAI-1-4__chia_tai";
import { DANG as D14 } from "./KIKAI/KIKAI-1-4__vv";
import { DANG as D15 } from "./KIKAI/KIKAI-2-1__truot";
import { DANG as D16 } from "./KIKAI/KIKAI-2-2__dong_cong_suat";
import { DANG as D17 } from "./KIKAI/KIKAI-2-3__dien_tro_phu";
import { DANG as D18 } from "./KIKAI/KIKAI-2-4__tan_so_truot";
import { DANG as D19 } from "./KIKAI/KIKAI-2-5__khoi_dong";
import { DANG as D20 } from "./KIKAI/KIKAI-3-1__suc_dien_dong";
import { DANG as D21 } from "./KIKAI/KIKAI-3-3__may_phat";
import { DANG as D22 } from "./KIKAI/KIKAI-3-4__dong_co_mot_chieu";
import { DANG as D23 } from "./KIKAI/KIKAI-3-5__khoi_dong_dieu_ap";
import { DANG as D24 } from "./KIKAI/KIKAI-4-1__dong_bo_va_suc_dien_dong";
import { DANG as D25 } from "./KIKAI/KIKAI-4-2__may_phat_dong_bo";
import { DANG as D26 } from "./KIKAI/KIKAI-4-3__ti_so_ngan_mach";
import { DANG as D27 } from "./KIKAI/KIKAI-4-4__dong_co_dong_bo";

export const DANG_PHAN_1: Dang[] = [
  D1,
  D2,
  D3,
  D4,
  D5,
  D6,
  D7,
  D8,
  D9,
  D10,
  D11,
  D12,
  D13,
  D14,
  D15,
  D16,
  D17,
  D18,
  D19,
  D20,
  D21,
  D22,
  D23,
  D24,
  D25,
  D26,
  D27,
];
