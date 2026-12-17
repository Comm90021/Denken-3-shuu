# Hình cho GOC-02: mạch ví dụ E = 100 V, R1 = 10, R2 = 20 // R3 = 30 (Ω); chiều dòng, vòng KVL, nút KCL.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

E, R1, R2, R3 = 100.0, 10.0, 20.0, 30.0
R23 = R2 * R3 / (R2 + R3); I = E / (R1 + R23); V23 = I * R23; I2 = V23 / R2; I3 = V23 / R3
C = "#235c72"

fig, ax = plt.subplots(figsize=(6.5, 3.4))
ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
ax.set_xlim(-2.0, 10.6); ax.set_ylim(-1.0, 4.9)
yt, yb = 3.0, 0.0
xB, xA, x2, x3 = 0.0, 5.0, 6.5, 8.5

def line(xs, ys): ax.plot(xs, ys, color="#243c49", lw=1.6, solid_capstyle="round")
def zig_h(x0, x1, y):
    n = 6; xs = np.linspace(x0 + .3, x1 - .3, 2 * n + 1); ys = y + .22 * np.array([0] + [(-1) ** k for k in range(2 * n - 1)] + [0])
    line([x0, x0 + .3], [y, y]); line(xs, ys); line([x1 - .3, x1], [y, y])
def zig_v(x, y0, y1):
    n = 6; ys = np.linspace(y0 + .3, y1 - .3, 2 * n + 1); xs = x + .22 * np.array([0] + [(-1) ** k for k in range(2 * n - 1)] + [0])
    line([x, x], [y0, y0 + .3]); line(xs, ys); line([x, x], [y1 - .3, y1])
def arr(p, q, color=C, lw=1.5):
    ax.annotate("", xy=q, xytext=p, arrowprops=dict(arrowstyle="-|>", color=color, lw=lw, shrinkA=0, shrinkB=0))

# nguồn (vạch dài = cực +)
line([xB, xB], [yb, 1.3]); line([xB, xB], [1.7, yt])
line([-.35, .35], [1.7, 1.7]); line([-.18, .18], [1.3, 1.3])
ax.text(-.5, 1.85, "+", ha="right", va="center", fontsize=11); ax.text(-.5, 1.15, "−", ha="right", va="center", fontsize=11)
ax.text(-.95, 1.5, r"$E$=100 V", ha="right", va="center", color=C)
# dây trên
line([xB, 1.8], [yt, yt]); zig_h(1.8, 3.8, yt); line([3.8, xA], [yt, yt]); line([xA, x3], [yt, yt])
ax.text(2.8, yt + .45, r"$R_1$=10 Ω", ha="center", color=C)
# nhánh song song
for x, lab in [(x2, r"$R_2$=20 Ω"), (x3, r"$R_3$=30 Ω")]:
    line([x, x], [yt, 2.35]); zig_v(x, 0.65, 2.35); line([x, x], [yb, .65])
    ax.text(x + .45, 1.5, lab, ha="left", va="center", color=C)
line([xB, x3], [yb, yb])
for x, y in [(xA, yt), (x2, yt), (x2, yb)]:
    pass
ax.plot([x2, x2], [yt, yb], "o", color="#243c49", ms=0)
ax.plot([x2], [yt], "o", color="#243c49", ms=5); ax.plot([x2], [yb], "o", color="#243c49", ms=5)
ax.text(x2 - .15, yt + .35, "nút A", ha="right", fontweight="bold")
ax.text(x2 - .15, yb - .45, "nút B", ha="right", fontweight="bold")
# chiều dòng
arr((3.9, yt + .02), (4.7, yt + .02), "tab:red"); ax.text(4.3, yt - .4, r"$I$=%.2f A" % I, ha="center", color="tab:red", fontsize=9)
arr((x2 + .0, 2.85), (x2 + .0, 2.5), "tab:red")
arr((x2 + 2.0 - .0, 2.85), (x2 + 2.0, 2.5), "tab:red")
ax.text(x2 - .2, 2.65, r"$I_2$=%.2f A" % I2, ha="right", va="center", color="tab:red", fontsize=9)
ax.text(x3 + .1, 2.65, r"$I_3$=%.2f A" % I3, ha="left", va="center", color="tab:red", fontsize=9)
arr((.6, yb + .02), (.1, yb + .02), "tab:red") if False else None
# vòng KVL
th = np.linspace(np.radians(150), np.radians(-150), 80)
cx, cy = 3.0, 1.4
ax.annotate("", xy=(cx + 1.2 * np.cos(th[-1]), cy + .9 * np.sin(th[-1])), xytext=(cx + 1.2 * np.cos(th[-3]), cy + .9 * np.sin(th[-3])),
            arrowprops=dict(arrowstyle="-|>", color="tab:green", lw=1.5))
ax.plot(cx + 1.2 * np.cos(th), cy + .9 * np.sin(th), color="tab:green", lw=1.5)
ax.text(cx, cy, "vòng 1\n(KVL)", ha="center", va="center", color="tab:green", fontsize=9)
ax.text(xA + 2.0 + 1.55, yt + .75, "", fontsize=1)
ax.text(-1.9, 4.8, "KCL tại A: $I = I_2 + I_3$\nKVL vòng 1: $E = R_1 I + V_{23}$\n$V_{23}$ = %.1f V" % V23,
        ha="left", va="top", fontsize=9, bbox=dict(boxstyle="round", fc="#eef4f5", ec=C))
fig.tight_layout()
save(fig, OUT)
