# Hình cho KIKAI-5-3: chopper giảm áp (E = 300 V, d = 0,4: Vd = 120 V) và tăng áp (E = 200 V, d = 0,7: Vd = 667 V).
# Dạng sóng: điện áp tại điểm nối của Q và diode D (điểm N).
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Rectangle, Circle
from hinh_lib import save

C, B, R = "#243c49", "#235c72", "#b0413e"
fig, axs = plt.subplots(2, 2, figsize=(6.6, 4.9), gridspec_kw={"width_ratios": [1.25, 1]})

def ln(ax, xs, ys, lw=1.3, c=C):
    ax.plot(xs, ys, color=c, lw=lw, solid_capstyle="butt")

def box(ax, x0, y0, x1, y1, s, fs=9):
    ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc="white", ec=C, lw=1.3, zorder=3))
    ax.text((x0 + x1) / 2, (y0 + y1) / 2, s, ha="center", va="center", fontsize=fs, zorder=4)

def source(ax, x, ylo, yhi, s):
    ym = (ylo + yhi) / 2
    ax.add_patch(Circle((x, ym), .28, fc="white", ec=C, lw=1.3, zorder=3))
    ax.text(x, ym, "+", ha="center", va="center", fontsize=1, zorder=4)
    ax.text(x + .4, yhi - .12, "+", ha="left", va="center", fontsize=9, color=R)
    ax.text(x, ym + .55, "", fontsize=1)
    ln(ax, [x, x], [yhi, ym + .28]); ln(ax, [x, x], [ym - .28, ylo])
    ax.text(x - .4, ym, s, ha="right", va="center", fontsize=9)

def dio(ax, x, yc, up):
    """Diode dọc tại x; up=True: dẫn từ dưới lên (cathode ở trên)."""
    h = .22
    ln(ax, [x, x], [yc - .6, yc + .6])
    if up:
        ax.add_patch(Polygon([(x - .17, yc - h), (x + .17, yc - h), (x, yc + h)], fc=C, ec=C, zorder=3))
        ln(ax, [x - .19, x + .19], [yc + h, yc + h], lw=1.6)
    else:
        ax.add_patch(Polygon([(x - .17, yc + h), (x + .17, yc + h), (x, yc - h)], fc=C, ec=C, zorder=3))
        ln(ax, [x - .19, x + .19], [yc - h, yc - h], lw=1.6)

def dio_h(ax, xc, y):
    """Diode ngang, dẫn từ trái sang phải."""
    ln(ax, [xc - .6, xc + .6], [y, y])
    ax.add_patch(Polygon([(xc - .22, y - .17), (xc - .22, y + .17), (xc + .22, y)], fc=C, ec=C, zorder=3))
    ln(ax, [xc + .22, xc + .22], [y - .19, y + .19], lw=1.6)

def junc(ax, x, y):
    ax.plot([x], [y], "o", color=C, ms=3.5, zorder=5)

# --- Mạch giảm áp ---
ax = axs[0, 0]
ln(ax, [0, 1.2], [2, 2]); box(ax, 1.2, 1.7, 2.0, 2.3, "Q"); ln(ax, [2.0, 3.0], [2, 2])
ln(ax, [3.0, 3.6], [2, 2]); box(ax, 3.6, 1.7, 4.8, 2.3, "L"); ln(ax, [4.8, 5.8], [2, 2])
ln(ax, [0, 5.8], [0, 0]); junc(ax, 3.0, 2); junc(ax, 3.0, 0)
source(ax, 0, 0, 2, "E")
dio(ax, 3.0, 1.0, True); ax.text(3.25, 1.0, "D", fontsize=9, va="center")
ln(ax, [5.8, 5.8], [2, 1.5]); box(ax, 5.55, .5, 6.05, 1.5, ""); ln(ax, [5.8, 5.8], [.5, 0])
ax.text(5.8, 1.0, "R", ha="center", va="center", fontsize=9, zorder=5)
ax.text(2.7, 2.55, "N", fontsize=9, color=R, ha="center")
ax.set_xlim(-1.2, 6.5); ax.set_ylim(-.5, 3.0); ax.set_aspect("equal"); ax.axis("off")
ax.set_title("Chopper giảm áp", fontsize=10)

