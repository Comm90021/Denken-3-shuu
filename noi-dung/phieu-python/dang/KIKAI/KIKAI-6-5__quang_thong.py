import math

from khung import buoc, ket_qua

ID = "KIKAI-6-5.quang_thong"
MUC = "KIKAI-6-5"
TEN = "Phương pháp quang thông cho phòng"
SAI_SO = 0.01
GOLDEN = [
    (dict(q="illum", n=4, f=6000, u=0.4, m=0.7, a=24), 280, "KIKAI_JP p.269 例題23"),
    (dict(q="count", e=1000, a=400, f=7040, u=0.65, m=0.7), 125, "KIKAI_JP p.270 例題24 (a), N1 làm tròn lên"),
    (dict(q="count", e=750, a=400, f=7040, u=0.65, m=0.7), 94, "KIKAI_JP p.270 例題24 (a), N2 làm tròn lên"),
]


def tao(rng):
    q = rng.choice(("illum", "count"))
    f = rng.choice((3000, 4000, 6000, 7040, 8000, 9600))
    u = rng.choice((0.4, 0.5, 0.6, 0.65, 0.7, 0.8))
    m = rng.choice((0.6, 0.7, 0.75, 0.8))
    if q == "illum":
        return dict(q=q, n=rng.randrange(4, 41), f=f, u=u, m=m, a=rng.choice((24, 40, 60, 100, 150, 200)))
    return dict(q=q, e=rng.randrange(200, 1001, 50), a=rng.randrange(100, 801, 20), f=f, u=u, m=m)


def giai(p):
    q = p["q"]
    if q == "illum":
        n, f, u, m, a = p["n"], p["f"], p["u"], p["m"], p["a"]
        e = n*f*u*m/a
        return ket_qua(e, "lx",
                       buoc("Độ rọi trung bình theo phương pháp quang thông",
                            f"E = NFUM/A = {n} × {f} × {u} × {m}/{a}", e, "lx"))
    e, a, f, u, m = p["e"], p["a"], p["f"], p["u"], p["m"]
    raw = e*a/(f*u*m)
    count = math.ceil(raw)
    return ket_qua(count, "bộ",
                   buoc("Số bộ đèn cần, từ N = EA/(FUM)",
                        f"N = {e} × {a}/({f} × {u} × {m})", raw, "bộ"),
                   buoc("Số bộ đèn phải là số nguyên, làm tròn lên", f"N = ⌈{raw:.4g}⌉", count, "bộ"))


def de(p):
    q = p["q"]
    f, u, m, a = p["f"], p["u"], p["m"], p["a"] if "a" in p else None
    if q == "illum":
        n = p["n"]
        return dict(ja=f"間口・奥行きの室の天井に，光束 {f} lm の照明器具を {n} 基取り付けた。照明率 {u}，保守率 {m}，"
                       f"室の床面積 {a} m² とする。床面の平均照度",
                    vi=f"Phòng diện tích {a} m² có {n} bộ đèn, mỗi bộ quang thông {f} lm, hệ số sử dụng U = {u}, "
                       f"hệ số bảo trì M = {m}. Tính độ rọi trung bình trên mặt làm việc [lx].")
    e, a = p["e"], p["a"]
    return dict(ja=f"室の床面積は {a} m² である。作業面の平均照度を {e} lx とするため，光束 {f} lm の照明器具を設置する。"
                   f"照明率 {u}，保守率 {m} とする。必要な照明器具の基数（整数）",
                vi=f"Phòng diện tích {a} m². Cần độ rọi trung bình {e} lx. Mỗi bộ đèn quang thông {f} lm, "
                   f"U = {u}, M = {m}. Tính số bộ đèn cần, làm tròn lên thành số nguyên.")


def _sai_m(p):
    if p["q"] == "illum":
        return p["n"]*p["f"]*p["u"]/p["a"]  # quên M
    return math.ceil(p["e"]*p["a"]/(p["f"]*p["u"]))


def _sai_u(p):
    if p["q"] == "illum":
        return p["n"]*p["f"]*p["m"]/p["a"]  # quên U
    return math.ceil(p["e"]*p["a"]/(p["f"]*p["m"]))


def _sai_don_vi_bo(p):
    if p["q"] == "illum":
        return p["n"]*(p["f"]/2)*p["u"]*p["m"]/p["a"]  # lấy quang thông một bóng thay cho cả bộ 2 bóng
    return math.ceil(p["e"]*p["a"]/((p["f"]/2)*p["u"]*p["m"]))


def _sai_ca_hai(p):
    if p["q"] == "illum":
        return p["n"]*p["f"]/p["a"]  # quên cả U và M
    return math.ceil(p["e"]*p["a"]/p["f"])


LOI_SAI = [
    ("Quên hệ số bảo trì M", _sai_m),
    ("Quên hệ số sử dụng U", _sai_u),
    ("Lấy quang thông một bóng thay cho cả bộ đèn", _sai_don_vi_bo),
    ("Quên cả hệ số U và M", _sai_ca_hai),
]
