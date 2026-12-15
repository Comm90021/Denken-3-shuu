from khung import buoc, ket_qua

ID = "KIKAI-7-3.nung_nong"
MUC = "KIKAI-7-3"
TEN = "Nung nóng, nung chảy và đun nước bằng điện"
SAI_SO = 0.01
GOLDEN = [
    (dict(q="power", m=500, c=0.67, t1=15, t2=1535, L=314, eta=0.8, t=20/60), 694, "KIKAI_JP p.289 例題12"),
    (dict(q="heat", m=1000, c=0.67, t1=20, t2=1535, L=314, eta=0.75, t=40/60), 1330, "KIKAI_JP p.289 例題13 (a)"),
    (dict(q="power", m=1000, c=0.67, t1=20, t2=1535, L=314, eta=0.75, t=40/60), 738, "KIKAI_JP p.289 例題13 (b)"),
    (dict(q="time", m=370, c=4.18, t1=20, t2=90, L=0, eta=0.9, p=4.44), 7.53, "KIKAI_JP p.307 例題30 (a)"),
]


def tao(rng):
    q = rng.choice(("power", "time", "heat"))
    if q != "time" and rng.random() < 0.5:
        # Kim loại nung chảy: lấy nhiệt dung và nhiệt nóng chảy của thép như 例題12–13.
        m, c, t1, t2, L = rng.randrange(100, 2001, 100), 0.67, rng.choice((15, 20, 25)), 1535, 314
    else:
        # Nước đun: 例題30, không có nhiệt nóng chảy.
        m, c, t1, t2, L = rng.randrange(100, 501, 10), 4.18, rng.choice((10, 15, 20)), rng.choice((80, 85, 90)), 0
    eta = rng.choice((0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9))
    p = {"q": q, "m": m, "c": c, "t1": t1, "t2": t2, "L": L, "eta": eta}
    if q == "time":
        p["p"] = rng.choice((2, 3, 4, 4.44, 6))
    else:
        p["t"] = rng.choice((0.5, 1, 2, 4, 8))
    return p


def _nang_luong(p):
    return p["m"]*(p["c"]*(p["t2"] - p["t1"]) + p["L"])  # kJ


def giai(p):
    q = p["q"]
    heat_kj = _nang_luong(p)
    step_q = buoc("Nhiệt cần đưa vào: cảm nhiệt và nhiệt nóng chảy (nếu có)",
                  f"Q = m·(c·(t₂ − t₁) + L) = {p['m']} × ({p['c']} × ({p['t2']} − {p['t1']}) + {p['L']})", heat_kj/1000, "MJ")
    if q == "heat":
        return ket_qua(heat_kj/1000, "MJ", step_q)
    if q == "power":
        power = heat_kj/(3600*p["eta"]*p["t"])
        return ket_qua(power, "kW", step_q,
                       buoc("Công suất điện: đổi thời gian sang giây, chia hiệu suất",
                            f"P = Q/(3600·η·t) = {heat_kj/1000:.6g} × 1000/(3600 × {p['eta']} × {p['t']:.6g})", power, "kW"))
    hours = heat_kj/(3600*p["eta"]*p["p"])
    return ket_qua(hours, "h", step_q,
                   buoc("Thời gian đun: đổi kW sang kJ/s, đổi s sang h",
                        f"t = Q/(3600·η·P) = {heat_kj/1000:.6g} × 1000/(3600 × {p['eta']} × {p['p']})", hours, "h"))


def de(p):
    q = p["q"]
    m, t1, t2, L, eta = p["m"], p["t1"], p["t2"], p["L"], p["eta"]
    if L:
        ja = f"質量 {m} kg の鋳鋼を，初温 {t1} °C から {t2} °C（融点）まで加熱し，完全に融解させる。" \
             f"鋳鋼の比熱は {p['c']} kJ/(kg·K)，融解潜熱は {L} kJ/kg とする。"
        vi = f"Nung {m} kg thép từ {t1} °C đến {t2} °C (điểm nóng chảy) rồi nóng chảy hoàn toàn. " \
             f"Thép có c = {p['c']} kJ/(kg·K), nhiệt nóng chảy L = {L} kJ/kg."
    else:
        ja = f"水 {m} kg を {t1} °C から {t2} °C まで加熱する。水の比熱は {p['c']} kJ/(kg·K) とする。"
        vi = f"Đun {m} kg nước từ {t1} °C đến {t2} °C. Nhiệt dung riêng của nước c = {p['c']} kJ/(kg·K)."
    if q == "heat":
        return dict(ja=ja+f"必要な理論熱量（炉効率は考えない）",
                    vi=vi+" Tính nhiệt lượng lý thuyết cần cung cấp [MJ], bỏ qua tổn thất.")
    if q == "power":
        return dict(ja=ja+f"効率 {eta} の電気炉で {p['t']*60:g} 分間に加熱するための所要電力",
                    vi=vi+f" Lò điện hiệu suất η = {eta}, thời gian gia nhiệt {p['t']*60:g} phút. Tính công suất điện cần [kW].")
    return dict(ja=ja+f"総合効率 {eta} の電熱器の容量 {p['p']} kW で加熱するのに必要な時間",
                vi=vi+f" Thiết bị có công suất {p['p']} kW, hiệu suất tổng η = {eta}. Tính thời gian cần [h].")


def _sai_hieu_suat(p):
    return giai(dict(p, eta=1))["dap_an"] if p["q"] != "heat" else _nang_luong(p)


def _sai_don_vi_thoi_gian(p):
    if p["q"] == "power":
        return giai(p)["dap_an"]/60  # đổi phút thành giờ nhầm
    if p["q"] == "time":
        return giai(p)["dap_an"]*60
    return _nang_luong(dict(p, L=2260 if p["L"] == 0 else 0))/1000  # nhầm nhiệt hóa hơi hoặc bỏ nhiệt nóng chảy


def _sai_khoi_luong(p):
    return giai(dict(p, m=p["m"]/1000))["dap_an"]  # nhầm tấn với kg


LOI_SAI = [
    ("Quên hiệu suất η, hoặc quên đổi MJ sang kJ", _sai_hieu_suat),
    ("Đổi nhầm đơn vị thời gian, hoặc bỏ/cộng nhầm nhiệt nóng chảy", _sai_don_vi_thoi_gian),
    ("Nhầm đơn vị khối lượng (tấn thay cho kg)", _sai_khoi_luong),
]
