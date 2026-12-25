import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlignVerticalJustifyCenter, Archive, ArrowLeft, BookMarked, BookOpen, Check, ChevronDown, ChevronLeft,
  ChevronRight, Ellipsis, FileQuestion, Expand, Moon, Sun, ExternalLink, Link2, Minus, Pin, Plus, Scan, Search, StickyNote, X, type LucideIcon,
} from 'lucide-react';
import './toolbar.css';
import { CHE_DO, MAU, type Mau } from './tien-ich';
import { moTimNhanh } from '../TimNhanh';

type Mode = 'jp' | 'vi' | 'dual';
type Lang = 'jp' | 'vi';
type Panel = 'notes' | 'mentors' | 'lesson' | 'toc' | 'backup' | 'de';

type Props = {
  book: string;
  ma: string;
  mode: Mode;
  setMode: (mode: Mode) => void;
  sync: boolean;
  toggleSync: () => void;
  align: () => void;
  zoom: number;
  setZoom: (z: number) => void;
  active: Lang;
  jp: number;
  vi: number;
  total: number;
  go: (page: number) => void;
  panel: string;
  show: (panel: Panel) => void;
  close: () => void;
  chrome: () => void;
  back?: () => void;
  pin: () => void;
  pinned: boolean;
  box: boolean;
  toggleBox: () => void;
  newNote: () => void;
  mau: Mau;
  setMau: (m: Mau) => void;
  fullscreen: () => void;
};

const ZOOM_MIN = 60;
const ZOOM_MAX = 220;
const ZOOM_STEP = 10;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type IconBtnProps = {
  action: string;
  icon: LucideIcon;
  label: string;
  title?: string;
  onClick: () => void;
  /** Có giá trị khi nút là loại bật / tắt. */
  pressed?: boolean;
  disabled?: boolean;
};

function IconBtn({ action, icon: Icon, label, title = label, onClick, pressed, disabled = false }: IconBtnProps) {
  return (
    <button
      type="button"
      className="stt-btn stt-btn-icon"
      data-action={action}
      title={title}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

type PageNavProps = { lang: Lang; page: number; total: number; go: (page: number) => void; showLang: boolean };

function PageNav({ lang, page, total, go, showLang }: PageNavProps) {
  // null: không gõ dở, ô hiện đúng trang đang xem.
  const [draft, setDraft] = useState<string | null>(null);
  const name = lang === 'jp' ? 'bản Nhật' : 'bản Việt';
  const empty = total < 1;

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      // NFKC đổi chữ số toàn khổ (１２) của bộ gõ tiếng Nhật về dạng thường.
      const text = (draft ?? '').normalize('NFKC').trim();
      if (/^\d+$/.test(text)) go(clamp(Number(text), 1, total));
      setDraft(null);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      // onBlur bỏ số đang gõ dở.
      e.currentTarget.blur();
    }
  };

  return (
    <div className="stt-group" role="group" aria-label={`Chuyển trang ${name}`}>
      <IconBtn
        action="page-prev" icon={ChevronLeft} label="Trang trước" title={`Trang trước, ${name} (←)`}
        disabled={empty || page <= 1} onClick={() => go(page - 1)}
      />
      {showLang && <span className="stt-lang" title={`Đang điều khiển ${name}`}>{lang.toUpperCase()}</span>}
      <input
        className="stt-page-input"
        data-action="page-input"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={`Số trang ${name}`}
        title="Gõ số trang rồi nhấn Enter"
        value={draft ?? String(page)}
        disabled={empty}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={() => setDraft(null)}
        onKeyDown={onKeyDown}
      />
      <span className="stt-total">/ {empty ? '–' : total}</span>
      <IconBtn
        action="page-next" icon={ChevronRight} label="Trang sau" title={`Trang sau, ${name} (→)`}
        disabled={empty || page >= total} onClick={() => go(page + 1)}
      />
    </div>
  );
}

type MenuItem = {
  action: string;
  icon: LucideIcon;
  label: string;
  run: () => void;
  /** Có giá trị khi mục là loại bật / tắt. */
  checked?: boolean;
  /** Phím tắt. */
  hint?: string;
};

