import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua } from "../../khung";

function giai(p: ThamSo) {
  const kind = p["kind"];
  if (kind === "hoist") {
    const power = (p["m"] * 9.8 * p["v"]) / (60 * p["eta"] * 1000);
    return ketQua(
      power,
      "kW",
      buoc(
        "Lực nâng W = m·g (đơn vị N) rồi nhân vận tốc, chia hiệu suất (GOC-09)",
        `P = 9.8 × ${p["m"]} × ${p["v"]}/(60 × ${p["eta"]} × 1000)`,
        power,
        "kW",
      ),
    );
  }
  if (kind === "elevator") {
    const wd = p["mc"] + (p["mn"] * p["pct"]) / 100; // khối lượng đối trọng
    const moving = p["mc"] + p["mn"] - wd; // khối lượng thực chuyển động theo lồng
    const power = (9.8 * moving * p["v"]) / (60 * p["eta"] * 1000);
    return ketQua(
      power,
      "kW",
      buoc("Khối lượng đối trọng: lồng + phần trăm tải định mức", `Wđ = ${p["mc"]} + ${p["mn"]} × ${p["pct"]}%`, wd, "kg"),
      buoc("Khối lượng thực chuyển động = tải + lồng − đối trọng", `M = ${p["mc"]} + ${p["mn"]} − ${fmtG(wd)}`, moving, "kg"),
      buoc("Công suất động cơ", `P = 9.8 × ${fmtG(moving)} × ${p["v"]}/(60 × ${p["eta"]} × 1000)`, power, "kW"),
    );
  }
  const force = p["mass"] * p["res"]; // N, lực cản
  const power = (force * p["v_kmh"]) / 3.6 / (p["eta"] * 1000);
  return ketQua(
    power,
    "kW",
    buoc("Lực cản chuyển động F = khối lượng × lực cản riêng", `F = ${p["mass"]} × ${p["res"]}`, force, "N"),
    buoc("Đổi km/h sang m/s rồi tính công suất", `P = F × ${fmtG(p["v_kmh"] / 3.6)}/${p["eta"]} (kW)`, power, "kW"),
  );
}

function saiHieuSuat(p: ThamSo): number {
  return giai({ ...p, eta: 1 }).dapAn as number; // quên hiệu suất
}

function saiDonViTocDo(p: ThamSo): number {
  if (p["kind"] === "train") return giai({ ...p, v_kmh: p["v_kmh"] * 3.6 }).dapAn as number; // dùng km/h như m/s
  return giai({ ...p, v: p["v"] * 60 }).dapAn as number; // dùng m/min như m/s
}

function saiThuBa(p: ThamSo): number {
  const kind = p["kind"];
  if (kind === "hoist") return (giai(p).dapAn as number) * 1000; // đổi kW sang W
  if (kind === "elevator") {
    const wd = p["mc"] + (p["mn"] * p["pct"]) / 100;
    return (9.8 * (p["mc"] + p["mn"] + wd) * p["v"]) / (60 * p["eta"] * 1000); // cộng đối trọng vào tải
  }
  return (giai(p).dapAn as number) * 1000; // lực cản đổi nhầm N thành kN
}

