from math import pi
from khung import buoc, ket_qua, so_dep

ID = "GOC-03.khe_ho"
MUC = "GOC-03"
TEN = "Từ thông của mạch từ có khe hở"
SAI_SO = 0.001
GOLDEN = [(dict(l=0.5, area=4, mur=2000, n=200, i=1, gap=1), 0.08042, "GOC-03 ví dụ")]
MU0 = 4*pi*1e-7


def tao(rng):
    return dict(l=rng.randint(3, 7)/10, area=rng.randint(3, 12), mur=rng.randrange(1200, 2600, 100),
                n=rng.randrange(150, 350, 10), i=so_dep(rng.uniform(0.6, 1.6), 2),
                gap=so_dep(rng.uniform(0.6, 1.5), 2))


def giai(p):
    l, area, mur, n, i, gap = (p[k] for k in ("l", "area", "mur", "n", "i", "gap"))
    rf = l/(MU0*mur*area*1e-4)
    rg = gap*1e-3/(MU0*area*1e-4)
    phi = n*i/(rf+rg)*1000
    return ket_qua(phi, "mWb",
                   buoc("Đổi tiết diện", f"S = {area} × 10⁻⁴", area*1e-4, "m²"),
                   buoc("Từ trở lõi", f"Rfe = {l} / (4π × 10⁻⁷ × {mur} × {area} × 10⁻⁴)", rf, "H⁻¹"),
                   buoc("Từ trở khe", f"Rg = ({gap} × 10⁻³) / (4π × 10⁻⁷ × {area} × 10⁻⁴)", rg, "H⁻¹"),
                   buoc("Định luật mạch từ (GOC-03)", f"Φ = {n} × {i} × 1000 / ({rf:.5g} + {rg:.5g})", phi, "mWb"))


def de(p):
    l, area, mur, n, i, gap = (p[k] for k in ("l", "area", "mur", "n", "i", "gap"))
    return dict(ja=f"鉄心部の平均磁路長が {l} m，断面積が {area} cm²，比透磁率が {mur}，空隙長が {gap} mm の磁気回路がある。{n} 回の巻線に {i} A の直流を流す。漏れ磁束と空隙での磁束の広がりを無視したときの磁束",
                vi=f"Lõi dài {l} m, tiết diện {area} cm², μr = {mur}, khe {gap} mm. Cuộn {n} vòng mang {i} A. Bỏ qua tản từ và loe từ, tính từ thông.")


LOI_SAI = [("Bỏ qua khe hở", lambda p: p["n"]*p["i"]*MU0*p["mur"]*p["area"]*0.1/p["l"])]
