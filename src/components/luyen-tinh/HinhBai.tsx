/** Dải hình của bài giảng (mạch, đặc tính, giản đồ) ngay trên thẻ bài Luyện tính. */
import { useEffect, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { t, t2 } from "../../lib/chu";
import { moBaiGiang } from "../../lib/vui-bus";
import type { GhiChu } from "../../lib/hoc-types";

type Hinh = { src: string; alt: string };

// Nạp ghi-chu.json (~10 MB) đúng một lần cho cả phiên, bằng import() động để Vite tách chunk riêng.
let hinhHua: Promise<GhiChu[]> | null = null;
function napGhiChu(): Promise<GhiChu[]> {
  if (!hinhHua) {
    hinhHua = import("../../data/hoc/ghi-chu.json")
      .then((m) => m.default as unknown as GhiChu[])
      .catch((e) => {
        hinhHua = null; // cho phép thử lại lần sau
        throw e;
      });
  }
  return hinhHua;
}

const cacheHinh = new Map<string, Hinh[]>();

async function layHinh(maBai: string): Promise<Hinh[]> {
  const da = cacheHinh.get(maBai);
  if (da) return da;
  const ds = await napGhiChu();
  const bai = ds.find((g) => g.id === maBai);
  const kq: Hinh[] = [];
  if (bai) {
    const doc = new DOMParser().parseFromString(bai.html, "text/html");
    doc.querySelectorAll("img").forEach((im) => {
      const src = im.getAttribute("src");
      if (src) kq.push({ src, alt: im.getAttribute("alt") ?? "" });
    });
  }
  cacheHinh.set(maBai, kq);
  return kq;
}

export default function HinhBai({ maBai }: { maBai: string }) {
  const [tt, setTt] = useState<{ ma: string; hinh: Hinh[] | null; loi: boolean }>({ ma: maBai, hinh: null, loi: false });
  const [phong, setPhong] = useState<Hinh | null>(null);

  useEffect(() => {
    let huy = false;
    layHinh(maBai)
      .then((hinh) => !huy && setTt({ ma: maBai, hinh, loi: false }))
      .catch(() => !huy && setTt({ ma: maBai, hinh: null, loi: true }));
    return () => {
      huy = true;
    };
  }, [maBai]);

  useEffect(() => {
    if (!phong) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setPhong(null);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [phong]);

  const dung = tt.ma === maBai;
  const hinh = dung ? tt.hinh : null;
  const loi = dung && tt.loi;

  const nutMo = (
    <button type="button" className="btn xs ghost lt-hinh-mo" onClick={() => moBaiGiang(maBai)}>
      <BookOpen size={14} /> {t2("Mở bài giảng {ma}", { ma: maBai })}
    </button>
  );

  return (
    <div className="lt-hinh" aria-label={t("Hình của bài giảng")}>
      {loi ? (
        <div className="lt-ghi-chu" role="status">{t("Không nạp được hình lúc này.")}</div>
      ) : !hinh ? (
        <div className="lt-ghi-chu" role="status">{t("Đang nạp hình…")}</div>
      ) : hinh.length === 0 ? (
        <div className="lt-ghi-chu">{t("Bài này chưa có hình")}</div>
      ) : (
        <div className="lt-hinh-dai">
          {hinh.map((h, i) => (
            <figure className="lt-hinh-o" key={i}>
              <button type="button" className="lt-hinh-nut" onClick={() => setPhong(h)} title={t("Bấm để phóng to")}>
                <img src={h.src} alt={h.alt} loading="lazy" />
              </button>
              {h.alt && <figcaption>{h.alt}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {nutMo}
      {phong && (
        <div className="lt-hinh-phong" role="dialog" aria-modal="true" onClick={() => setPhong(null)}>
          <button type="button" className="lt-hinh-dong" aria-label={t("Đóng")} onClick={() => setPhong(null)}>
            <X size={20} />
          </button>
          <figure className="lt-hinh-phong-o" onClick={(e) => e.stopPropagation()}>
            <img src={phong.src} alt={phong.alt} />
            {phong.alt && <figcaption>{phong.alt}</figcaption>}
          </figure>
        </div>
      )}
    </div>
  );
}
