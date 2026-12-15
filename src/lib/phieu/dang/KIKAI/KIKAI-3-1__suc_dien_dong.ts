import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundHalfEven, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

export const DANG: Dang = {
  id: "KIKAI-3-1.suc_dien_dong",
  muc: "KIKAI-3-1",
  ten: "Sức điện động phần ứng máy một chiều",
  saiSo: 0.002,
  golden: [
    { thamSo: { winding: "lap", poles: 4, coils: 200, coil_emf: 2, q: "coils" }, dapAn: 100, nguon: "KIKAI_JP p.126 例題2" },
    {
      thamSo: { winding: "wave", poles: 4, z: 258, phi: 0.02, n: 1200, ia: 250, q: "power" },
      dapAn: 51.6,
      nguon: "KIKAI_JP p.160 練習問題1 (4)",
    },
  ],
  tao(rng) {
    const winding = rng.choice(["lap", "wave"]);
    const poles = rng.choice([4, 6, 8]);
    const z = rng.choice([200, 240, 300, 360, 400, 480, 600]);
    const a = winding === "lap" ? poles : 2;
    const scale = (poles * z) / (60 * a);
    const n = rng.randrange(900, 1801, 100);
    const fluxChoices: number[] = [];
    for (let m = 5; m < 51; m++) {
      const x = (scale * n * m) / 1000;
      if (x >= 100 && x <= 600) fluxChoices.push(m / 1000);
    }
    const phi = rng.choice(fluxChoices);
    return {
      winding,
      poles,
      z,
      phi,
      n,
      e: roundTo((poles * z * phi * n) / (60 * a), 5),
      q: rng.choice(["emf", "flux", "speed"]),
    };
  },
  giai(p) {
    const { poles, q, winding } = p;
    const a = winding === "lap" ? poles : 2;
    const step = `Quấn ${winding === "lap" ? "xếp" : "sóng"} đơn có a = ${a} nhánh song song.`;
    if (q === "coils") {
      const voltage = (p.coils * p.coil_emf) / a;
      return ketQua(voltage, "V", step, buoc("Cộng sức điện động các cuộn nối tiếp", `E = ${p.coil_emf} × ${p.coils}/${a}`, voltage, "V"));
    }
    const z = p.z;
    if (q === "flux") {
      const { e, n } = p;
      const flux = (60 * a * e) / (poles * z * n);
      return ketQua(flux, "Wb", step, buoc("Giải theo từ thông (GOC-04)", `Φ = 60aE/(pZN) = 60 × ${a} × ${fmtG(e)}/(${poles} × ${z} × ${n})`, flux, "Wb"));
    }
    if (q === "speed") {
      const { e, phi } = p;
      const n = roundHalfEven((60 * a * e) / (poles * z * phi));
      return ketQua(
        n,
        "min⁻¹",
        step,
        buoc("Giải theo tốc độ, làm tròn đến vòng/phút", `N ≈ 60aE/(pZΦ) = 60 × ${a} × ${fmtG(e)}/(${poles} × ${z} × ${fmtG(phi)})`, n, "min⁻¹"),
      );
    }
    const { phi, n } = p;
    const e = (poles * z * phi * n) / (60 * a);
    const emfStep = buoc("Cộng sức điện động theo nhánh (GOC-04)", `E = pZΦN/(60a) = ${poles} × ${z} × ${fmtG(phi)} × ${n}/(60 × ${a})`, e, "V");
    if (q === "power") {
      const ia = p.ia;
      return ketQua(
        (e * ia) / 1000,
        "kW",
        step,
        emfStep,
        buoc("Công suất cơ phát triển (GOC-09)", `P = EIₐ/1000 = ${fmtG(e)} × ${ia}/1000`, (e * ia) / 1000, "kW"),
      );
    }
    return ketQua(e, "V", step, emfStep);
  },
  de(p) {
    const { q, poles } = p;
    const lap = p.winding === "lap";
    let ja = `${poles} 極で電機子巻線が単${lap ? "重ね巻" : "波巻"}の直流機がある。`;
    let vi = `Máy một chiều ${poles} cực, phần ứng quấn ${lap ? "xếp" : "sóng"} đơn.`;
    if (q === "coils") {
      return {
        ja: ja + `コイル数が ${p.coils}，1 コイル当たりの平均誘導起電力が ${p.coil_emf} V のときの電機子電圧`,
        vi: vi + ` Có ${p.coils} cuộn, mỗi cuộn có sức điện động ${p.coil_emf} V. Tính điện áp phần ứng.`,
      };
    }
    ja += `電機子の総導体数は ${p.z} である。`;
    vi += ` Tổng số thanh dẫn phần ứng là ${p.z}.`;
    if (q !== "flux") {
      ja += `1 極当たりの磁束は ${fmtG(p.phi)} Wb である。`;
      vi += ` Từ thông mỗi cực ${fmtG(p.phi)} Wb.`;
    }
    if (q !== "speed") {
      ja += `回転速度は ${p.n} min⁻¹ である。`;
      vi += ` Tốc độ ${p.n} vòng/phút.`;
    }
    if (q === "flux" || q === "speed") {
      ja += `電機子誘導起電力が ${fmtG(p.e)} V のときの`;
      vi += ` Sức điện động ${fmtG(p.e)} V.`;
    }
    if (q === "power") {
      return {
        ja: ja + `電動機として電機子電流 ${p.ia} A で運転したときの発生機械出力`,
        vi: vi + ` Tính công suất cơ phát triển khi chạy ở chế độ động cơ với dòng phần ứng ${p.ia} A.`,
      };
    }
    const target: Record<string, [string, string]> = {
      emf: ["電機子誘導起電力", "sức điện động phần ứng"],
      flux: ["1 極当たりの磁束", "từ thông mỗi cực"],
      speed: ["回転速度", "tốc độ, làm tròn đến vòng/phút"],
    };
    const [jp, vn] = target[q]!;
    return { ja: ja + (q === "emf" ? "このときの" : "") + jp, vi: vi + ` Tính ${vn}.` };
  },
  loiSai: [
    ["Nhầm số nhánh quấn xếp và quấn sóng", (p) => dapAn({ ...p, winding: p.winding === "lap" ? "wave" : "lap" })],
    ["Đếm mỗi vòng dây là một thanh dẫn", (p) => ("z" in p ? dapAn({ ...p, z: 2 * p.z }) : dapAn(p) / 2)],
  ],
};
