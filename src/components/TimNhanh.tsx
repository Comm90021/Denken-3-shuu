/** Ctrl+K: một ô tìm cho mọi thứ — bài, công thức, số trang, ghi chú, màn hình. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import { cauCuaBuoi, HOC, monSach } from "../lib/hoc";
import { diToi, type TabDich } from "../lib/vui-bus";
import { platform } from "../platform";
import { openDesk } from "./sotay/Host";
import { choDoc } from "./sotay/tien-ich";
import "./tim-nhanh.css";

const MO = "denken:tim-nhanh";
export const moTimNhanh = () => window.dispatchEvent(new Event(MO));

interface Muc { id: string; loai: string; ten: string; phu?: string; tim: string; chay: () => void }
type Mocs = Record<string, { pairs: [string, number, number, number, number, boolean][] }>;

const gap = (s: string) => s.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
  // "6-7", "6.7", "6・7" đều là công thức (6·7).
  .replace(/(\d)[-.・･·](?=\d)/g, "$1·").replace(/[()]/g, " ");

const MAN: [TabDich, string][] = [["dashboard", "Hôm nay"], ["hocSach", "Học sách"], ["review", "Ôn tập"], ["luyenTinh", "Luyện tính"],
  ["browse", "Danh sách bài"], ["exam", "Thi thử"], ["rules", "Luật thi"], ["settings", "Cài đặt"]];
const MON = [...monSach.values()];

/** Đổi màn thì phải đóng sách đang che trước (Reader tự lưu rồi đóng). */
const toiMan = (d: Parameters<typeof diToi>[0]) => {
  if (!document.querySelector(".st-desk")) return diToi(d);
  window.dispatchEvent(new CustomEvent("denken:dong-so-tay", { detail: () => diToi(d) }));
};

const coDinh: Muc[] = [
  ...(platform.soTay ? [
    { id: "doc", loai: "Mở", ten: "Đọc tiếp chỗ đang dở", tim: "doc tiep song ngu", chay: () => openDesk({ resume: true }) },
    { id: "on", loai: "Mở", ten: "Ôn thẻ ghi chú", tim: "on the ghi chu flashcard lat the", chay: () => openDesk({ resume: true, panel: "cards" }) },
    { id: "de", loai: "Mở", ten: "Đề cũ của bài đang đọc", tim: "de cu 過去問 kakomon canh sach lam bai", chay: () => openDesk({ resume: true, panel: "de" }) },
    { id: "so", loai: "Mở", ten: "Sổ tay ghi chú", tim: "so tay ghi chu", chay: () => openDesk({ resume: true, panel: "notes" }) },
    { id: "senpai", loai: "Mở", ten: "Lời senpai dặn", tim: "loi senpai dan khuyen", chay: () => openDesk({ resume: true, panel: "mentors" }) },
  ] : []),
  ...MAN.map(([tab, ten]) => ({ id: "tab:" + tab, loai: "Màn hình", ten, tim: gap(ten), chay: () => toiMan({ tab }) })),
];
const buoi: Muc[] = HOC.buoi.map((b) => {
  const ten = b.muc.map((m) => m.vi || m.ja).join(" · ") || "Ôn chương";
  const mon = monSach.get(b.mon)!;
  return {
    id: "b:" + b.ma, loai: "Buổi học", ten: `${b.ma} · ${ten}`, phu: mon.vi,
    tim: gap([b.ma, ten, ...b.muc.map((m) => m.ja), mon.ma, mon.vi].join(" ")), chay: () => toiMan({ tab: "hocSach", buoi: b.ma }),
  };
});

function moTrang(book: string, lang: "jp" | "vi", page: number, y?: number) {
  const mon = MON.find((m) => m.ma === book)!.key;
  const cac = HOC.buoi.filter((b) => b.mon === mon && b.loai === "hoc");
  const b = cac.find((x) => { const r = lang === "jp" ? x.trangJp : x.trangVi; return r && r[0] <= page && r[1] >= page; }) ?? cac[0]!;
  openDesk({ ma: b.ma, book, lang, page, y });
}

