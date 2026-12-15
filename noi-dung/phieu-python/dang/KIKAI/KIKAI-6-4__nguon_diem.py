import math

from khung import buoc, ket_qua

ID = "KIKAI-6-4.nguon_diem"
MUC = "KIKAI-6-4"
TEN = "Độ rọi của nguồn sáng điểm và quang thông"
SAI_SO = 0.01
GOLDEN = [
    (dict(q="flux", i=200), 2510, "KIKAI_JP p.259 例題12"),
    (dict(q="mean", f=1500, w=0.74, s=2), 44, "KIKAI_JP p.261 例題16"),
    (dict(q="illum", n=4, f=5000, h=5, d=5), 22.5, "KIKAI_JP p.261 例題18"),
]


def tao(rng):
    q = rng.choice(("flux", "mean", "illum"))
    if q == "flux":
        return dict(q=q, i=rng.randrange(100, 5001, 50))
    if q == "mean":
        return dict(q=q, f=rng.randrange(500, 5001, 100), w=rng.choice((0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.5)),
                    s=rng.choice((2, 4, 5, 8, 10)))
    return dict(q=q, n=rng.choice((2, 3, 4, 6)), f=rng.randrange(5000, 20001, 500),
                h=rng.randrange(2, 13), d=rng.randrange(1, 11))


def giai(p):
    q = p["q"]
    if q == "flux":
        i = p["i"]
        return ket_qua(4*math.pi*i, "lm",
                       buoc("Nguồn đều mọi hướng, góc khối toàn phần 4π sr", f"F = 4π × I = 4π × {i}", 4*math.pi*i, "lm"))
    if q == "mean":
        f, w, s = p["f"], p["w"], p["s"]
        flux_table = f*w/(4*math.pi)
        return ket_qua(flux_table/s, "lx",
                       buoc("Quang thông rơi lên bàn tỉ lệ với góc khối", f"F₁ = F·ω/(4π) = {f} × {w}/(4π)", flux_table, "lm"),
                       buoc("Độ rọi trung bình bằng quang thông chia diện tích", f"E = F₁/S = {flux_table:.6g}/{s}", flux_table/s, "lx"))
    n, f, h, d = p["n"], p["f"], p["h"], p["d"]
    intensity = f/(4*math.pi)
    r2 = h*h + d*d
    e_one = intensity*h/r2**1.5
    return ket_qua(n*e_one, "lx",
                   buoc("Cường độ sáng của mỗi đèn đều mọi hướng", f"I = F/(4π) = {f}/(4π)", intensity, "cd"),
                   buoc("Độ rọi ngang của một đèn, cosθ = h/r", f"E₁ = I·cosθ/r² = I·h/r³ = {intensity:.6g} × {h}/({h}² + {d}²)^(3/2)", e_one, "lx"),
                   buoc("Hai đèn trở lên chiếu cùng một điểm thì cộng độ rọi", f"E = {n} × E₁", n*e_one, "lx"))


def de(p):
    q = p["q"]
    if q == "flux":
        i = p["i"]
        return dict(ja=f"点光源の平均球面光度が {i} cd である。この光源の全光束",
                    vi=f"Nguồn điểm có cường độ sáng trung bình cầu {i} cd. Tính quang thông toàn phần [lm].")
    if q == "mean":
        f, w, s = p["f"], p["w"], p["s"]
        return dict(ja=f"全光束 {f} lm で均等放射する電球が，面積 {s} m² の円形テーブルの中心の真上に取り付けられている。"
                       f"電球からテーブル面を見た立体角は {w} sr である。テーブル面の平均照度",
                    vi=f"Bóng đèn đẳng hướng có quang thông {f} lm được treo ngay trên tâm bàn tròn diện tích {s} m². "
                       f"Từ bóng nhìn bàn có góc khối {w} sr. Tính độ rọi trung bình của mặt bàn [lx].")
    n, f, h, d = p["n"], p["f"], p["h"], p["d"]
    return dict(ja=f"全光束 {f} lm の均等放射光源が {n} 個，床面から高さ {h} m の天井に，点 O の周りに対称に取り付けられている。"
                   f"各光源の真下から点 O までの水平距離は {d} m である。点 O の水平面照度",
                vi=f"Có {n} bóng đẳng hướng, mỗi bóng quang thông {f} lm, treo ở độ cao {h} m, đặt đối xứng quanh điểm O. "
                   f"Khoảng cách ngang từ chân mỗi đèn đến O là {d} m. Tính độ rọi ngang tại O [lx].")


def _sai_4pi(p):
    q = p["q"]
    if q == "flux":
        return p["i"]  # quên nhân 4π
    if q == "mean":
        return p["f"]*p["w"]/p["s"]
    return giai(dict(p, f=4*math.pi*p["f"]))["dap_an"]  # I = F thay vì F/(4π)


def _sai_cong_thuc(p):
    q = p["q"]
    if q == "flux":
        return 2*math.pi*p["i"]  # dùng 2π thay 4π
    if q == "mean":
        return p["f"]*p["w"]/(4*math.pi)  # quên chia diện tích
    return p["n"]*(p["f"]/(4*math.pi))*p["h"]/(p["h"]**2 + p["d"]**2)  # quên lũy thừa 3/2 của r


def _sai_so_luong(p):
    q = p["q"]
    if q == "flux":
        return p["i"]/(4*math.pi)  # chia thay vì nhân 4π
    if q == "mean":
        return p["f"]/p["s"]  # quên góc khối
    return giai(p)["dap_an"]/p["n"]  # chỉ tính một đèn


LOI_SAI = [
    ("Quên hoặc nhầm hệ số 4π của góc khối", _sai_4pi),
    ("Thiếu thừa số trong công thức (2π, diện tích, lũy thừa của r)", _sai_cong_thuc),
    ("Nhầm đồng thời cộng nhiều nguồn hoặc góc khối", _sai_so_luong),
]
