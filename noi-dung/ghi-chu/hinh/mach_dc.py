# Hình cho KIKAI-3-4: ba mạch máy một chiều: (a) động cơ kích từ song song, (b) máy phát kích từ song song, (c) động cơ nối tiếp.
# Bộ dựng chạy file này bằng runpy và truyền biến OUT (đường dẫn SVG đích).
import matplotlib.pyplot as plt
import schemdraw
import schemdraw.elements as elm
from matplotlib.patches import Circle
from hinh_lib import save

C = "#235c72"
RED = "#b3402f"
H = 3.0


class Pic:
    def __init__(self, ax):
        self.ax = ax
        self.d = schemdraw.Drawing(canvas=ax, show=False)
        self.d.config(fontsize=10, color=C)

    def wire(self, *pts):
        for a, b in zip(pts, pts[1:]):
            self.d += elm.Line().at(a).to(b)

    def res(self, a, b, label, pos):
        self.d += elm.Resistor().at(a).to(b)
        self.ax.text(*pos, label, color=C, va="center", ha="left" if pos[0] > a[0] else "right")

    def emf(self, x, y0, y1):
        """Nguồn sức điện động E dạng vòng tròn, cực + ở phía trên."""
        yc = (y0 + y1) / 2
        self.d += elm.Line().at((x, y0)).to((x, yc - .5))
        self.d += elm.Line().at((x, yc + .5)).to((x, y1))
        self.ax.add_patch(Circle((x, yc), .5, fc="white", ec=C, lw=2, zorder=3))
        self.ax.text(x, yc, "E", ha="center", va="center", color=C, zorder=4)
        self.ax.text(x + .12, yc + .72, "+", ha="left", va="center", color=C, fontsize=9)
        self.ax.text(x + .12, yc - .72, "\u2212", ha="left", va="center", color=C, fontsize=9)

    def dots(self, *pts, open_=False):
        for p in pts:
            self.d += elm.Dot(open=open_).at(p)

    def finish(self):
        self.d.draw(show=False)


def arrow(ax, p0, p1, label, lpos, ha):
    ax.annotate("", xy=p1, xytext=p0,
                arrowprops={"arrowstyle": "-|>", "color": RED, "lw": 1.5, "shrinkA": 0, "shrinkB": 0})
    ax.text(*lpos, label, color=RED, ha=ha, va="center")


fig, axs = plt.subplots(1, 3, figsize=(6.6, 3.0))
for ax in axs:
    ax.axis("off")
a, b, c = axs

# (a) động cơ kích từ song song
p = Pic(a)
p.wire((0, H), (3.2, H)); p.wire((3.2, H), (5.4, H)); p.wire((0, 0), (5.4, 0))
p.res((3.2, H), (3.2, 1.9), r"$R_a$", (3.5, 2.45))
p.emf(3.2, 1.9, 0)
p.wire((5.4, H), (5.4, 2.1)); p.res((5.4, 2.1), (5.4, .9), r"$R_f$", (5.7, 1.5)); p.wire((5.4, .9), (5.4, 0))
p.dots((3.2, H), (3.2, 0), (5.4, H), (5.4, 0)); p.dots((0, H), (0, 0), open_=True)
p.finish()
a.text(-.3, H / 2, "V", ha="right", va="center", color=C)
arrow(a, (.5, H + .35), (1.9, H + .35), r"$I$", (1.2, H + .75), "center")
arrow(a, (2.85, 2.8), (2.85, 2.1), r"$I_a$", (2.65, 2.45), "right")
arrow(a, (5.05, 2.8), (5.05, 2.2), r"$I_f$", (4.85, 2.5), "right")
a.text(2.7, -.8, r"$V = E + R_aI_a$", ha="center", va="top")
a.text(2.7, -1.7, r"$I = I_a + I_f$", ha="center", va="top")
a.set_title("(a) Động cơ\nkích từ song song", fontsize=9)

# (b) máy phát kích từ song song
p = Pic(b)
p.wire((0, 0), (5.4, 0)); p.wire((0, H), (5.4, H))
p.emf(1.0, 0, 1.2); p.res((1.0, 1.2), (1.0, 2.4), r"$R_a$", (1.3, 1.85)); p.wire((1.0, 2.4), (1.0, H))
p.wire((3.0, H), (3.0, 2.1)); p.res((3.0, 2.1), (3.0, .9), r"$R_f$", (3.3, 1.5)); p.wire((3.0, .9), (3.0, 0))
p.dots((1.0, H), (1.0, 0), (3.0, H), (3.0, 0)); p.dots((5.4, H), (5.4, 0), open_=True)
p.finish()
b.text(5.7, H / 2, "V", ha="left", va="center", color=C)
arrow(b, (.65, 2.0), (.65, 2.7), r"$I_a$", (.45, 2.35), "right")
arrow(b, (3.4, H + .35), (4.8, H + .35), r"$I$", (4.1, H + .75), "center")
arrow(b, (2.65, 2.8), (2.65, 2.2), r"$I_f$", (2.45, 2.5), "right")
b.text(2.7, -.8, r"$E = V + R_aI_a$", ha="center", va="top")
b.text(2.7, -1.7, r"$I_a = I + I_f$", ha="center", va="top")
b.set_title("(b) Máy phát\nkích từ song song", fontsize=9)

# (c) động cơ nối tiếp
p = Pic(c)
p.wire((0, H), (.4, H)); p.res((.4, H), (2.3, H), r"$R_s$", (1.35, H + .5))
p.d += elm.Line().at((2.3, H)).to((2.4, H)); p.res((2.4, H), (4.3, H), r"$R_a$", (3.35, H + .5))
p.wire((4.3, H), (5.0, H), (5.0, 2.0)); p.emf(5.0, 0, 2.0); p.wire((5.0, 0), (0, 0))
p.dots((0, H), (0, 0), open_=True)
p.finish()
c.text(-.3, H / 2, "V", ha="right", va="center", color=C)
arrow(c, (.5, H - .6), (1.9, H - .6), r"$I_a$", (1.2, H - 1.05), "center")
c.text(2.5, -.8, r"$V = E + (R_a + R_s)I_a$", ha="center", va="top")
c.text(2.5, -1.7, "cùng một dòng $I_a$ chạy qua kích từ", ha="center", va="top", fontsize=8.5, color="#555")
c.set_title("(c) Động cơ\nkích từ nối tiếp", fontsize=9)

for ax in axs:
    ax.set_xlim(-.9, 6.6)
    ax.set_ylim(-2.2, 4.4)
    ax.set_aspect("equal", adjustable="box")
fig.tight_layout()
save(fig, OUT)
