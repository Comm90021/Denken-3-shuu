/** Bản in của ghi chú: dựng ngoài màn hình rồi nhờ Electron lưu thành PDF, nên công thức và ảnh giữ nguyên. */
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { platform } from "../../platform";
import type { Note } from "./model";
import { Markdown, noteTitle } from "./Notebook";
import "./in-ghi-chu.css";

export default function InGhiChu({ notes, today, done }: { notes: Note[]; today: string; done: (loi: string) => void }) {
  const goc = useRef<HTMLDivElement>(null);
  const xong = useRef(done);
  useEffect(() => {
    let song = true;
    void (async () => {
      let loi = "";
      try {
        await Promise.all([...goc.current!.querySelectorAll("img")].map((i) => i.decode().catch(() => undefined)));
        await document.fonts.ready;
        if (!song) return;
        const r = await platform.soTay!.pdf(`Ghi-chu-Denken-${today}.pdf`);
        loi = r.ok ? "Đã lưu PDF." : r.cancelled ? "" : r.error || "Chưa lưu được PDF.";
      } catch (e) { loi = String(e); }
      if (song) xong.current(loi);
    })();
    return () => { song = false; };
  }, [today]);
  return createPortal(
    <div className="in-goc" ref={goc} aria-hidden>
      <h1>Sổ tay 電験三種</h1>
      <p className="in-phu">{notes.length} ghi chú · {today.split("-").reverse().join("/")}</p>
      {notes.map((n) => (
        <article key={n.id}>
          <h2>{n.mark} {noteTitle(n)}{n.star ? " ★" : ""}</h2>
          <p className="in-phu">{n.book} · {n.ma} · JP tr. {n.jp.page} ↔ VI tr. {n.vi.page}{n.ask ? " · Chờ hỏi thầy" : ""}</p>
          {n.quote.trim() && n.quote.trim() !== n.title.trim() && <blockquote><Markdown text={n.quote} /></blockquote>}
          {n.images.map((src, i) => <img key={i} src={src} alt="" />)}
          {n.thought.trim() && <><h3>Mình đoán ban đầu</h3><Markdown text={n.thought} /></>}
          {n.answer.trim() && <><h3>Lời giải</h3><Markdown text={n.answer} /></>}
          {n.mine.trim() && <><h3>Mình ghi lại</h3><Markdown text={n.mine} /></>}
        </article>
      ))}
    </div>,
    document.body,
  );
}