# --- Dạng sóng giảm áp ---
ax = axs[0, 1]
E, T1, T2 = 300, .8, 1.2; T = T1 + T2; d = T1 / T
t = np.linspace(0, 3 * T, 1200); ph = (t % T)
v = np.where(ph < T1, E, 0)
ax.plot(t, v, color=B, drawstyle="steps-post")
ax.plot([0, 3 * T], [d * E] * 2, ls="--", color=R)
ax.text(3 * T + .05, d * E, r"$V_d=dE=120$ V", color=R, fontsize=8, va="center")
ax.text(T1 / 2, E + 14, "bật", fontsize=7.5, ha="center"); ax.text(T1 + T2 / 2, E + 14, "tắt", fontsize=7.5, ha="center")
ax.annotate("", (0, 265), (T1, 265), arrowprops={"arrowstyle": "<->", "lw": .8, "color": "#555"})
ax.text(T1 / 2, 235, r"$T_{ON}$", fontsize=7.5, ha="center", va="top", color="#555")
ax.annotate("", (T1, 40), (T, 40), arrowprops={"arrowstyle": "<->", "lw": .8, "color": "#555"})
ax.text((T1 + T) / 2, 55, r"$T_{OFF}$", fontsize=7.5, ha="center", color="#555")
ax.set(xlim=(-.1, 3 * T + 3.0), ylim=(-30, 360), xlabel="t (ms)", ylabel=r"$v_N$ (V)", xticks=[0, 2, 4, 6], yticks=[0, 120, 300])
ax.set_title(r"Điện áp tại N (Q bật: $E$; Q tắt: 0)", fontsize=7.5)

# --- Mạch tăng áp ---
ax = axs[1, 0]
ln(ax, [0, .8], [2, 2]); box(ax, .8, 1.7, 2.0, 2.3, "L"); ln(ax, [2.0, 3.0], [2, 2])
dio_h(ax, 3.9, 2); ln(ax, [4.5, 5.4], [2, 2])
ln(ax, [3.0, 3.3], [2, 2])
ln(ax, [0, 5.8], [0, 0]); junc(ax, 3.0, 2); junc(ax, 3.0, 0); junc(ax, 5.4, 2); junc(ax, 5.4, 0)
source(ax, 0, 0, 2, "E")
ln(ax, [3.0, 3.0], [2, 1.5]); box(ax, 2.7, .5, 3.3, 1.5, ""); ln(ax, [3.0, 3.0], [.5, 0])
ax.text(3.0, 1.0, "Q", ha="center", va="center", fontsize=9, zorder=5)
ax.text(3.9, 2.45, "D", fontsize=9, ha="center")
# tụ
ln(ax, [5.4, 5.4], [2, 1.2]); ln(ax, [5.15, 5.65], [1.2, 1.2], lw=1.6); ln(ax, [5.15, 5.65], [.95, .95], lw=1.6); ln(ax, [5.4, 5.4], [.95, 0])
ax.text(4.85, 1.07, "C", fontsize=9, ha="right", va="center")
ln(ax, [5.4, 6.4], [2, 2]); ln(ax, [6.4, 6.4], [2, 1.5]); box(ax, 6.15, .5, 6.65, 1.5, ""); ln(ax, [6.4, 6.4], [.5, 0]); ln(ax, [5.4, 6.4], [0, 0])
ax.text(6.4, 1.0, "R", ha="center", va="center", fontsize=9, zorder=5)
ax.text(2.65, 2.35, "N", fontsize=9, color=R, ha="center")
ax.set_xlim(-1.2, 7.0); ax.set_ylim(-.5, 3.0); ax.set_aspect("equal"); ax.axis("off")
ax.set_title("Chopper tăng áp", fontsize=10)

# --- Dạng sóng tăng áp ---
ax = axs[1, 1]
E2, d2, T = 200, .7, 1.0
Vd = E2 / (1 - d2)
t = np.linspace(0, 3 * T, 1200); ph = t % T
v = np.where(ph < d2 * T, 0, Vd)
ax.plot(t, v, color=B, drawstyle="steps-post")
ax.plot([0, 3 * T], [E2] * 2, ls="--", color=R)
ax.text(3 * T + .05, E2, r"trung bình $=E$", color=R, fontsize=8, va="center")
ax.axhline(Vd, color="#999", lw=.6, ls=":")
ax.text(3 * T + .05, Vd, r"$V_d=\frac{E}{1-d}\approx667$ V", fontsize=8, va="center")
ax.text(d2 * T / 2, Vd * 0.07, "Q bật", fontsize=7.5, ha="center")
ax.set(xlim=(-.05, 3 * T + 1.5), ylim=(-40, 780), xlabel=r"t (đơn vị chu kỳ $T$)", ylabel=r"$v_N$ (V)", xticks=[0, 1, 2, 3], yticks=[0, 200, 667])
ax.set_title(r"Điện áp tại N (Q bật: 0; Q tắt: $V_d$), $E$ = 200 V, $d$ = 0,7", fontsize=7.5)

for ax in axs[:, 1]:
    ax.grid(False)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
fig.tight_layout()
save(fig, OUT)
