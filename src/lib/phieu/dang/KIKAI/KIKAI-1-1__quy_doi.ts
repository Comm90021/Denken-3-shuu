import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

const CAP_DIEN_AP: Array<[number, number]> = [
  [6600, 210], [6600, 105], [3300, 210], [3300, 105], [22000, 6600], [6600, 440],
];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function nhamQuyDoi(p: Record<string, any>): number {
  const a = p.n1 / p.n2;
  return ({ a: 1 / a, v: p.v * a, i: p.v / (a * p.z), z: a * p.z } as Record<string, number>)[p.q]!;
}

export const DANG: Dang = {
  id: "KIKAI-1-1.quy_doi",
  muc: "KIKAI-1-1",
  ten: "Tỉ số vòng dây và quy đổi đại lượng",
  saiSo: 0.001,
  golden: [
    { thamSo: { n1: 2550, n2: 85, v: 6300, z: 7, q: "v" }, dapAn: 210, nguon: "KIKAI_JP p.35 例題1 (3)" },
    { thamSo: { n1: 2550, n2: 85, v: 6300, z: 7, q: "i" }, dapAn: 1, nguon: "KIKAI_JP p.35 例題1 (3)" },
    { thamSo: { n1: 2550, n2: 85, v: 6300, z: 7, q: "a" }, dapAn: 30, nguon: "KIKAI_JP p.35 例題1" },
    { thamSo: { n1: 2550, n2: 85, v: 6300, z: 7, q: "z" }, dapAn: 6300, nguon: "KIKAI_JP p.35 例題1 (V₁/I₁) · p.37 例題3 (1)" },
  ],
  tao(rng) {
    // Cặp điện áp định mức chuẩn (V1, V2); N1/N2 = V1/V2 và cả hai số vòng trong 20–6000.
    const [v1, v2] = rng.choice(CAP_DIEN_AP);
    const g = gcd(v1, v2);
    const num = v1 / g;
    const den = v2 / g;
    const kMin = Math.max(-Math.floor(-20 / num), -Math.floor(-20 / den));
    const kMax = Math.min(Math.floor(6000 / num), Math.floor(6000 / den));
    const k = rng.randint(kMin, kMax);
    return { n1: num * k, n2: den * k, v: v1, z: rng.randint(3, 20), q: rng.choice(["a", "v", "i", "z"]) };
  },
  giai(p) {
    const { n1, n2, v, z, q } = p;
    const a = n1 / n2;
    const ratio = buoc("Tỉ số vòng dây", `a = ${n1}/${n2}`, a);
    if (q === "a") return ketQua(a, "", ratio);
    if (q === "z") {
      const zp = a * a * z;
      return ketQua(zp, "Ω", ratio, buoc("Quy đổi về sơ cấp", `Z′ = a²Z = ${fmtG(a, 5)}² × ${z}`, zp, "Ω"));
    }
    const v2 = v / a;
    const voltage = buoc("Áp thứ cấp", `V₂ = V₁/a = ${v}/${fmtG(a, 5)}`, v2, "V");
    if (q === "v") return ketQua(v2, "V", ratio, voltage);
    const i2 = v2 / z;
    const i1 = i2 / a;
    return ketQua(
      i1,
      "A",
      ratio,
      voltage,
      buoc("Dòng tải (GOC-02)", `I₂ = ${fmtG(v2, 5)}/${z}`, i2, "A"),
      buoc("Quy đổi dòng về sơ cấp", `I₁ = ${fmtG(i2, 5)}/${fmtG(a, 5)}`, i1, "A"),
    );
  },
  de(p) {
    const { n1, n2, v, z, q } = p;
    let ja = `一次巻数 ${n1}，二次巻数 ${n2} の理想単相変圧器がある。`;
    let vi = `Máy biến áp một pha lý tưởng có ${n1} vòng sơ cấp, ${n2} vòng thứ cấp.`;
    if (q === "a") return { ja: ja + "巻数比 N₁/N₂", vi: vi + " Tính tỉ số N₁/N₂." };
    if (q === "v") return { ja: ja + `一次側に ${v} V を加えたときの二次電圧`, vi: vi + ` Cấp sơ cấp ${v} V. Tính áp thứ cấp.` };
    ja += `二次側に ${z} Ω の抵抗負荷を接続する。`;
    vi += ` Mắc tải thuần trở ${z} Ω ở thứ cấp.`;
    if (q === "z") return { ja: ja + "一次側に換算した負荷インピーダンスの大きさ", vi: vi + " Tính trở kháng tải quy đổi về sơ cấp." };
    return { ja: ja + `一次側に ${v} V を加えたときの一次電流`, vi: vi + ` Cấp sơ cấp ${v} V. Tính dòng sơ cấp.` };
  },
  loiSai: [["Đảo tỉ số, lấy dòng thứ cấp hoặc quên bình phương a", nhamQuyDoi]],
};
