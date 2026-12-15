from math import sqrt
from khung import buoc, ket_qua

ID = "GOC-07.cong_suat_ac"
MUC = "GOC-07"
TEN = "Công suất xoay chiều và bù hệ số công suất"
SAI_SO = 0.001
GOLDEN = [
    (dict(v=100, i=10, pf=0.6, q="S"), 1000, "GOC-07 ví dụ"),
    (dict(v=100, i=10, pf=0.6, q="P"), 600, "GOC-07 ví dụ"),
    (dict(v=100, i=10, pf=0.6, q="Q"), 800, "GOC-07 ví dụ"),
    (dict(p=300, pf=0.6, pf2=0.8, q="C"), 175, "GOC-07 ví dụ"),
    (dict(v=100, i=10, P=600, q="pf"), 0.6, "GOC-07 ví dụ"),
]


def tao(rng):
    pf = rng.randint(70, 82)/100
    q = rng.choice(("S", "P", "Q", "C", "pf"))
    if q == "C":
        return dict(p=rng.randrange(30, 401, 5), pf=pf, pf2=rng.randint(89, 95)/100, q=q)
    v, i = rng.choice((100, 120, 200, 220, 230)), rng.randint(5, 35)
    return dict(v=v, i=i, P=v*i*pf, pf=pf, q=q)


def giai(p):
    q = p["q"]
    if q == "C":
        power, a, b = p["p"], p["pf"], p["pf2"]
        q1 = power*sqrt(1-a*a)/a
        q2 = power*sqrt(1-b*b)/b
        cap = q1-q2
        return ket_qua(cap, "kvar",
                       buoc("Công suất phản kháng trước bù", f"Q₁ = {power} × √(1 − {a}²)/{a}", q1, "kvar"),
                       buoc("Công suất phản kháng sau bù", f"Q₂ = {power} × √(1 − {b}²)/{b}", q2, "kvar"),
                       buoc("Dung lượng tụ bù (GOC-07)", f"Qc = {q1:.5g} − {q2:.5g}", cap, "kvar"))
    v, i = p["v"], p["i"]
    s = v*i
    step = buoc("Công suất biểu kiến (GOC-07)", f"S = {v} × {i}", s, "V·A")
    if q == "S":
        return ket_qua(s, "V·A", step)
    if q == "pf":
        power = p["P"]
        pf = power/s
        return ket_qua(pf, "", step, buoc("Hệ số công suất", f"cosθ = {power:.5g}/{s}", pf))
    pf = p["pf"]
    if q == "P":
        power = s*pf
        return ket_qua(power, "W", step, buoc("Công suất tác dụng", f"P = {s} × {pf}", power, "W"))
    reactive = s*sqrt(1-pf*pf)
    return ket_qua(reactive, "var", step,
                   buoc("Công suất phản kháng", f"Q = {s} × √(1 − {pf}²)", reactive, "var"))


def de(p):
    q = p["q"]
    if q == "C":
        w, a, b = p["p"], p["pf"], p["pf2"]
        return dict(ja=f"有効電力 {w} kW，遅れ力率 {a} の負荷にコンデンサを並列に接続し，遅れ力率を {b} に改善する。必要なコンデンサ容量",
                    vi=f"Tải {w} kW có cosθ {a} trễ. Tính dung lượng tụ mắc song song để nâng hệ số công suất lên {b} trễ.")
    v, i = p["v"], p["i"]
    if q == "pf":
        power = p["P"]
        return dict(ja=f"単相負荷の電圧と電流の実効値は {v} V，{i} A であり，有効電力は {power:.6g} W である。この負荷の力率",
                    vi=f"Tải một pha {v} V, {i} A hiệu dụng, tiêu thụ {power:.6g} W. Tính hệ số công suất.")
    ja, vi = dict(S=("皮相電力", "công suất biểu kiến"), P=("有効電力", "công suất tác dụng"),
                  Q=("無効電力", "công suất phản kháng"))[q]
    pf = p["pf"]
    return dict(ja=f"単相負荷の電圧と電流の実効値は {v} V，{i} A であり，力率は {pf}（遅れ）である。この負荷の{ja}",
                vi=f"Tải một pha {v} V, {i} A hiệu dụng, cosθ = {pf} trễ. Tính {vi}.")
