from khung import buoc, ket_qua

ID = "KIKAI-8-3.nang_ha"
MUC = "KIKAI-8-3"
TEN = "Công suất động cơ của tời, thang máy và xe điện"
SAI_SO = 0.015  # đáp án sách làm tròn đến 0.1 kW hoặc 1 kW
GOLDEN = [
    (dict(kind="hoist", m=1500, v=18, eta=0.95), 4.7, "KIKAI_JP p.323 例題13"),
    (dict(kind="hoist", m=50000, v=3, eta=0.7), 35, "KIKAI_JP p.323 例題14 (a)"),
    (dict(kind="train", mass=90, res=300, v_kmh=1.08, eta=0.8), 10, "KIKAI_JP p.323 例題14 (b)"),
    (dict(kind="elevator", mc=200, mn=1000, pct=40, v=90, eta=0.75), 11.8, "KIKAI_JP p.324 例題15"),
    (dict(kind="train", mass=50, res=200, v_kmh=60, eta=0.95), 175, "KIKAI_JP p.325 例題17"),
]


def tao(rng):
    kind = rng.choice(("hoist", "elevator", "train"))
    eta = rng.choice((0.6, 0.7, 0.75, 0.8, 0.85, 0.9))
    if kind == "hoist":
        return dict(kind=kind, m=rng.randrange(100, 3001, 50), v=rng.randrange(3, 61, 3), eta=rng.choice((0.7, 0.8, 0.9, 0.95)))
    if kind == "elevator":
        return dict(kind=kind, mc=rng.randrange(200, 1501, 50), mn=rng.randrange(500, 2001, 100),
                    pct=rng.choice((40, 45, 50)), v=rng.randrange(45, 301, 15), eta=eta)
    return dict(kind=kind, mass=rng.randrange(10, 201, 10), res=rng.choice((100, 150, 200, 250, 300)),
                v_kmh=rng.randrange(20, 101, 10), eta=rng.choice((0.85, 0.9, 0.95)))


def giai(p):
    kind = p["kind"]
    if kind == "hoist":
        power = p["m"]*9.8*p["v"]/(60*p["eta"]*1000)
        return ket_qua(power, "kW",
                       buoc("Lực nâng W = m·g (đơn vị N) rồi nhân vận tốc, chia hiệu suất (GOC-09)",
                            f"P = 9.8 × {p['m']} × {p['v']}/(60 × {p['eta']} × 1000)", power, "kW"))
    if kind == "elevator":
        wd = p["mc"] + p["mn"]*p["pct"]/100  # khối lượng đối trọng
        moving = p["mc"] + p["mn"] - wd  # khối lượng thực chuyển động theo lồng
        power = 9.8*moving*p["v"]/(60*p["eta"]*1000)
        return ket_qua(power, "kW",
                       buoc("Khối lượng đối trọng: lồng + phần trăm tải định mức",
                            f"Wđ = {p['mc']} + {p['mn']} × {p['pct']}%", wd, "kg"),
                       buoc("Khối lượng thực chuyển động = tải + lồng − đối trọng",
                            f"M = {p['mc']} + {p['mn']} − {wd:.6g}", moving, "kg"),
                       buoc("Công suất động cơ",
                            f"P = 9.8 × {moving:.6g} × {p['v']}/(60 × {p['eta']} × 1000)", power, "kW"))
    force = p["mass"]*p["res"]  # N, lực cản
    power = force*p["v_kmh"]/3.6/(p["eta"]*1000)
    return ket_qua(power, "kW",
                   buoc("Lực cản chuyển động F = khối lượng × lực cản riêng",
                        f"F = {p['mass']} × {p['res']}", force, "N"),
                   buoc("Đổi km/h sang m/s rồi tính công suất", f"P = F × {p['v_kmh']/3.6:.6g}/{p['eta']} (kW)", power, "kW"))


def de(p):
    kind = p["kind"]
    if kind == "hoist":
        return dict(ja=f"巻上機で質量 {p['m']} kg の物体を {p['v']} m/min の一定速度で巻き上げる。機械効率は {p['eta']}，"
                       f"ロープの質量と加速動力は無視する。必要な電動機出力",
                    vi=f"Tời nâng vật {p['m']} kg với vận tốc không đổi {p['v']} m/phút. Hiệu suất cơ khí η = {p['eta']}, "
                       f"bỏ qua khối lượng dây cáp và công suất gia tốc. Tính công suất động cơ [kW].")
    if kind == "elevator":
        return dict(ja=f"ロープ式エレベータのかごの質量は {p['mc']} kg，定格積載質量は {p['mn']} kg である。"
                       f"釣合いおもりの質量は，かごの質量に定格積載質量の {p['pct']}% を加えた値とする。"
                       f"定格積載で {p['v']} m/min の一定速度で上昇させる。"
                       f"機械効率は {p['eta']}，加減速とロープ質量は無視する。必要な電動機出力",
                    vi=f"Thang máy dây: lồng {p['mc']} kg, tải định mức {p['mn']} kg, đối trọng bằng khối lượng lồng cộng "
                       f"{p['pct']}% tải định mức. Lồng tải định mức đi lên đều {p['v']} m/phút. Hiệu suất η = {p['eta']}, "
                       f"bỏ qua gia tốc và khối lượng dây. Tính công suất động cơ [kW].")
    if kind == "train":
        return dict(ja=f"車両の質量（乗客を含む）は {p['mass']} t，走行抵抗は {p['res']} N/t である。"
                       f"速度 {p['v_kmh']} km/h の一定速度で走行する。"
                       f"歯車の機械効率は {p['eta']}，加速動力は無視する。必要な駆動電動機の出力",
                    vi=f"Xe có khối lượng {p['mass']} t (kể cả hành khách), lực cản chạy {p['res']} N/t, chạy đều "
                       f"{p['v_kmh']} km/h. Hiệu suất truyền động η = {p['eta']}, bỏ qua công suất gia tốc. "
                       f"Tính công suất động cơ [kW].")
    raise ValueError(kind)


def _sai_hieu_suat(p):
    return giai(dict(p, eta=1))["dap_an"]  # quên hiệu suất


def _sai_don_vi_toc_do(p):
    if p["kind"] == "train":
        return giai(dict(p, v_kmh=p["v_kmh"]*3.6))["dap_an"]  # dùng km/h như m/s
    return giai(dict(p, v=p["v"]*60))["dap_an"]  # dùng m/min như m/s


def _sai_thu_ba(p):
    kind = p["kind"]
    if kind == "hoist":
        return giai(p)["dap_an"]*1000  # đổi kW sang W
    if kind == "elevator":
        wd = p["mc"] + p["mn"]*p["pct"]/100
        return 9.8*(p["mc"] + p["mn"] + wd)*p["v"]/(60*p["eta"]*1000)  # cộng đối trọng vào tải
    return giai(p)["dap_an"]*1000  # lực cản đổi nhầm N thành kN


LOI_SAI = [
    ("Quên hiệu suất cơ khí η", _sai_hieu_suat),
    ("Quên đổi đơn vị vận tốc (m/min hoặc km/h sang m/s)", _sai_don_vi_toc_do),
    ("Nhầm đơn vị kW với W, hoặc cộng đối trọng vào tải", _sai_thu_ba),
]
