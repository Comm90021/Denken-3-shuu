from fractions import Fraction
from khung import buoc, ket_qua

ID = "KIKAI-1-1.quy_doi"
MUC = "KIKAI-1-1"
TEN = "Tỉ số vòng dây và quy đổi đại lượng"
SAI_SO = 0.001
GOLDEN = [
    (dict(n1=2550, n2=85, v=6300, z=7, q="v"), 210, "KIKAI_JP p.35 例題1 (3)"),
    (dict(n1=2550, n2=85, v=6300, z=7, q="i"), 1, "KIKAI_JP p.35 例題1 (3)"),
    (dict(n1=2550, n2=85, v=6300, z=7, q="a"), 30, "KIKAI_JP p.35 例題1"),
    (dict(n1=2550, n2=85, v=6300, z=7, q="z"), 6300, "KIKAI_JP p.35 例題1 (V₁/I₁) · p.37 例題3 (1)"),
]


CAP_DIEN_AP = ((6600, 210), (6600, 105), (3300, 210), (3300, 105), (22000, 6600), (6600, 440))


def tao(rng):
    # Cặp điện áp định mức chuẩn (V1, V2); N1/N2 = V1/V2 và cả hai số vòng trong 20–6000.
    v1, v2 = rng.choice(CAP_DIEN_AP)
    ti_so = Fraction(v1, v2)
    num, den = ti_so.numerator, ti_so.denominator
    k_min = max(-(-20 // num), -(-20 // den))
    k_max = min(6000 // num, 6000 // den)
    k = rng.randint(k_min, k_max)
    return dict(n1=num*k, n2=den*k, v=v1,
                z=rng.randint(3, 20), q=rng.choice(("a", "v", "i", "z")))


def giai(p):
    n1, n2, v, z, q = (p[k] for k in ("n1", "n2", "v", "z", "q"))
    a = n1/n2
    ratio = buoc("Tỉ số vòng dây", f"a = {n1}/{n2}", a)
    if q == "a":
        return ket_qua(a, "", ratio)
    if q == "z":
        zp = a*a*z
        return ket_qua(zp, "Ω", ratio, buoc("Quy đổi về sơ cấp", f"Z′ = a²Z = {a:.5g}² × {z}", zp, "Ω"))
    v2 = v/a
    voltage = buoc("Áp thứ cấp", f"V₂ = V₁/a = {v}/{a:.5g}", v2, "V")
    if q == "v":
        return ket_qua(v2, "V", ratio, voltage)
    i2 = v2/z
    i1 = i2/a
    return ket_qua(i1, "A", ratio, voltage,
                   buoc("Dòng tải (GOC-02)", f"I₂ = {v2:.5g}/{z}", i2, "A"),
                   buoc("Quy đổi dòng về sơ cấp", f"I₁ = {i2:.5g}/{a:.5g}", i1, "A"))


def de(p):
    n1, n2, v, z, q = (p[k] for k in ("n1", "n2", "v", "z", "q"))
    ja = f"一次巻数 {n1}，二次巻数 {n2} の理想単相変圧器がある。"
    vi = f"Máy biến áp một pha lý tưởng có {n1} vòng sơ cấp, {n2} vòng thứ cấp."
    if q == "a":
        return dict(ja=ja+"巻数比 N₁/N₂", vi=vi+" Tính tỉ số N₁/N₂.")
    if q == "v":
        return dict(ja=ja+f"一次側に {v} V を加えたときの二次電圧", vi=vi+f" Cấp sơ cấp {v} V. Tính áp thứ cấp.")
    ja += f"二次側に {z} Ω の抵抗負荷を接続する。"
    vi += f" Mắc tải thuần trở {z} Ω ở thứ cấp."
    if q == "z":
        return dict(ja=ja+"一次側に換算した負荷インピーダンスの大きさ", vi=vi+" Tính trở kháng tải quy đổi về sơ cấp.")
    return dict(ja=ja+f"一次側に {v} V を加えたときの一次電流", vi=vi+f" Cấp sơ cấp {v} V. Tính dòng sơ cấp.")


def nham_quy_doi(p):
    a = p["n1"]/p["n2"]
    return {
        "a": 1/a,
        "v": p["v"]*a,
        "i": p["v"]/(a*p["z"]),
        "z": a*p["z"],
    }[p["q"]]


LOI_SAI = [("Đảo tỉ số, lấy dòng thứ cấp hoặc quên bình phương a", nham_quy_doi)]
