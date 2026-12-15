import type { Dang, ThamSo } from "../../kieu";
import { buoc, fmtG, ketQua, roundTo } from "../../khung";

const dapAn = (p: ThamSo) => DANG.giai(p).dapAn as number;

// Câu hỏi "tìm số cực" bị bỏ: khung bù phương án bằng hệ số nhân nên sinh số cực lẻ hoặc thập phân.
export const DANG: Dang = {
  id: "KIKAI-4-1.dong_bo_va_suc_dien_dong",
  muc: "KIKAI-4-1",
  ten: "Số cực, tốc độ đồng bộ và sức điện động không tải",
  saiSo: 0.001,
  golden: [
    { thamSo: { q: "emf", poles: 12, n: 500, phi: 0.12, turns: 250, kw: 0.94 }, dapAn: 10840, nguon: "KIKAI_JP p.167 例題1" },
    { thamSo: { q: "parallel", n: 600, poles: 12, poles2: 8 }, dapAn: 900, nguon: "KIKAI_JP p.196 練習問題3 (4)" },
  ],
  tao(rng) {
    const f = rng.choice([50, 60]);
    const poles = rng.choice([2, 4, 6, 8, 10, 12]);
    const n = Math.floor((120 * f) / poles);
    if (rng.choice([false, true])) {
      const poles2 = rng.choice([2, 4, 6, 8, 10, 12].filter((k) => k !== poles));
      return { q: "parallel", poles, n, poles2 };
    }
    const kw = rng.choice([0.9, 0.92, 0.94, 0.96]);
    const turns = rng.randrange(100, 301, 25);
    const line = rng.choice([3300, 6600, 11000, 22000]);
    const phi = roundTo(line / (Math.sqrt(3) * 4.44 * f * turns * kw), 4);
    return { q: "emf", poles, n, phi, turns, kw };
  },
  giai(p) {
    const { q, n, poles } = p;
    const f = (poles * n) / 120;
    const step = buoc("Tần số ứng với tốc độ quay", `f = pN/120 = ${poles} × ${n}/120`, f, "Hz");
    if (q === "parallel") {
      const speed = (120 * f) / p.poles2;
      return ketQua(speed, "min⁻¹", step, buoc("Hai máy song song cùng tần số", `N₂ = 120 × ${fmtG(f)}/${p.poles2}`, speed, "min⁻¹"));
    }
    const { turns, phi, kw } = p;
    const e = 4.44 * kw * f * turns * phi;
    return ketQua(
      Math.sqrt(3) * e,
      "V",
      step,
      buoc("Sức điện động pha (GOC-04)", `Eₚ = 4.44k_wfN_wΦ = 4.44 × ${kw} × ${fmtG(f)} × ${turns} × ${phi}`, e, "V"),
      buoc("Đổi sang điện áp dây khi nối Y (GOC-08)", `E_d = √3 × ${fmtG(e, 6)}`, Math.sqrt(3) * e, "V"),
    );
  },
  de(p) {
    const { q, n, poles } = p;
    if (q === "parallel") {
      return {
        ja: `${poles} 極の同期発電機が ${n} min⁻¹ で運転している。これと並行運転する ${p.poles2} 極の同期発電機の回転速度`,
        vi: `Máy ${poles} cực quay ${n} vòng/phút. Tính tốc độ của máy ${p.poles2} cực khi chạy song song.`,
      };
    }
    const { turns, phi, kw } = p;
    return {
      ja:
        `Y 結線の ${poles} 極三相同期発電機を ${n} min⁻¹ で運転する。1 極当たりの磁束は ${phi} Wb，` +
        `1 相の直列巻数は ${turns}，巻線係数は ${kw} であり，空隙磁束密度は正弦波とする。無負荷誘導起電力の線間値`,
      vi:
        `Máy phát đồng bộ ba pha nối Y, ${poles} cực, quay ${n} vòng/phút. Φ mỗi cực ${phi} Wb, ` +
        `${turns} vòng nối tiếp mỗi pha, k_w = ${kw}, mật độ từ thông khe hở hình sin. Tính sức điện động dây không tải.`,
    };
  },
  loiSai: [
    ["Dùng số đôi cực thay cho số cực hoặc chỉ lấy nửa tần số", (p) => dapAn(p) / 2],
    [
      "Nhầm điện áp dây với pha, hoặc quên tính lại tốc độ máy song song",
      (p) => (p.q === "emf" ? dapAn(p) / Math.sqrt(3) : p.n), // Quên tính lại tốc độ, lấy tốc độ máy thứ nhất.
    ],
  ],
};
