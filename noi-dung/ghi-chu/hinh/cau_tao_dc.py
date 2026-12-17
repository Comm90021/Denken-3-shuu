# Hình cho KIKAI-3-1: mặt cắt máy điện một chiều 4 cực.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Wedge, Rectangle, Polygon, FancyArrowPatch
from hinh_lib import save

fig, ax = plt.subplots(figsize=(6.6, 4.0))
fig.subplots_adjust(0, 0, 1, 1)
ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
ax.set_xlim(-2.0, 2.0); ax.set_ylim(-1.3, 1.3)
R = 1.1
ax.add_patch(Wedge((0, 0), R, 0, 360, width=0.12, fc="#8b9aa0", ec="#5b6a70"))  # gông
Ri = R - 0.12
def rot(pts, ang):
    c, s = np.cos(ang), np.sin(ang)
    return [(x*c - y*s, x*s + y*c) for x, y in pts]
polesN = [90, 270]; pole_lab = {90: "N", 270: "N", 0: "S", 180: "S"}
for deg in (90, 0, 270, 180):
    a = np.radians(deg - 90)
    # cực từ: thân + mũ cực (tọa độ cho cực ở trên, xoay lại)
    body = [(-0.13, Ri), (0.13, Ri), (0.13, 0.70), (-0.13, 0.70)]
    shoe = [(-0.28, 0.70), (0.28, 0.70), (0.30, 0.60), (-0.30, 0.60)]
    ax.add_patch(Polygon(rot(body, a), fc="#d5dbde", ec="#555", lw=.8))
    ax.add_patch(Polygon(rot(shoe, a), fc="#d5dbde", ec="#555", lw=.8))
    for yy in (0.0,):
        coil = [(-0.27, 0.92), (-0.13, 0.92), (-0.13, 0.72), (-0.27, 0.72)]
        coil2 = [(0.13, 0.92), (0.27, 0.92), (0.27, 0.72), (0.13, 0.72)]
        ax.add_patch(Polygon(rot(coil, a), fc="#e9b44c", ec="#7a5a10", lw=.8))
        ax.add_patch(Polygon(rot(coil2, a), fc="#e9b44c", ec="#7a5a10", lw=.8))
    x, y = rot([(0, 0.66)], a)[0]
    ax.text(x*0.88, y*0.88 if False else y*0.88, pole_lab[deg], ha="center", va="center", fontsize=10, fontweight="bold", color="#b02a2a")
# phần ứng
ax.add_patch(Circle((0, 0), 0.52, fc="#bcc6ca", ec="#6b7a80", lw=.8))
ax.add_patch(Circle((0, 0), 0.20, fc="#e0b080", ec="#7a5a30", lw=.8))   # cổ góp
for k in range(16):
    t = np.radians(k*22.5)
    ax.plot([0.20*np.cos(t)]*1, [0.20*np.sin(t)], ".", ms=0)
    ax.plot([0.14*np.cos(t), 0.20*np.cos(t)], [0.14*np.sin(t), 0.20*np.sin(t)], color="#7a5a30", lw=.6)
ax.add_patch(Circle((0, 0), 0.07, fc="#6b7a80", ec="#333"))
# thanh dẫn: chấm / chéo
for k in range(16):
    t = np.radians(k*22.5 + 11)
    x, y = 0.44*np.cos(t), 0.44*np.sin(t)
    ax.add_patch(Circle((x, y), 0.045, fc="white", ec="#333", lw=.6))
    # máy 4 cực: dưới hai cực S (0°, 180°) dòng ra, dưới hai cực N (90°, 270°) dòng vào; đổi chiều ở trục trung tính 45°, 135°...
    dot = np.cos(2*t) > 0
    if dot: ax.plot(x, y, ".", color="#333", ms=3)
    else: ax.plot(x, y, "x", color="#333", ms=3.5, mew=.9)
# chổi than ở cả 4 trục trung tính (giữa các cực)
for deg in (45, 135, 225, 315):
    a = np.radians(deg - 90)
    br = [(-0.07, 0.30), (0.07, 0.30), (0.07, 0.20), (-0.07, 0.20)]
    ax.add_patch(Polygon(rot([(-0.07, 0.34), (0.07, 0.34), (0.07, 0.20), (-0.07, 0.20)], a), fc="#333", ec="#000"))
    ax.plot(*zip(*rot([(0, 0.34), (0, 0.55)], a)), color="#333", lw=1.2)
# cực phụ
for deg in (45, 135, 225, 315):
    a = np.radians(deg - 90)
    ax.add_patch(Polygon(rot([(-0.07, Ri), (0.07, Ri), (0.07, 0.64), (-0.07, 0.64)], a), fc="#d5dbde", ec="#555", lw=.8))
    ax.add_patch(Polygon(rot([(-0.15, 0.64), (0.15, 0.64), (0.15, 0.58), (-0.15, 0.58)], a), fc="#d5dbde", ec="#555", lw=.8))
# đường từ thông: cực N (trên) -> phần ứng -> cực S (phải), qua gông
for (a0, a1) in ((90, 0), (270, 180)):
    pass
phi = dict(arrowstyle="-|>", mutation_scale=10, color="#235c72", lw=1.4, ls="-")
def flux(p, q, rad):
    ax.add_patch(FancyArrowPatch(p, q, connectionstyle=f"arc3,rad={rad}", **phi, zorder=6))
for a0, a1 in ((10, 80), (170, 100), (-10, -80), (190, 260)):
    p = (1.04*np.cos(np.radians(a0)), 1.04*np.sin(np.radians(a0)))
    q = (1.04*np.cos(np.radians(a1)), 1.04*np.sin(np.radians(a1)))
    flux(p, q, 0.25 if a1 > a0 else -0.25)
flux((0.0, 0.66), (0.0, 0.55), 0); flux((0.0, -0.66), (0.0, -0.55), 0)
flux((0.55, 0.0), (0.66, 0.0), 0); flux((-0.55, 0.0), (-0.66, 0.0), 0)
ax.text(0.15, 1.2, r"từ thông $\Phi$", color="#235c72", fontsize=8, ha="left")
def lab(txt, xy, xt, ha="left"):
    ax.annotate(txt, xy, xt, ha=ha, va="center", fontsize=8,
                arrowprops=dict(arrowstyle="-", color="#444", lw=.7), zorder=10)
lab("gông từ (khung)", (R-0.06, 0.2), (1.35, 0.55))
lab("cực từ chính", (-0.05, 0.85), (-1.9, 1.15))
lab("cuộn kích từ", (-0.2, 0.82), (-1.9, 0.8))
lab("cực phụ", (np.cos(np.radians(135))*0.92, np.sin(np.radians(135))*0.92), (-1.9, 0.45))
lab("phần ứng\n(thanh dẫn ⊙ ⊗)", (-0.4, -0.3), (-1.9, -0.25))
lab("cổ góp", (0.0, 0.0), (-1.9, -0.75))
lab("chổi than\n(trục trung tính)", (np.cos(np.radians(45))*0.28, np.sin(np.radians(45))*0.28), (1.35, 1.05))
lab("khe hở không khí", (0.56, -0.2), (1.35, -0.3))
ax.text(1.35, -1.0, "chấm: dòng ra\nchéo: dòng vào", fontsize=7, color="#555")
save(fig, OUT)
