from khung import buoc, ket_qua, so_dep

ID = "KIKAI-2-3.dien_tro_phu"
MUC = "KIKAI-2-3"
TEN = "Chuyển dịch tỉ lệ và điện trở phụ rotor"
SAI_SO = 0.002
GOLDEN = [(dict(r=0.05, s1=0.03, s2=1, factor=1.2), 1.34, "KIKAI_JP p.101 例題18 (a)(1)")]


def tao(rng):
    return dict(r=so_dep(rng.uniform(0.04, 0.30), 2), s1=rng.randint(20, 60)/1000,
                s2=rng.randint(10, 25)/100, factor=1)


def giai(p):
    r, s1, s2, factor = (p[k] for k in ("r", "s1", "s2", "factor"))
    reference = s1*factor
    total = r*s2/reference
    added = total-r
    steps = []
    if factor != 1:
        steps.append(buoc("Quy về độ trượt ứng với cùng mô-men trước khi lắp R",
                          f"s′ = {s1} × {factor}", reference))
    steps.extend([
        buoc("Dùng r₂/s không đổi theo chuyển dịch tỉ lệ", f"Rtổng = {r} × {s2}/{reference:.5g}", total, "Ω"),
        buoc("Trừ điện trở sẵn có (GOC-02)", f"Rphụ = {total:.5g} − {r}", added, "Ω"),
    ])
    return ket_qua(added, "Ω", *steps)


def de(p):
    r, s1, s2, factor = (p[k] for k in ("r", "s1", "s2", "factor"))
    ja = f"巻線形三相誘導電動機の二次巻線抵抗は 1 相当たり {r} Ω である。二次端子を短絡したとき，滑り {100*s1:.4g} % で運転している。"
    vi = f"Động cơ rotor dây quấn có điện trở {r} Ω mỗi pha, chạy ở độ trượt {100*s1:.4g}% khi ngắn mạch rotor."
    if factor == 1:
        ja += f"電源電圧と周波数を一定に保ち，同じトルクを滑り {100*s2:.4g} % で発生させるために必要な 1 相当たりの外部抵抗"
        vi += f" Giữ điện áp, tần số và mô-men, chuyển đến độ trượt {100*s2:.4g}%. Tính điện trở phụ mỗi pha."
    else:
        ja += f"抵抗追加前の低滑り域ではトルクは滑りに比例する。滑り {100*s2:.4g} % でこのトルクの {factor} 倍を得るための 1 相当たりの外部抵抗"
        vi += f" Vùng trượt nhỏ trước khi thêm điện trở có mô-men tỉ lệ độ trượt. Tính điện trở phụ mỗi pha để đạt {factor} lần mô-men ban đầu ở độ trượt {100*s2:.4g}%."
    return dict(ja=ja, vi=vi)


LOI_SAI = [("Quên trừ điện trở sẵn có", lambda p: p["r"]*p["s2"]/(p["s1"]*p["factor"]))]
