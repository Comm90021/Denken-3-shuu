# Hình cho GOC-07: phasor V, I (trễ θ) và tam giác công suất. Ví dụ bài: V = 100 V, I = 10 A, cosθ = 0.6, P = 600 W, Q = 800 var, S = 1000 V·A.
from math import acos, degrees
import matplotlib
import matplotlib.pyplot as plt
from hinh_lib import arrow, save

th = degrees(acos(0.6))
import numpy as np
t = np.radians(th)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.6, 2.9))
# trái: phasor, V tham chiếu nằm ngang; I trễ pha nên nằm dưới V (thang vẽ: 10 A -> 10 đơn vị)
for ax in (a1, a2):
    ax.grid(False); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
    ax.set_aspect("equal")
I = 10
arrow(a1, (0, 0), (13, 0), "black")
a1.text(13.2, 0.3, r"$V$ = 100 V (chuẩn)", ha="right", va="bottom", fontsize=9)
arrow(a1, (0, 0), (I*np.cos(t), -I*np.sin(t)), "tab:red")
a1.text(I*np.cos(t)/2 - 0.3, -I*np.sin(t)/2 - 0.4, r"$I$ = 10 A", color="tab:red", ha="right", va="top", fontsize=9)
a1.plot([0, I*np.cos(t)], [0, 0], color="tab:blue", lw=3, alpha=.35, solid_capstyle="butt")
a1.text(I*np.cos(t)/2, 1.0, r"$I\cos\theta$ = 6 A (sinh công)", color="tab:blue", ha="center", va="bottom", fontsize=8)
a1.plot([I*np.cos(t)]*2, [0, -I*np.sin(t)], color="tab:green", lw=1.4, ls="--")
a1.text(I*np.cos(t) + .3, -I*np.sin(t)/2, r"$I\sin\theta$ = 8 A" "\n(vuông pha)", color="tab:green", ha="left", va="center", fontsize=8)
a1.add_patch(matplotlib.patches.Arc((0, 0), 5, 5, theta1=-th, theta2=0, color="black", lw=1)) if False else None
from matplotlib.patches import Arc
a1.add_patch(Arc((0, 0), 5, 5, theta1=-th, theta2=0, color="black", lw=1))
a1.text(3.0, -1.0, r"$\theta$ = 53.1°", fontsize=8.5, va="top")
a1.set_xlim(-1, 15.5); a1.set_ylim(-9.5, 2.5)
a1.set_title("Phasor: dòng trễ pha θ so với áp", fontsize=9)
# phải: tam giác công suất
P, Q, S = 600, 800, 1000
a2.plot([0, P, P, 0], [0, 0, Q, 0], color="#235c72", lw=1.6)
a2.text(P/2, -35, "P = 600 W", ha="center", va="top", fontsize=9, color="tab:blue")
a2.text(P + 25, Q/2, "Q = 800 var", ha="left", va="center", fontsize=9, color="tab:green")
a2.text(P/2 - 25, Q/2 + 15, "S = 1000 V·A", ha="right", va="bottom", rotation=th, fontsize=9, color="tab:red", rotation_mode="anchor")
a2.add_patch(Arc((0, 0), 260, 260, theta1=0, theta2=th, color="black", lw=1))
a2.text(175, 55, r"$\theta$", fontsize=9)
a2.text(P + 25, 15, r"$\cos\theta = P/S = 0.6$", fontsize=8, ha="left", color="gray", va="bottom") if False else None
a2.set_xlim(-300, 1100); a2.set_ylim(-150, 900)
a2.set_title(r"Tam giác công suất ($S^2=P^2+Q^2$)", fontsize=9)
fig.tight_layout()
save(fig, OUT)
