# Hình cho GOC-10: "chiếc kéo" cắt dạng sóng. Nguồn 100 V hiệu dụng (cầu diode, cầu thyristor α = 60° với tải trở), chopper 200 V với d = 0.6.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

wt = np.linspace(0, 2*np.pi, 2000)
v = 100*np.sqrt(2)*np.sin(wt)
fig, axs = plt.subplots(1, 3, figsize=(6.6, 2.5))

a = axs[0]
a.plot(wt, v, color="tab:gray", lw=.8, ls="--")
vr = np.abs(v)
a.plot(wt, vr, color="tab:blue")
Vd = 2*np.sqrt(2)/np.pi*100
a.axhline(Vd, color="tab:red", lw=1); a.text(np.pi, 172, f"trung bình {Vd:.1f} V", ha="center", va="bottom", fontsize=7.5, color="tab:red")
a.set_title("Cầu diode", fontsize=9)

a = axs[1]
al = np.radians(60)
ph = wt % np.pi
vt = np.where(ph >= al, vr, 0)
a.plot(wt, v, color="tab:gray", lw=.8, ls="--")
a.plot(wt, vt, color="tab:blue")
Vt = Vd*(1+np.cos(al))/2
a.axhline(Vt, color="tab:red", lw=1); a.text(np.pi, 172, f"trung bình {Vt:.1f} V", ha="center", va="bottom", fontsize=7.5, color="tab:red")
a.annotate("", xy=(al, -12), xytext=(0, -12), arrowprops=dict(arrowstyle="<->", lw=.9))
a.text(al/2, -22, r"$\alpha$", ha="center", va="top", fontsize=9)
a.set_title(r"Cầu thyristor, $\alpha$ = 60°", fontsize=9)

for a in axs[:2]:
    a.set_xticks([0, np.pi, 2*np.pi]); a.set_xticklabels(["0", r"$\pi$", r"$2\pi$"])
    a.set_xlabel(r"$\omega t$", fontsize=8); a.set_ylim(-45, 195)

a = axs[2]
T, d, V = 50, 0.6, 200
t = np.linspace(0, 3*T, 3000)
vc = np.where((t % T) < d*T, V, 0)
a.plot(t, vc, color="tab:blue")
a.axhline(d*V, color="tab:red", lw=1); a.text(3*T, 262, f"trung bình {d*V:.0f} V", ha="right", va="bottom", fontsize=7.5, color="tab:red")
a.annotate("", xy=(d*T, 228), xytext=(0, 228), arrowprops=dict(arrowstyle="<->", lw=.9))
a.text(d*T/2, 236, r"$t_{on}$ = 30 μs", ha="center", fontsize=7.5)
a.annotate("", xy=(T, 290), xytext=(0, 290), arrowprops=dict(arrowstyle="<->", lw=.9))
a.text(T/2, 298, "T = 50 μs", ha="center", fontsize=7.5)
a.set(xlabel="t (μs)", ylim=(-15, 330)); a.set_xticks([0, 50, 100, 150])
a.set_title("Chopper hạ áp, d = 0.6", fontsize=9)
for a in axs:
    a.spines[["top", "right"]].set_visible(False)
axs[0].set_ylabel("điện áp trên tải (V)", fontsize=8)
fig.tight_layout()
save(fig, OUT)
