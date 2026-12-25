import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, ChevronDown, Pencil, Plus, Search, Trash2, X,
} from 'lucide-react';
import mentors from './mentors.json';
import './mentors.css';

type Save = (key: string, value: string) => void;
type Journal = Record<string, string>;
type Note = { id: string; title: string; thought: string; ma: string };

type Props = {
  journal: Journal;
  save: Save;
  lesson: () => void;
  onNote: (id: string) => void;
  notes: Note[];
};

/* ---------- Dữ liệu lời dặn ---------- */

const TOPICS = [
  { id: 'hoc', label: 'Học và ôn thi' },
  { id: 'hoi', label: 'Dám hỏi' },
  { id: 'ghi', label: 'Ghi chép' },
  { id: 'nhin', label: 'Nghe và quan sát' },
  { id: 'nguoi', label: 'Làm cùng nhau' },
  { id: 'vap', label: 'Khi sai, khi nản' },
  { id: 'day', label: 'Chỉ lại người sau' },
] as const;

type Topic = (typeof TOPICS)[number]['id'];

/** Phân loại theo nội dung từng lời, khóa là tiêu đề trong mentors.json. */
const TIP_TOPICS: Record<string, readonly Topic[]> = {
  // Tú
  'Cuốn sổ ướt mưa': ['ghi'],
  'Gật đầu ba lần': ['hoi'],
  'Hai mươi phút trên tàu': ['hoc'],
  'Từ điển nhà ăn': ['hoi'],
  'Câu sai có ngày tháng': ['ghi', 'hoc'],
  'Đừng so với Suzuki-san': ['vap'],
  'Đọc to cho cái quạt nghe': ['hoc'],
  'Xin nói chậm': ['hoi'],
  'Ngày chẳng vào đầu chữ nào': ['vap', 'hoc'],
  'Đến sớm mười phút': ['nhin'],
  'Gọi về nhà': ['vap'],
  'Người mới hơn mình': ['day', 'hoi'],
  // Suzuki
  'Nghe trước đã': ['nhin'],
  'Biết lúc bình thường': ['nhin'],
  'Ghi con số, bỏ tính từ': ['ghi'],
  'Cà phê lon': ['nguoi'],
  'Một câu mỗi ngày': ['hoc'],
  "Nói 'tôi không biết'": ['hoi', 'vap'],
  'Nhìn tay người giỏi': ['nhin'],
  'Công thức gặp ngoài đời': ['hoc', 'nhin'],
  'Bàn giao ca': ['ghi', 'nguoi'],
  'Hôm tâm trạng xấu': ['vap', 'nguoi'],
  'Chỉ lại cho người khác': ['day'],
  'Bút dự phòng': ['ghi'],
  // Tanaka
  'Đơn vị là manh mối': ['hoc'],
  'Hỏi kèm phần đã thử': ['hoi'],
  'Vẽ lại hình của sách': ['hoc'],
  'Ước lượng trước': ['hoc'],
  'Ba cột sổ lỗi': ['ghi', 'hoc'],
  'Giữ lời giải dở': ['ghi', 'day'],
  '法規 không phải để thuộc lòng': ['hoc', 'vap'],
  'Báo tin xấu sớm': ['vap', 'nguoi'],
  'Hai cuốn sách là đủ': ['hoc'],
  'Giải thích không dùng thuật ngữ': ['day'],
  'Dừng đúng lúc': ['hoc', 'vap'],
  'Senpai cũng tra sách': ['day'],
  // Mori
  'Nhớ tên trước nhớ máy': ['nguoi'],
  'Họp sáng năm phút': ['nguoi'],
  'Khen cho đúng chỗ': ['nguoi', 'day'],
  'Góp ý sau bữa trưa': ['nguoi'],
  'Người ít nói': ['nguoi', 'nhin'],
  'Học cùng nhau thứ Tư': ['hoc', 'nguoi'],
  'Kỳ thi trượt': ['vap', 'hoc'],
  'Xin lỗi gọn': ['vap', 'nguoi'],
  'Việc nhỏ của người mới': ['nhin'],
  'Giao cả lý do': ['day', 'nguoi'],
  'Về đúng giờ': ['nguoi'],
  'Giữ người, giữ nghề': ['nguoi', 'day'],
  // Yamamoto
  'Cuốn sổ năm hai mươi ba tuổi': ['ghi', 'day'],
  'Bốn môn, nhiều mùa': ['hoc', 'vap'],
  'Câu hỏi của người mới': ['hoi'],
  'Đi bộ qua xưởng': ['nhin', 'nguoi'],
  'Im lặng trong phòng họp': ['nhin', 'nguoi'],
  'Tấm bằng trên tường': ['hoc'],
  'Bản nháp thứ ba': ['ghi'],
  'Lời hứa nhỏ': ['nguoi', 'ghi'],
  'Đọc sách cũ': ['hoc'],
  'Khi bị điều chuyển': ['vap', 'nguoi'],
  'Để người khác làm chậm': ['day'],
  'Chỗ ngồi cạnh cửa sổ': ['day'],
};

