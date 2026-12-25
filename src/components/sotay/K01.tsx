import { useId, useState, type ReactNode } from 'react';
import {
  BookOpen, Check, ChevronDown, ExternalLink, NotebookPen, RotateCcw, TriangleAlert, Zap,
} from 'lucide-react';
import './k01.css';

export interface K01Props {
  jump: (ma: string, page: number, y: number) => void;
  practice: (id: string) => void;
  journal: Record<string, string>;
  save: (key: string, value: string) => void;
  notes: () => void;
  errors: string[];
}

type Jump = K01Props['jump'];
type SectionId = 'doi' | 'trong' | 'visao' | 'thu' | 'giang';

/* ---------- Mảnh dùng chung ---------- */

function Ja({ children }: { children: ReactNode }) {
  return <span lang="ja">{children}</span>;
}

function PageLink({ jump, ma = 'K01', page, y, children }: {
  jump: Jump; ma?: string; page: number; y: number; children: ReactNode;
}) {
  return (
    <button type="button" className="k01-link" onClick={() => jump(ma, page, y)}>
      <BookOpen size={14} aria-hidden="true" /> {children}
    </button>
  );
}

function Section({ title, hint, open, onToggle, children }: {
  title: string; hint: string; open: boolean; onToggle: () => void; children: ReactNode;
}) {
  const id = useId();
  return (
    <section className="k01-section">
      <h3 className="k01-section-head">
        <button type="button" id={`${id}-h`} aria-expanded={open} aria-controls={`${id}-b`} onClick={onToggle}>
          <span>
            <strong>{title}</strong>
            <small>{hint}</small>
          </span>
          <ChevronDown size={18} aria-hidden="true" className="k01-chevron" />
        </button>
      </h3>
      <div id={`${id}-b`} role="region" aria-labelledby={`${id}-h`} className="k01-body" hidden={!open}>
        {children}
      </div>
    </section>
  );
}

/* ---------- 1. Ngoài đời ---------- */

