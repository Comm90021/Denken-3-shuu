"""Tiền xử lý bài giảng cho scripts/dung-ghi-chu.mjs (chạy: py -I -X utf8).

Vì sao dùng Python: khối calc và {{biểu_thức}} trong bài được kiểm bằng đúng
calc.py của bộ dựng PDF cũ (noi-dung/dung-pdf-cu/calc.py), nên số và công thức
TeX ra giống hệt bản cũ. Đầu ra: JSON trên stdout, mỗi bài một phần tử
  {id, meta, body, calcs, errors}
body đã thay {{...}}; [[link]] và ảnh để nguyên cho phía Node xử lý.
Đồng thời chạy các script vẽ hình trong noi-dung/ghi-chu/hinh/*.py ra .svg.
"""
import json
import math
import os
import re
import runpy
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CU = ROOT / "noi-dung" / "dung-pdf-cu"
GHI = ROOT / "noi-dung" / "ghi-chu"
sys.path.insert(0, str(CU))  # py -I không thêm thư mục của script.
from calc import assignment, evaluate, number  # noqa: E402

FIELDS = "id tieu_de ja sach can_truoc goc muc".split()


def doc(path):
    les = {"id": path.stem, "meta": {}, "errors": [], "body": []}
    lines = path.read_text("utf-8-sig").splitlines()
    if not lines or lines[0] != "---" or "---" not in lines[1:]:
        les["errors"].append([1, "thiếu dấu --- của front matter"])
        return les, 1
    end = lines.index("---", 1)
    for row in lines[1:end]:
        key, _, value = row.partition(":")
        les["meta"][key.strip()] = value.strip()
    for k in FIELDS:
        les["meta"].setdefault(k, "")
    if les["meta"]["id"] != path.stem:
        les["errors"].append([2, "id phải trùng tên file"])
    les["body"] = lines[end + 1:]
    return les, end + 2


def ve_hinh():
    os.environ["MPLBACKEND"] = "Agg"
    os.environ["MPLCONFIGDIR"] = str(Path(tempfile.gettempdir()) / "mpl-ghi-chu")
    sys.path.insert(0, str(CU))
    for script in sorted((GHI / "hinh").glob("*.py")):
        out = script.with_suffix(".svg")
        runpy.run_path(str(script), init_globals={"OUT": out})
        if not out.is_file() or not out.stat().st_size:
            raise ValueError(f"{script.name} chưa xuất SVG")


def xu_ly(path):
    les, first = doc(path)
    env = {"pi": math.pi, "e": math.e}
    calcs, rendered, prose = {}, [], []
    fence, start, calc = "", 0, False
    for i, row in enumerate(les["body"]):
        line = first + i
        rendered.append(row)
        if fence:
            if re.fullmatch(r" {0,3}" + fence[0] + "{" + str(len(fence)) + r",}[ \t]*", row):
                fence = ""
            elif calc and row.strip() and not row.lstrip().startswith("#"):
                try:
                    calcs[start].append(assignment(row.strip(), env))
                except (ArithmeticError, ValueError, TypeError, SyntaxError, RecursionError, IndexError) as err:
                    les["errors"].append([line, str(err)])
            continue
        m = re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$", row)
        if m:
            fence, start, calc = m[1], i, m[2].strip() == "calc"
            if calc:
                calcs[start] = []
            continue
        prose.append((i, env.copy() if "{{" in row else {}))
    for i, previous in prose:
        row, line = les["body"][i], first + i

        def sub(m):
            try:
                expr, _, fmt = m["expr"].partition(":")
                value = evaluate(expr, env | previous)
                return number(value, fmt) if fmt else f"${number(value)}$"
            except Exception as err:  # noqa: BLE001
                les["errors"].append([line, str(err)])
                return m[0]

        rendered[i] = re.sub(r"\{\{(?P<expr>[^{}]*?)\}\}", sub, row)
    les["first"] = first
    les["calcs"] = {str(k): v for k, v in calcs.items()}
    les["body"] = "\n".join(rendered)
    return les


def main():
    ve_hinh()
    out = [xu_ly(p) for sub in ("GOC", "KIKAI") for p in sorted((GHI / sub).glob("*.md"))]
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stdout.write(json.dumps(out, ensure_ascii=False))


main()
