from math import pi, sqrt
from khung import buoc, ket_qua

ID = "KIKAI-3-4.dong_co_mot_chieu"
MUC = "KIKAI-3-4"
TEN = "Tốc độ, mô-men và hiệu suất động cơ một chiều"
SAI_SO = 0.013
GOLDEN = [
    (dict(q="speed", v=220, i=120, r=0.098, n=1480, v2=220, i2=0, flux=1), 1564, "KIKAI_JP p.149 例題14"),
    (dict(q="torque", v=110, i=20, r=0.1, n=1200), 17, "KIKAI_JP p.150 例題16 (a)"),
    (dict(q="speed", v=110, i=20, r=0.1, n=1200, v2=110, i2=50, flux=1.05), 1110, "KIKAI_JP p.150 例題16 (b)"),
    (dict(q="series_torque", i=40, i2=20, t=500), 125, "KIKAI_JP p.161 練習問題9 (2)"),
    (dict(q="eta", v=12, i=1, start=4, loss=0), 75, "KIKAI_JP p.160 練習問題6 (4)"),
]


def tao(rng):
    q = rng.choice(("speed", "torque", "series_current", "series_speed", "eta"))
    v, i = rng.randrange(150, 501, 10), rng.randrange(20, 301, 10)
    n = rng.randrange(900, 1701, 100)
    drop = v*rng.randint(4, 8)/100
    r = round(drop/i, 6)
    if q == "eta":
        return dict(q=q, v=v, i=i, r=r, loss=round(v*i*rng.randint(3, 8)/100))
    if q.startswith("series"):
        ratio = rng.choice((0.36, 0.49, 0.64))
        e = v-i*r
        return dict(q=q, v=v, i=i, r=r, n=n, ratio=ratio, t=round(e*i/(2*pi*n/60), 2))
    if q == "torque":
        return dict(q=q, v=v, i=i, r=r, n=n)
    change = rng.choice(("load", "flux", "voltage"))
    if change == "load":
        return dict(q=q, v=v, i=i, r=r, n=n, v2=v, i2=i*rng.choice((0, 0.25, 1.75)), flux=1)
    if change == "flux":
        flux = rng.choice((0.8, 0.85, 0.9))
        return dict(q=q, v=v, i=i, r=r, n=n, v2=v, i2=i+10, flux=flux)
    return dict(q=q, v=v, i=i, r=r, n=n, v2=v-40, i2=i, flux=1)


def giai(p):
    q, i = p["q"], p["i"]
    if q == "series_torque":
        t = p["t"]*(p["i2"]/i)**2
        return ket_qua(t, "N·m",
                       buoc("Mạch từ chưa bão hòa, Φ ∝ I nên T ∝ I²",
                            f"T₂ = T₁(I₂/I₁)² = {p['t']} × ({p['i2']}/{i})²", t, "N·m"))
    v = p["v"]
    if q == "eta":
        r = p["r"] if "r" in p else v/p["start"]
        e, loss = v-i*r, p["loss"]
        out = e*i-loss
        return ket_qua(100*out/(v*i), "%",
                       buoc("Điện trở phần ứng", f"Rₐ = {v}/{p['start']}" if "start" in p else "Rₐ theo đề", r, "Ω"),
                       buoc("Công suất cơ phát triển trừ tổn hao cơ",
                            f"P = (V − IₐRₐ)Iₐ − P_cơ = ({v} − {i} × {r:g}) × {i} − {loss}", out, "W"),
                       buoc("Chia công suất trục cho công suất điện vào (GOC-09)",
                            f"η = 100 × {out:.6g}/({v} × {i})", 100*out/(v*i), "%"))
    if q.startswith("series"):
        i2 = i*sqrt(p["ratio"])
        step = buoc("Mạch từ chưa bão hòa, Φ ∝ I nên T ∝ I²",
                    f"I₂ = I₁√(T₂/T₁) = {i} × √{p['ratio']}", i2, "A")
        if q == "series_current":
            return ket_qua(i2, "A", step)
        r, n = p["r"], p["n"]
        n2 = round(n*(v-i2*r)/(v-i*r)*i/i2)
        return ket_qua(n2, "min⁻¹", step,
                       buoc("Tốc độ tỉ lệ với E/Φ, làm tròn đến vòng/phút",
                            f"N₂ ≈ {n} × ({v} − {i2:g} × {r:g})/({v} − {i} × {r:g}) × {i}/{i2:g}", n2, "min⁻¹"))
    r, n = p["r"], p["n"]
    e = v-i*r
    step = buoc("Đổi điện áp cực thành sức phản điện động", f"E₁ = V₁ − Iₐ₁Rₐ = {v} − {i} × {r:g}", e, "V")
    if q == "torque":
        omega = 2*pi*n/60
        return ket_qua(e*i/omega, "N·m", step,
                       buoc("Đổi tốc độ sang rad/s (GOC-09)", f"ω = 2π × {n}/60", omega, "rad/s"),
                       buoc("Mô-men điện từ", f"T = E₁Iₐ₁/ω = {e:.6g} × {i}/{omega:.6g}", e*i/omega, "N·m"))
    v2, i2, flux = p["v2"], p["i2"], p["flux"]
    e2 = v2-i2*r
    n2 = round(n*e2/(e*flux))
    return ket_qua(n2, "min⁻¹", step,
                   buoc("Sức phản điện động ở chế độ mới", f"E₂ = {v2} − {i2:g} × {r:g}", e2, "V"),
                   buoc("Tốc độ tỉ lệ với E/Φ, làm tròn đến vòng/phút",
                        f"N₂ ≈ N₁(E₂/E₁)(Φ₁/Φ₂) = {n} × {e2:.6g}/({e:.6g} × {flux:g})", n2, "min⁻¹"))


