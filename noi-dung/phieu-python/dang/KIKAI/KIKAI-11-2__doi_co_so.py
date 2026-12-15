from itertools import combinations

from khung import buoc, cach_nhau, ket_qua

ID = "KIKAI-11-2.doi_co_so"
MUC = "KIKAI-11-2"
TEN = "Đổi cơ số, bù 2 và phép logic trên số nhị phân"
SAI_SO = 0.001
GOLDEN = [
    # 例題13 (ア): (9C4)16 = 2500.
    (dict(q="to_dec", s="9C4"), 2500, "KIKAI_JP p.437 例題13 (ア)"),
    # 例題13 (オ): bù 2 của +625 = (271)16 trong 12 bit là (D8F)16 = 3471 (đề bài 12 bit, dạng này dùng 8 bit).
    (dict(q="twos", n=12, x=625), 3471, "KIKAI_JP p.437 例題13 (オ)"),
    # 例題14: A = (11000011)2, B = (10100101)2.
    (dict(q="and", a=0b11000011, b=0b10100101), 129, "KIKAI_JP p.438 例題14 (ア): (81)16 = (129)10"),
    (dict(q="or", a=0b11000011, b=0b10100101), 231, "KIKAI_JP p.438 例題14 (イ): (E7)16 = (231)10"),
    (dict(q="xor", a=0b11000011, b=0b10100101), 102, "KIKAI_JP p.438 例題14 (ウ): (66)16 = (102)10"),
    (dict(q="nand", a=0b11000011, b=0b10100101), 126, "KIKAI_JP p.438 例題14 (エ): (7E)16 = (126)10"),
]

SYM = {"and": "AND", "or": "OR", "xor": "XOR", "nand": "NAND"}
TEN_PHEP = {"and": "論理積(AND)", "or": "論理和(OR)", "xor": "排他的論理和(EX-OR)", "nand": "否定的論理積(NAND)"}


def _gia_tri_bit(p):
    a, b = p["a"], p["b"]
    return {"and": a & b, "or": a | b, "xor": a ^ b, "nand": 255 - (a & b)}


def _phuong_an_nhieu(p):
    """Bốn phương án nhiễu nguyên, đều là lỗi hay gặp của người học."""
    q = p["q"]
    if q == "to_dec":
        s = p["s"]
        v = int(s, 16)
        d2 = int(s[0], 16)
        return [v - d2*240,   # quên trọng số 256 của chữ số hàng cao (dùng 16)
                v//16,        # bỏ chữ số cuối
                v*16,         # thêm một số 0 thừa
                v + 256]      # cộng nhầm trọng số 256
    if q == "twos":
        n, x = p.get("n", 8), p["x"]
        half, full = 1 << (n - 1), 1 << n
        ans = full - x
        return [x,                  # không đổi dấu
                ans ^ half,         # đảo bit dấu
                full - 2*x,         # lấy bù sai
                half + x]           # nhầm bit dấu
    values = _gia_tri_bit(p)
    others = [v for k, v in values.items() if k != q]
    return others + [p["a"] & (255 - p["b"])]  # thêm: A AND (NOT B)


def _du_xa(p):
    values = [giai(p)["dap_an"]] + _phuong_an_nhieu(p)
    return all(cach_nhau(a, b) > 0.05 for a, b in combinations(values, 2))


def tao(rng):
    while True:
        q = rng.choice(("to_dec", "and", "or", "xor", "nand", "twos"))
        if q == "to_dec":
            p = dict(q=q, s=format(rng.randrange(256, 4096), "X"))
        elif q == "twos":
            p = dict(q=q, n=8, x=rng.randrange(1, 128))
        else:
            p = dict(q=q, a=rng.randrange(0, 256), b=rng.randrange(0, 256))
        if _du_xa(p):
            return p


def giai(p):
    q = p["q"]
    if q == "to_dec":
        s = p["s"]
        v = int(s, 16)
        d0, d1, d2 = (int(c, 16) for c in s)
        return ket_qua(v, "",
                       buoc("Đổi sang thập phân theo trọng số lũy thừa của 16",
                            f"({s})16 = {d0} × 16² + {d1} × 16 + {d2}", v, ""))
    if q == "twos":
        n, x = p.get("n", 8), p["x"]
        code = (1 << n) - x
        return ket_qua(code, "",
                       buoc(f"Biểu diễn nhị phân của {x} trong {n} bit", f"{x} = ({x:0{n}b})2", x, ""),
                       buoc("Bù 2 = (đảo bit) + 1, tức 2ⁿ − x",
                            f"{1 << n} − {x} = ({code:0{n}b})2", code, ""))
    a, b = p["a"], p["b"]
    v = _gia_tri_bit(p)[q]
    return ket_qua(v, "",
                   buoc(f"Phép {SYM[q]} theo từng bit (không cộng số học)",
                        f"({a:08b})2 {SYM[q]} ({b:08b})2 = ({v:08b})2", v, ""))


def de(p):
    q = p["q"]
    if q == "to_dec":
        s = p["s"]
        return dict(ja=f"16進数 ({s})16 を10進数で表したもの",
                    vi=f"Đổi số thập lục phân ({s})16 sang thập phân.")
    if q == "twos":
        n, x = p.get("n", 8), p["x"]
        return dict(ja=f"{n} ビットの2の補数表現で −{x} を表したビットパターンを，符号なし10進数で表したもの",
                    vi=f"Mã bù hai {n} bit của −{x}, đọc theo số nguyên không dấu (thập phân).")
    a, b = p["a"], p["b"]
    return dict(ja=f"2進数 A = ({a:08b})2，B = ({b:08b})2 について，A と B のビットごとの{TEN_PHEP[q]}の結果を10進数で表したもの",
                vi=f"Cho A = ({a:08b})2 và B = ({b:08b})2 (8 bit). Tính A {SYM[q]} B theo từng bit, rồi đổi kết quả sang thập phân.")


LOI_SAI = [
    ("Nhầm chữ số hàng cao khi đổi cơ số, hoặc phép logic/bù 2 sai", lambda p: _phuong_an_nhieu(p)[0]),
    ("Bỏ chữ số cuối, đảo bit dấu, hoặc phép logic khác", lambda p: _phuong_an_nhieu(p)[1]),
    ("Thêm số 0 thừa, lấy bù sai, hoặc phép logic khác", lambda p: _phuong_an_nhieu(p)[2]),
    ("Cộng nhầm trọng số, hoặc phép logic khác", lambda p: _phuong_an_nhieu(p)[3]),
]
