"""Biểu thức số của hợp đồng §3c. Không thực thi mã Python của bài."""
import ast
import cmath
import math
import operator
import re


FUNCTIONS = {name: getattr(math, name) for name in
             "sqrt sin cos tan asin acos atan atan2 degrees radians exp log log10".split()}
FUNCTIONS.update(abs=abs, round=round, min=min, max=max, phase=cmath.phase,
                 polar=cmath.polar, rect=cmath.rect, conj=lambda z: z.conjugate())
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
       ast.Div: operator.truediv, ast.Pow: operator.pow, ast.Mod: operator.mod,
       ast.FloorDiv: operator.floordiv}
GREEK = sorted("alpha beta gamma delta epsilon eta theta lambda mu rho sigma tau "
               "phi Phi omega Omega".split(), key=len, reverse=True)
# Độ ưu tiên để biết khi nào cần ngoặc: cộng/trừ 1, nhân/chia 2, dấu 3, lũy thừa 4, còn lại 5.
PREC = {ast.Add: 1, ast.Sub: 1, ast.Mult: 2, ast.Div: 2, ast.FloorDiv: 2, ast.Mod: 2, ast.Pow: 4}


def evaluate(source, variables):
    def visit(node):
        if isinstance(node, ast.Constant) and type(node.value) in (int, float, complex):
            return node.value
        if isinstance(node, ast.Name):
            if node.id not in variables:
                raise ValueError(f"biến chưa có: {node.id}")
            return variables[node.id]
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.USub, ast.UAdd)):
            value = visit(node.operand)
            return -value if isinstance(node.op, ast.USub) else +value
        if isinstance(node, ast.BinOp) and type(node.op) in OPS:
            left, right = visit(node.left), visit(node.right)
            if not all(isinstance(v, (int, float, complex)) for v in (left, right)):
                raise ValueError("toán hạng phải là số")
            if isinstance(node.op, ast.Pow) and abs(right) > 4096:
                raise ValueError("số mũ quá lớn")
            result = OPS[type(node.op)](left, right)
            if isinstance(result, int) and result.bit_length() > 16384:
                raise ValueError("kết quả quá lớn")
            return result
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if node.func.id in FUNCTIONS and not node.keywords:
                return FUNCTIONS[node.func.id](*(visit(arg) for arg in node.args))
        if isinstance(node, ast.Subscript):
            pair, index = visit(node.value), visit(node.slice)
            if isinstance(pair, tuple) and type(index) is int and index in (0, 1):
                return pair[index]
        raise ValueError("biểu thức hoặc hàm ngoài danh sách cho phép")

    result = visit(ast.parse(source.strip(), mode="eval").body)
    values = result if isinstance(result, tuple) else (result,)
    if not all(cmath.isfinite(value) for value in values):
        raise ValueError("kết quả không hữu hạn")
    return result


def display_name(name):
    """Tên biến dạng KaTeX: R1 → R_{1}, Phim60 → \\Phi_{m60}, ti_le → \\text{ti le}."""
    for greek in GREEK:
        if name.startswith(greek):
            base, rest = "\\" + greek, name[len(greek):]
            break
    else:
        if re.match(r"[a-z]{2}", name):
            return r"\text{" + name.replace("_", " ") + "}"
        base, rest = name[0], name[1:]
    sub = rest.lstrip("_").replace("_", ",")
    return base + "_{" + sub + "}" if sub else base


def _sci(value):
    mantissa, exponent = format(value, ".3e").split("e")
    mantissa = mantissa.rstrip("0").rstrip(".")
    return f"{mantissa} \\times 10^{{{int(exponent)}}}"


def math_number(value):
    """Số dạng KaTeX, 4 chữ số có nghĩa, bỏ số 0 cuối; |x| ≥ 10⁴ hoặc < 10⁻³ thì dùng 10^{n}."""
    if isinstance(value, tuple):
        return r"\left(" + ", ".join(math_number(x) for x in value) + r"\right)"
    if isinstance(value, complex):
        if value.imag == 0:
            return math_number(value.real)
        sign = "-" if value.imag < 0 else "+"
        imag = r"\mathrm{j}" + math_number(abs(value.imag))
        if value.real == 0:
            return ("-" if value.imag < 0 else "") + imag
        return f"{math_number(value.real)} {sign} {imag}"
    if value == 0:
        return "0"
    if abs(value) >= 1e4 or abs(value) < 1e-3:
        return _sci(value)
    text = format(value, ".4g")
    return _sci(value) if "e" in text else text


