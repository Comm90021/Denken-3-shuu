# Hình KIKAI-6-2: LED = mối nối pn phân cực thuận, điện tử và lỗ trống tái hợp phát photon.
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from hinh_lib import save

fig, ax = plt.subplots(figsize=(6.5, 3.4))
ax.axis("off"); ax.grid(False)
ax.set_xlim(0, 10); ax.set_ylim(-0.2, 6.2)
ax.add_patch(Rectangle((1.5, 2.6), 3.5, 1.8, fc="#fbe3e3", ec="#243c49", lw=1.3))
ax.add_patch(Rectangle((5.0, 2.6), 3.5, 1.8, fc="#dfe9fb", ec="#243c49", lw=1.3))
ax.add_patch(Rectangle((4.65, 2.6), .7, 1.8, fc="#fff3b0", ec="none", alpha=.9))
ax.text(3.25, 5.0, "bán dẫn p (nhiều lỗ trống)", ha="center", fontsize=8.5)
ax.text(6.75, 5.0, "bán dẫn n (nhiều điện tử)", ha="center", fontsize=8.5)
ax.text(5.0, 2.3, "vùng tái hợp", ha="center", fontsize=7.5, color="#8a6d00")
rng = np.random.default_rng(3)
for x, y in [(2.0, 3.0), (2.6, 3.9), (3.1, 3.2), (3.7, 3.8), (4.1, 3.0)]:
    ax.add_patch(Circle((x, y), .13, fc="white", ec="#c0392b", lw=1.5))
for x, y in [(5.9, 3.1), (6.4, 3.9), (6.9, 3.2), (7.5, 3.8), (8.0, 3.0)]:
    ax.add_patch(Circle((x, y), .13, fc="#2c5aa0", ec="#2c5aa0"))
ax.annotate("", (4.6, 3.5), (2.0, 3.5), arrowprops=dict(arrowstyle="-|>", color="#c0392b", lw=1.2)) if False else None
ax.annotate("lỗ trống\n(chạy sang phải)", (4.4, 3.5), (2.6, 1.9), fontsize=7.5, color="#c0392b", ha="center", va="center",
            arrowprops=dict(arrowstyle="-|>", color="#c0392b", lw=1.3))
ax.annotate("điện tử\n(chạy sang trái)", (5.6, 3.5), (7.4, 1.9), fontsize=7.5, color="#2c5aa0", ha="center",
            arrowprops=dict(arrowstyle="-|>", color="#2c5aa0", lw=1.3))
# photon lượn sóng
t = np.linspace(0, 1, 100)
ax.plot(5.0 + 0.12*np.sin(t*30), 4.4 + t*1.1, color="#e6a700", lw=2)
ax.annotate("", (5.0, 5.75), (5.0, 5.4), arrowprops=dict(arrowstyle="-|>", color="#e6a700", lw=2))
ax.text(5.35, 5.8, "photon (ánh sáng)", color="#b07f00", fontsize=8.5, va="center")
# nguồn một chiều: + nối p, - nối n
ax.plot([3.25, 3.25, 4.5], [2.6, 0.9, 0.9], color="#243c49", lw=1.4)
ax.plot([6.75, 6.75, 5.5], [2.6, 0.9, 0.9], color="#243c49", lw=1.4)
ax.plot([4.5, 4.5], [0.5, 1.3], color="#243c49", lw=2.2)
ax.plot([5.5, 5.5], [0.7, 1.1], color="#243c49", lw=2.2)
ax.plot([4.5, 5.0], [0.9, 0.9], color="#243c49", lw=0)
ax.text(4.3, 1.45, "+", ha="right", fontsize=11, color="#c0392b", fontweight="bold")
ax.text(5.7, 1.45, "−", ha="left", fontsize=11, color="#2c5aa0", fontweight="bold")
ax.text(5.0, 0.0, "nguồn một chiều: cực + nối p, cực − nối n (phân cực thuận)", ha="center", fontsize=8)
ax.set_title("LED: tái hợp điện tử – lỗ trống ở mối nối pn thì phát sáng", fontsize=10, loc="left")
ax.text(9.9, 3.5, "LED trắng =\nLED xanh +\nlớp huỳnh\nquang vàng", fontsize=7.5, color="#555", ha="right", va="center",
        bbox=dict(boxstyle="round,pad=0.3", fc="#f4f8f9", ec="#b6c6cc"))
fig.tight_layout()
save(fig, OUT)
