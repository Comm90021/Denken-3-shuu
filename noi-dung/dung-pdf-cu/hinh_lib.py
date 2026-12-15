"""Đồ thị và sơ đồ SVG cho các bài điện. Góc của phasor tính bằng độ."""
from math import cos, radians, sin
from pathlib import Path

import matplotlib as mpl
from matplotlib import pyplot as plt
from matplotlib.patches import Rectangle

mpl.rcParams.update({"font.family": ["Segoe UI", "Yu Gothic", "Meiryo", "DejaVu Sans"],
                     "font.size": 10, "axes.grid": True, "axes.axisbelow": True,
                     "grid.alpha": .22, "grid.linewidth": .6, "svg.fonttype": "path",
                     "figure.figsize": (5.5, 2.8)})
LABEL_PT = 10  # khoảng lệch nhãn phasor so với đường mũi tên, tính bằng point


def arrow(ax, start, end, color="#235c72"):
    ax.annotate("", xy=end, xytext=start, arrowprops={
        "arrowstyle": "-|>", "color": color, "lw": 1.6, "shrinkA": 0, "shrinkB": 0})
    ax.update_datalim([start, end])
    ax.autoscale_view()


def phasor(ax, vecs, chain=False, origin=(0, 0)):
    """Vẽ các vectơ (độ lớn, góc độ, nhãn, màu). Nhãn nằm giữa mũi tên, lệch về phía trái hướng vectơ."""
    if not hasattr(ax, "_phasor_pts"):
        ax._phasor_pts, ax._phasor_labels, ax._phasor_segs = [], [], []
        ax.axhline(0, color="#8b9aa0", lw=.7, zorder=0)
        ax.axvline(0, color="#8b9aa0", lw=.7, zorder=0)
        ax.grid(False)
        ax.set_xticks([])
        ax.set_yticks([])
        for spine in ax.spines.values():
            spine.set_visible(False)
        ax.set_aspect("equal", adjustable="box")
    start = tuple(origin)
    ax._phasor_pts.append(start)
    for size, angle, label, color in vecs:
        end = (start[0] + size*cos(radians(angle)), start[1] + size*sin(radians(angle)))
        arrow(ax, start, end, color)
        ax._phasor_pts.append(end)
        ax._phasor_segs.append((start, end))
        normal = (-sin(radians(angle)), cos(radians(angle)))  # pháp tuyến hướng trái
        mid = ((start[0] + end[0]) / 2, (start[1] + end[1]) / 2)
        # Căn chữ về phía pháp tuyến để nhãn nằm hẳn một bên, không cắt mũi tên.
        ha = "right" if normal[0] < -.5 else "left" if normal[0] > .5 else "center"
        va = "top" if normal[1] < -.5 else "bottom" if normal[1] > .5 else "center"
        note = ax.annotate(label, mid, xytext=(normal[0]*LABEL_PT, normal[1]*LABEL_PT),
                           textcoords="offset points", ha=ha, va=va, color=color, zorder=3,
                           bbox={"boxstyle": "round,pad=0.12", "fc": "white", "ec": "none", "alpha": .9})
        note._phasor_normal = normal
        ax._phasor_labels.append(note)
        if chain:
            start = end
    _fit_phasor(ax)


def _fit_phasor(ax):
    """Giới hạn trục bao toàn bộ mũi tên, thêm 15 % mỗi phía."""
    def bounds(values):
        lo, hi = min(values), max(values)
        span = (hi - lo) or 1
        return lo - .15*span, hi + .15*span
    pts = ax._phasor_pts
    ax.set_xlim(*bounds([p[0] for p in pts]))
    ax.set_ylim(*bounds([p[1] for p in pts]))


def _crosses(ax, box, segs):
    """Đúng nếu đoạn mũi tên nào đi qua khung chữ (lấy mẫu dọc các đoạn, đơn vị pixel)."""
    for start, end in segs:
        a, b = ax.transData.transform(start), ax.transData.transform(end)
        for t in range(41):
            x, y = a[0] + (b[0]-a[0])*t/40, a[1] + (b[1]-a[1])*t/40
            if box.x0 <= x <= box.x1 and box.y0 <= y <= box.y1:
                return True
    return False


def _separate_labels(fig):
    """Đẩy nhãn phasor ra khỏi nhãn khác và khỏi mũi tên: thử cùng phía xa dần, rồi phía kia."""
    for ax in fig.axes:
        labels = getattr(ax, "_phasor_labels", [])
        if not labels:
            continue
        fig.canvas.draw()
        renderer = fig.canvas.get_renderer()
        placed = []
        for note in labels:
            nx, ny = note._phasor_normal
            for sign, step in [(1, 1), (1, 2), (1, 3), (1, 4), (-1, 1), (-1, 2), (-1, 3)]:
                note.xyann = (sign*step*LABEL_PT*nx, sign*step*LABEL_PT*ny)
                box = note.get_window_extent(renderer).expanded(1.1, 1.15)
                if not any(box.overlaps(other) for other in placed) and not _crosses(ax, box, ax._phasor_segs):
                    break
            placed.append(box)


def xy(ax, x, ys: dict, xlabel, ylabel, marks=None):
    for label, y in ys.items():
        ax.plot(x, y, label=label)
    ax.set(xlabel=xlabel, ylabel=ylabel)
    if ys:
        ax.legend(frameon=False)
    for px, py, label in marks or ():
        ax.plot(px, py, "o", color="#243c49", ms=4)
        ax.annotate(label, (px, py), xytext=(4, 4), textcoords="offset points")


def block(ax, xy, width, height, label):
    """Khối chữ nhật, xy là góc dưới bên trái."""
    ax.add_patch(Rectangle(xy, width, height, facecolor="#eef4f5", edgecolor="#235c72"))
    ax.text(xy[0]+width/2, xy[1]+height/2, label, ha="center", va="center")
    ax.autoscale_view()


def save(fig, OUT):
    path = Path(OUT)
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        _separate_labels(fig)
        fig.savefig(path, format="svg", bbox_inches="tight", pad_inches=.12)
    finally:
        plt.close(fig)
