from math import sqrt
from khung import buoc, ket_qua

ID = "KIKAI-1-3.hieu_suat"
MUC = "KIKAI-1-3"
TEN = "Hiệu suất tải, cực đại và toàn ngày"
SAI_SO = 0.002
GOLDEN = [
    # 例題13 (イ)(ウ): tải giảm từ 1000 W xuống 500 W ở cùng điện áp và cosθ.
    (dict(s=1, m=0.5, pf=1, pi=40, pc=40, q="load"), 91, "KIKAI_JP p.53 例題13 (2)(ウ)"),
    (dict(s=100, pf=1, pi=380.71, pc=1522.84, q="m"), 0.5, "KIKAI_JP p.69 練習問題5"),
    # 練習問題2: Pc = 30 kV·A × 1.4%. Phương án (2) gần nhất.
    (dict(s=30, pf=0.8, pi=300, pc=420, q="max"), 97.1, "KIKAI_JP p.69 練習問題2 (2)"),
    # 練習問題5: Pi = Pc(0.5) = (50 kW/0.985 − 50 kW)/2, Pc định mức gấp 4.
    (dict(s=100, m=1, pf=0.8, pi=380.71, pc=1522.84, h=8, q="day"), 96.8,
     "KIKAI_JP p.69 練習問題5 (b)(4)"),
]


def tao(rng):
    s = rng.randrange(10, 501, 5)
    pc = s*rng.randint(8, 15)  # W: 0.8–1.5 % công suất định mức (s kV·A)
    return dict(s=s, pc=pc, pi=round(pc*rng.randint(15, 45)/100),
                m=rng.randint(35, 100)/100, pf=rng.randint(70, 95)/100,
                h=rng.randint(5, 18), q=rng.choice(("load", "m", "max", "day")))


def giai(p):
    pi, pc, q = p["pi"], p["pc"], p["q"]
    opt = sqrt(pi/pc)
    optimum = buoc("Cân bằng tổn hao sắt và đồng", f"m = √(Pi/Pc) = √({pi}/{pc})", opt)
    if q == "m":
        return ket_qua(opt, "", optimum)
    s, pf = p["s"], p["pf"]
    m = opt if q == "max" else p["m"]
    power = s*m*pf
    copper = pc*m*m
    if q == "day":
        h = p["h"]
        out = power*h
        losses = (24*pi+h*copper)/1000
        efficiency = 100*out/(out+losses)
        return ket_qua(efficiency, "%",
                       buoc("Điện năng ra (GOC-07)", f"Eo = {s} × {m} × {pf} × {h}", out, "kWh"),
                       buoc("Điện năng tổn hao trong ngày", f"Eth = (24 × {pi} + {h} × {m}² × {pc})/1000", losses, "kWh"),
                       buoc("Hiệu suất toàn ngày", f"η = 100 × {out:.5g}/({out:.5g} + {losses:.5g})", efficiency, "%"))
    efficiency = 100*power/(power+(pi+copper)/1000)
    steps = [optimum] if q == "max" else []
    steps.extend([
        buoc("Công suất ra (GOC-07)", f"Po = {s} × {m:.5g} × {pf}", power, "kW"),
        buoc("Tổn hao đồng ở tải đang xét", f"Pc tải = {pc} × {m:.5g}²", copper, "W"),
        buoc("Hiệu suất (GOC-09)", f"η = 100 × {power:.5g}/[{power:.5g} + ({pi} + {copper:.5g})/1000]", efficiency, "%"),
    ])
    return ket_qua(efficiency, "%", *steps)


def de(p):
    s, pi, pc, q = (p[k] for k in ("s", "pi", "pc", "q"))
    ja = f"定格容量 {s} kV·A，鉄損 {pi} W，全負荷銅損 {pc} W の単相変圧器がある。"
    vi = f"MBA một pha {s} kV·A, tổn hao sắt {pi} W, tổn hao đồng toàn tải {pc} W."
    if q == "m":
        return dict(ja=ja+"二次電圧と負荷力率を一定とした場合に効率が最大になる負荷率 m",
                    vi=vi+" Giữ điện áp thứ cấp và hệ số công suất không đổi. Tính hệ số tải m tại hiệu suất cực đại.")
    pf = p["pf"]
    if q == "max":
        return dict(ja=ja+f"二次電圧を一定とし，負荷力率が {pf} のときの最大効率",
                    vi=vi+f" Giữ điện áp thứ cấp không đổi và cosθ = {pf}. Tính hiệu suất cực đại.")
    m = p["m"]
    if q == "day":
        h = p["h"]
        return dict(ja=ja+f"1 日のうち {h} 時間は負荷率 {100*m:.3g} %，力率 {pf} で運転し，残りの時間は定格電圧のまま無負荷で運転する。このときの全日効率",
                    vi=vi+f" Vận hành {h} giờ ở tải {100*m:.3g}%, cosθ = {pf}, còn lại đóng điện không tải. Tính hiệu suất toàn ngày.")
    return dict(ja=ja+f"負荷率 {100*m:.3g} %，力率 {pf} で運転したときの効率",
                vi=vi+f" Tính hiệu suất ở tải {100*m:.3g}%, cosθ = {pf}.")
