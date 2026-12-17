# Hình cho KIKAI-8-5: đặc tính tải cắt đặc tính động cơ cảm ứng -> điểm làm việc; công suất theo tốc độ (quạt 22 kW).
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save
try:
    OUT
except NameError:
    OUT = r"C:\Users\duong\AppData\Local\Temp\claude\s\140528756139\scratchpad\F14\kikai85_tai.svg"

sm, Tm = 0.15, 2.5                      # minh họa: động cơ cảm ứng, mômen cực đại 2.5 (đơn vị tương đối)
N = np.linspace(0.005, 1.0, 1000)       # N/Ns
sl = 1 - N
Tmot = 2*Tm/(sl/sm + sm/sl)
loads = {"mômen không đổi ($T$ = const)": (np.full_like(N, 0.9), "tab:red"),
         r"bơm, quạt ($T\propto N^2$)": (0.9*N**2, "tab:green"),
         r"công suất không đổi ($T\propto 1/N$)": (np.where(N >= 0.3, 0.9/np.maximum(N, 1e-3), np.nan), "tab:purple")}
def cross(TL):
    d = Tmot - TL
    idx = np.where(np.sign(d[:-1]) != np.sign(d[1:]))[0]
    return [(N[i], TL[i]) for i in idx]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.8, 3.1))
ax1.plot(N, Tmot, color="#235c72", lw=2, label="động cơ cảm ứng")
for lab, (TL, c) in loads.items():
    ax1.plot(N, TL, color=c, lw=1.2, label=lab)
pts = cross(loads["mômen không đổi ($T$ = const)"][0])
for n, tq in pts:
    stable = (np.gradient(Tmot, N)[np.argmin(abs(N-n))] < 0)
    ax1.plot(n, tq, "o", color="k", ms=5)
    if not stable:
        ax1.annotate("giao điểm không ổn định", (n, tq), xytext=(6, 8), textcoords="offset points", fontsize=8)
nf, tf = cross(loads[r"bơm, quạt ($T\propto N^2$)"][0])[-1]
ax1.plot(nf, tf, "s", color="tab:green", ms=5)
ax1.annotate("điểm làm việc ổn định\n(quạt, và $T$ = const)", (nf, tf), xytext=(-85, -42), textcoords="offset points", fontsize=8, arrowprops=dict(arrowstyle="-", color="gray"))
ax1.set(xlabel=r"tốc độ $N/N_s$", ylabel="mômen (đơn vị tương đối, minh họa)", xlim=(0, 1.02), ylim=(0, 3.0))
ax1.legend(frameon=True, facecolor="white", edgecolor="none", framealpha=0.92, fontsize=6.5, loc="upper left")
ax1.spines[["top", "right"]].set_visible(False)
ax1.set_title(r"ổn định khi $dT_{mot}/dN < dT_{tải}/dN$", fontsize=8)

# Công suất theo tốc độ (P0 = 22 kW tại tốc độ định mức)
P0, r = 22, 0.8
x = np.linspace(0, 1, 100)
ax2.plot(x, P0*x, color="tab:red", label=r"$T$ = const: $P\propto N$")
ax2.plot(x, P0*x**3, color="tab:green", label=r"quạt $T\propto N^2$: $P\propto N^3$")
ax2.plot(x, np.full_like(x, P0), color="tab:purple", label=r"$T\propto 1/N$: $P$ = const")
P = P0*r**3
ax2.plot(r, P, "o", color="k", ms=4)
ax2.annotate("%.2f kW\n(%d %% tốc độ)" % (P, round(r*100)), (r, P), xytext=(8, -16), textcoords="offset points", fontsize=8)
ax2.set(xlabel=r"tốc độ $N/N_{đm}$", ylabel="công suất (kW), $P_0$ = 22 kW", xlim=(0, 1), ylim=(0, 26))
ax2.legend(frameon=False, fontsize=7, loc="upper center", bbox_to_anchor=(0.5, 1.2))
ax2.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
