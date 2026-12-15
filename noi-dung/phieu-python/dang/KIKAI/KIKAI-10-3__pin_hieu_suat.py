from khung import buoc, ket_qua

ID = "KIKAI-10-3.pin_hieu_suat"
MUC = "KIKAI-10-3"
TEN = "Hiệu suất ampe-giờ và watt-giờ của ắc quy"
SAI_SO = 0.013
GOLDEN = [
    # 例題16: phóng 60 A × 4 h ở 1.9 V; nạp 50 A × 5.5 h ở 2.2 V.
    (dict(q="ah", vd=1.9, id=60, td=4, vc=2.2, ic=50, tc=5.5), 0.87, "KIKAI_JP p.394 例題16 (アンペア時効率)"),
    (dict(q="wh", vd=1.9, id=60, td=4, vc=2.2, ic=50, tc=5.5), 0.75, "KIKAI_JP p.394 例題16 (ワット時効率)"),
]


def tao(rng):
    while True:
        vd = rng.choice((1.8, 1.9, 2.0))
        vc = rng.choice((2.1, 2.2, 2.3))
        idis = rng.choice(range(10, 101, 10))
        td = rng.choice((2, 3, 4, 5, 6, 8))
        ic = rng.choice(range(10, 101, 10))
        eta = rng.choice((0.8, 0.85, 0.9, 0.95))
        tc = round(idis*td/eta/ic, 1)
        if tc >= 2:  # thời gian nạp đủ dài để làm tròn 0.1 h không làm sai hiệu suất
            return dict(q=rng.choice(("ah", "wh")), vd=vd, id=idis, td=td, vc=vc, ic=ic, tc=tc)


def giai(p):
    ah_d = p["id"]*p["td"]
    ah_c = p["ic"]*p["tc"]
    if p["q"] == "ah":
        eff = ah_d/ah_c
        return ket_qua(eff, "",
                       buoc("Hiệu suất ampe-giờ: η_Ah = Ah phóng / Ah nạp",
                            f"η_Ah = ({p['id']} × {p['td']})/({p['ic']} × {p['tc']:g})", eff, ""))
    wh_d = p["vd"]*ah_d
    wh_c = p["vc"]*ah_c
    eff = wh_d/wh_c
    return ket_qua(eff, "",
                   buoc("Điện năng phóng và nạp: Wh = V × Ah",
                        f"Wh phóng = {p['vd']:g} × {ah_d:g} = {wh_d:.6g}; Wh nạp = {p['vc']:g} × {ah_c:g} = {wh_c:.6g}",
                        wh_d, "Wh"),
                   buoc("Hiệu suất watt-giờ: η_Wh = Wh phóng / Wh nạp",
                        f"η_Wh = {wh_d:.6g}/{wh_c:.6g}", eff, ""))


def de(p):
    vd, idis, td, vc, ic, tc = p["vd"], p["id"], p["td"], p["vc"], p["ic"], p["tc"]
    ja = (f"二次電池を平均電圧 {vd} V，電流 {idis} A で {td} 時間放電した後，平均電圧 {vc} V，"
          f"電流 {ic} A で {tc:g} 時間充電して元の状態に戻した。")
    vi = (f"Ắc quy phóng điện ở điện áp trung bình {vd} V, dòng {idis} A trong {td} giờ, rồi nạp lại "
          f"ở {vc} V, dòng {ic} A trong {tc:g} giờ để về trạng thái ban đầu. ")
    if p["q"] == "ah":
        return dict(ja=ja + "アンペア時効率", vi=vi + "Tính hiệu suất ampe-giờ.")
    return dict(ja=ja + "ワット時効率", vi=vi + "Tính hiệu suất watt-giờ.")


def _sai_doi_dai_luong(p):
    return giai(dict(p, q="wh" if p["q"] == "ah" else "ah"))["dap_an"]  # nhầm Wh với Ah


def _sai_bu(p):
    return 1 - giai(p)["dap_an"]  # lấy phần tổn hao làm hiệu suất


LOI_SAI = [
    ("Nhầm hiệu suất Wh với Ah (bỏ điện áp)", _sai_doi_dai_luong),
    ("Lấy phần tổn hao 1 − η làm hiệu suất", _sai_bu),
]
