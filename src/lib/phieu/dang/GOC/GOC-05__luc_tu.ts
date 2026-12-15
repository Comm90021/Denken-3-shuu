import type { Dang } from "../../kieu";
import { buoc, fmtG, ketQua, radians } from "../../khung";

export const DANG: Dang = {
  id: "GOC-05.luc_tu",
  muc: "GOC-05",
  ten: "Lực từ lên dây dẫn và giữa hai dây",
  saiSo: 0.001,
  golden: [
    { thamSo: { b: 0.5, i: 20, l: 0.3, theta: 90, q: "day" }, dapAn: 3, nguon: "GOC-05 ví dụ" },
    { thamSo: { i: 1000, j: 1000, d: 0.1, q: "song_song" }, dapAn: 2, nguon: "GOC-05 ví dụ" },
  ],
  tao(rng) {
    if (rng.choice([true, false])) {
      return {
        b: rng.randint(3, 12) / 10,
        i: rng.randrange(10, 51, 2),
        l: rng.randint(2, 8) / 10,
        theta: rng.choice([30, 45, 60, 90]),
        q: "day",
      };
    }
    return {
      i: rng.randrange(400, 1300, 50),
      j: rng.randrange(550, 1600, 50),
      d: rng.randint(5, 20) / 100,
      q: "song_song",
    };
  },
  giai(p) {
    const i = p.i;
    if (p.q === "day") {
      const { b, l, theta } = p;
      const force = b * i * l * Math.sin(radians(theta));
      return ketQua(force, "N", buoc("Lực lên đoạn dây (GOC-05)", `F = BIl sinθ = ${b} × ${i} × ${l} × sin(${theta}°)`, force, "N"));
    }
    const { j, d } = p;
    const field = (2e-7 * i) / d;
    const force = field * j;
    return ketQua(
      force,
      "N/m",
      buoc("Từ trường dây thứ nhất", `B = μ₀I₁/(2πd) = 2 × 10⁻⁷ × ${i} / ${d}`, field, "T"),
      buoc("Lực hút trên mỗi mét (GOC-05)", `F/l = ${fmtG(field, 5)} × ${j}`, force, "N/m"),
    );
  },
  de(p) {
    const i = p.i;
    if (p.q === "day") {
      const { b, l, theta } = p;
      return {
        ja: `磁束密度 ${b} T の一様な磁界中に，長さ ${l} m の直線導体を磁界の向きに対し ${theta}° の角度で置き，${i} A の電流を流す。導体に働く力の大きさ`,
        vi: `Dây dài ${l} m mang ${i} A, hợp góc ${theta}° với từ trường đều ${b} T. Tính độ lớn lực từ.`,
      };
    }
    const { j, d } = p;
    return {
      ja: `真空中で十分に長い二本の平行導体を ${d} m 離して置き，同じ向きにそれぞれ ${i} A，${j} A を流す。単位長さ当たりに働く力の大きさ`,
      vi: `Hai dây dài trong chân không cách nhau ${d} m, mang ${i} A và ${j} A cùng chiều. Tính lực trên mỗi mét dây.`,
    };
  },
};
