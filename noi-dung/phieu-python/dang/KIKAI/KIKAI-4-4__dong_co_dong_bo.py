from math import asin, cos, degrees, pi, radians, sin, sqrt
from khung import buoc, ket_qua

ID = "KIKAI-4-4.dong_co_dong_bo"
MUC = "KIKAI-4-4"
TEN = "Công suất, mô-men và góc tải động cơ đồng bộ"
SAI_SO = 0.003
GOLDEN = [
    (dict(q="torque", line=440, e_line=400, x=3.52, delta=60, f=60, poles=6), 345, "KIKAI_JP p.197 練習問題6 (3)"),
    (dict(q="torque_current", line=400, i=200, pf=1, f=60, poles=4), 735, "KIKAI_JP p.195 例題21 (a)"),
]


def tao(rng):
    q = rng.choice(("power", "torque", "angle"))
    line, f, poles = rng.choice((3300, 6600, 11000, 22000)), rng.choice((50, 60)), rng.choice((2, 4, 6, 8))
    s = rng.choice((0.3, 0.5, 1, 2, 5, 10, 20, 50, 100))
    x = round(line**2/(s*1e6)*rng.choice((0.9, 1, 1.1)), 4)
    e_line = line*rng.randint(90, 120)//100
    delta = rng.randrange(15, 41, 5)
    power = round(line*e_line*sin(radians(delta))/(1000*x), 2)
    return dict(q=q, line=line, e_line=e_line, x=x, delta=delta, f=f, poles=poles, power=power)


def giai(p):
    q, line = p["q"], p["line"]
    if q == "torque_current":
        i, pf = p["i"], p["pf"]
        power = sqrt(3)*line*i*pf/1000
        steps = [buoc("Công suất tác dụng ba pha (GOC-08)", f"P = √3 × {line} × {i} × {pf}/1000", power, "kW")]
    else:
        e_line, x = p["e_line"], p["x"]
        v, e = line/sqrt(3), e_line/sqrt(3)
        steps = [
            buoc("Điện áp pha (GOC-08)", f"V = {line}/√3", v, "V"),
            buoc("Sức điện động pha", f"E = {e_line}/√3", e, "V"),
        ]
        maximum = 3*v*e/(1000*x)
        if q == "angle":
            power = p["power"]
            delta = degrees(asin(power/maximum))
            return ket_qua(delta, "°", *steps,
                           buoc("Biên độ của đặc tính công suất", f"P_max = 3VE/(1000Xₛ) = 3 × {v:.6g} × {e:.6g}/(1000 × {x:g})", maximum, "kW"),
                           buoc("Giải theo góc tải trong khoảng 0–90°", f"δ = arcsin({power:g}/{maximum:.6g})", delta, "°"))
        delta = p["delta"]
        power = maximum*sin(radians(delta))
        steps.append(buoc("Công suất ba pha", f"P = 3VE sin δ/(1000Xₛ) = 3 × {v:.6g} × {e:.6g} × sin {delta}°/(1000 × {x:g})", power, "kW"))
    if q == "power":
        return ket_qua(power, "kW", *steps)
    f, poles = p["f"], p["poles"]
    n = 120*f//poles
    omega = 2*pi*n/60
    torque = 1000*power/omega
    return ket_qua(torque, "N·m", *steps,
                   buoc("Tốc độ đồng bộ", f"Nₛ = 120 × {f}/{poles}", n, "min⁻¹"),
                   buoc("Tốc độ góc đồng bộ (GOC-09)", f"ωₛ = 2π × {n}/60", omega, "rad/s"),
                   buoc("Mô-men", f"T = 1000P/ωₛ = 1000 × {power:.6g}/{omega:.6g}", torque, "N·m"))


def de(p):
    q, line = p["q"], p["line"]
    ja = f"Y 結線の円筒形三相同期電動機を線間電圧 {line} V で運転する。電機子抵抗と損失は無視する。"
    vi = f"Động cơ đồng bộ ba pha cực ẩn nối Y, điện áp dây {line} V. Bỏ qua điện trở phần ứng và tổn hao."
    if q in ("torque", "torque_current"):
        f, poles = p["f"], p["poles"]
        ja += f"周波数は {f} Hz，極数は {poles} である。"
        vi += f" Tần số {f} Hz, {poles} cực."
    if q == "torque_current":
        return dict(ja=ja+f"電流が {p['i']} A，力率が {p['pf']} のときのトルク",
                    vi=vi+f" Tính mô-men tại dòng {p['i']} A và cosθ = {p['pf']}.")
    e_line, x = p["e_line"], p["x"]
    ja += f"内部誘導起電力の線間値は {e_line} V，1 相当たりの同期リアクタンスは {x:g} Ω である。"
    vi += f" Sức điện động nội dây {e_line} V, Xₛ = {x:g} Ω mỗi pha."
    if q == "angle":
        return dict(ja=ja+f"安定運転時の軸出力が {p['power']:g} kW であるときの負荷角",
                    vi=vi+f" Tính góc tải ở nhánh ổn định khi công suất trục {p['power']:g} kW.")
    delta = p["delta"]
    jp, vn = ("軸出力", "công suất trục") if q == "power" else ("トルク", "mô-men")
    return dict(ja=ja+f"負荷角が {delta}° のときの{jp}", vi=vi+f" Tính {vn} khi góc tải {delta}°.")


def sai_sin(p):
    q = p["q"]
    if q == "angle":
        return 90-giai(p)["dap_an"]
    if q == "torque_current":
        return giai(p)["dap_an"]*2*pi/60
    angle = radians(p["delta"])
    return giai(p)["dap_an"]*cos(angle)/sin(angle)


def sai_pha(p):
    if p["q"] == "angle":
        return giai(dict(p, x=p["x"]/3))["dap_an"]
    return giai(p)["dap_an"]*3


LOI_SAI = [
    ("Nhầm sin δ với cos δ hoặc rpm với rad/s", sai_sin),
    ("Thay điện áp pha bằng điện áp dây trong công thức ba pha", sai_pha),
]
