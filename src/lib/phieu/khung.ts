/**
 * Khung dùng chung của bộ phiếu đổi số — port 1:1 từ noi-dung/phieu-python/khung.py.
 *
 * Bảng đối chiếu khi port một dạng từ Python:
 *
 *   rng.randint(a, b)          -> rng.randint(a, b)        (gồm cả b)
 *   rng.randrange(a, b, s)     -> rng.randrange(a, b, s)   (không gồm b)
 *   rng.choice(seq)            -> rng.choice(seq)
 *   rng.random()               -> rng.random()
 *   rng.uniform(a, b)          -> rng.uniform(a, b)
 *   rng.shuffle(x)             -> rng.shuffle(x)
 *   f"{x:g}"                   -> fmtG(x)                  (6 chữ số có nghĩa)
 *   f"{x:.5g}"                 -> fmtG(x, 5)
 *   f"{x:.2f}"                 -> x.toFixed(2)
 *   f"{n:08b}"                 -> n.toString(2).padStart(8, "0")
 *   so_dep(x, 3)               -> soDep(x, 3)
 *   dinh_dang(x, "V", 5)       -> dinhDang(x, "V", 5)
 *   buoc(ten, ct, gt, dv)      -> buoc(ten, ct, gt, dv)
 *   ket_qua(da, dv, *b)        -> ketQua(da, dv, ...b)
 *   round(x)                   -> roundHalfEven(x)         (Python làm tròn về số chẵn)
 *   math.degrees / radians     -> degrees / radians
 *
 * Không cần bám đúng chuỗi số ngẫu nhiên của Python: chỉ GOLDEN (tham số cố
 * định) mới phải ra đúng đáp án sách.
 *
 * Phần HIỆN số (dinhDang, fmtG, coDinh, toFixed) cố ý làm tròn kiểu 四捨五入
 * (đúng nửa thì làm tròn lên, như lời giải đề thi Nhật), KHÔNG theo kiểu "nửa về
 * số chẵn" của Python. Hai bên chỉ khác nhau khi số nằm đúng giữa:
 * 1156.25 -> TS "1156.3", Python "1156.2". Đừng "sửa" cho giống Python.
 */

import type { Dang, LoiGiai, ThamSo } from "./kieu";

/* ---------------- số ngẫu nhiên có hạt giống ---------------- */

/** Bộ sinh số ngẫu nhiên mulberry32, cùng hạt giống thì cùng dãy số. */
export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = seed >>> 0;
  }
  /** Số thực trong [0, 1). */
  random(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Số nguyên trong [a, b], gồm cả hai đầu. */
  randint(a: number, b: number): number {
    return a + Math.floor(this.random() * (b - a + 1));
  }
  /** Như range(start, stop, step) của Python: không gồm stop. */
  randrange(start: number, stop?: number, step = 1): number {
    if (stop === undefined) {
      stop = start;
      start = 0;
    }
    const n = Math.ceil((stop - start) / step);
    if (n <= 0) throw new Error(`randrange rỗng: (${start}, ${stop}, ${step})`);
    return start + step * Math.floor(this.random() * n);
  }
  uniform(a: number, b: number): number {
    return a + (b - a) * this.random();
  }
  choice<T>(seq: readonly T[]): T {
    if (seq.length === 0) throw new Error("choice trên dãy rỗng");
    return seq[Math.floor(this.random() * seq.length)]!;
  }
  /** Trộn tại chỗ (Fisher–Yates). */
  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    return arr;
  }
  /** Lấy k phần tử khác nhau. */
  sample<T>(seq: readonly T[], k: number): T[] {
    return this.shuffle([...seq]).slice(0, k);
  }
}

/** Hạt giống mới cho một bài (32 bit). */
export function hatGiongMoi(): number {
  return Math.floor(Math.random() * 4294967296) >>> 0;
}

/* ---------------- định dạng số kiểu Python ---------------- */

/** format(x, f".{sig}g") của Python. Mặc định 6 chữ số như f"{x:g}". */
export function fmtG(x: number, sig = 6): string {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
  if (x === 0) return Object.is(x, -0) ? "-0" : "0";
  const p = Math.max(1, sig);
  const [mant, expStr] = x.toExponential(p - 1).split("e");
  const exp = Number(expStr);
  if (exp < -4 || exp >= p) {
    const m = mant!.includes(".") ? mant!.replace(/0+$/, "").replace(/\.$/, "") : mant!;
    const ae = Math.abs(exp);
    return `${m}e${exp < 0 ? "-" : "+"}${ae < 10 ? "0" + ae : ae}`;
  }
  const s = x.toFixed(Math.max(0, p - 1 - exp));
  return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
}

/** round(x, nd) của Python (nd có thể âm). */
export function roundTo(x: number, nd = 0): number {
  if (nd >= 0) return Number(x.toFixed(nd));
  const k = 10 ** -nd;
  return roundHalfEven(x / k) * k;
}

/** round(x) của Python: nửa thì về số chẵn (round(2.5) = 2). */
export function roundHalfEven(x: number): number {
  const r = Math.round(x);
  return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
}

export const degrees = (rad: number) => (rad * 180) / Math.PI;
export const radians = (deg: number) => (deg * Math.PI) / 180;

/** Làm tròn về 2 hoặc 3 chữ số có nghĩa. */
export function soDep(value: number, chuSo = 3): number {
  if (chuSo !== 2 && chuSo !== 3) throw new Error("Số chữ số có nghĩa phải là 2 hoặc 3");
  return Number(fmtG(value, chuSo));
}

