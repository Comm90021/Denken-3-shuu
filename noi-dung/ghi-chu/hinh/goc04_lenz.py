# Hình cho GOC-04: chiều sức điện động theo Lenz (nam châm tiến vào cuộn) và dạng sóng Φ, e (N = 200, f = 50 Hz, Φm = 0.01 Wb).
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Ellipse
from hinh_lib import save

N, f, Pm = 200, 50, 0.01
C = "#235c72"
fig = plt.figure(figsize=(6.6, 3.0))
ax = fig.add_axes([.0, .05, .43, .9]); ax.set_aspect("equal"); ax.axis("off")
ax.set_xlim(-.2, 5.6); ax.set_ylim(-1.5, 3.2)
def arr(a, p, q, color=C, lw=1.5):
    a.annotate("", xy=q, xytext=p, arrowprops=dict(arrowstyle="-|>", color=color, lw=lw, shrinkA=0, shrinkB=0))
# nam châm di chuyển sang phải về phía cuộn
ax.add_patch(Rectangle((.0, 1.0), .9, .7, fc="tab:blue", ec="#243c49")); ax.add_patch(Rectangle((.9, 1.0), .9, .7, fc="tab:red", ec="#243c49"))
ax.text(.45, 1.35, "S", ha="center", va="center", color="white", fontweight="bold"); ax.text(1.35, 1.35, "N", ha="center", va="center", color="white", fontweight="bold")
arr(ax, (.9, 2.1), (1.9, 2.1), "k"); ax.text(1.4, 2.35, "tiến lại gần", ha="center", fontsize=8.5)
# cuộn dây (nhìn nghiêng): các vòng elip
for k in range(5):
    ax.add_patch(Ellipse((3.3 + k * .25, 1.35), .35, 1.3, fc="none", ec="#b5651d", lw=2))
# từ thông của nam châm hướng sang phải (Φ tăng)
arr(ax, (2.0, 1.55), (2.9, 1.55), "tab:blue"); arr(ax, (2.0, 1.15), (2.9, 1.15), "tab:blue")
ax.text(2.45, 1.95, r"$\Phi$ tăng →", ha="center", fontsize=8.5, color="tab:blue")
# từ thông cảm ứng ngược lại (hướng trái) bên trong cuộn
arr(ax, (4.3, .95), (3.4, .95), "tab:green", 1.8)
ax.text(3.85, .5, "từ thông cảm ứng\n(chống lại Φ tăng)", ha="center", va="top", fontsize=8, color="tab:green")
# dòng cảm ứng (mặt trước vòng cuối): sinh từ thông hướng trái trong cuộn
ax.text(2.85, -.55, "Lenz: dòng cảm ứng tạo từ trường\nchống lại sự thay đổi của Φ\n" + r"$e = -N\,\Delta\Phi/\Delta t$" + "\n(Φ hình sin: $E_m = 2\\pi fN\\Phi_m$ = %.0f V)" % (2 * np.pi * f * N * Pm), ha="center", va="top", fontsize=8.5,
        bbox=dict(boxstyle="round", fc="#eef4f5", ec=C))
# đồ thị
t = np.linspace(0, 40, 400)
Phi = Pm * np.sin(2 * np.pi * f * t * 1e-3) * 1e3  # mWb
e = -N * 2 * np.pi * f * Pm * np.cos(2 * np.pi * f * t * 1e-3)
bx = fig.add_axes([.54, .18, .44, .64])
bx.plot(t, Phi, color="tab:blue", label=r"$\Phi$ (mWb)")
bx.plot(t, e / 50, color="tab:red", label=r"$e$ (V, chia 50)")
bx.axhline(0, color="#8b9aa0", lw=.7)
bx.set(xlabel="t (ms)", ylabel=r"$\Phi$ [mWb], $e/50$ [V]", ylim=(-14.5, 14))
bx.legend(frameon=False, fontsize=8, loc="lower center", bbox_to_anchor=(.5, 1.0), ncol=2)
bx.spines[["top", "right"]].set_visible(False)
save(fig, OUT)
