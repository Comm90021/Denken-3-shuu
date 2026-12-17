# Hình cho KIKAI-2-1: mặt cắt động cơ cảm ứng rôto lồng sóc + panel lồng sóc.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Wedge, Rectangle, Polygon, FancyArrowPatch
from hinh_lib import save

COL = {"U": "#d9534f", "V": "#3a8f4b", "W": "#3b6fb6"}
fig = plt.figure(figsize=(6.6, 3.4))
ax = fig.add_axes([0.0, 0.0, 0.62, 1]); ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
ax.set_xlim(-1.55, 1.55); ax.set_ylim(-1.5, 1.3)
ax.add_patch(Wedge((0, 0), 1.12, 0, 360, width=0.1, fc="#8b9aa0", ec="#5b6a70"))   # vỏ
ax.add_patch(Wedge((0, 0), 1.02, 0, 360, width=0.2, fc="#d5dbde", ec="#6b7a80", lw=.8))  # lõi stato
nslot = 12; seq = ["U", "W", "V"] * 4
for i in range(nslot):
    a0 = i * 30 + 6; ph = seq[i]
    ax.add_patch(Wedge((0, 0), 0.82, a0, a0 + 18, width=0.17, fc=COL[ph], ec="#333", lw=.5))
ax.add_patch(Circle((0, 0), 0.60, fc="#bcc6ca", ec="#6b7a80", lw=.8))   # lõi rôto
ax.add_patch(Circle((0, 0), 0.12, fc="#7b878c", ec="#333", lw=.8))      # trục
for k in range(14):
    t = np.radians(k * 360 / 14 + 5)
    ax.add_patch(Circle((0.5 * np.cos(t), 0.5 * np.sin(t)), 0.045, fc="#c47f2a", ec="#6b4a14", lw=.6))
# từ trường quay
ax.add_patch(FancyArrowPatch((0.3, -0.1), (-0.1, 0.3), connectionstyle="arc3,rad=0.9", arrowstyle="-|>",
                             mutation_scale=14, color="#235c72", lw=1.8, zorder=5))
def lab(txt, xy, xt, ha="left"):
    ax.annotate(txt, xy, xt, ha=ha, va="center", fontsize=8,
                arrowprops=dict(arrowstyle="-", color="#444", lw=.7))
lab("vỏ máy", (0.8, 0.8), (1.0, 1.2), "left")
lab("lõi thép stato", (-0.93, 0.5), (-1.5, 1.0), "left")
lab("cuộn dây 3 pha\n(U đỏ, V lục, W lam)\nđặt trong rãnh", (-0.74, -0.35), (-1.5, -0.62), "left")
lab("khe hở không khí", (0.7 * np.cos(-0.5), 0.7 * np.sin(-0.5)), (0.95, -1.0), "left")
lab("thanh dẫn rôto", (0.5 * np.cos(np.radians(-30 + 5 + 360 / 14 * 0)), 0.5 * np.sin(np.radians(-25))), (1.05, -0.55), "left")
lab("lõi thép rôto", (0.52, 0.30), (1.1, 0.35), "left")
ax.text(0.0, 0.18, "$N_s$", ha="center", fontsize=10, color="#235c72", fontweight="bold")
ax.text(0, -1.45, "Từ trường quay ở stato (tốc độ $N_s$) kéo rôto quay theo", ha="center", fontsize=8, color="#235c72")
# panel lồng sóc
bx = fig.add_axes([0.63, 0.12, 0.36, 0.76]); bx.axis("off"); bx.set_xlim(0, 1); bx.set_ylim(0, 1); bx.grid(False)
bx.text(0.5, 0.97, "Rôto lồng sóc", ha="center", fontsize=9, fontweight="bold")
for x in (0.12, 0.78):
    bx.add_patch(Rectangle((x, 0.18), 0.10, 0.62, fc="#c47f2a", ec="#6b4a14", lw=.8))
for y in np.linspace(0.22, 0.76, 7):
    bx.plot([0.22, 0.78], [y, y], color="#c47f2a", lw=3.5, solid_capstyle="butt")
    bx.plot([0.22, 0.78], [y, y], color="#6b4a14", lw=.5)
bx.annotate("vòng ngắn mạch", (0.17, 0.82), (0.0, 0.92), fontsize=8, ha="left", arrowprops=dict(arrowstyle="-", lw=.7))
bx.annotate("vòng ngắn mạch", (0.83, 0.16), (0.45, 0.06), fontsize=8, ha="left", arrowprops=dict(arrowstyle="-", lw=.7))
bx.text(0.5, 0.60, "thanh dẫn", ha="center", fontsize=8, bbox=dict(fc="white", ec="none", alpha=.85, pad=1))
bx.text(0.5, 0.0, "(bỏ lõi thép, chỉ còn lồng)", ha="center", fontsize=7, color="#555")
save(fig, OUT)
