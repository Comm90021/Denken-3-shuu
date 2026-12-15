import math

from khung import buoc, ket_qua

ID = "KIKAI-7-2.dien_tro_day"
MUC = "KIKAI-7-2"
TEN = "Điện trở và công suất của dây đốt, bình đun điện trở"
SAI_SO = 0.01
GOLDEN = [
    (dict(q="R", rho=1.1, l=3, d=0.5), 16.8, "KIKAI_JP p.284 例題7 (a)"),
    (dict(q="heat_min", v=100, rho=1.1, l=3, d=0.5), 35.7, "KIKAI_JP p.284 例題7 (b)"),
    (dict(q="R_heat", v=200, m=330, c=4.186, t1=10, t2=90, eta=0.8, t=8), 8.3, "KIKAI_JP p.289 例題14"),
]


def tao(rng):
    q = rng.choice(("R", "heat_min", "length", "R_heat"))
    rho = rng.choice((0.5, 0.8, 1.1, 1.5))  # μΩ·m, nhiều loại hợp kim đốt
    d = rng.choice((0.3, 0.4, 0.5, 0.6, 0.8, 1.0))  # mm
    if q == "R":
        return dict(q=q, rho=rho, l=rng.randrange(1, 11), d=d)
    if q == "heat_min":
        return dict(q=q, v=rng.choice((100, 110, 200, 220)), rho=rho, l=rng.randrange(1, 11), d=d)
    if q == "length":
        return dict(q=q, v=rng.choice((100, 200)), rho=rho, d=d, p=rng.randrange(200, 2001, 100))
    return dict(q=q, v=rng.choice((100, 200)), m=rng.randrange(100, 501, 10), c=4.186,
                t1=rng.choice((10, 15, 20)), t2=rng.choice((80, 85, 90)), eta=rng.choice((0.7, 0.8, 0.85, 0.9)),
                t=rng.choice((4, 6, 8, 10)))


def _tiet_dien(rho_uohm_m, l, d_mm):
    """Điện trở suất μΩ·m, chiều dài m, đường kính mm → điện trở Ω."""
    area = math.pi*(d_mm*1e-3/2)**2
    return rho_uohm_m*1e-6*l/area


def giai(p):
    q = p["q"]
    if q == "R":
        r = _tiet_dien(p["rho"], p["l"], p["d"])
        return ket_qua(r, "Ω",
                       buoc("Điện trở dây theo chiều dài và tiết diện (GOC-02)",
                            f"R = ρl/S = {p['rho']}×10⁻⁶ × {p['l']}/(π·({p['d']}×10⁻³/2)²)", r, "Ω"))
    if q == "heat_min":
        r = _tiet_dien(p["rho"], p["l"], p["d"])
        power = p["v"]**2/r
        step1 = buoc("Điện trở dây", f"R = {p['rho']}×10⁻⁶ × {p['l']}/(π·({p['d']}×10⁻³/2)²)", r, "Ω")
        step2 = buoc("Công suất tiêu thụ P = V²/R", f"P = {p['v']}²/{r:.6g}", power, "W")
        return ket_qua(power*60/1000, "kJ/min", step1, step2,
                       buoc("Nhiệt sinh ra trong 1 phút (đổi W sang kJ/min)", f"Q = P × 60/1000", power*60/1000, "kJ/min"))
    if q == "length":
        area = math.pi*(p["d"]*1e-3/2)**2
        length = p["v"]**2*area/(p["p"]*p["rho"]*1e-6)
        return ket_qua(length, "m",
                       buoc("Tiết diện dây", f"S = π·({p['d']}×10⁻³/2)²", area, "m²"),
                       buoc("Chiều dài từ R = V²/P và R = ρl/S", f"l = V²·S/(P·ρ) = {p['v']}² × {area:.6g}/({p['p']} × {p['rho']}×10⁻⁶)",
                            length, "m"))
    power = _cong_suat_lo(p)
    r = p["v"]**2/(power*1000)
    return ket_qua(r, "Ω",
                   buoc("Công suất cần để đun nước trong thời gian đã cho",
                        f"P = Q/(3600·η·t) = {p['m']} × {p['c']} × ({p['t2']} − {p['t1']})/(3600 × {p['eta']} × {p['t']})", power, "kW"),
                   buoc("Điện trở của dây đốt: R = V²/P", f"R = {p['v']}²/({power:.6g} × 1000)", r, "Ω"))


