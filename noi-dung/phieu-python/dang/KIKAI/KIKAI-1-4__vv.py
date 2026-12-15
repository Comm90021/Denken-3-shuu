from math import sqrt
from khung import buoc, ket_qua

ID = "KIKAI-1-4.vv"
MUC = "KIKAI-1-4"
TEN = "Dung lượng và mức sử dụng máy biến áp nối V–V"
SAI_SO = 0.001
GOLDEN = [(dict(s=500, q="gain"), 232, "KIKAI_JP p.62 例題17 (2)")]


def tao(rng):
    return dict(s=rng.randrange(10, 501, 5), q=rng.choice(("vv", "util", "gain")))


def giai(p):
    s, q = p["s"], p["q"]
    vv = sqrt(3)*s
    capacity = buoc("Dung lượng một tổ V–V (GOC-08)", f"SV = √3 × {s}", vv, "kV·A")
    if q == "vv":
        return ket_qua(vv, "kV·A", capacity)
    if q == "util":
        use = 100*vv/(2*s)
        return ket_qua(use, "%", capacity,
                       buoc("Chia cho tổng dung lượng hai máy", f"u = 100 × {vv:.5g}/(2 × {s})", use, "%"))
    extra = 2*vv-3*s
    return ket_qua(extra, "kV·A", capacity,
                   buoc("So sánh hai tổ V–V với một tổ Δ–Δ", f"ΔS = 2 × {vv:.5g} − 3 × {s}", extra, "kV·A"))


def de(p):
    s, q = p["s"], p["q"]
    start = f"定格容量 {s} kV·A の同一単相変圧器"
    if q == "gain":
        return dict(ja=start+" 3 台を Δ–Δ 結線 1 バンクで用いている。同一仕様の 1 台を追加し，V–V 結線 2 バンクとした場合の三相容量の増加分",
                    vi=f"Ba MBA một pha {s} kV·A ghép Δ–Δ. Bổ sung máy thứ tư giống hệt, ghép thành hai tổ V–V. Tính dung lượng ba pha tăng thêm.")
    ja = {"vv": "得られる最大三相容量", "util": "最大三相容量の 2 台の定格容量の合計に対する百分率"}[q]
    vi = {"vv": "dung lượng ba pha tối đa", "util": "tỉ lệ phần trăm dung lượng ba pha tối đa trên tổng dung lượng định mức hai máy"}[q]
    return dict(ja=start+f" 2 台を V–V 結線で用いる。このときの{ja}",
                vi=f"Hai MBA một pha giống nhau {s} kV·A, nối V–V. Tính {vi}.")
