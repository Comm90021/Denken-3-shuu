# Hình cho KIKAI-11-2: sáu cổng logic AND, OR, NOT, NAND, NOR, EX-OR, mỗi cổng kèm bảng chân trị.
# Ký hiệu theo MIL (hình D). NOT chỉ có một đầu vào A.
import matplotlib.pyplot as plt
from matplotlib.patches import PathPatch, Circle, Rectangle, Wedge, Polygon
from matplotlib.path import Path
from hinh_lib import save

C = "#235c72"; LW = 1.6

def body_and(ax, ox, oy):
    ax.add_patch(Polygon([(ox, oy), (ox+.55, oy), (ox+.55, oy+1), (ox, oy+1)], fc="#eef4f5", ec=C, lw=LW, closed=True))
    ax.add_patch(Wedge((ox+.55, oy+.5), .5, -90, 90, fc="#eef4f5", ec=C, lw=LW))
    return ox+1.05

def body_or(ax, ox, oy, xor=False):
    M, Q, L = Path.MOVETO, Path.CURVE3, Path.LINETO
    v = [(ox, oy), (ox+.7, oy), (ox+1.1, oy+.5),          # cạnh dưới đến mũi
         (ox+1.1, oy+.5), (ox+.7, oy+1), (ox, oy+1),      # cạnh trên
         (ox, oy+1), (ox+.3, oy+.5), (ox, oy)]            # cạnh lõm phía sau
    c = [M, Q, Q, L, Q, Q, L, Q, Q]
    ax.add_patch(PathPatch(Path(v, c), fc="#eef4f5", ec=C, lw=LW))
    if xor:
        v2 = [(ox-.17, oy+1), (ox+.13, oy+.5), (ox-.17, oy)]
        ax.add_patch(PathPatch(Path(v2, [M, Q, Q]), fc="none", ec=C, lw=LW))
    return ox+1.1

def body_not(ax, ox, oy):
    ax.add_patch(Polygon([(ox, oy), (ox+.95, oy+.5), (ox, oy+1)], fc="#eef4f5", ec=C, lw=LW, closed=True))
    return ox+.95

def bubble(ax, x, y):
    ax.add_patch(Circle((x+.09, y), .09, fc="white", ec=C, lw=LW, zorder=3))
    return x+.18

fig, axs = plt.subplots(2, 3, figsize=(6.8, 4.3))
ox, oy = 0.8, 0.9
gates = [("AND", "Y = A·B", lambda a, b: a & b, body_and, False, False),
         ("OR", "Y = A+B", lambda a, b: a | b, body_or, False, False),
         ("NOT", r"$Y=\overline{A}$", None, body_not, True, True),
         ("NAND", r"$Y=\overline{A\cdot B}$", lambda a, b: 1-(a & b), body_and, True, False),
         ("NOR", r"$Y=\overline{A+B}$", lambda a, b: 1-(a | b), body_or, True, False),
         ("EX-OR", r"$Y=A\overline{B}+\overline{A}B$", lambda a, b: a ^ b, body_or, False, False)]
for ax, (name, expr, f, body, inv, single) in zip(axs.ravel(), gates):
    ax.axis("off"); ax.grid(False); ax.set_aspect("equal")
    if body is body_or:
        xe = body_or(ax, ox, oy, xor=(name == "EX-OR"))
    else:
        xe = body(ax, ox, oy)
    if inv:
        xe = bubble(ax, xe, oy+.5)
    ins = [oy+.5] if single else [oy+.25, oy+.75]
    for yy, nm in zip(ins, ["A"] if single else ["B", "A"]):
        x1 = ox
        if body is body_or and not single:
            x1 = ox + (.14 if name != "EX-OR" else .14)
        ax.plot([ox-.55-(.17 if name == "EX-OR" else 0), x1], [yy, yy], color=C, lw=LW)
        ax.text(ox-.65-(.17 if name == "EX-OR" else 0), yy, nm, ha="right", va="center", fontsize=9)
    ax.plot([xe, xe+.45], [oy+.5, oy+.5], color=C, lw=LW)
    ax.text(xe+.55, oy+.5, "Y", ha="left", va="center", fontsize=9)
    ax.text(ox+.3, oy+1.35, name, fontsize=10, weight="bold", ha="left")
    ax.text(ox+.3, oy+1.0+.55-.0, "", fontsize=8)
    # bảng chân trị
    ty = oy - .38
    hdr = ["A", "Y"] if single else ["A", "B", "Y"]
    rows = [(0,), (1,)] if single else [(0, 0), (0, 1), (1, 0), (1, 1)]
    xs = [ox-.5, ox+.05, ox+.6] if not single else [ox-.1, ox+.45]
    for xx, hh in zip(xs, hdr):
        ax.text(xx, ty, hh, ha="center", va="center", fontsize=8, weight="bold", color=C)
    ax.plot([xs[0]-.25, xs[-1]+.25], [ty-.12, ty-.12], color=C, lw=.8)
    for i, r in enumerate(rows):
        y = ty - .3 - i*.26
        out = (1-r[0]) if single else int(f(*r))
        for xx, val in zip(xs, list(r)+[out]):
            ax.text(xx, y, str(val), ha="center", va="center", fontsize=8.5,
                    color="tab:red" if (xx == xs[-1] and val == 1) else "k")
    ax.text(ox+.3, ty-.3-4*.26-.05 if not single else ty-1.0, expr, fontsize=8.5, ha="left", va="center", color=C)
    ax.set_xlim(-.4, 3.4); ax.set_ylim(-1.35, 2.5)
fig.subplots_adjust(left=.01, right=.99, top=.99, bottom=.01, wspace=.02, hspace=.04)
save(fig, OUT)
