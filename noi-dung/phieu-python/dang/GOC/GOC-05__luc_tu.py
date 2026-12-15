from math import radians, sin
from khung import buoc, ket_qua

ID = "GOC-05.luc_tu"
MUC = "GOC-05"
TEN = "Lực từ lên dây dẫn và giữa hai dây"
SAI_SO = 0.001
GOLDEN = [
    (dict(b=0.5, i=20, l=0.3, theta=90, q="day"), 3, "GOC-05 ví dụ"),
    (dict(i=1000, j=1000, d=0.1, q="song_song"), 2, "GOC-05 ví dụ"),
]


def tao(rng):
    if rng.choice((True, False)):
        return dict(b=rng.randint(3, 12)/10, i=rng.randrange(10, 51, 2), l=rng.randint(2, 8)/10,
                    theta=rng.choice((30, 45, 60, 90)), q="day")
    return dict(i=rng.randrange(400, 1300, 50), j=rng.randrange(550, 1600, 50),
                d=rng.randint(5, 20)/100, q="song_song")


def giai(p):
    i = p["i"]
    if p["q"] == "day":
        b, l, theta = p["b"], p["l"], p["theta"]
        force = b*i*l*sin(radians(theta))
        return ket_qua(force, "N", buoc("Lực lên đoạn dây (GOC-05)",
                                       f"F = BIl sinθ = {b} × {i} × {l} × sin({theta}°)", force, "N"))
    j, d = p["j"], p["d"]
    field = 2e-7*i/d
    force = field*j
    return ket_qua(force, "N/m",
                   buoc("Từ trường dây thứ nhất", f"B = μ₀I₁/(2πd) = 2 × 10⁻⁷ × {i} / {d}", field, "T"),
                   buoc("Lực hút trên mỗi mét (GOC-05)", f"F/l = {field:.5g} × {j}", force, "N/m"))


def de(p):
    i = p["i"]
    if p["q"] == "day":
        b, l, theta = p["b"], p["l"], p["theta"]
        return dict(ja=f"磁束密度 {b} T の一様な磁界中に，長さ {l} m の直線導体を磁界の向きに対し {theta}° の角度で置き，{i} A の電流を流す。導体に働く力の大きさ",
                    vi=f"Dây dài {l} m mang {i} A, hợp góc {theta}° với từ trường đều {b} T. Tính độ lớn lực từ.")
    j, d = p["j"], p["d"]
    return dict(ja=f"真空中で十分に長い二本の平行導体を {d} m 離して置き，同じ向きにそれぞれ {i} A，{j} A を流す。単位長さ当たりに働く力の大きさ",
                vi=f"Hai dây dài trong chân không cách nhau {d} m, mang {i} A và {j} A cùng chiều. Tính lực trên mỗi mét dây.")
