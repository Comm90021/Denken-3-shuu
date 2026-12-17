# Hình cho KIKAI-10-1: bình điện phân CuSO4 (Cu2+, SO4 2-), nguồn một chiều.
# Giả định: anốt bằng đồng (tan ra), catốt bằng kim loại bất kỳ nhận lớp Cu bám.
# Cực + của nguồn nối với anốt; cực − nối với catốt. Dòng điện (quy ước) đi từ + qua anốt, dung dịch,
# catốt, về −; electron chạy ngược chiều đó trong dây ngoài (về phía catốt).
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from hinh_lib import save

C = "#235c72"; Cu = "#b87333"; RD = "tab:red"; BL = "tab:blue"
fig, ax = plt.subplots(figsize=(6.6, 3.6))
ax.axis("off"); ax.grid(False); ax.set_aspect("equal")
ax.add_patch(Rectangle((1.6, 0.0), 4.8, 3.0, fc="none", ec="#555", lw=2))
ax.add_patch(Rectangle((1.62, 0.02), 4.76, 2.4, fc="#d9edf3", ec="none"))
ax.text(4.0, 0.18, r"dung dịch điện ly $\mathrm{CuSO_4}$", ha="center", fontsize=8.5, color=C)
xa, xc = 2.5, 5.5
ax.add_patch(Rectangle((xa-0.12, 0.7), 0.24, 3.4, fc=Cu, ec="#333"))
ax.add_patch(Rectangle((xc-0.12, 0.7), 0.24, 3.4, fc="#8b9aa0", ec="#333"))
ax.add_patch(Rectangle((xc-0.12, 0.7), 0.24, 0.9, fc=Cu, ec="#333"))   # lớp Cu bám ở catốt
# dây + nguồn
yw = 4.6
ax.plot([xa, xa, 3.6], [4.1, yw, yw], color="k", lw=1.3)
ax.plot([4.0, 4.0], [yw, yw], color="k")
ax.plot([4.0, xc, xc], [yw, yw, 4.1], color="k", lw=1.3)
ax.plot([3.6, 3.6], [yw-0.28, yw+0.28], color="k", lw=2)       # vạch dài = cực +
ax.plot([4.0, 4.0], [yw-0.14, yw+0.14], color="k", lw=3.2)     # vạch ngắn = cực −
ax.text(3.45, yw+0.38, "+", fontsize=10, ha="right"); ax.text(4.15, yw+0.38, "−", fontsize=10)
ax.text(3.8, yw+0.85, "nguồn một chiều", ha="center", fontsize=8.5)
# dòng điện (đỏ) và electron (xanh) trong dây ngoài
ax.annotate("", xy=(2.9, yw), xytext=(3.3, yw), arrowprops=dict(arrowstyle="-|>", color=RD, lw=1.5))
ax.annotate("", xy=(5.3, yw), xytext=(4.8, yw), arrowprops=dict(arrowstyle="-|>", color=BL, lw=1.5))
ax.text(3.1, yw-0.4, "dòng điện $I$", color=RD, fontsize=8, ha="center", va="top") if False else None
ax.text(2.55, yw+0.12, r"dòng điện $I$", color=RD, fontsize=7.8, ha="right")
ax.text(5.1, yw+0.12, r"$e^-$", color=BL, fontsize=8.5, ha="left")
ax.text(xa, 4.4+0.15, "") 
ax.text(1.5, 4.25, "anốt (+)", ha="right", fontsize=8.5, va="center", weight="bold")
ax.text(6.5, 4.25, "catốt (−)", ha="left", fontsize=8.5, va="center", weight="bold")
# ion
for x, y in [(3.3, 2.05), (3.5, 1.45), (3.3, 0.85)]:
    ax.text(x, y, r"$\mathrm{Cu^{2+}}$", color=RD, fontsize=8, ha="center", va="center")
    ax.annotate("", xy=(x+1.0, y), xytext=(x+0.35, y), arrowprops=dict(arrowstyle="-|>", color=RD, lw=.9))
for x, y in [(4.9, 1.75), (4.6, 1.15)]:
    ax.text(x, y, r"$\mathrm{SO_4^{2-}}$", color=BL, fontsize=8, ha="center", va="center")
    ax.annotate("", xy=(x-1.0, y), xytext=(x-0.45, y), arrowprops=dict(arrowstyle="-|>", color=BL, lw=.9))
# phản ứng
ax.text(1.5, 3.0, "oxy hóa: nhả electron\n" + r"$\mathrm{Cu\to Cu^{2+}+2e^-}$", ha="right", va="center", fontsize=7.8, color=C)
ax.text(6.5, 3.0, "khử: nhận electron\n" + r"$\mathrm{Cu^{2+}+2e^-\to Cu}$", ha="left", va="center", fontsize=7.8, color=C)
ax.text(6.5, 1.15, "Cu bám vào catốt\n(khối lượng $w$)", ha="left", va="center", fontsize=7.8, color=Cu)
ax.text(1.5, 1.15, "Cu tan ra\nthành $\\mathrm{Cu^{2+}}$", ha="right", va="center", fontsize=7.8, color=Cu)
ax.text(4.0, -0.55, "ion dương về cực âm, ion âm về cực dương;  " + r"$w=\frac{1}{F}\frac{m}{n}It\eta$", ha="center", fontsize=8.5)
ax.set_xlim(-0.6, 8.6); ax.set_ylim(-1.0, 5.7)
fig.tight_layout()
save(fig, OUT)
