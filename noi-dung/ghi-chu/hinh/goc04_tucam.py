# Hình cho GOC-04: tự cảm. Cuộn L = 0.5 H (ví dụ tự kiểm: N = 500, Rm = 5e5): dòng i tăng tuyến tính rồi giữ nguyên.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

L = 0.5
t = np.linspace(0, 10, 501)  # ms
i = np.where(t < 6, t / 6 * 2.0, 2.0)           # A: tăng 0 → 2 A trong 6 ms rồi giữ
u = np.where(t < 6, L * 2.0 / 6e-3, 0.0)        # V: u_L = L di/dt
fig, (a1, a2) = plt.subplots(2, 1, figsize=(6.4, 3.6), sharex=True)
a1.plot(t, i, color="tab:blue"); a1.set_ylabel("i (A)"); a1.set_ylim(0, 2.6)
a1.annotate(r"$\lambda = Li$ tăng theo $i$", (3, 1.0), xytext=(.3, 2.0), fontsize=9)
a2.plot(t, u, color="tab:red"); a2.set_ylabel(r"$u_L$ (V)"); a2.set_xlabel("t (ms)"); a2.set_ylim(-40, 200)
a2.axhline(0, color="#8b9aa0", lw=.7)
a2.text(.3, 120, r"$u_L = L\,\dfrac{di}{dt}$ = %.0f V khi $i$ tăng" % (L * 2 / 6e-3), fontsize=9)
a2.text(6.4, 15, "i không đổi:  $u_L$ = 0", fontsize=9)
a2.text(6.4, -35, r"$e = -L\,di/dt$ (chống lại biến thiên)", fontsize=8.5, color="tab:gray")
for a in (a1, a2): a.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
