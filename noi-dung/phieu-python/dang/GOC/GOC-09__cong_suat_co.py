from math import pi
from khung import buoc, ket_qua

ID = "GOC-09.cong_suat_co"
MUC = "GOC-09"
TEN = "Công suất trục, bơm và tời"
SAI_SO = 0.001
GOLDEN = [
    (dict(n=1500, t=100, q="truc"), 15.71, "GOC-09 ví dụ"),
    (dict(flow=0.1, h=30, eta=0.75, q="bom"), 39.2, "GOC-09 ví dụ"),
    (dict(m=2000, v=0.5, eta=0.8, q="toi"), 12.25, "GOC-09 Tự kiểm 4"),
]


def tao(rng):
    q = rng.choice(("truc", "bom", "toi"))
    eta = rng.randint(70, 90)/100
    if q == "truc":
        return dict(n=rng.randrange(720, 1781, 10), t=rng.randrange(40, 251, 5), q=q)
    if q == "bom":
        return dict(flow=rng.randint(4, 25)/100, h=rng.randrange(15, 71, 5), eta=eta, q=q)
    return dict(m=rng.randrange(500, 4001, 100), v=rng.randint(2, 8)/10, eta=eta, q=q)


def giai(p):
    if p["q"] == "truc":
        n, t = p["n"], p["t"]
        omega = 2*pi*n/60
        power = t*omega/1000
        return ket_qua(power, "kW", buoc("Đổi tốc độ", f"ω = 2π × {n}/60", omega, "rad/s"),
                       buoc("Công suất trục (GOC-09)", f"P = {t} × {omega:.5g}/1000", power, "kW"))
    eta = p["eta"]
    if p["q"] == "bom":
        flow, h = p["flow"], p["h"]
        useful = 9.8*flow*h
        formula = f"Ph = 9.8 × {flow} × {h}"
    else:
        m, v = p["m"], p["v"]
        useful = 9.8*m*v/1000
        formula = f"Ph = {m} × 9.8 × {v}/1000"
    power = useful/eta
    return ket_qua(power, "kW", buoc("Công suất có ích", formula, useful, "kW"),
                   buoc("Công suất động cơ cần cấp (GOC-09)", f"P = {useful:.5g}/{eta}", power, "kW"))


def de(p):
    if p["q"] == "truc":
        n, t = p["n"], p["t"]
        return dict(ja=f"電動機が回転速度 {n} min⁻¹，トルク {t} N·m で運転している。このときの軸出力",
                    vi=f"Động cơ quay {n} vòng/phút với mô-men {t} N·m. Tính công suất trục.")
    eta = p["eta"]
    if p["q"] == "bom":
        flow, h = p["flow"], p["h"]
        return dict(ja=f"流量 {flow} m³/s の水を揚程 {h} m でくみ上げるポンプがあり，ポンプの効率は {eta} である。水の密度を 1000 kg/m³，重力加速度を 9.8 m/s² としたとき，必要な電動機の軸出力",
                    vi=f"Bơm nước 1000 kg/m³, lưu lượng {flow} m³/s, cột áp {h} m, hiệu suất {eta}. Lấy g = 9.8 m/s². Tính công suất trục cần cấp.")
    m, v = p["m"], p["v"]
    return dict(ja=f"効率 {eta} の巻上機で，質量 {m} kg の荷を速さ {v} m/s で鉛直に引き上げる。重力加速度を 9.8 m/s² としたとき，必要な電動機の軸出力",
                vi=f"Tời nâng đều {m} kg với tốc độ {v} m/s, hiệu suất {eta}. Lấy g = 9.8 m/s². Tính công suất trục cần cấp.")
