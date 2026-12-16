import { useState } from "react";
import { banDoChuong } from "../../lib/ban-do-chuong";
import { t, t2 } from "../../lib/chu";
import type { AppData, SubjectKey } from "../../lib/types";
import { diToi } from "../../lib/vui-bus";
import "../../styles/ban-do.css";

const khoa = "hocSach.banDo";
const nhom = [
  ["chuaLam", "Chưa làm", "#929ca9"],
  ["canLamLai", "Cần làm lại", "#df5757"],
  ["dungChuaRo", "Đúng · chưa rõ tự làm", "#9fdcb5"],
  ["tuLamDung", "Tự làm đúng", "#18814f"],
] as const;

export default function BanDoChuong({ data, mon }: { data: AppData; mon: SubjectKey }) {
  const [mo, datMo] = useState(() => {
    try { return localStorage.getItem(khoa) === "1"; } catch { return false; }
  });
  return <section className="card bd-khung">
    <button className="hs-gap-dau bd-mo" aria-expanded={mo} onClick={() => {
      datMo(!mo);
      try { localStorage.setItem(khoa, mo ? "0" : "1"); } catch { /* Vẫn xem được trong phiên. */ }
    }}>{t("Bản đồ chương")} {mo ? "−" : "+"}</button>
    {mo && <>
      <div className="bd-nhan">
        {nhom.map(([k, ten, mau]) => <span key={k}><i style={{ background: mau }} />{t(ten)}</span>)}
      </div>
      {banDoChuong(data, mon).map(d => {
        const ten = d.chuong.so + ". " + (d.chuong.vi || d.chuong.ja);
        return <div key={d.chuong.id} className="bd-dong">
          <div><strong>{ten}</strong>
            {d.tongDang && <small>{t2("Tính: {a}/{b} dạng chắc", { a: d.dangChac ?? 0, b: d.tongDang })}</small>}
          </div>
          <div>
            <div className="bd-thanh">
              {nhom.map(([k, nhan, mau]) => {
                const ids = d[k];
                if (!ids.length) return null;
                const tieuDe = ten + " · " + t(nhan);
                const moNhom = () => diToi({ tab: "browse", ids, tieuDe });
                return <button key={k} data-so={ids.length} style={{ flex: ids.length, background: mau }}
                  title={tieuDe + " (" + ids.length + ")"} aria-label={tieuDe + " (" + ids.length + ")"} onClick={moNhom} />;
              })}
            </div>
            <div className="bd-nhan">
              {nhom.map(([k, nhan, mau]) => <button key={k} title={t(nhan)} disabled={!d[k].length}
                onClick={() => diToi({ tab: "browse", ids: d[k], tieuDe: ten + " · " + t(nhan) })}>
                <i style={{ background: mau }} />{d[k].length}
              </button>)}
            </div>
          </div>
        </div>;
      })}
    </>}
  </section>;
}
