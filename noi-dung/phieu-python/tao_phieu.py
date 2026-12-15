"""Sinh phiếu và lời giải, có thể tái tạo bằng hạt giống trên phiếu."""

import argparse
import random
import secrets
import subprocess
import sys
import tempfile
import time
from html import escape
from pathlib import Path


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # Cần cho lệnh py -I theo hợp đồng.
from khung import chon5, chon_dang, chu_so_phieu, dinh_dang, nap_dang


OUT = HERE.parents[1] / "PHIEU"
EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
CSS = """
@page { size: A4; margin: 15mm 16mm; }
* { box-sizing: border-box; }
body { font: 11pt/1.5 "Segoe UI", Arial, sans-serif; color: #1c2232; }
main { max-width: 178mm; margin: auto; }
header { border-bottom: 2px solid #243759; margin-bottom: 7mm; padding-bottom: 3mm; }
h1 { font-size: 20pt; margin: 0 0 1mm; }
h2 { font-size: 12pt; margin: 0 0 1.5mm; }
p { margin: 0 0 1.5mm; }
[lang=ja] { font-family: "Yu Gothic", Meiryo, "Noto Sans CJK JP", sans-serif; }
.ja { font-size: 12pt; }
.vi, .nguon { font-size: 9.5pt; color: #4c5668; }
.bai { break-inside: avoid; margin-bottom: 5mm; padding-bottom: 3mm;
       border-bottom: 1px solid #cbd1db; }
.lua-chon { display: flex; flex-wrap: wrap; column-gap: 6mm; row-gap: 1mm; margin: 2mm 0; }
.lua-chon span { white-space: nowrap; }
.nhap { height: 18mm; background: repeating-linear-gradient(transparent 0 5.8mm, #e1e5eb 5.8mm 6mm);
        print-color-adjust: exact; }
.nhap.rong { height: 30mm; }
ol { margin: 0 0 2mm; padding-left: 6mm; }
"""


def trang(title, code, seed, count, sections):
    return f"""<!doctype html>
<html lang="vi"><meta charset="utf-8"><title>{escape(title)} · {escape(code)}</title>
<style>{CSS}</style>
<main><header><h1>{escape(title)} · {escape(code)}</h1>
<p>Seed {seed} · {count} bài</p></header>
{''.join(sections)}
</main></html>
"""


def sinh_html(items, code, seed, count, multiple_choice):
    rng = random.Random(seed)
    option_rng = random.Random(seed)
    questions, solutions, remaining = [], [], []
    for number in range(1, count + 1):
        if not remaining:
            remaining = items.copy()
            rng.shuffle(remaining)
        item = remaining.pop()
        params = item.tao(rng)
        question = item.de(params)
        result = item.giai(params)
        answer, unit = result["dap_an"], result["don_vi"]
        options_html, index_html = "", ""
        shown_unit = f"〔{escape(unit)}〕" if unit else ""
        stem = escape(question["ja"]) + (f" {shown_unit}" if shown_unit else "")
        if multiple_choice:
            options, index = chon5(item, params, answer, option_rng, don_vi=unit)
            digits = chu_so_phieu(options, unit)
            stem += "の値として，最も近いものを次の (1)～(5) のうちから一つ選べ。"
            options_html = '<div class="lua-chon">' + "".join(
                f"<span>({i}) {escape(dinh_dang(value, unit, digits))}</span>"
                for i, value in enumerate(options, 1)
            ) + "</div>"
            index_html = f"({index}) "
        else:
            stem += "を求めよ。"
        questions.append(
            f'<section class="bai"><h2>{number:02d} · {escape(item.MUC)}</h2>'
            f'<p class="ja" lang="ja">{stem}</p>'
            f'<p class="vi">{escape(question["vi"])}</p>{options_html}'
            f'<div class="nhap{"" if multiple_choice else " rong"}" aria-hidden="true"></div></section>'
        )
        steps = "".join(f"<li>{escape(step)}</li>" for step in result["buoc"])
        sources = " · ".join(dict.fromkeys(row[2] for row in item.GOLDEN))
        solutions.append(
            f'<section class="bai"><h2>{number:02d} · {escape(item.ID)} · {escape(item.TEN)}</h2>'
            f'<p><strong>{index_html}{escape(dinh_dang(answer, unit))}</strong></p>'
            f'<ol>{steps}</ol><p class="nguon">Nguồn dạng: {escape(sources)}</p></section>'
        )
    return (trang("Phiếu bài tập", code, seed, count, questions),
            trang("Đáp án và lời giải", code, seed, count, solutions))


