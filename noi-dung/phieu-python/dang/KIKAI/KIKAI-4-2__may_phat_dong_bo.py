from math import atan2, degrees, hypot, radians, sin, sqrt
from khung import buoc, ket_qua

ID = "KIKAI-4-2.may_phat_dong_bo"
MUC = "KIKAI-4-2"
TEN = "Giản đồ pha và góc tải máy phát đồng bộ"
SAI_SO = 0.01
GOLDEN = [
    (dict(q="phase", s=3.3, line=6600, x=12.5, r=0.15, pf=1), 5280, "KIKAI_JP p.172 例題4"),
    (dict(q="angle", s=5, line=6600, x=7.26, r=0, pf=0.8), degrees(atan2(0.44, 1)), "KIKAI_JP p.173 例題6 (a)"),
    (dict(q="line", s=5, line=6600, x=7.26, r=0, pf=0.8), 10830, "KIKAI_JP p.173 例題6 (b)"),
]


def tao(rng):
    line, s = rng.choice((3300, 6600, 11000, 22000)), rng.choice((0.3, 0.5, 1, 2, 5, 10, 20, 50, 100))
    x = round(line**2/(s*1e6)*rng.randint(28, 72)/100, 4)
    q = rng.choice(("phase", "line", "angle", "power"))
    if q == "power":
        x = round(line**2/(s*1e6)*rng.choice((0.9, 1.0, 1.1)), 4)
        return dict(q=q, line=line, x=x, e_line=line*rng.randint(105, 130)//100,
                    delta=rng.randrange(15, 46, 5))
    return dict(q=q, s=s, line=line, x=x, r=0, pf=rng.choice((0.8, 0.85, 0.9, 0.95, 1)))


def giai(p):
    q, line, x = p["q"], p["line"], p["x"]
    v = line/sqrt(3)
    phase = buoc("Quy đổi điện áp dây sang pha (GOC-08)", f"V = {line}/√3", v, "V")
    if q == "power":
        e_line, delta = p["e_line"], p["delta"]
        e = e_line/sqrt(3)
        power = 3*v*e*sin(radians(delta))/(1000*x)
        return ket_qua(power, "kW", phase,
                       buoc("Sức điện động pha", f"E = {e_line}/√3", e, "V"),
                       buoc("Công suất tác dụng ba pha", f"P = 3VE sin δ/(1000Xₛ) = 3 × {v:.6g} × {e:.6g} × sin {delta}°/(1000 × {x:g})", power, "kW"))
    pf, s, r = p["pf"], p["s"], p["r"]
    i = s*1e6/(sqrt(3)*line)
    lag = sqrt(1-pf**2)
    real = v+i*(r*pf+x*lag)
    imag = i*(x*pf-r*lag)
    steps = [
        phase,
        buoc("Dòng điện định mức (GOC-08)", f"I = {s:g} × 10⁶/(√3 × {line})", i, "A"),
        buoc("Thành phần cùng pha với V", f"Re(E) = V + I(Rₐ cos θ + Xₛ sin θ) = {v:.6g} + {i:.6g} × ({r:g} × {pf:g} + {x:g} × {lag:.6g})", real, "V"),
        buoc("Thành phần vuông pha với V", f"Im(E) = I(Xₛ cos θ − Rₐ sin θ) = {i:.6g} × ({x:g} × {pf:g} − {r:g} × {lag:.6g})", imag, "V"),
    ]
    if q == "angle":
        delta = degrees(atan2(imag, real))
        return ket_qua(delta, "°", *steps,
                       buoc("Góc E vượt trước V (GOC-06)", f"δ = arctan({imag:.6g}/{real:.6g})", delta, "°"))
    emf = hypot(real, imag)
    steps.append(buoc("Độ lớn sức điện động pha (GOC-06)", f"E = √({real:.6g}² + {imag:.6g}²)", emf, "V"))
    if q == "line":
        return ket_qua(sqrt(3)*emf, "V", *steps,
                       buoc("Đổi sang sức điện động dây (GOC-08)", f"E_d = √3 × {emf:.6g}", sqrt(3)*emf, "V"))
    return ket_qua(emf, "V", *steps)


def de(p):
    q, line, x = p["q"], p["line"], p["x"]
    ja = f"Y 結線の円筒形三相同期発電機が線間電圧 {line} V で運転している。1 相当たりの同期リアクタンスは {x:g} Ω である。"
    vi = f"Máy phát đồng bộ ba pha cực ẩn nối Y, điện áp dây {line} V, Xₛ = {x:g} Ω mỗi pha."
    if q == "power":
        return dict(ja=ja+f"誘導起電力の線間値が {p['e_line']} V，負荷角が {p['delta']}° である。電機子抵抗と損失を無視したときの三相有効電力",
                    vi=vi+f" Sức điện động dây {p['e_line']} V, góc tải {p['delta']}°. Bỏ qua điện trở phần ứng và tổn hao. Tính công suất tác dụng ba pha.")
    r, s, pf = p["r"], p["s"], p["pf"]
    ja += f"電機子抵抗を 1 相当たり {r:g} Ω とする。定格容量 {s:g} MV·A，力率 {pf:g}{'（遅れ）' if pf < 1 else ''} で運転するときの"
    vi += f" Rₐ = {r:g} Ω mỗi pha. Máy chạy ở dung lượng định mức {s:g} MV·A với cosθ = {pf:g}{' trễ' if pf < 1 else ''}."
    jp, vn = {"phase": ("1 相当たりの内部誘導起電力", "sức điện động nội pha"),
              "line": ("内部誘導起電力の線間値", "sức điện động nội dây"),
              "angle": ("負荷角", "góc tải")}[q]
    return dict(ja=ja+jp, vi=vi+f" Tính {vn}.")


def sai_day_pha(p):
    q = p["q"]
    if q == "power":
        return 3*giai(p)["dap_an"]
    if q == "angle":
        # Lấy điện áp dây làm điện áp pha trong E = V + IZ rồi tính góc.
        i = p["s"]*1e6/(sqrt(3)*p["line"])
        lag = sqrt(1-p["pf"]**2)
        real = p["line"] + i*(p["r"]*p["pf"] + p["x"]*lag)
        imag = i*(p["x"]*p["pf"] - p["r"]*lag)
        return degrees(atan2(imag, real))
    return giai(dict(p, q="line" if q == "phase" else "phase"))["dap_an"]


def sai_gian_do(p):
    q = p["q"]
    if q == "power":
        return giai(p)["dap_an"]/3
    i = p["s"]*1e6/(sqrt(3)*p["line"])
    if q == "angle":
        return degrees(atan2(p["line"]/sqrt(3)+i*p["x"]*sqrt(1-p["pf"]**2), i*p["x"]*p["pf"]))
    return i*p["x"]*(sqrt(3) if q == "line" else 1)


LOI_SAI = [
    ("Nhầm điện áp dây với điện áp pha", sai_day_pha),
    ("Đảo hai cạnh của góc tải, bỏ điện áp cực hoặc chỉ tính công suất một pha", sai_gian_do),
]
