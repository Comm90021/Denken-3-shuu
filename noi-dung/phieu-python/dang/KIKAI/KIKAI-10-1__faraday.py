from khung import buoc, ket_qua

ID = "KIKAI-10-1.faraday"
MUC = "KIKAI-10-1"
TEN = "Định luật Faraday: khối lượng thoát ra và điện lượng"
SAI_SO = 0.013
F = 96500  # C/mol, theo đề của 例題
KIM_LOAI = ((63.5, 2), (65.4, 2), (27.0, 3), (58.7, 2), (52.0, 3))  # (M, n)
GOLDEN = [
    # 例題4: I = 2 A, t = 5 h, Zn (65.4, n = 2), η = 0.65 -> 7.9 g.
    (dict(q="mass", i=2, t=5, M=65.4, n=2, eta=0.65), 7.9, "KIKAI_JP p.380 例題4"),
    # 例題5: Q = 2.7 kA·h, O (M = 16, n = 2), η = 1 -> 806 g (đề ghi 0.8 kg, đáp án (2)).
    (dict(q="mass", i=2700, t=1, M=16, n=2, eta=1), 806, "KIKAI_JP p.380 例題5 (806 g ≈ 0.8 kg)"),
    # 例題3: 2 g Al (M = 27, n = 3), η = 1 -> 5.96 A·h.
    (dict(q="charge", m=2, M=27, n=3, eta=1), 5.96, "KIKAI_JP p.379 例題3"),
    # 例題14: 0.15 g hợp chất hydrua (M = 1, n = 1) -> 4.0 A·h.
    (dict(q="charge", m=0.15, M=1, n=1, eta=1), 4.0, "KIKAI_JP p.393 例題14"),
]


def tao(rng):
    M, n = rng.choice(KIM_LOAI)
    eta = rng.choice((0.6, 0.65, 0.7, 0.8, 0.9))
    if rng.random() < 0.5:
        return dict(q="mass", i=rng.randrange(10, 1001, 10),
                    t=rng.choice((1, 2, 3, 4, 5, 6, 8, 10, 12, 24)), M=M, n=n, eta=eta)
    return dict(q="charge", m=rng.choice((0.5, 1, 2, 5, 10, 20, 50, 100)), M=M, n=n, eta=eta)


def giai(p):
    M, n, eta = p["M"], p["n"], p["eta"]
    if p["q"] == "mass":
        i, t = p["i"], p["t"]
        charge = i*t*3600
        m = M*charge*eta/(n*F)
        return ket_qua(m, "g",
                       buoc("Điện lượng Q = I·t, đổi giờ sang giây", f"Q = {i} × {t} × 3600", charge, "C"),
                       buoc("Định luật Faraday: m = M·Q·η/(n·F)",
                            f"m = {M:g} × {charge:.6g} × {eta:g}/({n} × 96500)", m, "g"))
    m = p["m"]
    charge = n*F*m/(M*eta)
    return ket_qua(charge/3600, "A·h",
                   buoc("Giải điện lượng từ định luật Faraday: Q = n·F·m/(M·η)",
                        f"Q = {n} × 96500 × {m:g}/({M:g} × {eta:g})", charge, "C"),
                   buoc("Đổi sang ampe-giờ", f"Ah = {charge:.6g}/3600", charge/3600, "A·h"))


def de(p):
    M, n, eta = p["M"], p["n"], p["eta"]
    if p["q"] == "mass":
        i, t = p["i"], p["t"]
        return dict(ja=f"原子量 {M:g}，原子価 {n} の金属イオンを含む水溶液を電流 {i} A で {t} 時間電気分解する。"
                       f"電流効率は {eta:g} である。析出する金属の質量",
                    vi=f"Điện phân dung dịch chứa ion kim loại (nguyên tử khối {M:g}, hóa trị {n}) với dòng {i} A "
                       f"trong {t} giờ. Hiệu suất dòng điện {eta:g}. Tính khối lượng kim loại thoát ra [g]. "
                       "Cho F = 96 500 C/mol.")
    m = p["m"]
    return dict(ja=f"原子量 {M:g}，原子価 {n} の金属イオンの電解で {m:g} g の金属を析出させる。"
                   f"電流効率は {eta:g} である。このときに必要な電気量",
                vi=f"Điện phân ion kim loại (nguyên tử khối {M:g}, hóa trị {n}) để thu {m:g} g kim loại. "
                   f"Hiệu suất dòng điện {eta:g}. Tính điện lượng cần thiết [A·h]. Cho F = 96 500 C/mol.")


def _sai_n(p):
    return giai(dict(p, n=1))["dap_an"]          # quên hóa trị


def _sai_gio(p):
    value = giai(p)["dap_an"]
    return value/3600 if p["q"] == "mass" else value*3600  # quên đổi giờ, hoặc nhầm C với A·h


def _sai_eta(p):
    return giai(dict(p, eta=1))["dap_an"]        # quên hiệu suất


LOI_SAI = [
    ("Quên hóa trị n (coi n = 1)", _sai_n),
    ("Quên đổi giờ sang giây, hoặc nhầm C với A·h", _sai_gio),
    ("Quên hiệu suất η (coi η = 1)", _sai_eta),
]