def de(p):
    q, i = p["q"], p["i"]
    if q == "eta":
        v, loss = p["v"], p["loss"]
        extra_ja = f"始動電流は {p['start']} A" if "start" in p else f"電機子抵抗は {p['r']:g} Ω"
        extra_vi = f"dòng khởi động {p['start']} A" if "start" in p else f"Rₐ = {p['r']:g} Ω"
        return dict(ja=f"永久磁石界磁の直流電動機が定格電圧 {v} V，定格電流 {i} A で運転している。"
                       f"{extra_ja}である。電機子銅損と機械損 {loss} W だけを考えたときの効率",
                    vi=f"Động cơ một chiều nam châm vĩnh cửu định mức {v} V, {i} A, {extra_vi}. "
                       f"Chỉ xét tổn hao đồng phần ứng và tổn hao cơ {loss} W. Tính hiệu suất.")
    if q.startswith("series"):
        ja = f"直流直巻電動機が電流 {i} A，トルク {p['t']:g} N·m で運転している。磁気飽和と機械損を無視する。"
        vi = f"Động cơ nối tiếp chạy ở {i} A, mô-men {p['t']:g} N·m. Bỏ qua bão hòa từ và tổn hao cơ."
        if q == "series_torque":
            return dict(ja=ja+f"電流が {p['i2']} A になったときのトルク",
                        vi=vi+f" Tính mô-men khi dòng giảm còn {p['i2']} A.")
        ratio = 100*p["ratio"]
        if q == "series_current":
            return dict(ja=ja+f"トルクが初めの {ratio:g} % になったときの電流",
                        vi=vi+f" Tính dòng khi mô-men còn {ratio:g}% giá trị ban đầu.")
        v, r, n = p["v"], p["r"], p["n"]
        return dict(ja=ja+f"初めの回転速度は {n} min⁻¹，端子電圧は {v} V，電機子と界磁の合計抵抗は {r:g} Ω である。"
                       f"端子電圧を一定とし，トルクが初めの {ratio:g} % になったときの回転速度",
                    vi=vi+f" Tốc độ ban đầu {n} vòng/phút, điện áp {v} V, tổng trở thuần hai cuộn {r:g} Ω. "
                       f"Giữ điện áp và tính tốc độ khi mô-men còn {ratio:g}% giá trị ban đầu, làm tròn đến vòng/phút.")
    v, r, n = p["v"], p["r"], p["n"]
    ja = f"他励直流電動機が電機子電圧 {v} V，電機子電流 {i} A，回転速度 {n} min⁻¹ で運転している。電機子回路の抵抗は {r:g} Ω である。"
    vi = f"Động cơ một chiều kích từ độc lập chạy ở điện áp phần ứng {v} V, dòng {i} A và tốc độ {n} vòng/phút. Rₐ = {r:g} Ω."
    if q == "torque":
        return dict(ja=ja+"このときの発生トルク", vi=vi+" Tính mô-men điện từ.")
    v2, i2, flux = p["v2"], p["i2"], 100*p["flux"]
    return dict(ja=ja+f"電機子電圧を {v2} V，電機子電流を {i2:g} A，界磁磁束を初めの {flux:g} % としたときの回転速度",
                vi=vi+f" Ở chế độ mới, điện áp phần ứng {v2} V, dòng {i2:g} A và từ thông bằng {flux:g}% ban đầu. "
                   "Tính tốc độ, làm tròn đến vòng/phút.")


def sai_ti_le(p):
    q = p["q"]
    if q == "eta":
        return 100*(1-p["loss"]/(p["v"]*p["i"]))
    if q == "torque":
        return giai(p)["dap_an"]*2*pi/60
    if q == "series_torque":
        return p["t"]*p["i2"]/p["i"]
    if q == "series_current":
        return p["i"]*p["ratio"]
    if q == "series_speed":
        return giai(dict(p, ratio=p["ratio"]**2))["dap_an"]
    if p["flux"] != 1:
        return giai(dict(p, flux=1/p["flux"]))["dap_an"]
    if p["v2"] != p["v"]:
        return giai(dict(p, v2=2*p["v"]-p["v2"]))["dap_an"]
    return giai(dict(p, i2=2*p["i"]-p["i2"]))["dap_an"]


def sai_sut_ap(p):
    q = p["q"]
    if q == "eta" and "r" not in p:
        return 100*(1-p["start"]/p["i"])
    if q == "series_current":
        return p["i"]/sqrt(p["ratio"])
    if q == "series_speed":
        return p["n"]*sqrt(p["ratio"])
    if q == "series_torque":
        return p["t"]*(p["i"]/p["i2"])**2
    if q == "speed" and p["v2"] != p["v"]:
        return p["n"]  # Giữ nguyên E dù điện áp phần ứng đã đổi.
    if q == "speed" and p["flux"] != 1:
        return giai(dict(p, flux=1))["dap_an"]
    return giai(dict(p, r=-p["r"]))["dap_an"]


LOI_SAI = [
    ("Nhầm quan hệ tỉ lệ, hệ số tốc độ góc hoặc bỏ tổn hao đồng", sai_ti_le),
    ("Bỏ yếu tố điều khiển, đảo tỉ số hoặc cộng sụt áp phần ứng", sai_sut_ap),
]
