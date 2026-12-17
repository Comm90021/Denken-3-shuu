# Hình cho KIKAI-4-4: đường cong V động cơ đồng bộ (số của ví dụ: 6 kV đấu Y, Xs = 9 Ω/pha, định mức 2 MW).
# V = E + jXs·I, E tỉ lệ If, P1 = V·E·sinδ/Xs.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

V = 6000 / np.sqrt(3)
Xs = 9.0
Pn = 2e6 / 3
fig, ax = plt.subplots(figsize=(6.5, 3.5))
Emax = 6200
bottoms = []
for f, c in zip((0, 0.5, 1.0), ("#235c72", "tab:orange", "tab:red")):
    P = f * Pn
    Emin = max(P * Xs / V, 1) * 1.0000001
    E = np.linspace(Emin, Emax, 400)
    sd = np.clip(P * Xs / (V * E), 0, 1)
    d = np.arcsin(sd)
    Ia = np.abs(V - E * np.exp(-1j * d)) / Xs
    ax.plot(E, Ia, color=c, label="P = %s định mức" % ("0" if f == 0 else ("%.1f" % f)))
    Eb = np.sqrt(V**2 + (Xs * P / V) ** 2)
    bottoms.append((Eb, P / V))
bx, by = zip(*bottoms)
ax.plot(bx, by, "k--", lw=1)
ax.plot(bx, by, "ko", ms=3.5)
ax.annotate(r"đáy: $\cos\varphi=1$", (bx[2], by[2]), xytext=(-30, -18), textcoords="offset points", fontsize=8, ha="right", arrowprops=dict(arrowstyle="-", lw=0.6))
ax.text(0.04, 0.9, "thiếu kích từ\ndòng chậm pha", transform=ax.transAxes, fontsize=8.5, va="top")
ax.text(0.97, 0.9, "quá kích từ\ndòng sớm pha", transform=ax.transAxes, fontsize=8.5, va="top", ha="right")
ax.set(xlabel=r"dòng kích từ $I_f$ (tỉ lệ sức điện động $E$, ghi $E$ pha, V)", ylabel=r"dòng phần ứng $I$ (A)", xlim=(1500, Emax), ylim=(0, 460))
ax.legend(frameon=False, fontsize=8, loc="lower center", bbox_to_anchor=(0.5, 0.55))
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
