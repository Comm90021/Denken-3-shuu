import type { Dang, ThamSo } from "../../kieu";
import { buoc, cachNhau, ketQua } from "../../khung";

const SYM: Record<string, string> = { and: "AND", or: "OR", xor: "XOR", nand: "NAND" };
const TEN_PHEP: Record<string, string> = {
  and: "論理積(AND)",
  or: "論理和(OR)",
  xor: "排他的論理和(EX-OR)",
  nand: "否定的論理積(NAND)",
};

/** f"{n:0{w}b}" của Python. */
const nhiPhan = (n: number, w: number): string => n.toString(2).padStart(w, "0");

function giaTriBit(p: ThamSo): Record<string, number> {
  const a: number = p["a"];
  const b: number = p["b"];
  return { and: a & b, or: a | b, xor: a ^ b, nand: 255 - (a & b) };
}

/** Bốn phương án nhiễu nguyên, đều là lỗi hay gặp của người học. */
function phuongAnNhieu(p: ThamSo): number[] {
  const q = p["q"];
  if (q === "to_dec") {
    const s: string = p["s"];
    const v = parseInt(s, 16);
    const d2 = parseInt(s[0]!, 16);
    return [
      v - d2 * 240, // quên trọng số 256 của chữ số hàng cao (dùng 16)
      Math.floor(v / 16), // bỏ chữ số cuối
      v * 16, // thêm một số 0 thừa
      v + 256, // cộng nhầm trọng số 256
    ];
  }
  if (q === "twos") {
    const n: number = p["n"] ?? 8;
    const x: number = p["x"];
    const half = 2 ** (n - 1);
    const full = 2 ** n;
    const ans = full - x;
    return [
      x, // không đổi dấu
      ans ^ half, // đảo bit dấu
      full - 2 * x, // lấy bù sai
      half + x, // nhầm bit dấu
    ];
  }
  const values = giaTriBit(p);
  const others = Object.entries(values)
    .filter(([k]) => k !== q)
    .map(([, v]) => v);
  return [...others, p["a"] & (255 - p["b"])]; // thêm: A AND (NOT B)
}

function giai(p: ThamSo) {
  const q = p["q"];
  if (q === "to_dec") {
    const s: string = p["s"];
    const v = parseInt(s, 16);
    const [d0, d1, d2] = [...s].map((c) => parseInt(c, 16));
    return ketQua(
      v,
      "",
      buoc("Đổi sang thập phân theo trọng số lũy thừa của 16", `(${s})16 = ${d0} × 16² + ${d1} × 16 + ${d2}`, v, ""),
    );
  }
  if (q === "twos") {
    const n: number = p["n"] ?? 8;
    const x: number = p["x"];
    const code = 2 ** n - x;
    return ketQua(
      code,
      "",
      buoc(`Biểu diễn nhị phân của ${x} trong ${n} bit`, `${x} = (${nhiPhan(x, n)})2`, x, ""),
      buoc("Bù 2 = (đảo bit) + 1, tức 2ⁿ − x", `${2 ** n} − ${x} = (${nhiPhan(code, n)})2`, code, ""),
    );
  }
  const a: number = p["a"];
  const b: number = p["b"];
  const v = giaTriBit(p)[q]!;
  return ketQua(
    v,
    "",
    buoc(`Phép ${SYM[q]} theo từng bit (không cộng số học)`, `(${nhiPhan(a, 8)})2 ${SYM[q]} (${nhiPhan(b, 8)})2 = (${nhiPhan(v, 8)})2`, v, ""),
  );
}

function duXa(p: ThamSo): boolean {
  const values = [giai(p).dapAn as number, ...phuongAnNhieu(p)];
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      if (!(cachNhau(values[i]!, values[j]!) > 0.05)) return false;
    }
  }
  return true;
}

