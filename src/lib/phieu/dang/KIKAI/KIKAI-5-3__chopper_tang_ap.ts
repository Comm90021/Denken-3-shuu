import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundTo } from "../../khung";

function giai(p: ThamSo) {
  const q = p["q"];
  const v = p["vi"];
  const boost = p["kind"] === "boost";
  if (q === "duty") {
    const vo = p["vo"];
    const duty = boost ? 1 - v / vo : vo / (v + vo);
    const expr = boost ? `1 − ${v}/${fmtG(vo)}` : `${fmtG(vo)}/(${v} + ${fmtG(vo)})`;
    return ketQua(duty, "", buoc("Giải theo hệ số đóng khóa từ cân bằng volt-giây", `D = ${expr}`, duty));
  }
  const d = p["d"];
  let vo: number;
  let formula: string;
  if (boost) {
    vo = v / (1 - d);
    formula = `|Vₒ| = Vᵢ/(1 − D) = ${v}/(1 − ${d})`;
  } else {
    vo = (v * d) / (1 - d);
    formula = `|Vₒ| = DVᵢ/(1 − D) = ${d} × ${v}/(1 − ${d})`;
  }
  const step = buoc("Cân bằng volt-giây trên cuộn cảm (GOC-10)", formula, vo, "V");
  if (q === "voltage") return ketQua(vo, "V", step);
  const io = p["io"];
  const current = (vo * io) / v;
  return ketQua(
    current,
    "A",
    step,
    buoc("Công suất vào bằng công suất ra (GOC-02)", `Iᵢ = |Vₒ|Iₒ/Vᵢ = ${fmtG(vo)} × ${io}/${v}`, current, "A"),
  );
}

function saiLoaiMach(p: ThamSo): number {
  if (p["q"] === "duty" && p["kind"] === "buck_boost" && p["vo"] < p["vi"]) return p["vo"] / p["vi"];
  return giai({ ...p, kind: p["kind"] === "boost" ? "buck_boost" : "boost" }).dapAn as number;
}

function saiPhanBu(p: ThamSo): number {
  if (p["q"] === "duty") return 1 - (giai(p).dapAn as number);
  return giai({ ...p, d: 1 - p["d"] }).dapAn as number;
}

export const DANG: Dang = {
  id: "KIKAI-5-3.chopper_tang_ap",
  muc: "KIKAI-5-3",
  ten: "Chopper tăng áp và tăng–giảm áp",
  saiSo: 0.001,
  golden: [
    // Lời giải nêu rõ loại mạch và trạng thái khóa của nhánh Vd1.
    { thamSo: { kind: "boost", q: "voltage", vi: 200, d: 0.7 }, dapAn: 667, nguon: "KIKAI_JP p.227 例題16 (1), Vd1" },
  ],
  tao(rng) {
    const kind = rng.choice(["boost", "buck_boost"]);
    const v = rng.choice([24, 36, 48, 72, 96, 120, 200, 300, 400, 500, 600]);
    const d = rng.choice([0.2, 0.25, 0.3, 0.35, 0.4, 0.6, 0.65, 0.7, 0.75, 0.8]);
    const q = rng.choice(["voltage", "duty", "current"]);
    const vo = kind === "boost" ? v / (1 - d) : (v * d) / (1 - d);
    return { kind, q, vi: v, d, vo: roundTo(vo, 3), io: rng.randrange(2, 41, 2) };
  },
  giai,
  de(p) {
    const q = p["q"];
    const v = p["vi"];
    const boost = p["kind"] === "boost";
    const jp = boost ? "昇圧" : "反転形昇降圧";
    const vn = boost ? "tăng áp" : "tăng–giảm áp đảo cực";
    let ja = `理想的な${jp}チョッパに直流電圧 ${v} V を入力する。リアクトル電流は連続とし，出力電圧のリプルは無視する。`;
    let vi = `Chopper ${vn} lý tưởng có điện áp vào ${v} V. Dòng cuộn cảm liên tục, bỏ qua gợn điện áp ra.`;
    if (q === "duty") {
      return {
        ja: ja + `出力平均電圧の絶対値を ${fmtG(p["vo"])} V とするための通流率`,
        vi: vi + ` Tính hệ số đóng khóa để độ lớn điện áp trung bình đầu ra bằng ${fmtG(p["vo"])} V.`,
      };
    }
    ja += `スイッチの通流率は ${p["d"]} である。`;
    vi += ` Hệ số đóng khóa D = ${p["d"]}.`;
    if (q === "current") {
      return {
        ja: ja + `出力平均電流の絶対値が ${p["io"]} A のときの入力平均電流`,
        vi: vi + ` Tính dòng vào trung bình khi độ lớn dòng ra trung bình bằng ${p["io"]} A.`,
      };
    }
    return { ja: ja + "出力平均電圧の絶対値", vi: vi + " Tính độ lớn điện áp trung bình đầu ra." };
  },
  loiSai: [
    ["Nhầm công thức của chopper tăng áp và tăng–giảm áp", saiLoaiMach],
    ["Lấy tỉ lệ thời gian ngắt làm tỉ lệ thời gian đóng", saiPhanBu],
  ],
};
