from khung import buoc, ket_qua

ID = "KIKAI-8-2.bom"
MUC = "KIKAI-8-2"
TEN = "Công suất động cơ truyền động bơm nước"
SAI_SO = 0.01
GOLDEN = [
    (dict(qm3=5/60, h=10, loss=0, pk=0, fx=0.05, k=1.1, eta=0.8), 11.8, "KIKAI_JP p.319 例題8"),
    (dict(qm3=100/3600, h=50, loss=0.5, pk=0, fx=0, k=1, eta=0.74*0.92), 20.2, "KIKAI_JP p.319 例題9"),
    (dict(qm3=0.1, h=9, loss=1, pk=100, fx=0, k=1, eta=0.7), 28.3, "KIKAI_JP p.320 例題10"),
    (dict(qm3=1e6*0.06/3600/20, h=12, loss=0, pk=0, fx=0, k=1.2, eta=0.82), 143, "KIKAI_JP p.320 例題11"),
]


def tao(rng):
    return dict(qm3=rng.choice((0.02, 0.05, 0.1, 0.2, 0.5, 1.0)), h=rng.randrange(5, 101, 5),
                loss=rng.choice((0.5, 1, 2)), pk=rng.choice((50, 100, 150)), fx=rng.choice((0, 0.05)),
                k=rng.choice((1.05, 1.1, 1.2)), eta=rng.choice((0.6, 0.7, 0.75, 0.8, 0.85, 0.9)))


def _cot_nuoc(p):
    """Cột áp tổng (m): thực tế đã nhân hệ số dư, cộng tổn thất đường ống và đổi áp suất sang mét nước."""
    return p["h"]*(1 + p["fx"]) + p["loss"] + p["pk"]/9.8


def giai(p):
    q_min = p["qm3"]*60
    head = _cot_nuoc(p)
    power = 9.8*p["qm3"]*head*p["k"]/p["eta"]
    return ket_qua(power, "kW",
                   buoc("Cột áp tổng H (đổi áp suất kPa sang mét nước, cộng tổn thất)",
                        f"H = {p['h']}×(1 + {p['fx']}) + {p['loss']} + {p['pk']}/9.8", head, "m"),
                   buoc("Công suất điện P = 9.8·Q·H·K/η, Q tính m³/s",
                        f"P = 9.8 × {p['qm3']:.6g} × {head:.6g} × {p['k']}/{p['eta']:.4g}", power, "kW"))


def de(p):
    q_min = p["qm3"]*60
    tai = []
    if p["fx"]:
        tai.append("全揚程は実揚程の 1.05 倍とする")
    if p["loss"]:
        tai.append(f"損失水頭は {p['loss']} m")
    if p["pk"]:
        tai.append(f"タンク内の圧力は {p['pk']} kPa")
    ja_tai = "，".join(tai) + "。" if tai else "。"
    vi_tai = []
    if p["fx"]:
        vi_tai.append("cột áp tổng bằng 1,05 lần cột áp thực tế")
    if p["loss"]:
        vi_tai.append(f"tổn thất đường ống {p['loss']} m")
    if p["pk"]:
        vi_tai.append(f"áp suất bình chứa {p['pk']} kPa")
    vi_s = ", ".join(vi_tai) + ". " if vi_tai else ""
    return dict(ja=f"毎分 {q_min:.4g} m³ の水を揚水するポンプを電動機で駆動する。実揚程 {p['h']} m，"
                   f"{ja_tai}ポンプ効率（総合効率）は {p['eta']:.3g}，余裕係数 K は {p['k']}，重力加速度 9.8 m/s² とする。"
                   f"必要な電動機出力",
                vi=f"Bơm nước {q_min:.4g} m³/phút, cột áp thực tế {p['h']} m, {vi_s}"
                   f"Hiệu suất η = {p['eta']:.3g}, hệ số dự phòng K = {p['k']}, g = 9,8 m/s². "
                   f"Tính công suất động cơ [kW].")


def _sai_don_vi_phut(p):
    return giai(p)["dap_an"]*60  # đưa m³/min thẳng vào công thức m³/s


def _sai_bo_ton_that(p):
    head = p["h"]*(1 + p["fx"])
    return 9.8*p["qm3"]*head*p["k"]/p["eta"]


def _sai_eta_tu(p):
    return 9.8*p["qm3"]*_cot_nuoc(p)*p["k"]*p["eta"]  # đặt η ở tử số


LOI_SAI = [
    ("Đổi nhầm m³/min thành m³/s (không chia 60)", _sai_don_vi_phut),
    ("Bỏ tổn thất đường ống hoặc áp suất bình chứa khi tính cột áp", _sai_bo_ton_that),
    ("Đặt hiệu suất η ở tử số thay vì mẫu số", _sai_eta_tu),
]
