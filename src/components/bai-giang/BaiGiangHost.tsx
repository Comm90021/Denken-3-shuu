/**
 * Trình đọc bài giảng (mở bằng moBaiGiang(id) từ bất kỳ màn nào). Gắn MỘT lần ở App.
 *
 * Vì sao nạp ghi-chu.json bằng import() động: file ~4–5 MB (HTML + công thức KaTeX đã dựng
 * sẵn); nhét vào bundle chính thì mọi lần mở app đều phải đọc, trong khi đa số lần không ai
 * mở bài giảng. Vite tách nó thành chunk riêng, chỉ tải khi lần đầu mở lớp phủ.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { ArrowLeft, BookOpen, ChevronRight, Search, X } from "lucide-react";
import "katex/dist/katex.min.css";
import "../../styles/bai-giang.css";
import type { GhiChu } from "../../lib/hoc-types";
import { moSachTheoMa } from "../../lib/hoc";
import { ngheMoBaiGiang } from "../../lib/vui-bus";
import { t, t2 } from "../../lib/chu";
import type { Store } from "../../state/useStore";

/** Bài đã tính "đã đọc" trong phiên chạy app này: mỗi bài chỉ đếm hoạt động một lần. */
const daDem = new Set<string>();

const MUC_NHAN: Record<string, string> = { A: "Mức A · sâu", B: "Mức B · vừa", C: "Mức C · gọn cho thi" };

/** Bỏ dấu + chữ thường để gõ "tong hao" vẫn tìm ra "Tổn hao". */
function chuanHoa(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
}

/** "KIKAI_JP 29-36" -> { ma: "KIKAI_JP", trang: 29 }. */
function tachSach(s: string): { ma: string; trang: number } | null {
  const m = /^\s*([A-Z_]+)\s+(\d+)/.exec(s);
  return m && m[1] && m[2] ? { ma: m[1], trang: Number(m[2]) } : null;
}

/** Số chương của bài KIKAI ("KIKAI-4-2" -> 4), dùng để chia nhóm trong danh sách. */
function soChuong(id: string): number | null {
  const m = /^KIKAI-(\d+)-/.exec(id);
  return m ? Number(m[1]) : null;
}

