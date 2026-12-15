from khung import buoc, ket_qua

ID = "KIKAI-3-1.suc_dien_dong"
MUC = "KIKAI-3-1"
TEN = "Sức điện động phần ứng máy một chiều"
SAI_SO = 0.002
GOLDEN = [
    (dict(winding="lap", poles=4, coils=200, coil_emf=2, q="coils"), 100, "KIKAI_JP p.126 例題2"),
    (dict(winding="wave", poles=4, z=258, phi=0.020, n=1200, ia=250, q="power"), 51.6,
     "KIKAI_JP p.160 練習問題1 (4)"),
]


def tao(rng):
    winding = rng.choice(("lap", "wave"))
    poles = rng.choice((4, 6, 8))
    z = rng.choice((200, 240, 300, 360, 400, 480, 600))
    a = poles if winding == "lap" else 2
    scale = poles*z/(60*a)
    n = rng.randrange(900, 1801, 100)
    flux_choices = [m/1000 for m in range(5, 51) if 100 <= scale*n*m/1000 <= 600]
    phi = rng.choice(flux_choices)
    return dict(winding=winding, poles=poles, z=z, phi=phi, n=n, e=round(poles*z*phi*n/(60*a), 5),
                q=rng.choice(("emf", "flux", "speed")))


def giai(p):
    poles, q = p["poles"], p["q"]
    winding = p["winding"]
    a = poles if winding == "lap" else 2
    step = f"Quấn {'xếp' if winding == 'lap' else 'sóng'} đơn có a = {a} nhánh song song."
    if q == "coils":
        voltage = p["coils"]*p["coil_emf"]/a
        return ket_qua(voltage, "V", step,
                       buoc("Cộng sức điện động các cuộn nối tiếp", f"E = {p['coil_emf']} × {p['coils']}/{a}", voltage, "V"))
    z = p["z"]
    if q == "flux":
        e, n = p["e"], p["n"]
        flux = 60*a*e/(poles*z*n)
        return ket_qua(flux, "Wb", step,
                       buoc("Giải theo từ thông (GOC-04)", f"Φ = 60aE/(pZN) = 60 × {a} × {e:g}/({poles} × {z} × {n})", flux, "Wb"))
    if q == "speed":
        e, phi = p["e"], p["phi"]
        n = round(60*a*e/(poles*z*phi))
        return ket_qua(n, "min⁻¹", step,
                       buoc("Giải theo tốc độ, làm tròn đến vòng/phút",
                            f"N ≈ 60aE/(pZΦ) = 60 × {a} × {e:g}/({poles} × {z} × {phi:g})", n, "min⁻¹"))
    phi, n = p["phi"], p["n"]
    e = poles*z*phi*n/(60*a)
    emf_step = buoc("Cộng sức điện động theo nhánh (GOC-04)", f"E = pZΦN/(60a) = {poles} × {z} × {phi:g} × {n}/(60 × {a})", e, "V")
    if q == "power":
        ia = p["ia"]
        return ket_qua(e*ia/1000, "kW", step, emf_step,
                       buoc("Công suất cơ phát triển (GOC-09)", f"P = EIₐ/1000 = {e:g} × {ia}/1000", e*ia/1000, "kW"))
    return ket_qua(e, "V", step, emf_step)


def de(p):
    q, poles = p["q"], p["poles"]
    lap = p["winding"] == "lap"
    ja = f"{poles} 極で電機子巻線が単{'重ね巻' if lap else '波巻'}の直流機がある。"
    vi = f"Máy một chiều {poles} cực, phần ứng quấn {'xếp' if lap else 'sóng'} đơn."
    if q == "coils":
        return dict(ja=ja+f"コイル数が {p['coils']}，1 コイル当たりの平均誘導起電力が {p['coil_emf']} V のときの電機子電圧",
                    vi=vi+f" Có {p['coils']} cuộn, mỗi cuộn có sức điện động {p['coil_emf']} V. Tính điện áp phần ứng.")
    ja += f"電機子の総導体数は {p['z']} である。"
    vi += f" Tổng số thanh dẫn phần ứng là {p['z']}."
    if q != "flux":
        ja += f"1 極当たりの磁束は {p['phi']:g} Wb である。"
        vi += f" Từ thông mỗi cực {p['phi']:g} Wb."
    if q != "speed":
        ja += f"回転速度は {p['n']} min⁻¹ である。"
        vi += f" Tốc độ {p['n']} vòng/phút."
    if q in ("flux", "speed"):
        ja += f"電機子誘導起電力が {p['e']:g} V のときの"
        vi += f" Sức điện động {p['e']:g} V."
    if q == "power":
        return dict(ja=ja+f"電動機として電機子電流 {p['ia']} A で運転したときの発生機械出力",
                    vi=vi+f" Tính công suất cơ phát triển khi chạy ở chế độ động cơ với dòng phần ứng {p['ia']} A.")
    target = {"emf": ("電機子誘導起電力", "sức điện động phần ứng"),
              "flux": ("1 極当たりの磁束", "từ thông mỗi cực"),
              "speed": ("回転速度", "tốc độ, làm tròn đến vòng/phút")}
    jp, vn = target[q]
    return dict(ja=ja+("このときの" if q == "emf" else "")+jp, vi=vi+f" Tính {vn}.")


def sai_nhanh(p):
    return giai(dict(p, winding="wave" if p["winding"] == "lap" else "lap"))["dap_an"]


LOI_SAI = [
    ("Nhầm số nhánh quấn xếp và quấn sóng", sai_nhanh),
    ("Đếm mỗi vòng dây là một thanh dẫn",
     lambda p: giai(dict(p, z=2*p["z"]))["dap_an"] if "z" in p else giai(p)["dap_an"]/2),
]
