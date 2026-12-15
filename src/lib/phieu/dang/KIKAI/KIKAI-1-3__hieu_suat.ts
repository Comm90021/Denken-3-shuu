import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, roundHalfEven } from "../../khung";

export const DANG: Dang = {
  id: "KIKAI-1-3.hieu_suat",
  muc: "KIKAI-1-3",
  ten: "Hiệu suất tải, cực đại và toàn ngày",
  saiSo: 0.002,
  golden: [
    // 例題13 (イ)(ウ): tải giảm từ 1000 W xuống 500 W ở cùng điện áp và cosθ.
    { thamSo: { s: 1, m: 0.5, pf: 1, pi: 40, pc: 40, q: "load" }, dapAn: 91, nguon: "KIKAI_JP p.53 例題13 (2)(ウ)" },
    { thamSo: { s: 100, pf: 1, pi: 380.71, pc: 1522.84, q: "m" }, dapAn: 0.5, nguon: "KIKAI_JP p.69 練習問題5" },
    // 練習問題2: Pc = 30 kV·A × 1.4%. Phương án (2) gần nhất.
    { thamSo: { s: 30, pf: 0.8, pi: 300, pc: 420, q: "max" }, dapAn: 97.1, nguon: "KIKAI_JP p.69 練習問題2 (2)" },
    // 練習問題5: Pi = Pc(0.5) = (50 kW/0.985 − 50 kW)/2, Pc định mức gấp 4.
    { thamSo: { s: 100, m: 1, pf: 0.8, pi: 380.71, pc: 1522.84, h: 8, q: "day" }, dapAn: 96.8, nguon: "KIKAI_JP p.69 練習問題5 (b)(4)" },
  ],
  tao(rng) {
    const s = rng.randrange(10, 501, 5);
    const pc = s * rng.randint(8, 15); // W: 0.8–1.5 % công suất định mức (s kV·A)
    return {
      s,
      pc,
      pi: roundHalfEven((pc * rng.randint(15, 45)) / 100),
      m: rng.randint(35, 100) / 100,
      pf: rng.randint(70, 95) / 100,
      h: rng.randint(5, 18),
      q: rng.choice(["load", "m", "max", "day"]),
    };
  },
  giai(p) {
    const { pi, pc, q } = p;
    const opt = Math.sqrt(pi / pc);
    const optimum = buoc("Cân bằng tổn hao sắt và đồng", `m = √(Pi/Pc) = √(${pi}/${pc})`, opt);
    if (q === "m") return ketQua(opt, "", optimum);
    const { s, pf } = p;
    const m: number = q === "max" ? opt : p.m;
    const power = s * m * pf;
    const copper = pc * m * m;
    if (q === "day") {
      const h = p.h;
      const out = power * h;
      const losses = (24 * pi + h * copper) / 1000;
      const efficiency = (100 * out) / (out + losses);
      return ketQua(
        efficiency,
        "%",
        buoc("Điện năng ra (GOC-07)", `Eo = ${s} × ${m} × ${pf} × ${h}`, out, "kWh"),
        buoc("Điện năng tổn hao trong ngày", `Eth = (24 × ${pi} + ${h} × ${m}² × ${pc})/1000`, losses, "kWh"),
        buoc("Hiệu suất toàn ngày", `η = 100 × ${fmtG(out, 5)}/(${fmtG(out, 5)} + ${fmtG(losses, 5)})`, efficiency, "%"),
      );
    }
    const efficiency = (100 * power) / (power + (pi + copper) / 1000);
    const steps: string[] = q === "max" ? [optimum] : [];
    steps.push(
      buoc("Công suất ra (GOC-07)", `Po = ${s} × ${fmtG(m, 5)} × ${pf}`, power, "kW"),
      buoc("Tổn hao đồng ở tải đang xét", `Pc tải = ${pc} × ${fmtG(m, 5)}²`, copper, "W"),
      buoc("Hiệu suất (GOC-09)", `η = 100 × ${fmtG(power, 5)}/[${fmtG(power, 5)} + (${pi} + ${fmtG(copper, 5)})/1000]`, efficiency, "%"),
    );
    return ketQua(efficiency, "%", ...steps);
  },
  de(p) {
    const { s, pi, pc, q } = p;
    const ja = `定格容量 ${s} kV·A，鉄損 ${pi} W，全負荷銅損 ${pc} W の単相変圧器がある。`;
    const vi = `MBA một pha ${s} kV·A, tổn hao sắt ${pi} W, tổn hao đồng toàn tải ${pc} W.`;
    if (q === "m") {
      return {
        ja: ja + "二次電圧と負荷力率を一定とした場合に効率が最大になる負荷率 m",
        vi: vi + " Giữ điện áp thứ cấp và hệ số công suất không đổi. Tính hệ số tải m tại hiệu suất cực đại.",
      };
    }
    const pf = p.pf;
    if (q === "max") {
      return {
        ja: ja + `二次電圧を一定とし，負荷力率が ${pf} のときの最大効率`,
        vi: vi + ` Giữ điện áp thứ cấp không đổi và cosθ = ${pf}. Tính hiệu suất cực đại.`,
      };
    }
    const m = p.m;
    if (q === "day") {
      const h = p.h;
      return {
        ja: ja + `1 日のうち ${h} 時間は負荷率 ${fmtG(100 * m, 3)} %，力率 ${pf} で運転し，残りの時間は定格電圧のまま無負荷で運転する。このときの全日効率`,
        vi: vi + ` Vận hành ${h} giờ ở tải ${fmtG(100 * m, 3)}%, cosθ = ${pf}, còn lại đóng điện không tải. Tính hiệu suất toàn ngày.`,
      };
    }
    return {
      ja: ja + `負荷率 ${fmtG(100 * m, 3)} %，力率 ${pf} で運転したときの効率`,
      vi: vi + ` Tính hiệu suất ở tải ${fmtG(100 * m, 3)}%, cosθ = ${pf}.`,
    };
  },
};