def don_tmp_cu(thu_muc, tuoi=3600):
    """Edge còn giữ file khi TemporaryDirectory dọn, nên thư mục tmp* hay sót lại: xóa những thư mục cũ hơn 1 giờ."""
    import shutil
    now = time.time()
    for d in Path(thu_muc).glob("tmp*"):
        if d.is_dir() and now - d.stat().st_mtime > tuoi:
            shutil.rmtree(d, ignore_errors=True)


def in_pdf(sources):
    if not EDGE.is_file():
        raise FileNotFoundError(f"Không tìm thấy Edge tại {EDGE}")
    don_tmp_cu(sources[0].parent)
    with tempfile.TemporaryDirectory(dir=sources[0].parent, ignore_cleanup_errors=True) as tmp:
        work = Path(tmp)
        pending = []
        for source in sources:
            result = work / source.with_suffix(".pdf").name
            args = [
                str(EDGE), "--headless=new", "--disable-gpu", "--no-first-run",
                "--disable-extensions", "--disable-background-networking",
                "--no-pdf-header-footer", f"--user-data-dir={work / 'edge'}",
                f"--print-to-pdf={result}", source.as_uri(),
            ]
            deadline = time.monotonic() + 50
            log_path = work / "edge.log"
            with log_path.open("wb") as log:
                process = subprocess.run(args, stdout=subprocess.DEVNULL, stderr=log, timeout=50)
            while True:
                if result.is_file() and result.stat().st_size >= 10:
                    with result.open("rb") as stream:
                        header = stream.read(5)
                        stream.seek(max(0, result.stat().st_size - 64))
                        if header == b"%PDF-" and stream.read().rstrip().endswith(b"%%EOF"):
                            break
                if process.returncode or time.monotonic() >= deadline:
                    log = log_path.read_bytes()[-800:].decode("utf-8", "replace").strip()
                    raise RuntimeError(f"Edge chưa xuất {result.name}. {log}")
                time.sleep(0.15)
            pending.append((result, source.with_suffix(".pdf")))
        for result, output in pending:
            result.replace(output)
            print(output)


def main(argv=None, *, output=OUT):
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--muc", type=str.upper)
    group.add_argument("--chuong", type=str.upper)
    parser.add_argument("--so", type=int, default=8)
    parser.add_argument("--hat", type=int)
    parser.add_argument("--chon5", action="store_true")
    parser.add_argument("--chi-html", action="store_true")
    args = parser.parse_args(argv)
    if args.so < 1:
        parser.error("--so phải lớn hơn 0")
    code = args.muc or args.chuong
    seed = args.hat if args.hat is not None else secrets.randbelow(900000) + 100000
    try:
        items = chon_dang(nap_dang(), muc=args.muc, chuong=args.chuong)
        pages = sinh_html(items, code, seed, args.so, args.chon5)
        folder = output / items[0].MUC.split("-")[0]
        folder.mkdir(parents=True, exist_ok=True)
        sources = []
        for name, html in zip(("de", "dap_an"), pages):
            source = folder / f"{code}_s{seed}_{name}.html"
            source.write_text(html, encoding="utf-8")
            sources.append(source)
            print(source)
        if not args.chi_html:
            in_pdf(sources)
    except (OSError, ValueError, RuntimeError, subprocess.TimeoutExpired) as exc:
        parser.exit(1, f"Lỗi sinh phiếu: {exc}\n")


if __name__ == "__main__":
    main()
