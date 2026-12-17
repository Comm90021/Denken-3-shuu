# Hình cho KIKAI-11-1: sơ đồ bậc thang (ladder) mạch tự giữ và mạch khóa liên động, kèm biểu đồ thời gian.
# Ký hiệu: tiếp điểm a (thường mở) = hai vạch; tiếp điểm b (thường đóng) = hai vạch có gạch chéo; cuộn rơle = vòng tròn.
# Biểu đồ thời gian: bấm BS1 tại t=1..2, bấm BS2 (dừng) tại t=5..6.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle
from hinh_lib import save

C = "#235c72"; RD = "tab:red"

def wire(ax, xs, ys, **k):
    ax.plot(xs, ys, color="k", lw=1.3, solid_capstyle="butt", **k)

def contact(ax, x, y, kind, label, ly=0.42, color=C):
    """Tiếp điểm trên dây ngang tại (x,y). kind 'a' hoặc 'b'. Dây hở trong khoảng x±0.14."""
    ax.plot([x-.14, x-.14], [y-.2, y+.2], color="k", lw=1.8)
    ax.plot([x+.14, x+.14], [y-.2, y+.2], color="k", lw=1.8)
    wire(ax, [x-.5, x-.14], [y, y]); wire(ax, [x+.14, x+.5], [y, y])
    if kind == "b":
        ax.plot([x-.28, x+.28], [y-.26, y+.26], color=RD, lw=1.3)
    ax.text(x, y+ly, label, ha="center", va="bottom", fontsize=7.8, color=color, linespacing=1.05)

def coil(ax, x, y, label, r=.26):
    wire(ax, [x-.7, x-r], [y, y]); wire(ax, [x+r, x+.7], [y, y])
    ax.add_patch(Circle((x, y), r, fc="white", ec="k", lw=1.5, zorder=3))
    ax.text(x, y, label, ha="center", va="center", fontsize=8.5, zorder=4)

def rails(ax, x0, x1, y0, y1):
    ax.plot([x0, x0], [y0, y1], color="k", lw=2.2); ax.plot([x1, x1], [y0, y1], color="k", lw=2.2)
    ax.text(x0, y1+.2, "+", ha="center", fontsize=9); ax.text(x1, y1+.2, "−", ha="center", fontsize=9)

fig = plt.figure(figsize=(6.8, 5.3))
gs = fig.add_gridspec(2, 2, width_ratios=[1.15, 1], height_ratios=[1, 1], hspace=.25, wspace=.12)

# (a) tự giữ
ax = fig.add_subplot(gs[0, 0]); ax.axis("off"); ax.grid(False)
rails(ax, 0, 6.6, -1.3, .5)
wire(ax, [0, .55], [0, 0])
contact(ax, 1.05, 0, "b", "BS2 (b)\nnút dừng")
wire(ax, [1.55, 2.2], [0, 0])
contact(ax, 2.7, 0, "a", "BS1 (a)\nnút khởi động")
wire(ax, [3.2, 4.2], [0, 0])
coil(ax, 4.9, 0, "R"); wire(ax, [5.6, 6.6], [0, 0])
wire(ax, [2.2, 2.2, 2.2], [0, -.9, -.9]); wire(ax, [3.2, 3.2], [0, -.9])
contact(ax, 2.7, -.9, "a", "R-a (tự giữ)", ly=-.62)
ax.text(0.0, 1.05, "(a) Mạch tự giữ", fontsize=9, weight="bold", va="bottom")
ax.set_xlim(-.3, 6.9); ax.set_ylim(-1.8, 1.4)

# biểu đồ thời gian của (a)
bx = fig.add_subplot(gs[0, 1]); bx.grid(False)
t = np.linspace(0, 8, 801)
bs1 = ((t >= 1) & (t < 2)).astype(float)
bs2 = ((t >= 5) & (t < 6)).astype(float)
R = np.zeros_like(t); on = False
for i, tt in enumerate(t):
    if bs1[i]: on = True
    if bs2[i]: on = False
    R[i] = on
for k, (sig, name) in enumerate([(R, "cuộn R có điện"), (bs2, "bấm BS2 (dừng)"), (bs1, "bấm BS1 (khởi động)")]):
    bx.step(t, sig*.6 + k*1.35, color=[C, "tab:gray", "tab:gray"][k], where="post", lw=1.8)
    bx.text(.05, k*1.35-.22, name, ha="left", va="center", fontsize=7.8)
bx.axvline(1.0, color="tab:red", ls=":", lw=.8); bx.axvline(2.0, color="tab:red", ls=":", lw=.8)
bx.text(2.15, 3.05, "buông BS1: R vẫn\ncó điện nhờ R-a", fontsize=7.5, color="tab:red", va="center")
bx.set_xlim(0, 8); bx.set_ylim(-.55, 3.5); bx.set_xlabel("thời gian", fontsize=8.5)
bx.set_yticks([]); bx.set_xticks([])
bx.spines[["top", "right", "left"]].set_visible(False)
bx.set_title("(b) Biểu đồ thời gian của (a)", fontsize=9, loc="left", weight="bold")

# (c) khóa liên động
cx = fig.add_subplot(gs[1, :]); cx.axis("off"); cx.grid(False)
rails(cx, 0, 9.8, -1.0, 2.5) if False else None
cx.plot([0, 0], [-0.8, 1.6], color="k", lw=2.2); cx.plot([9.8, 9.8], [-0.8, 1.6], color="k", lw=2.2)
cx.text(0, 1.8, "+", ha="center", fontsize=9); cx.text(9.8, 1.8, "−", ha="center", fontsize=9)
# rung A (trên): BSA(a) – B-b – cuộn A
wire(cx, [0, .6], [1.0, 1.0]); contact(cx, 1.1, 1.0, "a", "BS-A (a)\nkhởi động A")
wire(cx, [1.6, 2.6], [1.0, 1.0]); contact(cx, 3.1, 1.0, "b", "B-b\nchặn A", color=RD)
wire(cx, [3.6, 4.6], [1.0, 1.0]); coil(cx, 5.3, 1.0, "A"); wire(cx, [6.0, 9.8], [1.0, 1.0])
# rung B (dưới)
wire(cx, [0, .6], [-.3, -.3]); contact(cx, 1.1, -.3, "a", "BS-B (a)\nkhởi động B", ly=-.95)
wire(cx, [1.6, 2.6], [-.3, -.3]); contact(cx, 3.1, -.3, "b", "A-b\nchặn B", ly=-.95, color=RD)
wire(cx, [3.6, 4.6], [-.3, -.3]); coil(cx, 5.3, -.3, "B"); wire(cx, [6.0, 9.8], [-.3, -.3])
cx.text(6.7, .35, "Khi A có điện: tiếp điểm A-b mở,\nB không chạy được. Ngược lại,\nkhi B chạy thì B-b mở, A bị chặn.", fontsize=8, va="center", color=RD)
cx.text(0.0, 2.2, "(c) Khóa liên động: tiếp điểm b của rơle này nối tiếp vào cuộn của rơle kia",
        fontsize=9, weight="bold", va="bottom")
cx.set_xlim(-.3, 9.9); cx.set_ylim(-1.9, 2.6)

fig.subplots_adjust(left=.02, right=.98, top=.96, bottom=.04)
save(fig, OUT)
