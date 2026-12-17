# Hình cho GOC-05: (trái) lực lên dây dẫn F = I l × B, bàn tay trái; (phải) khung dây trong B đều: hai cạnh chịu lực ngược chiều tạo ngẫu lực.
# Quy ước: B hướng vào trang (dấu x) ở hình trái; ở hình phải B hướng sang phải, nhìn dọc trục khung,
# mặt khung song song B (mômen cực đại T = 2NBIlr, ví dụ 2: N = 50, B = 0.6 T, I = 5 A, l = 0.2 m, 2r = 0.1 m).
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, FancyArrowPatch
from hinh_lib import save

C = "#235c72"
fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.6, 3.2), gridspec_kw=dict(width_ratios=[1, 1.1]))
def arr(a, p, q, color=C, lw=1.8):
    a.annotate("", xy=q, xytext=p, arrowprops=dict(arrowstyle="-|>", color=color, lw=lw, shrinkA=0, shrinkB=0))
def cross(a, x, y, r=.16, c="tab:blue"):
    a.plot([x - r, x + r], [y - r, y + r], color=c, lw=1.4); a.plot([x - r, x + r], [y + r, y - r], color=c, lw=1.4)
def dot(a, x, y, r=.17, c="tab:red"):
    a.add_patch(Circle((x, y), r, fc="white", ec=c, lw=1.4)); a.add_patch(Circle((x, y), .04, fc=c, ec=c))
for a in (ax, bx):
    a.set_aspect("equal"); a.axis("off"); a.grid(False)

# --- hình trái: dây có dòng I sang phải, B vào trang => F hướng lên ---
ax.set_xlim(-.2, 5.2); ax.set_ylim(-.6, 4.4)
for gx in np.arange(.4, 5, .8):
    for gy in (.3, 1.1, 2.7, 3.5):
        cross(ax, gx, gy)
ax.plot([.2, 4.8], [1.9, 1.9], color="#b5651d", lw=5, solid_capstyle="round")
arr(ax, (1.4, 1.9), (2.8, 1.9), "tab:red", 2.2); ax.text(2.1, 1.35, r"$I$", color="tab:red", ha="center", fontsize=11)
arr(ax, (4.1, 2.0), (4.1, 3.2), "tab:green", 2.4); ax.text(4.35, 2.4, r"$F = BIl$", color="tab:green", fontsize=10, bbox=dict(fc="white", ec="none", pad=1.5))
ax.text(.35, 4.15, r"$B$ hướng vào trang (×)", color="tab:blue", fontsize=9)
ax.text(2.5, -.45, "Bàn tay trái: ngón giữa = $I$, ngón trỏ = $B$, ngón cái = $F$", ha="center", va="top", fontsize=7.5)

# --- hình phải: khung nhìn dọc trục ---
bx.set_xlim(-3.2, 3.4); bx.set_ylim(-2.5, 3.0)
for gy in (-1.9, -1.2, -.6, .6, 1.2, 1.9, 2.6):
    arr(bx, (-3.1, gy), (-2.2, gy), "tab:blue", 1.2)
    arr(bx, (2.2, gy), (3.1, gy), "tab:blue", 1.2)
bx.text(-3.1, 2.85, r"$B$", color="tab:blue", fontsize=10)
bx.plot([-1.3, 1.3], [0, 0], color="#243c49", lw=2, ls=":")   # mặt khung
dot(bx, 1.3, 0); cross(bx, -1.3, 0, .17, "tab:red"); bx.add_patch(Circle((-1.3, 0), .17, fc="none", ec="tab:red", lw=1.4))
bx.text(1.0, -.55, "ra", ha="center", color="tab:red", fontsize=8); bx.text(-1.0, -.55, "vào", ha="center", color="tab:red", fontsize=8)
arr(bx, (1.3, .3), (1.3, 1.5), "tab:green", 2.2); arr(bx, (-1.3, -.3), (-1.3, -1.5), "tab:green", 2.2)
bx.text(1.55, 1.15, r"$F$", color="tab:green", fontsize=11); bx.text(-1.55, -1.15, r"$F$", color="tab:green", fontsize=11, ha="right")
th = np.linspace(np.radians(30), np.radians(150), 40)
bx.annotate("", xy=(0.0 + 2.0 * np.cos(np.radians(180 - 20)) * 0, 0), xytext=(0, 0))
bx.add_patch(FancyArrowPatch((.45, -.25), (-.45, .25), connectionstyle="arc3,rad=.0", alpha=0))
bx.add_patch(FancyArrowPatch((0.9, .75), (-0.9, .75), connectionstyle="arc3,rad=.45", arrowstyle="-|>", mutation_scale=14, color="tab:purple", lw=1.8))
bx.text(0, 1.45, "mômen T ngược chiều\nkim đồng hồ", ha="center", color="tab:purple", fontsize=8.5)
bx.annotate("", xy=(1.3, -2.0), xytext=(-1.3, -2.0), arrowprops=dict(arrowstyle="<->", color="#243c49"))
bx.text(0, -2.35, "2r (khoảng cách hai cạnh)", ha="center", fontsize=8.5)
bx.text(0, 2.9, "", fontsize=1)
bx.text(0, -2.9, r"$T_{max} = 2NBIlr$ = 3 N·m", ha="center", fontsize=9, bbox=dict(boxstyle="round", fc="#eef4f5", ec=C))
fig.tight_layout()
save(fig, OUT)
