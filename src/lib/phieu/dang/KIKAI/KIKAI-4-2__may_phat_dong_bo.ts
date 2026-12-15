import type { Dang, ThamSo } from "../../kieu";
import { buoc, degrees, fmtG, ketQua, radians, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

function saiDayPha(p: ThamSo): number {
  const q = p.q;
  if (q === "power") return 3 * dapAn(p);
  if (q === "angle") {
    // Lấy điện áp dây làm điện áp pha trong E = V + IZ rồi tính góc.
    const i = (p.s * 1e6) / (Math.sqrt(3) * p.line);
    const lag = Math.sqrt(1 - p.pf ** 2);
    const real = p.line + i * (p.r * p.pf + p.x * lag);
    const imag = i * (p.x * p.pf - p.r * lag);
    return degrees(Math.atan2(imag, real));
  }
  return dapAn({ ...p, q: q === "phase" ? "line" : "phase" });
}

function saiGianDo(p: ThamSo): number {
  const q = p.q;
  if (q === "power") return dapAn(p) / 3;
  const i = (p.s * 1e6) / (Math.sqrt(3) * p.line);
  if (q === "angle") return degrees(Math.atan2(p.line / Math.sqrt(3) + i * p.x * Math.sqrt(1 - p.pf ** 2), i * p.x * p.pf));
  return i * p.x * (q === "line" ? Math.sqrt(3) : 1);
}

export const DANG: Dang = {
  id: "KIKAI-4-2.may_phat_dong_bo",
  muc: "KIKAI-4-2",
  ten: "Giản đồ pha và góc tải máy phát đồng bộ",
  saiSo: 0.01,
  golden: [
    { thamSo: { q: "phase", s: 3.3, line: 6600, x: 12.5, r: 0.15, pf: 1 }, dapAn: 5280, nguon: "KIKAI_JP p.172 例題4" },
    { thamSo: { q: "angle", s: 5, line: 6600, x: 7.26, r: 0, pf: 0.8 }, dapAn: degrees(Math.atan2(0.44, 1)), nguon: "KIKAI_JP p.173 例題6 (a)" },
    { thamSo: { q: "line", s: 5, line: 6600, x: 7.26, r: 0, pf: 0.8 }, dapAn: 10830, nguon: "KIKAI_JP p.173 例題6 (b)" },
  ],
  tao(rng) {
    const line = rng.choice([3300, 6600, 11000, 22000]);
    const s = rng.choice([0.3, 0.5, 1, 2, 5, 10, 20, 50, 100]);
    let x = roundTo(((line ** 2 / (s * 1e6)) * rng.randint(28, 72)) / 100, 4);
    const q = rng.choice(["phase", "line", "angle", "power"]);
    if (q === "power") {
      x = roundTo((line ** 2 / (s * 1e6)) * rng.choice([0.9, 1.0, 1.1]), 4);
      return { q, line, x, e_line: Math.floor((line * rng.randint(105, 130)) / 100), delta: rng.randrange(15, 46, 5) };
    }
    return { q, s, line, x, r: 0, pf: rng.choice([0.8, 0.85, 0.9, 0.95, 1]) };
  },
  giai(p) {
    const { q, line, x } = p;
    const v = line / Math.sqrt(3);
    const phase = buoc("Quy đổi điện áp dây sang pha (GOC-08)", `V = ${line}/√3`, v, "V");
    if (q === "power") {
      const { e_line, delta } = p;
      const e = e_line / Math.sqrt(3);
      const power = (3 * v * e * Math.sin(radians(delta))) / (1000 * x);
      return ketQua(
        power,
        "kW",
        phase,
        buoc("Sức điện động pha", `E = ${e_line}/√3`, e, "V"),
        buoc("Công suất tác dụng ba pha", `P = 3VE sin δ/(1000Xₛ) = 3 × ${fmtG(v, 6)} × ${fmtG(e, 6)} × sin ${delta}°/(1000 × ${fmtG(x)})`, power, "kW"),
      );
    }
    const { pf, s, r } = p;
    const i = (s * 1e6) / (Math.sqrt(3) * line);
    const lag = Math.sqrt(1 - pf ** 2);
    const real = v + i * (r * pf + x * lag);
    const imag = i * (x * pf - r * lag);
    const steps = [
      phase,
      buoc("Dòng điện định mức (GOC-08)", `I = ${fmtG(s)} × 10⁶/(√3 × ${line})`, i, "A"),
      buoc("Thành phần cùng pha với V", `Re(E) = V + I(Rₐ cos θ + Xₛ sin θ) = ${fmtG(v, 6)} + ${fmtG(i, 6)} × (${fmtG(r)} × ${fmtG(pf)} + ${fmtG(x)} × ${fmtG(lag, 6)})`, real, "V"),
      buoc("Thành phần vuông pha với V", `Im(E) = I(Xₛ cos θ − Rₐ sin θ) = ${fmtG(i, 6)} × (${fmtG(x)} × ${fmtG(pf)} − ${fmtG(r)} × ${fmtG(lag, 6)})`, imag, "V"),
    ];
    if (q === "angle") {
      const delta = degrees(Math.atan2(imag, real));
      return ketQua(delta, "°", ...steps, buoc("Góc E vượt trước V (GOC-06)", `δ = arctan(${fmtG(imag, 6)}/${fmtG(real, 6)})`, delta, "°"));
    }
    const emf = Math.hypot(real, imag);
    steps.push(buoc("Độ lớn sức điện động pha (GOC-06)", `E = √(${fmtG(real, 6)}² + ${fmtG(imag, 6)}²)`, emf, "V"));
    if (q === "line") {
      return ketQua(Math.sqrt(3) * emf, "V", ...steps, buoc("Đổi sang sức điện động dây (GOC-08)", `E_d = √3 × ${fmtG(emf, 6)}`, Math.sqrt(3) * emf, "V"));
    }
    return ketQua(emf, "V", ...steps);
  },
  de(p) {
    const { q, line, x } = p;
    let ja = `Y 結線の円筒形三相同期発電機が線間電圧 ${line} V で運転している。1 相当たりの同期リアクタンスは ${fmtG(x)} Ω である。`;
    let vi = `Máy phát đồng bộ ba pha cực ẩn nối Y, điện áp dây ${line} V, Xₛ = ${fmtG(x)} Ω mỗi pha.`;
    if (q === "power") {
      return {
        ja: ja + `誘導起電力の線間値が ${p.e_line} V，負荷角が ${p.delta}° である。電機子抵抗と損失を無視したときの三相有効電力`,
        vi: vi + ` Sức điện động dây ${p.e_line} V, góc tải ${p.delta}°. Bỏ qua điện trở phần ứng và tổn hao. Tính công suất tác dụng ba pha.`,
      };
    }
    const { r, s, pf } = p;
    ja += `電機子抵抗を 1 相当たり ${fmtG(r)} Ω とする。定格容量 ${fmtG(s)} MV·A，力率 ${fmtG(pf)}${pf < 1 ? "（遅れ）" : ""} で運転するときの`;
    vi += ` Rₐ = ${fmtG(r)} Ω mỗi pha. Máy chạy ở dung lượng định mức ${fmtG(s)} MV·A với cosθ = ${fmtG(pf)}${pf < 1 ? " trễ" : ""}.`;
    const [jp, vn] = (
      {
        phase: ["1 相当たりの内部誘導起電力", "sức điện động nội pha"],
        line: ["内部誘導起電力の線間値", "sức điện động nội dây"],
        angle: ["負荷角", "góc tải"],
      } as Record<string, [string, string]>
    )[q]!;
    return { ja: ja + jp, vi: vi + ` Tính ${vn}.` };
  },
  loiSai: [
    ["Nhầm điện áp dây với điện áp pha", saiDayPha],
    ["Đảo hai cạnh của góc tải, bỏ điện áp cực hoặc chỉ tính công suất một pha", saiGianDo],
  ],
};