type Tip = {
  id: string;
  name: string;
  role: string;
  title: string;
  text: string;
  topics: readonly Topic[];
  haystack: string;
};

/** Bỏ dấu để gõ "tong tro" vẫn tìm được "tổng trở". */
function plain(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

const TIPS: Tip[] = mentors.flatMap((m) =>
  m.tips.map((t) => ({
    id: `${m.name}/${t.title}`,
    name: m.name,
    role: m.role,
    title: t.title,
    text: t.text,
    topics: TIP_TOPICS[t.title] ?? [],
    haystack: plain(`${t.title} ${t.text} ${m.name} ${m.role}`),
  })),
);

const savedKey = (id: string) => `mentor:saved:${id}`;
const triedKey = (id: string) => `mentor:tried:${id}`;
const teachKey = (id: string) => `mentor:teach:${id}`;
const REAL_PREFIX = 'mentor:real:';

/* ---------- Chân dung ---------- */

function Portrait({ name }: { name: string }) {
  let art: ReactNode;
  switch (name) {
    case 'Tú': // tóc bù xù, mũ bảo hộ mới tinh
      art = (
        <>
          <rect width="64" height="64" fill="#dcebdc" />
          <path d="M10 64c1-12 10-16 22-16s21 4 22 16z" fill="#6f9f86" />
          <path d="M27 42h10v8l-5 5-5-5z" fill="#e2ae86" />
          <ellipse cx="32" cy="34" rx="12" ry="13" fill="#f1c39c" />
          <path d="M19 32l1-10h24l1 10-4-5-3 3-4-4-4 4-4-3-3 3z" fill="#2c2420" />
          <path d="M17 24c0-10 6-15 15-15s15 5 15 15z" fill="#f4c64f" />
          <path d="M14 24h36v3H14z" fill="#d99f25" />
          <path d="M32 13v7M28.500 16.500h7" stroke="#075b45" strokeWidth="2.500" />
          <circle cx="27" cy="35" r="1.600" fill="#2c2420" />
          <circle cx="37" cy="35" r="1.600" fill="#2c2420" />
          <path d="M27 40q5 5 10 0" fill="none" stroke="#8a4a34" strokeWidth="1.700" strokeLinecap="round" />
        </>
      );
      break;
    case 'Suzuki': // mũ vải, chụp tai đeo cổ, ít cười
      art = (
        <>
          <rect width="64" height="64" fill="#d9e5ea" />
          <path d="M8 64c1-12 11-16 24-16s23 4 24 16z" fill="#3f6178" />
          <path d="M26 42h12v8l-6 4-6-4z" fill="#c78f68" />
          <path d="M21 25h22v11c0 7-5 12-11 12s-11-5-11-12z" fill="#dba57c" />
          <path d="M20 23h3v10h-3zM41 23h3v10h-3z" fill="#26282a" />
          <path d="M19 24c0-9 5-13 13-13s13 4 13 13z" fill="#2f4c5f" />
          <path d="M18 23h28c4 1 6 3 6 5-10-3-22-3-34-1z" fill="#223a4a" />
          <path d="M25 31h5M34 31h5" stroke="#26282a" strokeWidth="1.800" strokeLinecap="round" />
          <circle cx="27.500" cy="34.500" r="1.400" fill="#26282a" />
          <circle cx="36.500" cy="34.500" r="1.400" fill="#26282a" />
          <path d="M28 42h8" stroke="#7d4a33" strokeWidth="1.700" strokeLinecap="round" />
          <path d="M20 49c4 9 20 9 24 0" fill="none" stroke="#1f2d35" strokeWidth="2.500" />
          <rect x="16" y="45" width="7" height="10" rx="3" fill="#d58b22" />
          <rect x="41" y="45" width="7" height="10" rx="3" fill="#d58b22" />
        </>
      );
      break;
    case 'Tanaka': // tóc rẽ ngôi, kính tròn, bút cài túi áo
      art = (
        <>
          <rect width="64" height="64" fill="#f3e4c4" />
          <path d="M9 64c1-12 10-16 23-16s22 4 23 16z" fill="#f8f7f0" />
          <path d="M27 43h10v7l-5 4-5-4z" fill="#d9a47d" />
          <path d="M25 48l7 6 7-6 2 3-6 7-3-3-3 3-6-7z" fill="#dfe4dc" />
          <path d="M30 54h4l2 10h-8z" fill="#075b45" />
          <path d="M45 54v8" stroke="#b86e12" strokeWidth="2.500" strokeLinecap="round" />
          <ellipse cx="32" cy="32" rx="12" ry="14" fill="#efc09a" />
          <path d="M19 32c-3-14 4-20 14-20 9 0 14 7 12 20l-3-8c-6 0-11-2-14-6-1 4-4 6-7 7z" fill="#3b302a" />
          <g fill="#ffffff" fillOpacity=".55" stroke="#37434a" strokeWidth="1.600">
            <circle cx="26.500" cy="33" r="4.700" />
            <circle cx="37.500" cy="33" r="4.700" />
          </g>
          <path d="M31 32.500q1-1 2 0" fill="none" stroke="#37434a" strokeWidth="1.600" />
          <circle cx="26.500" cy="33" r="1.400" fill="#2b2522" />
          <circle cx="37.500" cy="33" r="1.400" fill="#2b2522" />
          <path d="M28 41q4 3 8 0" fill="none" stroke="#8a4a34" strokeWidth="1.600" strokeLinecap="round" />
        </>
      );
      break;
    case 'Mori': // vai rộng, tóc cắt cao, ria mép
      art = (
        <>
          <rect width="64" height="64" fill="#efd8c6" />
          <path d="M3 64c1-13 12-17 29-17s28 4 29 17z" fill="#65745b" />
          <path d="M25 42h14v8l-7 5-7-5z" fill="#bd835d" />
          <path d="M24 48l8 8 8-8 4 3-9 10-3-4-3 4-9-10z" fill="#4e5c46" />
          <circle cx="18" cy="33" r="3" fill="#d49b72" />
          <circle cx="46" cy="33" r="3" fill="#d49b72" />
          <path d="M18 24h28v11c0 9-6 14-14 14s-14-5-14-14z" fill="#dda87f" />
          <path d="M17 30v-9c1-7 7-10 15-10s14 3 15 10v9l-3-7H20z" fill="#57534e" />
          <path d="M17 24h3v8h-3zM44 24h3v8h-3z" fill="#aaa59b" />
          <path d="M23 29l6 1M41 29l-6 1" stroke="#46413c" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 34q2.500-2.500 5 0M35 34q2.500-2.500 5 0" fill="none" stroke="#332c28" strokeWidth="1.700" strokeLinecap="round" />
          <path d="M24 42c2-4 6-4 8-2 2-2 6-2 8 2-3 1-6 1-8-1-2 2-5 2-8 1z" fill="#57534e" />
          <path d="M29 45q3 2 6 0" fill="none" stroke="#7d4a33" strokeWidth="1.500" strokeLinecap="round" />
        </>
      );
      break;
    case 'Yamamoto': // tóc bạc, trán cao, com lê
      art = (
        <>
          <rect width="64" height="64" fill="#dfdfe8" />
          <path d="M8 64c1-12 11-16 24-16s23 4 24 16z" fill="#2f3a45" />
          <path d="M24 48h16l-8 16z" fill="#fbfaf4" />
          <path d="M30 52h4l1 12h-6z" fill="#a2562a" />
          <path d="M27 42h10v7l-5 4-5-4z" fill="#cf9b77" />
          <ellipse cx="32" cy="31" rx="12" ry="15" fill="#ecc3a2" />
          <path d="M19 34c-3-9-1-16 4-19-1 6-2 9-2 19zM45 34c3-9 1-16-4-19 1 6 2 9 2 19z" fill="#e9e8e3" />
          <path d="M22 17c3-7 17-8 20 0-6-3-13-3-20 0z" fill="#f5f4ef" />
          <path d="M27 21q5-1.500 10 0M24 39l2 2M40 39l-2 2" fill="none" stroke="#c4916d" strokeWidth="1.200" strokeLinecap="round" />
          <path d="M24 28q3-2 6 0M34 28q3-2 6 0" fill="none" stroke="#c9c7bf" strokeWidth="2" strokeLinecap="round" />
          <path d="M24.500 32.500q2.500 2 5 0M34.500 32.500q2.500 2 5 0" fill="none" stroke="#3a332f" strokeWidth="1.600" strokeLinecap="round" />
          <path d="M23 35h7.500v2q-3.700 3-7.500 0zM33.500 35H41v2q-3.700 3-7.500 0zM30.500 35.500h3" fill="none" stroke="#98752e" strokeWidth="1.100" />
          <path d="M28 42q4 2.500 8 0" fill="none" stroke="#8a4a34" strokeWidth="1.500" strokeLinecap="round" />
        </>
      );
      break;
    default:
      art = <rect width="64" height="64" fill="#dcebdc" />;
  }
  return (
    <svg className="mentor-portrait" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {art}
    </svg>
  );
}

/* ---------- Ô viết tự lưu ---------- */

/**
 * Trong lúc gõ, ô hiển thị bản nháp tại chỗ để con trỏ và bộ gõ tiếng Việt/Nhật
 * không bị giật dù phía cha cập nhật journal chậm. Mỗi lần đổi đều gọi save ngay.
 */
function JournalArea(props: {
  label: string; hint: string; storageKey: string; journal: Journal; save: Save;
}) {
  const { label, hint, storageKey, journal, save } = props;
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="mentor-field">
      <label className="mentor-label" htmlFor={id}>{label}</label>
      <textarea
        id={id}
        className="mentor-input mentor-lined"
        rows={4}
        placeholder={hint}
        value={draft ?? journal[storageKey] ?? ''}
        onChange={(e) => {
          setDraft(e.target.value);
          save(storageKey, e.target.value);
        }}
        onBlur={() => setDraft(null)}
      />
    </div>
  );
}

