from khung import buoc, ket_qua

ID = "KIKAI-7-2.quat_thong_gio"
MUC = "KIKAI-7-2"
TEN = "Quạt thông gió thải nhiệt ra ngoài"
SAI_SO = 0.01
GOLDEN = [
    (dict(q="flow", kw=50, dt=5, rho=1.2, c=1.0), 500, "KIKAI_JP p.286 例題10"),
    (dict(q="flow", kw=(500 + 50)*(1/0.98 - 1), dt=5, rho=1.2, c=1.0), 112, "KIKAI_JP p.286 例題11"),
]


def tao(rng):
    return dict(q="flow", kw=rng.randrange(10, 201, 5), dt=rng.choice((3, 5, 8, 10)), rho=1.2, c=1.0)


def giai(p):
    kw, dt, rho, c = p["kw"], p["dt"], p["rho"], p["c"]
    heat_kj_min = kw*60
    flow = heat_kj_min/(rho*c*dt)
    return ket_qua(flow, "m³/min",
                   buoc("Đổi công suất nhiệt sang kJ/min", f"Q = {kw:.6g} kW × 60 s", heat_kj_min, "kJ/min"),
                   buoc("Lưu lượng không khí từ Q = ρ·c·ΔT·V̇",
                        f"V̇ = Q/(ρ·c·ΔT) = {heat_kj_min:.6g}/({rho} × {c} × {dt})", flow, "m³/min"))


def de(p):
    kw, dt, rho, c = p["kw"], p["dt"], p["rho"], p["c"]
    return dict(ja=f"電気室で発生する熱量 {kw:.4g} kW を室外に排出するための換気扇の容量を求める。"
                   f"吸排気の温度差は {dt} °C，空気の密度は {rho} kg/m³，比熱は {c} kJ/(kg·K) とする。この換気扇の必要な容量",
                vi=f"Phòng điện thải ra {kw:.4g} kW nhiệt ra ngoài. Chênh lệch nhiệt độ khí vào và ra {dt} °C, "
                   f"khối lượng riêng không khí {rho} kg/m³, nhiệt dung riêng {c} kJ/(kg·K). "
                   f"Tính lưu lượng quạt [m³/min].")


LOI_SAI = [
    ("Quên đổi kW sang kJ/min (không nhân 60)", lambda p: giai(p)["dap_an"]/60),
    ("Nhân ΔT thay vì chia", lambda p: giai(p)["dap_an"]*p["dt"]**2),
    ("Quên khối lượng riêng của không khí", lambda p: giai(dict(p, rho=1.0))["dap_an"]),
]
