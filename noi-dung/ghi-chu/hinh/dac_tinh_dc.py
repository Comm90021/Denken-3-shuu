# Hình cho KIKAI-3-5: đặc tính tốc độ–mômen động cơ một chiều kích từ độc lập (số của ví dụ 2: 200 V, Ra = 0.2 Ω, 40 A, 1000 min^-1).
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

V0, Ra, In, N0 = 200.0, 0.2, 40.0, 1000.0
Kv = (V0 - In * Ra) / N0
t = np.linspace(0, 1.5, 100)  # T/T định mức, T ∝ Φ·Ia

def N(V, ph, R):
    Ia = In * t / ph
    return (V - Ia * R) / (ph * Kv)

fig, ax = plt.subplots(figsize=(6.5, 3.4))
cases = [
    (V0, 1.0, Ra, "#235c72", "định mức"),
    (150, 1.0, Ra, "tab:green", r"giảm điện áp $V$ (còn 150 V)"),
    (V0, 0.9, Ra, "tab:orange", r"giảm từ thông $\Phi$ (còn 0.9)"),
    (V0, 1.0, Ra + 1.5, "tab:red", r"thêm điện trở vào mạch phần ứng ($R_a$+1.5 Ω)"),
]
for V, ph, R, c, lab in cases:
    ax.plot(t, N(V, ph, R), color=c, label=lab)
ax.plot([1], [N(V0, 1, Ra)[np.argmin(abs(t - 1))]], "o", color="#235c72", ms=4)
ax.set(xlabel=r"mômen $T$ (tỉ lệ $\Phi I_a$, đơn vị: định mức = 1)", ylabel=r"tốc độ $N$ (min$^{-1}$)", xlim=(0, 1.5), ylim=(300, 1650))
ax.legend(frameon=False, fontsize=8, loc="upper right")
ax.set_title(r"$N=(V-R_aI_a)/(K_v\Phi)$", fontsize=9, loc="left")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
