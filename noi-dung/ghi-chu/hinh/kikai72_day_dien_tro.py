# Hình cho KIKAI-7-2: công suất dây điện trở P = V²/R, R = ρl/S, S = πd²/4 (ni-crôm ρ = 1.1e-6 Ω·m, d = 1.2 mm, l = 40 m, 200 V).
# Bộ dựng chạy file này bằng runpy và truyền biến OUT.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

rho, V, d0, l0 = 1.1e-6, 200.0, 1.2e-3, 40.0

def P(d, l):
    return V ** 2 / (rho * l / (np.pi * d * d / 4))

R0, P0 = rho * l0 / (np.pi * d0 ** 2 / 4), P(d0, l0)
Ps0 = P0 / (np.pi * d0 * l0)

fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.6, 2.6))
d = np.linspace(0.6, 2.0, 100)
a1.plot(d, P(d * 1e-3, l0), color="#235c72")
a1.plot([1.2], [P0], "o", color="tab:red", ms=5)
a1.annotate("ví dụ: d = 1.2 mm\nP = %.0f W" % P0, (1.2, P0), xytext=(14, -26), textcoords="offset points", fontsize=8)
a1.set(xlabel="đường kính $d$ [mm]", ylabel="công suất $P$ [W]", title=r"$l$ = 40 m: $P \propto d^2$", xlim=(0.6, 2.0), ylim=(0, None))
l = np.linspace(20, 80, 100)
a2.plot(l, P(d0, l), color="#235c72")
a2.plot([l0], [P0], "o", color="tab:red", ms=5)
a2.annotate("ví dụ: l = 40 m\nR = %.1f $\\Omega$" % R0, (l0, P0), xytext=(14, 8), textcoords="offset points", fontsize=8)
a2.set(xlabel="chiều dài $l$ [m]", title=r"$d$ = 1.2 mm: $P \propto 1/l$", xlim=(20, 80), ylim=(0, None))
for ax in (a1, a2):
    ax.spines[["top", "right"]].set_visible(False)
fig.text(0.5, -0.04, r"ni-crôm $\rho$ = 1.1$\times10^{-6}$ $\Omega$·m, 200 V; $P = V^2/R$, $R=\rho l/(\pi d^2/4)$; mật độ công suất bề mặt %.0f W/m$^2$" % Ps0,
         ha="center", fontsize=8)
fig.tight_layout()
save(fig, OUT)
