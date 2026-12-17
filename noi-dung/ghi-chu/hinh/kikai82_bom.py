# Hình KIKAI-8-2: bơm nâng nước và chuỗi công suất (Q = 4 m³/min, H0 = 25 m, ηp = 0.78, k = 1.15, ηm = 0.93).
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch, Circle
from hinh_lib import save

Q, H0, etap, k, etam = 4, 25, 0.78, 1.15, 0.93
q = Q / 60
P0 = 9.8 * q * H0
P = 9.8 * k * q * H0 / etap
Pm = P / etam

fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.6, 3.2), gridspec_kw={"width_ratios": [1, 1.25]})
for a in (ax, bx):
    a.axis("off"); a.grid(False)

# trái: sơ đồ bơm
ax.set_xlim(0, 10); ax.set_ylim(0, 10)
ax.add_patch(Rectangle((0.2, 0.2), 3, 2.2, fc="#eef4f5", ec="#235c72"))
ax.add_patch(Rectangle((0.2, 0.2), 3, 1.6, fc="#a9cfe0", ec="none"))
ax.text(1.7, 1.0, "bể thấp", ha="center", va="center", fontsize=8)
ax.add_patch(Rectangle((6.2, 7.4), 3.4, 2.2, fc="#eef4f5", ec="#235c72"))
ax.add_patch(Rectangle((6.2, 7.4), 3.4, 1.6, fc="#a9cfe0", ec="none"))
ax.text(7.9, 8.2, "bể cao", ha="center", va="center", fontsize=8)
ax.plot([1.7, 1.7, 5.2], [1.4, 3.0, 3.0], color="#235c72", lw=3)
ax.plot([5.2, 8.0, 8.0], [3.0, 3.0, 8.0], color="#235c72", lw=3)
ax.add_patch(Circle((4.0, 3.0), 0.85, fc="#f6dcb0", ec="#a05a00", lw=1.5, zorder=5))
ax.text(4.0, 3.0, "bơm", ha="center", va="center", fontsize=8, zorder=6)
ax.annotate("", xy=(5.9, 1.8), xytext=(5.9, 8.0), arrowprops={"arrowstyle": "<->", "color": "#c0392b", "lw": 1.4})
ax.text(5.55, 6.3, r"$H_0$", color="#c0392b", ha="right", fontsize=11)
ax.text(5.55, 5.6, "cột áp\ntoàn phần", color="#c0392b", ha="right", fontsize=7.5, va="top")
ax.text(8.25, 5.2, r"$q$ (m³/s)", ha="left", fontsize=9, color="#235c72")
ax.annotate("", xy=(8.0, 6.6), xytext=(8.0, 5.6), arrowprops={"arrowstyle": "-|>", "color": "#235c72", "lw": 1.6})
ax.set_title("Bơm nâng nước lên cao", fontsize=9)

# phải: chuỗi công suất
bx.set_xlim(0, 10); bx.set_ylim(0, 10)
rows = [
    (8.2, r"Nước nhận được", r"$P_0=9.8\,qH_0$", "%.2f kW" % P0, "#d9ecd0"),
    (5.0, r"Trục bơm (động cơ phải trả)", r"$P=k\,P_0/\eta_p$", "%.2f kW" % P, "#f6dcb0"),
    (1.8, r"Điện vào động cơ", r"$P_m=P/\eta_m$", "%.2f kW" % Pm, "#f4c9c9"),
]
for y, name, form, val, col in rows:
    bx.add_patch(Rectangle((0.3, y - 1.1), 9.3, 2.3, fc=col, ec="#235c72"))
    bx.text(0.6, y + 0.65, name, fontsize=8.5, va="center")
    bx.text(0.6, y - 0.4, form, fontsize=10, va="center")
    bx.text(9.3, y - 0.4, val, fontsize=11, va="center", ha="right", weight="bold")
for y0, lab in [(7.05, r"$\times k/\eta_p$ (dư ×1.15, bơm hao 22 %)"), (3.85, r"$\div\ \eta_m$ (động cơ hao 7 %)")]:
    bx.annotate("", xy=(5, y0 - 1.0), xytext=(5, y0), arrowprops={"arrowstyle": "-|>", "color": "#235c72", "lw": 1.6})
    bx.text(5.4, y0 - 0.5, lab, fontsize=7.5, va="center")
bx.set_title(r"$Q=4$ m³/min, $H_0=25$ m, $\eta_p=0.78$, $k=1.15$, $\eta_m=0.93$", fontsize=8)
fig.tight_layout()
save(fig, OUT)
