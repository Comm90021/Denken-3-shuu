import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

function giai(p: ThamSo) {
  const q = p["q"];
  if (q === "illum") {
    const { n, f, u, m, a } = p;
    const e = (n * f * u * m) / a;
    return ketQua(e, "lx", buoc("Độ rọi trung bình theo phương pháp quang thông", `E = NFUM/A = ${n} × ${f} × ${u} × ${m}/${a}`, e, "lx"));
  }
  const { e, a, f, u, m } = p;
  const raw = (e * a) / (f * u * m);
  const count = Math.ceil(raw);
  return ketQua(
    count,
    "bộ",
    buoc("Số bộ đèn cần, từ N = EA/(FUM)", `N = ${e} × ${a}/(${f} × ${u} × ${m})`, raw, "bộ"),
    buoc("Số bộ đèn phải là số nguyên, làm tròn lên", `N = ⌈${fmtG(raw, 4)}⌉`, count, "bộ"),
  );
}

function saiM(p: ThamSo): number {
  if (p["q"] === "illum") return (p["n"] * p["f"] * p["u"]) / p["a"]; // quên M
  return Math.ceil((p["e"] * p["a"]) / (p["f"] * p["u"]));
}

function saiU(p: ThamSo): number {
  if (p["q"] === "illum") return (p["n"] * p["f"] * p["m"]) / p["a"]; // quên U
  return Math.ceil((p["e"] * p["a"]) / (p["f"] * p["m"]));
}

function saiDonViBo(p: ThamSo): number {
  if (p["q"] === "illum") return (p["n"] * (p["f"] / 2) * p["u"] * p["m"]) / p["a"]; // lấy quang thông một bóng thay cho cả bộ 2 bóng
  return Math.ceil((p["e"] * p["a"]) / ((p["f"] / 2) * p["u"] * p["m"]));
}

function saiCaHai(p: ThamSo): number {
  if (p["q"] === "illum") return (p["n"] * p["f"]) / p["a"]; // quên cả U và M
  return Math.ceil((p["e"] * p["a"]) / p["f"]);
}

export const DANG: Dang = {
  id: "KIKAI-6-5.quang_thong",
  muc: "KIKAI-6-5",
  ten: "Phương pháp quang thông cho phòng",
  saiSo: 0.01,
  golden: [
    { thamSo: { q: "illum", n: 4, f: 6000, u: 0.4, m: 0.7, a: 24 }, dapAn: 280, nguon: "KIKAI_JP p.269 例題23" },
    { thamSo: { q: "count", e: 1000, a: 400, f: 7040, u: 0.65, m: 0.7 }, dapAn: 125, nguon: "KIKAI_JP p.270 例題24 (a), N1 làm tròn lên" },
    { thamSo: { q: "count", e: 750, a: 400, f: 7040, u: 0.65, m: 0.7 }, dapAn: 94, nguon: "KIKAI_JP p.270 例題24 (a), N2 làm tròn lên" },
  ],
  tao(rng) {
    const q = rng.choice(["illum", "count"]);
    const f = rng.choice([3000, 4000, 6000, 7040, 8000, 9600]);
    const u = rng.choice([0.4, 0.5, 0.6, 0.65, 0.7, 0.8]);
    const m = rng.choice([0.6, 0.7, 0.75, 0.8]);
    if (q === "illum") return { q, n: rng.randrange(4, 41), f, u, m, a: rng.choice([24, 40, 60, 100, 150, 200]) };
    return { q, e: rng.randrange(200, 1001, 50), a: rng.randrange(100, 801, 20), f, u, m };
  },
  giai,
  de(p) {
    const q = p["q"];
    const { f, u, m } = p;
    if (q === "illum") {
      const { n, a } = p;
      return {
        ja:
          `間口・奥行きの室の天井に，光束 ${f} lm の照明器具を ${n} 基取り付けた。照明率 ${u}，保守率 ${m}，` +
          `室の床面積 ${a} m² とする。床面の平均照度`,
        vi:
          `Phòng diện tích ${a} m² có ${n} bộ đèn, mỗi bộ quang thông ${f} lm, hệ số sử dụng U = ${u}, ` +
          `hệ số bảo trì M = ${m}. Tính độ rọi trung bình trên mặt làm việc [lx].`,
      };
    }
    const { e, a } = p;
    return {
      ja:
        `室の床面積は ${a} m² である。作業面の平均照度を ${e} lx とするため，光束 ${f} lm の照明器具を設置する。` +
        `照明率 ${u}，保守率 ${m} とする。必要な照明器具の基数（整数）`,
      vi:
        `Phòng diện tích ${a} m². Cần độ rọi trung bình ${e} lx. Mỗi bộ đèn quang thông ${f} lm, ` +
        `U = ${u}, M = ${m}. Tính số bộ đèn cần, làm tròn lên thành số nguyên.`,
    };
  },
  loiSai: [
    ["Quên hệ số bảo trì M", saiM],
    ["Quên hệ số sử dụng U", saiU],
    ["Lấy quang thông một bóng thay cho cả bộ đèn", saiDonViBo],
    ["Quên cả hệ số U và M", saiCaHai],
  ],
};
