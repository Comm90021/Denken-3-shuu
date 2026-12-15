import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

function saiDau(p: ThamSo): number {
  if (p.q === "terminal") {
    const e2 = dapAn({ ...p, q: "emf" });
    return e2 + ((1000 * p.out) / p.v) * p.r;
  }
  return dapAn({ ...p, r: -p.r });
}

function boSutAp(p: ThamSo): number {
  if (p.q === "terminal") return dapAn({ ...p, q: "emf" });
  return dapAn({ ...p, r: 0 });
}

export const DANG: Dang = {
  id: "KIKAI-3-3.may_phat",
  muc: "KIKAI-3-3",
  ten: "Máy phát một chiều kích từ độc lập và song song",
  saiSo: 0.001,
  golden: [
    { thamSo: { q: "emf", v: 200, out: 40, r: 0.05, n1: 1500, n2: 1000 }, dapAn: 140, nguon: "KIKAI_JP p.140 例題8" },
    { thamSo: { q: "shunt", v: 500, out: 200, r: 0.1, rf: 51.5, reg: 6, load: 0.5 }, dapAn: 536, nguon: "KIKAI_JP p.140 例題9" },
  ],
  tao(rng) {
    const v = rng.randrange(200, 521, 20);
    const i = rng.randrange(20, 401, 10);
    const drop = (v * rng.choice([6, 7, 8])) / 100;
    const q = rng.choice(["emf", "terminal", "shunt"]);
    const out = (v * i) / 1000;
    if (q === "shunt") {
      const rf = v / rng.choice([1, 2, 4, 5]);
      return { q, v, out, r: roundTo(drop / (i + v / rf), 6), rf, reg: rng.randint(5, 10), load: rng.choice([0.4, 0.5, 0.6]) };
    }
    const n1 = rng.randrange(1200, 2401, 100);
    const n2 = Math.floor((n1 * rng.choice([6, 7, 8, 9, 11])) / 10);
    return { q, v, out, r: roundTo(drop / i, 6), n1, n2 };
  },
  giai(p) {
    const { v, out, r, q } = p;
    const i = (1000 * out) / v;
    const step = buoc("Dòng tải ban đầu (GOC-02)", `I = 1000P/V = 1000 × ${fmtG(out)}/${v}`, i, "A");
    if (q === "shunt") {
      const vt = v * (1 + (p.reg / 100) * (1 - p.load));
      const ia = i * p.load + vt / p.rf;
      const emf = vt + ia * r;
      return ketQua(
        emf,
        "V",
        step,
        buoc("Nội suy đặc tính ngoài", `V′ = V[1 + ε(1 − m)/100] = ${v} × [1 + ${p.reg} × (1 − ${p.load})/100]`, vt, "V"),
        buoc("Cộng dòng tải và dòng kích từ", `Iₐ = ${fmtG(i)} × ${p.load} + ${fmtG(vt)}/${fmtG(p.rf)}`, ia, "A"),
        buoc("Sức điện động máy phát", `E = V′ + IₐRₐ = ${fmtG(vt)} + ${fmtG(ia, 6)} × ${fmtG(r)}`, emf, "V"),
      );
    }
    const { n1, n2 } = p;
    const e1 = v + i * r;
    const e2 = (e1 * n2) / n1;
    const steps = [
      step,
      buoc("Sức điện động ban đầu", `E₁ = ${v} + ${fmtG(i)} × ${fmtG(r)}`, e1, "V"),
      buoc("Giữ từ thông, sức điện động tỉ lệ với tốc độ (KIKAI-3-1)", `E₂ = E₁N₂/N₁ = ${fmtG(e1, 6)} × ${n2}/${n1}`, e2, "V"),
    ];
    if (q === "emf") return ketQua(e2, "V", ...steps);
    const vt = e2 - i * r;
    return ketQua(vt, "V", ...steps, buoc("Trừ sụt áp phần ứng", `V₂ = E₂ − IₐRₐ = ${fmtG(e2, 6)} − ${fmtG(i)} × ${fmtG(r)}`, vt, "V"));
  },
  de(p) {
    const { v, out, r, q } = p;
    if (q === "shunt") {
      const { reg, rf } = p;
      const load = 100 * p.load;
      return {
        ja:
          `定格出力 ${fmtG(out)} kW，定格電圧 ${v} V，電圧変動率 ${reg} % の直流分巻発電機がある。` +
          `電機子抵抗は ${fmtG(r)} Ω，界磁抵抗は ${fmtG(rf)} Ω であり，外部特性は直線とし，` +
          `ブラシの電圧降下を無視する。負荷電流が定格値の ${fmtG(load)} % のときの誘導起電力`,
        vi:
          `Máy phát kích từ song song ${fmtG(out)} kW, ${v} V, độ thay đổi điện áp ${reg}%, Rₐ = ${fmtG(r)} Ω, ` +
          `R_f = ${fmtG(rf)} Ω. Bỏ qua sụt áp chổi than và coi đặc tính ngoài tuyến tính. Tính sức điện động ở ${fmtG(load)}% dòng tải định mức.`,
      };
    }
    const { n1, n2 } = p;
    const [ja, vi] = q === "emf" ? ["誘導起電力", "sức điện động"] : ["端子電圧", "điện áp đầu cực"];
    return {
      ja:
        `他励直流発電機が出力 ${fmtG(out)} kW，端子電圧 ${v} V，回転速度 ${n1} min⁻¹ で運転している。` +
        `電機子抵抗は ${fmtG(r)} Ω であり，ブラシの電圧降下と電機子反作用は無視する。` +
        `負荷電流と界磁電流を一定に保ち，回転速度を ${n2} min⁻¹ にしたときの${ja}`,
      vi:
        `Máy phát kích từ độc lập đang phát ${fmtG(out)} kW ở ${v} V, tốc độ ${n1} vòng/phút, Rₐ = ${fmtG(r)} Ω. ` +
        `Bỏ qua sụt áp chổi than và phản ứng phần ứng. Giữ dòng tải và dòng kích từ, tính ${vi} ở ${n2} vòng/phút.`,
    };
  },
  loiSai: [
    ["Đổi dấu sụt áp phần ứng khi chuyển giữa E và V", saiDau],
    ["Quên sụt áp phần ứng", boSutAp],
  ],
};
