"""Kiểm ràng buộc riêng của các dạng chương 6–8 (thợ A của H3)."""

import math
import random
import sys
import unittest
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from khung import chon_dang, nap_dang


DANG = nap_dang()
SEEDS = range(300)


class TestChuong6To8(unittest.TestCase):
    def test_quang_thong_so_bo_den_la_so_nguyen(self):
        item, = chon_dang(DANG, muc="KIKAI-6-5")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                result = item.giai(p)
                if p["q"] == "count":
                    self.assertIs(type(result["dap_an"]), int)
                    self.assertGreaterEqual(result["dap_an"], 1)
                    self.assertGreaterEqual(result["dap_an"]*p["f"]*p["u"]*p["m"], p["e"]*p["a"])
                    self.assertLess((result["dap_an"]-1)*p["f"]*p["u"]*p["m"], p["e"]*p["a"])
                else:
                    self.assertGreater(result["dap_an"], 0)

    def test_nguon_diem_do_roi_duong(self):
        item, = chon_dang(DANG, muc="KIKAI-6-4")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                value = item.giai(p)["dap_an"]
                self.assertTrue(math.isfinite(value) and value > 0)
                if p["q"] == "illum":
                    self.assertAlmostEqual(value, p["n"]*item.giai(dict(p, n=1))["dap_an"])

    def test_suoi_dien_nhiet_va_dien_tro(self):
        item, = chon_dang(DANG, muc="KIKAI-7-3")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                if p["q"] == "time":
                    self.assertTrue(0 < item.giai(p)["dap_an"] < 100)  # chỉ đun nước, thời gian hợp lý
                self.assertTrue(p["t1"] < p["t2"])

    def test_bom_nhiet_cop_trong_khoang_hop_ly(self):
        item, = chon_dang(DANG, muc="KIKAI-7-5")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                cop = item.giai(item.tao(random.Random(seed)))["dap_an"]
                self.assertTrue(2 <= cop <= 6, cop)

    def test_dien_tro_day_tiet_dien(self):
        item, = [x for x in chon_dang(DANG, muc="KIKAI-7-2") if x.ID.endswith(".dien_tro_day")]
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                result = item.giai(p)
                self.assertTrue(math.isfinite(result["dap_an"]) and result["dap_an"] > 0)
                if p["q"] == "R":
                    # Tiết diện tỉ lệ với bình phương đường kính: đôi đường kính thì R giảm 4 lần.
                    doubled = item.giai(dict(p, d=2*p["d"]))["dap_an"]
                    self.assertAlmostEqual(result["dap_an"]/doubled, 4)

    def test_dong_nang_va_cong_suat_quan_tinh(self):
        item, = chon_dang(DANG, muc="KIKAI-8-1")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                if p["q"] == "power":
                    energy = item.giai(dict(p, q="energy"))["dap_an"]
                    self.assertAlmostEqual(item.giai(p)["dap_an"]*p["t"], energy)

    def test_bom_quat_va_don_vi_luu_luong(self):
        pump, = [item for item in chon_dang(DANG, muc="KIKAI-8-2") if item.ID.endswith(".bom")]
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = pump.tao(random.Random(seed))
                doubled = pump.giai(dict(p, qm3=2*p["qm3"]))["dap_an"]
                self.assertAlmostEqual(doubled/pump.giai(p)["dap_an"], 2)

    def test_nang_ha_cong_suat_tuyen_tinh(self):
        item, = chon_dang(DANG, muc="KIKAI-8-3")
        for seed in SEEDS:
            with self.subTest(seed=seed):
                p = item.tao(random.Random(seed))
                base = item.giai(p)["dap_an"]
                self.assertTrue(base > 0)
                if p["kind"] == "hoist":
                    self.assertAlmostEqual(item.giai(dict(p, v=2*p["v"]))["dap_an"], 2*base)


if __name__ == "__main__":
    unittest.main()
