# Hình cho KIKAI-1-4: đấu Y-Δ, phía Δ trễ 30° so với phía Y (thứ tự pha a-b-c, điện áp dây V_AB = V_an - V_bn = √3 V_an ∠30°).
# Giả định: vẽ hai điện áp dây cùng độ dài để so góc (tỉ số vòng chỉ đổi độ lớn, không đổi góc).
from math import cos, sin, radians
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Arc
from hinh_lib import save

C1, C2 = "#235c72", "#c0562a"
fig, (a0, a1) = plt.subplots(1, 2, figsize=(6.6, 2.9), gridspec_kw={"width_ratios": [1, 1.6]})

# (a) ký hiệu đấu dây
a0.set_aspect("equal"); a0.axis("off"); a0.grid(False)
a0.set_xlim(-1.3, 1.3); a0.set_ylim(-3.0, 1.9)
a0.text(0, 1.75, "Sơ cấp: đấu Y", ha="center", color=C1, weight="bold")
for ang in (90, 210, 330):
    x, y = cos(radians(ang)), sin(radians(ang))
    a0.plot([0, .9*x], [.5, .5 + .9*y], color=C1, lw=2.4)
    a0.plot(.9*x, .5 + .9*y, "o", color=C1, ms=4)
a0.plot(0, .5, "o", color=C1, ms=6)
a0.text(.12, .55, "N", fontsize=8, color=C1)
a0.text(0, -.75, "Thứ cấp: đấu Δ", ha="center", color=C2, weight="bold")
tri = np.array([[-.9, -2.7], [.9, -2.7], [0, -1.15], [-.9, -2.7]])
a0.plot(tri[:, 0], tri[:, 1], color=C2, lw=2.4)
for p in tri[:3]:
    a0.plot(*p, "o", color=C2, ms=4)

# (b) phasor điện áp dây
a1.set_aspect("equal"); a1.axis("off"); a1.grid(False)
def arr(q, c, lw=2.0):
    a1.annotate("", xy=q, xytext=(0, 0), arrowprops={"arrowstyle": "-|>", "color": c, "lw": lw, "shrinkA": 0, "shrinkB": 0})
L = 2.0
arr((L*cos(radians(30)), L*sin(radians(30))), C1)
arr((L, 0), C2)
a1.plot([0, 2.3], [0, 0], color="#8b9aa0", lw=.6, zorder=0)
a1.add_patch(Arc((0, 0), 1.3, 1.3, theta1=0, theta2=30, color="k", lw=1))
a1.text(.75, .12, "30°", fontsize=9, va="center")
a1.text(L*cos(radians(30)) - .2, L*sin(radians(30)) + .12, r"$V_{AB}$ (điện áp dây phía Y)", color=C1, ha="left", va="bottom")
a1.text(L + .1, -.1, r"$V_{ab}$ (phía Δ)", color=C2, ha="left", va="top")
a1.text(0, -1.0, r"$V_{AB}=V_{An}-V_{Bn}=\sqrt{3}\,V_{An}\angle 30^\circ$", fontsize=9, ha="left", va="top")
a1.text(0, -1.4, "Phía Δ trễ 30° so với phía Y", fontsize=9, ha="left", va="top", color=C2)
a1.set_xlim(-.3, 4.3); a1.set_ylim(-1.7, 1.8)
fig.tight_layout()
save(fig, OUT)
