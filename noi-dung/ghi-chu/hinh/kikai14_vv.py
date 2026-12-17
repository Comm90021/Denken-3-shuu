# Hình cho KIKAI-1-4: đấu V-V. Ba máy 50 kV·A đấu Δ-Δ (150 kV·A), bỏ một máy còn V-V (86.6 kV·A) theo ví dụ 1 của bài.
from math import sqrt
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

C1, C2, C3 = "#235c72", "#c0562a", "#8b9aa0"
S1 = 50.0
fig, (a0, a1) = plt.subplots(1, 2, figsize=(6.6, 2.7), gridspec_kw={"width_ratios": [1.1, 1]})

a0.set_aspect("equal"); a0.axis("off"); a0.grid(False)
def tri(ax, cx, missing, title):
    P = np.array([[-.8, 0], [.8, 0], [0, 1.4]]) + [cx, 0]
    sides = [(0, 1), (1, 2), (2, 0)]
    for i, (p, q) in enumerate(sides):
        if i == missing:
            ax.plot([P[p][0], P[q][0]], [P[p][1], P[q][1]], color=C3, lw=1.2, ls=(0, (3, 3)))
            continue
        ax.plot([P[p][0], P[q][0]], [P[p][1], P[q][1]], color=C1, lw=3)
    for p in P:
        ax.plot(*p, "o", color="k", ms=4)
    for (x, y), t in zip(P, "abc"):
        ax.text(x + (-.12 if t == "a" else .12 if t == "b" else 0), y + (-.18 if t != "c" else .08), t, ha="center", va="center" if t != "c" else "bottom", fontsize=9)
    ax.text(cx, 1.85, title, ha="center", weight="bold")
tri(a0, -1.2, -1, "Δ-Δ: 3 máy")
tri(a0, 1.3, 2, "V-V: bỏ 1 máy")
a0.text(1.3, -.5, "2 máy còn lại", ha="center", fontsize=8, color=C1)
a0.set_xlim(-2.4, 2.4); a0.set_ylim(-.7, 2.1)

labels = ["Δ-Δ\n(3 máy)", "V-V\n(2 máy)", "2 máy\ncộng thẳng"]
vals = [3*S1, sqrt(3)*S1, 2*S1]
cols = [C1, C2, C3]
bars = a1.bar(labels, vals, color=cols, width=.6)
for b, v in zip(bars, vals):
    a1.text(b.get_x() + b.get_width()/2, v + 3, "%.1f" % v, ha="center", fontsize=9)
a1.set_ylabel("công suất (kV·A)")
a1.set_ylim(0, 205)
a1.text(1.15, 168, r"$\sqrt{3}S_1$ = 0.577 × Δ-Δ" + "\n" + r"hệ số sử dụng = $\sqrt{3}/2$ = 0.866", ha="center", fontsize=8, color=C2)
a1.spines[["top", "right"]].set_visible(False)
a1.tick_params(axis="x", labelsize=8)
fig.tight_layout()
save(fig, OUT)
