from khung import buoc, ket_qua

ID = "KIKAI-9-2.khoi_ket_vong"
MUC = "KIKAI-9-2"
TEN = "Hệ hồi tiếp: dòng tải và hằng số thời gian vòng kín"
SAI_SO = 0.01
GOLDEN = [
    # 例題9: khuếch đại 90 V/V, tải 2 Ω, cảm biến 10 V ứng 50 A, vr = 8 V -> iL = 36 A.
    (dict(q="current", a=90, r=2, ks=0.2, vr=8), 36, "KIKAI_JP p.357 例題9"),
    # 例題10: hồi tiếp đơn vị, T' = T/20 -> 1 + K = 20 -> K = 19.
    (dict(q="k", ratio=20), 19, "KIKAI_JP p.358 例題10"),
]


def tao(rng):
    if rng.random() < 0.5:
        return dict(q="k", ratio=rng.choice((5, 10, 20, 25)))
    return dict(q="current", a=rng.randrange(20, 201, 10), r=rng.choice((1, 2, 4, 5, 10)),
                ks=rng.choice((0.05, 0.1, 0.2, 0.25)), vr=rng.choice((2, 4, 5, 6, 8, 10, 12)))


def giai(p):
    if p["q"] == "k":
        n = p["ratio"]
        k = n - 1
        return ket_qua(k, "",
                       buoc("Hằng số thời gian vòng kín với hồi tiếp đơn vị là T′ = T/(1 + K)",
                            f"1 + K = T/T′ = {n}", n, ""),
                       buoc("Giải K", f"K = {n} − 1", k, ""))
    a, r, ks, vr = p["a"], p["r"], p["ks"], p["vr"]
    vp = a*vr/(1 + a*ks/r)
    il = vp/r
    return ket_qua(il, "A",
                   buoc("Vòng hồi tiếp: v_p = A(v_r − k_s·v_p/R)",
                        f"v_p = {a} × ({vr} − {ks:g} × v_p/{r})", vp, "V"),
                   buoc("Dòng tải từ điện áp ra", f"i_L = v_p/R = {vp:.6g}/{r}", il, "A"))


def de(p):
    if p["q"] == "k":
        n = p["ratio"]
        return dict(ja=f"理想的な一次遅れ要素 G(s) = K/(1+Ts) に単位フィードバックを施した制御系がある。"
                       f"閉ループの時定数 T′ を開ループの時定数 T の 1/{n} にしたい。ゲイン K",
                    vi=f"Khâu bậc 1 G(s) = K/(1 + Ts) có hồi tiếp đơn vị (hồi tiếp trực tiếp). "
                       f"Muốn hằng số thời gian vòng kín T′ bằng 1/{n} lần T của khâu hở, tìm K.")
    a, r, ks, vr = p["a"], p["r"], p["ks"], p["vr"]
    return dict(ja=f"増幅器の入力電圧 1 V 当たりの出力電圧は {a} V である。負荷は抵抗 {r} Ω である。"
                   f"電流検出器は負荷電流 1 A 当たり {ks:g} V を出力し，その電圧を目標値電圧 {vr} V から"
                   "減算して増幅器へ入力する。このとき負荷に流れる電流 i_L",
                vi=f"Bộ khuếch đại có điện áp ra {a} V trên mỗi 1 V vào. Tải là điện trở {r} Ω. "
                   f"Cảm biến dòng cho {ks:g} V trên mỗi A của dòng tải; điện áp này bị trừ khỏi điện áp đặt "
                   f"{vr} V rồi đưa vào khuếch đại. Tính dòng tải i_L [A].")


def _sai_1(p):
    if p["q"] == "k":
        return p["ratio"]                       # quên trừ 1: lấy K = T/T′
    return p["a"]*p["vr"]/p["r"]                # bỏ hồi tiếp, dùng khâu hở


def _sai_2(p):
    if p["q"] == "k":
        return 1/(p["ratio"] - 1)               # đảo K
    return p["a"]*p["vr"]/(p["r"] + p["a"]/p["ks"])  # đảo tỉ lệ cảm biến


LOI_SAI = [
    ("Quên hồi tiếp, hoặc quên trừ 1 trong (1 + K)", _sai_1),
    ("Đảo hệ số cảm biến, hoặc đảo K", _sai_2),
]
