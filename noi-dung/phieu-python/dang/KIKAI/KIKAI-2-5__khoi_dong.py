from math import sqrt
from khung import buoc, ket_qua

ID = "KIKAI-2-5.khoi_dong"
MUC = "KIKAI-2-5"
TEN = "Khởi động Y–Δ và biến áp tự ngẫu"
SAI_SO = 0.001
GOLDEN = [(dict(q="ratio", kind="star"), 1/3, "KIKAI_JP p.114 例題23 (5)")]
# p.113 例題22 giải thích tỉ số 1/a² của khởi động tự ngẫu.
# Phần này không có phương án số với nấc cụ thể; mẫu Y–Δ là chuẩn số của dạng.


def tao(rng):
    q = rng.choice(("i", "torque"))
    return dict(q=q, kind=rng.choice(("star", "auto")), tap=rng.randint(55, 80)/100,
                base=rng.randrange(45, 601, 5))


def giai(p):
    kind, q = p["kind"], p["q"]
    if kind == "star":
        k = 1/sqrt(3)
        step = buoc("Áp pha khi đấu Y so với Δ (GOC-08)", "k = 1/√3", k)
        factor = buoc("Dòng dây và mô-men đều giảm còn một phần ba", "r = (1/√3)²", k*k)
    else:
        k = p["tap"]
        step = buoc("Đổi tỉ số áp từ nấc đã cho", f"a = 1/{k}", 1/k)
        if q == "i":
            explanation = "Dòng động cơ nhân k và khi quy về lưới nhân thêm k"
        else:
            explanation = "Mô-men tỉ lệ bình phương điện áp"
        factor = buoc(explanation + " (KIKAI_JP p.113 例題22)", f"r = 1/a² = {k}²", k*k)
    ratio = k*k
    if q == "ratio":
        return ket_qua(ratio, "", step, factor)
    base = p["base"]
    unit = "A" if q == "i" else "N·m"
    return ket_qua(base*ratio, unit, step, factor,
                   buoc("Nhân với giá trị khi khởi động trực tiếp", f"{base} × {ratio:.5g}", base*ratio, unit))


def de(p):
    q, kind = p["q"], p["kind"]
    ja = "三相かご形誘導電動機がある。"
    vi = "Xét một động cơ cảm ứng ba pha rotor lồng sóc."
    if kind == "star":
        ja += "通常は Δ 結線で運転し，Y–Δ 始動では始動時に Y 結線とする。"
        vi += " Vận hành nối Δ, lúc khởi động Y–Δ thì nối Y."
    else:
        tap = 100*p["tap"]
        ja += f"理想単巻変圧器の {tap:.3g} % タップで始動する。始動時の電流は電動機端子電圧に比例するものとする。"
        vi += f" Dùng biến áp tự ngẫu lý tưởng nấc {tap:.3g}%. Giả sử dòng động cơ lúc khởi động tỉ lệ điện áp đầu cực."
    if q == "ratio":
        return dict(ja=ja+"Y 始動時の線電流の Δ 直接始動時に対する比",
                    vi=vi+" Tính tỉ số dòng dây khởi động Y so với khởi động trực tiếp Δ.")
    base = p["base"]
    a, b, unit = ("電源側の始動線電流", "dòng dây khởi động phía lưới", "A") if q == "i" else ("始動トルク", "mô-men khởi động", "N·m")
    direct = "Δ 直接始動時" if kind == "star" else "全電圧で直接始動した場合"
    return dict(ja=ja+f"{direct}の{a}が {base} {unit} であるとき，上記の方法で始動した場合の{a}",
                vi=vi+f" Khi khởi động trực tiếp, {b} là {base} {unit}. Tính {b} với phương pháp đã nêu.")


LOI_SAI = [("Chỉ nhân tỉ số điện áp một lần",
            lambda p: p.get("base", 1)*(1/sqrt(3) if p["kind"] == "star" else p["tap"]))]
