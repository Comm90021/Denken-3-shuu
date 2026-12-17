# Hình cho KIKAI-1-1: mạch tương đương máy biến áp (một pha) quy về sơ cấp: (a) mạch T, (b) mạch L gần đúng.
# Bộ dựng chạy file này bằng runpy và truyền biến OUT (đường dẫn SVG đích).
import matplotlib.pyplot as plt
import schemdraw
import schemdraw.elements as elm
from hinh_lib import save

C = "#235c72"
RED = "#b3402f"
H = 3.0  # độ cao nhánh trên so với dây dưới


def iarrow(ax, x0, x1, y, label, color=RED, above=False):
    """Mũi tên dòng điện nằm ngang (x0 -> x1) hoặc thẳng đứng nếu x0 là tuple."""
    ax.annotate("", xy=(x1, y), xytext=(x0, y),
                arrowprops={"arrowstyle": "-|>", "color": color, "lw": 1.5, "shrinkA": 0, "shrinkB": 0})
    ax.text((x0 + x1) / 2, y + (.22 if above else -.22), label, color=color, ha="center",
            va="bottom" if above else "top")


def varrow(ax, x, y0, y1, label, side=1, color=RED):
    ax.annotate("", xy=(x, y1), xytext=(x, y0),
                arrowprops={"arrowstyle": "-|>", "color": color, "lw": 1.5, "shrinkA": 0, "shrinkB": 0})
    ax.text(x + side * .18, (y0 + y1) / 2, label, color=color, ha="left" if side > 0 else "right", va="center")


def ladder(ax, x_end, shunt_x, series, left_label):
    """Vẽ nguồn, nhánh từ hóa tại shunt_x[0], shunt_x[1] và các phần tử nối tiếp (list: tên, nhãn, x0, x1)."""
    d = schemdraw.Drawing(canvas=ax, show=False)
    d.config(fontsize=10, color=C)
    d += elm.Line().at((0, 0)).to((x_end, 0))
    d += elm.Line().at((0, H)).to((x_end, H))
    d += elm.Dot(open=True).at((0, H))
    d += elm.Dot(open=True).at((0, 0))
    d += elm.Dot(open=True).at((x_end, H))
    d += elm.Dot(open=True).at((x_end, 0))
    for kind, lab, x0, x1 in series:
        e = elm.Resistor() if kind == "r" else elm.Inductor()
        d += e.at((x0, H)).to((x1, H))
        ax.text((x0 + x1) / 2, H + .5, lab, ha="center", va="bottom", color=C)
    d += elm.Resistor().at((shunt_x[0], H)).to((shunt_x[0], 0))
    ax.text(shunt_x[0] - .3, H / 2, r"$g_0$", ha="right", va="center", color=C)
    d += elm.Inductor().at((shunt_x[1], H)).to((shunt_x[1], 0))
    ax.text(shunt_x[1] + .3, H / 2, r"$-jb_0$", ha="left", va="center", color=C)
    d += elm.Line().at((shunt_x[0], H)).to((shunt_x[1], H))
    d += elm.Line().at((shunt_x[0], 0)).to((shunt_x[1], 0))
    for x in shunt_x:
        d += elm.Dot().at((x, H))
        d += elm.Dot().at((x, 0))
    d.draw(show=False)
    ax.text(-.25, H / 2, left_label, ha="right", va="center", color=C)


fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(6.5, 4.4))
for ax in (ax1, ax2):
    ax.axis("off")

# (a) mạch T
ladder(ax1, 14.0, (5.8, 7.6),
       [("r", r"$r_1$", 0, 2.7), ("x", r"$jx_1$", 2.7, 5.8), ("x", r"$jx_2'$", 7.6, 10.6), ("r", r"$r_2'$", 10.6, 14.0)],
       r"$\dot V_1$")
iarrow(ax1, .5, 2.2, H - .7, r"$\dot I_1$")
varrow(ax1, 6.7, H - .5, H - 1.4, r"$\dot I_0$")
iarrow(ax1, 11.0, 12.8, H - .7, r"$\dot I_2'$")
ax1.text(14.25, H / 2, r"$\dot V_2'=a\dot V_2$", ha="left", va="center", color=C)
ax1.text(7.0, -.9, r"$r_2'=a^2r_2,\quad x_2'=a^2x_2$   (quy về sơ cấp)", ha="center", va="top")
ax1.set_title("(a) Mạch T quy về phía sơ cấp (một pha)", loc="left", fontsize=10)

# (b) mạch L gần đúng: nhánh từ hóa dời ra đầu nguồn
ladder(ax2, 14.0, (3.4, 5.2),
       [("r", r"$r$", 5.7, 9.2), ("x", r"$jx$", 9.2, 14.0)],
       r"$\dot V_1$")
iarrow(ax2, .5, 2.2, H - .7, r"$\dot I_1$")
varrow(ax2, 4.3, H - .5, H - 1.4, r"$\dot I_0$")
iarrow(ax2, 10.5, 12.5, H - .7, r"$\dot I_2'$")
ax2.text(14.25, H / 2, r"$\dot V_2'$", ha="left", va="center", color=C)
ax2.text(5.5, -.9, r"$r=r_1+r_2',\quad x=x_1+x_2'$   (nhánh từ hóa dời ra đầu nguồn)", ha="center", va="top")
ax2.set_title("(b) Mạch L gần đúng", loc="left", fontsize=10)
for ax in (ax1, ax2):
    ax.set_xlim(-1.4, 18)
    ax.set_ylim(-1.8, H + 1.2)
    ax.set_aspect("equal", adjustable="box")
fig.tight_layout()
save(fig, OUT)
