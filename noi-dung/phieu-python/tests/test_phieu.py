"""Kiểm nguồn số, miền giá trị và đầu ra HTML của bộ sinh phiếu."""

import itertools
import math
import random
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
from khung import cach_nhau, chon5, chon_dang, chu_so_phieu, dinh_dang, nap_dang, phan_tram_lon, so_dep
from tao_phieu import sinh_html


DANG = nap_dang()
SEEDS = random.Random(831606).sample(range(2**32), 300)
# Khoảng kiểm độc lập, theo giá trị và đơn vị mà đề yêu cầu.
KHOANG = {
    "GOC-02.dien_tro": {"A": (0.4, 5), "W": (4, 300)},
    "GOC-03.khe_ho": {"mWb": (0.01, 1.2)},
    "GOC-04.cam_ung": {"V": (50, 3000), "mWb": (2, 30)},
    "GOC-05.luc_tu": {"N": (0.2, 55), "N/m": (0.1, 9)},
    "GOC-06.rl_rc": {"A": (1, 25), "°": (15, 82), "V": (12, 231)},
    "GOC-07.cong_suat_ac": {"": (0.69, 0.83), "W": (300, 6700), "var": (260, 6000),
                           "V·A": (490, 8100), "kvar": (5, 300)},
    "GOC-08.ba_pha": {"": (2.99, 3.01), "A": (2, 90), "W": (460, 65000)},
    "GOC-09.cong_suat_co": {"kW": (0.5, 260)},
    "GOC-10.bien_doi": {"V": (18, 300)},
    "KIKAI-1-1.quy_doi": {"": (2.9, 73), "V": (100, 7000), "A": (0.004, 400), "Ω": (26, 104000)},
    "KIKAI-1-2.ngan_mach": {"%": (1.7, 8.1)},
    "KIKAI-1-3.hieu_suat": {"": (0.35, 0.7), "%": (75, 100)},
    "KIKAI-1-4.chia_tai": {"kV·A": (10, 610)},
    "KIKAI-1-4.vv": {"kV·A": (4, 870), "%": (86, 87)},
    "KIKAI-2-1.truot": {"min⁻¹": (700, 3601), "%": (1.9, 6.1), "Hz": (0.99, 3.61)},
    "KIKAI-2-2.dong_cong_suat": {"kW": (0.1, 161), "N·m": (25, 2200), "%": (83, 95)},
    "KIKAI-2-3.dien_tro_phu": {"Ω": (0.02, 3.5)},
    "KIKAI-2-5.khoi_dong": {"A": (13, 390), "N·m": (13, 390)},
}


class TestPhieu(unittest.TestCase):
    def test_chon_muc_chuong(self):
        for chapter, expected in (("GOC", 9), ("KIKAI-1", 5), ("KIKAI-2", 4)):
            with self.subTest(chapter=chapter):
                current = chon_dang(DANG, chuong=chapter)
                self.assertGreaterEqual(len(current), expected)
                self.assertTrue(all(item.MUC.startswith(chapter+"-") for item in current))
        self.assertTrue(all(item.MUC == "KIKAI-1-4" for item in chon_dang(DANG, muc="KIKAI-1-4")))
        with self.assertRaises(ValueError):  # chương không có dạng nào
            chon_dang(DANG, chuong="KIKAI-99")

    def test_dinh_dang(self):
        self.assertEqual(so_dep(0.00045673), 0.000457)
        self.assertEqual(so_dep(1592, 2), 1600)
        self.assertEqual(dinh_dang(220, "V"), "220 V")
        self.assertEqual(dinh_dang(2e-7, "Wb"), "2 × 10⁻⁷ Wb")

    def test_chay_cli_html(self):
        with tempfile.TemporaryDirectory(dir=HERE) as tmp:
            # Nạp CLI với -I, đồng thời cô lập đầu ra kiểm thử.
            launcher = (
                "import pathlib, runpy, sys; "
                "script, folder = sys.argv[1:3]; "
                "sys.argv = [script, *sys.argv[3:]]; "
                "runpy.run_path(script)['main'](output=pathlib.Path(folder))"
            )
            prefix = [sys.executable, "-I", "-X", "utf8", "-B", "-c", launcher,
                      str(HERE / "tao_phieu.py"), tmp]
            args = ["--chuong", "KIKAI-1", "--so", "8", "--hat", "1729", "--chon5", "--chi-html"]
            run = subprocess.run(prefix + args, capture_output=True, text=True, encoding="utf-8", timeout=20)
            self.assertEqual(run.returncode, 0, run.stderr)
            directory = Path(tmp) / "KIKAI"
            self.assertEqual(len(list(directory.iterdir())), 2)
            de = (directory/"KIKAI-1_s1729_de.html").read_text("utf-8")
            solutions = (directory/"KIKAI-1_s1729_dap_an.html").read_text("utf-8")
            self.assertIn("Seed 1729", de)
            self.assertIn("Seed 1729", solutions)
            self.assertEqual(de.count('lang="ja"'), 8)
            self.assertEqual(solutions.count("Nguồn dạng: KIKAI_JP"), 8)
            options = re.findall(r'<div class="lua-chon">(.*?)</div>', de)
            answers = re.findall(r'<strong>\(([1-5])\) (.*?)</strong>', solutions)
            self.assertEqual(len(answers), 8)
            for block, (position, value) in zip(options, answers, strict=True):
                labels = re.findall(r"<span>(.*?)</span>", block)
                self.assertEqual(len(labels), 5)
                self.assertTrue(labels[int(position)-1].startswith(f"({position}) "))
                self.assertEqual(len(set(labels)), 5)
            again = subprocess.run(prefix + args, capture_output=True, timeout=20)
            self.assertEqual(again.returncode, 0, again.stderr)
            self.assertEqual((directory/"KIKAI-1_s1729_de.html").read_text("utf-8"), de)
            plain, _ = sinh_html(chon_dang(DANG, chuong="KIKAI-1"), "KIKAI-1", 1729, 8, False)
            self.assertEqual(plain.count("を求めよ。"), 8)
            self.assertEqual(re.findall(r'<p class="vi">(.*?)</p>', plain),
                             re.findall(r'<p class="vi">(.*?)</p>', de))

    def test_khoi_dong_tu_ngau(self):
        starter, = chon_dang(DANG, muc="KIKAI-2-5")
        for q, unit in (("i", "A"), ("torque", "N·m")):
            with self.subTest(q=q):
                result = starter.giai(dict(q=q, kind="auto", tap=0.65, base=200))
                self.assertAlmostEqual(result["dap_an"], 84.5)
                self.assertEqual(result["don_vi"], unit)