def number(value, fmt=None):
    """Không có fmt: dạng KaTeX (math_number). Có fmt (vd .2f): chuỗi thường đúng như cũ."""
    if fmt is None:
        return math_number(value)
    if any(int(n) > 256 for n in re.findall(r"\d+", fmt)) or len(fmt) > 32:
        raise ValueError("định dạng số quá dài")
    if isinstance(value, tuple):
        return "(" + ", ".join(number(x, fmt) for x in value) + ")"
    if isinstance(value, complex):
        sign = "+" if value.imag >= 0 else "−"
        return f"{number(value.real, fmt)} {sign} j{number(abs(value.imag), fmt)}"
    return format(value, fmt)


def _wrap(text):
    return r"\left(" + text + r"\right)"


def _prec(node):
    if isinstance(node, ast.BinOp):
        return PREC[type(node.op)]
    if isinstance(node, ast.UnaryOp):
        return 3
    return 5


def pretty(node):
    """KaTeX cho biểu thức. Chỉ thêm ngoặc khi cần theo độ ưu tiên toán tử."""
    if isinstance(node, ast.Name):
        return r"\pi" if node.id == "pi" else display_name(node.id)
    if isinstance(node, ast.Constant):
        if type(node.value) in (int, float, complex):
            return math_number(node.value)
        return ast.unparse(node)
    if isinstance(node, ast.Call):
        args = ", ".join(pretty(x) for x in node.args)
        if node.func.id == "sqrt":
            return r"\sqrt{" + args + "}"
        return r"\operatorname{" + node.func.id + r"}\left(" + args + r"\right)"
    if isinstance(node, ast.Subscript):
        base = pretty(node.value)
        if _prec(node.value) < 5 or isinstance(node.value, ast.Call):
            base = _wrap(base)
        return base + "_{" + pretty(node.slice) + "}"
    if isinstance(node, ast.UnaryOp):
        arg = pretty(node.operand)
        if _prec(node.operand) < 3:
            arg = _wrap(arg)
        return ("-" if isinstance(node.op, ast.USub) else "+") + arg
    if isinstance(node.op, ast.Div):
        return r"\frac{" + pretty(node.left) + "}{" + pretty(node.right) + "}"
    p = PREC[type(node.op)]
    left, right = pretty(node.left), pretty(node.right)
    if isinstance(node.op, ast.Pow):
        if _prec(node.left) <= 4:
            left = _wrap(left)
        return left + "^{" + right + "}"
    if _prec(node.left) < p:
        left = _wrap(left)
    if _prec(node.right) < p or (_prec(node.right) == p and not isinstance(node.op, (ast.Add, ast.Mult))):
        right = _wrap(right)
    symbols = {ast.Add: "+", ast.Sub: "-", ast.Mult: r"\cdot ",
               ast.FloorDiv: r"\mathbin{//}", ast.Mod: r"\bmod "}
    return left + symbols[type(node.op)] + right


def assignment(line, variables):
    """Trả về [tên KaTeX, biểu thức KaTeX, kết quả KaTeX, ghi chú, có phải hằng số không]."""
    code, _, note = line.partition("#")
    target, sep, expr = code.partition("=")
    target = target.strip()
    if not sep or not target.isidentifier() or target.startswith("__") or target in FUNCTIONS:
        raise ValueError("cần dòng tên = biểu_thức")
    value = evaluate(expr, variables)
    variables[target] = value
    note = note.strip()
    if note.startswith("="):
        expected, _, note = note[1:].partition("#")
        parts = re.split(r"\s*±\s*", expected.strip())
        reference = complex(parts[0].strip())
        tolerance = 0.005 * abs(reference) if len(parts) == 1 else float(parts[1])
        if len(parts) > 2 or not cmath.isfinite(reference) or not math.isfinite(tolerance) or tolerance < 0:
            raise ValueError("giá trị kỳ vọng hoặc sai số không hợp lệ")
        if abs(value - reference) > tolerance and not math.isclose(abs(value-reference), tolerance, rel_tol=1e-13):
            raise ValueError(f"tính được {number(value, '.4g')}, ghi {expected.strip()}")
    node = ast.parse(expr.strip(), mode="eval").body
    constant = isinstance(node, ast.Constant) or (
        isinstance(node, ast.UnaryOp) and isinstance(node.operand, ast.Constant))
    return [display_name(target), pretty(node), math_number(value), note.strip(), constant]
