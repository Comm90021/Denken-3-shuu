from khung import buoc, ket_qua

ID = "KIKAI-7-5.hieu_qua_bom_nhiet"
MUC = "KIKAI-7-5"
TEN = "Hệ số hiệu quả (COP) của bơm nhiệt đun nước"
SAI_SO = 0.01
GOLDEN = [
    (dict(m=370, c=4.18, t1=20, t2=90, p=1.25, t=6), 4.01, "KIKAI_JP p.307 例題30 (b)"),
]


def tao(rng):
    # Bơm nhiệt có COP trong khoảng 2–6 (dưới 1 thì vô lý với bơm nhiệt).
    while True:
        t1 = rng.choice((10, 15, 20, 25))
        p = dict(m=rng.randrange(100, 401, 10), c=4.18, t1=t1, t2=t1 + rng.choice((40, 50, 60, 70, 80)),
                 p=rng.choice((0.8, 1.0, 1.2, 1.25, 1.5)), t=rng.choice((2, 3, 4, 6)))
        if 2 <= giai(p)["dap_an"] <= 6:
            return p


def giai(p):
    heat = p["m"]*p["c"]*(p["t2"] - p["t1"])  # kJ
    work = 3600*p["p"]*p["t"]  # kJ
    cop = heat/work
    return ket_qua(cop, "",
                   buoc("Nhiệt nước nhận được", f"Q = m·c·(t₂ − t₁) = {p['m']} × {p['c']} × ({p['t2']} − {p['t1']})", heat, "kJ"),
                   buoc("Điện năng tiêu thụ đổi sang kJ (1 kWh = 3600 kJ)", f"W = 3600·P·t = 3600 × {p['p']} × {p['t']}", work, "kJ"),
                   buoc("Hệ số hiệu quả COP = Q/W (đã đổi đơn vị)", f"COP = {heat:.6g}/{work:.6g}", cop, ""))


def de(p):
    return dict(ja=f"ヒートポンプ式電気給湯器で，水 {p['m']} kg を {p['t1']} °C から {p['t2']} °C まで加熱する。"
                   f"水の比熱は {p['c']} kJ/(kg·K) とし，消費電力は {p['p']} kW，運転時間は {p['t']} h である。"
                   f"電力損と熱損失はないものとする。ヒートポンプユニットの成績係数(COP)",
                vi=f"Bơm nhiệt đun {p['m']} kg nước từ {p['t1']} °C lên {p['t2']} °C, c = {p['c']} kJ/(kg·K). "
                   f"Công suất điện {p['p']} kW, chạy {p['t']} giờ, bỏ qua tổn thất điện và nhiệt. Tính hệ số hiệu quả COP.")


LOI_SAI = [
    ("Đảo tỉ số: lấy điện năng chia nhiệt lượng", lambda p: 1/giai(p)["dap_an"]),
    ("Đổi 1 kWh nhầm thành 1000 kJ", lambda p: giai(p)["dap_an"]*3.6),
    ("Quên thời gian vận hành", lambda p: giai(p)["dap_an"]*p["t"]),
]