def _cong_suat_lo(p):
    return p["m"]*p["c"]*(p["t2"] - p["t1"])/(3600*p["eta"]*p["t"])


def de(p):
    q = p["q"]
    if q == "R":
        return dict(ja=f"直径 {p['d']} mm，長さ {p['l']} m，抵抗率 {p['rho']} μΩ·m の電熱線がある。この電熱線の抵抗",
                    vi=f"Dây đốt đường kính {p['d']} mm, dài {p['l']} m, điện trở suất {p['rho']} μΩ·m. Tính điện trở [Ω].")
    if q == "heat_min":
        return dict(ja=f"直径 {p['d']} mm，長さ {p['l']} m，抵抗率 {p['rho']} μΩ·m の電熱線に {p['v']} V を加える。"
                       f"1 分間当たりの発熱量",
                    vi=f"Dây đốt đường kính {p['d']} mm, dài {p['l']} m, điện trở suất {p['rho']} μΩ·m, nối với {p['v']} V. "
                       f"Tính nhiệt tỏa ra trong 1 phút [kJ/min].")
    if q == "length":
        return dict(ja=f"直径 {p['d']} mm，抵抗率 {p['rho']} μΩ·m の電熱線を {p['v']} V の電源に接続して {p['p']} W を消費させたい。"
                       f"必要な電熱線の長さ",
                    vi=f"Dây đốt đường kính {p['d']} mm, điện trở suất {p['rho']} μΩ·m, nối nguồn {p['v']} V. "
                       f"Muốn tiêu thụ {p['p']} W, tính chiều dài dây cần [m].")
    return dict(ja=f"単相 {p['v']} V の電熱器で，水 {p['m']} L を {p['t']} 時間で {p['t1']} °C から {p['t2']} °C に加熱する。"
                   f"熱効率は {p['eta']} とし，水の比熱は {p['c']} kJ/(kg·K) とする。発熱体の抵抗",
                vi=f"Bình đun điện một pha {p['v']} V đun {p['m']} lít nước trong {p['t']} giờ, từ {p['t1']} °C lên {p['t2']} °C. "
                   f"Hiệu suất nhiệt η = {p['eta']}, c = {p['c']} kJ/(kg·K). Tính điện trở phần tử đốt [Ω].")


def _sai_co_so(p):
    if p["q"] == "R":
        return _tiet_dien(p["rho"], p["l"], p["d"]/2)  # dùng bán kính làm đường kính
    if p["q"] == "heat_min":
        return giai(dict(p, v=p["v"]))["dap_an"]/60  # quên đổi giây sang phút
    if p["q"] == "length":
        return p["v"]*(math.pi*(p["d"]*1e-3/2)**2)/(p["p"]*p["rho"]*1e-6)  # dùng V thay V²
    return p["v"]/(_cong_suat_lo(p)*1000)  # quên bình phương điện áp


def _sai_thu_hai(p):
    if p["q"] == "R":
        return p["rho"]*(math.pi*(p["d"]*1e-3/2)**2)/p["l"]*1e-6  # đảo ρl/S thành ρS/l
    if p["q"] == "heat_min":
        return p["v"]/_tiet_dien(p["rho"], p["l"], p["d"])*60/1000  # dùng V thay V²
    if p["q"] == "length":
        return p["v"]**2*math.pi*(p["d"]*1e-3)**2/(p["p"]*p["rho"]*1e-6)  # quên chia 4 khi tính S
    return giai(dict(p, eta=1))["dap_an"]  # quên hiệu suất


def _sai_don_vi(p):
    if p["q"] == "R":
        return _tiet_dien(p["rho"], p["l"], p["d"])*1e6  # quên đổi μΩ·m
    if p["q"] == "heat_min":
        return giai(p)["dap_an"]*4  # S theo bán kính thay đường kính
    if p["q"] == "length":
        return p["v"]**2*(math.pi*(p["d"]*1e-3/2)**2)/(p["p"]*p["rho"])  # quên đổi μΩ·m
    return giai(dict(p, t=p["t"]*3600))["dap_an"]  # đổi giờ sang giây nhầm trong mẫu số


LOI_SAI = [
    ("Dùng sai đại lượng hình học, dùng V thay V², hoặc quên thừa số", _sai_co_so),
    ("Đảo công thức, quên hiệu suất hoặc nhầm đổi kJ/phút", _sai_thu_hai),
    ("Quên đổi đơn vị μΩ·m hoặc đổi giờ/giây", _sai_don_vi),
]
