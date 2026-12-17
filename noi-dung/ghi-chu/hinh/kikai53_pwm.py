# Hình cho KIKAI-5-3: PWM so sóng chuẩn (sin) với sóng mang tam giác; ra xung ±Vd (nửa cầu, hai mức).
# Sóng chuẩn 50 Hz biên độ m = 0,8; sóng mang 10 chu kỳ trong một chu kỳ sóng chuẩn (500 Hz, minh họa).
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

m, N, T = 0.8, 10, 20.0
t = np.linspace(0, T, 8001)
ref = m * np.sin(2 * np.pi * t / T)
ph = (t * N / T) % 1
tri = 4 * np.abs(ph - .5) - 1           # từ +1 xuống -1 rồi lên +1
out = np.where(ref > tri, 1.0, -1.0)

fig, (a1, a2) = plt.subplots(2, 1, figsize=(6.6, 3.9), sharex=True, gridspec_kw={"height_ratios": [1, 1]})
a1.plot(t, tri, color="#8b9aa0", lw=1, label="sóng mang tam giác")
a1.plot(t, ref, color="#b0413e", lw=1.6, label=r"sóng chuẩn hình sin, biên độ $m=0{,}8$")
a1.axhline(0, color="#243c49", lw=.6)
a1.set(ylim=(-2.5, 1.5), ylabel="giá trị so sánh", yticks=[-1, 0, 1])
a1.legend(frameon=False, fontsize=7.5, loc="lower center", ncol=1, bbox_to_anchor=(.5, -.03))
a1.set_title("Sóng chuẩn lớn hơn sóng mang thì xuất xung dương", fontsize=9)

a2.plot(t, out, color="#235c72", lw=1, drawstyle="steps-post")
a2.plot(t, m * np.sin(2 * np.pi * t / T), color="#b0413e", lw=1.3, ls="--", label=r"thành phần cơ bản (biên độ $mV_d$)")
a2.set(ylim=(-1.5, 1.7), yticks=[-1, 0, 1], yticklabels=[r"$-V_d$", "0", r"$+V_d$"], ylabel="điện áp ra", xlabel="t (ms), một chu kỳ sóng chuẩn = 20 ms (50 Hz)")
a2.legend(frameon=False, fontsize=7.5, loc="upper right", ncol=1)
for a in (a1, a2):
    a.grid(False); a.spines[["top", "right"]].set_visible(False)
# xung rộng ở đỉnh dương, hẹp ở gần 0: chú thích
a2.annotate("xung dương rộng\n(sóng chuẩn cao)", (5, 1), xytext=(1.0, 1.3), fontsize=7, ha="left", arrowprops={"arrowstyle": "-", "lw": .6, "color": "#666"})
fig.tight_layout()
save(fig, OUT)
