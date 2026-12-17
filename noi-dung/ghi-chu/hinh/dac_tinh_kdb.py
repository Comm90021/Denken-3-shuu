# Hình cho KIKAI-2-3: đặc tính mômen–tốc độ động cơ cảm ứng (mạch L gần đúng, r1 = 0 như trong bài) khi thêm điện trở rôto.
# Ví dụ 1 của bài: 6 cực, 50 Hz (Ns = 1000), r2 = 0.02 Ω, s đầy tải 0.04. Chọn x = 0.1 Ω để s_m = 0.2.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

Ns, r2, x, V1 = 1000.0, 0.02, 0.1, 1.0
ws = 2 * np.pi * Ns / 60
def T(s, r):
    X = r / s
    return 3 * V1**2 * X / (ws * ((0.0 + X) ** 2 + x**2))
Tm = 3 * V1**2 / (2 * ws * x)
s = np.linspace(1, 0.001, 600)
N = Ns * (1 - s)
cols = ["#235c72", "tab:orange", "tab:red"]
fig, ax = plt.subplots(figsize=(6.5, 3.4))
sl = 0.04
TL = T(sl, r2) / Tm
for k, c, lab in zip((1, 2, 4), cols, (r"$r_2'$", r"$2r_2'$", r"$4r_2'$")):
    r = k * r2
    ax.plot(N, T(s, r) / Tm, color=c, label=lab)
    sm = r / x
    ax.plot([Ns * (1 - sm)], [1], "o", color=c, ms=4)
    ax.annotate(r"$s_m$=%.1f" % sm, (Ns * (1 - sm), 1), xytext=(0, 5), textcoords="offset points", ha="center", fontsize=8, color=c)
    ax.plot([0], [T(1, r) / Tm], "s", color=c, ms=4)
    ax.annotate("%.2f" % (T(1, r) / Tm), (0, T(1, r) / Tm), xytext=(6, -3), textcoords="offset points", fontsize=8, color=c)
    ss = k * sl  # điểm làm việc mới khi tải không đổi
    ax.plot([Ns * (1 - ss)], [TL], "o", color=c, ms=5, mfc="white", mew=1.5)
    ax.annotate("s=%.2f" % ss, (Ns * (1 - ss), TL), xytext=(0, [-14, -26, -14][(k-1)%3] if False else {1: 8, 2: -15, 4: -15}[k]), textcoords="offset points", fontsize=8, color=c, ha={1: "left", 2: "center", 4: "right"}[k])
ax.axhline(TL, color="tab:gray", ls="--", lw=1)
ax.text(330, TL + 0.03, r"mômen tải không đổi $T_L$", color="tab:gray", fontsize=8)
ax.text(8, 0.2, r"ô vuông ở $N=0$: mômen khởi động ($s=1$); chấm rỗng: điểm làm việc khi tải $T_L$", fontsize=7.5, color="#444")
ax.set(xlabel=r"tốc độ $N$ (min$^{-1}$), $N_s$ = 1000 ứng với $s=0$", ylabel=r"mômen $T/T_m$", xlim=(-20, 1030), ylim=(0, 1.2))
ax.legend(title=r"điện trở rôto", frameon=False, fontsize=8, loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=3)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
