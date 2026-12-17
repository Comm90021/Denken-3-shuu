# Hình cho GOC-01: bốn quan hệ tỉ lệ y = k x^a (k = 1), a = 1, 2, -1, -2. Điểm đánh dấu: x tăng từ 1 lên 2.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

x = np.linspace(0.4, 3, 300)
cases = [(1, r"$y\propto x$", "x ×2 thì y ×2", "tab:blue"),
         (2, r"$y\propto x^2$", "x ×2 thì y ×4", "tab:red"),
         (-1, r"$y\propto 1/x$", "x ×2 thì y ×½", "tab:green"),
         (-2, r"$y\propto 1/x^2$", "x ×2 thì y ×¼", "tab:purple")]
fig, axs = plt.subplots(1, 4, figsize=(6.6, 2.6), sharex=True)
for ax, (a, title, note, c) in zip(axs, cases):
    y = x ** a
    ax.plot(x, y, color=c)
    ax.plot([1, 2], [1, 2 ** a], "o", color="#243c49", ms=3.5)
    ax.vlines([1, 2], 0, [1, 2 ** a], color="tab:gray", lw=.7, ls=":")
    ax.set_title(title, fontsize=9)
    ax.set_xlabel("x", fontsize=8)
    ax.set_ylim(0, 4.3)
    ax.set_xticks([1, 2]); ax.set_yticks([0, 2, 4])
    ax.text(0.5, -0.6, note, transform=ax.transAxes, ha="center", fontsize=7.5, color=c)
    ax.spines[["top", "right"]].set_visible(False)
axs[0].set_ylabel("y (k = 1)", fontsize=8)
fig.tight_layout(w_pad=0.6)
save(fig, OUT)
