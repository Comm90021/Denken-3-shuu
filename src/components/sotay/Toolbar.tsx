import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlignVerticalJustifyCenter, Archive, ArrowLeft, BookMarked, BookOpen, Check, ChevronDown, ChevronLeft,
  ChevronRight, Ellipsis, ExternalLink, Link2, Minus, Pin, Plus, Scan, StickyNote, X, type LucideIcon,
} from 'lucide-react';
import './toolbar.css';

type Mode = 'jp' | 'vi' | 'dual';
type Lang = 'jp' | 'vi';
type Panel = 'notes' | 'mentors' | 'lesson' | 'toc' | 'backup';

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
};

const ZOOM_MIN = 60;
const ZOOM_MAX = 220;
const ZOOM_STEP = 10;

const MODES: readonly { id: Mode; label: string; title: string }[] = [
  { id: 'jp', label: 'JP', title: 'Chỉ xem bản tiếng Nhật' },
  { id: 'vi', label: 'VI', title: 'Chỉ xem bản tiếng Việt' },
  { id: 'dual', label: 'Đối chiếu', title: 'Xem hai bản cạnh nhau' },
];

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
        action="page-prev" icon={ChevronLeft} label="Trang trước" title={`Trang trước (${name})`}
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
        action="page-next" icon={ChevronRight} label="Trang sau" title={`Trang sau (${name})`}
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
              {items.map(({ action, icon: Icon, label, run, checked }) => (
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
    { action: 'new-note', icon: StickyNote, label: 'Tạo ghi chú cho trang này', run: p.newNote },
    { action: 'pin', icon: Pin, label: 'Ghim trang này', run: p.pin, checked: p.pinned },
  ];
  if (dual) {
    pageItems.push({ action: 'align', icon: AlignVerticalJustifyCenter, label: 'Căn lại hai bản', run: p.align });
  }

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

          <div className="stt-seg" role="group" aria-label="Bản đang xem">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className="stt-seg-btn"
                data-action={`mode-${m.id}`}
                title={m.title}
                aria-pressed={p.mode === m.id}
                onClick={() => p.setMode(m.id)}
              >
                {m.label}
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
              action="zoom-in" icon={Plus} label="Phóng to"
              disabled={zoom >= ZOOM_MAX} onClick={() => zoomBy(ZOOM_STEP)}
            />
            <IconBtn
              action="box" icon={Scan} label="Khoanh vùng"
              title={p.box ? 'Thôi khoanh vùng' : 'Khoanh một vùng trên trang'}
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
            type="button"
            className="stt-btn stt-notes"
            data-action="notes"
            title="Sổ tay ghi chú"
            aria-label="Sổ tay"
            aria-pressed={p.panel === 'notes'}
            onClick={() => p.show('notes')}
          >
            <BookMarked size={16} strokeWidth={1.8} aria-hidden="true" />
            <span className="stt-label">Sổ tay</span>
          </button>
          <OptionsMenu groups={[pageItems, otherItems]} />
          <IconBtn action="close" icon={X} label="Đóng" title="Đóng trình đọc" onClick={p.close} />
        </div>
      </div>
    </header>
  );
}
