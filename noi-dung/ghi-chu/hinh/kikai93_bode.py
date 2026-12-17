# Hình KIKAI-9-3: Bode của khâu trễ bậc 1 G = K/(1+jωT), K = 10 (20 dB), T = 0.2 s (ω gãy = 5 rad/s) - ví dụ 例題13.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

K, T = 10.0, 0.2
w = np.logspace(-1, 2.3, 400)
G = K / (1 + 1j * w * T)
g = 20 * np.log10(abs(G))
th = np.degrees(np.angle(G))
asym = np.where(w < 1/T, 20*np.log10(K), 20*np.log10(K) - 20*np.log10(w*T))
wc = 1 / T

fig, (a1, a2) = plt.subplots(2, 1, figsize=(6.4, 4.6), sharex=True)
a1.semilogx(w, g, color="#235c72", label="đường thực")
a1.semilogx(w, asym, "--", color="tab:gray", label="tiệm cận")
a1.plot([wc], [20*np.log10(K)-3.01], "o", color="#c0392b", ms=4)
a1.annotate(r"$\omega=1/T$: thấp hơn tiệm cận 3 dB", (wc, 20*np.log10(K)-3.01), xytext=(10, 8), textcoords="offset points", fontsize=8)
a1.text(0.13, 22, r"$20\log_{10}K=20$ dB", fontsize=8)
a1.text(60, 14, "−20 dB/dec", fontsize=8, color="tab:gray")
a1.set(ylabel="độ lợi $g$ (dB)", ylim=(-12, 28))
a1.legend(frameon=False, fontsize=8, loc="lower left")
a2.semilogx(w, th, color="#235c72")
a2.plot([wc], [-45], "o", color="#c0392b", ms=4)
a2.annotate(r"$-45^\circ$ tại $\omega T=1$", (wc, -45), xytext=(10, 6), textcoords="offset points", fontsize=8)
a2.axhline(-90, color="tab:gray", ls=":", lw=.8)
a2.set(xlabel=r"tần số góc $\omega$ (rad/s)", ylabel=r"pha $\theta$ (độ)", ylim=(-100, 8), yticks=[0, -45, -90])
for a in (a1, a2):
    a.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
