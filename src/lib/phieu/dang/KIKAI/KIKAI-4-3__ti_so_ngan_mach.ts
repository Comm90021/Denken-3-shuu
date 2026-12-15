import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundHalfEven, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

function saiNghichDao(p: ThamSo): number {
  const q = p.q;
  if (q === "ratio_z" || q === "ratio_field") return 1 / dapAn(p);
  if (q === "impedance") return dapAn({ ...p, ks: 1 / p.ks });
  if (q === "current") return dapAn({ ...p, percent: 10000 / p.percent });
  return dapAn({ ...p, if0: p.if_test, if_test: p.if0 });
}

export const DANG: Dang = {
  id: "KIKAI-4-3.ti_so_ngan_mach",
  muc: "KIKAI-4-3",
  ten: "Tỉ số ngắn mạch, dòng ngắn mạch và tổng trở đồng bộ",
  saiSo: 0.003,
  golden: [
    { thamSo: { q: "ratio_z", line: 6600, s: 5, z: 7.26 }, dapAn: 1.2, nguon: "KIKAI_JP p.184 例題13" },
    { thamSo: { q: "z_test", line: 12600, if0: 480, if_test: 96, i_test: 820 }, dapAn: 1.77, nguon: "KIKAI_JP p.184 例題14" },
    { thamSo: { q: "impedance", line: 6600, s: 5, ks: 1.1 }, dapAn: 7.92, nguon: "KIKAI_JP p.196 練習問題5 (3)" },
  ],
  tao(rng) {
    const line = rng.choice([3300, 6600, 11000, 22000]);
    const s = rng.choice([0.3, 0.5, 1, 2, 5, 10, 20, 50, 100]);
    const ks = rng.choice([0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3]);
    const q = rng.choice(["ratio_z", "ratio_field", "impedance", "current", "z_test"]);
    if (q === "ratio_field") {
      const ifs = rng.randrange(50, 501, 10);
      return { q, if0: roundHalfEven(ks * ifs), ifs };
    }
    if (q === "z_test") {
      const ifTest = rng.randrange(40, 151, 10);
      const if0 = ifTest * rng.choice([2, 3, 4]);
      const iTest = roundTo((((ks * s * 1e6) / (Math.sqrt(3) * line)) * ifTest) / if0, 2);
      return { q, line, if0, if_test: ifTest, i_test: iTest };
    }
    const z = roundTo(line ** 2 / (s * 1e6 * ks), 4);
    return { q, line, s, ks, z, percent: roundTo(100 / ks, 3) };
  },
  giai(p) {
    const q = p.q;
    if (q === "ratio_field") {
      const ks = p.if0 / p.ifs;
      return ketQua(ks, "", buoc("Chia hai dòng kích từ", `Kₛ = I_f0/I_fs = ${p.if0}/${p.ifs}`, ks));
    }
    const line = p.line;
    const phase = line / Math.sqrt(3);
    const voltage = buoc("Điện áp pha (GOC-08)", `Vₚ = ${line}/√3`, phase, "V");
    if (q === "z_test") {
      const short = (p.i_test * p.if0) / p.if_test;
      const z = phase / short;
      return ketQua(
        z,
        "Ω",
        voltage,
        buoc("Quy dòng ngắn mạch về cùng dòng kích từ", `Iₛ = ${p.i_test} × ${p.if0}/${p.if_test}`, short, "A"),
        buoc("Tổng trở đồng bộ mỗi pha", `Zₛ = ${fmtG(phase, 6)}/${fmtG(short, 6)}`, z, "Ω"),
      );
    }
    const s = p.s;
    const rated = (s * 1e6) / (Math.sqrt(3) * line);
    const current = buoc("Dòng điện định mức", `Iₙ = ${fmtG(s)} × 10⁶/(√3 × ${line})`, rated, "A");
    if (q === "ratio_z") {
      const z = p.z;
      const short = phase / z;
      const ks = short / rated;
      return ketQua(
        ks,
        "",
        voltage,
        current,
        buoc("Dòng ngắn mạch duy trì", `Iₛ = Vₚ/Zₛ = ${fmtG(phase, 6)}/${fmtG(z)}`, short, "A"),
        buoc("Tỉ số ngắn mạch", `Kₛ = Iₛ/Iₙ = ${fmtG(short, 6)}/${fmtG(rated, 6)}`, ks),
      );
    }
    const steps = [current];
    let ks: number;
    if (q === "current") {
      ks = 100 / p.percent;
      steps.push(buoc("Từ tổng trở đồng bộ phần trăm", `Kₛ = 100/%Zₛ = 100/${p.percent}`, ks));
    } else {
      ks = p.ks;
    }
    const short = ks * rated;
    steps.push(buoc("Dòng ngắn mạch duy trì ở kích từ không tải định mức", `Iₛ = KₛIₙ = ${fmtG(ks, 6)} × ${fmtG(rated, 6)}`, short, "A"));
    if (q === "current") return ketQua(short, "A", ...steps);
    const z = phase / short;
    return ketQua(z, "Ω", voltage, ...steps, buoc("Tổng trở đồng bộ mỗi pha", `Zₛ = ${fmtG(phase, 6)}/${fmtG(short, 6)}`, z, "Ω"));
  },
  de(p) {
    const q = p.q;
    let ja = "Y 結線の三相同期発電機がある。";
    let vi = "Máy phát đồng bộ ba pha nối Y.";
    if (q === "ratio_field") {
      return {
        ja:
          ja +
          `定格速度で，定格無負荷電圧を生じる界磁電流が ${p.if0} A，` +
          `三相短絡時に定格電流を流す界磁電流が ${p.ifs} A である。この発電機の短絡比`,
        vi:
          vi +
          ` Tại tốc độ định mức, dòng kích từ cho áp không tải định mức là ${p.if0} A, ` +
          `cho dòng ngắn mạch bằng dòng định mức là ${p.ifs} A. Tính tỉ số ngắn mạch.`,
      };
    }
    const line = p.line;
    if (q === "z_test") {
      return {
        ja:
          ja +
          `定格速度の無負荷試験で界磁電流 ${p.if0} A における線間電圧は ${line} V であった。` +
          `三相短絡試験で界磁電流 ${p.if_test} A のとき短絡電流は ${fmtG(p.i_test)} A であった。` +
          "磁気飽和を無視したときの 1 相当たりの同期インピーダンス",
        vi:
          vi +
          ` Thử ở tốc độ định mức: không tải cho ${line} V dây ở kích từ ${p.if0} A; ` +
          `ngắn mạch ba pha cho ${fmtG(p.i_test)} A ở kích từ ${p.if_test} A. Bỏ qua bão hòa, tính Zₛ mỗi pha.`,
      };
    }
    const s = p.s;
    ja += `定格線間電圧は ${line} V，定格容量は ${fmtG(s)} MV·A である。`;
    vi += ` Định mức ${line} V dây và ${fmtG(s)} MV·A.`;
    if (q === "ratio_z") {
      return { ja: ja + `1 相当たりの同期インピーダンスが ${fmtG(p.z)} Ω のときの短絡比`, vi: vi + ` Zₛ mỗi pha ${fmtG(p.z)} Ω. Tính tỉ số ngắn mạch.` };
    }
    if (q === "current") {
      return {
        ja:
          ja +
          `百分率同期インピーダンスは ${fmtG(p.percent)} % である。定格速度で定格無負荷電圧を生じる` +
          "界磁電流を保って三相短絡したときの定常短絡電流",
        vi:
          vi +
          ` %Zₛ = ${fmtG(p.percent)}%. Tại tốc độ định mức, giữ kích từ ứng với áp không tải định mức ` +
          "rồi ngắn mạch ba pha. Tính dòng ngắn mạch duy trì.",
      };
    }
    return { ja: ja + `短絡比が ${p.ks} のときの 1 相当たりの同期インピーダンス`, vi: vi + ` Tỉ số ngắn mạch ${p.ks}. Tính tổng trở đồng bộ mỗi pha.` };
  },
  loiSai: [
    ["Đảo tỉ số ngắn mạch hoặc tỉ số quy đổi kích từ", saiNghichDao],
    [
      "Nhầm dây với pha hoặc lấy hiệu thay cho tỉ số dòng kích từ",
      (p) => (p.q !== "ratio_field" ? dapAn(p) * Math.sqrt(3) : Math.abs(p.if0 - p.ifs)),
    ],
  ],
};