class TestHienThiVaSoLieu(unittest.TestCase):
    def test_phuong_an_hien_thi_5_chuoi_khac_nhau(self):
        for item in DANG:
            for seed in SEEDS:
                with self.subTest(dang=item.ID, seed=seed):
                    rng = random.Random(seed)
                    params = item.tao(rng)
                    result = item.giai(params)
                    answer, unit = result["dap_an"], result["don_vi"]
                    options, position = chon5(item, params, answer, rng, don_vi=unit)
                    digits = chu_so_phieu(options, unit)
                    self.assertIn(digits, (3, 4, 5))
                    shown = [dinh_dang(value, unit, digits) for value in options]
                    self.assertEqual(len(set(shown)), 5)
                    self.assertEqual(options[position-1], answer)
                    self.assertEqual(shown[position-1], dinh_dang(answer, unit, digits))

    def test_kikai_1_3_so_lieu_may_bien_ap(self):
        item, = chon_dang(DANG, muc="KIKAI-1-3")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                params = item.tao(random.Random(seed))
                result = item.giai(params)
                self.assertTrue(0.35 <= math.sqrt(params["pi"]/params["pc"]) <= 0.7)
                if result["don_vi"] == "%":
                    self.assertTrue(94 <= result["dap_an"] <= 99.9, result["dap_an"])

    def test_kikai_1_1_so_vong_nguyen(self):
        item, = chon_dang(DANG, muc="KIKAI-1-1")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                params = item.tao(random.Random(seed))
                n1, n2 = params["n1"], params["n2"]
                for turns in (n1, n2):
                    self.assertIs(type(turns), int)
                    self.assertTrue(20 <= turns <= 6000)
                self.assertTrue(any(n1*b == n2*a for a, b in item.CAP_DIEN_AP))


def golden_test(item):
    def test(self):
        for params, expected, source in item.GOLDEN:
            with self.subTest(source=source, params=params):
                question = item.de(params)
                self.assertTrue(question["ja"].strip() and question["vi"].strip())
                actual = item.giai(params)["dap_an"]
                if isinstance(expected, str):
                    self.assertEqual(actual, expected)
                else:
                    self.assertTrue(math.isclose(actual, expected, rel_tol=item.SAI_SO, abs_tol=1e-12),
                                    f"{actual} khác {expected} (SAI_SO={item.SAI_SO})")
    return test


def random_test(item):
    def test(self):
        for seed in SEEDS:
            with self.subTest(seed=seed):
                rng = random.Random(seed)
                params = item.tao(rng)
                result = item.giai(params)
                answer, unit = result["dap_an"], result["don_vi"]
                self.assertTrue(math.isfinite(answer))
                low, high = KHOANG.get(item.ID, {}).get(unit, (1e-15, 1e12))
                self.assertLessEqual(low, answer)
                self.assertLessEqual(answer, high)
                self.assertTrue(result["buoc"])
                self.assertTrue(all(step.strip() for step in result["buoc"]))
                question = item.de(params)
                for lang in ("ja", "vi"):
                    self.assertTrue(question[lang].strip())
                    self.assertNotIn("{", question[lang])
                for label, func in getattr(item, "LOI_SAI", ()):
                    wrong = func(params)
                    self.assertTrue(math.isfinite(wrong), label)
                    self.assertGreater(cach_nhau(answer, wrong), 0.02, label)
                options, position = chon5(item, params, answer, rng, don_vi=unit)
                self.assertEqual(len(options), 5)
                self.assertEqual(len({dinh_dang(x, unit) for x in options}), 5)
                self.assertEqual(options[position-1], answer)
                for a, b in itertools.combinations(options, 2):
                    if phan_tram_lon(answer, unit):
                        self.assertGreaterEqual(abs(a - b), 0.3)
                    else:
                        self.assertGreater(cach_nhau(a, b), 0.03)
    return test


for item in DANG:
    key = item.ID.replace("-", "_").replace(".", "_")
    setattr(TestPhieu, f"test_golden_{key}", golden_test(item))
    setattr(TestPhieu, f"test_random_{key}", random_test(item))
