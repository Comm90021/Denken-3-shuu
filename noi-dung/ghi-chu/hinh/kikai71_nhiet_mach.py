# Hình cho KIKAI-7-1: mạch nhiệt tương tự mạch điện (vách lò R = 0.12 K/W, θ = 180 K).
# Bộ dựng chạy file này bằng runpy và truyền biến OUT.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

theta, R = 180.0, 0.12
I = theta / R
C = "#235c72"

def zig(ax, x0, x1, y, n=6, h=0.09):
    xs = np.linspace(x0, x1, 2 * n + 1)
    ys = [y] + [y + h * (-1) ** i for i in range(2 * n - 1)] + [y]
    ax.plot(xs, ys, color=C, lw=1.6)

def circuit(ax, title, src, res, cur, rows):
    ax.set_xlim(0, 3.4); ax.set_ylim(-0.3, 2.35); ax.axis("off"); ax.grid(False)
    ax.set_title(title, fontsize=10, color=C)
    ax.plot([0.4, 0.4], [0.3, 0.85], color=C, lw=1.6)
    ax.plot([0.4, 0.4], [1.35, 1.8], color=C, lw=1.6)
    ax.plot([0.4, 2.0], [1.8, 1.8], color=C, lw=1.6)
    ax.plot([0.4, 2.8], [0.3, 0.3], color=C, lw=1.6)
    ax.plot([2.8, 2.8], [0.3, 0.6], color=C, lw=1.6)
    ax.plot([2.8, 2.8], [1.5, 1.8], color=C, lw=1.6)
    ax.plot([2.0, 2.8], [1.8, 1.8], color=C, lw=1.6)
    # nguồn: hai gạch
    ax.plot([0.31, 0.49], [0.85, 0.85], color=C, lw=2.2)
    ax.plot([0.25, 0.55], [1.0, 1.0], color=C, lw=2.2)
    ax.plot([0.4, 0.4], [1.0, 1.35], color=C, lw=1.6)
    ax.text(0.62, 0.92, src, va="center", fontsize=9)
    # điện trở dọc
    ax.plot([2.8, 2.8], [0.6, 0.6], color=C)
    xs = np.linspace(0.6, 1.5, 13)
    ys = [2.8] + [2.8 + 0.09 * (-1) ** i for i in range(11)] + [2.8]
    ax.plot(ys, xs, color=C, lw=1.6)
    ax.text(2.55, 1.05, res, ha="right", va="center", fontsize=9)
    ax.annotate("", xy=(1.5, 1.8), xytext=(1.0, 1.8), arrowprops={"arrowstyle": "-|>", "color": "#b03030", "lw": 1.5})
    ax.text(1.25, 1.93, cur, ha="center", fontsize=9, color="#b03030")
    ax.text(1.7, 0.0, rows, ha="center", va="center", fontsize=9)

fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.6, 2.7))
circuit(a1, "Mạch điện", r"$V$ [V]", r"$R$ [$\Omega$]", r"$I$ [A]", r"$V = IR$")
circuit(a2, "Mạch nhiệt (vách lò)", r"$\theta$ = %d K" % theta, r"$R$ = %.2f K/W" % R,
        r"$I$ = %.0f W" % I, r"$\theta = IR$:  %d = %.0f $\times$ %.2f" % (theta, I, R))
fig.text(0.5, -0.02, r"chênh nhiệt $\theta$ [K] $\leftrightarrow$ điện áp;  dòng nhiệt $I$ [W] $\leftrightarrow$ dòng điện;  nhiệt trở $R$ [K/W] $\leftrightarrow$ điện trở",
         ha="center", fontsize=8)
fig.tight_layout()
save(fig, OUT)
