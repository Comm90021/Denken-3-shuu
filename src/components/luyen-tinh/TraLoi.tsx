/**
 * Khu trả lời của một bài: ô nhập số hoặc 5 phương án. Không tự chấm và không
 * ghi store — chỉ báo lên bằng onNop, để thẻ bài thường và thử thách dùng chung.
 */
import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { t } from "../../lib/chu";
import { dinhDang } from "../../lib/phieu";
import type { BaiTinh } from "../../lib/phieu";
import type { KieuTraLoi } from "./chung";

export interface BaiNop {
  nhap: string;
  viTri?: number;
}

export default function TraLoi({
  bai,
  kieu,
  daNop,
  khoa,
  onNop,
}: {
  bai: BaiTinh;
  kieu: KieuTraLoi;
  /** Đã nộp: hiện đúng/sai trên phương án và ô nhập. */
  daNop?: BaiNop & { dung: boolean };
  khoa?: boolean;
  onNop: (n: BaiNop) => void;
}) {
  const trac = kieu === "trac" && !!bai.phuongAn;
  const [nhap, setNhap] = useState("");
  const [chon, setChon] = useState<number | null>(null);
  const oRef = useRef<HTMLInputElement>(null);
  const donVi = bai.loiGiai.donVi;

  useEffect(() => {
    setNhap("");
    setChon(null);
    if (!trac) oRef.current?.focus();
  }, [bai, trac]);

  const nop = () => {
    if (khoa || daNop) return;
    if (trac) {
      if (chon != null) onNop({ nhap: "", viTri: chon });
    } else if (nhap.trim()) onNop({ nhap: nhap.trim() });
  };

  if (trac && bai.phuongAn) {
    const pa = bai.phuongAn;
    return (
      <div className="lt-trac">
        <div className="lt-pa-luoi">
          {pa.giaTri.map((v, i) => {
            const vt = i + 1;
            const cls = [
              "lt-pa",
              chon === vt && !daNop ? "chon" : "",
              daNop && vt === pa.dung ? "dung" : "",
              daNop && daNop.viTri === vt && vt !== pa.dung ? "sai" : "",
            ].join(" ");
            return (
              <button key={vt} type="button" className={cls} disabled={khoa || !!daNop} onClick={() => setChon(vt)}>
                <span className="lt-pa-so">{vt}</span>
                <span className="lt-pa-gt">{dinhDang(v, donVi, pa.chuSo)}</span>
                {daNop && vt === pa.dung && <Check size={16} />}
                {daNop && daNop.viTri === vt && vt !== pa.dung && <X size={16} />}
              </button>
            );
          })}
        </div>
        {!daNop && (
          <button type="button" className="btn primary" disabled={khoa || chon == null} onClick={nop}>
            {t("Nộp bài")}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="lt-nhap">
      <div className={"lt-nhap-o" + (daNop ? (daNop.dung ? " dung" : " sai") : "")}>
        <input
          ref={oRef}
          className="input lt-input"
          inputMode="decimal"
          placeholder={t("Nhập đáp án")}
          value={daNop ? daNop.nhap : nhap}
          disabled={khoa || !!daNop}
          onChange={(e) => setNhap(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") nop();
          }}
        />
        {donVi && <span className="lt-donvi">{donVi}</span>}
      </div>
      {!daNop && (
        <button type="button" className="btn primary" disabled={khoa || !nhap.trim()} onClick={nop}>
          {t("Nộp bài")}
        </button>
      )}
    </div>
  );
}
