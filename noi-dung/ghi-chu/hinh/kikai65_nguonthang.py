# Hình KIKAI-6-5: nguồn sáng thẳng vô hạn. E_O = F/(2πh) ngay dưới; E_P/E_O = h²/(h²+x²), =1/2 khi x = h.
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle
from hinh_lib import save

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.6, 2.9), gridspec_kw={"width_ratios": [1, 1.15]})
# trái: hình học (nhìn theo mặt cắt vuông góc với nguồn)
ax1.axis("off"); ax1.grid(False); ax1.set_aspect("equal")
h, x = 2.0, 2.0
ax1.add_patch(Circle((0, h), .17, fc="#e6a700", ec="#243c49"))
ax1.text(.3, h + .25, "nguồn thẳng\n(F lm/m)", fontsize=8)
ax1.plot([-1.5, 4.2], [0, 0], color="#243c49", lw=1.6)
ax1.text(4.2, -.35, "mặt phẳng\nđược chiếu", fontsize=8, ha="right", va="top")
ax1.plot([0, 0], [0, h - .17], "--", color="#555", lw=1)
ax1.plot([0, x], [h - .17*0, 0], color="#e6a700", lw=1.2)
ax1.plot([0, x], [0, 0], "o", color="#243c49", ms=4)
ax1.text(-.15, 0.1, "O", ha="right", va="bottom", fontsize=9)
ax1.text(x + .05, 0.1, "P", ha="left", va="bottom", fontsize=9)
ax1.text(.1, h/2, "h", ha="left", fontsize=9)
ax1.text(x/2, -.1, "x", ha="center", va="top", fontsize=9)
ax1.annotate(r"$E_O=\dfrac{F}{2\pi h}$", (0, 0), (-1.55, 0.75), fontsize=8.5, ha="left")
ax1.text(0.9, 1.0 + .25, r"$E_P=\dfrac{Fh}{2\pi(h^2+x^2)}$", fontsize=8.5, rotation=0, ha="left", va="center") if False else None
ax1.set_xlim(-1.6, 4.3); ax1.set_ylim(-1.1, 2.9)
ax1.set_title("hình học", fontsize=9, loc="left")
# phải: đường cong
u = np.linspace(0, 3, 200)
ax2.plot(u, 1/(1 + u**2), color="#235c72", label=r"$E_P/E_O=h^2/(h^2+x^2)$")
ax2.plot(u, 1/np.sqrt(1 + u**2), "--", color="tab:gray", lw=1.1, label=r"sai: $h/\sqrt{h^2+x^2}$")
ax2.plot([1], [0.5], "o", color="#c0392b", ms=5)
ax2.annotate(r"$x=h$: tỉ số 1/2", (1, .5), xytext=(1.25, .72), fontsize=8, arrowprops=dict(arrowstyle="-", color="#c0392b"))
ax2.set(xlabel=r"khoảng cách ngang $x/h$ (gốc tại O)", ylabel=r"$E_P/E_O$", ylim=(0, 1.05))
ax2.legend(frameon=False, fontsize=7.5, loc="upper right")
ax2.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
