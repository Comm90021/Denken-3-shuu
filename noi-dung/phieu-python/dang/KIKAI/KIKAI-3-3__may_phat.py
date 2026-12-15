from khung import buoc, ket_qua

ID = "KIKAI-3-3.may_phat"
MUC = "KIKAI-3-3"
TEN = "Máy phát một chiều kích từ độc lập và song song"
SAI_SO = 0.001
GOLDEN = [
    (dict(q="emf", v=200, out=40, r=0.05, n1=1500, n2=1000), 140, "KIKAI_JP p.140 例題8"),
    (dict(q="shunt", v=500, out=200, r=0.1, rf=51.5, reg=6, load=0.5), 536, "KIKAI_JP p.140 例題9"),
]


def tao(rng):
    v, i = rng.randrange(200, 521, 20), rng.randrange(20, 401, 10)
    drop = v*rng.choice((6, 7, 8))/100
    q = rng.choice(("emf", "terminal", "shunt"))
    out = v*i/1000
    if q == "shunt":
        rf = v/rng.choice((1, 2, 4, 5))
        return dict(q=q, v=v, out=out, r=round(drop/(i+v/rf), 6), rf=rf,
                    reg=rng.randint(5, 10), load=rng.choice((0.4, 0.5, 0.6)))
    n1 = rng.randrange(1200, 2401, 100)
    n2 = n1*rng.choice((6, 7, 8, 9, 11))//10
    return dict(q=q, v=v, out=out, r=round(drop/i, 6), n1=n1, n2=n2)


def giai(p):
    v, out, r, q = p["v"], p["out"], p["r"], p["q"]
    i = 1000*out/v
    step = buoc("Dòng tải ban đầu (GOC-02)", f"I = 1000P/V = 1000 × {out:g}/{v}", i, "A")
    if q == "shunt":
        vt = v*(1+p["reg"]/100*(1-p["load"]))
        ia = i*p["load"] + vt/p["rf"]
        emf = vt+ia*r
        return ket_qua(emf, "V", step,
                       buoc("Nội suy đặc tính ngoài",
                            f"V′ = V[1 + ε(1 − m)/100] = {v} × [1 + {p['reg']} × (1 − {p['load']})/100]", vt, "V"),
                       buoc("Cộng dòng tải và dòng kích từ", f"Iₐ = {i:g} × {p['load']} + {vt:g}/{p['rf']:g}", ia, "A"),
                       buoc("Sức điện động máy phát", f"E = V′ + IₐRₐ = {vt:g} + {ia:.6g} × {r:g}", emf, "V"))
    n1, n2 = p["n1"], p["n2"]
    e1 = v+i*r
    e2 = e1*n2/n1
    steps = [step, buoc("Sức điện động ban đầu", f"E₁ = {v} + {i:g} × {r:g}", e1, "V"),
             buoc("Giữ từ thông, sức điện động tỉ lệ với tốc độ (KIKAI-3-1)",
                  f"E₂ = E₁N₂/N₁ = {e1:.6g} × {n2}/{n1}", e2, "V")]
    if q == "emf":
        return ket_qua(e2, "V", *steps)
    vt = e2-i*r
    return ket_qua(vt, "V", *steps,
                   buoc("Trừ sụt áp phần ứng", f"V₂ = E₂ − IₐRₐ = {e2:.6g} − {i:g} × {r:g}", vt, "V"))


def de(p):
    v, out, r, q = p["v"], p["out"], p["r"], p["q"]
    if q == "shunt":
        reg, rf, load = p["reg"], p["rf"], 100*p["load"]
        return dict(ja=f"定格出力 {out:g} kW，定格電圧 {v} V，電圧変動率 {reg} % の直流分巻発電機がある。"
                       f"電機子抵抗は {r:g} Ω，界磁抵抗は {rf:g} Ω であり，外部特性は直線とし，"
                       f"ブラシの電圧降下を無視する。負荷電流が定格値の {load:g} % のときの誘導起電力",
                    vi=f"Máy phát kích từ song song {out:g} kW, {v} V, độ thay đổi điện áp {reg}%, Rₐ = {r:g} Ω, "
                       f"R_f = {rf:g} Ω. Bỏ qua sụt áp chổi than và coi đặc tính ngoài tuyến tính. Tính sức điện động ở {load:g}% dòng tải định mức.")
    n1, n2 = p["n1"], p["n2"]
    ja, vi = ("誘導起電力", "sức điện động") if q == "emf" else ("端子電圧", "điện áp đầu cực")
    return dict(ja=f"他励直流発電機が出力 {out:g} kW，端子電圧 {v} V，回転速度 {n1} min⁻¹ で運転している。"
                   f"電機子抵抗は {r:g} Ω であり，ブラシの電圧降下と電機子反作用は無視する。"
                   f"負荷電流と界磁電流を一定に保ち，回転速度を {n2} min⁻¹ にしたときの{ja}",
                vi=f"Máy phát kích từ độc lập đang phát {out:g} kW ở {v} V, tốc độ {n1} vòng/phút, Rₐ = {r:g} Ω. "
                   f"Bỏ qua sụt áp chổi than và phản ứng phần ứng. Giữ dòng tải và dòng kích từ, tính {vi} ở {n2} vòng/phút.")


def sai_dau(p):
    if p["q"] == "terminal":
        e2 = giai(dict(p, q="emf"))["dap_an"]
        return e2+1000*p["out"]/p["v"]*p["r"]
    return giai(dict(p, r=-p["r"]))["dap_an"]


def bo_sut_ap(p):
    q = p["q"]
    if q == "terminal":
        return giai(dict(p, q="emf"))["dap_an"]
    return giai(dict(p, r=0))["dap_an"]


LOI_SAI = [
    ("Đổi dấu sụt áp phần ứng khi chuyển giữa E và V", sai_dau),
    ("Quên sụt áp phần ứng", bo_sut_ap),
]
