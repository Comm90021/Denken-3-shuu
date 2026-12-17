# Hình cho GOC-03: mạch từ (lõi + cuộn N = 200 vòng + khe 1 mm) đặt cạnh mạch điện tương tự.
# Số theo ví dụ mẫu: l = 0.5 m, S = 4 cm², mur = 2000, I = 1 A.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from hinh_lib import save

mu0 = 4e-7 * np.pi; l, S, mur, N, I, lg = .5, 4e-4, 2000, 200, 1.0, 1e-3
Rfe = l / (mu0 * mur * S); Rg = lg / (mu0 * S); F = N * I; Phi = F / (Rfe + Rg)
C = "#235c72"
fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.6, 3.1))
for a in (ax, bx):
    a.set_aspect("equal"); a.axis("off"); a.grid(False)

def arr(a, p, q, color=C, lw=1.5):
    a.annotate("", xy=q, xytext=p, arrowprops=dict(arrowstyle="-|>", color=color, lw=lw, shrinkA=0, shrinkB=0))

# --- mạch từ ---
ax.set_xlim(-.4, 5.6); ax.set_ylim(-1.0, 4.6)
x0, y0, x1, y1, w = 1.0, .4, 4.6, 3.6, .55   # khung ngoài
ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc="#cfd9de", ec="#243c49", lw=1.2))
ax.add_patch(Rectangle((x0 + w, y0 + w), x1 - x0 - 2 * w, y1 - y0 - 2 * w, fc="white", ec="#243c49", lw=1.2))
# khe hở ở cạnh trên
gx = 3.4
ax.add_patch(Rectangle((gx, y1 - w - .02), .22, w + .04, fc="white", ec="none", zorder=3))
ax.plot([gx, gx], [y1 - w, y1], color="#243c49", lw=1.2, zorder=4); ax.plot([gx + .22, gx + .22], [y1 - w, y1], color="#243c49", lw=1.2, zorder=4)
ax.annotate("khe hở\n$l_g$ = 1 mm", (gx + .11, y1), xytext=(gx + .11, y1 + .6), ha="center", fontsize=8.5, arrowprops=dict(arrowstyle="-", color="#243c49"))
# cuộn dây ở cạnh trái: các vòng
for k in range(7):
    yy = 1.0 + k * .33
    ax.plot([x0 - .18, x0 + w + .18], [yy, yy + .16], color="#b5651d", lw=2.2, zorder=5)
ax.text(x0 - .3, 2.1, "N = 200\nvòng", ha="right", va="center", fontsize=8.5, color="#b5651d")
# dòng I vào cuộn
ax.plot([x0 - .18, .45], [1.0, 1.0], color="#b5651d", lw=1.4); ax.plot([x0 - .18, .45], [1.0 + 6 * .33 + .16, 1.0 + 6 * .33 + .16], color="#b5651d", lw=1.4)
ax.text(.45, .65, "I = 1 A", ha="center", fontsize=8.5, color="tab:red")
# đường từ thông giữa lõi (chiều theo bàn tay phải: dòng chạy ra phía người xem trên mặt trước...)
xm, ym = (x0 + w / 2, y0 + w / 2), (x1 - w / 2, y1 - w / 2)
pts = [(xm[0], ym[1]), (ym[0], ym[1]), (ym[0], xm[1]), (xm[0], xm[1]), (xm[0], ym[1])]
for p, q in [((xm[0], xm[1] + .3), (xm[0], ym[1] - .1))]:
    pass
cxm = (xm[0] + ym[0]) / 2; cym = (xm[1] + ym[1]) / 2
ax.plot([xm[0], ym[0]], [ym[1], ym[1]], color="tab:blue", ls="--", lw=1.4, zorder=6)
ax.plot([ym[0], ym[0]], [ym[1], xm[1]], color="tab:blue", ls="--", lw=1.4, zorder=6)
ax.plot([ym[0], xm[0]], [xm[1], xm[1]], color="tab:blue", ls="--", lw=1.4, zorder=6)
ax.plot([xm[0], xm[0]], [xm[1], ym[1]], color="tab:blue", ls="--", lw=1.4, zorder=6)
arr(ax, (2.2, ym[1]), (2.6, ym[1]), "tab:blue"); arr(ax, (ym[0], 2.1), (ym[0], 1.7), "tab:blue"); arr(ax, (2.6, xm[1]), (2.2, xm[1]), "tab:blue")
ax.text(cxm, cym, r"$\Phi$" + "\n(chạy vòng\nqua lõi và khe)", ha="center", va="center", fontsize=9, color="tab:blue")
ax.text(2.8, -.45, "Mạch từ", ha="center", fontweight="bold")
ax.text(2.8, -.95, r"$F = NI$ = %d A" % F, ha="center", fontsize=9)

# --- mạch điện tương tự ---
bx.set_xlim(-1.4, 4.4); bx.set_ylim(-1.0, 4.6)
def line(xs, ys): bx.plot(xs, ys, color="#243c49", lw=1.6)
def zig_h(xa, xb, y):
    xs = np.linspace(xa + .2, xb - .2, 13); ys = y + .2 * np.array([0] + [(-1) ** k for k in range(11)] + [0])
    line([xa, xa + .2], [y, y]); line(xs, ys); line([xb - .2, xb], [y, y])
xl, xr, yb_, yt_ = 0.0, 3.6, .4, 3.6
line([xl, xl], [yb_, 1.8]); line([xl, xl], [2.2, yt_])
line([xl - .3, xl + .3], [2.2, 2.2]); line([xl - .15, xl + .15], [1.8, 1.8])
bx.text(xl - .4, 2.2, "+", ha="right", va="center"); bx.text(xl - .4, 1.8, "−", ha="right", va="center")
bx.text(xl - .5, 3.0, r"$E$" + "\n(nguồn)", ha="right", va="center", fontsize=9, color=C)
line([xl, 1.0], [yt_, yt_]); zig_h(1.0, 2.2, yt_); line([2.2, xr], [yt_, yt_])
bx.text(1.6, yt_ + .4, r"$R$ (sắt)", ha="center", fontsize=9, color=C)
line([xr, xr], [yt_, 2.9]); zig_h_v = None
ys = np.linspace(1.15, 2.9, 13); xs = xr + .2 * np.array([0] + [(-1) ** k for k in range(11)] + [0])
line([xr, xr], [yb_, 1.15]); line(xs, ys)
bx.text(xr + .35, 2.0, r"$R$ (khe)" + "\nlớn hơn nhiều", ha="left", va="center", fontsize=9, color=C)
line([xl, xr], [yb_, yb_])
arr(bx, (1.5, yb_ + .02), (1.0, yb_ + .02), "tab:red")
bx.text(1.25, yb_ + .35, r"$I$", ha="center", color="tab:red")
bx.text(1.5, -.45, "Mạch điện tương tự", ha="center", fontweight="bold")
bx.text(1.5, -.95, r"$I = E/R$", ha="center", fontsize=9)
fig.suptitle("", y=1)
fig.text(.5, .01, r"$\Phi = F/(R_{fe}+R_g)$ = %.2f×10⁻⁴ Wb  (R$_{fe}$ = %.2f×10⁵, R$_g$ = %.2f×10⁶ H⁻¹)" % (Phi * 1e4, Rfe / 1e5, Rg / 1e6), ha="center", fontsize=8.5)
fig.tight_layout(rect=(0, .06, 1, 1))
save(fig, OUT)
