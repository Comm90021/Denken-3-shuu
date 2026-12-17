# Hình KIKAI-9-4: đáp ứng bậc thang khâu bậc 1 (K=1, T=1 s) và bậc 2 (ωn=1 rad/s, ζ khác nhau).
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.6, 2.9))
t = np.linspace(0, 6, 400)
K, T = 1.0, 1.0
a1.plot(t, K * (1 - np.exp(-t / T)), color="#235c72", label=r"$K(1-e^{-t/T})$")
a1.plot([0, T], [0, K], "--", color="#c0392b", lw=1)
a1.plot([T], [K * (1 - np.exp(-1))], "o", color="#c0392b", ms=4)
a1.axhline(K, color="tab:gray", ls=":", lw=.8)
a1.annotate("tiếp tuyến ban đầu\ncắt $K$ tại $t=T$", (T, K), xytext=(8, -34), textcoords="offset points", fontsize=7.5, color="#c0392b")
a1.annotate("63.2 % $K$", (T, K * 0.632), xytext=(8, -4), textcoords="offset points", fontsize=7.5)
a1.text(5.9, K + 0.03, "$K$", ha="right", fontsize=9)
a1.set(xlabel=r"thời gian $t/T$", ylabel="đáp ứng $c(t)$", title="Bậc 1: $K/(1+sT)$", ylim=(0, 1.2))
t2 = np.linspace(0, 14, 800)
for z, col in [(0.2, "tab:red"), (0.5, "tab:orange"), (1.0, "#235c72"), (2.0, "tab:green")]:
    if z < 1:
        wd = np.sqrt(1 - z * z)
        y = 1 - np.exp(-z * t2) * (np.cos(wd * t2) + z / wd * np.sin(wd * t2))
    elif z == 1:
        y = 1 - np.exp(-t2) * (1 + t2)
    else:
        s = np.sqrt(z * z - 1); p1, p2 = -z + s, -z - s
        y = 1 + (p2 * np.exp(p1 * t2) - p1 * np.exp(p2 * t2)) / (p1 - p2)
    a2.plot(t2, y, color=col, label=r"$\zeta=%g$" % z)
a2.axhline(1, color="tab:gray", ls=":", lw=.8)
a2.axhspan(0.95, 1.05, color="tab:gray", alpha=.15, lw=0)
a2.text(13.9, 1.07, "±5 %", fontsize=7, ha="right", va="bottom", color="gray")
a2.annotate("quá điều chỉnh", (3.2, 1.53), xytext=(6, 4), textcoords="offset points", fontsize=7.5)
a2.legend(frameon=False, fontsize=7.5, loc="lower right", bbox_to_anchor=(1.0, 0.1))
a2.set(xlabel=r"$\omega_n t$", ylabel="đáp ứng $c(t)$", title="Bậc 2: $\\omega_n^2/(s^2+2\\zeta\\omega_n s+\\omega_n^2)$", ylim=(0, 1.7))
for a in (a1, a2):
    a.spines[["top", "right"]].set_visible(False)
    a.title.set_fontsize(9)
fig.tight_layout()
save(fig, OUT)
