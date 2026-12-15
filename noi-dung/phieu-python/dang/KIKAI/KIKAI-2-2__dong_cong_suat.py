from math import pi
from khung import buoc, ket_qua

ID = "KIKAI-2-2.dong_cong_suat"
MUC = "KIKAI-2-2"
TEN = "Cân bằng công suất, mô-men và hiệu suất động cơ"
SAI_SO = 0.007
GOLDEN = [
    (dict(q="torque", f=60, poles=6, slip=0.05, out=15, mech=0), 126, "KIKAI_JP p.87 例題9 (a)(3)"),
    (dict(q="speed", f=50, poles=8, out=200, mech=4, copper=6), 729, "KIKAI_JP p.120 練習問題4 (a)(3)"),
    (dict(q="eta", f=60, poles=4, n=1710, torque=100, up=2.2), 85, "KIKAI_JP p.120 練習問題5 (a)(2)"),
]


def tao(rng):
    f, poles = rng.choice((50, 60)), rng.choice((2, 4, 6, 8))
    ns = 120*f/poles
    slip = rng.randint(20, 60)/1000
    q = rng.choice(("po", "pc", "p2", "torque", "eta"))
    if q == "eta":
        torque = rng.randrange(35, 201, 5)
        up = round(torque*(2*pi*ns/60)/1000*rng.randint(5, 12)/100, 2)
        return dict(q=q, f=f, poles=poles, n=round(ns*(1-slip), 1), torque=torque, up=up)
    power = rng.randrange(10, 161, 2)
    return dict(q=q, f=f, poles=poles, slip=slip, p2=power, out=round(power*(1-slip), 2), mech=0)


def giai(p):
    q = p["q"]
    if q in ("po", "pc"):
        slip, p2 = p["slip"], p["p2"]
        if q == "pc":
            pc = p2*slip
            return ket_qua(pc, "kW", buoc("Công suất mất ở rotor", f"Pc₂ = sP₂ = {slip} × {p2}", pc, "kW"))
        out = p2*(1-slip)
        return ket_qua(out, "kW", buoc("Công suất cơ phát triển", f"Po = (1 − {slip}) × {p2}", out, "kW"))
    if q == "p2":
        slip, out = p["slip"], p["out"]
        p2 = out/(1-slip)
        return ket_qua(p2, "kW", buoc("Từ tỉ lệ Po/P₂ = 1 − s", f"P₂ = {out}/(1 − {slip})", p2, "kW"))
    f, poles = p["f"], p["poles"]
    ns = 120*f/poles
    sync = buoc("Tốc độ đồng bộ", f"Ns = 120 × {f}/{poles}", ns, "min⁻¹")
    if q == "speed":
        out, mech, copper = p["out"], p["mech"], p["copper"]
        p2 = out+mech+copper
        slip = copper/p2
        n = ns*(1-slip)
        return ket_qua(n, "min⁻¹", sync,
                       buoc("Cộng công suất trục và hai tổn hao", f"P₂ = {out} + {mech} + {copper}", p2, "kW"),
                       buoc("Tính độ trượt", f"s = Pc₂/P₂ = {copper}/{p2:.5g}", slip),
                       buoc("Tốc độ rotor", f"n = {ns:.5g} × (1 − {slip:.5g})", n, "min⁻¹"))
    if q == "torque":
        slip, out, mech = p["slip"], p["out"], p["mech"]
        p2 = (out+mech)/(1-slip)
        omega = 2*pi*ns/60
        torque = 1000*p2/omega
        return ket_qua(torque, "N·m", sync,
                       buoc("Tính công suất qua khe hở", f"P₂ = ({out} + {mech})/(1 − {slip})", p2, "kW"),
                       buoc("Tốc độ góc đồng bộ (GOC-09)", f"ωs = 2π × {ns:.5g}/60", omega, "rad/s"),
                       buoc("Mô-men điện từ", f"T = {p2:.5g} × 1000/{omega:.5g}", torque, "N·m"))
    n, torque, up = p["n"], p["torque"], p["up"]
    p2 = torque*2*pi*ns/60000
    out = torque*2*pi*n/60000
    efficiency = 100*out/(p2+up)
    return ket_qua(efficiency, "%", sync,
                   buoc("Công suất qua khe hở (GOC-09)", f"P₂ = {torque} × 2π × {ns:.5g}/60000", p2, "kW"),
                   buoc("Công suất ra, bỏ qua tổn hao cơ", f"Po = {torque} × 2π × {n}/60000", out, "kW"),
                   buoc("Hiệu suất", f"η = 100 × {out:.5g}/({p2:.5g} + {up})", efficiency, "%"))


def de(p):
    q = p["q"]
    if q in ("po", "pc", "p2"):
        slip = 100*p["slip"]
        ja = f"滑り {slip:.3g} % で運転する三相誘導電動機がある。"
        vi = f"Động cơ cảm ứng ba pha có độ trượt {slip:.3g}%."
        if q == "p2":
            out = p["out"]
            return dict(ja=ja+f"機械損を無視し，軸出力が {out} kW のときの二次入力",
                        vi=vi+f" Công suất trục {out} kW, bỏ qua tổn hao cơ. Tính công suất qua khe hở.")
        p2 = p["p2"]
        a, b = ("発生機械出力", "công suất cơ phát triển") if q == "po" else ("二次銅損", "tổn hao đồng rotor")
        return dict(ja=ja+f"二次入力が {p2} kW のときの{a}",
                    vi=vi+f" Công suất qua khe hở {p2} kW. Tính {b}.")
    f, poles = p["f"], p["poles"]
    ja = f"周波数 {f} Hz，{poles} 極の三相誘導電動機がある。"
    vi = f"Động cơ cảm ứng ba pha {f} Hz, {poles} cực."
    if q == "eta":
        n, torque, up = p["n"], p["torque"], p["up"]
        return dict(ja=ja+f"回転速度 {n:g} min⁻¹ で発生トルクが {torque} N·m である。一次銅損と鉄損の合計が {up} kW であり，機械損を無視できるときの効率",
                    vi=vi+f" Rotor quay {n:g} vòng/phút, mô-men điện từ {torque} N·m, tổng tổn hao đồng stator và sắt {up} kW. Bỏ qua tổn hao cơ. Tính hiệu suất.")
    if q == "speed":
        out, mech, copper = p["out"], p["mech"], p["copper"]
        return dict(ja=ja+f"軸出力が {out} kW，機械損が {mech} kW，二次銅損が {copper} kW であるときの回転速度",
                    vi=vi+f" Công suất trục {out} kW, tổn hao cơ {mech} kW, tổn hao đồng rotor {copper} kW. Tính tốc độ rotor.")
    slip, out = 100*p["slip"], p["out"]
    return dict(ja=ja+f"滑りが {slip:.3g} %，軸出力が {out} kW である。機械損を無視したときの発生トルク",
                vi=vi+f" Độ trượt {slip:.3g}%, công suất trục {out} kW. Bỏ qua tổn hao cơ. Tính mô-men điện từ.")
