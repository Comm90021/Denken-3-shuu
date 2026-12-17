# Hình cho KIKAI-6-4: nguồn điểm treo cao h = 3 m, F = 2400 lm đều (I = F/4π = 190.99 cd).
# Trái: hình học, E_n = I/l^2, E_h = E_n cosθ (l = 5 m tại x = 4 m). Phải: E_h theo khoảng cách ngang x.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Arc
from hinh_lib import save

C = "#235c72"; Y = "#e0a100"; R = "tab:red"
h, x0, F = 3.0, 4.0, 2400.0
I = F/(4*np.pi)
l = np.hypot(h, x0); cth = h/l
fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.8, 2.7), gridspec_kw={"width_ratios": [1.1, 1]})

# trái: hình học
ax.grid(False); ax.set_aspect("equal"); ax.axis("off")
S = np.array([0, h]); P = np.array([x0, 0])
ax.plot([-1, 5.2], [0, 0], color=C, lw=2.5)
ax.fill_between([-1, 5.2], -0.2, 0, color="#cfe0e5")
ax.plot(*S, "o", color=Y, ms=9, zorder=5)
ax.text(-0.15, h+0.15, r"nguồn $I$", ha="right", fontsize=8.5)
ax.annotate("", xy=P, xytext=S, arrowprops=dict(arrowstyle="-|>", color=Y, lw=1.5, shrinkA=6, shrinkB=0))
ax.plot([0, 0], [0, h], color="gray", lw=.9, ls="--")
ax.text(-0.15, h/2, r"$h$", ha="right", color="gray", fontsize=9)
ax.text(x0/2+0.05, h/2+0.2, r"$l$", color=Y, fontsize=9, ha="left")
ax.text(x0/2, -0.45, r"$x$", color="gray", va="top", ha="center", fontsize=9)
# tấm vuông góc với tia tại P (E_n) — nghiêng một góc θ so với mặt ngang
u = (P - S)/l                      # hướng tia
v = np.array([-u[1], u[0]])        # vuông góc tia
ax.plot([P[0]-v[0]*0.7, P[0]+v[0]*0.7], [P[1]-v[1]*0.7, P[1]+v[1]*0.7], color=R, lw=2.4)
ax.text(P[0]+0.75*v[0]+0.1, P[1]+0.75*v[1], r"$E_n=I/l^2$", color=R, fontsize=8.5, va="center")
# pháp tuyến mặt ngang
ax.annotate("", xy=(P[0], 1.5), xytext=(P[0], 0), arrowprops=dict(arrowstyle="-|>", color="gray", lw=1, shrinkA=0, shrinkB=0))
ax.text(P[0]+0.1, 1.5, "pháp tuyến", fontsize=7.5, color="gray")
# góc θ giữa tia và pháp tuyến tại P
th = np.degrees(np.arctan2(x0, h))   # góc giữa tia và phương thẳng đứng
ax.add_patch(Arc(P, 1.8, 1.8, theta1=90, theta2=90+th, color="gray", lw=.9))
ax.text(P[0]-0.75, 1.15, r"$\theta$", fontsize=9, color="gray")
ax.text(P[0]-0.9, -1.45, r"$E_h=E_n\cos\theta=I\cos\theta/l^2$", ha="center", fontsize=8.5, color=C)
ax.set_xlim(-1.8, 5.6); ax.set_ylim(-1.8, 3.9)
ax.set_title("(a) Hình học", fontsize=9, loc="left", weight="bold")

# phải: E_h theo x
xs = np.linspace(0, 10, 300)
Eh = I*h/(h*h + xs**2)**1.5
En = I/(h*h + xs**2)
bx.plot(xs, En, color=R, label=r"$E_n=I/l^2$")
bx.plot(xs, Eh, color=C, label=r"$E_h=I\cos\theta/l^2$")
E0 = I/h**2; E4 = I*h/l**3
bx.plot([0, x0], [E0, E4], "o", color="#243c49", ms=4)
bx.annotate("%.2f lx (ngay dưới đèn)" % E0, (0, E0), xytext=(10, 6), textcoords="offset points", fontsize=8, va="bottom")
bx.annotate("%.2f lx\n(x = 4 m)" % E4, (x0, E4), xytext=(8, 18), textcoords="offset points", fontsize=8,
            arrowprops=dict(arrowstyle="-", color="gray", lw=.6))
bx.set(xlabel=r"khoảng cách ngang $x$ (m)", ylabel="độ rọi (lx)", xlim=(0, 10), ylim=(0, 25))
bx.legend(frameon=False, fontsize=8, loc="upper right")
bx.spines[["top", "right"]].set_visible(False)
bx.set_title("(b) $h$ = 3 m, $F$ = 2400 lm", fontsize=9, loc="left", weight="bold")
fig.tight_layout()
save(fig, OUT)
