# Hình cho KIKAI-2-4: họ đặc tính mômen-tốc độ khi (a) đổi tần số giữ V/f, (b) đổi số cực, (c) thêm điện trở rôto.
# Mô hình một pha, bỏ qua nhánh từ hóa: T = 3 V^2 (r2/s) / (ws [(r1 + r2/s)^2 + x^2]).
# Tham số tự chọn (minh họa): V = 400 V (dây) -> 231 V pha ở 50 Hz, r1 = 0.3, r2' = 0.25, x = x1 + x2' = 2.0 ôm ở 50 Hz.
# Khi đổi f: V và x tỉ lệ với f (V/f không đổi, r không đổi). Trục tung chia cho mômen cực đại của 6 cực, 50 Hz.
from math import pi, sqrt
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

V0, r1, r2, x0 = 400 / sqrt(3), 0.3, 0.25, 2.0

def torque(s, f, p, r2v=r2):
    ws = 2 * pi * (f) / (p / 2)
    V, x = V0 * f / 50, x0 * f / 50
    return 3 * V**2 * (r2v / s) / (ws * ((r1 + r2v / s) ** 2 + x**2))

s_ = np.linspace(0.001, 1, 800)
Tref = max(torque(s_, 50, 6))

def curve(ax, f, p, r2v, label, color):
    ns = 120 * f / p
    ax.plot(ns * (1 - s_), torque(s_, f, p, r2v) / Tref, color=color, label=label)

fig, axs = plt.subplots(1, 3, figsize=(6.6, 2.6), sharey=True)
cols = ["#235c72", "#c0562a", "#4a8f5c", "#8a5aa8"]
a, b, c = axs
for f, col in zip((50, 40, 30), cols):
    curve(a, f, 6, r2, "%d Hz, %d V" % (f, round(400 * f / 50)), col)
a.set_title("(a) đổi f, giữ V/f", fontsize=9)
for p, col in zip((4, 6, 8), cols):
    curve(b, 50, p, r2, "%d cực" % p, col)
b.set_title("(b) đổi số cực, cùng tham số", fontsize=9)
for k, col in zip((1, 2, 4, 8), cols):
    lab = r"$r_2$" if k == 1 else (r"$r_2+R$ ($r_2$×%d)" % k)
    curve(c, 50, 6, r2 * k, lab, col)
c.set_title("(c) thêm R rôto", fontsize=9)
for ax in axs:
    ax.set_xlabel(r"tốc độ $N$ (min$^{-1}$)", fontsize=8)
    ax.legend(frameon=False, fontsize=7, loc="upper right")
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_xlim(0, 1550); ax.set_ylim(0, 1.7)
    ax.tick_params(labelsize=7)
a.set_ylabel("mômen tương đối (so với đỉnh 6 cực, 50 Hz)", fontsize=8)
fig.tight_layout()
save(fig, OUT)