function trang(q: string): Muc[] {
  const m = /^(?:(.+?)\s+)?(?:(jp|vi)\s*)?(?:trang\s+|tr\s+|p)?(\d{1,4})$/.exec(q);
  if (!m || !platform.soTay) return [];
  const so = Number(m[3]);
  const ten = m[1]?.replace(/\s*(trang|tr)$/, "").trim();
  const mon = ten ? MON.filter((x) => [x.ma, x.vi, x.ja].some((s) => gap(s).startsWith(ten))) : MON.filter((x) => x.ma === (choDoc()?.book ?? "KIKAI"));
  if (so < 1) return [];
  const lang = m[2] === "vi" ? "vi" : "jp";
  return mon.map((x) => ({ id: `t:${x.ma}:${lang}`, loai: "Trang sách", ten: `${x.ma} ${lang.toUpperCase()} trang ${so}`, phu: x.vi, tim: "", chay: () => moTrang(x.ma, lang, so) }));
}

export default function TimNhanh() {
  const [mo, setMo] = useState(false);
  const [q, setQ] = useState("");
  const [o, setO] = useState(0);
  const [them, setThem] = useState<Muc[]>([]);
  const truoc = useRef<Element | null>(null);
  const ds = useRef<HTMLDivElement>(null);

  const dong = useCallback(() => {
    setMo(false);
    if (truoc.current instanceof HTMLElement && truoc.current.isConnected) truoc.current.focus({ preventScroll: true });
  }, []);
  const bat = useCallback(() => {
    truoc.current = document.activeElement;
    setQ("");
    setO(0);
    setMo(true);
  }, []);

  // Công thức và ghi chú chỉ nạp khi cần tìm.
  useEffect(() => {
    if (!mo || !platform.soTay) return;
    let song = true;
    void Promise.all([import("./sotay/anchors.json"), import("./sotay/model"), platform.soTay.load()]).then(([a, { labelFor, parseData }, raw]) => {
      if (!song) return;
      const uu = choDoc()?.book;
      const mocs = Object.entries(a.default as unknown as Mocs).sort(([x], [y]) => Number(y === uu) - Number(x === uu));
      let ghi: Muc[] = [];
      try {
        ghi = parseData(raw).notes.map((n) => ({
          id: "n:" + n.id, loai: "Ghi chú", ten: `${n.mark} ${n.title || n.quote.slice(0, 70) || "Ghi chú"}`, phu: `${n.book} · ${n.ma}`,
          tim: gap([n.title, n.quote, n.thought, n.answer, n.mine, n.ma].join(" ")), chay: () => openDesk({ resume: true, noteId: n.id }),
        }));
      } catch { /* sổ hỏng: trình đọc sẽ báo, ở đây vẫn tìm được phần còn lại */ }
      setThem([...ghi, ...mocs.flatMap(([book, x]) => x.pairs.map(([k, p, y]) => ({
        id: `m:${book}:${k}:${p}:${y}`, loai: "Trong sách", ten: labelFor(k), phu: `${book} JP ${p}`, tim: gap(`${labelFor(k)} ${book}`),
        chay: () => moTrang(book, "jp", p, y),
      })))]);
    }).catch(() => undefined);
    return () => { song = false; };
  }, [mo]);

  const kq = useMemo(() => {
    const s = gap(q).trim().replace(/\s+/g, " ");
    if (!s) return coDinh;
    const tu = s.split(" ");
    const diem = (m: Muc) => {
      if (!tu.every((w) => m.tim.includes(w))) return 0;
      const chu = m.tim.split(/\s+/);
      return 1 + tu.filter((w) => chu.includes(w)).length * 2 + (chu[0] === s ? 5 : 0);
    };
    const tim = [...coDinh, ...buoi, ...them].map((m) => ({ m, d: diem(m) })).filter((x) => x.d).sort((a, b) => b.d - a.d).slice(0, 30).map((x) => x.m);
    const bd = platform.soTay && HOC.buoi.find((b) => gap(b.ma) === s && b.loai === "hoc");
    const doc: Muc[] = bd ? [{ id: "d:" + bd.ma, loai: "Trong sách", ten: `Đọc sách ${bd.ma}`, phu: `JP ${bd.trangJp[0]}`, tim: "", chay: () => openDesk({ ma: bd.ma, resume: true }) },
      ...(cauCuaBuoi(bd.ma).length ? [{ id: "e:" + bd.ma, loai: "Đề cũ", ten: `Làm đề cũ ${bd.ma} cạnh sách`, phu: `${cauCuaBuoi(bd.ma).length} câu`, tim: "", chay: () => openDesk({ ma: bd.ma, resume: true, panel: "de" }) }] : [])] : [];
    return [...doc, ...trang(s), ...tim];
  }, [q, them]);
  const chon = Math.min(o, Math.max(0, kq.length - 1));

  const phim = useRef<(e: KeyboardEvent) => void>(() => undefined);
  phim.current = (e) => {
    if (e.isComposing) return;
    const goi = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k";
    if (!mo && !goi) return;
    if (goi) { if (!e.repeat) mo ? dong() : bat(); }
    else if (e.key === "Escape") dong();
    else if (e.key === "ArrowDown") setO(kq.length ? (chon + 1) % kq.length : 0);
    else if (e.key === "ArrowUp") setO(kq.length ? (chon - 1 + kq.length) % kq.length : 0);
    else if (e.key === "Enter") { const m = kq[chon]; if (m && !e.repeat) { setMo(false); m.chay(); } }
    else if (e.key !== "Tab") return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  // Gắn một lần, sớm nhất: khi ô tìm đang mở thì Esc và mũi tên không lọt xuống trình đọc bên dưới.
  useEffect(() => {
    const k = (e: KeyboardEvent) => phim.current(e);
    window.addEventListener("keydown", k, true);
    window.addEventListener(MO, bat);
    return () => { window.removeEventListener("keydown", k, true); window.removeEventListener(MO, bat); };
  }, [bat]);
  useEffect(() => { ds.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" }); }, [chon, kq]);

  if (!mo) return null;
  return createPortal(
    <div className="tn-nen" onPointerDown={(e) => { if (e.target === e.currentTarget) dong(); }} onKeyDown={(e) => e.stopPropagation()}>
      <div className="tn-khung" role="dialog" aria-modal="true" aria-label="Tìm nhanh">
        <label className="tn-o"><Search size={18} aria-hidden />
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setO(0); }} role="combobox" aria-expanded aria-controls="tn-ds"
            aria-activedescendant={kq.length ? "tn-" + chon : undefined} aria-label="Tìm nhanh"
            placeholder={platform.soTay ? "K25, 6·7, kikai 256, máy biến áp, chữ trong ghi chú…" : "K25, máy biến áp…"} />
        </label>
        <div className="tn-ds" id="tn-ds" role="listbox" ref={ds}>
          {kq.map((m, i) => (
            <button key={m.id} id={"tn-" + i} type="button" tabIndex={-1} role="option" aria-selected={i === chon} className="tn-muc"
              onPointerMove={() => { if (i !== chon) setO(i); }} onClick={() => { setMo(false); m.chay(); }}>
              <span className="tn-loai">{m.loai}</span><span className="tn-ten">{m.ten}</span>{m.phu && <small>{m.phu}</small>}
            </button>
          ))}
          {!kq.length && <p className="tn-khong">Không thấy. Thử mã bài (K25), số công thức (6·7) hoặc tên môn kèm số trang (kikai 256).</p>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
