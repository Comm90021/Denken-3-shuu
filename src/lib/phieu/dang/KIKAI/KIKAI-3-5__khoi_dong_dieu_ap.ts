import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundHalfEven, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

function saiDau(p: ThamSo): number {
  const q = p.q;
  if (q === "switch") return (p.i * p.rs) / p.rs2;
  const drop = q !== "start" ? p.i * p.r : 0;
  if (q === "speed") return roundHalfEven((p.n * (p.v2 + drop)) / (p.v - drop));
  if (q === "voltage") return dapAn(p) - 2 * drop * (p.n2 / p.n) ** 2;
  return dapAn({ ...p, r: -p.r });
}

function saiBoQua(p: ThamSo): number {
  const q = p.q;
  if (q === "start") return dapAn({ ...p, r: 0 });
  if (q === "switch") return p.v / (p.v / p.start - p.rs + p.rs2);
  if (q === "speed") return p.n;
  const ratio = p.n2 / p.n;
  return p.v * ratio ** 2;
}

export const DANG: Dang = {
  id: "KIKAI-3-5.khoi_dong_dieu_ap",
  muc: "KIKAI-3-5",
  ten: "Điện trở khởi động và điều chỉnh điện áp phần ứng",
  saiSo: 0.002,
  golden: [
    { thamSo: { q: "switch", v: 120, rs: 0.8, rs2: 0.3, start: 120, i: 40 }, dapAn: 80, nguon: "KIKAI_JP p.156 例題19" },
    { thamSo: { q: "voltage", v: 210, i: 200, r: 0.05, n: 600, n2: 300 }, dapAn: 102.5, nguon: "KIKAI_JP p.157 例題20" },
    { thamSo: { q: "speed", v: 110, v2: 80, i: 50, r: 0.2, n: 1200 }, dapAn: 840, nguon: "KIKAI_JP p.160 練習問題3 (2)" },
    { thamSo: { q: "start", v: 100, out: 2.2, eta: 0.85, field: 2, r: 0.15, k: 1.5 }, dapAn: 2.64, nguon: "KIKAI_JP p.160 練習問題4 (a)(3)" },
  ],
  tao(rng) {
    const v = rng.randrange(200, 501, 20);
    const i = rng.randrange(20, 301, 10);
    const r = roundTo((v * rng.randint(4, 8)) / (100 * i), 6);
    const q = rng.choice(["start", "speed", "voltage"]);
    if (q === "start") return { q, v, i, r, k: rng.choice([1.5, 2, 2.5]) };
    const n = rng.randrange(1200, 2401, 100);
    if (q === "voltage") return { q, v, i, r, n, n2: Math.floor((n * rng.choice([5, 6, 7, 8])) / 10) };
    return { q, v, i, r, n, v2: Math.floor((v * rng.choice([50, 60, 70, 80])) / 100) };
  },
  giai(p) {
    const { q, v } = p;
    if (q === "switch") {
      const r = v / p.start - p.rs;
      const e = v - p.i * (r + p.rs);
      const after = (v - e) / (r + p.rs2);
      return ketQua(
        after,
        "A",
        buoc("Đứng yên có E = 0", `Rₐ = ${v}/${p.start} − ${p.rs}`, r, "Ω"),
        buoc("Sức phản điện động trước chuyển nấc", `E = ${v} − ${p.i} × (${fmtG(r)} + ${p.rs})`, e, "V"),
        buoc("Tốc độ và E giữ nguyên ngay lúc chuyển nấc", `I′ = (${v} − ${fmtG(e)})/(${fmtG(r)} + ${p.rs2})`, after, "A"),
      );
    }
    const r = p.r;
    if (q === "start") {
      const steps: string[] = [];
      let i: number;
      if ("out" in p) {
        i = (1000 * p.out) / (v * p.eta) - p.field;
        steps.push(buoc("Trừ dòng kích từ khỏi dòng nguồn", `Iₐn = 1000 × ${p.out}/(${v} × ${p.eta}) − ${p.field}`, i, "A"));
      } else {
        i = p.i;
      }
      const k = p.k;
      const rs = v / (k * i) - r;
      return ketQua(
        rs,
        "Ω",
        ...steps,
        buoc("Khi đứng yên E = 0 nên Rₐ + Rₛ = V/I_kđ (GOC-02)", `Rₛ = ${v}/(${k} × ${fmtG(i, 6)}) − ${fmtG(r)}`, rs, "Ω"),
      );
    }
    const { i, n } = p;
    const e = v - i * r;
    const step = buoc("Sức phản điện động ban đầu", `E₁ = ${v} − ${i} × ${fmtG(r)}`, e, "V");
    if (q === "voltage") {
      const n2 = p.n2;
      const i2 = i * (n2 / n) ** 2;
      const v2 = (e * n2) / n + i2 * r;
      return ketQua(
        v2,
        "V",
        step,
        buoc("Giữ từ thông nên Iₐ tỉ lệ với T ∝ N²", `I₂ = ${i} × (${n2}/${n})²`, i2, "A"),
        buoc("Cộng sụt áp vào sức phản điện động mới", `V₂ = E₁N₂/N₁ + I₂Rₐ = ${fmtG(e, 6)} × ${n2}/${n} + ${fmtG(i2, 6)} × ${fmtG(r)}`, v2, "V"),
      );
    }
    const v2 = p.v2;
    const n2 = roundHalfEven((n * (v2 - i * r)) / e);
    return ketQua(
      n2,
      "min⁻¹",
      step,
      buoc("Giữ từ thông nên N tỉ lệ với E, làm tròn đến vòng/phút", `N₂ ≈ ${n} × (${v2} − ${i} × ${fmtG(r)})/${fmtG(e, 6)}`, n2, "min⁻¹"),
    );
  },
  de(p) {
    const { q, v } = p;
    if (q === "switch") {
      return {
        ja:
          `直流他励電動機を ${v} V で始動する。直列抵抗が ${p.rs} Ω のとき始動電流は ${p.start} A であった。` +
          `電流が ${p.i} A になった瞬間に直列抵抗を ${p.rs2} Ω に切り換える。` +
          "界磁一定でインダクタンスと切換え時の速度変化を無視できるとき，切換え直後の電機子電流",
        vi:
          `Động cơ kích từ độc lập khởi động ở ${v} V qua ${p.rs} Ω, dòng ban đầu ${p.start} A. ` +
          `Khi dòng còn ${p.i} A, chuyển sang ${p.rs2} Ω. Giữ kích từ, bỏ qua điện cảm và biến thiên tốc độ tức thời. Tính dòng ngay sau khi chuyển.`,
      };
    }
    const r = p.r;
    if (q === "start") {
      let ja: string;
      let vi: string;
      if ("out" in p) {
        ja = `出力 ${p.out} kW，効率 ${fmtG(100 * p.eta)} %，界磁電流 ${p.field} A の定格点をもつ直流分巻電動機がある。`;
        vi = `Động cơ song song có công suất ${p.out} kW, hiệu suất ${fmtG(100 * p.eta)}%, dòng kích từ ${p.field} A ở định mức.`;
      } else {
        ja = `定格電機子電流 ${p.i} A の他励直流電動機がある。`;
        vi = `Động cơ kích từ độc lập có dòng phần ứng định mức ${p.i} A.`;
      }
      return {
        ja: ja + `定格電圧は ${v} V，電機子抵抗は ${fmtG(r)} Ω である。` + `定格電圧で始動するとき，電機子電流を定格値の ${p.k} 倍に抑えるために挿入する直列抵抗`,
        vi: vi + ` Ở ${v} V, Rₐ = ${fmtG(r)} Ω. Tính điện trở nối tiếp để giới hạn dòng khởi động ở ${p.k} lần dòng phần ứng định mức.`,
      };
    }
    const { i, n } = p;
    const ja = `他励直流電動機が電機子電圧 ${v} V，電機子電流 ${i} A，回転速度 ${n} min⁻¹ で運転している。電機子抵抗は ${fmtG(r)} Ω である。`;
    const vi = `Động cơ kích từ độc lập chạy ở ${v} V, ${i} A, ${n} vòng/phút và có Rₐ = ${fmtG(r)} Ω.`;
    if (q === "voltage") {
      const n2 = p.n2;
      return {
        ja: ja + `負荷トルクが回転速度の二乗に比例する場合，界磁一定で ${n2} min⁻¹ とするための電機子電圧`,
        vi: vi + ` Mô-men tải tỉ lệ với bình phương tốc độ. Giữ kích từ, tính điện áp để đạt ${n2} vòng/phút.`,
      };
    }
    const v2 = p.v2;
    return {
      ja: ja + `界磁電流と電機子電流を一定に保ち，電機子電圧を ${v2} V としたときの回転速度`,
      vi: vi + ` Giữ dòng kích từ và dòng phần ứng, đổi điện áp phần ứng sang ${v2} V. Tính tốc độ đến vòng/phút.`,
    };
  },
  loiSai: [
    ["Nhầm dấu sụt áp hoặc bỏ điện trở phần ứng khi chuyển nấc", saiDau],
    ["Bỏ điện trở phần ứng, sức phản điện động hoặc thay đổi điểm làm việc", saiBoQua],
  ],
};
