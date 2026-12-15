# Hình cho KIKAI-1-3: tổn hao và hiệu suất theo hệ số tải α (máy 100 kV·A, Pi = 400 W, Pcn = 1600 W, cosθ = 1).
# Bộ dựng chạy file này bằng runpy và truyền biến OUT (đường dẫn SVG đích).
import matplotlib.pyplot as plt
from hinh_lib import save

Pn, Pi, Pcn = 100e3, 400.0, 1600.0
xs = [i / 100 for i in range(5, 126)]
pc = [a * a * Pcn for a in xs]
eta = [100 * a * Pn / (a * Pn + Pi + a * a * Pcn) for a in xs]
alpham = (Pi / Pcn) ** 0.5
eta_m = 100 * alpham * Pn / (alpham * Pn + Pi + alpham * alpham * Pcn)
eta_1 = 100 * Pn / (Pn + Pi + Pcn)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.6, 2.5))
ax1.plot(xs, [Pi] * len(xs), color="tab:blue", label="tổn hao sắt $P_i$ (không đổi)")
ax1.plot(xs, pc, color="tab:red", label=r"tổn hao đồng $\alpha^2P_{cn}$")
ax1.plot([alpham], [Pi], "o", color="#243c49", ms=4)
ax1.annotate(r"bằng nhau ở $\alpha$ = %.1f" % alpham, (alpham, Pi), xytext=(6, 14), textcoords="offset points")
ax1.set(xlabel=r"hệ số tải $\alpha$", ylabel="W", ylim=(0, 2600))
ax1.legend(frameon=False, fontsize=8, loc="upper left")

ax2.plot(xs, eta, color="#235c72")
ax2.plot([alpham], [eta_m], "o", color="#243c49", ms=4)
ax2.annotate(r"cực đại %.2f %%" % eta_m, (alpham, eta_m), xytext=(6, 4), textcoords="offset points")
ax2.plot([0.25, 1.0], [eta_1, eta_1], "o", color="tab:gray", ms=3)
ax2.plot([0.25, 1.0], [eta_1, eta_1], ":", color="tab:gray")
ax2.annotate(r"$\alpha$ = 0.25 và 1 cho cùng η", (0.62, eta_1), xytext=(-40, -14), textcoords="offset points", fontsize=8)
ax2.set(xlabel=r"hệ số tải $\alpha$", ylabel="η (%)", ylim=(96.8, 98.7))
for ax in (ax1, ax2):
    ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
