# Hình cho GOC-10: ký hiệu và điều kiện dẫn/khóa của diode, thyristor (SCR), IGBT.
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Circle
from hinh_lib import save

C = "#235c72"
fig, axs = plt.subplots(1, 3, figsize=(6.6, 3.3))

def base(ax, title):
    ax.set_xlim(-2.2, 2.4); ax.set_ylim(-3.6, 2.3); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title(title, fontsize=9.5)

def diode(ax, x0=0, bar=True):
    """Diode dọc: anode ở trên, cathode ở dưới, dòng chảy từ trên xuống."""
    ax.plot([x0, x0], [1.6, .7], color=C, lw=1.6)
    ax.add_patch(Polygon([[x0-.55, .7], [x0+.55, .7], [x0, -.1]], closed=True, fc="#eef4f5", ec=C, lw=1.6))
    ax.plot([x0-.6, x0+.6], [-.1, -.1], color=C, lw=1.8)
    ax.plot([x0, x0], [-.1, -.9], color=C, lw=1.6)
    ax.text(x0-.25, 1.45, "A", fontsize=8, ha="right"); ax.text(x0-.25, -.75, "K", fontsize=8, ha="right")

# Diode
a = axs[0]; base(a, "Diode"); diode(a)
a.text(0, -1.5, "dẫn khi $V_{AK}>0$", ha="center", fontsize=8.5, color="tab:green")
a.text(0, -2.1, "khóa khi $V_{AK}<0$", ha="center", fontsize=8.5, color="tab:red")
a.text(0, -2.9, "tự dẫn/tự khóa,\nkhông có cực điều khiển", ha="center", fontsize=7.5, color="gray")
# Thyristor
a = axs[1]; base(a, "Thyristor (SCR)"); diode(a)
a.plot([.3, 1.1], [-.1, -.7], color=C, lw=1.6)
a.text(1.2, -.85, "G", fontsize=8, ha="left")
a.text(0, -1.5, "dẫn: $V_{AK}>0$ và có xung G", ha="center", fontsize=8, color="tab:green")
a.text(0, -2.1, "tắt: dòng anôt < dòng duy trì", ha="center", fontsize=8, color="tab:red")
a.text(0, -2.9, "cổng chỉ kích dẫn,\nkhông tắt được (trừ GTO)", ha="center", fontsize=7.5, color="gray")
# IGBT / MOSFET
a = axs[2]; base(a, "IGBT (MOSFET tương tự)")
a.plot([-.1, -.1], [.95, -.55], color=C, lw=2.4)  # kênh
a.plot([-.1, .7], [.85, .85], color=C, lw=1.6); a.plot([.7, .7], [.85, 1.6], color=C, lw=1.6)  # C
a.plot([-.1, .7], [-.45, -.45], color=C, lw=1.6); a.plot([.7, .7], [-.45, -1.0], color=C, lw=1.6)  # E
a.plot([-.45, -.45], [.9, -.5], color=C, lw=1.8)  # cổng cách điện
a.plot([-1.3, -.45], [.2, .2], color=C, lw=1.6)
a.text(-1.3, .35, "G", fontsize=8, ha="right"); a.text(.85, 1.45, "C", fontsize=8); a.text(.85, -.9, "E", fontsize=8)
a.text(0, -1.5, "dẫn: $V_{GE}$ đủ lớn và $V_{CE}>0$", ha="center", fontsize=8, color="tab:green")
a.text(0, -2.1, "khóa: bỏ điện áp cổng", ha="center", fontsize=8, color="tab:red")
a.text(0, -2.9, "bật và tắt đều bằng cổng\n(tự tắt được)", ha="center", fontsize=7.5, color="gray")
a.set_xlim(-2.4, 2.4)
fig.tight_layout()
save(fig, OUT)
