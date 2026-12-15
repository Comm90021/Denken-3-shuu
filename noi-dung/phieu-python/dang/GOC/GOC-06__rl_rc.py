from math import atan2, degrees, hypot
from khung import buoc, ket_qua

ID = "GOC-06.rl_rc"
MUC = "GOC-06"
TEN = "Mạch RL hoặc RC nối tiếp"
SAI_SO = 0.001
GOLDEN = [
    (dict(v=100, r=6, x=8, kind="L", q="i"), 10, "GOC-06 ví dụ"),
    (dict(v=100, r=6, x=8, kind="L", q="theta"), 53.13, "GOC-06 ví dụ"),
    (dict(v=100, r=6, x=8, kind="L", q="vr"), 60, "GOC-06 ví dụ"),
    (dict(v=100, r=6, x=8, kind="L", q="vx"), 80, "GOC-06 ví dụ"),
]


def tao(rng):
    return dict(v=rng.choice((80, 100, 120, 150, 200, 230)), r=rng.randint(6, 24),
                x=rng.randint(7, 35), kind=rng.choice(("L", "C")),
                q=rng.choice(("i", "theta", "vr", "vx")))


def giai(p):
    v, r, x, kind, q = (p[k] for k in ("v", "r", "x", "kind", "q"))
    z = hypot(r, x)
    i = v/z
    step = buoc("Độ lớn trở kháng (GOC-06)", f"|Z| = √({r}² + {x}²)", z, "Ω")
    if q == "theta":
        direction = "trễ" if kind == "L" else "sớm"
        angle = degrees(atan2(x, r))
        return ket_qua(angle, "°", step,
                       buoc(f"Dòng {direction} pha so với áp", f"|θ| = arctan({x}/{r})", angle, "°"))
    current = buoc("Dòng hiệu dụng", f"I = {v}/{z:.5g}", i, "A")
    if q == "i":
        return ket_qua(i, "A", step, current)
    component, impedance = ("R", r) if q == "vr" else (kind, x)
    voltage = i*impedance
    return ket_qua(voltage, "V", step, current,
                   buoc("Điện áp thành phần", f"V({component}) = {i:.5g} × {impedance}", voltage, "V"))


def de(p):
    v, r, x, kind, q = (p[k] for k in ("v", "r", "x", "kind", "q"))
    ja_part, vi_part = ("理想コイル", "cuộn cảm") if kind == "L" else ("理想コンデンサ", "tụ điện")
    targets = dict(i=("電流の実効値", "dòng hiệu dụng"), theta=("電圧と電流の位相差の大きさ", "độ lớn góc lệch pha"),
                   vr=("抵抗の端子電圧の実効値", "áp hiệu dụng trên điện trở"),
                   vx=(ja_part+"の端子電圧の実効値", f"áp hiệu dụng trên {vi_part}"))
    ja, vi = targets[q]
    return dict(ja=f"抵抗 {r} Ω とリアクタンスの大きさが {x} Ω の{ja_part}を直列に接続し，実効値 {v} V の正弦波電圧を加えた。このときの{ja}",
                vi=f"Mạch nối tiếp {r} Ω với {vi_part} có độ lớn điện kháng {x} Ω, nguồn {v} V hiệu dụng. Tính {vi}.")
