from khung import buoc, ket_qua

ID = "KIKAI-2-4.tan_so_truot"
MUC = "KIKAI-2-4"
TEN = "Điều khiển tốc độ với V/f không đổi"
SAI_SO = 0.001
GOLDEN = [(dict(poles=4, f1=50, n1=1455, f2=20, q="speed"), 555, "KIKAI_JP p.105 例題20")]


def tao(rng):
    poles = rng.choice((2, 4, 6, 8))
    f1 = rng.choice((50, 60))
    f2 = rng.randrange(f1//2+6, f1-2, 2)
    n1 = 120*f1//poles - rng.choice((45, 50, 60, 70))
    n2 = n1 + 120*(f2-f1)//poles
    return dict(poles=poles, f1=f1, n1=n1, f2=f2, n2=n2, q=rng.choice(("speed", "frequency")))


def giai(p):
    poles, f1, n1 = p["poles"], p["f1"], p["n1"]
    slip_f = f1 - poles*n1/120
    step = buoc("Mô-men không đổi ở cùng V/f nên giữ tần số trượt (KIKAI-2-1)",
                f"sf = f₁ − pN₁/120 = {f1} − {poles} × {n1}/120", slip_f, "Hz")
    if p["q"] == "speed":
        f2 = p["f2"]
        speed = round(n1 + 120*(f2-f1)/poles)
        return ket_qua(speed, "min⁻¹", step,
                       buoc("Giữ nguyên độ chênh tốc độ đồng bộ và rotor",
                            f"N₂ = N₁ + 120(f₂ − f₁)/p = {n1} + 120 × ({f2} − {f1})/{poles}",
                            speed, "min⁻¹"))
    n2 = p["n2"]
    f2 = poles*n2/120 + slip_f
    return ket_qua(f2, "Hz", step,
                   buoc("Cộng tần số trượt", f"f₂ = pN₂/120 + sf = {poles} × {n2}/120 + {slip_f:g}", f2, "Hz"))


def de(p):
    poles, f1, n1 = p["poles"], p["f1"], p["n1"]
    ja = (f"{poles} 極のかご形三相誘導電動機が，{f1} Hz で {n1} min⁻¹ で運転している。"
          "一次抵抗の電圧降下を無視し，V/f と負荷トルクを一定に保つ。")
    vi = (f"Động cơ cảm ứng lồng sóc ba pha {poles} cực quay {n1} vòng/phút ở {f1} Hz. "
          "Bỏ qua sụt áp điện trở stator, giữ V/f và mô-men tải không đổi.")
    if p["q"] == "speed":
        f2 = p["f2"]
        return dict(ja=ja+f"周波数を {f2} Hz に変えたときの回転速度",
                    vi=vi+f" Tính tốc độ rotor khi đổi sang {f2} Hz.")
    n2 = p["n2"]
    return dict(ja=ja+f"回転速度を {n2} min⁻¹ とするために必要な周波数",
                vi=vi+f" Tính tần số cần đặt để rotor quay {n2} vòng/phút.")


LOI_SAI = [
    ("Đổi dấu độ chênh tốc độ do trượt",
     lambda p: (240*p["f1"]/p["poles"]-p["n1"]+120*(p["f2"]-p["f1"])/p["poles"]
                if p["q"] == "speed" else p["poles"]*(p["n1"]+p["n2"])/120-p["f1"])),
    ("Dùng số đôi cực thay cho số cực trong hệ số 120",
     lambda p: (p["n1"]+240*(p["f2"]-p["f1"])/p["poles"]
                if p["q"] == "speed" else p["f1"]+p["poles"]*(p["n2"]-p["n1"])/240)),
]
