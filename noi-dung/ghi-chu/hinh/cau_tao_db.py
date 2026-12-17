# Hình cho KIKAI-4-1: rôto cực lồi (thủy điện) và rôto cực ẩn (tua-bin), stato có cuộn ba pha.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Wedge, Polygon, FancyArrowPatch
from hinh_lib import save

COL = {"U": "#d9534f", "V": "#3a8f4b", "W": "#3b6fb6"}
fig, axs = plt.subplots(1, 2, figsize=(6.6, 3.6))
fig.subplots_adjust(0.01, 0.0, 0.99, 1.0, wspace=0.05)

def stator(ax, nslot):
    ax.add_patch(Wedge((0, 0), 1.12, 0, 360, width=0.28, fc="#d5dbde", ec="#6b7a80", lw=.8))
    seq = ["U", "W", "V"] * (nslot // 3)
    w = 360 / nslot
    for i in range(nslot):
        ax.add_patch(Wedge((0, 0), 0.92, i*w + w*0.2, i*w + w*0.8, width=0.12, fc=COL[seq[i]], ec="#333", lw=.4))

def rot_pts(pts, a):
    c, s = np.cos(a), np.sin(a)
    return [(x*c - y*s, x*s + y*c) for x, y in pts]

def setup(ax, title):
    ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
    ax.set_xlim(-1.35, 1.35); ax.set_ylim(-2.0, 1.5)
    ax.text(0, 1.4, title, ha="center", fontsize=9, fontweight="bold")

def lab(ax, txt, xy, xt, ha="left"):
    ax.annotate(txt, xy, xt, ha=ha, va="center", fontsize=7.5,
                arrowprops=dict(arrowstyle="-", color="#444", lw=.7), zorder=10)

# trái: cực lồi 6 cực
ax = axs[0]; setup(ax, "Rôto cực lồi (máy thủy điện)")
stator(ax, 18)
ax.add_patch(Circle((0, 0), 0.30, fc="#9aa6ab", ec="#444"))
for k in range(6):
    a = np.radians(60*k)
    body = [(-0.10, 0.3), (0.10, 0.3), (0.10, 0.68), (-0.10, 0.68)]
    shoe = [(-0.22, 0.68), (0.22, 0.68), (0.2, 0.76), (-0.2, 0.76)]
    coil = [(-0.19, 0.34), (0.19, 0.34), (0.19, 0.66), (-0.19, 0.66)]
    ax.add_patch(Polygon(rot_pts(coil, a - np.pi/2*0), fc="#e9b44c", ec="#7a5a10", lw=.6))
    ax.add_patch(Polygon(rot_pts(body, a), fc="#bcc6ca", ec="#555", lw=.6))
    ax.add_patch(Polygon(rot_pts(shoe, a), fc="#bcc6ca", ec="#555", lw=.6))
# chỉnh thứ tự vẽ: cuộn phải đè lên thân cực nên vẽ lại sau
for k in range(6):
    a = np.radians(60*k)
    for sgn in (-1, 1):
        c = [(sgn*0.10, 0.32), (sgn*0.19, 0.32), (sgn*0.19, 0.66), (sgn*0.10, 0.66)]
        ax.add_patch(Polygon(rot_pts(c, a), fc="#e9b44c", ec="#7a5a10", lw=.6, zorder=3))
    x, y = rot_pts([(0, 0.55)], a)[0]
    ax.text(x, y, "N" if k % 2 == 0 else "S", ha="center", va="center", fontsize=7, color="#b02a2a", fontweight="bold", zorder=4)
ax.add_patch(FancyArrowPatch((0.0, 0.2), (0.0, 0.2)))
ax.add_patch(FancyArrowPatch((0.25, -0.2), (-0.25, -0.2), connectionstyle="arc3,rad=-1.2", arrowstyle="-|>", mutation_scale=9, color="#235c72", lw=1.3, zorder=5))
lab(ax, "cực từ lồi + cuộn kích từ", (-0.35, 0.55), (-1.3, 1.15))
lab(ax, "stato: cuộn 3 pha\n(U, V, W) trong rãnh", (0.95, 0.35), (0.35, -1.25))
lab(ax, "khe hở", (0.0, -0.86), (-1.3, -1.25))
ax.text(0, -1.5, "nhiều cực, đường kính lớn, tốc độ thấp", ha="center", fontsize=7.5, color="#555")
ax.text(0, 0.0, "quay", ha="center", va="center", fontsize=6.5, color="#235c72", zorder=6)

# phải: cực ẩn 2 cực
ax = axs[1]; setup(ax, "Rôto cực ẩn (máy tua-bin)")
stator(ax, 12)
ax.add_patch(Circle((0, 0), 0.76, fc="#bcc6ca", ec="#555", lw=.8))
# rãnh cuộn kích từ: các dải vàng đối xứng trái và phải
for sgn in (-1, 1):
    for r in (0.18, 0.34, 0.50, 0.64):
        ax.add_patch(Polygon([(sgn*(r-0.07), -np.sqrt(0.76**2-r**2)*0.9*0 + -0.35), (sgn*(r+0.0), -0.35), (sgn*(r+0.0), 0.35), (sgn*(r-0.07), 0.35)] if False else
                              [(sgn*r - 0.03, -np.sqrt(max(0.7**2-r**2, 0))), (sgn*r + 0.03, -np.sqrt(max(0.7**2-r**2, 0))), (sgn*r + 0.03, np.sqrt(max(0.7**2-r**2, 0))), (sgn*r - 0.03, np.sqrt(max(0.7**2-r**2, 0)))],
                             fc="#e9b44c", ec="#7a5a10", lw=.5))
ax.text(0, 0.62, "N", ha="center", va="center", fontsize=8, color="#b02a2a", fontweight="bold", zorder=6)
ax.text(0, -0.62, "S", ha="center", va="center", fontsize=8, color="#b02a2a", fontweight="bold", zorder=6)
ax.add_patch(Circle((0, 0), 0.06, fc="#6b7a80", ec="#333"))
ax.add_patch(FancyArrowPatch((0.0, -0.3), (0.0, 0.3), arrowstyle="-|>", mutation_scale=9, color="#235c72", lw=1.3, zorder=5))
ax.text(0.08, 0.0, r"$\Phi$", color="#235c72", fontsize=8, va="center", zorder=6)
lab(ax, "rôto hình trụ, cuộn kích từ\nđặt trong rãnh dọc", (-0.45, 0.1), (-1.3, 1.15))
lab(ax, "stato: cuộn 3 pha", (0.85, -0.3), (0.35, -1.25))
lab(ax, "khe hở", (0.0, -0.85), (-1.3, -1.25))
ax.text(0, -1.5, "2-4 cực, đường kính nhỏ, dài, tốc độ cao", ha="center", fontsize=7.5, color="#555")

# cấp dòng kích từ qua vành trượt: vẽ giữa dưới hình trục chung
for ax in axs:
    from matplotlib.patches import Rectangle
    for x in (-0.28, -0.08):
        ax.add_patch(Rectangle((x, -1.92), 0.12, 0.16, fc="#c47f2a", ec="#6b4a14", lw=.6))   # hai vành trượt
    for x in (-0.22, 0.14):
        ax.add_patch(Rectangle((x, -1.78), 0.06, 0.06, fc="#333", ec="#000"))             # chổi than
    ax.text(0.28, -1.84, "vành trượt + chổi than:\ncấp dòng kích từ một chiều", fontsize=7, va="center", color="#235c72")
save(fig, OUT)
