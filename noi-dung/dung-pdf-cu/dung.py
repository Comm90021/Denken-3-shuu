"""Dựng bài Điện nghiệm từ thư mục dự án. Xem --help để chọn phạm vi."""
import argparse
import difflib
import json
import math
import os
import re
import runpy
import subprocess
import sys
import tempfile
import time
import unicodedata
from collections import defaultdict
from dataclasses import dataclass, field
from html import escape
from pathlib import Path
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # py -I không thêm thư mục của script.
from calc import assignment, evaluate, number

SUBJECTS = ("GOC", "KIKAI", "RIRON", "DENRYOKU", "HOUKI")
BOOK_ID = r"(KIKAI|RIRON|DENRYOKU|HOUKI)-([1-9]\d*)(?:-(?:[1-9]\d*|LT))?"
FIELDS = "id tieu_de ja sach can_truoc goc muc".split()
FULL = ["1. Ý chính", "2. Suy ra từ gốc", "3. Hình dung", "4. Ví dụ mẫu",
        "5. Chỗ hay sai", "6. Tự kiểm", "7. Thuật ngữ đề thi", "8. Lên 2種/1種",
        "Đáp án tự kiểm"]
SHORT = [FULL[0], "Tóm tắt để thi", FULL[4], FULL[6]]
BOOKS = Path("D:/10_Hoc_tap/denken/file dịch sách mới")
EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")


def natural(value):
    return [int(s) if s.isdigit() else s for s in re.split(r"(\d+)", value)]


def codes(value):
    return [s.strip() for s in value.split(",") if s.strip() not in ("", "-", "—")]


def md_text(value):
    return re.sub(r"([\\\[\]*_`$])", r"\\\1", value)


@dataclass
class Lesson:
    path: Path
    meta: dict = field(default_factory=dict)
    lines: dict = field(default_factory=dict)
    problems: list = field(default_factory=list)
    body: list = field(default_factory=list)
    first: int = 1
    html: str = ""

    @property
    def id(self):
        return self.path.stem

    @classmethod
    def read(cls, path):
        lesson = cls(path)
        try:
            lines = path.read_text("utf-8-sig").splitlines()
            if not lines or lines[0] != "---" or "---" not in lines[1:]:
                raise ValueError("thiếu dấu --- của front matter")
            end = lines.index("---", 1)
            for i, row in enumerate(lines[1:end], 2):
                key, sep, value = row.partition(":")
                key = key.strip()
                if not sep or key in lesson.meta:
                    lesson.problems.append((i, "khóa trùng hoặc dòng thiếu dấu :"))
                lesson.meta[key] = value.strip()
                lesson.lines[key] = i
            for key in FIELDS:
                if key not in lesson.meta or (key in ("id", "tieu_de", "ja", "muc") and not lesson.meta[key]):
                    lesson.problems.append((lesson.lines.get(key, 1), f"thiếu {key}"))
                lesson.meta.setdefault(key, "")
            if lesson.meta["id"] != path.stem:
                lesson.problems.append((lesson.lines.get("id", 1), "id phải trùng tên file"))
            if lesson.meta["muc"] not in ("A", "B", "C"):
                lesson.problems.append((lesson.lines.get("muc", 1), "muc phải là A/B/C"))
            lesson.body, lesson.first = lines[end+1:], end+2
        except (OSError, ValueError) as err:
            lesson.problems.append((1, str(err)))
        return lesson


