"""Kiểm riêng các dạng ch9–11 (H3, thợ B): có đủ dạng, đáp án và phương án nhiễu hợp lý về vật lý."""

import random
import sys
import unittest
from pathlib import Path


HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
from khung import nap_dang


DANG = {item.ID: item for item in nap_dang()}
SEEDS = range(1, 61)
CAN_CO = ("KIKAI-9-2.khoi_ket_vong", "KIKAI-9-3.khau_bac_1", "KIKAI-10-1.faraday",
          "KIKAI-10-3.pin_hieu_suat", "KIKAI-11-2.doi_co_so")


class TestPhieuC5b(unittest.TestCase):
    def test_co_du_dang(self):
        for key in CAN_CO:
            with self.subTest(key=key):
                self.assertIn(key, DANG)

    def test_11_2_dap_an_va_nhiem_la_so_nguyen(self):
        item = DANG["KIKAI-11-2.doi_co_so"]
        for seed in SEEDS:
            with self.subTest(seed=seed):
                params = item.tao(random.Random(seed))
                answer = item.giai(params)["dap_an"]
                self.assertEqual(answer, int(answer))
                for _, func in item.LOI_SAI:
                    wrong = func(params)
                    self.assertEqual(wrong, int(wrong))
                    self.assertGreaterEqual(wrong, 0)

    def test_10_3_hieu_suat_nho_hon_1(self):
        item = DANG["KIKAI-10-3.pin_hieu_suat"]
        for seed in SEEDS:
            with self.subTest(seed=seed):
                params = item.tao(random.Random(seed))
                self.assertTrue(0 < item.giai(params)["dap_an"] < 1)
                for _, func in item.LOI_SAI:
                    self.assertTrue(0 < func(params) < 1)

    def test_9_3_do_loi_duong_va_pha_nho_hon_90(self):
        item = DANG["KIKAI-9-3.khau_bac_1"]
        for seed in SEEDS:
            with self.subTest(seed=seed):
                params = item.tao(random.Random(seed))
                answer = item.giai(params)["dap_an"]
                if params["q"] == "phase":
                    self.assertTrue(0 < answer < 90)
                if params["q"] == "gain":
                    self.assertGreater(answer, 0)


if __name__ == "__main__":
    unittest.main()
