import math

from khung import buoc, ket_qua

ID = "KIKAI-9-3.khau_bac_1"
MUC = "KIKAI-9-3"
TEN = "Khâu bậc 1 trong miền tần số: độ lợi, pha, tần số gãy"
SAI_SO = 0.01
GOLDEN = [
    # 例題13 (b): g = 20 − 10log10{1+(0.2ω)²} với W = 10/(1+j0.2ω); ω = 5 -> 16.99 dB.
    (dict(q="gain", k=10, t=0.2, w=5), 16.99, "KIKAI_JP p.362 例題13 (b), công thức g(ω)"),
    # 例題13 (b):折れ点角周波数 ω = 5 rad/s khi T = 0.2 s.
    (dict(q="break", k=10, t=0.2), 5, "KIKAI_JP p.362 例題13 (b)"),
    # 例題12 (a): pha −135° = −90° − 45° của khâu (1 + j0.2ω) tại ω = 5.
    (dict(q="phase", k=10, t=0.2, w=5), 45, "KIKAI_JP p.361 例題12 (a)"),
]


def tao(rng):
    while True:
        q = rng.choice(("gain", "phase", "break"))
        k = rng.choice((2, 4, 5, 8, 10, 20))
        t = rng.choice((0.02, 0.05, 0.1, 0.2, 0.5, 1, 2))
        w = rng.choice((0.5, 1, 2, 5, 10, 20, 50))
        if q == "break":
            return dict(q=q, k=k, t=t)
        if q == "phase":
            return dict(q=q, k=k, t=t, w=w)
        # Độ lợi: chỉ lấy ωT >= 0.5 để đáp án khác rõ ràng với phương án nhiễu, và g > 0.
        if w*t >= 0.5 and 20*math.log10(k) - 10*math.log10(1 + (w*t)**2) >= 1:
            return dict(q=q, k=k, t=t, w=w)


def giai(p):
    q, k, t = p["q"], p["k"], p["t"]
    if q == "break":
        wc = 1/t
        return ket_qua(wc, "rad/s",
                       buoc("Tần số gãy của khâu bậc 1 là ω_c = 1/T", f"ω_c = 1/{t:g}", wc, "rad/s"))
    w = p["w"]
    x = w*t
    if q == "phase":
        deg = math.degrees(math.atan(x))
        return ket_qua(deg, "°",
                       buoc("Pha của khâu 1/(1 + jωT) là −arctan(ωT), lấy độ lớn",
                            f"φ = arctan({w:g} × {t:g}) = arctan({x:.6g})", deg, "°"))
    g = 20*math.log10(k) - 10*math.log10(1 + x*x)
    return ket_qua(g, "dB",
                   buoc("Độ lợi 20log10|G| với |G| = K/√(1 + (ωT)²)",
                        f"g = 20·log10({k}) − 10·log10(1 + ({w:g} × {t:g})²)", g, "dB"))


def de(p):
    q, k, t = p["q"], p["k"], p["t"]
    base = f"一次遅れ要素 G(jω) = {k}/(1 + jωT) で，T = {t:g} s である。"
    if q == "break":
        return dict(ja=base + "折れ点角周波数",
                    vi=f"Khâu bậc 1 G(jω) = {k}/(1 + jωT), T = {t:g} s. Tìm tần số gãy ω_c [rad/s].")
    w = p["w"]
    if q == "phase":
        return dict(ja=base + f"角周波数 ω = {w:g} rad/s における位相遅れの大きさ",
                    vi=f"Khâu bậc 1 G(jω) = {k}/(1 + jωT), T = {t:g} s. Tính độ trễ pha [°] tại ω = {w:g} rad/s.")
    return dict(ja=base + f"角周波数 ω = {w:g} rad/s におけるゲイン 20log10|G(jω)|",
                vi=f"Khâu bậc 1 G(jω) = {k}/(1 + jωT), T = {t:g} s. Tính độ lợi 20log10|G(jω)| [dB] tại ω = {w:g} rad/s.")


def _sai_1(p):
    q = p["q"]
    if q == "break":
        return 2*math.pi/p["t"]                       # nhầm ω = 2π/T
    if q == "phase":
        return math.atan(p["w"]*p["t"])               # quên đổi rad sang độ
    return 20*math.log10(p["k"])                      # bỏ hẳn phần khâu trễ


def _sai_2(p):
    q = p["q"]
    if q == "break":
        return 1/(2*math.pi*p["t"])                   # đổi ω sang tần số f [Hz]
    if q == "phase":
        return 2*math.degrees(math.atan(p["w"]*p["t"]))  # nhân đôi
    x2 = 2*p["w"]*p["t"]
    return 20*math.log10(p["k"]) - 10*math.log10(1 + x2*x2)  # tính tại 2ω


LOI_SAI = [
    ("Nhầm đổi tần số (2π/T), quên đổi rad sang độ, hoặc bỏ khâu trễ", _sai_1),
    ("Đổi ω sang Hz, nhân đôi pha, hoặc tính tại 2ω", _sai_2),
]
