from math import sqrt
from khung import buoc, ket_qua

ID = "KIKAI-4-1.dong_bo_va_suc_dien_dong"
MUC = "KIKAI-4-1"
TEN = "Số cực, tốc độ đồng bộ và sức điện động không tải"
SAI_SO = 0.001
GOLDEN = [
    (dict(q="emf", poles=12, n=500, phi=0.12, turns=250, kw=0.94), 10840, "KIKAI_JP p.167 例題1"),
    (dict(q="parallel", n=600, poles=12, poles2=8), 900, "KIKAI_JP p.196 練習問題3 (4)"),
]
# Câu hỏi "tìm số cực" bị bỏ: khung bù phương án bằng hệ số nhân nên sinh số cực lẻ hoặc thập phân.


def tao(rng):
    f, poles = rng.choice((50, 60)), rng.choice((2, 4, 6, 8, 10, 12))
    n = 120*f//poles
    if rng.choice((False, True)):
        poles2 = rng.choice([k for k in (2, 4, 6, 8, 10, 12) if k != poles])
        return dict(q="parallel", poles=poles, n=n, poles2=poles2)
    kw = rng.choice((0.9, 0.92, 0.94, 0.96))
    turns = rng.randrange(100, 301, 25)
    line = rng.choice((3300, 6600, 11000, 22000))
    phi = round(line/(sqrt(3)*4.44*f*turns*kw), 4)
    return dict(q="emf", poles=poles, n=n, phi=phi, turns=turns, kw=kw)


def giai(p):
    q, n = p["q"], p["n"]
    poles = p["poles"]
    f = poles*n/120
    step = buoc("Tần số ứng với tốc độ quay", f"f = pN/120 = {poles} × {n}/120", f, "Hz")
    if q == "parallel":
        speed = 120*f/p["poles2"]
        return ket_qua(speed, "min⁻¹", step,
                       buoc("Hai máy song song cùng tần số", f"N₂ = 120 × {f:g}/{p['poles2']}", speed, "min⁻¹"))
    turns, phi, kw = p["turns"], p["phi"], p["kw"]
    e = 4.44*kw*f*turns*phi
    return ket_qua(sqrt(3)*e, "V", step,
                   buoc("Sức điện động pha (GOC-04)", f"Eₚ = 4.44k_wfN_wΦ = 4.44 × {kw} × {f:g} × {turns} × {phi}", e, "V"),
                   buoc("Đổi sang điện áp dây khi nối Y (GOC-08)", f"E_d = √3 × {e:.6g}", sqrt(3)*e, "V"))


def de(p):
    q, n = p["q"], p["n"]
    poles = p["poles"]
    if q == "parallel":
        return dict(ja=f"{poles} 極の同期発電機が {n} min⁻¹ で運転している。これと並行運転する {p['poles2']} 極の同期発電機の回転速度",
                    vi=f"Máy {poles} cực quay {n} vòng/phút. Tính tốc độ của máy {p['poles2']} cực khi chạy song song.")
    turns, phi, kw = p["turns"], p["phi"], p["kw"]
    return dict(ja=f"Y 結線の {poles} 極三相同期発電機を {n} min⁻¹ で運転する。1 極当たりの磁束は {phi} Wb，"
                   f"1 相の直列巻数は {turns}，巻線係数は {kw} であり，空隙磁束密度は正弦波とする。無負荷誘導起電力の線間値",
                vi=f"Máy phát đồng bộ ba pha nối Y, {poles} cực, quay {n} vòng/phút. Φ mỗi cực {phi} Wb, "
                   f"{turns} vòng nối tiếp mỗi pha, k_w = {kw}, mật độ từ thông khe hở hình sin. Tính sức điện động dây không tải.")


def sai_so_cuc(p):
    return giai(p)["dap_an"]/2


def sai_dien_ap(p):
    if p["q"] == "emf":
        return giai(p)["dap_an"]/sqrt(3)
    return p["n"]  # Quên tính lại tốc độ, lấy tốc độ máy thứ nhất.


LOI_SAI = [
    ("Dùng số đôi cực thay cho số cực hoặc chỉ lấy nửa tần số", sai_so_cuc),
    ("Nhầm điện áp dây với pha, hoặc quên tính lại tốc độ máy song song", sai_dien_ap),
]
