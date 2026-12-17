# Hình cho KIKAI-2-2: mạch tương đương một pha của động cơ cảm ứng: (a) mạch T với r2'/s, (b) tách r2'/s thành r2' và r2'(1-s)/s.
# Bộ dựng chạy file này bằng runpy và truyền biến OUT (đường dẫn SVG đích).
import matplotlib.pyplot as plt
import schemdraw
import schemdraw.elements as elm
from hinh_lib import save

C = "#235c72"
RED = "#b3402f"
H = 3.0


def iarrow(ax, x0, x1, y, label):
    ax.annotate("", xy=(x1, y), xytext=(x0, y),
                arrowprops={"arrowstyle": "-|>", "color": RED, "lw": 1.5, "shrinkA": 0, "shrinkB": 0})
    ax.text((x0 + x1) / 2, y - .22, label, color=RED, ha="center", va="top")


def varrow(ax, x, y0, y1, label):
    ax.annotate("", xy=(x, y1), xytext=(x, y0),
                arrowprops={"arrowstyle": "-|>", "color": RED, "lw": 1.5, "shrinkA": 0, "shrinkB": 0})
    ax.text(x + .18, (y0 + y1) / 2, label, color=RED, ha="left", va="center")


def ladder(ax, x_end, series):
    d = schemdraw.Drawing(canvas=ax, show=False)
    d.config(fontsize=10, color=C)
    sx = (5.4, 7.0)
    d += elm.Line().at((0, 0)).to((x_end, 0))
    d += elm.Line().at((0, H)).to((x_end, H))
    d += elm.Line().at((x_end, H)).to((x_end, 0))
    d += elm.Dot(open=True).at((0, H))
    d += elm.Dot(open=True).at((0, 0))
    for kind, lab, x0, x1 in series:
        e = elm.Resistor() if kind == "r" else elm.Inductor()
        d += e.at((x0, H)).to((x1, H))
        ax.text((x0 + x1) / 2, H + .5, lab, ha="center", va="bottom", color=C)
    d += elm.Resistor().at((sx[0], H)).to((sx[0], 0))
    ax.text(sx[0] - .3, H / 2, r"$g_0$", ha="right", va="center", color=C)
    d += elm.Inductor().at((sx[1], H)).to((sx[1], 0))
    ax.text(sx[1] + .3, H / 2, r"$-jb_0$", ha="left", va="center", color=C)
    for x in sx:
        d += elm.Dot().at((x, H))
        d += elm.Dot().at((x, 0))
    d += elm.Line().at((sx[0], H)).to((sx[1], H))
    d += elm.Line().at((sx[0], 0)).to((sx[1], 0))
    d.draw(show=False)
    ax.text(-.25, H / 2, r"$\dot V_1$", ha="right", va="center", color=C)
    iarrow(ax, .5, 2.2, H - .7, r"$\dot I_1$")
    varrow(ax, 6.2, H - .5, H - 1.4, r"$\dot I_0$")
    iarrow(ax, 7.9, 9.4, H - .7, r"$\dot I_2'$")


fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(6.5, 5.6), gridspec_kw={"height_ratios": [5.6, 7.6]})
for ax in (ax1, ax2):
    ax.axis("off")

ladder(ax1, 14.0, [("r", r"$r_1$", 0, 2.7), ("x", r"$jx_1$", 2.7, 5.4), ("x", r"$jx_2'$", 7.6, 10.6), ("r", r"$r_2'/s$", 10.6, 14.0)])
ax1.text(12.3, H - 1.0, r"tải cơ nằm trong $r_2'/s$", ha="center", va="top", fontsize=8.5, color="#555")
ax1.set_title(r"(a) Mạch T mỗi pha, điện trở rôto $r_2'/s$", loc="left", fontsize=10)

ladder(ax2, 16.6, [("r", r"$r_1$", 0, 2.7), ("x", r"$jx_1$", 2.7, 5.4), ("x", r"$jx_2'$", 7.6, 10.6),
                   ("r", r"$r_2'$", 10.6, 13.0), ("r", r"$r_2'(1-s)/s$", 13.0, 16.6)])
ax2.text(11.8, H - 1.0, r"tổn hao đồng rôto $P_{c2}$", ha="center", va="top", fontsize=9, color=RED)
ax2.text(14.8, H - 1.7, r"công suất cơ $P_k$", ha="center", va="top", fontsize=9, color=RED)
ax2.text(7.0, -.8, r"$P_2 = 3I_2'^2\,r_2'/s$", ha="center", va="top")
ax2.text(7.0, -1.9, r"$P_2 : P_{c2} : P_k = 1 : s : (1-s)$", ha="center", va="top")
ax2.set_title(r"(b) Tách $r_2'/s = r_2' + r_2'\frac{1-s}{s}$", loc="left", fontsize=10)

ax1.set_xlim(-1.4, 18)
ax1.set_ylim(-.6, H + 1.4)
ax2.set_xlim(-1.4, 18)
ax2.set_ylim(-3.2, H + 1.4)
for ax in (ax1, ax2):
    ax.set_aspect("equal", adjustable="box")
fig.tight_layout()
save(fig, OUT)
