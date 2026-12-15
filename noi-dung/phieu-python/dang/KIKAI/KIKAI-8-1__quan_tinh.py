import math

from khung import buoc, ket_qua

ID = "KIKAI-8-1.quan_tinh"
MUC = "KIKAI-8-1"
TEN = "Mômen quán tính, động năng và thời gian tăng tốc"
SAI_SO = 0.01
GOLDEN = [
    (dict(q="J", jm=10, jl=700, a=5), 38, "KIKAI_JP p.315 例題3"),
    (dict(q="energy", j=30, n1=1000, n2=800), 59.2, "KIKAI_JP p.316 例題5"),
    (dict(q="energy", j=100, n1=1200, n2=0), 790, "KIKAI_JP p.317 例題6 (a)"),
    (dict(q="power", j=100, n1=1200, n2=1000, t=4), 60.3, "KIKAI_JP p.317 例題6 (b)"),
]


def tao(rng):
    q = rng.choice(("J", "energy", "power"))
    if q == "J":
        return dict(q=q, jm=rng.randrange(1, 51), jl=rng.randrange(50, 1001, 50), a=rng.choice((2, 3, 4, 5, 6, 10)))
    n1 = rng.randrange(500, 2001, 100)
    n2 = rng.randrange(100, n1 - 100 + 1, 100)  # n2 > 0 để tránh trùng phương án
    j = rng.randrange(5, 201, 5)
    if q == "energy":
        return dict(q=q, j=j, n1=n1, n2=n2)
    return dict(q=q, j=j, n1=n1, n2=n2, t=rng.randrange(2, 11))


def _omega(n):
    return 2*math.pi*n/60


def _delta_e(j, n1, n2):
    return 0.5*j*(_omega(n1)**2 - _omega(n2)**2)/1000  # kJ


def giai(p):
    q = p["q"]
    if q == "J":
        jm, jl, a = p["jm"], p["jl"], p["a"]
        j = jm + jl/a**2
        return ket_qua(j, "kg·m²",
                       buoc("Quy đổi mômen quán tính của tải về trục động cơ (GOC-09)",
                            f"J = Jₘ + J_L/a² = {jm} + {jl}/{a}²", j, "kg·m²"))
    e = _delta_e(p["j"], p["n1"], p["n2"])
    step = buoc("Động năng ½Jω² với ω = 2πN/60 (đổi min⁻¹ sang rad/s)",
                f"ΔE = ½J(ω₁² − ω₂²) = ½ × {p['j']} × ((2π×{p['n1']}/60)² − (2π×{p['n2']}/60)²)", e, "kJ")
    if q == "energy":
        return ket_qua(e, "kJ", step)
    power = e/p["t"]
    return ket_qua(power, "kW", step,
                   buoc("Công suất trung bình = năng lượng chia thời gian", f"P = ΔE/t = {e:.6g}/{p['t']}", power, "kW"))


def de(p):
    q = p["q"]
    if q == "J":
        return dict(ja=f"電動機の慣性モーメントは {p['jm']} kg·m²，減速比 {p['a']} の歯車を介して慣性モーメント {p['jl']} kg·m² の負荷を駆動する。"
                       f"電動機軸に換算した全慣性モーメント",
                    vi=f"Động cơ có mômen quán tính Jₘ = {p['jm']} kg·m², qua bánh răng tỉ số {p['a']} kéo tải có J_L = {p['jl']} kg·m². "
                       f"Tính mômen quán tính tổng quy về trục động cơ [kg·m²].")
    if q == "energy":
        return dict(ja=f"慣性モーメント {p['j']} kg·m² のはずみ車が {p['n1']} min⁻¹ から {p['n2']} min⁻¹ に低下したとき，"
                       f"放出したエネルギー",
                    vi=f"Bánh đà mômen quán tính {p['j']} kg·m² giảm tốc từ {p['n1']} vòng/phút xuống {p['n2']} vòng/phút. "
                       f"Tính năng lượng bánh đà đã giải phóng [kJ].")
    return dict(ja=f"慣性モーメント {p['j']} kg·m² のはずみ車が {p['n1']} min⁻¹ から {p['n2']} min⁻¹ まで {p['t']} s の間に減速した。"
                   f"この間に放出した平均電力",
                vi=f"Bánh đà mômen quán tính {p['j']} kg·m² giảm tốc từ {p['n1']} xuống {p['n2']} vòng/phút trong {p['t']} s. "
                   f"Tính công suất trung bình bánh đà phát ra [kW].")


def _sai_he_so(p):
    if p["q"] == "J":
        return p["jm"] + p["jl"]/p["a"]  # quên bình phương tỉ số truyền
    return 2*_delta_e(p["j"], p["n1"], p["n2"]) if p["q"] == "energy" else 2*_delta_e(p["j"], p["n1"], p["n2"])/p["t"]


def _sai_omega(p):
    if p["q"] == "J":
        return p["jl"]/p["a"]**2  # bỏ mômen quán tính của động cơ
    value = 0.5*p["j"]*(p["n1"]**2 - p["n2"]**2)/1000  # dùng vòng/phút thay cho rad/s
    return value if p["q"] == "energy" else value/p["t"]


def _sai_don_vi(p):
    if p["q"] == "J":
        return 4*(p["jm"] + p["jl"]/p["a"]**2)  # nhầm GD² với J (GD² = 4J)
    value = _delta_e(p["j"], p["n1"], p["n2"])
    return value*1000 if p["q"] == "energy" else value/p["t"]*1000  # J hoặc W thay cho kJ hoặc kW


LOI_SAI = [
    ("Quên hệ số ½ hoặc bình phương tỉ số truyền", _sai_he_so),
    ("Bỏ mômen quán tính của động cơ hoặc dùng vòng/phút thay cho rad/s", _sai_omega),
    ("Nhầm GD² với J, hoặc nhầm đơn vị J/W với kJ/kW", _sai_don_vi),
]
