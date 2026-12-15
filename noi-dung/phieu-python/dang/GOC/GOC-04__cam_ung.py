from math import pi, sqrt
from khung import buoc, ket_qua

ID = "GOC-04.cam_ung"
MUC = "GOC-04"
TEN = "Sức điện động và từ thông khi đổi tần số"
SAI_SO = 0.001
GOLDEN = [
    (dict(f=50, n=200, phi=10, q="e"), 444.3, "GOC-04 ví dụ"),
    (dict(f=50, f2=60, n=200, phi=10, q="phi"), 8.333, "GOC-04 ví dụ"),
]


def tao(rng):
    f = rng.choice((50, 60))
    return dict(f=f, f2=110-f, n=rng.randrange(120, 501, 10), phi=rng.randint(3, 22),
                q=rng.choice(("e", "phi")))


def giai(p):
    f, n, phi = p["f"], p["n"], p["phi"]
    e = 2*pi/sqrt(2)*f*n*phi/1000
    step = buoc("Áp dụng Faraday cho từ thông sin (GOC-04)",
                f"E = (2π/√2) × {f} × {n} × {phi}/1000", e, "V")
    if p["q"] == "e":
        return ket_qua(e, "V", step)
    f2 = p["f2"]
    phi2 = phi*f/f2
    return ket_qua(phi2, "mWb", step,
                   buoc("Giữ E và N cố định", f"Φ₂ = Φ₁f₁/f₂ = {phi} × {f}/{f2}", phi2, "mWb"))


def de(p):
    f, n, phi = p["f"], p["n"], p["phi"]
    ja = f"巻数 {n} の巻線を，周波数 {f} Hz，最大値 {phi} mWb の正弦波磁束が鎖交している。"
    vi = f"Cuộn {n} vòng móc vòng với từ thông sin {f} Hz, biên độ {phi} mWb."
    if p["q"] == "e":
        return dict(ja=ja+"誘導起電力の実効値", vi=vi+" Tính sức điện động hiệu dụng.")
    f2 = p["f2"]
    return dict(ja=ja+f"誘導起電力の実効値を一定に保って周波数を {f2} Hz に変えたときの磁束の最大値",
                vi=vi+f" Giữ sức điện động hiệu dụng, đổi tần số thành {f2} Hz. Tính biên độ từ thông mới.")


LOI_SAI = [("Nhầm hệ số hiệu dụng hoặc đảo tỉ số tần số",
            lambda p: 2*pi*p["f"]*p["n"]*p["phi"]/1000 if p["q"] == "e"
            else p["phi"]*p["f2"]/p["f"])]
