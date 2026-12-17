# Hình cho KIKAI-5-1: ký hiệu diode, thyristor, GTO, MOSFET, IGBT.
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
from hinh_lib import save

C = "#243c49"
fig, axs = plt.subplots(1, 5, figsize=(6.6, 3.0))

def ln(ax, xs, ys, lw=1.4):
    ax.plot(xs, ys, color=C, lw=lw, solid_capstyle="butt")

def diode(ax, x=0.4, top=1.7, bot=0.3, yc=1.0):
    """Anode ở trên, cathode ở dưới; dẫn khi dòng đi từ trên xuống."""
    ln(ax, [x, x], [top, yc + .3]); ln(ax, [x, x], [yc, bot])
    ax.add_patch(Polygon([(x - .17, yc + .3), (x + .17, yc + .3), (x, yc)], fc=C, ec=C))
    ln(ax, [x - .19, x + .19], [yc, yc])

def lab(ax, x, y, s, **k):
    ax.text(x, y, s, ha=k.pop("ha", "left"), va="center", fontsize=9, **k)

def garrow(ax, p, q, style="-|>"):
    ax.annotate("", xy=q, xytext=p, arrowprops={"arrowstyle": style, "color": "#b0413e", "lw": 1.1,
                                                "shrinkA": 0, "shrinkB": 0, "mutation_scale": 8})

# 1 Diode
ax = axs[0]
diode(ax); lab(ax, .5, 1.7, "A"); lab(ax, .5, .3, "K")
ax.set_title("Diode", fontsize=10)

# 2 Thyristor
ax = axs[1]
diode(ax); ln(ax, [.4, .78], [1.0, .62]); lab(ax, .8, .55, "G"); lab(ax, .5, 1.7, "A"); lab(ax, .5, .3, "K")
ax.set_title("Thyristor", fontsize=10)

# 3 GTO: giống thyristor, cổng có mũi tên hai chiều (bật và tắt)
ax = axs[2]
diode(ax); ln(ax, [.4, .78], [1.0, .62]); lab(ax, .8, .55, "G"); lab(ax, .5, 1.7, "A"); lab(ax, .5, .3, "K")
garrow(ax, (.44, .9), (.58, .77)); garrow(ax, (.66, .85), (.52, .98))
ax.text(.62, .86, "", fontsize=1)
ax.set_title("GTO", fontsize=10)

# 4 MOSFET kênh n (trục D ở trên, S ở dưới), có diode nội
ax = axs[3]
ln(ax, [.25, .25], [.7, 1.3]); ln(ax, [.0, .25], [1.0, 1.0])
for a, b in [(.7, .83), (.92, 1.08), (1.17, 1.3)]:
    ln(ax, [.38, .38], [a, b])
ln(ax, [.38, .7], [1.3, 1.3]); ln(ax, [.7, .7], [1.3, 1.7])
ln(ax, [.38, .7], [.7, .7]); ln(ax, [.7, .7], [.7, .3])
garrow(ax, (.7, 1.0), (.4, 1.0)); ln(ax, [.7, .7], [.7, 1.0])
# diode nội: từ S lên D
ln(ax, [.7, 1.0], [1.5, 1.5]); ln(ax, [.7, 1.0], [.5, .5]); ln(ax, [1.0, 1.0], [.5, .72]); ln(ax, [1.0, 1.0], [1.28, 1.5])
ax.add_patch(Polygon([(.85, .72), (1.15, .72), (1.0, 1.0)], fc=C, ec=C)); ln(ax, [.85, 1.15], [1.0, 1.0])
ln(ax, [1.0, 1.0], [1.0, 1.28])
lab(ax, .75, 1.7, "D"); lab(ax, .75, .3, "S"); lab(ax, .0, 1.12, "G", ha="left")
ln(ax, [.7, .7], [1.3, 1.5]); ln(ax, [.7, .7], [.5, .7])
ax.set_title("MOSFET", fontsize=10)

# 5 IGBT (cổng cách điện + transistor npn; không có diode nội)
ax = axs[4]
ln(ax, [.25, .25], [.6, 1.4]); ln(ax, [.0, .25], [1.0, 1.0])
ln(ax, [.4, .4], [.6, 1.4])
ln(ax, [.4, .7], [1.2, 1.45]); ln(ax, [.7, .7], [1.45, 1.7])
ln(ax, [.4, .7], [.8, .55]); ln(ax, [.7, .7], [.55, .3])
garrow(ax, (.55, .675), (.7, .55))
lab(ax, .78, 1.7, "C"); lab(ax, .78, .3, "E"); lab(ax, .0, 1.12, "G")
ax.set_title("IGBT", fontsize=10)

notes = ["không có cổng", "xung dòng\nbật", "xung dương bật\nxung âm tắt", "điện áp cổng", "điện áp cổng"]
tat = ["không tự tắt", "không tự tắt", "tự tắt", "tự tắt", "tự tắt"]
for ax, n, t in zip(axs, notes, tat):
    ax.set_xlim(-.1, 1.25); ax.set_ylim(-.2, 1.9); ax.set_aspect("equal"); ax.axis("off")
    ax.text(.55, .1, n, ha="center", va="top", fontsize=7.5, color="#444")
    ax.text(.55, -.45, t, ha="center", va="top", fontsize=7.5, color="#235c72" if "không" not in t else "#b0413e", weight="bold")
    ax.set_ylim(-.9, 1.9)
fig.tight_layout()
save(fig, OUT)
