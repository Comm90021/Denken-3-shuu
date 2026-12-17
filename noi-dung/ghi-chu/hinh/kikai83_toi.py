# Hình KIKAI-8-3: tời nâng và thang máy có đối trọng (M0 = Mn + Mc - Mb, đối trọng Mb = Mc + α·Mn, α = 0.4).
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from hinh_lib import save

M1, v1, eta1 = 2.5, 0.4, 0.85
P1 = 9.8 * M1 * v1 / eta1
alpha = 0.4

fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.6, 3.4))
for a in (ax, bx):
    a.axis("off"); a.grid(False); a.set_xlim(0, 10); a.set_ylim(0, 10)

# tời
ax.add_patch(Rectangle((1.0, 8.3), 5.0, 0.5, fc="#bbb", ec="#555"))
ax.add_patch(Circle((3.5, 7.2), 0.9, fc="#f6dcb0", ec="#a05a00", lw=1.5))
ax.text(3.5, 7.2, "tời", ha="center", va="center", fontsize=8)

ax.plot([2.65, 2.65], [7.2, 3.6], color="#333", lw=1.6)
ax.add_patch(Rectangle((1.9, 2.2), 1.5, 1.4, fc="#9fb4bd", ec="#235c72", lw=1.5))
ax.text(2.65, 2.9, r"$M_1$", ha="center", va="center", fontsize=10)
ax.annotate("", xy=(2.65, 1.0), xytext=(2.65, 2.2), arrowprops={"arrowstyle": "-|>", "color": "#c0392b", "lw": 1.6})
ax.text(2.9, 1.2, r"$9.8M_1$ (kN)", color="#c0392b", fontsize=8, va="center")
ax.annotate("", xy=(4.9, 5.4), xytext=(4.9, 3.0), arrowprops={"arrowstyle": "-|>", "color": "#1d7a3a", "lw": 1.8})
ax.text(5.15, 4.2, r"$v_1$", color="#1d7a3a", fontsize=10, va="center")
ax.text(5.0, 9.6, "Tời nâng: $P=9.8\\,M_1v_1/\\eta_1$", fontsize=8.5, ha="center")
ax.text(5.0, 0.0, "($M_1$=2.5 t, $v_1$=0.4 m/s, $\\eta_1$=0.85) → %.2f kW" % P1, fontsize=7.5, ha="center", va="center")

# thang máy
bx.add_patch(Rectangle((0.5, 8.4), 9.0, 0.5, fc="#bbb", ec="#555"))
bx.add_patch(Circle((5.0, 7.5), 0.9, fc="#f6dcb0", ec="#a05a00", lw=1.5))
bx.text(5.0, 7.5, "máy\nkéo", ha="center", va="center", fontsize=7)
bx.plot([4.1, 4.1], [7.5, 4.3], color="#333", lw=1.6)
bx.plot([5.9, 5.9], [7.5, 4.5], color="#333", lw=1.6)
bx.add_patch(Rectangle((2.9, 2.0), 2.4, 2.3, fc="#d9ecd0", ec="#235c72", lw=1.5))
bx.text(4.1, 3.15, r"cabin $M_c$" "\n" r"+ tải $M_n$", ha="center", va="center", fontsize=8)
bx.add_patch(Rectangle((5.2, 2.4), 1.4, 2.1, fc="#9fb4bd", ec="#235c72", lw=1.5))
bx.text(5.9, 3.45, "đối\ntrọng\n$M_b$", ha="center", va="center", fontsize=8)
bx.annotate("", xy=(4.1, 0.7), xytext=(4.1, 2.0), arrowprops={"arrowstyle": "-|>", "color": "#c0392b", "lw": 1.6})
bx.text(3.9, 1.0, r"$(M_c+M_n)g$", color="#c0392b", fontsize=8, ha="right", va="center")
bx.annotate("", xy=(5.9, 1.1), xytext=(5.9, 2.4), arrowprops={"arrowstyle": "-|>", "color": "#c0392b", "lw": 1.6})
bx.text(6.1, 1.3, r"$M_bg$", color="#c0392b", fontsize=8, va="center")
bx.text(5.0, 9.6, r"Thang máy: $M_0=M_n+M_c-M_b$", fontsize=8.5, ha="center")
bx.text(5.0, 0.0, r"$M_b=M_c+\alpha M_n$ ($\alpha$=0.4) → $M_0=0.6M_n$; $P=9.8M_0v/\eta$", fontsize=7.5, ha="center", va="center")
fig.tight_layout()
save(fig, OUT)
