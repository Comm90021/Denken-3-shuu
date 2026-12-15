from math import hypot, sqrt
from khung import buoc, ket_qua

ID = "GOC-08.ba_pha"
MUC = "GOC-08"
TEN = "Dòng dây và công suất tải ba pha Y/Δ"
SAI_SO = 0.001
GOLDEN = [
    (dict(v=200, r=8, x=6, q="iy"), 11.55, "GOC-08 ví dụ"),
    (dict(v=200, r=8, x=6, q="id"), 34.64, "GOC-08 ví dụ"),
    (dict(v=200, r=8, x=6, q="py"), 3200, "GOC-08 ví dụ"),
    (dict(v=200, r=8, x=6, q="pd"), 9600, "GOC-08 ví dụ"),
    (dict(v=200, r=8, x=6, q="ratio"), 3, "GOC-08 ví dụ"),
]


def tao(rng):
    return dict(v=rng.choice((200, 220, 380, 400, 415)), r=rng.randint(8, 40), x=rng.randint(5, 25),
                q=rng.choice(("iy", "id", "py", "pd", "ratio")))


def giai(p):
    v, r, x, q = (p[k] for k in ("v", "r", "x", "q"))
    z = hypot(r, x)
    if q == "ratio":
        py = 3*(v/sqrt(3)/z)**2*r
        pd = 3*(v/z)**2*r
        return ket_qua(pd/py, "",
                       buoc("Công suất nối Y (GOC-08)", f"PY = 3 × [{v}/(√3 × {z:.5g})]² × {r}", py, "W"),
                       buoc("Công suất nối Δ", f"PΔ = 3 × ({v}/{z:.5g})² × {r}", pd, "W"),
                       buoc("Lấy tỉ số", f"PΔ/PY = {pd:.5g}/{py:.5g}", pd/py))
    star = q.endswith("y")
    vp = v/sqrt(3) if star else v
    ip = vp/z
    steps = [
        buoc("Trở kháng pha", f"|Z| = √({r}² + {x}²)", z, "Ω"),
        buoc("Điện áp pha (GOC-08)", f"Vp = {v}" + ("/√3" if star else ""), vp, "V"),
        buoc("Dòng pha", f"Ip = {vp:.5g}/{z:.5g}", ip, "A"),
    ]
    if q.startswith("i"):
        line = ip if star else sqrt(3)*ip
        return ket_qua(line, "A", *steps,
                       buoc("Dòng dây", f"Id = {ip:.5g}" + ("" if star else " × √3"), line, "A"))
    power = 3*ip*ip*r
    return ket_qua(power, "W", *steps,
                   buoc("Công suất ba pha", f"P = 3 × {ip:.5g}² × {r}", power, "W"))


def de(p):
    v, r, x, q = (p[k] for k in ("v", "r", "x", "q"))
    ja = f"1 相のインピーダンスが {r} + j{x} Ω の平衡三相負荷を，線間電圧 {v} V の三相電源に接続する。"
    vi = f"Tải ba pha cân bằng, mỗi pha {r} + j{x} Ω, điện áp dây {v} V."
    if q == "ratio":
        return dict(ja=ja+"Δ 結線時の有効電力を Y 結線時の有効電力で割った値",
                    vi=vi+" Tính tỉ số công suất tác dụng PΔ/PY.")
    link = "Y" if q.endswith("y") else "Δ"
    a, b = ("線電流の実効値", "dòng dây hiệu dụng") if q.startswith("i") else ("三相有効電力", "công suất tác dụng ba pha")
    return dict(ja=ja+f"{link} 結線時の{a}", vi=vi+f" Nối {link}. Tính {b}.")
