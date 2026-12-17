# Hình cho KIKAI-2-5: ba cuộn stato khi khởi động (đấu Y) và khi chạy (đấu Δ), điện áp lưới V (dây) không đổi.
# Y: mỗi cuộn chịu V/√3; Δ: mỗi cuộn chịu V. Dòng dây Y = (1/3) dòng dây Δ.
from math import cos, sin, radians, degrees, atan2
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib.transforms import Affine2D
from hinh_lib import save

C1, C2 = "#235c72", "#c0562a"
fig, (a0, a1) = plt.subplots(1, 2, figsize=(6.6, 3.0))
R = 1.3

def pt(deg, r=R, c=(0, 0)):
    return (c[0] + r*cos(radians(deg)), c[1] + r*sin(radians(deg)))

def coil(ax, p, q, name, color, frac=.34):
    """Cuộn dây: đoạn dây có hộp chữ nhật ở giữa, tên bên cạnh."""
    (x0, y0), (x1, y1) = p, q
    L = ((x1-x0)**2 + (y1-y0)**2) ** .5
    ang = degrees(atan2(y1 - y0, x1 - x0))
    cx, cy = (x0 + x1)/2, (y0 + y1)/2
    ax.plot([x0, x1], [y0, y1], color=color, lw=2, zorder=1)
    w, h = L*frac*1.6, .26
    rect = Rectangle((-w/2, -h/2), w, h, fc="white", ec=color, lw=2, zorder=2)
    rect.set_transform(Affine2D().rotate_deg(ang).translate(cx, cy) + ax.transData)
    ax.add_patch(rect)

for ax in (a0, a1):
    ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
    ax.set_xlim(-2.4, 2.4); ax.set_ylim(-2.1, 2.5)
angs = (90, 330, 210)
names = ("L1", "L2", "L3")
# Y: các đầu cuối nối chung
a0.set_title("Khởi động: đấu Y", fontsize=10, color=C1, weight="bold")
for ang, n, cname in zip(angs, names, "UVW"):
    p = pt(ang)
    coil(a0, (0, 0), p, cname, C1)
    a0.plot(*p, "o", color="k", ms=4)
    q = pt(ang, R + .6)
    a0.plot([p[0], q[0]], [p[1], q[1]], color="k", lw=1.8)
    a0.text(*pt(ang, R + .85), n, ha="center", va="center", fontsize=9)
a0.plot(0, 0, "o", color="k", ms=6)
a0.text(.15, .12, "N", fontsize=8)
a0.text(0, -1.85, r"mỗi cuộn chịu $V/\sqrt{3}$" + "\n" + r"dòng dây $=I_\Delta/3$, mômen $=T_\Delta/3$", ha="center", fontsize=8.5, color=C1, va="center")

# Δ: các cuộn nối vòng tam giác
a1.set_title("Chạy: đấu Δ", fontsize=10, color=C2, weight="bold")
P = [pt(a) for a in angs]
for i, cname in enumerate("UVW"):
    coil(a1, P[i], P[(i + 1) % 3], cname, C2)
for ang, n in zip(angs, names):
    p = pt(ang)
    a1.plot(*p, "o", color="k", ms=4)
    q = pt(ang, R + .6)
    a1.plot([p[0], q[0]], [p[1], q[1]], color="k", lw=1.8)
    a1.text(*pt(ang, R + .85), n, ha="center", va="center", fontsize=9)
a1.text(0, -1.85, r"mỗi cuộn chịu $V$" + "\n" + r"dòng dây $=I_\Delta$, mômen $=T_\Delta$", ha="center", fontsize=8.5, color=C2, va="center")
fig.tight_layout()
save(fig, OUT)
