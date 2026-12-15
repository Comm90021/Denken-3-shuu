from khung import buoc, ket_qua

ID = "KIKAI-3-5.khoi_dong_dieu_ap"
MUC = "KIKAI-3-5"
TEN = "Điện trở khởi động và điều chỉnh điện áp phần ứng"
SAI_SO = 0.002
GOLDEN = [
    (dict(q="switch", v=120, rs=0.8, rs2=0.3, start=120, i=40), 80, "KIKAI_JP p.156 例題19"),
    (dict(q="voltage", v=210, i=200, r=0.05, n=600, n2=300), 102.5, "KIKAI_JP p.157 例題20"),
    (dict(q="speed", v=110, v2=80, i=50, r=0.20, n=1200), 840, "KIKAI_JP p.160 練習問題3 (2)"),
    (dict(q="start", v=100, out=2.2, eta=0.85, field=2, r=0.15, k=1.5), 2.64, "KIKAI_JP p.160 練習問題4 (a)(3)"),
]


def tao(rng):
    v, i = rng.randrange(200, 501, 20), rng.randrange(20, 301, 10)
    r = round(v*rng.randint(4, 8)/(100*i), 6)
    q = rng.choice(("start", "speed", "voltage"))
    if q == "start":
        return dict(q=q, v=v, i=i, r=r, k=rng.choice((1.5, 2, 2.5)))
    n = rng.randrange(1200, 2401, 100)
    if q == "voltage":
        return dict(q=q, v=v, i=i, r=r, n=n, n2=n*rng.choice((5, 6, 7, 8))//10)
    return dict(q=q, v=v, i=i, r=r, n=n, v2=v*rng.choice((50, 60, 70, 80))//100)


def giai(p):
    q, v = p["q"], p["v"]
    if q == "switch":
        r = v/p["start"]-p["rs"]
        e = v-p["i"]*(r+p["rs"])
        after = (v-e)/(r+p["rs2"])
        return ket_qua(after, "A",
                       buoc("Đứng yên có E = 0", f"Rₐ = {v}/{p['start']} − {p['rs']}", r, "Ω"),
                       buoc("Sức phản điện động trước chuyển nấc", f"E = {v} − {p['i']} × ({r:g} + {p['rs']})", e, "V"),
                       buoc("Tốc độ và E giữ nguyên ngay lúc chuyển nấc",
                            f"I′ = ({v} − {e:g})/({r:g} + {p['rs2']})", after, "A"))
    r = p["r"]
    if q == "start":
        steps = []
        if "out" in p:
            i = 1000*p["out"]/(v*p["eta"])-p["field"]
            steps.append(buoc("Trừ dòng kích từ khỏi dòng nguồn",
                              f"Iₐn = 1000 × {p['out']}/({v} × {p['eta']}) − {p['field']}", i, "A"))
        else:
            i = p["i"]
        k = p["k"]
        rs = v/(k*i)-r
        return ket_qua(rs, "Ω", *steps,
                       buoc("Khi đứng yên E = 0 nên Rₐ + Rₛ = V/I_kđ (GOC-02)",
                            f"Rₛ = {v}/({k} × {i:.6g}) − {r:g}", rs, "Ω"))
    i, n = p["i"], p["n"]
    e = v-i*r
    step = buoc("Sức phản điện động ban đầu", f"E₁ = {v} − {i} × {r:g}", e, "V")
    if q == "voltage":
        n2 = p["n2"]
        i2 = i*(n2/n)**2
        v2 = e*n2/n+i2*r
        return ket_qua(v2, "V", step,
                       buoc("Giữ từ thông nên Iₐ tỉ lệ với T ∝ N²", f"I₂ = {i} × ({n2}/{n})²", i2, "A"),
                       buoc("Cộng sụt áp vào sức phản điện động mới",
                            f"V₂ = E₁N₂/N₁ + I₂Rₐ = {e:.6g} × {n2}/{n} + {i2:.6g} × {r:g}", v2, "V"))
    v2 = p["v2"]
    n2 = round(n*(v2-i*r)/e)
    return ket_qua(n2, "min⁻¹", step,
                   buoc("Giữ từ thông nên N tỉ lệ với E, làm tròn đến vòng/phút",
                        f"N₂ ≈ {n} × ({v2} − {i} × {r:g})/{e:.6g}", n2, "min⁻¹"))


def de(p):
    q, v = p["q"], p["v"]
    if q == "switch":
        return dict(ja=f"直流他励電動機を {v} V で始動する。直列抵抗が {p['rs']} Ω のとき始動電流は {p['start']} A であった。"
                       f"電流が {p['i']} A になった瞬間に直列抵抗を {p['rs2']} Ω に切り換える。"
                       "界磁一定でインダクタンスと切換え時の速度変化を無視できるとき，切換え直後の電機子電流",
                    vi=f"Động cơ kích từ độc lập khởi động ở {v} V qua {p['rs']} Ω, dòng ban đầu {p['start']} A. "
                       f"Khi dòng còn {p['i']} A, chuyển sang {p['rs2']} Ω. Giữ kích từ, bỏ qua điện cảm và biến thiên tốc độ tức thời. Tính dòng ngay sau khi chuyển.")
    r = p["r"]
    if q == "start":
        if "out" in p:
            ja = f"出力 {p['out']} kW，効率 {100*p['eta']:g} %，界磁電流 {p['field']} A の定格点をもつ直流分巻電動機がある。"
            vi = f"Động cơ song song có công suất {p['out']} kW, hiệu suất {100*p['eta']:g}%, dòng kích từ {p['field']} A ở định mức."
        else:
            ja = f"定格電機子電流 {p['i']} A の他励直流電動機がある。"
            vi = f"Động cơ kích từ độc lập có dòng phần ứng định mức {p['i']} A."
        return dict(ja=ja+f"定格電圧は {v} V，電機子抵抗は {r:g} Ω である。"
                          f"定格電圧で始動するとき，電機子電流を定格値の {p['k']} 倍に抑えるために挿入する直列抵抗",
                    vi=vi+f" Ở {v} V, Rₐ = {r:g} Ω. Tính điện trở nối tiếp để giới hạn dòng khởi động ở {p['k']} lần dòng phần ứng định mức.")
    i, n = p["i"], p["n"]
    ja = f"他励直流電動機が電機子電圧 {v} V，電機子電流 {i} A，回転速度 {n} min⁻¹ で運転している。電機子抵抗は {r:g} Ω である。"
    vi = f"Động cơ kích từ độc lập chạy ở {v} V, {i} A, {n} vòng/phút và có Rₐ = {r:g} Ω."
    if q == "voltage":
        n2 = p["n2"]
        return dict(ja=ja+f"負荷トルクが回転速度の二乗に比例する場合，界磁一定で {n2} min⁻¹ とするための電機子電圧",
                    vi=vi+f" Mô-men tải tỉ lệ với bình phương tốc độ. Giữ kích từ, tính điện áp để đạt {n2} vòng/phút.")
    v2 = p["v2"]
    return dict(ja=ja+f"界磁電流と電機子電流を一定に保ち，電機子電圧を {v2} V としたときの回転速度",
                vi=vi+f" Giữ dòng kích từ và dòng phần ứng, đổi điện áp phần ứng sang {v2} V. Tính tốc độ đến vòng/phút.")


def sai_dau(p):
    q = p["q"]
    if q == "switch":
        return p["i"]*p["rs"]/p["rs2"]
    drop = p["i"]*p["r"] if q != "start" else 0
    if q == "speed":
        return round(p["n"]*(p["v2"]+drop)/(p["v"]-drop))
    if q == "voltage":
        return giai(p)["dap_an"]-2*drop*(p["n2"]/p["n"])**2
    return giai(dict(p, r=-p["r"]))["dap_an"]


def sai_bo_qua(p):
    q = p["q"]
    if q == "start":
        return giai(dict(p, r=0))["dap_an"]
    if q == "switch":
        return p["v"]/(p["v"]/p["start"]-p["rs"]+p["rs2"])
    if q == "speed":
        return p["n"]
    ratio = p["n2"]/p["n"]
    return p["v"]*ratio**2


LOI_SAI = [
    ("Nhầm dấu sụt áp hoặc bỏ điện trở phần ứng khi chuyển nấc", sai_dau),
    ("Bỏ điện trở phần ứng, sức phản điện động hoặc thay đổi điểm làm việc", sai_bo_qua),
]
