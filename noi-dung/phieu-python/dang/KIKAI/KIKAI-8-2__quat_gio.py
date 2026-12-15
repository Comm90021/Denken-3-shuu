from khung import buoc, ket_qua

ID = "KIKAI-8-2.quat_gio"
MUC = "KIKAI-8-2"
TEN = "Công suất động cơ quạt gió"
SAI_SO = 0.01
GOLDEN = [
    (dict(q_min=600, p=1500, eta=0.6, k=1.2), 30, "KIKAI_JP p.320 例題12"),
]


def tao(rng):
    return dict(q_min=rng.randrange(60, 1201, 60), p=rng.randrange(500, 2501, 100),
                eta=rng.choice((0.5, 0.6, 0.7, 0.8)), k=rng.choice((1.1, 1.2)))


def giai(p):
    qm3 = p["q_min"]/60  # đổi m³/min sang m³/s
    power = qm3*p["p"]/1000*p["k"]/p["eta"]
    return ket_qua(power, "kW",
                   buoc("Đổi lưu lượng sang m³/s", f"Q = {p['q_min']}/60", qm3, "m³/s"),
                   buoc("Công suất động cơ P = Q·p·K/(1000·η), p tính Pa",
                        f"P = {qm3:.6g} × {p['p']} × {p['k']}/(1000 × {p['eta']})", power, "kW"))


def de(p):
    return dict(ja=f"ビル空調用の送風機で，風量 {p['q_min']} m³/min，風圧 {p['p']} Pa の空気を送り出す。"
                   f"送風機効率は {p['eta']}，設計製作上の余裕係数は {p['k']} とする。"
                   f"送風機用電動機の所要出力",
                vi=f"Quạt gió thổi {p['q_min']} m³/phút, áp suất {p['p']} Pa. Hiệu suất quạt η = {p['eta']}, "
                   f"hệ số dự phòng K = {p['k']}. Tính công suất động cơ [kW].")


LOI_SAI = [
    ("Quên đổi Pa sang kPa (không chia 1000)", lambda p: giai(p)["dap_an"]*1000),
    ("Bỏ hệ số dự phòng K", lambda p: giai(p)["dap_an"]/p["k"]),
    ("Dùng m³/min trực tiếp làm m³/s", lambda p: giai(p)["dap_an"]*60),
]
