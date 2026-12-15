from math import acos, cos, degrees, pi, radians, sin
from khung import buoc, ket_qua

ID = "KIKAI-5-2.chinh_luu_thyristor"
MUC = "KIKAI-5-2"
TEN = "Góc kích và đại lượng tải của cầu chỉnh lưu thyristor"
SAI_SO = 0.002
GOLDEN = [
    (dict(kind="single_r", q="current", v=100, alpha=60, r=10), 6.75, "KIKAI_JP p.215 例題8"),
    (dict(kind="three_l", q="voltage", v=200, alpha=30, arm_drop=2), 230, "KIKAI_JP p.216 例題9"),
]


def tao(rng):
    kind = rng.choice(("single_r", "three_l"))
    v = rng.randrange(100, 441, 20)
    alpha = rng.choice((15, 30, 45, 60, 75))
    arm_drop = rng.choice((0, 1, 2)) if kind == "three_l" else 0
    q = rng.choice(("voltage", "angle", "power", "current")) if kind == "single_r" else rng.choice(("voltage", "angle"))
    params = dict(kind=kind, q=q, v=v, alpha=alpha, arm_drop=arm_drop, r=rng.randrange(5, 51, 5))
    if q == "angle":
        params["vd"] = round(giai(dict(params, q="voltage"))["dap_an"], 2)
    return params


def giai(p):
    q, v = p["q"], p["v"]
    single = p["kind"] == "single_r"
    drop = 2*p.get("arm_drop", 0)
    if q == "angle":
        vd = p["vd"]
        c = 2*vd/(0.9*v)-1 if single else (vd+drop)/(1.35*v)
        formula = f"2 × {vd:g}/(0.9 × {v}) − 1" if single else f"({vd:g} + {drop})/(1.35 × {v})"
        alpha = degrees(acos(c))
        return ket_qua(alpha, "°", buoc("Giải phương trình điện áp trung bình", f"cos α = {formula}", c),
                       buoc("Đổi góc kích sang độ", f"α = arccos({c:.6g})", alpha, "°"))
    alpha = p["alpha"]
    angle = radians(alpha)
    if q == "power":
        r = p["r"]
        # Hai nửa chu kỳ giống nhau, v(t) = √2 V sin θ khi α ≤ θ ≤ π.
        rms_sq = v*v*(1-angle/pi+sin(2*angle)/(2*pi))
        return ket_qua(rms_sq/r, "W",
                       buoc("Lấy trung bình bình phương điện áp trong cả chu kỳ",
                            f"V_rms² = V²[1 − α/π + sin(2α)/(2π)] = {v}² × [1 − {alpha}/180 + sin {2*alpha}°/(2π)]", rms_sq, "V²"),
                       buoc("Công suất trên điện trở (GOC-02)", f"P = V_rms²/R = {rms_sq:.6g}/{r}", rms_sq/r, "W"))
    c = cos(angle)
    if single:
        vd = 0.9*v*(1+c)/2
        formula = f"0.9 × {v} × (1 + cos {alpha}°)/2"
    else:
        vd = 1.35*v*c-drop
        formula = f"1.35 × {v} × cos {alpha}° − {drop}"
    step = buoc("Điện áp chỉnh lưu trung bình (GOC-10)", f"V_d = {formula}", vd, "V")
    if q == "current":
        r = p["r"]
        return ket_qua(vd/r, "A", step,
                       buoc("Chia điện áp trung bình cho điện trở tải", f"I_d = {vd:.6g}/{r}", vd/r, "A"))
    return ket_qua(vd, "V", step)


def de(p):
    q, v = p["q"], p["v"]
    if p["kind"] == "single_r":
        ja = f"サイリスタを用いた単相全波ブリッジ整流回路に実効値 {v} V の正弦波交流を入力する。"
        vi = f"Cầu thyristor toàn sóng một pha nhận điện áp AC hình sin {v} V hiệu dụng."
        if q in ("current", "power"):
            ja += f"負荷は {p['r']} Ω の純抵抗である。"
            vi += f" Tải thuần trở {p['r']} Ω."
        else:
            ja += "負荷は純抵抗である。"
            vi += " Tải thuần trở."
        ja += "素子の電圧降下は無視する。"
        vi += " Bỏ qua sụt áp linh kiện."
    else:
        drop = p["arm_drop"]
        ja = (f"三相全制御ブリッジ整流回路に線間実効値 {v} V の正弦波交流を入力する。"
              f"直流側電流は連続で，1 アーム当たりの順方向電圧降下は {drop} V とし，転流重なりは無視する。")
        vi = (f"Cầu thyristor điều khiển hoàn toàn ba pha, điện áp dây AC hình sin {v} V hiệu dụng. "
              f"Dòng tải liên tục, sụt áp mỗi nhánh van {drop} V, bỏ qua trùng dẫn.")
    if q == "angle":
        return dict(ja=ja+f"直流側の平均電圧を {p['vd']:g} V とするための制御角",
                    vi=vi+f" Tính góc kích để điện áp trung bình bằng {p['vd']:g} V.")
    targets = {"voltage": ("直流側平均電圧", "điện áp trung bình"),
               "current": ("直流側平均電流", "dòng điện trung bình"),
               "power": ("負荷の消費電力", "công suất tải")}
    jp, vn = targets[q]
    return dict(ja=ja+f"制御角が {p['alpha']}° のときの{jp}", vi=vi+f" Tính {vn} ở góc kích {p['alpha']}°.")


def sai_he_so(p):
    q = p["q"]
    if q == "angle":
        return radians(giai(p)["dap_an"])
    if q == "power":
        vd = giai(dict(p, q="voltage"))["dap_an"]
        return vd**2/p["r"]
    if p["kind"] == "single_r":
        return giai(p)["dap_an"]/2
    # Dùng hệ số 0.9 của cầu một pha cho cầu ba pha (1.35), giữ nguyên sụt áp van.
    drop = 2*p["arm_drop"]
    cos_alpha = (giai(p)["dap_an"]+drop)/(1.35*p["v"])
    wrong = 0.9*p["v"]*cos_alpha-drop
    return wrong if wrong > 0 else float("nan")


def sai_goc(p):
    q = p["q"]
    if q == "angle":
        return 180-giai(p)["dap_an"]
    if q == "power":
        return 2*giai(p)["dap_an"]
    return giai(dict(p, alpha=90 if p["kind"] == "single_r" else 0))["dap_an"]


LOI_SAI = [
    ("Nhầm hệ số mạch, radian với độ hoặc dùng điện áp trung bình để tính nhiệt", sai_he_so),
    ("Đo góc ở sai mốc, nhầm khoảng dẫn hoặc dùng điện áp đỉnh khi tính công suất", sai_goc),
]