class Builder:
    def __init__(self, root, cache):
        self.root, self.cache = root, cache
        self.notes = root / "ghi_chu_md"
        self.errors, self.warnings = [], []
        self.lessons, self.chapters, self.entries, self.tocs = {}, {}, {}, set()
        for mon in SUBJECTS:
            for path in sorted((self.notes / mon).glob("*.md")):
                self.lessons[path.stem] = Lesson.read(path)
            path = root / "nguon" / mon / "muc_luc.json"
            if not path.exists():
                continue
            try:
                data = json.loads(path.read_text("utf-8-sig"))
                for ch in data["chuong"]:
                    items = list(ch["muc"])
                    if ch.get("luyen_tap"):
                        items.append({"ja": "練習問題", **ch["luyen_tap"]})
                    self.chapters[ch["id"]] = (ch["ja"], items)
                    for item in [ch, *items]:
                        self.entries[item["id"]] = item
                self.tocs.add(mon)
            except (OSError, ValueError, KeyError, TypeError) as err:
                self.errors.append(f"{path}:{getattr(err, 'lineno', 1)}: {err}")

    def filename(self, group):
        if group == "GOC":
            return "GOC_nen_tang.pdf"
        mon, n = group.split("-")
        title = self.chapters.get(group, (f"第{n}章", []))[0]
        safe = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", title).rstrip(". ")
        return f"{mon}_ch{int(n):02}_{safe}.pdf"

    def ref(self, code, lesson, line, local):
        other = self.lessons.get(code)
        if other:
            title = other.meta.get("tieu_de", code)
            group = group_of(code)
            url = "#" + code if code in local else (
                (self.root / "HOC" / code.split("-")[0] / self.filename(group)).as_uri()
                + "#nameddest=" + quote(code))
            return f"[{md_text(code + ' · ' + title)}](<{url}>)"
        if code in self.entries:
            return md_text(f"{code} · {self.entries[code]['ja']} (chưa có bài)")
        match = re.fullmatch(BOOK_ID, code)
        if match and match[1] not in self.tocs:
            self.warnings.append(f"{lesson.path}:{line}: cảnh báo: chưa có mục lục để tra {code}")
            return md_text(code + " (chưa có bài)")
        raise ValueError(f"không tìm thấy mã {code}")

    def image(self, filename):
        if not re.fullmatch(r"[\w.-]+\.svg", filename):
            raise ValueError(f"tên hình không hợp lệ: {filename}")
        original = self.notes / "hinh" / filename
        script = original.with_suffix(".py")
        if not script.exists():
            if not original.is_file():
                raise ValueError(f"thiếu hình {filename}")
            return original.as_uri()
        dest = self.cache / "hinh" / filename
        dest.parent.mkdir(parents=True, exist_ok=True)
        # Hình phụ thuộc cả thư viện vẽ hinh_lib.py: sửa thư viện thì phải dựng lại.
        source_time = max(script.stat().st_mtime_ns, (HERE / "hinh_lib.py").stat().st_mtime_ns)
        if not dest.exists() or dest.stat().st_mtime_ns < source_time:
            os.environ["MPLCONFIGDIR"] = str(self.cache / "matplotlib")
            os.environ["MPLBACKEND"] = "Agg"
            with tempfile.TemporaryDirectory(dir=dest.parent, ignore_cleanup_errors=True) as td:
                tmp = Path(td) / filename
                runpy.run_path(str(script), init_globals={"OUT": tmp})
                if not tmp.is_file() or not tmp.stat().st_size:
                    raise ValueError(f"{script.name} chưa xuất SVG")
                tmp.replace(dest)
        return dest.as_uri()

    def prepare(self, lesson, local):
        def error(line, message):
            self.errors.append(f"{lesson.path}:{line}: {message}")

        for line, message in lesson.problems:
            error(line, message)
        for key in ("can_truoc", "goc"):
            for code in codes(lesson.meta.get(key, "")):
                try:
                    self.ref(code, lesson, lesson.lines[key], local)
                except ValueError as err:
                    error(lesson.lines[key], err)
        env = {"pi": math.pi, "e": math.e}
        calcs, rendered, prose = {}, [], []
        fence, start, calc = "", 0, False
        for i, row in enumerate(lesson.body):
            line = lesson.first + i
            rendered.append(row)
            if fence:
                if re.fullmatch(r" {0,3}" + fence[0] + "{"+str(len(fence))+",}[ \t]*", row):
                    fence = ""
                elif calc and row.strip() and not row.lstrip().startswith("#"):
                    try:
                        calcs[start].append(assignment(row.strip(), env))
                    except (ArithmeticError, ValueError, TypeError, SyntaxError, RecursionError, IndexError) as err:
                        error(line, err)
                continue
            marker = re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$", row)
            if marker:
                fence, start, calc = marker[1], i, marker[2].strip() == "calc"
                if calc:
                    calcs[start] = []
                continue
            prose.append((i, env.copy() if "{{" in row else {}))
        if fence and calc:
            error(lesson.first+start, "khối calc thiếu dấu đóng")
        # Chữ dẫn vào ví dụ có thể dùng kết quả ở khối sau. Với biến gán
        # nhiều lần, ưu tiên giá trị đã có tại chính dòng văn bản đó.
        for i, previous in prose:
            row, line = lesson.body[i], lesson.first + i
            def substitute(m):
                try:
                    if m["expr"] is not None:
                        expr, _, fmt = m["expr"].partition(":")
                        value = evaluate(expr, env | previous)
                        if fmt:
                            return number(value, fmt)
                        return f"${number(value)}$"
                    if m["image"] is not None:
                        return f"![{m['cap']}](<{self.image(m['image'])}>)"
                    code = m["ref"]
                    if code.startswith("sach:"):
                        book = re.fullmatch(r"sach:((?:KIKAI|RIRON|DENRYOKU|HOUKI)_(?:JP|VI)):([1-9]\d*)", code)
                        if not book:
                            raise ValueError(f"dẫn trang sách sai: {code}")
                        uri = (BOOKS / (book[1]+".pdf")).as_uri()
                        return f"[{book[1]} tr. {book[2]}](<{uri}#page={book[2]}>)"
                    return self.ref(code, lesson, line, local)
                except Exception as err:
                    error(line, err)
                    return m[0]

            rendered[i] = re.sub(
                r"\{\{(?P<expr>[^{}]*?)\}\}|\[\[(?P<ref>[^\]]*)\]\]|!\[(?P<cap>[^\]]*)\]\(hinh/(?P<image>[^)]*)\)",
                substitute, row)
        return {"body": "\n".join(rendered), "calcs": calcs}

    def render(self, lessons, local):
        payload = [self.prepare(lesson, local) for lesson in lessons]
        result = subprocess.run(["node", str(HERE / "render.cjs")], input=json.dumps(payload),
                                capture_output=True, encoding="utf-8", timeout=45)
        if result.returncode:
            raise ValueError(f"render.cjs: {result.stderr.strip()}")
        for lesson, data in zip(lessons, json.loads(result.stdout), strict=True):
            lesson.html = data["html"]
            for line, msg in data["errors"]:
                self.errors.append(f"{lesson.path}:{lesson.first+line}: {msg}")
            expected = ["## "+s for s in (SHORT if lesson.meta.get("muc") == "C" else FULL)]
            headings = data["headings"]
            actual = [row for _, row in headings]
            diff = difflib.SequenceMatcher(a=expected, b=actual, autojunk=False)
            for action, a, b, c, d in diff.get_opcodes():
                if action == "equal":
                    continue
                line = lesson.first + (headings[c][0] if c < len(headings) else len(lesson.body))
                detail = []
                if c < d:
                    detail.append("H2 thừa hoặc sai thứ tự: " + ", ".join(actual[c:d]))
                if a < b:
                    detail.append("thiếu " + ", ".join(expected[a:b]))
                self.errors.append(f"{lesson.path}:{line}: {' / '.join(detail)}")

    def document(self, group, lessons):
        def table(headers, rows):
            head = "".join(f"<th>{escape(h)}</th>" for h in headers)
            body = "".join("<tr>"+"".join(f"<td>{escape(str(c))}</td>" for c in row)+"</tr>" for row in rows)
            return f"<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>"

        if group == "GOC":
            title = "Nền tảng gốc rễ"
            reverse = defaultdict(set)
            for src in self.lessons.values():
                for key in ("can_truoc", "goc"):
                    for target in codes(src.meta.get(key, "")):
                        if target != src.id:
                            reverse[target].add(src.id)
            listing = table(["Mã", "Tên bài", "Cần cho"], [
                [s.id, s.meta["tieu_de"], ", ".join(sorted(reverse[s.id], key=natural)) or "—"]
                for s in lessons])
        else:
            title, items = self.chapters.get(group, (f"第{group.split('-')[1]}章", []))
            by_id = {item["id"]: item for item in items}
            rows = []
            for code in dict.fromkeys([*by_id, *(s.id for s in lessons)]):
                item, src = by_id.get(code, {}), self.lessons.get(code)
                meta = src.meta if src else {}
                pages = f"{item.get('tu','')}–{item.get('den','')}" if "tu" in item else "—"
                rows.append([code, item.get("ja", meta.get("ja", "")), meta.get("tieu_de", "—"),
                             meta.get("muc", "—"), meta.get("sach") or pages, "Có" if src else "Chưa"])
            listing = table(["Mã", "Tên JP", "Tên VI", "Mức", "Trang sách", "Có bài"], rows)
        body = [f'<section class="cover"><b>電験三種 · {group}</b><h1>{escape(title)}</h1>{listing}</section>']
        for s in lessons:
            m = {k: escape(v) for k,v in s.meta.items()}
            body.append(f'<article id="{escape(s.id)}"><header><b>{escape(s.id)} · Mức {m["muc"]}</b>'
                        f'<h1>{m["tieu_de"]}</h1><p class="ja">{m["ja"]}</p><p class="meta">'
                        f'Sách {m["sach"] or "—"} · Cần trước {m["can_truoc"] or "—"} · Gốc {m["goc"] or "—"}'
                        f'</p></header>{s.html}</article>')
        css = [HERE.parent / "node_modules/katex/dist/katex.min.css", HERE / "style.css"]
        links = "".join(f'<link rel="stylesheet" href="{p.as_uri()}">' for p in css)
        return f'<!doctype html><html lang="vi"><meta charset="utf-8"><title>{escape(title)}</title>{links}<body>' + "".join(body) + "</body></html>"


