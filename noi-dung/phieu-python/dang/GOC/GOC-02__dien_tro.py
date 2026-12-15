from khung import buoc, ket_qua

ID = "GOC-02.dien_tro"
MUC = "GOC-02"
TEN = "Dòng nhánh và công suất điện trở"
SAI_SO = 0.001
GOLDEN = [
    (dict(e=100, r1=10, r2=20, r3=30, q="i"), 2.727, "GOC-02 ví dụ"),
    (dict(e=100, r1=10, r2=20, r3=30, q="p"), 148.8, "GOC-02 ví dụ"),
]


def tao(rng):
    return dict(e=rng.randrange(48, 121, 2), r1=rng.randint(8, 18),
                r2=rng.randint(20, 32), r3=rng.randint(36, 60), q=rng.choice(("i", "p")))


def giai(p):
    e, r1, r2, r3 = (p[k] for k in ("e", "r1", "r2", "r3"))
    rp = r2*r3/(r2+r3)
    total = r1 + rp
    v = e*rp/total
    i = v/r2
    steps = [
        buoc("Ghép song song", f"R₂₃ = {r2} × {r3} / ({r2} + {r3})", rp, "Ω"),
        buoc("Ghép nối tiếp", f"R = {r1} + {rp:.5g}", total, "Ω"),
        buoc("Chia áp (GOC-02)", f"V₂₃ = {e} × {rp:.5g} / {total:.5g}", v, "V"),
        buoc("Tính dòng nhánh", f"I₂ = {v:.5g} / {r2}", i, "A"),
    ]
    if p["q"] == "i":
        return ket_qua(i, "A", *steps)
    power = i*i*r2
    return ket_qua(power, "W", *steps, buoc("Tính công suất", f"P₂ = {i:.5g}² × {r2}", power, "W"))


def de(p):
    e, r1, r2, r3 = (p[k] for k in ("e", "r1", "r2", "r3"))
    ja, vi = ("電流 I₂", "dòng I₂") if p["q"] == "i" else ("消費電力 P₂", "công suất P₂")
    return dict(ja=f"直流電源 {e} V に抵抗 R₁ = {r1} Ω と，抵抗 R₂ = {r2} Ω，R₃ = {r3} Ω の並列回路を直列に接続した。R₂ の{ja}",
                vi=f"Nguồn {e} V cấp cho {r1} Ω nối tiếp với nhánh {r2} Ω song song {r3} Ω. Tính {vi} trên điện trở {r2} Ω.")


LOI_SAI = [("Dùng điện áp nguồn trên R₂", lambda p: p["e"]/p["r2"]
            if p["q"] == "i" else p["e"]**2/p["r2"])]
