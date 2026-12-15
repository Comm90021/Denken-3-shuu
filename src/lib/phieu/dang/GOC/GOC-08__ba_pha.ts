import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

export const DANG: Dang = {
  id: "GOC-08.ba_pha",
  muc: "GOC-08",
  ten: "Dòng dây và công suất tải ba pha Y/Δ",
  saiSo: 0.001,
  golden: [
    { thamSo: { v: 200, r: 8, x: 6, q: "iy" }, dapAn: 11.55, nguon: "GOC-08 ví dụ" },
    { thamSo: { v: 200, r: 8, x: 6, q: "id" }, dapAn: 34.64, nguon: "GOC-08 ví dụ" },
    { thamSo: { v: 200, r: 8, x: 6, q: "py" }, dapAn: 3200, nguon: "GOC-08 ví dụ" },
    { thamSo: { v: 200, r: 8, x: 6, q: "pd" }, dapAn: 9600, nguon: "GOC-08 ví dụ" },
    { thamSo: { v: 200, r: 8, x: 6, q: "ratio" }, dapAn: 3, nguon: "GOC-08 ví dụ" },
  ],
  tao(rng) {
    return {
      v: rng.choice([200, 220, 380, 400, 415]),
      r: rng.randint(8, 40),
      x: rng.randint(5, 25),
      q: rng.choice(["iy", "id", "py", "pd", "ratio"]),
    };
  },
  giai(p) {
    const { v, r, x, q } = p;
    const z = Math.hypot(r, x);
    if (q === "ratio") {
      const py = 3 * (v / Math.sqrt(3) / z) ** 2 * r;
      const pd = 3 * (v / z) ** 2 * r;
      return ketQua(
        pd / py,
        "",
        buoc("Công suất nối Y (GOC-08)", `PY = 3 × [${v}/(√3 × ${fmtG(z, 5)})]² × ${r}`, py, "W"),
        buoc("Công suất nối Δ", `PΔ = 3 × (${v}/${fmtG(z, 5)})² × ${r}`, pd, "W"),
        buoc("Lấy tỉ số", `PΔ/PY = ${fmtG(pd, 5)}/${fmtG(py, 5)}`, pd / py),
      );
    }
    const star = q.endsWith("y");
    const vp = star ? v / Math.sqrt(3) : v;
    const ip = vp / z;
    const steps = [
      buoc("Trở kháng pha", `|Z| = √(${r}² + ${x}²)`, z, "Ω"),
      buoc("Điện áp pha (GOC-08)", `Vp = ${v}` + (star ? "/√3" : ""), vp, "V"),
      buoc("Dòng pha", `Ip = ${fmtG(vp, 5)}/${fmtG(z, 5)}`, ip, "A"),
    ];
    if (q.startsWith("i")) {
      const line = star ? ip : Math.sqrt(3) * ip;
      return ketQua(line, "A", ...steps, buoc("Dòng dây", `Id = ${fmtG(ip, 5)}` + (star ? "" : " × √3"), line, "A"));
    }
    const power = 3 * ip * ip * r;
    return ketQua(power, "W", ...steps, buoc("Công suất ba pha", `P = 3 × ${fmtG(ip, 5)}² × ${r}`, power, "W"));
  },
  de(p) {
    const { v, r, x, q } = p;
    const ja = `1 相のインピーダンスが ${r} + j${x} Ω の平衡三相負荷を，線間電圧 ${v} V の三相電源に接続する。`;
    const vi = `Tải ba pha cân bằng, mỗi pha ${r} + j${x} Ω, điện áp dây ${v} V.`;
    if (q === "ratio") {
      return { ja: ja + "Δ 結線時の有効電力を Y 結線時の有効電力で割った値", vi: vi + " Tính tỉ số công suất tác dụng PΔ/PY." };
    }
    const link = q.endsWith("y") ? "Y" : "Δ";
    const [a, b] = q.startsWith("i") ? ["線電流の実効値", "dòng dây hiệu dụng"] : ["三相有効電力", "công suất tác dụng ba pha"];
    return { ja: ja + `${link} 結線時の${a}`, vi: vi + ` Nối ${link}. Tính ${b}.` };
  },
};
