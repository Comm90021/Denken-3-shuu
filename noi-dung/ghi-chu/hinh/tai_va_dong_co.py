# Hình cho KIKAI-8-1: mômen động cơ cảm ứng và 3 loại mômen tải; giao điểm = tốc độ cân bằng N0.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

Ns, sm = 1000.0, 0.2
N = np.linspace(5, Ns * 0.999, 1500)
s = 1 - N / Ns
Tm_ = 2 * s * sm / (s**2 + sm**2)  # T/Tmax
loads = [
    ("không đổi (tời nâng)", 0.30 + 0 * N, "tab:green"),
    (r"$\propto N^2$ (quạt, bơm)", 0.8 * (N / Ns) ** 2, "tab:orange"),
    (r"$\propto 1/N$ (công suất không đổi)", 0.25 * 1000 / N, "tab:red"),
]
fig, ax = plt.subplots(figsize=(6.5, 3.6))
ax.plot(N, Tm_, color="#235c72", lw=2, label="mômen động cơ $T_m$")
for lab, TL, c in loads:
    ax.plot(N, TL, color=c, label="tải " + lab)
    d = Tm_ - TL
    idx = np.where(np.sign(d[:-1]) * np.sign(d[1:]) < 0)[0]
    for i in idx:
        x0 = N[i] - d[i] * (N[i + 1] - N[i]) / (d[i + 1] - d[i])
        y0 = np.interp(x0, N, TL)
        stable = (TL[i + 1] - TL[i]) > (Tm_[i + 1] - Tm_[i])
        ax.plot([x0], [y0], "o", color=c, ms=6, mfc=c if stable else "white", mew=1.5, zorder=5)
        if stable:
            ax.annotate("", (x0 - 28, y0 - 0.0), xytext=(x0 - 120, y0 - 0.0), arrowprops=dict(arrowstyle="->", color=c, lw=0.8)) if False else None
            ax.annotate(r"$N_0$", (x0, y0), xytext=(-4, {"không": 10}.get(lab[:5], 0) + (8 if lab.startswith("không") else (-14 if "N^2" in lab else -14))) if False else (-14, 8 if lab.startswith("không") else -16), textcoords="offset points", fontsize=8, color=c)
ax.text(5, 1.17, "chấm đặc: ổn định ($T_m$ > $T_L$ dưới $N_0$, $T_m$ < $T_L$ trên $N_0$)\nchấm rỗng: không ổn định", fontsize=7.5, va="top")
ax.set(xlabel=r"tốc độ $N$ (min$^{-1}$)", ylabel=r"mômen (tỉ lệ $T_{max}$)", xlim=(0, 1020), ylim=(0, 1.2))
ax.legend(frameon=False, fontsize=7.5, loc="upper center", bbox_to_anchor=(0.5, -0.2), ncol=2)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
