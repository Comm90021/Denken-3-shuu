from khung import buoc, ket_qua

ID = "KIKAI-2-1.truot"
MUC = "KIKAI-2-1"
TEN = "Tốc độ, độ trượt và tần số rotor"
SAI_SO = 0.001
GOLDEN = [
    (dict(f=66, poles=6, slip=0.05, q="n"), 1254, "KIKAI_JP p.76 例題1 (3)"),
    (dict(f=60, poles=4, n=1746, q="f2"), 1.8, "KIKAI_JP p.78 例題4 (a)(2)"),
]


def tao(rng):
    f, poles = rng.choice((50, 60)), rng.choice((2, 4, 6, 8))
    slip = rng.randint(20, 60)/1000
    n = round(120*f/poles*(1-slip), 1)
    return dict(f=f, poles=poles, n=n, slip=slip, q=rng.choice(("ns", "n", "s", "f2")))


def giai(p):
    f, poles, q = p["f"], p["poles"], p["q"]
    ns = 120*f/poles
    sync = buoc("Tốc độ đồng bộ", f"Ns = 120 × {f}/{poles}", ns, "min⁻¹")
    if q == "ns":
        return ket_qua(ns, "min⁻¹", sync)
    if q == "n":
        slip = p["slip"]
        n = ns*(1-slip)
        return ket_qua(n, "min⁻¹", sync, buoc("Tốc độ rotor", f"n = {ns:.5g} × (1 − {slip})", n, "min⁻¹"))
    n = p["n"]
    slip = (ns-n)/ns
    step = buoc("Độ trượt", f"s = ({ns:.5g} − {n})/{ns:.5g}", slip)
    if q == "s":
        return ket_qua(100*slip, "%", sync, step, buoc("Đổi sang phần trăm", f"100 × {slip:.5g}", 100*slip, "%"))
    f2 = slip*f
    return ket_qua(f2, "Hz", sync, step, buoc("Tần số thứ cấp", f"f₂ = {slip:.5g} × {f}", f2, "Hz"))


def de(p):
    f, poles, q = p["f"], p["poles"], p["q"]
    ja = f"{poles} 極の三相誘導電動機を周波数 {f} Hz で運転する。"
    vi = f"Động cơ cảm ứng ba pha {poles} cực, nguồn {f} Hz."
    if q == "ns":
        return dict(ja=ja+"回転磁界の同期速度", vi=vi+" Tính tốc độ đồng bộ.")
    if q == "n":
        slip = 100*p["slip"]
        return dict(ja=ja+f"滑りが {slip:.3g} % のときの回転速度", vi=vi+f" Độ trượt {slip:.3g}%. Tính tốc độ rotor.")
    n = p["n"]
    a, b = ("滑り", "độ trượt") if q == "s" else ("二次周波数", "tần số rotor")
    return dict(ja=ja+f"回転速度 {n:g} min⁻¹ のときの{a}", vi=vi+f" Rotor quay {n:g} vòng/phút. Tính {b}.")