export default function BaiGiangHost({ store }: { store: Store }) {
  const [mo, setMo] = useState(false);
  const [id, setId] = useState<string | null>(null);
  const [lichSu, setLichSu] = useState<string[]>([]);
  const [ds, setDs] = useState<GhiChu[] | null>(null);
  const [loiTai, setLoiTai] = useState(false);
  const [tim, setTim] = useState("");
  const [loiSach, setLoiSach] = useState("");
  const [hienDs, setHienDs] = useState(false);
  const [phong, setPhong] = useState<{ src: string; alt: string } | null>(null);
  const phongRef = useRef(false);
  phongRef.current = phong !== null;
  const noiDungRef = useRef<HTMLDivElement>(null);
  const idRef = useRef<string | null>(null);
  idRef.current = id;

  const nap = useCallback(() => {
    if (ds) return;
    import("../../data/hoc/ghi-chu.json")
      .then((m) => setDs(m.default as unknown as GhiChu[]))
      .catch(() => setLoiTai(true));
  }, [ds]);

  // Nghe lệnh mở từ mọi nơi. Mở bài khác bài đang đọc thì đẩy bài cũ vào lịch sử để có nút Quay lại.
  useEffect(
    () =>
      ngheMoBaiGiang((ma) => {
        setMo(true);
        setLoiSach("");
        if (!ma) {
          setHienDs(true);
          return;
        }
        setHienDs(false);
        const cu = idRef.current;
        if (cu && cu !== ma) setLichSu((h) => [...h, cu]);
        setId(ma);
      }),
    [],
  );

  useEffect(() => {
    if (mo) nap();
  }, [mo, nap]);

  const dong = useCallback(() => {
    setMo(false);
    setPhong(null);
    setLichSu([]);
    setLoiSach("");
  }, []);

  useEffect(() => {
    if (!mo) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (phongRef.current) {
        // Lớp phóng to đang mở: Esc chỉ đóng lớp đó, không đóng bài giảng.
        e.preventDefault();
        e.stopPropagation();
        setPhong(null);
        return;
      }
      dong();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [mo, dong]);

  const bai = useMemo(() => (ds && id ? ds.find((b) => b.id === id) ?? null : null), [ds, id]);

  // Mỗi bài mở lần đầu trong phiên thì đếm "đã đọc bài" đúng một lần.
  useEffect(() => {
    if (!mo || !bai || daDem.has(bai.id)) return;
    daDem.add(bai.id);
    store.demHoatDong("docBai");
  }, [mo, bai, store]);

  useEffect(() => {
    noiDungRef.current?.scrollTo({ top: 0 });
    setLoiSach("");
    setPhong(null);
  }, [id]);

  const chonBai = (ma: string) => {
    if (ma === id) return;
    if (id) setLichSu((h) => [...h, id]);
    setId(ma);
    setHienDs(false);
  };

  const quayLai = () => {
    setLichSu((h) => {
      const cu = h[h.length - 1];
      if (cu) setId(cu);
      return h.slice(0, -1);
    });
  };

  const moSach = (ma: string, trang: number) => {
    setLoiSach("");
    if (!store.data) return setLoiSach(t("Dữ liệu chưa nạp xong."));
    moSachTheoMa(store.data.settings, ma, trang)
      .then((r) => {
        if (!r.ok && !r.cancelled) setLoiSach(r.error || t("Không mở được sách."));
      })
      .catch(() => setLoiSach(t("Không mở được sách.")));
  };

  // Bắt click trong HTML dựng sẵn: link bài khác và link trang sách.
  const khiBamNoiDung = (e: ReactMouseEvent<HTMLDivElement>) => {
    const tg = e.target as HTMLElement;
    if (tg.tagName === "IMG") {
      const im = tg as HTMLImageElement;
      if (im.currentSrc || im.src) setPhong({ src: im.currentSrc || im.src, alt: im.alt || "" });
      return;
    }
    const a = tg.closest("a");
    if (!a) return;
    e.preventDefault();
    const ghiChu = a.getAttribute("data-ghi-chu");
    if (ghiChu) return chonBai(ghiChu);
    const sach = a.getAttribute("data-sach");
    if (sach) moSach(sach, Number(a.getAttribute("data-trang")) || 1);
  };

  const loc = useMemo(() => {
    if (!ds) return [];
    const q = chuanHoa(tim.trim());
    if (!q) return ds;
    return ds.filter((b) => chuanHoa(`${b.id} ${b.tieuDe} ${b.ja}`).includes(q) || b.ja.includes(tim.trim()));
  }, [ds, tim]);

  if (!mo) return null;

  const sach = bai ? tachSach(bai.sach) : null;
  const nhomGoc = loc.filter((b) => b.nhom === "GOC");
  const nhomKikai = loc.filter((b) => b.nhom !== "GOC");

  const dongDs = (b: GhiChu, chuong: number | null, truoc: number | null | undefined) => (
    <div key={b.id}>
      {chuong !== null && chuong !== truoc && (
        <div className="bgi-ds-chuong">{t2("Chương {n}", { n: chuong })}</div>
      )}
      <button
        type="button"
        className={"bgi-ds-dong" + (b.id === id ? " dang-doc" : "")}
        onClick={() => chonBai(b.id)}
      >
        <span className={"bgi-muc bgi-muc-" + b.muc}>{b.muc}</span>
        <span className="bgi-ds-ten">
          <span className="bgi-ds-id">{b.id}</span> {b.tieuDe}
        </span>
        <ChevronRight size={14} aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <div className="bgi-nen" onMouseDown={(e) => e.target === e.currentTarget && dong()}>
      <aside className="bgi-ngan-keo" role="dialog" aria-modal="true" aria-label={t("Bài giảng")}>
        <header className="bgi-thanh">
          <button
            type="button"
            className="bgi-nut bgi-nut-ds"
            onClick={() => setHienDs((v) => !v)}
            title={t("Mục lục bài giảng")}
          >
            <BookOpen size={16} aria-hidden="true" /> {t("Mục lục")}
          </button>
          {lichSu.length > 0 && (
            <button type="button" className="bgi-nut" onClick={quayLai}>
              <ArrowLeft size={16} aria-hidden="true" /> {t("Quay lại")}
            </button>
          )}
          <span className="bgi-thanh-gian" />
          <button type="button" className="bgi-nut" onClick={dong} aria-label={t("Đóng")} title="Esc">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className={"bgi-than" + (hienDs ? " hien-ds" : "")}>
          <nav className="bgi-ds" aria-label={t("Mục lục bài giảng")}>
            <label className="bgi-tim">
              <Search size={14} aria-hidden="true" />
              <input
                value={tim}
                onChange={(e) => setTim(e.target.value)}
                placeholder={t("Tìm bài (tên, 日本語, mã)")}
                spellCheck={false}
              />
            </label>
            <div className="bgi-ds-cuon">
              {!ds && !loiTai && <p className="bgi-mo">{t("Đang nạp bài giảng…")}</p>}
              {loiTai && <p className="bgi-loi">{t("Không nạp được bài giảng.")}</p>}
              {ds && loc.length === 0 && <p className="bgi-mo">{t("Không có bài khớp.")}</p>}
              {nhomGoc.length > 0 && (
                <>
                  <div className="bgi-ds-nhom">{t("Nền tảng (GOC)")}</div>
                  {nhomGoc.map((b) => dongDs(b, null, null))}
                </>
              )}
              {nhomKikai.length > 0 && (
                <>
                  <div className="bgi-ds-nhom">機械</div>
                  {nhomKikai.map((b, i) => dongDs(b, soChuong(b.id), i ? soChuong(nhomKikai[i - 1]?.id ?? "") : undefined))}
                </>
              )}
            </div>
          </nav>

          <div className="bgi-doc" ref={noiDungRef}>
            {bai ? (
              <article className="bgi-bai">
                <h1 className="bgi-tieu-de">{bai.tieuDe}</h1>
                <div className="bgi-ja">{bai.ja}</div>
                <div className="bgi-hang">
                  <span className={"bgi-muc-nhan bgi-muc-" + bai.muc}>{MUC_NHAN[bai.muc] ?? bai.muc}</span>
                  <span className="bgi-id">{bai.id}</span>
                  {sach && (
                    <button type="button" className="bgi-nut bgi-nut-sach" onClick={() => moSach(sach.ma, sach.trang)}>
                      <BookOpen size={14} aria-hidden="true" /> {t2("Mở sách tr. {n}", { n: sach.trang })}
                    </button>
                  )}
                </div>
                {loiSach && <p className="bgi-loi" role="alert">{loiSach}</p>}
                {bai.canTruoc.length > 0 && ds && (
                  <div className="bgi-hang">
                    <span className="bgi-doc-truoc">{t("Đọc trước")}</span>
                    {bai.canTruoc.map((c) => (
                      <button key={c} type="button" className="bgi-chip" onClick={() => chonBai(c)}>
                        {c} · {ds.find((x) => x.id === c)?.tieuDe ?? ""}
                      </button>
                    ))}
                  </div>
                )}
                {/* HTML do scripts/dung-ghi-chu.mjs dựng từ bài của chính repo (không nhận từ ngoài). */}
                <div className="bgi-noi-dung" onClick={khiBamNoiDung} dangerouslySetInnerHTML={{ __html: bai.html }} />
              </article>
            ) : (
              <div className="bgi-trong">
                <BookOpen size={36} aria-hidden="true" />
                <p>
                  {id && ds
                    ? t2("Không tìm thấy bài {id}.", { id })
                    : t("Chọn một bài ở mục lục bên trái để đọc.")}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
      {phong && (
        <div
          className="bgi-phong-nen"
          role="dialog"
          aria-modal="true"
          aria-label={t("Phóng to hình")}
          onMouseDown={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) setPhong(null);
          }}
        >
          <button
            type="button"
            className="bgi-phong-dong"
            onClick={() => setPhong(null)}
            aria-label={t("Đóng")}
            title="Esc"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <figure className="bgi-phong-hinh" onClick={(e) => e.target === e.currentTarget && setPhong(null)}>
            <img src={phong.src} alt={phong.alt} className="bgi-phong-anh" />
            {phong.alt && <figcaption className="bgi-phong-chu">{phong.alt}</figcaption>}
          </figure>
        </div>
      )}
    </div>
  );
}
