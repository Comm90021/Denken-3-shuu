import { useEffect, useState } from "react";

import type { Settings } from "../../lib/types";

/** Người dùng bật "giảm chuyển động" ở hệ điều hành. */
export function giamChuyenDong(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/** Pháo giấy và hoạt hình có được phép không (cài đặt + hệ điều hành). */
export function choPhepHieuUng(s: Settings | undefined): boolean {
  return s?.hieuUng !== false && !giamChuyenDong();
}

export function useGiamChuyenDong(): boolean {
  const [v, setV] = useState(giamChuyenDong);
  useEffect(() => {
    const m = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!m) return;
    const f = () => setV(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return v;
}