export const DANG: Dang = {
  id: "KIKAI-11-2.doi_co_so",
  muc: "KIKAI-11-2",
  ten: "Đổi cơ số, bù 2 và phép logic trên số nhị phân",
  saiSo: 0.001,
  golden: [
    // 例題13 (ア): (9C4)16 = 2500.
    { thamSo: { q: "to_dec", s: "9C4" }, dapAn: 2500, nguon: "KIKAI_JP p.437 例題13 (ア)" },
    // 例題13 (オ): bù 2 của +625 = (271)16 trong 12 bit là (D8F)16 = 3471 (đề bài 12 bit, dạng này dùng 8 bit).
    { thamSo: { q: "twos", n: 12, x: 625 }, dapAn: 3471, nguon: "KIKAI_JP p.437 例題13 (オ)" },
    // 例題14: A = (11000011)2, B = (10100101)2.
    { thamSo: { q: "and", a: 0b11000011, b: 0b10100101 }, dapAn: 129, nguon: "KIKAI_JP p.438 例題14 (ア): (81)16 = (129)10" },
    { thamSo: { q: "or", a: 0b11000011, b: 0b10100101 }, dapAn: 231, nguon: "KIKAI_JP p.438 例題14 (イ): (E7)16 = (231)10" },
    { thamSo: { q: "xor", a: 0b11000011, b: 0b10100101 }, dapAn: 102, nguon: "KIKAI_JP p.438 例題14 (ウ): (66)16 = (102)10" },
    { thamSo: { q: "nand", a: 0b11000011, b: 0b10100101 }, dapAn: 126, nguon: "KIKAI_JP p.438 例題14 (エ): (7E)16 = (126)10" },
  ],
  tao(rng) {
    for (;;) {
      const q = rng.choice(["to_dec", "and", "or", "xor", "nand", "twos"]);
      let p: ThamSo;
      if (q === "to_dec") p = { q, s: rng.randrange(256, 4096).toString(16).toUpperCase() };
      else if (q === "twos") p = { q, n: 8, x: rng.randrange(1, 128) };
      else p = { q, a: rng.randrange(0, 256), b: rng.randrange(0, 256) };
      if (duXa(p)) return p;
    }
  },
  giai,
  de(p) {
    const q = p["q"];
    if (q === "to_dec") {
      const s = p["s"];
      return { ja: `16進数 (${s})16 を10進数で表したもの`, vi: `Đổi số thập lục phân (${s})16 sang thập phân.` };
    }
    if (q === "twos") {
      const n: number = p["n"] ?? 8;
      const x = p["x"];
      return {
        ja: `${n} ビットの2の補数表現で −${x} を表したビットパターンを，符号なし10進数で表したもの`,
        vi: `Mã bù hai ${n} bit của −${x}, đọc theo số nguyên không dấu (thập phân).`,
      };
    }
    const a: number = p["a"];
    const b: number = p["b"];
    return {
      ja: `2進数 A = (${nhiPhan(a, 8)})2，B = (${nhiPhan(b, 8)})2 について，A と B のビットごとの${TEN_PHEP[q]}の結果を10進数で表したもの`,
      vi: `Cho A = (${nhiPhan(a, 8)})2 và B = (${nhiPhan(b, 8)})2 (8 bit). Tính A ${SYM[q]} B theo từng bit, rồi đổi kết quả sang thập phân.`,
    };
  },
  loiSai: [
    ["Nhầm chữ số hàng cao khi đổi cơ số, hoặc phép logic/bù 2 sai", (p) => phuongAnNhieu(p)[0]!],
    ["Bỏ chữ số cuối, đảo bit dấu, hoặc phép logic khác", (p) => phuongAnNhieu(p)[1]!],
    ["Thêm số 0 thừa, lấy bù sai, hoặc phép logic khác", (p) => phuongAnNhieu(p)[2]!],
    ["Cộng nhầm trọng số, hoặc phép logic khác", (p) => phuongAnNhieu(p)[3]!],
  ],
};
