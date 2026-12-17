# Hình cho KIKAI-4-2: máy đồng bộ một pha (bỏ qua điện trở): (a) mạch máy phát, (b) giản đồ vectơ máy phát tải cảm, (c) giản đồ vectơ động cơ.
# Bộ dựng chạy file này bằng runpy và truyền biến OUT (đường dẫn SVG đích).
from math import atan2, cos, degrees, hypot, radians, sin

import matplotlib.pyplot as plt
import schemdraw
import schemdraw.elements as elm
from matplotlib.patches import Arc, Circle
from hinh_lib import arrow, save

C = "#235c72"
RED = "#b3402f"
GRN = "#3c7a3c"
GRY = "#555555"

fig, (a, b, c) = plt.subplots(1, 3, figsize=(6.7, 3.0), gridspec_kw={"width_ratios": [1.15, 1, 1]})

# (a) mạch máy phát
a.axis("off")
d = schemdraw.Drawing(canvas=a, show=False)
d.config(fontsize=10, color=C)
d += elm.Line().at((0, 0)).to((5.4, 0))
d += elm.Line().at((0, 3)).to((.4, 3))
d += elm.Inductor().at((.4, 3)).to((3.2, 3))
d += elm.Line().at((3.2, 3)).to((5.4, 3))
d += elm.Line().at((0, 0)).to((0, 1.0))
d += elm.Line().at((0, 2.0)).to((0, 3))
d += elm.Dot(open=True).at((5.4, 3))
d += elm.Dot(open=True).at((5.4, 0))
d.draw(show=False)
a.add_patch(Circle((0, 1.5), .5, fc="white", ec=C, lw=2, zorder=3))
a.text(0, 1.5, r"$\dot E$", ha="center", va="center", color=C, zorder=4)
a.text(1.8, 3.5, r"$jX_s$", ha="center", va="bottom", color=C)
a.text(5.7, 1.5, r"$\dot V$", ha="left", va="center", color=C)
a.annotate("", xy=(3.0, 2.3), xytext=(1.0, 2.3),
           arrowprops={"arrowstyle": "-|>", "color": RED, "lw": 1.5, "shrinkA": 0, "shrinkB": 0})
a.text(2.0, 1.95, r"$\dot I$", color=RED, ha="center", va="top")
a.text(2.7, -.8, r"$\dot E = \dot V + jX_s\dot I$", ha="center", va="top")
a.text(2.7, -1.7, "máy phát: $\\dot I$ chạy ra tải", ha="center", va="top", fontsize=8.5, color=GRY)
a.set_xlim(-1.0, 6.6)
a.set_ylim(-2.2, 4.4)
a.set_aspect("equal", adjustable="box")
a.set_title("(a) Máy phát, một pha", fontsize=9)

# (b) giản đồ vectơ máy phát, tải cảm
DK = "#243c49"


def setup(ax, xlim, ylim):
    ax.axis("off")
    ax.axhline(0, color="#8b9aa0", lw=.7, zorder=0)
    ax.plot([0, 0], ylim, color="#8b9aa0", lw=.7, zorder=0)
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    ax.set_aspect("equal", adjustable="box")


def vec(ax, p0, p1, color):
    arrow(ax, p0, p1, color)


def lab(ax, x, y, text, color, ha="center", va="center"):
    ax.text(x, y, text, color=color, ha=ha, va=va)


th, V, I, X = 30, 3.0, 2.0, 1.6
ex, ey = V + X * cos(radians(60)), X * sin(radians(60))
dl = degrees(atan2(ey, ex))
setup(b, (-.4, 4.6), (-1.5, 2.0))
vec(b, (0, 0), (V, 0), C)
vec(b, (0, 0), (I * cos(radians(-th)), I * sin(radians(-th))), RED)
vec(b, (V, 0), (ex, ey), GRN)
vec(b, (0, 0), (ex, ey), DK)
lab(b, V - .05, -.2, r"$\dot V$", C, va="top")
lab(b, 1.9, -1.2, r"$\dot I$", RED, ha="left")
lab(b, ex + .12, ey * .55 + .02, r"$jX_s\dot I$", GRN, ha="left")
lab(b, ex / 2 - .15, ey / 2 + .22, r"$\dot E$", DK, ha="right")
b.add_patch(Arc((0, 0), 1.4, 1.4, theta1=-th, theta2=0, color=RED, lw=1))
lab(b, 1.0, -.28, r"$\theta$", RED)
b.add_patch(Arc((0, 0), 2.4, 2.4, theta1=0, theta2=dl, color=DK, lw=1))
lab(b, 1.55, .2, r"$\delta$", DK)
b.set_title("(b) Máy phát, tải cảm", fontsize=9)
b.text(.5, .02, r"$P = \dfrac{3VE}{X_s}\sin\delta$", transform=b.transAxes, ha="center", va="top")

# (c) giản đồ vectơ động cơ: V = E + jXs I, E chậm sau V
ph = 50
vx = 3.8
jx, jy = X * cos(radians(90 - ph)), X * sin(radians(90 - ph))
ex2, ey2 = vx - jx, -jy
dl2 = degrees(atan2(ey2, ex2))
setup(c, (-.4, 4.6), (-2.1, .9))
vec(c, (0, 0), (vx, 0), C)
vec(c, (0, 0), (I * cos(radians(-ph)), -I * sin(radians(ph))), RED)
vec(c, (0, 0), (ex2, ey2), DK)
vec(c, (ex2, ey2), (vx, 0), GRN)
lab(c, vx - .05, .15, r"$\dot V$", C, va="bottom")
lab(c, 1.45, -1.75, r"$\dot I$", RED, ha="left")
lab(c, vx - jx / 2 + .12, ey2 / 2 - .05, r"$jX_s\dot I$", GRN, ha="left")
lab(c, 1.2, -.2, r"$\dot E$", DK)
c.add_patch(Arc((0, 0), 3.4, 3.4, theta1=dl2, theta2=0, color=DK, lw=1))
lab(c, 2.1, -.45, r"$\delta$", DK)
c.add_patch(Arc((0, 0), 1.2, 1.2, theta1=-ph, theta2=0, color=RED, lw=1))
lab(c, .85, -.62, r"$\varphi$", RED)
c.set_title("(c) Động cơ", fontsize=9)
c.text(.5, .02, r"$\dot V = \dot E + jX_s\dot I$" "\n" r"$\dot E$ chậm sau $\dot V$ góc $\delta$", transform=c.transAxes, ha="center", va="top", linespacing=1.6)

fig.tight_layout()
save(fig, OUT)