function RealWorld() {
  return (
    <>
      <div className="k01-photos">
        <figure>
          <img src="./so-tay/transformer.jpg" alt="Máy biến áp phân phối ở Mỹ, nhìn từ bên ngoài" loading="lazy" />
          <figcaption>
            Máy biến áp phân phối ở Mỹ. Ảnh DMGualtieri · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0</a>.{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Power_Transformer.jpg" target="_blank" rel="noreferrer">
              Ảnh gốc <ExternalLink size={12} aria-hidden="true" />
            </a>
          </figcaption>
        </figure>
        <figure>
          <img src="./so-tay/cutaway.jpg" alt="Máy biến áp một pha treo cột của Canada, vỏ được cắt để thấy bên trong" loading="lazy" />
          <figcaption>
            Máy một pha treo cột của Canada, đã cắt vỏ. Ảnh Z22 · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>, nguyên bản.{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Pole_mounted_single-phase_transformer_cutaway.jpg" target="_blank" rel="noreferrer">
              Ảnh gốc <ExternalLink size={12} aria-hidden="true" />
            </a>
          </figcaption>
        </figure>
      </div>
      <p>
        Ở Nhật, <Ja>柱上変圧器</Ja> (ちゅうじょうへんあつき, máy treo cột) thường hạ 6.600 V xuống 210/105 V cho
        nhà dân. Tỉ số khoảng 31 : 1 ở phía 210 V.
      </p>
      <p>
        Hai ảnh trên là máy Bắc Mỹ. Cuộn thứ cấp kiểu <em>split-phase</em> có điểm giữa, cho hai nửa 120 V.
        Điện áp khác Nhật, nguyên lý vẫn là một.
      </p>
      <p className="k01-note">
        Trong ảnh cắt vỏ, thử tìm lõi thép và các lớp dây quấn trước khi sang phần sau. Ngoài thực địa, chỉ quan sát từ xa.
      </p>
    </>
  );
}

/* ---------- 2. Bên trong ---------- */

const PARTS = {
  source: {
    ja: '電源', yomi: 'でんげん', vi: 'Nguồn xoay chiều',
    text: 'Đặt điện áp V₁ lên cuộn sơ cấp. Điện áp phải biến thiên: nguồn một chiều ổn định không duy trì được điện áp cảm ứng ở phía thứ cấp.',
  },
  primary: {
    ja: '一次巻線', yomi: 'いちじまきせん', vi: 'Cuộn sơ cấp',
    text: 'N₁ vòng dây có lớp cách điện, nhận năng lượng từ nguồn. Lớp cách điện buộc dòng đi hết từng vòng, không tắt sang vòng bên hay sang lõi.',
  },
  core: {
    ja: '成層鉄心', yomi: 'せいそうてっしん', vi: 'Lõi thép ghép lá',
    text: 'Dẫn từ thông qua cả hai cuộn. Các lá thép mỏng cách điện với nhau để giảm dòng điện xoáy, nhờ đó giảm tổn hao và nóng lõi.',
  },
  flux: {
    ja: '主磁束', yomi: 'しゅじそく', vi: 'Từ thông chính Φ',
    text: 'Phần từ thông móc vòng qua cả hai cuộn, là cầu nối năng lượng giữa chúng. Mũi tên chỉ chiều tại một thời điểm; nửa chu kỳ sau thì đảo lại.',
  },
  leak: {
    ja: '漏れ磁束', yomi: 'もれじそく', vi: 'Từ thông rò',
    text: 'Phần chỉ móc vòng với một cuộn rồi khép qua không khí hoặc dầu. Trong mạch tương đương, nó là điện kháng rò nối tiếp.',
  },
  secondary: {
    ja: '二次巻線', yomi: 'にじまきせん', vi: 'Cuộn thứ cấp',
    text: 'N₂ vòng dây nhận điện áp cảm ứng và cấp cho tải. Ít vòng hơn sơ cấp thì hạ áp; dòng lớn hơn nên dây thường to hơn.',
  },
  load: {
    ja: '負荷', yomi: 'ふか', vi: 'Tải',
    text: 'Quyết định dòng I₂ = V₂/R. Khi tải cần nhiều dòng hơn, cuộn sơ cấp cũng lấy thêm dòng từ nguồn.',
  },
} as const;

type PartId = keyof typeof PARTS;
const PART_IDS = Object.keys(PARTS) as PartId[];

const CORE_PATH = 'M150 50H370V250H150Z M195 95V205H325V95Z';
const SHEETS = [16, 12, 8, 4, 0];
const PRIMARY_TURNS = Array.from({ length: 9 }, (_, i) => 108 + i * 10.5);
const SECONDARY_TURNS = [120, 140, 160, 180];

function Schematic({ part, pick }: { part: PartId; pick: (p: PartId) => void }) {
  const g = (id: PartId) => ({
    className: `k01-part k01-part-${id}${part === id ? ' is-on' : ''}`,
    onClick: () => pick(id),
  });
  // Hình bấm được bằng chuột; hàng nút bên dưới là lối tương đương cho bàn phím và trình đọc màn hình.
  return (
    <svg className="k01-svg" viewBox="0 0 520 290" aria-hidden="true" focusable="false">
      <g {...g('core')}>
        {SHEETS.map((d) => (
          <path key={d} d={CORE_PATH} fillRule="evenodd" transform={`translate(${d} ${-d})`} className="k01-sheet" />
        ))}
        <text x="268" y="24">鉄心</text>
      </g>
      <g {...g('flux')}>
        <rect x="172.5" y="72.5" width="175" height="155" rx="14" className="k01-hit" />
        <rect x="172.5" y="72.5" width="175" height="155" rx="14" className="k01-flux" />
        <path d="M253 65l14 7.5-14 7.5z M267 220l-14 7.5 14 7.5z" className="k01-flux-tip" />
        <text x="292" y="91">Φ</text>
      </g>
      <g {...g('leak')}>
        <path d="M202 102C254 108 254 192 202 200 M322 112C282 120 282 182 322 190" className="k01-hit" />
        <path d="M202 102C254 108 254 192 202 200 M322 112C282 120 282 182 322 190" className="k01-leak" />
        <text x="266" y="156">漏れ</text>
      </g>
      <g {...g('source')}>
        <path d="M143 108H60V192H143" className="k01-wire" />
        <circle cx="60" cy="150" r="23" className="k01-device" />
        <path d="M47 150c4-12 9-12 13 0s9 12 13 0" className="k01-wire" />
        <text x="60" y="220">電源 V₁</text>
      </g>
      <g {...g('primary')}>
        <rect x="138" y="100" width="74" height="100" className="k01-area" />
        {PRIMARY_TURNS.map((y) => <path key={y} d={`M143 ${y}H208`} className="k01-turn" />)}
        <text x="172" y="276">一次 N₁</text>
      </g>
      <g {...g('load')}>
        <path d="M392 120H460V180H392" className="k01-wire" />
        <rect x="448" y="129" width="24" height="42" className="k01-device" />
        <text x="460" y="208">負荷 R</text>
      </g>
      <g {...g('secondary')}>
        <rect x="316" y="110" width="80" height="80" className="k01-area" />
        {SECONDARY_TURNS.map((y) => <path key={y} d={`M322 ${y}H390`} className="k01-turn k01-turn-thick" />)}
        <text x="352" y="276">二次 N₂</text>
      </g>
    </svg>
  );
}

function Inside() {
  const [part, setPart] = useState<PartId>('primary');
  const info = PARTS[part];
  return (
    <>
      <p>Bấm vào hình hoặc chọn tên. Thử đoán nhiệm vụ của bộ phận trước khi đọc.</p>
      <Schematic part={part} pick={setPart} />
      <div className="k01-chips" role="group" aria-label="Chọn bộ phận">
        {PART_IDS.map((id) => (
          <button type="button" key={id} aria-pressed={part === id} onClick={() => setPart(id)}>
            {PARTS[id].vi}
          </button>
        ))}
      </div>
      <div className="k01-partcard" aria-live="polite">
        <p className="k01-term"><Ja>{info.ja}</Ja> <span lang="ja" className="k01-yomi">{info.yomi}</span></p>
        <strong>{info.vi}</strong>
        <p>{info.text}</p>
      </div>
      <p className="k01-small">Hình nguyên lý: số vòng và kích thước chỉ mang tính tượng trưng.</p>
    </>
  );
}

/* ---------- 3. Vì sao ---------- */

const LEVELS = ['1. Trực giác', '2. Faraday', '3. a² và giới hạn'];

function Why({ jump }: { jump: Jump }) {
  const [level, setLevel] = useState(0);
  return (
    <>
      <div className="k01-levels" role="group" aria-label="Chọn mức giải thích">
        {LEVELS.map((name, i) => (
          <button type="button" key={name} aria-pressed={level === i} onClick={() => setLevel(i)}>{name}</button>
        ))}
      </div>

      {level === 0 && (
        <>
          <p><strong>Hai cuộn dây không nối điện với nhau. Chúng dùng chung một từ thông.</strong></p>
          <ol className="k01-steps">
            <li>Điện áp xoay chiều ở sơ cấp tạo từ thông biến thiên trong lõi.</li>
            <li>Từ thông ấy đi qua cuộn thứ cấp và sinh điện áp ở đó.</li>
            <li>Nối tải vào, dòng I₂ sinh lực từ hóa chống lại từ thông.</li>
            <li>V₁ vẫn đòi hỏi gần như cùng một từ thông, nên sơ cấp lấy thêm dòng để bù lại.</li>
          </ol>
          <p>Vì thế tải ở thứ cấp tăng thì dòng sơ cấp tăng theo, dù không có dây nối trực tiếp.</p>
          <PageLink jump={jump} page={30} y={0.05}>Đọc nguyên lý, K01 tr. 30</PageLink>
        </>
      )}

      {level === 1 && (
        <>
          <p>Mỗi vòng dây chịu cùng một tốc độ biến thiên từ thông. Cuộn càng nhiều vòng, điện áp càng lớn.</p>
          <div className="k01-formula">
            <p>|e| = N · |dΦ/dt|</p>
            <p>E = 4,44 · f · N · Φ<sub>m</sub></p>
            <small>E: V (hiệu dụng) · f: Hz · Φ<sub>m</sub>: Wb (giá trị đỉnh)</small>
          </div>
          <p>Hai cuộn có cùng f và Φ<sub>m</sub>, nên khi chia hai vế chỉ còn số vòng:</p>
          <div className="k01-formula">
            <p>V₁/V₂ = N₁/N₂ = a</p>
            <p>N₁I₁ = N₂I₂ → I₁ = I₂/a</p>
            <small>Máy lý tưởng: V₁I₁ = V₂I₂. Áp giảm a lần thì dòng tăng a lần.</small>
          </div>
          <div className="k01-links">
            <PageLink jump={jump} page={32} y={0.39}>Công thức (1.5), K01 tr. 32</PageLink>
            <PageLink jump={jump} ma="R06" page={83} y={0.05}>Ôn nền, R06 tr. 83</PageLink>
          </div>
        </>
      )}

      {level === 2 && (
        <>
          <p>Nhìn từ sơ cấp, tải Z₂ trông lớn gấp a² lần, vì áp nhân a còn dòng chia a:</p>
          <div className="k01-formula">
            <p>Z′ = V₁/I₁ = (a·V₂)/(I₂/a) = a²·Z₂</p>
            <small>Z tính bằng Ω. a không có đơn vị.</small>
          </div>
          <h4>Hai hiện tượng hay bị lẫn</h4>
          <div className="k01-pair">
            <div>
              <strong>Từ thông rò</strong>
              <p><Ja>漏れリアクタンス</Ja></p>
              <p>Nhánh <b>nối tiếp</b>. Sụt áp tăng theo <b>dòng tải</b>. Có mặt cả khi lõi chưa bão hòa.</p>
            </div>
            <div>
              <strong>Bão hòa lõi</strong>
              <p><Ja>磁気飽和</Ja></p>
              <p>Liên quan nhánh từ hóa <b>song song</b>. Xảy ra khi <b>V/(f·N)</b> quá lớn; dòng từ hóa tăng vọt và méo dạng.</p>
            </div>
          </div>
          <details className="k01-details">
            <summary>Khi nào được dùng mô hình lý tưởng?</summary>
            <ul>
              <li>Bỏ qua điện trở dây quấn và từ thông rò.</li>
              <li>Bỏ qua dòng không tải và tổn hao lõi.</li>
              <li>Lõi chưa bão hòa, nguồn hình sin.</li>
            </ul>
            <p>Đề cho %Z, tổn hao sắt/đồng hoặc hỏi độ sụt áp thì cần mạch tương đương đầy đủ hơn.</p>
          </details>
          <details className="k01-details">
            <summary>Bốn lỗi dễ mất điểm</summary>
            <ul>
              <li>Đảo a: ở đây a = N₁/N₂, lấy sơ cấp chia thứ cấp.</li>
              <li>Quy đổi trở kháng bằng a thay vì a².</li>
              <li>Quy đổi sai chiều: thứ cấp sang sơ cấp thì nhân a², ngược lại thì chia.</li>
              <li>Quên đổi kV sang V, mA sang A, hoặc lẫn giá trị đỉnh với hiệu dụng.</li>
            </ul>
          </details>
          <PageLink jump={jump} page={34} y={0.05}>Đọc tiếp, K01 tr. 34</PageLink>
        </>
      )}
    </>
  );
}

/* ---------- 4. Thí nghiệm ---------- */

interface Setup { v1: number; n1: number; n2: number; r: number; pair: boolean }
type Dir = 'tang' | 'nguyen' | 'giam';
type NumKey = 'v1' | 'n1' | 'n2' | 'r';

const BASE: Setup = { v1: 200, n1: 1000, n2: 100, r: 10, pair: false };
const DIRS: { id: Dir; label: string }[] = [
  { id: 'tang', label: 'Tăng' }, { id: 'nguyen', label: 'Giữ nguyên' }, { id: 'giam', label: 'Giảm' },
];
const DIR_TEXT: Record<Dir, string> = { tang: 'tăng', nguyen: 'giữ nguyên', giam: 'giảm' };
const DIR_MARK: Record<Dir, string> = { tang: '↑', nguyen: '=', giam: '↓' };
const SLIDERS: { key: NumKey; label: string; unit: string; min: number; max: number; step: number }[] = [
  { key: 'v1', label: 'Điện áp sơ cấp V₁', unit: 'V', min: 100, max: 400, step: 10 },
  { key: 'n1', label: 'Số vòng sơ cấp N₁', unit: 'vòng', min: 500, max: 2000, step: 100 },
  { key: 'n2', label: 'Số vòng thứ cấp N₂', unit: 'vòng', min: 50, max: 500, step: 10 },
  { key: 'r', label: 'Điện trở tải R', unit: 'Ω', min: 5, max: 40, step: 1 },
];

function solve(s: Setup) {
  const a = s.n1 / s.n2;
  const v2 = s.v1 / a;
  const i2 = v2 / s.r;
  return {
    a, v2, i2, i1: i2 / a, p: v2 * i2, z: a * a * s.r,
    phi: (s.v1 / (4.44 * 50 * s.n1)) * 1000, // mWb, 50 Hz
  };
}
type Result = ReturnType<typeof solve>;

const ROWS: { key: Exclude<keyof Result, 'a'>; label: string; unit: string }[] = [
  { key: 'v2', label: 'V₂', unit: 'V' },
  { key: 'i2', label: 'I₂', unit: 'A' },
  { key: 'i1', label: 'I₁', unit: 'A' },
  { key: 'p', label: 'P', unit: 'W' },
  { key: 'z', label: 'Z′', unit: 'Ω' },
  { key: 'phi', label: 'Φm', unit: 'mWb' },
];

const formatter = new Intl.NumberFormat('vi-VN', { maximumSignificantDigits: 4 });
const fmt = (n: number) => formatter.format(n);

function direction(now: number, before: number): Dir {
  if (Math.abs(now - before) <= 1e-9 * Math.max(Math.abs(now), Math.abs(before))) return 'nguyen';
  return now > before ? 'tang' : 'giam';
}

const sameSetup = (a: Setup, b: Setup) => a.v1 === b.v1 && a.n1 === b.n1 && a.n2 === b.n2 && a.r === b.r;

function describe(s: Setup) {
  const load = s.pair ? '2 × 10 Ω song song (5 Ω)' : `${fmt(s.r)} Ω`;
  return `${fmt(s.v1)} V · ${fmt(s.n1)} : ${fmt(s.n2)} vòng · tải ${load}`;
}

function explainV2(guess: Dir, before: Setup, now: Setup): string {
  const b = solve(before);
  const n = solve(now);
  const truth = direction(n.v2, b.v2);
  const lead = guess === truth ? 'Đúng.' : `Bạn đoán ${DIR_TEXT[guess]}, kết quả là ${DIR_TEXT[truth]}.`;
  const onlyLoad = before.v1 === now.v1 && before.n1 === now.n1 && before.n2 === now.n2;
  if (onlyLoad) {
    const slip = guess === truth
      ? ''
      : ' Có thể bạn đang nghĩ đến máy thật, nơi áp thay đổi chút ít theo tải vì điện trở dây và điện kháng rò.';
    return `${lead}${slip} Trong mô hình lý tưởng, V₂ do V₁ và tỉ số vòng quyết định; đổi tải không đổi V₂.`;
  }
  if (truth === 'nguyen') return `${lead} V₁ và tỉ số vòng thay đổi bù nhau, nên V₂ = V₁·N₂/N₁ không đổi.`;
  return `${lead} V₂ = V₁·N₂/N₁ đi từ ${fmt(b.v2)} V sang ${fmt(n.v2)} V.`;
}

function explainI1(guess: Dir, before: Setup, now: Setup): string {
  const b = solve(before);
  const n = solve(now);
  const truth = direction(n.i1, b.i1);
  const chain = `I₁ = V₁/Z′, từ ${fmt(before.v1)}/${fmt(b.z)} = ${fmt(b.i1)} A sang ${fmt(now.v1)}/${fmt(n.z)} = ${fmt(n.i1)} A.`;
  if (guess === truth) return `Đúng. ${chain}`;
  let slip = '';
  if (guess === 'nguyen') slip = ' Dòng sơ cấp không cố định theo nguồn: nó đi theo dòng tải và tỉ số vòng.';
  else if (truth === 'tang' && now.pair && !before.pair) slip = ' Mắc thêm tải song song làm điện trở chung giảm, nên dòng phải tăng.';
  else if (truth === 'nguyen') slip = ' Các thay đổi ở đây bù nhau.';
  else slip = ' Hãy xét Z′ trước: Z′ nhỏ đi thì nguồn phải cấp nhiều dòng hơn, và ngược lại.';
  return `Bạn đoán ${DIR_TEXT[guess]}, kết quả là ${DIR_TEXT[truth]}.${slip} ${chain}`;
}

function Guess({ label, value, onChange, disabled }: {
  label: string; value: Dir | null; onChange: (d: Dir) => void; disabled: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="k01-choice" disabled={disabled}>
      <legend>{label}</legend>
      {DIRS.map((d) => (
        <label key={d.id}>
          <input type="radio" name={name} checked={value === d.id} onChange={() => onChange(d.id)} />
          <span>{d.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Lab() {
  const id = useId();
  const [prior, setPrior] = useState<Setup>(BASE);
  const [now, setNow] = useState<Setup>(BASE);
  const [guessV2, setGuessV2] = useState<Dir | null>(null);
  const [guessI1, setGuessI1] = useState<Dir | null>(null);
  const [shown, setShown] = useState(false);

  const start = (before: Setup, next: Setup) => {
    setPrior(before);
    setNow(next);
    setGuessV2(null);
    setGuessI1(null);
    setShown(false);
  };
  // Sau khi đã xem kết quả, lần vừa xem trở thành mốc so sánh cho thay đổi kế tiếp.
  const slide = (key: NumKey, value: number) =>
    start(shown ? now : prior, { ...now, [key]: value, pair: key === 'r' ? false : now.pair });

  const before = solve(prior);
  const after = solve(now);
  const unchanged = sameSetup(prior, now);
  const ready = !unchanged && guessV2 !== null && guessI1 !== null;
  const fluxRatio = after.phi / solve(BASE).phi;

  return (
    <>
      <p>Mốc ban đầu: 200 V, 1.000 : 100 vòng, tải 10 Ω. Chọn một thay đổi, đoán, rồi mới đóng điện.</p>
      <div className="k01-presets">
        <button type="button" aria-pressed={!now.pair && sameSetup(now, { ...BASE, r: 20 })} onClick={() => start(BASE, { ...BASE, r: 20 })}>
          <strong>Thay bằng 20 Ω</strong><small>một điện trở lớn hơn</small>
        </button>
        <button type="button" aria-pressed={now.pair && sameSetup(now, { ...BASE, r: 5 })} onClick={() => start(BASE, { ...BASE, r: 5, pair: true })}>
          <strong>2 × 10 Ω song song</strong><small>mắc thêm một tải giống hệt</small>
        </button>
      </div>

      <details className="k01-details">
        <summary>Tự chỉnh V₁, N₁, N₂, R</summary>
        {SLIDERS.map((s) => (
          <div className="k01-slider" key={s.key}>
            <label htmlFor={`${id}-${s.key}`}>{s.label}</label>
            <output htmlFor={`${id}-${s.key}`}>{fmt(now[s.key])} {s.unit}</output>
            <input
              id={`${id}-${s.key}`} type="range" min={s.min} max={s.max} step={s.step} value={now[s.key]}
              aria-valuetext={`${fmt(now[s.key])} ${s.unit}`}
              onChange={(e) => slide(s.key, Number(e.currentTarget.value))}
            />
          </div>
        ))}
      </details>

      <dl className="k01-setups">
        <div><dt>Lần trước</dt><dd>{describe(prior)}</dd></div>
        <div><dt>Lần này</dt><dd>{unchanged ? 'Chưa thay đổi gì' : describe(now)}</dd></div>
      </dl>

      <Guess label="So với lần trước, V₂ sẽ…" value={guessV2} onChange={setGuessV2} disabled={unchanged || shown} />
      <Guess label="So với lần trước, I₁ sẽ…" value={guessI1} onChange={setGuessI1} disabled={unchanged || shown} />

      <div className="k01-actions">
        <button type="button" className="k01-primary" disabled={!ready || shown} onClick={() => setShown(true)}>
          <Zap size={16} aria-hidden="true" /> Xem kết quả
        </button>
        <button type="button" className="k01-secondary" onClick={() => start(BASE, BASE)}>
          <RotateCcw size={15} aria-hidden="true" /> Về mốc ban đầu
        </button>
      </div>

      <table className="k01-table">
        <caption>Kết quả tính theo mô hình lý tưởng</caption>
        <thead><tr><th scope="col">Đại lượng</th><th scope="col">Lần trước</th><th scope="col">Lần này</th></tr></thead>
        <tbody>
          {ROWS.map((row) => {
            const d = direction(after[row.key], before[row.key]);
            return (
              <tr key={row.key}>
                <th scope="row">{row.label} <small>({row.unit})</small></th>
                <td>{fmt(before[row.key])}</td>
                <td>
                  {shown ? (
                    <>
                      {fmt(after[row.key])}{' '}
                      <span className={`k01-dir k01-dir-${d}`} aria-hidden="true">{DIR_MARK[d]}</span>
                      <span className="k01-sr">{DIR_TEXT[d]}</span>
                    </>
                  ) : <span aria-label="chưa mở">?</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div aria-live="polite">
        {shown && guessV2 && guessI1 && (
          <div className="k01-explain">
            <p><strong>V₂.</strong> {explainV2(guessV2, prior, now)}</p>
            <p><strong>I₁.</strong> {explainI1(guessI1, prior, now)}</p>
            <p>
              <strong>Kiểm tra.</strong> V₁I₁ = V₂I₂ = {fmt(after.p)} W; Z′ = {fmt(after.a)}² × {fmt(now.r)} = {fmt(after.z)} Ω.
            </p>
            {fluxRatio > 1 && (
              <p>
                <strong>Lưu ý.</strong> Φm đang gấp {fmt(fluxRatio)} lần mốc ban đầu. Cần đặc tuyến của lõi thật để biết khi nào bão hòa. Mô hình này bỏ qua hiệu ứng đó.
              </p>
            )}
            <p className="k01-small">Chỉnh tiếp thanh trượt, lần vừa rồi sẽ thành mốc so sánh.</p>
          </div>
        )}
      </div>
      <p className="k01-small">
        Mô hình để học: tải thuần trở, bỏ qua tổn hao, từ thông rò và bão hòa. Φm tính ở 50 Hz. Không dùng để chọn thiết bị hay thao tác điện.
      </p>
    </>
  );
}

/* ---------- 5. Tự giảng ---------- */

const QUESTIONS: { id: string; topic: string; ask: string; answer: string; review: SectionId; reviewLabel: string }[] = [
  {
    id: 'q1', topic: 'Dòng tải', review: 'thu', reviewLabel: 'Làm lại thí nghiệm',
    ask: 'Tải ở thứ cấp lấy thêm dòng. Vì sao dòng sơ cấp cũng tăng, dù hai cuộn không nối điện?',
    answer: 'I₂ tăng tạo lực từ hóa N₂I₂ chống lại từ thông. V₁ gần như ấn định từ thông, nên I₁ phải tăng để N₁I₁ bù lại. Về năng lượng, công suất ra tăng thì công suất vào cũng tăng.',
  },
  {
    id: 'q2', topic: 'Hệ số a²', review: 'visao', reviewLabel: 'Xem lại mức 3',
    ask: 'Vì sao quy đổi trở kháng từ thứ cấp sang sơ cấp phải nhân a², không phải a?',
    answer: 'Trở kháng là áp chia dòng. Sang sơ cấp, áp nhân a và dòng chia a, nên tỉ số nhân a hai lần. Với a = 10, tải 10 Ω trông như 1.000 Ω.',
  },
  {
    id: 'q3', topic: 'Rò và bão hòa', review: 'visao', reviewLabel: 'Xem lại mức 3',
    ask: 'Vì sao điện kháng tản thường coi là hằng số, còn dòng từ hóa lại méo khi lõi bão hòa?',
    answer: 'Từ thông tản chủ yếu qua không khí nên điện kháng tản thường được coi gần như hằng số. Lõi thép có đặc tuyến từ hóa phi tuyến. Khi gần bão hòa, để từ thông tăng thêm một ít cần dòng từ hóa tăng rất mạnh, khiến dạng sóng dòng bị méo.',
  },
];

const CONFIDENCE = [
  { id: 'on', label: 'Cần ôn lại' },
  { id: 'tam', label: 'Tạm ổn' },
  { id: 'chac', label: 'Tự giảng được' },
];

function Question({ q, index, journal, save, goTo }: {
  q: (typeof QUESTIONS)[number]; index: number; journal: K01Props['journal'];
  save: K01Props['save']; goTo: (s: SectionId) => void;
}) {
  const id = useId();
  const answerKey = `k01:${q.id}:answer`;
  const confidenceKey = `k01:${q.id}:confidence`;
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const confidence = journal[confidenceKey];

  return (
    <article className="k01-question">
      <h4><span>{index + 1}. {q.topic}</span></h4>
      <label htmlFor={id}>{q.ask}</label>
      <textarea
        id={id} rows={3} placeholder="Nói thành lời, hoặc ghi vài dòng (không bắt buộc)"
        value={draft ?? journal[answerKey] ?? ''}
        onChange={(e) => {
          setDraft(e.currentTarget.value);
          save(answerKey, e.currentTarget.value);
        }}
      />
      <button type="button" className="k01-secondary" aria-expanded={open} aria-controls={`${id}-a`} onClick={() => setOpen(!open)}>
        {open ? 'Ẩn ý chính' : 'Đối chiếu ý chính'}
      </button>
      <p id={`${id}-a`} className="k01-answer" hidden={!open}>{q.answer}</p>
      <fieldset className="k01-choice">
        <legend>Bạn tự thấy</legend>
        {CONFIDENCE.map((c) => (
          <label key={c.id}>
            <input type="radio" name={`${id}-c`} checked={confidence === c.id} onChange={() => save(confidenceKey, c.id)} />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      {confidence === 'on' && (
        <button type="button" className="k01-link" onClick={() => goTo(q.review)}>{q.reviewLabel}</button>
      )}
    </article>
  );
}

function SelfExplain({ journal, save, goTo }: Pick<K01Props, 'journal' | 'save'> & { goTo: (s: SectionId) => void }) {
  return (
    <>
      <p>Gấp sách lại. Các phần trên cũng đã đóng. Giảng như đang nói với người chưa học điện, rồi mới mở ý chính.</p>
      {QUESTIONS.map((q, i) => <Question key={q.id} q={q} index={i} journal={journal} save={save} goTo={goTo} />)}
    </>
  );
}

/* ---------- Thẻ thiết bị, bài tập, lỗi ---------- */

function DeviceCard({ journal, save }: Pick<K01Props, 'journal' | 'save'>) {
  const owned = journal['k01:card'] === '1';
  const sure = QUESTIONS.filter((q) => journal[`k01:${q.id}:confidence`] === 'chac').length;
  return (
    <section className={`k01-card${owned ? ' is-owned' : ''}`} aria-label="Thẻ thiết bị máy biến áp">
      <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
        <circle cx="40" cy="30" r="17" /><circle cx="40" cy="50" r="17" />
        <path d="M40 4V13M40 67V76" />
      </svg>
      <div>
        <p className="k01-term"><Ja>変圧器</Ja> <span lang="ja" className="k01-yomi">へんあつき</span></p>
        <p>Máy biến áp · áp theo a, dòng theo 1/a, trở kháng theo a²</p>
        <p className="k01-small">Tự giảng được {sure}/{QUESTIONS.length} ý</p>
        <div aria-live="polite">
          {owned ? (
            <span className="k01-owned"><Check size={15} aria-hidden="true" /> Đã có trong sổ</span>
          ) : (
            <button type="button" className="k01-primary" onClick={() => save('k01:card', '1')}>Cất thẻ vào sổ</button>
          )}
        </div>
      </div>
    </section>
  );
}

function Exercises({ jump, practice }: Pick<K01Props, 'jump' | 'practice'>) {
  return (
    <section className="k01-block">
      <h3>Ví dụ và bài tập</h3>
      <div className="k01-links">
        <PageLink jump={jump} page={35} y={0.44}>Ví dụ 1, tr. 35</PageLink>
        <PageLink jump={jump} page={36} y={0.73}>Ví dụ 2, tr. 36</PageLink>
        <PageLink jump={jump} page={37} y={0.294}>Ví dụ 3, tr. 37</PageLink>
      </div>
      <p className="k01-warning">
        <TriangleAlert size={17} aria-hidden="true" />
        <span>
          <strong>Sách in nhầm ở ví dụ 3:</strong> I₂ bị gọi là điện áp. Đọc đúng là <Ja>二次電流</Ja> (にじでんりゅう), dòng điện thứ cấp, đơn vị A.
        </span>
      </p>
      <div className="k01-links">
        <button type="button" className="k01-link" onClick={() => practice('KIKAI-1-1.quy_doi')}>Luyện tính quy đổi</button>
        <button type="button" className="k01-link" onClick={() => practice('kikai:kikair6-1-8')}>Đề R6 lần 1, câu 8</button>
        <button type="button" className="k01-link" onClick={() => practice('kikai:kikaih27-8')}>Đề H27, câu 8</button>
        <button type="button" className="k01-link" onClick={() => practice('kikai:kikaih26-7')}>Đề H26, câu 7</button>
      </div>
    </section>
  );
}

function Mistakes({ errors, notes }: Pick<K01Props, 'errors' | 'notes'>) {
  return (
    <section className="k01-block">
      <h3>Lỗi của bạn ở bài này</h3>
      {errors.length > 0
        ? <ul className="k01-errors">{errors.map((e, i) => <li key={`${i}-${e}`}>{e}</li>)}</ul>
        : <p className="k01-small">Chưa ghi lỗi nào.</p>}
      <div className="k01-links">
        <button type="button" className="k01-link" onClick={notes}><NotebookPen size={14} aria-hidden="true" /> Mở ghi chú</button>
      </div>
    </section>
  );
}

/* ---------- Trang ---------- */

export default function K01({ jump, practice, journal, save, notes, errors }: K01Props) {
  const [open, setOpen] = useState<SectionId | null>(null);
  const section = (id: SectionId) => ({
    open: open === id,
    onToggle: () => setOpen(open === id ? null : id),
  });

  return (
    <div className="k01">
      <header className="k01-header">
        <p className="k01-eyebrow">K01 · Ngoài đời và vì sao</p>
        <h2>Máy biến áp một pha <span lang="ja">単相変圧器</span></h2>
        <div className="k01-intro">
          <p>Hai cuộn dây không nối điện với nhau, vì sao đèn ở phía thứ cấp vẫn sáng?</p>
          <p className="k01-small">Tiếng ù đều đều của máy là do lõi thép rung theo từ thông. Lưới 50 Hz thì nghe khoảng 100 Hz.</p>
        </div>
      </header>

      <Section title="Ngoài đời" hint="Nhìn vỏ máy, rồi nhìn vào trong" {...section('doi')}><RealWorld /></Section>
      <Section title="Bên trong có gì" hint="7 bộ phận trên một sơ đồ" {...section('trong')}><Inside /></Section>
      <Section title="Vì sao" hint="Ba mức, từ trực giác đến a²" {...section('visao')}><Why jump={jump} /></Section>
      <Section title="Đoán rồi thử" hint="Đổi tải, xem dòng sơ cấp" {...section('thu')}><Lab /></Section>
      <Section title="Gấp sách, tự giảng" hint="3 câu, viết hoặc nói đều được" {...section('giang')}>
        <SelfExplain journal={journal} save={save} goTo={setOpen} />
      </Section>

      <Exercises jump={jump} practice={practice} />
      <Mistakes errors={errors} notes={notes} />
      <DeviceCard journal={journal} save={save} />
    </div>
  );
}