def group_of(code):
    return "GOC" if code.startswith("GOC-") else "-".join(code.split("-")[:2])


def verify_pdf(path, lessons):
    try:
        import pymupdf
    except ModuleNotFoundError:
        import fitz as pymupdf
    def normalize(s):
        return "".join(unicodedata.normalize("NFKC", s).split())
    with pymupdf.open(path) as doc:
        if not len(doc):
            raise ValueError("PDF rỗng")
        text = normalize(" ".join(p.get_text() for p in doc if p.number > 0))
        for s in lessons:
            if normalize(s.meta["tieu_de"]) not in text:
                raise ValueError(f"PDF thiếu tiêu đề {s.meta['tieu_de']}")


def don_tmp_cu(thu_muc, tuoi=3600):
    """Edge còn giữ file khi TemporaryDirectory dọn, nên thư mục tmp* hay sót lại: xóa những thư mục cũ hơn 1 giờ."""
    import shutil
    now = time.time()
    for d in Path(thu_muc).glob("tmp*"):
        if d.is_dir() and now - d.stat().st_mtime > tuoi:
            shutil.rmtree(d, ignore_errors=True)


def print_pdf(html, output, lessons, cache):
    cache.mkdir(parents=True, exist_ok=True)
    don_tmp_cu(cache)
    with tempfile.TemporaryDirectory(dir=cache, ignore_cleanup_errors=True) as tmp:
        work = Path(tmp)
        source, result = work / "index.html", work / "print.pdf"
        source.write_text(html, "utf-8")
        args = [str(EDGE), "--headless=new", "--disable-gpu", "--no-first-run",
                "--disable-extensions", "--disable-background-networking",
                "--no-pdf-header-footer", f"--user-data-dir={work / 'edge'}",
                f"--print-to-pdf={result}", source.as_uri()]
        deadline = time.monotonic() + 50
        # Các tiến trình con Edge có thể giữ pipe sau khi tiến trình chính đã thoát.
        with (work / "edge.log").open("w+b") as log:
            proc = subprocess.run(args, stdout=subprocess.DEVNULL, stderr=log, timeout=50)
            while True:
                if result.exists() and result.stat().st_size >= 5:
                    with result.open("rb") as stream:
                        stream.seek(max(0, result.stat().st_size - 64))
                        if stream.read().rstrip().endswith(b"%%EOF"):
                            break
                if proc.returncode or time.monotonic() >= deadline:
                    log.seek(max(0, log.tell() - 1500))
                    raise ValueError("Edge chưa xuất PDF. " + log.read().decode("utf-8","replace")[-600:])
                time.sleep(.15)
        verify_pdf(result, lessons)
        output.parent.mkdir(parents=True, exist_ok=True)
        result.replace(output)


