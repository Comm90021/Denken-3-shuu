# Hình cho KIKAI-7-5: trái: bơm nhiệt (ví dụ của bài: 7.0 kW sưởi, COP 3.5); phải: đặc tính rủ của nguồn hàn hồ quang (số minh họa).
# Bộ dựng chạy file này bằng runpy và truyền biến OUT.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from hinh_lib import save

C = "#235c72"
Qh, cop = 7.0, 3.5
W = Qh / cop          # kW, điện vào
Q1 = Qh - W           # kW, nhiệt hút từ nguồn lạnh (Q2 = Q1 + W)

fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.8, 3.3), gridspec_kw={"width_ratios": [1.1, 1]})
ax = a1
ax.set_xlim(0, 7); ax.set_ylim(0, 6.5); ax.axis("off"); ax.grid(False)
ax.set_title("Bơm nhiệt (chu trình Carnot ngược)", fontsize=9, color=C)

def box(x, y, w, h, t, fc="#eef4f5"):
    ax.add_patch(Rectangle((x, y), w, h, fc=fc, ec=C, lw=1.4))
    ax.text(x + w / 2, y + h / 2, t, ha="center", va="center", fontsize=8)

box(1.7, 4.6, 2.2, 0.8, "bình ngưng\n(thả nhiệt)", "#f7d9cf")
box(1.7, 0.9, 2.2, 0.8, "bình bay hơi\n(hút nhiệt)", "#d6e8f2")
box(4.4, 2.5, 1.3, 0.9, "máy nén")
box(0.1, 2.5, 1.3, 0.9, "van\ntiết lưu")
def ar(p, q, **k):
    ax.annotate("", xy=q, xytext=p, arrowprops={"arrowstyle": "-|>", "color": k.get("color", C), "lw": k.get("lw", 1.4)})
# vòng môi chất: bay hơi -> máy nén -> ngưng -> van -> bay hơi
ax.plot([3.9, 5.05], [1.3, 1.3], color=C, lw=1.4); ar((5.05, 1.3), (5.05, 2.5))
ax.plot([5.05, 5.05], [3.4, 5.0], color=C, lw=1.4); ar((5.05, 5.0), (3.9, 5.0))
ax.plot([1.7, 0.75], [5.0, 5.0], color=C, lw=1.4); ar((0.75, 5.0), (0.75, 3.4))
ax.plot([0.75, 0.75], [2.5, 1.3], color=C, lw=1.4); ar((0.75, 1.3), (1.7, 1.3))
# năng lượng
ar((2.8, 5.45), (2.8, 6.1), color="#b03030", lw=1.8)
ax.text(2.8, 5.75, "", fontsize=8)
ax.text(2.95, 6.0, r"$Q_2$ = %.1f kW (ra nơi nóng)" % Qh, fontsize=8, color="#b03030", va="center")
ar((2.8, 0.3), (2.8, 0.85), color="#2a6fa8", lw=1.8)
ax.text(2.95, 0.3, r"$Q_1$ = %.1f kW (từ nơi lạnh)" % Q1, fontsize=8, color="#2a6fa8", va="center")
ar((6.6, 2.95), (5.75, 2.95), color="#555", lw=1.8)
ax.text(5.5, 3.65, "", fontsize=8)
ax.text(5.2, 2.2, "$W$ = %.1f kW" % W, fontsize=8, ha="left", va="top", color="#555")
ax.text(3.0, 3.0, "$Q_2 = Q_1 + W$\nCOP $= Q_2/W$ = %.1f" % cop, ha="center", va="center", fontsize=8.5)

# hàn hồ quang
V0, Isc = 70.0, 400.0
I = np.linspace(20, 400, 300)
src = V0 * (1 - I / Isc)
def arc(l, I):
    return 14 + 2 * l + 100 / I
def op(l):
    f = lambda i: V0 * (1 - i / Isc) - arc(l, i)
    lo, hi = 30.0, 390.0
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
    return (lo + hi) / 2
l1, l2 = 3.0, 6.0
i1, i2 = op(l1), op(l2)
a2.plot(I, src, color="#235c72", lw=1.8, label="nguồn rủ")
a2.plot(I, np.full_like(I, 50), color="tab:gray", ls="--", lw=1.2, label="nguồn phẳng (so sánh)")
for l, ls in ((l1, "-"), (l2, "-")):
    a2.plot(I, arc(l, I), color="#e08a00", lw=1.4)
a2.text(110, arc(l1, 110) - 4.5, "hồ quang %.0f mm" % l1, ha="left", fontsize=7.5, color="#e08a00")
a2.text(110, arc(l2, 110) + 1.5, "hồ quang %.0f mm" % l2, ha="left", fontsize=7.5, color="#e08a00")
for i, l in ((i1, l1), (i2, l2)):
    a2.plot([i], [arc(l, i)], "o", color="tab:red", ms=4)
# nguồn phẳng
def opflat(l, v=50):
    return 100 / (v - 14 - 2 * l)
a2.set(xlabel="dòng hàn $I$ [A]", ylabel="điện áp [V]", title="Đặc tính rủ (số minh họa)", xlim=(0, 420), ylim=(0, 80))
a2.annotate("hồ quang dài ra: dòng\nchỉ đổi %.0f A (rủ)" % abs(i1 - i2), (i2, arc(l2, i2)), xytext=(130, 62), fontsize=7.5,
            arrowprops={"arrowstyle": "-", "color": "gray"})
a2.legend(frameon=False, fontsize=7.5, loc="lower left")
a2.spines[["top", "right"]].set_visible(False)
a2.title.set_fontsize(9)
fig.tight_layout()
save(fig, OUT)