/** Làm tròn về chuSo chữ số có nghĩa, viết dạng thường (3700, 96.7, 0.0123). */
function coDinh(value: number, chuSo: number): string {
  let exp = Math.floor(Math.log10(Math.abs(value)));
  const rounded = roundTo(value, chuSo - 1 - exp);
  exp = rounded ? Math.floor(Math.log10(Math.abs(rounded))) : exp;
  const text = rounded.toFixed(Math.max(0, chuSo - 1 - exp));
  return text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
}

const SO_MU: Record<string, string> = {
  "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
};

/** Viết một giá trị để hiện: 5 chữ số có nghĩa, số rất lớn/nhỏ thì "1.2 × 10⁻⁵". */
export function dinhDang(value: number | string, donVi = "", chuSo = 5): string {
  let number: string;
  if (typeof value === "string") {
    number = value;
  } else if (value && Math.abs(value) >= 1e-4 && Math.abs(value) < 1e9) {
    number = coDinh(value, chuSo);
  } else {
    number = fmtG(value || 0, chuSo);
    if (number.includes("e")) {
      const [mantissa, exponent] = number.split("e");
      const mu = String(Number(exponent))
        .split("")
        .map((c) => SO_MU[c] ?? c)
        .join("");
      number = `${mantissa} × 10${mu}`;
    }
  }
  return donVi ? `${number} ${donVi}` : number;
}

/** Một bước giải: "Tên. công thức = giá trị đơn vị." */
export function buoc(ten: string, congThuc: string, giaTri: number | string, donVi = ""): string {
  return `${ten}. ${congThuc} = ${dinhDang(giaTri, donVi)}.`;
}

export function ketQua(dapAn: number | string, donVi: string, ...cacBuoc: string[]): LoiGiai {
  return { dapAn, donVi, buoc: cacBuoc };
}

/* ---------------- chấm và phương án nhiễu ---------------- */

/** Khoảng cách tương đối theo số có độ lớn lớn hơn. */
export function cachNhau(a: number, b: number): number {
  const scale = Math.max(Math.abs(a), Math.abs(b));
  return scale ? Math.abs(a - b) / scale : 0;
}

/** Đại lượng phần trăm có đáp án > 50 (hiệu suất, η…). */
export function phanTramLon(answer: number, donVi: string): boolean {
  return donVi === "%" && answer > 50;
}

/**
 * Chấm một đáp án nhập tay.
 * Số: đúng khi sai số tương đối ≤ max(dang.saiSo, 0.5 %) — học viên làm tròn
 * 3 chữ số như đề thi vẫn được tính đúng. Phần trăm lớn (hiệu suất): lệch tuyệt
 * đối ≤ 0.15 điểm %. Chuỗi: so nguyên văn sau khi bỏ khoảng trắng, không phân
 * biệt hoa thường.
 */
export function chamDapAn(loiGiai: LoiGiai, nhap: string, saiSo: number): boolean {
  const da = loiGiai.dapAn;
  if (typeof da === "string") {
    const chuan = (s: string) => s.replace(/\s+/g, "").toLowerCase();
    return chuan(nhap) === chuan(da);
  }
  const so = Number(
    nhap
      .replace(/\s+/g, "")
      .replace(",", ".")
      .replace(/[×x*]10\^?/i, "e"),
  );
  if (!Number.isFinite(so)) return false;
  if (phanTramLon(da, loiGiai.donVi)) return Math.abs(so - da) <= 0.15;
  return cachNhau(so, da) <= Math.max(saiSo, 0.005);
}

/** Trả về 5 phương án và vị trí đáp án đúng (đánh số từ 1). Port của chon5(). */
export function chon5(
  dang: Dang,
  params: ThamSo,
  answer: number,
  rng: Rng,
  donVi = "",
): { options: number[]; dung: number } {
  if (!Number.isFinite(answer)) throw new Error(`${dang.id}: trắc nghiệm cần đáp án số hữu hạn`);
  const lon = phanTramLon(answer, donVi);
  const options = [answer];
  const candidates: number[] = (dang.loiSai ?? []).map(([, fn]) => fn(params));
  if (lon) {
    for (const step of [0.4, 0.8, 1.2, 1.6, 2.0]) for (const sign of [1, -1]) candidates.push(answer + sign * step);
  } else {
    for (const f of [0.8, 1.25, 0.64, 1.56, 0.91, 1.1, 0.5, 2]) candidates.push(answer * f);
  }
  if (answer === 0) candidates.push(0.1, -0.1, 0.2, -0.2);
  for (const c of candidates) {
    if (!Number.isFinite(c)) continue;
    let far: boolean;
    if (lon) {
      if (!(c > 0 && c < 100)) continue;
      far = options.every((old) => Math.abs(c - old) >= 0.3);
    } else {
      if (donVi === "%" && answer > 0 && answer <= 100 && !(c > 0 && c <= 100)) continue;
      const shown = Number(fmtG(c, 5));
      far = options.every(
        (old) => cachNhau(c, old) > 0.03 && cachNhau(shown, Number(fmtG(old, 5))) > 0.03,
      );
    }
    if (far) options.push(c);
    if (options.length === 5) {
      rng.shuffle(options);
      return { options, dung: options.indexOf(answer) + 1 };
    }
  }
  throw new Error(`${dang.id}: không đủ 5 phương án cách nhau đủ xa`);
}

/** Số chữ số có nghĩa để hiện phương án: 3; trùng thì 4; vẫn trùng thì 5. */
export function chuSoPhieu(options: number[], donVi = ""): number {
  for (const digits of [3, 4]) {
    if (new Set(options.map((v) => dinhDang(v, donVi, digits))).size === options.length) return digits;
  }
  return 5;
}
