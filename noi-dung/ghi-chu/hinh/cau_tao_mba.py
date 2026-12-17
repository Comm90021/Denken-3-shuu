# Hình cấu tạo máy biến áp: kiểu lõi trụ (内鉄形) và kiểu bọc (外鉄形).
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
from hinh_lib import save

fig, axs = plt.subplots(1, 2, figsize=(6.6, 3.3))
fig.subplots_adjust(0.01, 0.0, 0.99, 1.0, wspace=0.06)
IRON, C1, C2, FL = "#aeb9be", "#e9b44c", "#4f86c6", "#c0392b"
def arr(ax, p, q, col=FL, rad=0, lw=1.5, ls="-"):
    ax.add_patch(FancyArrowPatch(p, q, connectionstyle=f"arc3,rad={rad}", arrowstyle="-|>", mutation_scale=10, color=col, lw=lw, ls=ls, zorder=7))
def lab(ax, txt, xy, xt, ha="left"):
    ax.annotate(txt, xy, xt, ha=ha, va="center", fontsize=7.5, arrowprops=dict(arrowstyle="-", color="#444", lw=.7), zorder=10)
for ax in axs:
    ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
    ax.set_xlim(-0.2, 4.3); ax.set_ylim(-0.7, 4.0)

# trái: kiểu lõi trụ — lõi hình chữ nhật có 2 trụ, mỗi trụ mang cả sơ cấp và thứ cấp? Vẽ dạng điển hình: sơ cấp trụ trái, thứ cấp trụ phải
ax = axs[0]
ax.text(2.0, 3.85, "Kiểu lõi trụ (内鉄形)", ha="center", fontsize=9, fontweight="bold")
ax.add_patch(Rectangle((0.4, 0.3), 3.2, 3.0, fc=IRON, ec="#555"))
ax.add_patch(Rectangle((1.0, 0.9), 2.0, 1.8, fc="white", ec="#555"))  # cửa sổ
for x0, c in ((0.55, C1), (2.85, C2)):
    pass
# trụ trái x 0.4-1.0; trụ phải 3.0-3.6; cuộn quấn quanh trụ
ax.add_patch(Rectangle((0.25, 1.0), 0.9, 1.6, fc=C1, ec="#7a5a10", alpha=.95, zorder=3))
ax.add_patch(Rectangle((2.85, 1.0), 0.9, 1.6, fc=C2, ec="#1f4a85", alpha=.95, zorder=3))
ax.add_patch(Rectangle((0.4, 1.0), 0.6, 1.6, fc=IRON, ec="#555", zorder=4))
ax.add_patch(Rectangle((3.0, 1.0), 0.6, 1.6, fc=IRON, ec="#555", zorder=4))
ax.text(0.7, 1.8, "$N_1$", ha="center", va="center", fontsize=9, zorder=6)
ax.text(3.3, 1.8, "$N_2$", ha="center", va="center", fontsize=9, zorder=6)
ax.text(0.7, 0.55, "", zorder=6)
ax.add_patch(FancyArrowPatch((2.0, 0.6), (2.0, 0.6)))
# từ thông chính: vòng khép kín qua trụ-gông
arr(ax, (0.7, 0.9), (0.7, 3.0), FL); arr(ax, (0.7, 3.0), (3.3, 3.0), FL)
arr(ax, (3.3, 3.0), (3.3, 0.9), FL); arr(ax, (3.3, 0.9), (0.7, 0.9), FL)
ax.text(2.0, 3.0, r"$\Phi$ (từ thông chính)", color=FL, ha="center", va="bottom", fontsize=8, zorder=8)
ax.text(2.0, 1.8, "cửa sổ lõi", ha="center", fontsize=7, color="#777")
# từ thông tản
arr(ax, (1.12, 1.1), (1.12, 2.5), "#555", lw=.9, ls="--")
arr(ax, (1.25, 2.5), (1.25, 1.1), "#555", lw=.9, ls="--")
lab(ax, "từ thông tản (nhỏ,\nchỉ móc vòng với 1 cuộn)", (1.2, 1.1), (0.3, 0.1))
lab(ax, "cuộn sơ cấp\n(vào nguồn)", (0.3, 2.5), (0.1, 3.7), "left")
lab(ax, "cuộn thứ cấp\n(ra tải)", (3.7, 2.5), (3.6, 3.7), "left")
lab(ax, "lõi thép nhiều lá ghép", (2.4, 0.5), (2.2, -0.1))
ax.text(2.0, -0.6, "cuộn bao quanh lõi: lõi nằm trong", ha="center", fontsize=7.5, color="#555")

# phải: kiểu bọc — 3 trụ, cuộn ở trụ giữa, lõi bọc ngoài
ax = axs[1]
ax.text(2.0, 3.85, "Kiểu bọc (外鉄形)", ha="center", fontsize=9, fontweight="bold")
ax.add_patch(Rectangle((0.2, 0.3), 3.6, 3.0, fc=IRON, ec="#555"))
for x0 in (0.65, 2.35):
    ax.add_patch(Rectangle((x0, 0.9), 0.8, 1.8, fc="white", ec="#555"))
ax.add_patch(Rectangle((1.45, 0.9), 0.9, 1.8, fc=IRON, ec="#555", zorder=2))   # trụ giữa
ax.add_patch(Rectangle((1.2, 1.0), 1.4, 0.75, fc=C1, ec="#7a5a10", zorder=4))
ax.add_patch(Rectangle((1.2, 1.85), 1.4, 0.75, fc=C2, ec="#1f4a85", zorder=4))
ax.text(1.9, 1.38, "$N_1$", ha="center", va="center", fontsize=8, zorder=6)
ax.text(1.9, 2.23, "$N_2$", ha="center", va="center", fontsize=8, zorder=6)
arr(ax, (1.9, 0.9), (1.9, 3.0), FL, lw=1.4)
arr(ax, (1.9, 3.0), (0.4, 3.0), FL, rad=0.0, lw=1.2); arr(ax, (0.4, 3.0), (0.4, 0.5), FL, lw=1.2)
arr(ax, (0.4, 0.5), (1.9, 0.5), FL, lw=1.2)
arr(ax, (1.9, 3.0), (3.6, 3.0), FL, lw=1.2); arr(ax, (3.6, 3.0), (3.6, 0.5), FL, lw=1.2); arr(ax, (3.6, 0.5), (1.9, 0.5), FL, lw=1.2)
ax.text(1.9, 3.12, r"$\Phi$", color=FL, ha="center", fontsize=9)
lab(ax, "lõi bọc ngoài\ncuộn dây", (3.6, 1.8), (3.0, 3.65), "left")
lab(ax, "cuộn dây ở trụ giữa", (2.6, 1.4), (2.7, -0.25))
ax.text(2.0, -0.6, "lõi bao quanh cuộn: lõi nằm ngoài", ha="center", fontsize=7.5, color="#555")
save(fig, OUT)
