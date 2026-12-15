import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

/** Python in float nguyên là "1.0": đường kính dây có giá trị 1.0 mm. */
const pf = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));

/** Điện trở suất μΩ·m, chiều dài m, đường kính mm → điện trở Ω. */
function tietDien(rhoUohmM: number, l: number, dMm: number): number {
  const area = Math.PI * ((dMm * 1e-3) / 2) ** 2;
  return (rhoUohmM * 1e-6 * l) / area;
}

function congSuatLo(p: ThamSo): number {
  return (p["m"] * p["c"] * (p["t2"] - p["t1"])) / (3600 * p["eta"] * p["t"]);
}

function giai(p: ThamSo) {
  const q = p["q"];
  if (q === "R") {
    const r = tietDien(p["rho"], p["l"], p["d"]);
    return ketQua(
      r,
      "Ω",
      buoc(
        "Điện trở dây theo chiều dài và tiết diện (GOC-02)",
        `R = ρl/S = ${p["rho"]}×10⁻⁶ × ${p["l"]}/(π·(${pf(p["d"])}×10⁻³/2)²)`,
        r,
        "Ω",
      ),
    );
  }
  if (q === "heat_min") {
    const r = tietDien(p["rho"], p["l"], p["d"]);
    const power = p["v"] ** 2 / r;
    const step1 = buoc("Điện trở dây", `R = ${p["rho"]}×10⁻⁶ × ${p["l"]}/(π·(${pf(p["d"])}×10⁻³/2)²)`, r, "Ω");
    const step2 = buoc("Công suất tiêu thụ P = V²/R", `P = ${p["v"]}²/${fmtG(r)}`, power, "W");
    return ketQua(
      (power * 60) / 1000,
      "kJ/min",
      step1,
      step2,
      buoc("Nhiệt sinh ra trong 1 phút (đổi W sang kJ/min)", "Q = P × 60/1000", (power * 60) / 1000, "kJ/min"),
    );
  }
  if (q === "length") {
    const area = Math.PI * ((p["d"] * 1e-3) / 2) ** 2;
    const length = (p["v"] ** 2 * area) / (p["p"] * p["rho"] * 1e-6);
    return ketQua(
      length,
      "m",
      buoc("Tiết diện dây", `S = π·(${pf(p["d"])}×10⁻³/2)²`, area, "m²"),
      buoc(
        "Chiều dài từ R = V²/P và R = ρl/S",
        `l = V²·S/(P·ρ) = ${p["v"]}² × ${fmtG(area)}/(${p["p"]} × ${p["rho"]}×10⁻⁶)`,
        length,
        "m",
      ),
    );
  }
  const power = congSuatLo(p);
  const r = p["v"] ** 2 / (power * 1000);
  return ketQua(
    r,
    "Ω",
    buoc(
      "Công suất cần để đun nước trong thời gian đã cho",
      `P = Q/(3600·η·t) = ${p["m"]} × ${p["c"]} × (${p["t2"]} − ${p["t1"]})/(3600 × ${p["eta"]} × ${p["t"]})`,
      power,
      "kW",
    ),
    buoc("Điện trở của dây đốt: R = V²/P", `R = ${p["v"]}²/(${fmtG(power)} × 1000)`, r, "Ω"),
  );
}

function saiCoSo(p: ThamSo): number {
  if (p["q"] === "R") return tietDien(p["rho"], p["l"], p["d"] / 2); // dùng bán kính làm đường kính
  if (p["q"] === "heat_min") return (giai({ ...p, v: p["v"] }).dapAn as number) / 60; // quên đổi giây sang phút
  if (p["q"] === "length") return (p["v"] * (Math.PI * ((p["d"] * 1e-3) / 2) ** 2)) / (p["p"] * p["rho"] * 1e-6); // dùng V thay V²
  return p["v"] / (congSuatLo(p) * 1000); // quên bình phương điện áp
}

function saiThuHai(p: ThamSo): number {
  if (p["q"] === "R") return ((p["rho"] * (Math.PI * ((p["d"] * 1e-3) / 2) ** 2)) / p["l"]) * 1e-6; // đảo ρl/S thành ρS/l
  if (p["q"] === "heat_min") return ((p["v"] / tietDien(p["rho"], p["l"], p["d"])) * 60) / 1000; // dùng V thay V²
  if (p["q"] === "length") return (p["v"] ** 2 * Math.PI * (p["d"] * 1e-3) ** 2) / (p["p"] * p["rho"] * 1e-6); // quên chia 4 khi tính S
  return giai({ ...p, eta: 1 }).dapAn as number; // quên hiệu suất
}

function saiDonVi(p: ThamSo): number {
  if (p["q"] === "R") return tietDien(p["rho"], p["l"], p["d"]) * 1e6; // quên đổi μΩ·m
  if (p["q"] === "heat_min") return (giai(p).dapAn as number) * 4; // S theo bán kính thay đường kính
  if (p["q"] === "length") return (p["v"] ** 2 * (Math.PI * ((p["d"] * 1e-3) / 2) ** 2)) / (p["p"] * p["rho"]); // quên đổi μΩ·m
  return giai({ ...p, t: p["t"] * 3600 }).dapAn as number; // đổi giờ sang giây nhầm trong mẫu số
}

