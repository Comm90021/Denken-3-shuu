# Hình KIKAI-9-2: ba phép rút gọn sơ đồ khối (nối tiếp, song song, hồi tiếp âm).
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from hinh_lib import save

C = "#235c72"
def box(ax, x, y, w, h, t):
    ax.add_patch(Rectangle((x, y), w, h, fc="#eef4f5", ec=C, lw=1.3))
    ax.text(x + w/2, y + h/2, t, ha="center", va="center", fontsize=9)
def arr(ax, a, b):
    ax.annotate("", xy=b, xytext=a, arrowprops={"arrowstyle": "-|>", "color": C, "lw": 1.3, "shrinkA": 0, "shrinkB": 0})
def line(ax, xs, ys):
    ax.plot(xs, ys, color=C, lw=1.3)
def sumpt(ax, x, y, signs=("+", "")):
    ax.add_patch(Circle((x, y), 0.32, fc="white", ec=C, lw=1.3))
    ax.plot([x-.22, x+.22], [y-.22, y+.22], color=C, lw=.8); ax.plot([x-.22, x+.22], [y+.22, y-.22], color=C, lw=.8)

fig, axs = plt.subplots(3, 1, figsize=(6.5, 5.6))
for a in axs:
    a.axis("off"); a.grid(False); a.set_xlim(0, 20); a.set_ylim(0, 6); a.set_aspect("equal")

# 1 nối tiếp
a = axs[0]
a.text(0.0, 5.3, "1) Nối tiếp: nhân", fontsize=9, weight="bold", va="center")
arr(a, (0.5, 2.5), (2.5, 2.5)); a.text(0.6, 3.0, "$R$", fontsize=9)
box(a, 2.5, 1.7, 2.6, 1.6, "$G_1$"); arr(a, (5.1, 2.5), (7.2, 2.5)); a.text(5.9, 3.0, "$X$", fontsize=9)
box(a, 7.2, 1.7, 2.6, 1.6, "$G_2$"); arr(a, (9.8, 2.5), (11.4, 2.5)); a.text(10.3, 3.0, "$C$", fontsize=9)
a.text(12.0, 2.5, "=", fontsize=14, va="center")
arr(a, (13.0, 2.5), (14.6, 2.5)); box(a, 14.6, 1.7, 3.2, 1.6, "$G_1G_2$"); arr(a, (17.8, 2.5), (19.5, 2.5))
# 2 song song
a = axs[1]
a.set_ylim(0, 6.9); a.text(0.0, 6.4, "2) Song song: cộng", fontsize=9, weight="bold", va="center")
arr(a, (0.3, 3.0), (2.2, 3.0)); a.text(0.3, 3.5, "$R$", fontsize=9)
line(a, [2.2, 2.2], [1.1, 4.7]); arr(a, (2.2, 4.7), (3.2, 4.7)); arr(a, (2.2, 1.1), (3.2, 1.1))
box(a, 3.2, 3.9, 2.6, 1.6, "$G_1$"); box(a, 3.2, 0.3, 2.6, 1.6, "$G_2$")
line(a, [5.8, 7.4], [4.7, 4.7]); line(a, [5.8, 7.4], [1.1, 1.1])
sumpt(a, 7.4, 3.0); line(a, [7.4, 7.4], [4.7, 3.32]); line(a, [7.4, 7.4], [1.1, 2.68])
a.annotate("", xy=(7.4, 3.32), xytext=(7.4, 4.7), arrowprops={"arrowstyle": "-|>", "color": C, "lw": 1.3, "shrinkA": 0, "shrinkB": 0})
a.annotate("", xy=(7.4, 2.68), xytext=(7.4, 1.1), arrowprops={"arrowstyle": "-|>", "color": C, "lw": 1.3, "shrinkA": 0, "shrinkB": 0})
a.text(7.8, 4.0, "+", fontsize=9); a.text(7.8, 1.8, "+", fontsize=9)
arr(a, (7.72, 3.0), (9.4, 3.0)); a.text(8.6, 3.5, "$C$", fontsize=9)
a.text(10.6, 3.0, "=", fontsize=14, va="center")
arr(a, (11.6, 3.0), (13.2, 3.0)); box(a, 13.2, 2.2, 4.2, 1.6, "$G_1+G_2$"); arr(a, (17.4, 3.0), (19.2, 3.0))
# 3 hồi tiếp
a = axs[2]
a.text(0.0, 5.7, "3) Hồi tiếp âm: $G/(1+GH)$", fontsize=9, weight="bold", va="center")
arr(a, (0.3, 3.8), (2.58, 3.8)); a.text(0.4, 4.3, "$R$", fontsize=9)
sumpt(a, 2.9, 3.8); a.text(2.0, 3.0, r"$-$", fontsize=11)
arr(a, (3.22, 3.8), (4.8, 3.8)); box(a, 4.8, 3.0, 2.6, 1.6, "$G$")
line(a, [7.4, 10.2], [3.8, 3.8]); arr(a, (10.2, 3.8), (11.3, 3.8)); a.text(10.4, 4.3, "$C$", fontsize=9)
a.plot([9.0], [3.8], "o", color=C, ms=3)
line(a, [9.0, 9.0], [3.8, 1.2]); arr(a, (9.0, 1.2), (7.4, 1.2))
box(a, 4.8, 0.4, 2.6, 1.6, "$H$"); line(a, [4.8, 2.9], [1.2, 1.2]); a.annotate("", xy=(2.9, 3.48), xytext=(2.9, 1.2), arrowprops={"arrowstyle": "-|>", "color": C, "lw": 1.3, "shrinkA": 0, "shrinkB": 0})
a.text(12.4, 3.8, "=", fontsize=14, va="center")
arr(a, (13.4, 3.8), (14.8, 3.8)); box(a, 14.8, 3.0, 3.8, 1.6, r"$\dfrac{G}{1+GH}$"); arr(a, (18.6, 3.8), (19.7, 3.8))
fig.tight_layout()
save(fig, OUT)
