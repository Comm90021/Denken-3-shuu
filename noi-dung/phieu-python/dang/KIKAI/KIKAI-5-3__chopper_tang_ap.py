from khung import buoc, ket_qua

ID = "KIKAI-5-3.chopper_tang_ap"
MUC = "KIKAI-5-3"
TEN = "Chopper tăng áp và tăng–giảm áp"
SAI_SO = 0.001
GOLDEN = [
    # Lời giải nêu rõ loại mạch và trạng thái khóa của nhánh Vd1.
    (dict(kind="boost", q="voltage", vi=200, d=0.7), 667, "KIKAI_JP p.227 例題16 (1), Vd1"),
]


def tao(rng):
    kind = rng.choice(("boost", "buck_boost"))
    v = rng.choice((24, 36, 48, 72, 96, 120, 200, 300, 400, 500, 600))
    d = rng.choice((0.2, 0.25, 0.3, 0.35, 0.4, 0.6, 0.65, 0.7, 0.75, 0.8))
    q = rng.choice(("voltage", "duty", "current"))
    vo = v/(1-d) if kind == "boost" else v*d/(1-d)
    return dict(kind=kind, q=q, vi=v, d=d, vo=round(vo, 3), io=rng.randrange(2, 41, 2))


def giai(p):
    q, v = p["q"], p["vi"]
    boost = p["kind"] == "boost"
    if q == "duty":
        vo = p["vo"]
        duty = 1-v/vo if boost else vo/(v+vo)
        expr = f"1 − {v}/{vo:g}" if boost else f"{vo:g}/({v} + {vo:g})"
        return ket_qua(duty, "", buoc("Giải theo hệ số đóng khóa từ cân bằng volt-giây", f"D = {expr}", duty))
    d = p["d"]
    if boost:
        vo = v/(1-d)
        formula = f"|Vₒ| = Vᵢ/(1 − D) = {v}/(1 − {d})"
    else:
        vo = v*d/(1-d)
        formula = f"|Vₒ| = DVᵢ/(1 − D) = {d} × {v}/(1 − {d})"
    step = buoc("Cân bằng volt-giây trên cuộn cảm (GOC-10)", formula, vo, "V")
    if q == "voltage":
        return ket_qua(vo, "V", step)
    io = p["io"]
    current = vo*io/v
    return ket_qua(current, "A", step,
                   buoc("Công suất vào bằng công suất ra (GOC-02)",
                        f"Iᵢ = |Vₒ|Iₒ/Vᵢ = {vo:.6g} × {io}/{v}", current, "A"))


def de(p):
    q, v = p["q"], p["vi"]
    boost = p["kind"] == "boost"
    jp = "昇圧" if boost else "反転形昇降圧"
    vn = "tăng áp" if boost else "tăng–giảm áp đảo cực"
    ja = f"理想的な{jp}チョッパに直流電圧 {v} V を入力する。リアクトル電流は連続とし，出力電圧のリプルは無視する。"
    vi = f"Chopper {vn} lý tưởng có điện áp vào {v} V. Dòng cuộn cảm liên tục, bỏ qua gợn điện áp ra."
    if q == "duty":
        return dict(ja=ja+f"出力平均電圧の絶対値を {p['vo']:g} V とするための通流率",
                    vi=vi+f" Tính hệ số đóng khóa để độ lớn điện áp trung bình đầu ra bằng {p['vo']:g} V.")
    ja += f"スイッチの通流率は {p['d']} である。"
    vi += f" Hệ số đóng khóa D = {p['d']}."
    if q == "current":
        return dict(ja=ja+f"出力平均電流の絶対値が {p['io']} A のときの入力平均電流",
                    vi=vi+f" Tính dòng vào trung bình khi độ lớn dòng ra trung bình bằng {p['io']} A.")
    return dict(ja=ja+"出力平均電圧の絶対値", vi=vi+" Tính độ lớn điện áp trung bình đầu ra.")


def sai_loai_mach(p):
    if p["q"] == "duty" and p["kind"] == "buck_boost" and p["vo"] < p["vi"]:
        return p["vo"]/p["vi"]
    return giai(dict(p, kind="buck_boost" if p["kind"] == "boost" else "boost"))["dap_an"]


def sai_phan_bu(p):
    if p["q"] == "duty":
        return 1-giai(p)["dap_an"]
    return giai(dict(p, d=1-p["d"]))["dap_an"]


LOI_SAI = [
    ("Nhầm công thức của chopper tăng áp và tăng–giảm áp", sai_loai_mach),
    ("Lấy tỉ lệ thời gian ngắt làm tỉ lệ thời gian đóng", sai_phan_bu),
]