export const DANG: Dang = {
  id: "KIKAI-7-2.dien_tro_day",
  muc: "KIKAI-7-2",
  ten: "Điện trở và công suất của dây đốt, bình đun điện trở",
  saiSo: 0.01,
  golden: [
    { thamSo: { q: "R", rho: 1.1, l: 3, d: 0.5 }, dapAn: 16.8, nguon: "KIKAI_JP p.284 例題7 (a)" },
    { thamSo: { q: "heat_min", v: 100, rho: 1.1, l: 3, d: 0.5 }, dapAn: 35.7, nguon: "KIKAI_JP p.284 例題7 (b)" },
    { thamSo: { q: "R_heat", v: 200, m: 330, c: 4.186, t1: 10, t2: 90, eta: 0.8, t: 8 }, dapAn: 8.3, nguon: "KIKAI_JP p.289 例題14" },
  ],
  tao(rng) {
    const q = rng.choice(["R", "heat_min", "length", "R_heat"]);
    const rho = rng.choice([0.5, 0.8, 1.1, 1.5]); // μΩ·m, nhiều loại hợp kim đốt
    const d = rng.choice([0.3, 0.4, 0.5, 0.6, 0.8, 1.0]); // mm
    if (q === "R") return { q, rho, l: rng.randrange(1, 11), d };
    if (q === "heat_min") return { q, v: rng.choice([100, 110, 200, 220]), rho, l: rng.randrange(1, 11), d };
    if (q === "length") return { q, v: rng.choice([100, 200]), rho, d, p: rng.randrange(200, 2001, 100) };
    return {
      q,
      v: rng.choice([100, 200]),
      m: rng.randrange(100, 501, 10),
      c: 4.186,
      t1: rng.choice([10, 15, 20]),
      t2: rng.choice([80, 85, 90]),
      eta: rng.choice([0.7, 0.8, 0.85, 0.9]),
      t: rng.choice([4, 6, 8, 10]),
    };
  },
  giai,
  de(p) {
    const q = p["q"];
    if (q === "R") {
      return {
        ja: `直径 ${pf(p["d"])} mm，長さ ${p["l"]} m，抵抗率 ${p["rho"]} μΩ·m の電熱線がある。この電熱線の抵抗`,
        vi: `Dây đốt đường kính ${pf(p["d"])} mm, dài ${p["l"]} m, điện trở suất ${p["rho"]} μΩ·m. Tính điện trở [Ω].`,
      };
    }
    if (q === "heat_min") {
      return {
        ja: `直径 ${pf(p["d"])} mm，長さ ${p["l"]} m，抵抗率 ${p["rho"]} μΩ·m の電熱線に ${p["v"]} V を加える。1 分間当たりの発熱量`,
        vi:
          `Dây đốt đường kính ${pf(p["d"])} mm, dài ${p["l"]} m, điện trở suất ${p["rho"]} μΩ·m, nối với ${p["v"]} V. ` +
          `Tính nhiệt tỏa ra trong 1 phút [kJ/min].`,
      };
    }
    if (q === "length") {
      return {
        ja:
          `直径 ${pf(p["d"])} mm，抵抗率 ${p["rho"]} μΩ·m の電熱線を ${p["v"]} V の電源に接続して ${p["p"]} W を消費させたい。` +
          `必要な電熱線の長さ`,
        vi:
          `Dây đốt đường kính ${pf(p["d"])} mm, điện trở suất ${p["rho"]} μΩ·m, nối nguồn ${p["v"]} V. ` +
          `Muốn tiêu thụ ${p["p"]} W, tính chiều dài dây cần [m].`,
      };
    }
    return {
      ja:
        `単相 ${p["v"]} V の電熱器で，水 ${p["m"]} L を ${p["t"]} 時間で ${p["t1"]} °C から ${p["t2"]} °C に加熱する。` +
        `熱効率は ${p["eta"]} とし，水の比熱は ${p["c"]} kJ/(kg·K) とする。発熱体の抵抗`,
      vi:
        `Bình đun điện một pha ${p["v"]} V đun ${p["m"]} lít nước trong ${p["t"]} giờ, từ ${p["t1"]} °C lên ${p["t2"]} °C. ` +
        `Hiệu suất nhiệt η = ${p["eta"]}, c = ${p["c"]} kJ/(kg·K). Tính điện trở phần tử đốt [Ω].`,
    };
  },
  loiSai: [
    ["Dùng sai đại lượng hình học, dùng V thay V², hoặc quên thừa số", saiCoSo],
    ["Đảo công thức, quên hiệu suất hoặc nhầm đổi kJ/phút", saiThuHai],
    ["Quên đổi đơn vị μΩ·m hoặc đổi giờ/giây", saiDonVi],
  ],
};
