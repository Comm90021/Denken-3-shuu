/**
 * Lớp phủ vui: pháo giấy, toast "+XP", hộp thoại lên cấp. Gắn một lần ở App.
 *
 * Nghe `ngheChucMung` từ các màn khác, và TỰ phát hiện hai chuyện mà không màn
 * nào báo: lên cấp và hoàn thành nhiệm vụ (so cấp / số nhiệm vụ xong của lần
 * trước, giữ trong ref). Lần đầu có dữ liệu chỉ ghi nhớ, không chúc mừng — mở
 * app lên mà bị pháo giấy vì cấp đã cao từ trước thì kỳ.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Zap } from "lucide-react";

import "../../styles/vui.css";
import { datAmThanh, phatAm } from "../../lib/am-thanh";
import { t, t2 } from "../../lib/chu";
import { demNhiemVuXong, nhiemVuCuaNgay } from "../../lib/nhiem-vu";
import { todayISO } from "../../lib/srs";
import { tinhXp, XP_NHIEM_VU_DU } from "../../lib/xp";
import { ngheChucMung } from "../../lib/vui-bus";
import type { ChucMung } from "../../lib/vui-bus";
import type { Store } from "../../state/useStore";
import { choPhepHieuUng } from "./dung-chung";
import { taoPhaoGiay } from "./phao-giay";
import Volt from "./Volt";

interface Toast {
  id: number;
  xp?: number;
  tieuDe: string;
  noiDung?: string;
}

interface LenCap {
  cap: number;
  danhHieu: string;
}

const THOI_GIAN_TOAST = 3600;

export default function VuiHost({ store }: { store: Store }) {
  const data = store.data;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phao = useRef<ReturnType<typeof taoPhaoGiay> | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lenCap, setLenCap] = useState<LenCap | null>(null);
  const stt = useRef(0);

  // Cài đặt mới nhất cho các hàm gọi từ sự kiện (tránh đóng băng giá trị cũ).
  const caiDat = useRef(data?.settings);
  caiDat.current = data?.settings;

  const info = useMemo(() => (data ? tinhXp(data) : null), [data]);

  useEffect(() => {
    datAmThanh(data?.settings.amThanh !== false);
  }, [data?.settings.amThanh]);

  useEffect(() => {
    if (!canvasRef.current) return;
    phao.current = taoPhaoGiay(canvasRef.current);
    return () => phao.current?.dung();
  }, []);

  const hienToast = useCallback((c: { xp?: number; tieuDe?: string; noiDung?: string }) => {
    if (c.xp === undefined && !c.tieuDe && !c.noiDung) return;
    const id = ++stt.current;
    const toast: Toast = { id, xp: c.xp, tieuDe: c.tieuDe ?? "", noiDung: c.noiDung };
    setToasts((ds) => [...ds.slice(-3), toast]);
    window.setTimeout(() => setToasts((ds) => ds.filter((x) => x.id !== id)), THOI_GIAN_TOAST);
  }, []);

  const xuLy = useCallback(
    (c: ChucMung, daCoDialog = false) => {
      const hieuUng = choPhepHieuUng(caiDat.current);
      switch (c.loai) {
        case "tinh-sai":
          // An ủi nhẹ: không pháo giấy, không âm "vui".
          break;
        case "hieu":
          phatAm("ting");
          if (hieuUng) phao.current?.ban("nho");
          break;
        case "tinh-dung":
          phatAm("ting");
          if (hieuUng) phao.current?.ban("nho");
          break;
        case "het-chang":
          phatAm("chuong");
          break;
        case "len-cap":
          phatAm("fanfare");
          if (hieuUng) phao.current?.ban("cap");
          break;
        default:
          // buoi, thu-thach, nhiem-vu
          phatAm("hopAm");
          if (hieuUng) phao.current?.ban("lon");
      }
      if (!(c.loai === "len-cap" && daCoDialog)) hienToast(c);
    },
    [hienToast],
  );

  useEffect(() => ngheChucMung((c) => xuLy(c)), [xuLy]);

  // Phát hiện lên cấp và xong nhiệm vụ. null = chưa khởi tạo.
  const truoc = useRef<{ cap: number; ngay: string; nv: number } | null>(null);
  useEffect(() => {
    if (!data || !info) return;
    const ngay = todayISO();
    const nv = demNhiemVuXong(data, ngay);
    const cu = truoc.current;
    truoc.current = { cap: info.cap, ngay, nv };
    if (!cu) return;

    if (info.cap > cu.cap) {
      setLenCap({ cap: info.cap, danhHieu: info.danhHieu });
      xuLy({ loai: "len-cap" }, true);
    } else if (cu.ngay === ngay && nv > cu.nv) {
      const moi = nhiemVuCuaNgay(data, ngay).filter((n) => n.xong).length;
      xuLy({
        loai: "nhiem-vu",
        xp: moi === 3 ? XP_NHIEM_VU_DU : undefined,
        tieuDe: moi === 3 ? t("Đủ 3 nhiệm vụ hôm nay") : t("Xong một nhiệm vụ"),
        noiDung: t2("{n}/3 nhiệm vụ", { n: moi }),
      });
    }
  }, [data, info, xuLy]);

  return (
    <>
      <canvas ref={canvasRef} className="vui-phao" aria-hidden="true" />
      <div className="vui-toasts" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} className="vui-toast">
            <Zap className="vui-toast-ic" strokeWidth={2.2} />
            <div className="vui-toast-chu">
              <b>
                {x.xp !== undefined && `+${x.xp} XP`}
                {x.xp !== undefined && x.tieuDe && " · "}
                {x.tieuDe}
              </b>
              {x.noiDung && <span>{x.noiDung}</span>}
            </div>
          </div>
        ))}
      </div>
      {lenCap && (
        <div className="vui-nen" role="dialog" aria-modal="true" onClick={() => setLenCap(null)}>
          <div className="vui-hop vui-hop-cap" onClick={(e) => e.stopPropagation()}>
            <div className="vui-hop-volt">
              <Volt tamTrang="haoHung" size={96} />
            </div>
            <div className="vui-eyebrow">
              <Sparkles size={12} strokeWidth={2.2} /> {t("Lên cấp")}
            </div>
            <div className="vui-cap-so">Lv {lenCap.cap}</div>
            <div className="vui-cap-ten">{t(lenCap.danhHieu)}</div>
            <p className="vui-hop-nho">{t("Dòng điện học của bạn vừa mạnh thêm một bậc.")}</p>
            <button className="vui-nut vui-nut-chinh" autoFocus onClick={() => setLenCap(null)}>
              {t("Tuyệt!")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
