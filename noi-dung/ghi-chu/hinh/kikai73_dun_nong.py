# Hình cho KIKAI-7-3: nhiệt độ theo thời gian / theo nhiệt cấp vào. Trái: ví dụ của bài (200 kg nước 15 → 75 °C, 3 h, η = 85 %).
# Phải: minh họa 1 kg nước đá −10 °C → hơi 100 °C+ (c nước đá và c hơi chọn minh họa; β = 333.6 và 2260 kJ/kg theo bài).
# Bộ dựng chạy file này bằng runpy và truyền biến OUT.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

c, m, t1, t2, T, eta = 4.186, 200.0, 15.0, 75.0, 3.0, 0.85
Q = c * m * (t2 - t1)
P = Q / (3600 * T * eta)

fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.6, 2.7))
t = np.linspace(0, T, 50)
a1.plot(t, t1 + (t2 - t1) * t / T, color="#235c72")
a1.plot([0, T], [t1, t2], "o", color="tab:red", ms=4)
a1.annotate(r"$\theta/t$ không đổi" + "\n" + r"$P$ = %.2f kW" % P, (1.2, t1 + (t2 - t1) * 1.2 / T), xytext=(10, -32), textcoords="offset points", fontsize=8)
a1.annotate("$Q$ = %.0f kJ" % Q, (T, t2), xytext=(-62, 6), textcoords="offset points", fontsize=8)
a1.set(xlabel="thời gian $T$ [h]", ylabel="nhiệt độ [°C]", title="Ví dụ: 200 kg nước, η = 85 %", ylim=(0, 100), xlim=(0, 3.2))

# minh họa: nhiệt cấp vào cho 1 kg
ci, cw, cs, bf, bv = 2.1, 4.186, 2.0, 333.6, 2260.0
segs = [(-10, 0, ci * 10, "nước đá\ntăng nhiệt"), (0, 0, bf, "nóng chảy\n$\\beta$ = 333.6"),
        (0, 100, cw * 100, "nước\ntăng nhiệt"), (100, 100, bv, "hóa hơi\n$\\beta$ = 2260"), (100, 120, cs * 20, "")]
x = 0.0
X, Y = [x], [segs[0][0]]
for ta, tb, dq, lab in segs:
    x += dq
    X.append(x); Y.append(tb)
a2.plot(X, Y, color="#235c72")
a2.annotate("nóng chảy\n$\\beta$ = 333.6 kJ/kg", (ci * 10 + bf / 2, 0), xytext=(700, -17), textcoords="data", fontsize=7.5,
            arrowprops={"arrowstyle": "-", "color": "gray"})
a2.text(1400, 105, "hóa hơi: $\\beta$ = 2260 kJ/kg", ha="center", fontsize=7.5, va="bottom")
a2.text(1100, 45, "$cm\\Delta t$ (nước)", fontsize=8)
a2.text(20, 12, "nước đá", fontsize=7.5, ha="left")
a2.set(xlabel="nhiệt cấp vào cho 1 kg [kJ] (minh họa)", ylabel="nhiệt độ [°C]", title="Đoạn ngang = ẩn nhiệt $\\beta m$", ylim=(-25, 135))
for ax in (a1, a2):
    ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
