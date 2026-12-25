/** Ôn lại ghi chú kiểu lật thẻ: nhớ trước, xem sau, tự chấm. */
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Check } from "lucide-react";
import type { Note } from "./model";
import { Markdown, noteTitle } from "./Notebook";
import { cham, congNgay, denHan, khoa, laThe, lichCua, type KetQua } from "./on-ghi-chu";
import "./cards.css";

const NUT: { kq: KetQua; ten: string }[] = [{ kq: "quen", ten: "Quên" }, { kq: "tam", ten: "Nhớ mang máng" }, { kq: "nho", ten: "Nhớ rõ" }];

function hen(den: string, today: string): string {
  const n = Math.round((Date.parse(den) - Date.parse(today)) / 864e5);
  return n <= 1 ? "mai gặp lại" : `${n} ngày nữa`;
}

export default function Cards({ notes, journal, today, save, open }: {
  notes: Note[]; journal: Record<string, string>; today: string;
  save: (key: string, val: string) => void; open: (n: Note) => void;
}) {
  const [hang, setHang] = useState(() => denHan({ notes, journal }, today).map((n) => n.id));
  const [xong, setXong] = useState(0);
  const [lat, setLat] = useState(false);
  /** Thẻ quên được hỏi lại cuối lượt; lần đó không đổi lịch nữa. */
  const lai = useRef(new Set<string>());
  const theo = useMemo(() => new Map(notes.map((n) => [n.id, n])), [notes]);
  const con = hang.filter((id) => theo.has(id));
  const n = theo.get(con[0] ?? "");
  const lich = n && lichCua(journal, n);
  const laLai = !!n && lai.current.has(n.id);

  function chon(kq: KetQua) {
    if (!n || !lich || !lat) return;
    if (!laLai) save(khoa(n.id), JSON.stringify(cham(lich, kq, today)));
    const sau = con.slice(1);
    if (kq === "quen") { lai.current.add(n.id); sau.push(n.id); }
    else setXong((x) => x + 1);
    setHang(sau);
    setLat(false);
  }
  function phim(e: KeyboardEvent) {
    if (!n || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    // Trang này không có ô nhập nào: con trỏ còn sót ở màn bên dưới cũng không được giữ phím.
    if (document.querySelector(".tn-khung")) return;
    if (e.key === " " && !lat) setLat(true);
    else if (lat && ["1", "2", "3"].includes(e.key)) chon(NUT[Number(e.key) - 1]!.kq);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
  useEffect(() => {
    window.addEventListener("keydown", phim, true);
    return () => window.removeEventListener("keydown", phim, true);
  });

  const the = useMemo(() => notes.filter(laThe), [notes]);
  if (!n || !lich) {
    const sap = the.map((x) => lichCua(journal, x).den).filter((d) => d > today).sort()[0];
    return (
      <section className="on-goc on-het">
        <Check size={34} aria-hidden />
        <h2>{xong ? `Xong ${xong} thẻ hôm nay` : "Hôm nay không có thẻ nào đến hạn"}</h2>
        <p>{!the.length ? "Ghi chú có dấu ? hoặc !, hoặc có lời giải, sẽ tự thành thẻ và được hỏi lại từ hôm sau."
          : sap ? `Lượt tới: ${sap === congNgay(today, 1) ? "ngày mai" : sap.split("-").reverse().join("/")}.` : ""}</p>
        {!!the.length && <button type="button" className="on-nut" data-action="on-het" onClick={() => {
          lai.current = new Set();
          setXong(0);
          setHang([...the].sort((a, b) => lichCua(journal, a).buoc - lichCua(journal, b).buoc).map((x) => x.id));
        }}>Ôn thêm cả {the.length} thẻ</button>}
      </section>
    );
  }
  const sau = [n.answer, n.mine].filter((x) => x.trim());
  return (
    <section className="on-goc" aria-label="Ôn ghi chú">
      <div className="on-dau">
        <span>Còn {con.length} thẻ</span>
        <progress max={xong + con.length} value={xong} />
        <span>{n.book} · {n.ma} · JP {n.jp.page} ↔ VI {n.vi.page}</span>
      </div>
      <article className="on-the" key={n.id + lat}>
        <h2>{noteTitle(n)}</h2>
        {n.quote.trim() && n.quote.trim() !== n.title.trim() && <div className="on-trich"><Markdown text={n.quote} /></div>}
        {n.images.map((src, i) => <img key={i} src={src} alt={`Hình ${i + 1} của ghi chú`} />)}
        {lat && <div className="on-sau">
          {n.thought.trim() && <><h3>Mình đoán ban đầu</h3><Markdown text={n.thought} /></>}
          {n.answer.trim() && <><h3>Lời giải</h3><Markdown text={n.answer} /></>}
          {n.mine.trim() && <><h3>Mình ghi lại</h3><Markdown text={n.mine} /></>}
          {!sau.length && <p>Ghi chú này chưa có lời giải. Mở trang sách để xem lại.</p>}
        </div>}
      </article>
      {lat ? (
        <div className="on-cham">
          {NUT.map(({ kq, ten }, i) => (
            <button key={kq} type="button" className="on-nut" data-kq={kq} onClick={() => chon(kq)}>
              <b>{ten}</b><small>{kq === "quen" ? "hỏi lại cuối lượt" : laLai ? "qua thẻ này" : hen(cham(lich, kq, today).den, today)} · phím {i + 1}</small>
            </button>
          ))}
        </div>
      ) : (
        <button type="button" className="on-nut on-lat" data-action="on-lat" onClick={() => setLat(true)}>Tự nhớ trong đầu, rồi bấm để xem <kbd>Space</kbd></button>
      )}
      <button type="button" className="on-mo" data-action="on-sach" onClick={() => open(n)}><BookOpen size={15} aria-hidden /> Mở đúng trang sách</button>
    </section>
  );
}