function OptionsMenu({ groups }: { groups: readonly (readonly MenuItem[])[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLButtonElement>('button')?.focus();

    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Chỉ đóng menu, không để Esc đóng luôn cả trình đọc.
      e.preventDefault();
      e.stopPropagation();
      trigger.current?.focus();
      setOpen(false);
    };
    const onWindowBlur = () => setOpen(false);
    document.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      document.removeEventListener('pointerdown', onPointer, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [open]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') {
      // Trả tiêu điểm về nút mở để Tab đi tiếp từ đó.
      trigger.current?.focus();
      setOpen(false);
      return;
    }
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
    const at = items.findIndex((el) => el === document.activeElement);
    let next: number;
    if (e.key === 'ArrowDown') next = (at + 1) % items.length;
    else if (e.key === 'ArrowUp') next = at <= 0 ? items.length - 1 : at - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    else return;
    e.preventDefault();
    items[next]?.focus();
  };

  return (
    <div
      className="stt-settings"
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="stt-btn stt-btn-icon"
        data-action="settings"
        title="Tùy chọn khác"
        aria-label="Tùy chọn khác"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <Ellipsis size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open && (
        <div
          className="stt-menu" id={menuId} ref={menu} role="menu" aria-label="Tùy chọn khác"
          onKeyDown={onMenuKeyDown}
        >
          {groups.map((items, i) => (
            <div className="stt-menu-group" role="group" key={i}>
              {items.map(({ action, icon: Icon, label, run, checked, hint }) => (
                <button
                  key={action}
                  type="button"
                  className="stt-menu-item"
                  data-action={action}
                  role={checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
                  aria-checked={checked}
                  tabIndex={-1}
                  title={label}
                  onClick={() => {
                    trigger.current?.focus();
                    setOpen(false);
                    run();
                  }}
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span className="stt-menu-name">{label}</span>
                  {hint && <kbd className="stt-hint">{hint}</kbd>}
                  {checked && <Check size={15} strokeWidth={2} aria-hidden="true" />}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Toolbar(p: Props) {
  const page = p.active === 'jp' ? p.jp : p.vi;
  const zoom = Math.round(p.zoom);
  const zoomBy = (delta: number) => p.setZoom(clamp(zoom + delta, ZOOM_MIN, ZOOM_MAX));
  const dual = p.mode === 'dual';

  const pageItems: MenuItem[] = [
    { action: 'tim-nhanh', icon: Search, label: 'Tìm bài, công thức, ghi chú', run: moTimNhanh, hint: 'Ctrl K' },
    { action: 'pin', icon: Pin, label: 'Ghim trang này', run: p.pin, checked: p.pinned },
  ];
  if (dual) {
    pageItems.push({ action: 'align', icon: AlignVerticalJustifyCenter, label: 'Căn lại hai bản', run: p.align });
  }

  const viewItems: MenuItem[] = [{ action: 'fullscreen', icon: Expand, label: 'Toàn màn hình', run: p.fullscreen, hint: 'F11' }];
  const lightItems: MenuItem[] = MAU.map(({ id, ten }) => ({
    action: `mau-${id}`, icon: id === 'toi' ? Moon : Sun, label: ten, run: () => p.setMau(id), checked: p.mau === id,
    hint: id === 'toi' ? 'D' : undefined,
  }));

  const otherItems: MenuItem[] = [
    { action: 'open-chrome', icon: ExternalLink, label: 'Mở hai PDF bằng Chrome', run: p.chrome },
    { action: 'backup', icon: Archive, label: 'Sao lưu và khôi phục', run: () => p.show('backup') },
  ];
  if (p.ma === 'K01') {
    otherItems.unshift({
      action: 'lesson', icon: BookOpen, label: 'K01 · Ngoài đời và vì sao',
      run: () => p.show('lesson'), checked: p.panel === 'lesson',
    });
  }

  return (
    <header className="stt-root">
      <div className="stt-bar">
        <div className="stt-start">
          {p.back && (
            <IconBtn
              action="back" icon={ArrowLeft} label="Quay lại" title="Quay lại chỗ vừa xem" onClick={p.back}
            />
          )}
          <button
            type="button"
            className="stt-btn stt-title"
            data-action="toc"
            title={`Mục lục (${p.book}, bài ${p.ma})`}
            aria-label={`${p.book} ${p.ma}, mục lục`}
            aria-pressed={p.panel === 'toc'}
            onClick={() => p.show('toc')}
          >
            <span className="stt-book">{p.book}</span>
            <span className="stt-ma">{p.ma}</span>
            <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="stt-mid">
          <PageNav key={p.active} lang={p.active} page={page} total={p.total} go={p.go} showLang={dual} />

          <div className="stt-che-do" role="group" aria-label="Bản sách đang đọc">
            {CHE_DO.map(({ id, ten, mo }, i) => (
              <button
                key={id} type="button" className="stt-btn" data-action={`mode-${id}`} aria-pressed={p.mode === id}
                title={`${mo} (phím ${i + 1})`} onClick={() => p.setMode(id)}
              >
                {ten}
              </button>
            ))}
          </div>

          <span className="stt-sep" aria-hidden="true" />

          <div className="stt-group">
            <IconBtn
              action="zoom-out" icon={Minus} label="Thu nhỏ"
              disabled={zoom <= ZOOM_MIN} onClick={() => zoomBy(-ZOOM_STEP)}
            />
            <button
              type="button"
              className="stt-btn stt-zoom"
              data-action="zoom-reset"
              title="Về 100%"
              aria-label={`Cỡ trang ${zoom}%, bấm để về 100%`}
              onClick={() => p.setZoom(100)}
            >
              {zoom}%
            </button>
            <IconBtn
              action="zoom-in" icon={Plus} label="Phóng to" title="Phóng to (Ctrl + lăn chuột)"
              disabled={zoom >= ZOOM_MAX} onClick={() => zoomBy(ZOOM_STEP)}
            />
            <IconBtn
              action="box" icon={Scan} label="Khoanh vùng"
              title={p.box ? 'Thôi khoanh vùng (K)' : 'Khoanh một vùng trên trang (K)'}
              pressed={p.box} onClick={p.toggleBox}
            />
            {dual && (
              <IconBtn
                action="sync" icon={Link2} label="Cuộn hai bản cùng nhau"
                title={p.sync ? 'Đang cuộn hai bản cùng nhau, bấm để tắt' : 'Cuộn hai bản cùng nhau'}
                pressed={p.sync} onClick={p.toggleSync}
              />
            )}
          </div>
        </div>

        <div className="stt-end">
          <button
            type="button" className="stt-btn stt-notes" data-action="new-note"
            title="Viết ghi chú cho trang này, có công thức LaTeX (N)" aria-label="Viết ghi chú" onClick={p.newNote}
          >
            <StickyNote size={16} strokeWidth={1.8} aria-hidden="true" />
            <span className="stt-label">Ghi chú</span>
          </button>
          <button
            type="button"
            className="stt-btn stt-notes"
            data-action="notes"
            title="Sổ tay ghi chú (S)"
            aria-label="Sổ tay"
            aria-pressed={p.panel === 'notes'}
            onClick={() => p.show('notes')}
          >
            <BookMarked size={16} strokeWidth={1.8} aria-hidden="true" />
            <span className="stt-label">Sổ tay</span>
          </button>
          <button
            type="button" className="stt-btn stt-notes" data-action="de" aria-label="Đề cũ" aria-pressed={p.panel === 'de'}
            title={`Đề cũ của ${p.ma}, làm ngay cạnh sách (E)`} onClick={() => p.show('de')}
          >
            <FileQuestion size={16} strokeWidth={1.8} aria-hidden="true" />
            <span className="stt-label">Đề cũ</span>
          </button>
          <OptionsMenu groups={[pageItems, viewItems, lightItems, otherItems]} />
          <IconBtn action="close" icon={X} label="Đóng" title="Đóng trình đọc" onClick={p.close} />
        </div>
      </div>
    </header>
  );
}
