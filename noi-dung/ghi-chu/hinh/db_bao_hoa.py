# Hình cho KIKAI-4-3: đường không tải (bão hòa) và đường ngắn mạch, tỉ số ngắn mạch Ks = I'f/I''f = Is/In.
# Số lấy từ ví dụ 2: máy 10 MV·A, 11 kV, I'f = 300 A, I''f = 265 A.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

Vp = 11000/np.sqrt(3)          # V/pha
In = 10e6/(np.sqrt(3)*11000)   # A
If1, If2 = 300.0, 265.0        # I'f, I''f
Ks = If1/If2
Em = 7400.0
a = If1/np.arctanh(Vp/Em)      # tanh bão hòa đi qua (I'f, Vp)
If = np.linspace(0, 400, 300)
E = Em*np.tanh(If/a)
Is = In*If/If2
ymax = 10500.0
k = In/Vp                      # đổi thang để Vp ngang với In
C1, C2 = "#235c72", "#b5461e"

fig, ax = plt.subplots(figsize=(6.5, 3.4))
ax.plot(If, E, color=C1, lw=2)
ax.plot(If, Is/k, color=C2, lw=2)
ax.axhline(Vp, color="#8b9aa0", lw=.8, ls="--")
ax.plot([If1, If1], [0, Is.max()/k*0 + Vp*Ks], color="#8b9aa0", lw=.8, ls=":")
ax.plot([If2, If2], [0, Vp], color="#8b9aa0", lw=.8, ls=":")
ax.plot([If1], [Vp], "o", color=C1, ms=5)
ax.plot([If2], [Vp], "o", color=C2, ms=5)
ax.plot([If1], [Vp*Ks], "o", color=C2, ms=5)
ax.set_xlim(0, 400); ax.set_ylim(0, ymax)
ax.set_xticks([0, If2, If1, 400]); ax.set_xticklabels(["0", r"$I''_f$", r"$I'_f$", "400"])
ax.set_xlabel(r"dòng kích từ $I_f$ (A)")
ax.set_ylabel(r"$E$ (V/pha), đường không tải", color=C1)
ax.tick_params(axis="y", colors=C1)
ax2 = ax.twinx()
ax2.set_ylim(0, ymax*k)
ax2.set_ylabel(r"$I_s$ (A), đường ngắn mạch", color=C2)
ax2.tick_params(axis="y", colors=C2)
ax2.grid(False)
ax.text(10, Vp + 150, r"$V_n/\sqrt{3}$ (ngang với $I_n$)", fontsize=8.5, color="#555", va="bottom", ha="left")
ax.text(340, 4800, "không tải\n(cong vì bão hòa)", color=C1, fontsize=9, ha="center", va="top")
ax.text(105, 4000, "ngắn mạch (thẳng)", color=C2, fontsize=9, ha="right", va="bottom", rotation=0)
ax.text(If2 - 8, Vp + 150, r"$I_n$", color=C2, fontsize=9, ha="right", va="bottom")
ax.text(If1 + 7, Vp*Ks - 100, r"$I_s=K_sI_n$", color=C2, fontsize=9, ha="left", va="top")
ax.text(12, 9400, r"$K_s=\dfrac{I'_f}{I''_f}=\dfrac{I_s}{I_n}$" + f"\n= {Ks:.2f}", fontsize=10.5, color="#243c49", va="center", ha="left",
        bbox=dict(boxstyle="round,pad=0.3", fc="white", ec="#c3ccd0"))
for s in ("top",): ax.spines[s].set_visible(False); ax2.spines[s].set_visible(False)
fig.tight_layout()
save(fig, OUT)
