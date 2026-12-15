"""Hợp đồng dạng bài, chọn dạng và tạo phương án trắc nghiệm."""

import importlib.util
import math
import re
from pathlib import Path


DANG = Path(__file__).resolve().parent / "dang"


def so_dep(value, chu_so=3):
    """Làm tròn về hai hoặc ba chữ số có nghĩa."""
    if chu_so not in (2, 3):
        raise ValueError("Số chữ số có nghĩa phải là 2 hoặc 3")
    return float(format(value, f".{chu_so}g"))


def _co_dinh(value, chu_so):
    """Làm tròn về chu_so chữ số có nghĩa, viết dạng thường (3700, 96.7, 0.0123)."""
    exp = math.floor(math.log10(abs(value)))
    rounded = round(value, chu_so - 1 - exp)
    exp = math.floor(math.log10(abs(rounded))) if rounded else exp
    text = f"{rounded:.{max(0, chu_so - 1 - exp)}f}"
    return text.rstrip("0").rstrip(".") if "." in text else text


def dinh_dang(value, don_vi="", chu_so=5):
    if isinstance(value, str):
        number = value
    elif value and 1e-4 <= abs(value) < 1e9:
        number = _co_dinh(value, chu_so)
    else:
        number = format(value if value else 0, f".{chu_so}g")
        if "e" in number:
            mantissa, exponent = number.split("e")
            superscript = str(int(exponent)).translate(str.maketrans("-0123456789", "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"))
            number = f"{mantissa} × 10{superscript}"
    return f"{number} {don_vi}" if don_vi else number


def buoc(ten, cong_thuc, gia_tri, don_vi=""):
    return f"{ten}. {cong_thuc} = {dinh_dang(gia_tri, don_vi)}."


def ket_qua(dap_an, don_vi, *cac_buoc):
    return {"dap_an": dap_an, "don_vi": don_vi, "buoc": list(cac_buoc)}


def kiem_hop_dong(dang, path):
    def require(condition, detail):
        if not condition:
            raise ValueError(f"{path}: {detail}")

    for key in ("ID", "MUC", "TEN", "tao", "giai", "de", "GOLDEN", "SAI_SO"):
        require(hasattr(dang, key), f"thiếu {key}")
    muc, _, slug = path.stem.partition("__")
    require(bool(re.fullmatch(r"[A-Z]+-\d+(?:-(?:\d+|LT))?", muc)), "mã mục trong tên file sai")
    require(muc.split("-")[0] == path.parent.name, "mã môn không khớp thư mục")
    require(bool(re.fullmatch(r"[a-z0-9]+(?:[-_][a-z0-9]+)*", slug)), "slug trong tên file sai")
    require(dang.MUC == muc and dang.ID == f"{muc}.{slug}", "ID/MUC không khớp tên file")
    require(isinstance(dang.TEN, str) and bool(dang.TEN.strip()), "TEN trống")
    require(all(callable(getattr(dang, key)) for key in ("tao", "giai", "de")), "tao/giai/de phải là hàm")
    require(type(dang.SAI_SO) in (int, float) and math.isfinite(dang.SAI_SO)
            and 0 <= dang.SAI_SO < 1, "SAI_SO phải thuộc [0, 1)")
    require(isinstance(dang.GOLDEN, (list, tuple)) and bool(dang.GOLDEN), "GOLDEN trống")
    for row in dang.GOLDEN:
        require(isinstance(row, (list, tuple)) and len(row) == 3, "sai cấu trúc GOLDEN")
        params, expected, source = row
        valid_answer = ((isinstance(expected, str) and bool(expected.strip()))
                        or (type(expected) in (int, float) and math.isfinite(expected)))
        require(isinstance(params, dict) and valid_answer and isinstance(source, str)
                and bool(source.strip()), "GOLDEN thiếu tham số, đáp án hoặc nguồn")
    errors = getattr(dang, "LOI_SAI", ())
    require(isinstance(errors, (list, tuple)), "sai cấu trúc LOI_SAI")
    for row in errors:
        require(isinstance(row, (list, tuple)) and len(row) == 2
                and isinstance(row[0], str) and bool(row[0].strip()) and callable(row[1]),
                "mỗi LOI_SAI cần có mô tả và hàm")


def nap_dang(folder=DANG):
    found = {}
    for path in sorted(folder.glob("*/*.py")):
        if path.name.startswith("_"):
            continue
        spec = importlib.util.spec_from_file_location(path.stem, path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        kiem_hop_dong(module, path)
        if module.ID in found:
            raise ValueError(f"ID trùng: {module.ID}")
        found[module.ID] = module
    return list(found.values())


def chon_dang(danh_sach, *, muc=None, chuong=None):
    if (muc is None) == (chuong is None):
        raise ValueError("Chọn đúng một mã mục hoặc chương")
    if muc is not None:
        matches = [dang for dang in danh_sach if dang.MUC == muc]
    else:
        matches = [dang for dang in danh_sach if dang.MUC.startswith(chuong + "-")
                   or chuong == "GOC" and dang.MUC.startswith("GOC-")]
    if not matches:
        raise ValueError(f"Không có dạng bài cho {muc or chuong}")
    return matches


def cach_nhau(a, b):
    """Khoảng cách tương đối theo số có độ lớn lớn hơn."""
    scale = max(abs(a), abs(b))
    return abs(a - b) / scale if scale else 0.0


def phan_tram_lon(answer, don_vi):
    """Đại lượng phần trăm có đáp án > 50 (hiệu suất, η…)."""
    return don_vi == "%" and answer > 50


def chon5(dang, params, answer, rng, *, don_vi=""):
    """Trả về các phương án và vị trí đáp án đúng, đánh số từ 1."""
    if isinstance(answer, str) or not math.isfinite(answer):
        raise ValueError(f"{dang.ID}: trắc nghiệm cần đáp án số hữu hạn")
    lon = phan_tram_lon(answer, don_vi)
    options = [answer]
    candidates = [func(params) for _, func in getattr(dang, "LOI_SAI", ())]
    if lon:
        # Phần trăm lớn: nhiễu cách đáp án vài điểm phần trăm tuyệt đối.
        candidates.extend(answer + sign*step for step in (0.4, 0.8, 1.2, 1.6, 2.0) for sign in (1, -1))
    else:
        candidates.extend(answer * factor for factor in (0.8, 1.25, 0.64, 1.56, 0.91, 1.1, 0.5, 2))
    if answer == 0:
        candidates.extend((0.1, -0.1, 0.2, -0.2))
    for candidate in candidates:
        if not math.isfinite(candidate):
            continue
        if lon:
            if not 0 < candidate < 100:
                continue
            far = all(abs(candidate - old) >= 0.3 for old in options)
        else:
            if don_vi == "%" and 0 < answer <= 100 and not 0 < candidate <= 100:
                continue
            # So sánh cả giá trị sẽ thực sự hiện trên phiếu.
            shown = float(format(candidate, ".5g"))
            far = all(cach_nhau(candidate, old) > 0.03 and
                      cach_nhau(shown, float(format(old, ".5g"))) > 0.03 for old in options)
        if far:
            options.append(candidate)
        if len(options) == 5:
            rng.shuffle(options)
            return options, options.index(answer) + 1
    raise ValueError(f"{dang.ID}: không đủ 5 phương án cách nhau đủ xa")


def chu_so_phieu(options, don_vi=""):
    """Số chữ số có nghĩa để hiện phương án: 3; nếu trùng thì 4; vẫn trùng thì 5 cho cả năm."""
    for digits in (3, 4):
        if len({dinh_dang(value, don_vi, digits) for value in options}) == len(options):
            return digits
    return 5
