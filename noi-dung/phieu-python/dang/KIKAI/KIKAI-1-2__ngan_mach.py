from math import sqrt
from khung import buoc, ket_qua

ID = "KIKAI-1-2.ngan_mach"
MUC = "KIKAI-1-2"
TEN = "Phần trăm trở kháng và độ biến thiên điện áp"
# 例題7(b) làm tròn 4.15% thành phương án 4.2%.
SAI_SO = 0.013
GOLDEN = [
    (dict(s=1000, v=20, vsc=1.2, w=7.2, pf=0.8, q="z"), 6, "KIKAI_JP p.45 例題7 (a)(4)"),
    (dict(s=1000, v=20, vsc=1.2, w=7.2, pf=0.8, q="eps"), 4.2, "KIKAI_JP p.45 例題7 (b)(3)"),
]


def tao(rng):
    v = rng.choice((2, 3, 5, 10, 20))
    s = rng.randrange(25, 501, 5)
    return dict(s=s, v=v, vsc=round(v*rng.randint(4, 8)/100, 2),
                w=round(s*rng.randint(8, 18)/1000, 2), pf=rng.randint(70, 95)/100,
                q=rng.choice(("z", "eps")))


def giai(p):
    s, v, vsc, w, pf = (p[k] for k in ("s", "v", "vsc", "w", "pf"))
    z = 100*vsc/v
    step = buoc("Đóng dòng định mức trong phép thử ngắn mạch", f"%Z = 100 × {vsc}/{v}", z, "%")
    if p["q"] == "z":
        return ket_qua(z, "%", step)
    r = 100*w/s
    x = sqrt(z*z-r*r)
    eps = r*pf+x*sqrt(1-pf*pf)
    return ket_qua(eps, "%", step,
                   buoc("Thành phần điện trở", f"p = 100 × {w}/{s}", r, "%"),
                   buoc("Thành phần điện kháng", f"q = √({z:.5g}² − {r:.5g}²)", x, "%"),
                   buoc("Góc tải trễ (GOC-06)", f"ε ≈ {r:.5g} × {pf} + {x:.5g} × √(1 − {pf}²)", eps, "%"))


def de(p):
    s, v, vsc, w, pf = (p[k] for k in ("s", "v", "vsc", "w", "pf"))
    ja = f"定格容量 {s} kV·A，定格一次電圧 {v} kV の単相変圧器で二次側を短絡し，一次側に定格電流を流した。このとき，一次電圧は {vsc} kV，入力電力は {w} kW であった。"
    vi = f"MBA một pha {s} kV·A, sơ cấp định mức {v} kV. Ngắn mạch thứ cấp, sơ cấp mang dòng định mức ở {vsc} kV và nhận {w} kW."
    if p["q"] == "z":
        return dict(ja=ja+"百分率短絡インピーダンス", vi=vi+" Tính phần trăm trở kháng ngắn mạch.")
    return dict(ja=ja+f"遅れ力率 {pf} の定格負荷時の電圧変動率の近似値",
                vi=vi+f" Tính gần đúng độ biến thiên điện áp ở tải định mức, cosθ {pf} trễ.")