function BookmarkButton({ tip, journal, save }: { tip: Tip; journal: Journal; save: Save }) {
  const on = journal[savedKey(tip.id)] === '1';
  return (
    <button
      type="button"
      className="mentor-mark"
      aria-pressed={on}
      aria-label={`Đánh dấu: ${tip.title}`}
      title={on ? 'Bỏ đánh dấu' : 'Đánh dấu'}
      onClick={() => save(savedKey(tip.id), on ? '' : '1')}
    >
      <Bookmark size={19} fill={on ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}

/* ---------- Một lời dặn ---------- */

function TipDetail(props: {
  tip: Tip; journal: Journal; save: Save; onBack: () => void; onOpen: (id: string) => void;
}) {
  const { tip, journal, save, onBack, onOpen } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);

  const siblings = TIPS.filter((t) => t.name === tip.name);
  const at = siblings.findIndex((t) => t.id === tip.id);
  const prev = siblings[at - 1];
  const next = siblings[at + 1];

  return (
    <article className="mentor-detail">
      <div className="mentor-bar">
        <button type="button" className="mentor-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Về danh sách
        </button>
        <BookmarkButton tip={tip} journal={journal} save={save} />
      </div>
      <h3 className="mentor-detail-title" ref={heading} tabIndex={-1}>{tip.title}</h3>
      <figure className="mentor-quote">
        <blockquote className="mentor-quote-text">{tip.text}</blockquote>
        <figcaption className="mentor-person">
          <Portrait name={tip.name} />
          <span>
            <strong className="mentor-person-name">{tip.name}</strong>
            <span className="mentor-person-role">{tip.role}</span>
            <span className="mentor-fiction">Nhân vật hư cấu</span>
          </span>
        </figcaption>
      </figure>
      <JournalArea
        key={triedKey(tip.id)}
        label="Mình đã thử thế nào"
        hint="Thử lúc nào, chuyện gì xảy ra? Chưa thử thì cứ để trống."
        storageKey={triedKey(tip.id)}
        journal={journal}
        save={save}
      />
      <JournalArea
        key={teachKey(tip.id)}
        label="Nếu chỉ cho người sau"
        hint="Bạn sẽ nói lại điều này bằng lời của mình ra sao?"
        storageKey={teachKey(tip.id)}
        journal={journal}
        save={save}
      />
      <p className="mentor-quiet">Bạn viết đến đâu, sổ giữ đến đó.</p>
      <nav className="mentor-turn" aria-label={`Lời dặn khác của ${tip.name}`}>
        {prev ? (
          <button type="button" className="mentor-link" onClick={() => onOpen(prev.id)}>
            <ArrowLeft size={16} aria-hidden="true" /> {prev.title}
          </button>
        ) : <span />}
        {next && (
          <button type="button" className="mentor-link mentor-link-next" onClick={() => onOpen(next.id)}>
            {next.title} <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </nav>
    </article>
  );
}

/* ---------- Tờ giấy của Tanaka ---------- */

const LOADS = [
  { label: 'Tải A', amp: 2 },
  { label: 'Tải B', amp: 5 },
  { label: 'Tải C', amp: 10 },
] as const;

function k01Note(notes: Note[]): Note | undefined {
  const own = notes.filter((n) => n.ma.trim().toUpperCase() === 'K01');
  const about = /tong tro|mau so|dong dien|z\s*=|v\s*\/\s*i/;
  return own.find((n) => about.test(plain(`${n.title} ${n.thought}`))) ?? own[0];
}

function PaperStory({ notes, onNote, lesson }: Pick<Props, 'notes' | 'onNote' | 'lesson'>) {
  const [folded, setFolded] = useState(true);
  const [amp, setAmp] = useState<number>(LOADS[0].amp);
  const note = k01Note(notes);
  return (
    <details className="mentor-story">
      <summary className="mentor-story-head">
        <span>
          <strong className="mentor-story-title">Tờ giấy của Tanaka</strong>
          <span className="mentor-story-sub">Truyện ngắn hư cấu cho bài K01, gấp thử một tờ giấy</span>
        </span>
        <ChevronDown className="mentor-chevron" size={18} aria-hidden="true" />
      </summary>
      <div className="mentor-story-body">
        <p>
          Tanaka viết công thức tổng trở lên giấy, gấp nửa dưới ra sau rồi đưa cho Tú.
          Ba tải cùng mắc vào 100 V. “Tải nào có tổng trở lớn nhất?”
        </p>
        <div className="mentor-paper-row">
          <div
            className="mentor-paper"
            data-folded={folded}
            role="img"
            aria-label={folded ? 'Tờ giấy đang gấp, chỉ thấy Z = V' : 'Tờ giấy đã mở: Z = V / I'}
          >
            <div className="mentor-paper-top"><span>Z =</span><span>V</span></div>
            <div className="mentor-paper-flap"><span /><span className="mentor-paper-den">I</span></div>
          </div>
          <div className="mentor-story-side">
            <div className="mentor-chips" role="group" aria-label="Chọn tải">
              {LOADS.map(l=><button key={l.label} type="button" className="mentor-chip" aria-pressed={amp===l.amp} onClick={()=>setAmp(l.amp)}>{l.label}</button>)}
            </div>
            <p className="mentor-reading" aria-live="polite">
              V = 100 V<br/>
              {folded ? <>I = ?<br/><strong>Chưa tính được Z</strong></> : <>I = {amp} A<br/><strong>Z = 100 / {amp} = {100/amp} Ω</strong></>}
            </p>
            <button type="button" className="mentor-button" onClick={()=>setFolded(!folded)}>{folded?'Mở tờ giấy':'Gấp lại'}</button>
          </div>
        </div>
        <p>{folded?'Tú đổi từ tải này sang tải khác, trên giấy vẫn chỉ thấy Z = V. Nhìn vậy thì ba tải giống hệt nhau. Còn thiếu gì?':'Phần bị giấu là dòng điện. Cùng 100 V, tải nào cho dòng nhỏ hơn thì tổng trở lớn hơn. Đơn vị cũng nhắc điều đó. Vôn chia ampe mới ra ôm.'}</p>
        <div className="mentor-actions">
          <button type="button" className="mentor-button" onClick={lesson}><BookOpen size={16} aria-hidden="true"/> Mở bài K01</button>
          {note && <button type="button" className="mentor-link" onClick={()=>onNote(note.id)}>Ghi chú K01 · {note.title.trim()||'chưa có tiêu đề'}</button>}
        </div>
      </div>
    </details>
  );
}

function MentorBook({journal,save,lesson,onNote,notes}:Props){
  const [person,setPerson]=useState<string|null>(mentors[0]?.name??null);
  const [topic,setTopic]=useState<Topic|null>(null);
  const [onlySaved,setOnlySaved]=useState(false);
  const [query,setQuery]=useState('');
  const [openId,setOpenId]=useState<string|null>(null);
  const returnTo=useRef<string|null>(null);
  const current=TIPS.find(t=>t.id===openId);
  if(current)return <TipDetail key={current.id} tip={current} journal={journal} save={save} onOpen={setOpenId}
    onBack={()=>{returnTo.current=current.id;setOpenId(null)}}/>;
  const words=plain(query).split(/\s+/).filter(Boolean);
  const matches=TIPS.filter(t=>(topic===null||t.topics.includes(topic))&&(!onlySaved||journal[savedKey(t.id)]==='1')&&words.every(w=>t.haystack.includes(w)));
  const shown=person===null?matches:matches.filter(t=>t.name===person);
  const elsewhere=matches.length-shown.length;
  const filtering=topic!==null||onlySaved||words.length>0;
  const chosen=mentors.find(m=>m.name===person);
  return (
    <>
      <ol className="mentor-path" aria-label="Năm chặng đường nghề, từ người mới đến trưởng phòng">
        {mentors.map(m=>(
          <li className="mentor-step" key={m.name}>
            <button type="button" className="mentor-step-button" aria-pressed={person===m.name} title={m.role}
              onClick={()=>setPerson(person===m.name?null:m.name)}>
              <Portrait name={m.name}/>
              <span className="mentor-step-name">{m.name}</span>
              <span className="mentor-job">{m.role.split(',')[0]}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mentor-who">
        <span className="mentor-fiction">Năm nhân vật hư cấu</span>
        {chosen && <button type="button" className="mentor-link" onClick={()=>setPerson(null)}>Xem cả năm người</button>}
      </div>
      {person==='Tanaka'&&!filtering&&<PaperStory notes={notes} onNote={onNote} lesson={lesson}/>}
      <div className="mentor-tools">
        <div className="mentor-search">
          <Search size={17} aria-hidden="true"/>
          <input className="mentor-search-input" type="text" aria-label="Tìm trong lời dặn" placeholder="Tìm lời dặn…"
            value={query} onChange={e=>setQuery(e.target.value)}/>
          {query&&<button type="button" className="mentor-mark" aria-label="Xóa ô tìm" onClick={()=>setQuery('')}><X size={17} aria-hidden="true"/></button>}
        </div>
        <select aria-label="Lọc theo chủ đề" value={topic??""} onChange={e=>setTopic((e.target.value || null) as Topic|null)}>
        <option value="">Mọi chủ đề</option>
        {TOPICS.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
      </select>
        <button
          type="button"
          className="mentor-chip mentor-chip-saved"
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved(!onlySaved)}
        >
          <Bookmark size={14} aria-hidden="true" /> Đã đánh dấu
        </button>
      </div>

      <div className="mentor-count">
        <span role="status">{shown.length} lời dặn</span>
        {filtering && elsewhere > 0 && (
          <button type="button" className="mentor-link" onClick={() => setPerson(null)}>
            Xem thêm {elsewhere} lời của người khác
          </button>
        )}
        {filtering && (
          <button
            type="button"
            className="mentor-link"
            onClick={() => { setTopic(null); setOnlySaved(false); setQuery(''); }}
          >
            Bỏ lọc
          </button>
        )}
      </div>

      {shown.length > 0 ? (
        <ul className="mentor-list">
          {shown.map((t) => {
            const written = Boolean(journal[triedKey(t.id)]?.trim() || journal[teachKey(t.id)]?.trim());
            return (
              <li className="mentor-row" key={t.id}>
                <button
                  type="button"
                  className="mentor-row-open"
                  ref={(el) => {
                    if (el && returnTo.current === t.id) {
                      returnTo.current = null;
                      el.focus();
                    }
                  }}
                  onClick={() => setOpenId(t.id)}
                >
                  <span className="mentor-row-title">{t.title}</span>
                  <span className="mentor-row-text">{t.text}</span>
                  {(person === null || written) && (
                    <span className="mentor-row-meta">
                      {person === null && <span>{t.name}</span>}
                      {written && <span className="mentor-written">Bạn đã viết ở đây</span>}
                    </span>
                  )}
                </button>
                <BookmarkButton tip={t} journal={journal} save={save} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mentor-empty">
          {onlySaved && !topic && words.length === 0
            ? 'Chưa có lời nào được đánh dấu ở đây. Gặp lời nào muốn giữ, bấm hình dấu trang bên cạnh.'
            : 'Không có lời dặn nào khớp. Thử từ khác hoặc bỏ bớt bộ lọc.'}
        </p>
      )}
    </>
  );
}

/* ---------- Thầy ngoài đời của người dùng ---------- */

type RealEntry = {
  name: string; date: string; context: string; text: string; reflection: string; teach: string;
};

function parseEntry(raw: string): RealEntry | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return null;
    const rec = data as Record<string, unknown>;
    const str = (k: keyof RealEntry) => {
      const v = rec[k];
      return typeof v === 'string' ? v : '';
    };
    return {
      name: str('name'), date: str('date'), context: str('context'),
      text: str('text'), reflection: str('reflection'), teach: str('teach'),
    };
  } catch {
    return null;
  }
}

function isBlank(e: RealEntry): boolean {
  return ![e.name, e.context, e.text, e.reflection, e.teach].some((v) => v.trim());
}

function today(): string {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

function showDate(date: string): string {
  const [y, m, d] = date.split('-');
  return y && m && d ? `${d}/${m}/${y}` : date;
}

function RealEditor(props: {
  storageKey: string; initial: RealEntry; exists: boolean; save: Save; onDone: () => void;
}) {
  const { storageKey, initial, exists, save, onDone } = props;
  const id = useId();
  const [entry, setEntry] = useState(initial);
  const stored = useRef(exists);

  // Cả trang nằm trong một khóa nên mỗi lần gõ chỉ cần đúng một lần save.
  const change = (field: keyof RealEntry, value: string) => {
    const next = { ...entry, [field]: value };
    setEntry(next);
    if (stored.current || !isBlank(next)) {
      stored.current = true;
      save(storageKey, JSON.stringify(next));
    }
  };

  const area = (field: 'context' | 'text' | 'reflection' | 'teach', label: string, hint: string, rows: number) => (
    <div className="mentor-field">
      <label className="mentor-label" htmlFor={`${id}-${field}`}>{label}</label>
      <textarea
        id={`${id}-${field}`}
        className="mentor-input"
        rows={rows}
        placeholder={hint}
        value={entry[field]}
        onChange={(e) => change(field, e.target.value)}
      />
    </div>
  );

  return (
    <form
      className="mentor-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (stored.current && isBlank(entry)) save(storageKey, '');
        onDone();
      }}
    >
      <h3 className="mentor-form-title">{exists ? 'Sửa trang' : 'Trang mới'}</h3>
      <div className="mentor-form-pair">
        <div className="mentor-field">
          <label className="mentor-label" htmlFor={`${id}-name`}>Tên thầy, cô</label>
          <input
            id={`${id}-name`}
            className="mentor-input"
            type="text"
            autoFocus
            autoComplete="off"
            value={entry.name}
            onChange={(e) => change('name', e.target.value)}
          />
        </div>
        <div className="mentor-field">
          <label className="mentor-label" htmlFor={`${id}-date`}>Ngày</label>
          <input
            id={`${id}-date`}
            className="mentor-input"
            type="date"
            value={entry.date}
            onChange={(e) => change('date', e.target.value)}
          />
        </div>
      </div>
      {area('context', 'Hoàn cảnh', 'Lúc đó đang ở đâu, làm việc gì?', 2)}
      {area('text', 'Lời thầy dặn', 'Ghi gần đúng nguyên văn nhất có thể', 3)}
      {area('reflection', 'Mình nghĩ gì', 'Hiểu ra điều gì, còn chỗ nào băn khoăn?', 3)}
      {area('teach', 'Nếu chỉ cho người sau', 'Kể lại bằng lời của mình', 3)}
      <div className="mentor-actions">
        <button type="submit" className="mentor-button">Xong</button>
        <span className="mentor-quiet">Tự lưu trong lúc bạn viết.</span>
      </div>
    </form>
  );
}

function RealTeachers({ journal, save }: Pick<Props, 'journal' | 'save'>) {
  const [editing, setEditing] = useState<{ key: string; initial: RealEntry; exists: boolean } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  if (editing) {
    return (
      <RealEditor
        key={editing.key}
        storageKey={editing.key}
        initial={editing.initial}
        exists={editing.exists}
        save={save}
        onDone={() => setEditing(null)}
      />
    );
  }

  const entries = Object.entries(journal)
    .flatMap(([key, raw]) => {
      const entry = key.startsWith(REAL_PREFIX) && raw ? parseEntry(raw) : null;
      return entry ? [{ key, entry }] : [];
    })
    .sort((a, b) => b.entry.date.localeCompare(a.entry.date) || b.key.localeCompare(a.key));

  return (
    <>
      <div className="mentor-real-head">
        <p>Chỗ này dành cho người thật đã dạy bạn. Mọi trang ở đây do chính bạn viết.</p>
        <button
          type="button"
          className="mentor-button"
          onClick={() => {
            setDeleting(null);
            setEditing({
              key: `${REAL_PREFIX}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
              initial: { name: '', date: today(), context: '', text: '', reflection: '', teach: '' },
              exists: false,
            });
          }}
        >
          <Plus size={17} aria-hidden="true" /> Thêm lời dặn
        </button>
      </div>
      {entries.length === 0 && (
        <p className="mentor-empty">Chưa có trang nào. Nhớ được câu nào thì ghi câu đó, không cần đủ mọi ô.</p>
      )}
      {entries.map(({ key, entry }) => {
        const who = entry.name.trim() || 'Chưa ghi tên';
        return (
          <article className="mentor-real" key={key}>
            <header className="mentor-real-top">
              <h3 className="mentor-real-name">{who}</h3>
              {entry.date && <time dateTime={entry.date}>{showDate(entry.date)}</time>}
            </header>
            {entry.context.trim() && <p className="mentor-real-context">{entry.context}</p>}
            {entry.text.trim() && <blockquote className="mentor-real-text">{entry.text}</blockquote>}
            {entry.reflection.trim() && (
              <div className="mentor-real-part"><h4>Mình nghĩ gì</h4><p>{entry.reflection}</p></div>
            )}
            {entry.teach.trim() && (
              <div className="mentor-real-part"><h4>Nếu chỉ cho người sau</h4><p>{entry.teach}</p></div>
            )}
            {deleting === key ? (
              <div className="mentor-confirm" role="group" aria-label="Xác nhận xóa">
                <span>Xóa hẳn trang này? Không khôi phục được.</span>
                <button
                  type="button"
                  className="mentor-button mentor-button-danger"
                  onClick={() => { save(key, ''); setDeleting(null); }}
                >
                  Xóa trang
                </button>
                <button type="button" className="mentor-link" autoFocus onClick={() => setDeleting(null)}>
                  Giữ lại
                </button>
              </div>
            ) : (
              <div className="mentor-actions">
                <button
                  type="button"
                  className="mentor-link"
                  aria-label={`Sửa trang của ${who}`}
                  onClick={() => { setDeleting(null); setEditing({ key, initial: entry, exists: true }); }}
                >
                  <Pencil size={15} aria-hidden="true" /> Sửa
                </button>
                <button
                  type="button"
                  className="mentor-link mentor-link-danger"
                  aria-label={`Xóa trang của ${who}`}
                  onClick={() => setDeleting(key)}
                >
                  <Trash2 size={15} aria-hidden="true" /> Xóa
                </button>
              </div>
            )}
          </article>
        );
      })}
    </>
  );
}

/* ---------- Trang chính ---------- */

export default function Mentors(props: Props) {
  const [tab, setTab] = useState<'book' | 'real'>('book');
  return (
    <section className="mentor-root" aria-label="Lời senpai dặn">
      <header className="mentor-head">
        <h2 className="mentor-title">Lời senpai dặn</h2>
        <div className="mentor-tabs" role="group" aria-label="Chọn phần sổ">
          <button type="button" className="mentor-tab" aria-pressed={tab === 'book'} onClick={() => setTab('book')}>
            Năm người trong sổ
          </button>
          <button type="button" className="mentor-tab" aria-pressed={tab === 'real'} onClick={() => setTab('real')}>
            Thầy của mình ngoài đời
          </button>
        </div>
      </header>
      {tab === 'book'
        ? <MentorBook {...props} />
        : <RealTeachers journal={props.journal} save={props.save} />}
    </section>
  );
}
