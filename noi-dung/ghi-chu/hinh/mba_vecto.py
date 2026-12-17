# Hình cho KIKAI-1-2: giản đồ vectơ máy biến áp (mạch gần đúng quy về một phía), V1 = V2 + (r + jx)I.
# Số lấy từ ví dụ 1: p = 2 %, q = 4.583 %, cosθ = 0.8 chậm pha. Sụt áp phóng đại K lần.
from math import acos, cos, degrees, radians, sin, sqrt
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

K = 12
V2 = 100.0
th = degrees(acos(0.8))
p, q = 2.0, sqrt(25 - 4)
cI = (cos(radians(-th)), sin(radians(-th)))
I = 40.0
tI = radians(-th)
a = (V2, 0)                                   # mút V2
b = (a[0] + K*p*cos(tI), K*p*sin(tI))          # + rI
c = (b[0] + K*q*cos(tI + radians(90)), b[1] + K*q*sin(tI + radians(90)))  # + jxI = V1

C1, C2, C3 = "#235c72", "#b5461e", "#6b4aa0"
fig, ax = plt.subplots(figsize=(6.5, 3.4))
ax.set_aspect("equal"); ax.grid(False)
for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
ax.set_yticks([])
def arr(s, e, col, lw=1.8, ls="-"):
    ax.annotate("", xy=e, xytext=s, arrowprops=dict(arrowstyle="-|>", color=col, lw=lw, ls=ls, shrinkA=0, shrinkB=0))
arr((0, 0), a, C1)
arr(a, b, C2)
arr(b, c, C3)
arr((0, 0), c, "#243c49", lw=2)
arr((0, 0), (I*1.0 + 0, -I*0.75), "#2b8a3e", lw=1.5)
ax.text(I*1.0 + 2, -I*0.75 - 3, r"$\dot I$", color="#2b8a3e", ha="left", va="top")
ax.text(60, -3, r"$\dot V_2$", color=C1, ha="center", va="top")
ax.text((a[0]+b[0])/2 - 2, (a[1]+b[1])/2 - 3, r"$r\dot I$", color=C2, ha="right", va="top")
ax.text((b[0]+c[0])/2 + 2, (b[1]+c[1])/2, r"$jx\dot I$", color=C3, ha="left", va="center")
ax.text(c[0]/2 - 4, c[1]/2 + 4, r"$\dot V_1=\dot V_2+(r+jx)\dot I$", color="#243c49", ha="center", va="bottom", rotation=degrees(np.arctan2(c[1], c[0])), rotation_mode="anchor")
# góc θ
import numpy as np
t = np.linspace(-th, 0, 30)
ax.plot(28*np.cos(np.radians(t)), 28*np.sin(np.radians(t)), color="#2b8a3e", lw=1)
ax.text(31, -7, r"$\theta$", color="#2b8a3e", ha="left", va="center")
# hình chiếu lên trục V2 (nét đứt): V1 - V2 ≈ rI cosθ + xI sinθ
ax.plot([c[0], c[0]], [c[1], 0], ls=":", color="#8b9aa0", lw=1)
ax.plot([b[0], b[0]], [b[1], 0], ls=":", color="#8b9aa0", lw=1)
ax.plot([0, c[0]], [-14, -14], lw=0)  # giữ khoảng trống
y0 = -22
def brace(x0, x1, y, txt, col):
    ax.annotate("", xy=(x1, y), xytext=(x0, y), arrowprops=dict(arrowstyle="<->", color=col, lw=1.2, shrinkA=0, shrinkB=0))
    ax.text((x0+x1)/2, y - 2, txt, color=col, ha="center", va="top", fontsize=8.5)
ax.plot([a[0], a[0]], [0, y0 + 4], ls=":", color="#8b9aa0", lw=1)
brace(a[0], b[0], -22, r"$rI\cos\theta$", C2)
brace(b[0], c[0], -22, r"$xI\sin\theta$", C3)
ax.plot([b[0], b[0]], [0, -20], ls=":", color="#8b9aa0", lw=1)
ax.plot([c[0], c[0]], [0, -20], ls=":", color="#8b9aa0", lw=1)
ax.annotate(r"$V_1-V_2\approx rI\cos\theta+xI\sin\theta$" + "\n" + r"$\Rightarrow\ \varepsilon\approx p\cos\theta+q\sin\theta$",
            (0, 0), xytext=(2, -50), fontsize=9.5, ha="left", va="top", color="#243c49")
ax.text(c[0] + 2, c[1] + 8, r"sụt áp phóng đại %d lần" % K, color="#555", fontsize=8.5, ha="right", va="bottom", style="italic")
ax.set_xlim(-8, 165); ax.set_ylim(-62, 45)
ax.spines['bottom'].set_visible(False)
ax.set_xticks([])
fig.tight_layout()
save(fig, OUT)