export const DANG: Dang = {
  id: "KIKAI-8-3.nang_ha",
  muc: "KIKAI-8-3",
  ten: "Công suất động cơ của tời, thang máy và xe điện",
  saiSo: 0.015, // đáp án sách làm tròn đến 0.1 kW hoặc 1 kW
  golden: [
    { thamSo: { kind: "hoist", m: 1500, v: 18, eta: 0.95 }, dapAn: 4.7, nguon: "KIKAI_JP p.323 例題13" },
    { thamSo: { kind: "hoist", m: 50000, v: 3, eta: 0.7 }, dapAn: 35, nguon: "KIKAI_JP p.323 例題14 (a)" },
    { thamSo: { kind: "train", mass: 90, res: 300, v_kmh: 1.08, eta: 0.8 }, dapAn: 10, nguon: "KIKAI_JP p.323 例題14 (b)" },
    { thamSo: { kind: "elevator", mc: 200, mn: 1000, pct: 40, v: 90, eta: 0.75 }, dapAn: 11.8, nguon: "KIKAI_JP p.324 例題15" },
    { thamSo: { kind: "train", mass: 50, res: 200, v_kmh: 60, eta: 0.95 }, dapAn: 175, nguon: "KIKAI_JP p.325 例題17" },
  ],
  tao(rng) {
    const kind = rng.choice(["hoist", "elevator", "train"]);
    const eta = rng.choice([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]);
    if (kind === "hoist") {
      return { kind, m: rng.randrange(100, 3001, 50), v: rng.randrange(3, 61, 3), eta: rng.choice([0.7, 0.8, 0.9, 0.95]) };
    }
    if (kind === "elevator") {
      return {
        kind,
        mc: rng.randrange(200, 1501, 50),
        mn: rng.randrange(500, 2001, 100),
        pct: rng.choice([40, 45, 50]),
        v: rng.randrange(45, 301, 15),
        eta,
      };
    }
    return {
      kind,
      mass: rng.randrange(10, 201, 10),
      res: rng.choice([100, 150, 200, 250, 300]),
      v_kmh: rng.randrange(20, 101, 10),
      eta: rng.choice([0.85, 0.9, 0.95]),
    };
  },
  giai,
  de(p) {
    const kind = p["kind"];
    if (kind === "hoist") {
      return {
        ja:
          `巻上機で質量 ${p["m"]} kg の物体を ${p["v"]} m/min の一定速度で巻き上げる。機械効率は ${p["eta"]}，` +
          `ロープの質量と加速動力は無視する。必要な電動機出力`,
        vi:
          `Tời nâng vật ${p["m"]} kg với vận tốc không đổi ${p["v"]} m/phút. Hiệu suất cơ khí η = ${p["eta"]}, ` +
          `bỏ qua khối lượng dây cáp và công suất gia tốc. Tính công suất động cơ [kW].`,
      };
    }
    if (kind === "elevator") {
      return {
        ja:
          `ロープ式エレベータのかごの質量は ${p["mc"]} kg，定格積載質量は ${p["mn"]} kg である。` +
          `釣合いおもりの質量は，かごの質量に定格積載質量の ${p["pct"]}% を加えた値とする。` +
          `定格積載で ${p["v"]} m/min の一定速度で上昇させる。` +
          `機械効率は ${p["eta"]}，加減速とロープ質量は無視する。必要な電動機出力`,
        vi:
          `Thang máy dây: lồng ${p["mc"]} kg, tải định mức ${p["mn"]} kg, đối trọng bằng khối lượng lồng cộng ` +
          `${p["pct"]}% tải định mức. Lồng tải định mức đi lên đều ${p["v"]} m/phút. Hiệu suất η = ${p["eta"]}, ` +
          `bỏ qua gia tốc và khối lượng dây. Tính công suất động cơ [kW].`,
      };
    }
    if (kind === "train") {
      return {
        ja:
          `車両の質量（乗客を含む）は ${p["mass"]} t，走行抵抗は ${p["res"]} N/t である。` +
          `速度 ${p["v_kmh"]} km/h の一定速度で走行する。` +
          `歯車の機械効率は ${p["eta"]}，加速動力は無視する。必要な駆動電動機の出力`,
        vi:
          `Xe có khối lượng ${p["mass"]} t (kể cả hành khách), lực cản chạy ${p["res"]} N/t, chạy đều ` +
          `${p["v_kmh"]} km/h. Hiệu suất truyền động η = ${p["eta"]}, bỏ qua công suất gia tốc. ` +
          `Tính công suất động cơ [kW].`,
      };
    }
    throw new Error(String(kind));
  },
  loiSai: [
    ["Quên hiệu suất cơ khí η", saiHieuSuat],
    ["Quên đổi đơn vị vận tốc (m/min hoặc km/h sang m/s)", saiDonViTocDo],
    ["Nhầm đơn vị kW với W, hoặc cộng đối trọng vào tải", saiThuBa],
  ],
};
