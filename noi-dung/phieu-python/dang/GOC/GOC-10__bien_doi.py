from math import pi, sqrt
from khung import buoc, ket_qua

ID = "GOC-10.bien_doi"
MUC = "GOC-10"
TEN = "Chopper hạ áp và chỉnh lưu cầu một pha"
SAI_SO = 0.001
GOLDEN = [
    (dict(v=200, on=30, period=50, q="buck"), 120, "GOC-10 ví dụ"),
    (dict(v=100, q="bridge"), 90.03, "GOC-10 ví dụ"),
]


def tao(rng):
    v = rng.randrange(80, 321, 5)
    if rng.choice((True, False)):
        period = rng.randrange(40, 101, 5)
        return dict(v=v, on=rng.randint(period//4, period*3//4), period=period, q="buck")
    return dict(v=v, q="bridge")


def giai(p):
    v = p["v"]
    if p["q"] == "buck":
        on, period = p["on"], p["period"]
        duty = on/period
        return ket_qua(v*duty, "V", buoc("Tỉ số đóng", f"D = {on}/{period}", duty),
                       buoc("Điện áp trung bình (GOC-10)", f"Vo = {duty:.5g} × {v}", v*duty, "V"))
    peak = sqrt(2)*v
    avg = 2*peak/pi
    return ket_qua(avg, "V", buoc("Đổi sang biên độ", f"Vm = √2 × {v}", peak, "V"),
                   buoc("Trung bình sin chỉnh lưu toàn sóng (GOC-10)", f"Vd = 2 × {peak:.5g}/π", avg, "V"))


def de(p):
    v = p["v"]
    if p["q"] == "buck":
        on, period = p["on"], p["period"]
        return dict(ja=f"理想的な降圧チョッパの直流入力電圧は {v} V，スイッチのオン時間は {on} μs，周期は {period} μs である。定常状態における出力電圧の平均値",
                    vi=f"Chopper hạ áp lý tưởng, vào {v} V một chiều, đóng {on} μs trong chu kỳ {period} μs. Tính điện áp ra trung bình.")
    return dict(ja=f"理想ダイオードで構成した単相全波ブリッジ整流回路に抵抗負荷を接続し，実効値 {v} V の正弦波電圧を加える。負荷電圧の平均値",
                vi=f"Cầu diode một pha lý tưởng cấp tải thuần trở từ nguồn sin {v} V hiệu dụng. Tính điện áp tải trung bình.")


LOI_SAI = [("Dùng thời gian ngắt hoặc nhầm giá trị hiệu dụng",
            lambda p: p["v"]*p["on"]/(p["period"]-p["on"]) if p["q"] == "buck" else p["v"])]
