# Hình cho KIKAI-8-4: mômen theo độ trượt (động cơ cảm ứng) – vùng động cơ, hãm tái sinh, hãm ngược; tần số biến tần.
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save
try:
    OUT
except NameError:
    OUT = r"C:\Users\duong\AppData\Local\Temp\claude\s\140528756139\scratchpad\F14\kikai84_ham.svg"

sm, Tm = 0.15, 1.0                    # minh họa: độ trượt ứng với mômen cực đại, mômen cực đại (đơn vị tương đối)
s = np.concatenate([np.linspace(-0.6, -0.01, 200), np.linspace(0.01, 1.6, 400)])
T = 2*Tm/(s/sm + sm/s)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.8, 3.0), gridspec_kw={"width_ratios": [1.45, 1]})
ax1.axvspan(-0.6, 0, color="#dbe9d3", alpha=.7, lw=0)
ax1.axvspan(0, 1, color="#e0ecf0", alpha=.7, lw=0)
ax1.axvspan(1, 1.6, color="#f3dcd6", alpha=.7, lw=0)
ax1.plot(s, T, color="#235c72", lw=1.8)
ax1.axhline(0, color="#555", lw=.8); ax1.axvline(0, color="#555", lw=.8)
ax1.set(xlabel="độ trượt $s$   ($N = N_s(1-s)$)", ylabel=r"mômen $T/T_m$ (minh họa)", xlim=(-0.6, 1.6), ylim=(-1.35, 1.35))
ax1.grid(False)
kw = dict(ha="center", va="center", fontsize=8)
ax1.text(-0.3, 0.72, "Hãm tái sinh\n$s<0$, $N>N_s$\nmáy phát, trả điện", color="#2e6b2e", **kw)
ax1.text(0.5, -0.72, "Động cơ\n$0<s<1$", color="#235c72", **kw)
ax1.text(1.3, 0.72, "Hãm ngược\n$s>1$\n(đảo pha nguồn)", color="#9a3b25", **kw)
ax1.text(-0.3, -1.22, "$T<0$: mômen hãm", color="#2e6b2e", **kw)
ax1.spines[["top", "right"]].set_visible(False)

# Biến tần: tần số sơ cấp f1 = f quay + f trượt (minh họa)
t = np.linspace(0, 10, 200)
fr = np.where(t < 4, 50*t/4, np.where(t < 6, 50, 50*(10-t)/4))
fs = np.where(t < 4, 2.0, np.where(t < 6, 0.8, -2.0))
f1 = fr + fs
ax2.plot(t, fr, color="tab:gray", lw=1.6, label="$f_r$ (đo từ tốc độ quay)")
ax2.plot(t, f1, color="#235c72", lw=1.6, ls="--", label=r"$f_1=f_r+f_s$ (cấp cho động cơ)")
ax2.text(0.1, 40, "tăng tốc: $f_s>0$\n(trượt dương)", fontsize=8, color="#235c72", va="top", bbox=dict(fc="white", ec="none", alpha=.8, pad=1))
ax2.annotate("hãm: $f_s<0$\n(trượt âm)", (8, 25), xytext=(6.6, 12), fontsize=8, color="#2e6b2e")
ax2.set(xlabel="thời gian (giây, minh họa)", ylabel="tần số (Hz)", ylim=(0, 62))
ax2.legend(frameon=False, fontsize=7, loc="upper center", bbox_to_anchor=(0.5, 1.22))
ax2.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
