"""Kiểm miền số liệu và quan hệ điều khiển của các dạng C4."""

import math
import random
import sys
import unittest
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from khung import chon5, chon_dang, nap_dang


DANG = nap_dang()
SEEDS = range(300)


class TestSoLieuC4(unittest.TestCase):
    def test_tan_so_truot_va_toc_do_nguyen(self):
        item, = chon_dang(DANG, muc="KIKAI-2-4")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                self.assertIs(type(p["n1"]), int)
                self.assertIs(type(p["n2"]), int)
                f_truot = p["f1"] - p["poles"]*p["n1"]/120
                self.assertGreater(f_truot, 0)
                self.assertAlmostEqual(f_truot, p["f2"] - p["poles"]*p["n2"]/120)
                speed = item.giai(dict(p, q="speed"))["dap_an"]
                self.assertIs(type(speed), int)
                self.assertEqual(speed, p["n2"])
                self.assertAlmostEqual(item.giai(dict(p, q="frequency"))["dap_an"], p["f2"])

    def test_may_mot_chieu(self):
        for item in chon_dang(DANG, chuong="KIKAI-3"):
            for seed in SEEDS:
                with self.subTest(dang=item.ID, seed=seed):
                    p = item.tao(random.Random(seed))
                    result = item.giai(p)
                    speeds = [p[key] for key in ("n", "n1", "n2") if key in p]
                    if result["don_vi"] == "min⁻¹":
                        speeds.append(result["dap_an"])
                    for speed in speeds:
                        self.assertIs(type(speed), int)
                        self.assertTrue(500 <= speed <= 3000)
                    for key in ("v", "v2", "e"):
                        if key in p:
                            self.assertTrue(100 <= p[key] <= 600)
                    if "r" in p:
                        if "out" in p:
                            current = 1000*p["out"]/p["v"] + p["v"]/p["rf"] if "rf" in p else 1000*p["out"]/p["v"]
                        else:
                            current = p["i"]
                        self.assertTrue(10 <= current <= 500)
                        self.assertTrue(0.01999 <= current*p["r"]/p["v"] <= 0.08001)

    def test_cong_suat_va_goc_tai_dong_co_dong_bo(self):
        item, = chon_dang(DANG, muc="KIKAI-4-4")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                power = item.giai(dict(p, q="power"))["dap_an"]
                torque = item.giai(dict(p, q="torque"))["dap_an"]
                delta = item.giai(dict(p, q="angle", power=power))["dap_an"]
                self.assertAlmostEqual(delta, p["delta"])
                self.assertAlmostEqual(torque*4*math.pi*p["f"]/p["poles"], 1000*power)

    def test_chopper_dong_va_cong_suat(self):
        item, = chon_dang(DANG, muc="KIKAI-5-3")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                self.assertTrue(0.2 <= p["d"] <= 0.8)
                self.assertTrue(24 <= p["vi"] <= 600)
                voltage = item.giai(dict(p, q="voltage"))["dap_an"]
                current = item.giai(dict(p, q="current"))["dap_an"]
                duty = item.giai(dict(p, q="duty", vo=voltage))["dap_an"]
                self.assertAlmostEqual(p["vi"]*current, voltage*p["io"])
                self.assertAlmostEqual(duty, p["d"])

    def test_phuong_an_nhieu_deu_duong_va_du_5(self):
        for muc in ("KIKAI-4-1", "KIKAI-4-2", "KIKAI-5-2"):
            item, = chon_dang(DANG, muc=muc)
            for seed in SEEDS:
                with self.subTest(muc=muc, seed=seed):
                    p = item.tao(random.Random(seed))
                    result = item.giai(p)
                    options, _ = chon5(item, p, result["dap_an"], random.Random(seed), don_vi=result["don_vi"])
                    self.assertEqual(len(set(options)), 5)
                    for value in options:
                        self.assertTrue(math.isfinite(value))
                        self.assertGreater(value, 0)