class Arguments(argparse.ArgumentParser):
    def error(self, message):
        self.exit(1, f"{HERE / 'dung.py'}:1: {message}\n")


def main(argv=None, root=HERE.parents[1], cache=HERE / "cache"):
    parser = Arguments(description=__doc__)
    parser.add_argument("--mon", choices=SUBJECTS, required=True)
    parser.add_argument("--chuong", type=int)
    parser.add_argument("--bai")
    parser.add_argument("--kiem", action="store_true")
    args = parser.parse_args(argv)
    builder = Builder(root, cache)
    groups = defaultdict(list)
    for s in sorted(builder.lessons.values(), key=lambda s: natural(s.id)):
        if s.path.parent.name != args.mon or (args.bai and s.id != args.bai):
            continue
        # TH = bài tổng hợp không có mục riêng trong sách (khai trong "them" của cay_<mon>.json).
        pattern = r"GOC-\d{2,}" if args.mon == "GOC" else rf"{args.mon}-[1-9]\d*-(?:[1-9]\d*|LT|TH)"
        if not re.fullmatch(pattern, s.id):
            builder.errors.append(f"{s.path}:1: mã bài sai mẫu")
            continue
        if args.chuong is None or (args.mon != "GOC" and int(s.id.split("-")[1]) == args.chuong):
            groups[group_of(s.id)].append(s)
    if not args.bai:
        for group in builder.chapters:
            mon, num = group.split("-")
            if mon == args.mon and (args.chuong is None or int(num) == args.chuong):
                groups.setdefault(group, [])
    if not groups:
        builder.errors.append(f"{builder.notes / args.mon}:1: không tìm thấy bài hoặc chương trong phạm vi đã chọn")
    try:
        for group, lessons in groups.items():
            items = builder.chapters.get(group, ("", []))[1]
            order = {item["id"]: i for i,item in enumerate(items)}
            lessons.sort(key=lambda s: order.get(s.id, len(order)))
            builder.render(lessons, {s.id for s in lessons})
        if not args.kiem and not builder.errors:
            for group, lessons in groups.items():
                filename = args.bai+".pdf" if args.bai else builder.filename(group)
                output = root / "HOC" / args.mon / filename
                print_pdf(builder.document(group, lessons), output, lessons, cache)
                print(output)
    except (OSError, ValueError, ImportError, subprocess.SubprocessError) as err:
        builder.errors.append(f"{HERE / 'dung.py'}:1: {err}")
    for msg in dict.fromkeys(builder.warnings + builder.errors):
        print(msg, file=sys.stderr)
    if not builder.errors:
        print(f"Đã kiểm {sum(map(len, groups.values()))} bài.")
    return int(bool(builder.errors))


if __name__ == "__main__":
    sys.exit(main())
