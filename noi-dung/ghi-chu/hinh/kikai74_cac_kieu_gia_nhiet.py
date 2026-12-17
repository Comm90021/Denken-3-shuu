# Hình cho KIKAI-7-4: sơ đồ nguyên lý các kiểu gia nhiệt điện + độ sâu thấm δ ∝ 1/√f (thép 6.0 mm ở 1 kHz, 7・29).
# Bộ dựng chạy file này bằng runpy và truyền biến OUT.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch
from hinh_lib import save

C, WK, HOT = "#235c72", "#c9d6da", "#e8a38a"

def pane(ax, title):
    ax.set_xlim(0, 4); ax.set_ylim(-0.4, 3.2); ax.axis("off"); ax.grid(False)
    ax.set_title(title, fontsize=9, color=C)

def zig(ax, x0, x1, y, n=5, h=0.12, lw=1.5, color="#b03030"):
    xs = np.linspace(x0, x1, 2 * n + 1)
    ys = [y] + [y + h * (-1) ** i for i in range(2 * n - 1)] + [y]
    ax.plot(xs, ys, color=color, lw=lw)

def src(ax, x, y, txt="~"):
    ax.add_patch(Circle((x, y), 0.22, fc="white", ec=C, lw=1.4))
    ax.text(x, y, txt, ha="center", va="center", fontsize=9)

fig, axs = plt.subplots(2, 3, figsize=(6.6, 4.5))
a = axs.ravel()

# 1 điện trở
pane(a[0], "Điện trở (Joule $I^2R$)")
a[0].add_patch(Rectangle((0.9, 0.5), 2.7, 2.0, fc="white", ec=C, lw=1.4, ls="--"))
a[0].add_patch(Rectangle((1.5, 0.85), 1.5, 0.5, fc=WK, ec=C))
a[0].text(2.25, 1.1, "vật", ha="center", va="center", fontsize=8)
zig(a[0], 1.1, 3.4, 2.05, n=8)
a[0].text(2.25, 2.62, "dây đốt", ha="center", fontsize=8, color="#b03030")
for x in (1.8, 2.25, 2.7):
    a[0].annotate("", xy=(x, 1.4), xytext=(x, 1.9), arrowprops={"arrowstyle": "-|>", "color": "#b03030", "lw": 1})
a[0].plot([0.35, 0.35, 1.1], [0.5, 2.05, 2.05], color=C, lw=1.2); a[0].plot([0.35, 0.35, 3.4], [0.5, 0.2, 0.2], color=C, lw=0)
src(a[0], 0.35, 1.2, "~")
a[0].plot([0.35, 0.35, 3.4, 3.4], [0.98, 0.2, 0.2, 2.05], color=C, lw=1.2)
a[0].text(2.25, -0.2, "gián tiếp: nhiệt từ dây đốt vào vật", ha="center", fontsize=7)

# 2 hồ quang
pane(a[1], "Hồ quang")
a[1].add_patch(Rectangle((1.85, 2.1), 0.3, 0.9, fc="#555", ec="#222"))
a[1].text(2.4, 2.8, "điện cực", fontsize=8)
a[1].add_patch(Rectangle((0.8, 0.6), 2.4, 0.6, fc=WK, ec=C))
a[1].text(2.0, 0.9, "vật", ha="center", va="center", fontsize=8)
xs = np.linspace(2.0, 2.0, 9); ys = np.linspace(2.1, 1.2, 9)
a[1].plot(2.0 + 0.12 * np.array([0, 1, -1, 1, -1, 1, -1, 1, 0]), ys, color="#e08a00", lw=2)
a[1].text(2.3, 1.6, "hồ quang", fontsize=8, color="#e08a00")
a[1].text(2.0, -0.2, "trực tiếp: hồ quang giữa điện cực và vật", ha="center", fontsize=7)

# 3 cảm ứng
pane(a[2], "Cảm ứng (dòng xoáy)")
a[2].add_patch(Rectangle((1.6, 0.7), 0.8, 1.9, fc=WK, ec=C))
for y in np.linspace(0.9, 2.4, 6):
    a[2].plot([1.35, 2.65], [y, y], color="#b03030", lw=1.6)
a[2].text(1.0, 1.65, "cuộn\ndây", ha="center", fontsize=8, color="#b03030")
a[2].text(3.15, 1.65, "vật dẫn\n(dòng xoáy\nbề mặt)", ha="center", fontsize=7.5)
for y in (1.2, 2.1):
    a[2].add_patch(Rectangle((1.62, y - 0.1), 0.76, 0.2, fc=HOT, ec="none", alpha=.8))
a[2].text(2.0, -0.2, "từ trường xoay chiều $\\to$ nung mặt ngoài", ha="center", fontsize=7)

# 4 điện môi
pane(a[3], "Điện môi (1–100 MHz)")
a[3].add_patch(Rectangle((0.8, 2.5), 2.4, 0.15, fc="#555", ec="#222"))
a[3].add_patch(Rectangle((0.8, 0.5), 2.4, 0.15, fc="#555", ec="#222"))
a[3].add_patch(Rectangle((1.2, 0.65), 1.6, 1.85, fc=HOT, ec=C, alpha=.7))
a[3].text(2.0, 1.55, "vật cách điện\n(tổn hao\n$\\tan\\delta$)", ha="center", va="center", fontsize=7.5)
a[3].plot([3.2, 3.6, 3.6, 3.2], [2.57, 2.57, 0.57, 0.57], color=C, lw=1.2)
src(a[3], 3.6, 1.57, "~")
a[3].text(2.0, -0.2, "điện trường xoay chiều tần số cao", ha="center", fontsize=7)

# 5 hồng ngoại
pane(a[4], "Hồng ngoại (bức xạ)")
a[4].add_patch(Rectangle((1.0, 2.5), 2.0, 0.35, fc="#fff3d6", ec="#b03030", lw=1.4))
a[4].text(2.0, 2.67, "bóng hồng ngoại", ha="center", va="center", fontsize=7.5)
for x in (1.3, 2.0, 2.7):
    a[4].annotate("", xy=(x, 1.45), xytext=(x, 2.45), arrowprops={"arrowstyle": "-|>", "color": "#b03030", "lw": 1, "ls": "--"})
a[4].add_patch(Rectangle((0.9, 0.85), 2.2, 0.6, fc=WK, ec=C))
a[4].text(2.0, 1.15, "vật", ha="center", va="center", fontsize=8)
a[4].text(2.0, 0.2, "nóng bề mặt, nhanh", ha="center", fontsize=7)

# 6 độ sâu thấm
ax = a[5]
d1, f1 = 6.0, 1.0
f = np.linspace(1, 16, 200)
d = d1 * np.sqrt(f1 / f)
ax.plot(f, d, color=C)
ax.plot([1, 9], [d1, d1 * np.sqrt(f1 / 9)], "o", color="tab:red", ms=4)
ax.annotate("1 kHz: %.1f mm" % d1, (1, d1), xytext=(4, -2), textcoords="offset points", fontsize=8)
ax.annotate("9 kHz: %.1f mm" % (d1 * np.sqrt(f1 / 9)), (9, d1 * np.sqrt(f1 / 9)), xytext=(6, 10), textcoords="offset points", fontsize=8, ha="left")
ax.set(xlabel="tần số $f$ [kHz]", ylabel=r"độ sâu thấm $\delta$ [mm]", title=r"$\delta \propto 1/\sqrt{f}$ (thép)", ylim=(0, 7))
ax.spines[["top", "right"]].set_visible(False)
ax.title.set_fontsize(9)
fig.tight_layout()
save(fig, OUT)
