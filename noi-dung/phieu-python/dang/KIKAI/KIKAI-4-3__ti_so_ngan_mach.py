from math import sqrt
from khung import buoc, ket_qua

ID = "KIKAI-4-3.ti_so_ngan_mach"
MUC = "KIKAI-4-3"
TEN = "Tỉ số ngắn mạch, dòng ngắn mạch và tổng trở đồng bộ"
SAI_SO = 0.003
GOLDEN = [
    (dict(q="ratio_z", line=6600, s=5, z=7.26), 1.2, "KIKAI_JP p.184 例題13"),
    (dict(q="z_test", line=12600, if0=480, if_test=96, i_test=820), 1.77, "KIKAI_JP p.184 例題14"),
    (dict(q="impedance", line=6600, s=5, ks=1.1), 7.92, "KIKAI_JP p.196 練習問題5 (3)"),
]


def tao(rng):
    line = rng.choice((3300, 6600, 11000, 22000))
    s = rng.choice((0.3, 0.5, 1, 2, 5, 10, 20, 50, 100))
    ks = rng.choice((0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3))
    q = rng.choice(("ratio_z", "ratio_field", "impedance", "current", "z_test"))
    if q == "ratio_field":
        ifs = rng.randrange(50, 501, 10)
        return dict(q=q, if0=round(ks*ifs), ifs=ifs)
    if q == "z_test":
        if_test = rng.randrange(40, 151, 10)
        if0 = if_test*rng.choice((2, 3, 4))
        i_test = round(ks*s*1e6/(sqrt(3)*line)*if_test/if0, 2)
        return dict(q=q, line=line, if0=if0, if_test=if_test, i_test=i_test)
    z = round(line**2/(s*1e6*ks), 4)
    return dict(q=q, line=line, s=s, ks=ks, z=z, percent=round(100/ks, 3))


def giai(p):
    q = p["q"]
    if q == "ratio_field":
        ks = p["if0"]/p["ifs"]
        return ket_qua(ks, "", buoc("Chia hai dòng kích từ", f"Kₛ = I_f0/I_fs = {p['if0']}/{p['ifs']}", ks))
    line = p["line"]
    phase = line/sqrt(3)
    voltage = buoc("Điện áp pha (GOC-08)", f"Vₚ = {line}/√3", phase, "V")
    if q == "z_test":
        short = p["i_test"]*p["if0"]/p["if_test"]
        z = phase/short
        return ket_qua(z, "Ω", voltage,
                       buoc("Quy dòng ngắn mạch về cùng dòng kích từ", f"Iₛ = {p['i_test']} × {p['if0']}/{p['if_test']}", short, "A"),
                       buoc("Tổng trở đồng bộ mỗi pha", f"Zₛ = {phase:.6g}/{short:.6g}", z, "Ω"))
    s = p["s"]
    rated = s*1e6/(sqrt(3)*line)
    current = buoc("Dòng điện định mức", f"Iₙ = {s:g} × 10⁶/(√3 × {line})", rated, "A")
    if q == "ratio_z":
        z = p["z"]
        short = phase/z
        ks = short/rated
        return ket_qua(ks, "", voltage, current,
                       buoc("Dòng ngắn mạch duy trì", f"Iₛ = Vₚ/Zₛ = {phase:.6g}/{z:g}", short, "A"),
                       buoc("Tỉ số ngắn mạch", f"Kₛ = Iₛ/Iₙ = {short:.6g}/{rated:.6g}", ks))
    steps = [current]
    if q == "current":
        ks = 100/p["percent"]
        steps.append(buoc("Từ tổng trở đồng bộ phần trăm", f"Kₛ = 100/%Zₛ = 100/{p['percent']}", ks))
    else:
        ks = p["ks"]
    short = ks*rated
    steps.append(buoc("Dòng ngắn mạch duy trì ở kích từ không tải định mức", f"Iₛ = KₛIₙ = {ks:.6g} × {rated:.6g}", short, "A"))
    if q == "current":
        return ket_qua(short, "A", *steps)
    z = phase/short
    return ket_qua(z, "Ω", voltage, *steps,
                   buoc("Tổng trở đồng bộ mỗi pha", f"Zₛ = {phase:.6g}/{short:.6g}", z, "Ω"))


def de(p):
    q = p["q"]
    ja = "Y 結線の三相同期発電機がある。"
    vi = "Máy phát đồng bộ ba pha nối Y."
    if q == "ratio_field":
        return dict(ja=ja+f"定格速度で，定格無負荷電圧を生じる界磁電流が {p['if0']} A，"
                       f"三相短絡時に定格電流を流す界磁電流が {p['ifs']} A である。この発電機の短絡比",
                    vi=vi+f" Tại tốc độ định mức, dòng kích từ cho áp không tải định mức là {p['if0']} A, "
                       f"cho dòng ngắn mạch bằng dòng định mức là {p['ifs']} A. Tính tỉ số ngắn mạch.")
    line = p["line"]
    if q == "z_test":
        return dict(ja=ja+f"定格速度の無負荷試験で界磁電流 {p['if0']} A における線間電圧は {line} V であった。"
                       f"三相短絡試験で界磁電流 {p['if_test']} A のとき短絡電流は {p['i_test']:g} A であった。"
                       "磁気飽和を無視したときの 1 相当たりの同期インピーダンス",
                    vi=vi+f" Thử ở tốc độ định mức: không tải cho {line} V dây ở kích từ {p['if0']} A; "
                       f"ngắn mạch ba pha cho {p['i_test']:g} A ở kích từ {p['if_test']} A. Bỏ qua bão hòa, tính Zₛ mỗi pha.")
    s = p["s"]
    ja += f"定格線間電圧は {line} V，定格容量は {s:g} MV·A である。"
    vi += f" Định mức {line} V dây và {s:g} MV·A."
    if q == "ratio_z":
        return dict(ja=ja+f"1 相当たりの同期インピーダンスが {p['z']:g} Ω のときの短絡比",
                    vi=vi+f" Zₛ mỗi pha {p['z']:g} Ω. Tính tỉ số ngắn mạch.")
    if q == "current":
        return dict(ja=ja+f"百分率同期インピーダンスは {p['percent']:g} % である。定格速度で定格無負荷電圧を生じる"
                       "界磁電流を保って三相短絡したときの定常短絡電流",
                    vi=vi+f" %Zₛ = {p['percent']:g}%. Tại tốc độ định mức, giữ kích từ ứng với áp không tải định mức "
                       "rồi ngắn mạch ba pha. Tính dòng ngắn mạch duy trì.")
    return dict(ja=ja+f"短絡比が {p['ks']} のときの 1 相当たりの同期インピーダンス",
                vi=vi+f" Tỉ số ngắn mạch {p['ks']}. Tính tổng trở đồng bộ mỗi pha.")


def sai_nghich_dao(p):
    q = p["q"]
    if q in ("ratio_z", "ratio_field"):
        return 1/giai(p)["dap_an"]
    if q == "impedance":
        return giai(dict(p, ks=1/p["ks"]))["dap_an"]
    if q == "current":
        return giai(dict(p, percent=10000/p["percent"]))["dap_an"]
    return giai(dict(p, if0=p["if_test"], if_test=p["if0"]))["dap_an"]


LOI_SAI = [
    ("Đảo tỉ số ngắn mạch hoặc tỉ số quy đổi kích từ", sai_nghich_dao),
    ("Nhầm dây với pha hoặc lấy hiệu thay cho tỉ số dòng kích từ",
     lambda p: giai(p)["dap_an"]*sqrt(3) if p["q"] != "ratio_field" else abs(p["if0"]-p["ifs"])),
]
