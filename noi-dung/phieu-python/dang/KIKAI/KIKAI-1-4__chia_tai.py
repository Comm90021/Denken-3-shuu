from khung import buoc, ket_qua

ID = "KIKAI-1-4.chia_tai"
MUC = "KIKAI-1-4"
TEN = "Chia tải khi hai máy biến áp chạy song song"
SAI_SO = 0.001
GOLDEN = [(dict(a=30, b=20, za=5, zb=10, q="max", ohm=True), 45, "KIKAI_JP p.65 例題21 (4)")]


def tao(rng):
    a, b = rng.randrange(25, 301, 5), rng.randrange(25, 301, 5)
    za, zb = rng.randint(30, 58)/10, rng.randint(60, 85)/10
    return dict(a=a, b=b, za=za, zb=zb, total=round(rng.uniform(0.45, 0.85)*(a+b*za/zb)),
                q=rng.choice(("max", "share")), ohm=False)


def giai(p):
    a, b, za, zb = (p[k] for k in ("a", "b", "za", "zb"))
    ohm = p["ohm"]
    wa, wb = (1/za, 1/zb) if ohm else (a/za, b/zb)
    fa, fb = wa/(wa+wb), wb/(wa+wb)
    expression = f"(1/{za})/(1/{za} + 1/{zb})" if ohm else f"({a}/{za})/({a}/{za} + {b}/{zb})"
    split = buoc("Chia tải nghịch với trở kháng trên cùng cơ sở", f"S_A/S = {expression}", fa)
    if p["q"] == "share":
        total = p["total"]
        return ket_qua(total*fa, "kV·A", split,
                       buoc("Tải máy A", f"S_A = {total} × {fa:.5g}", total*fa, "kV·A"))
    limit_a, limit_b = a/fa, b/fb
    total = min(limit_a, limit_b)
    return ket_qua(total, "kV·A", split,
                   buoc("Giới hạn tải tổng để hai máy không quá tải",
                        f"Smax = min({a}/{fa:.5g}, {b}/{fb:.5g})", total, "kV·A"))


def de(p):
    a, b, za, zb = (p[k] for k in ("a", "b", "za", "zb"))
    u = "Ω" if p["ohm"] else "%"
    z_ja = "同一側の短絡インピーダンス" if p["ohm"] else "自己容量基準の百分率短絡インピーダンス"
    z_vi = "trở kháng ngắn mạch quy về cùng phía" if p["ohm"] else "phần trăm trở kháng trên định mức riêng"
    ja = f"定格電圧，巻数比及び巻線抵抗と漏れリアクタンスの比が等しい変圧器 A，B を並行運転する。定格容量はそれぞれ {a}，{b} kV·A，{z_ja}はそれぞれ {za}，{zb} {u} である。"
    vi = f"Hai MBA song song cùng điện áp định mức, tỉ số vòng dây và R/X. A: {a} kV·A, {za} {u}. B: {b} kV·A, {zb} {u}. Các giá trị {u} là {z_vi}."
    if p["q"] == "share":
        total = p["total"]
        return dict(ja=ja+f"総負荷 {total} kV·A のときの A の分担容量", vi=vi+f" Tổng tải {total} kV·A. Tính phần A gánh.")
    return dict(ja=ja+"どちらも過負荷とならない最大総負荷", vi=vi+" Tính tổng tải tối đa khi cả hai máy đều không quá tải.")
