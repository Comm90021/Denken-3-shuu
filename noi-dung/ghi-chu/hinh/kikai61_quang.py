# Hình cho KIKAI-6-1: quang thông F, cường độ sáng I = F/ω, độ rọi E = F/S, độ chói L = I/S'.
# Minh họa định tính (không có số liệu); bộ dựng truyền biến OUT.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Arc, Polygon, FancyArrowPatch
from hinh_lib import save

C = "#235c72"; Y = "#e0a100"
fig, axs = plt.subplots(1, 3, figsize=(6.8, 2.5))
for ax in axs:
    ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)

# (a) góc khối và cường độ sáng
ax = axs[0]
th = np.radians(28)
r = 3.0
ax.plot(0, 0, "o", color=Y, ms=9, zorder=5)
for s in (-1, 1):
    ax.plot([0, r*np.cos(s*th)], [0, r*np.sin(s*th)], color=C, lw=1.2)
a = np.linspace(-th, th, 40)
ax.plot(r*np.cos(a), r*np.sin(a), color=C, lw=2.2)          # mặt chắn S
for k in (-0.5, 0, 0.5):
    ax.annotate("", xy=(r*np.cos(k*th*1.6)*0.93, r*np.sin(k*th*1.6)*0.93), xytext=(0.15, 0),
                arrowprops=dict(arrowstyle="-|>", color=Y, lw=1.3, shrinkA=0, shrinkB=0))
ax.text(1.4, -0.38, r"$r$", fontsize=9, color="gray")
ax.text(r*1.03, 0.35, r"$S$", color=C, fontsize=10)
ax.text(0.7, 1.45, r"góc khối $\omega=S/r^2$", fontsize=8.5, color=C)
ax.text(0.55, -1.75, "nguồn sáng:\n" + r"$I = F/\omega$ (cd)", fontsize=8.5, ha="left")
ax.text(0.0, 2.35, "(a) Cường độ sáng", fontsize=9, ha="left", va="bottom", weight="bold")
ax.set_xlim(-0.4, 3.9); ax.set_ylim(-2.0, 2.9)

# (b) độ rọi
ax = axs[1]
ax.plot([0, 3.2], [0, 0], color=C, lw=3)
ax.fill_between([0, 3.2], -0.25, 0, color="#cfe0e5")
for x in np.linspace(0.3, 2.9, 5):
    ax.annotate("", xy=(x, 0.05), xytext=(x, 1.7),
                arrowprops=dict(arrowstyle="-|>", color=Y, lw=1.3, shrinkA=0, shrinkB=0))
ax.text(1.6, 1.85, r"quang thông $F$ (lm)", ha="center", fontsize=8.5)
ax.annotate("", xy=(3.2, -0.6), xytext=(0, -0.6), arrowprops=dict(arrowstyle="<->", color="gray", lw=.8))
ax.text(1.6, -1.1, r"diện tích $S$", ha="center", fontsize=8.5, color="gray")
ax.text(1.6, -1.7, r"$E = F/S$ (lx)", ha="center", fontsize=9, color=C)
ax.text(0.0, 2.35, "(b) Độ rọi", fontsize=9, ha="left", va="bottom", weight="bold")
ax.set_xlim(-0.4, 3.6); ax.set_ylim(-2.0, 2.9)

# (c) độ chói: diện tích nhìn thấy S' = S cos(alpha)
ax = axs[2]
al = np.radians(50)
L = 2.2
d = np.array([np.cos(al), np.sin(al)])           # hướng nhìn (từ mặt ra mắt)
n = np.array([0, 1.0])                            # pháp tuyến
p0, p1 = np.array([0.2, 0.0]), np.array([0.2 + L, 0.0])
ax.plot([p0[0], p1[0]], [p0[1], p1[1]], color=C, lw=3)
ax.text(0.2 + L/2, -0.35, r"mặt sáng $S$", ha="center", fontsize=8.5)
ax.annotate("", xy=(0.2 + L/2, 1.4), xytext=(0.2 + L/2, 0.05), arrowprops=dict(arrowstyle="-|>", color="gray", lw=.8, ls="--"))
c = np.array([0.2 + L/2, 0.0])
R = 2.4
ax.annotate("", xy=c + R*d, xytext=c, arrowprops=dict(arrowstyle="-|>", color=Y, lw=1.6, shrinkA=0, shrinkB=0))
ax.add_patch(Arc(c, 1.4, 1.4, theta1=np.degrees(al), theta2=90, color="gray", lw=.8))
ax.text(c[0] + .12, 0.72, r"$\alpha$", fontsize=9, color="gray")
ax.text(c[0] + R*d[0] + .05, c[1] + R*d[1] + .05, r"mắt, $I$", fontsize=8.5)
# hình chiếu lên mặt vuông góc hướng nhìn
perp = np.array([-d[1], d[0]])
q0 = c - perp*L*np.cos(al)/2 + d*0.0
q1 = c + perp*L*np.cos(al)/2
off = d*1.55
ax.plot([q0[0]+off[0], q1[0]+off[0]], [q0[1]+off[1], q1[1]+off[1]], color="tab:red", lw=2.5)
ax.text(q0[0]+off[0]+0.1, q0[1]+off[1]-0.1, r"$S'=S\cos\alpha$", fontsize=8.5, color="tab:red", va="top")
ax.text(0.2, -1.35, r"$L = I/S'$ (cd/m$^2$)", fontsize=9, color=C)
ax.text(0.0, 2.35, "(c) Độ chói", fontsize=9, ha="left", va="bottom", weight="bold")
ax.set_xlim(-0.2, 4.2); ax.set_ylim(-2.0, 2.9)

fig.subplots_adjust(left=.01, right=.99, wspace=.08, top=.97, bottom=.02)
save(fig, OUT)
