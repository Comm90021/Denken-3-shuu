# Hình cho GOC-09: mômen T = r·F_t, v = rω, P = Tω; và T giảm khi N tăng ở công suất không đổi (7.5 kW @ 1440 min^-1 và ví dụ 1: 100 N·m @ 1500 min^-1).
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyArrowPatch
from hinh_lib import save

fig, (a1, a2) = plt.subplots(1, 2, figsize=(6.6, 2.9), gridspec_kw={"width_ratios": [1, 1.15]})
# trái: bánh quay, lực tiếp tuyến ở mép
a1.set_aspect("equal"); a1.axis("off")
a1.add_patch(Circle((0, 0), 1, fc="#eef4f5", ec="#235c72", lw=1.6))
a1.plot([0], [0], "o", color="#235c72", ms=4)
a1.annotate("", xy=(1, 0), xytext=(0, 0), arrowprops=dict(arrowstyle="<->", color="#243c49", lw=1.1, shrinkA=0, shrinkB=0))
a1.text(.5, .07, "$r$", ha="center", va="bottom")
# lực F_t tiếp tuyến tại (1, 0), hướng lên (quay ngược chiều kim đồng hồ)
a1.annotate("", xy=(1, 1.1), xytext=(1, 0), arrowprops=dict(arrowstyle="-|>", color="tab:red", lw=1.8, shrinkA=0, shrinkB=0))
a1.text(1.08, .6, "$F_t$", color="tab:red", va="center")
# tốc độ góc
th = np.linspace(np.radians(215), np.radians(320), 40)
a1.plot(.55*np.cos(th), .55*np.sin(th), color="tab:blue", lw=1.3)
a1.annotate("", xy=(.55*np.cos(th[-1]), .55*np.sin(th[-1])), xytext=(.55*np.cos(th[-3]), .55*np.sin(th[-3])), arrowprops=dict(arrowstyle="-|>", color="tab:blue", lw=1.3))
a1.text(0, -.78, r"$\omega$", color="tab:blue", ha="center", va="center", fontsize=11)
a1.text(0, -1.3, "$T = rF_t$,  $v = r\\omega$\n$P = F_tv = T\\omega$", ha="center", va="top", fontsize=9)
a1.set_xlim(-1.3, 1.6); a1.set_ylim(-1.9, 1.3)
a1.set_title("Mômen và công suất của chuyển động quay", fontsize=9)
# phải: T theo N với P không đổi
N = np.linspace(500, 3000, 300)
for P, c in [(7.5e3, "tab:blue"), (15.71e3, "tab:red")]:
    a2.plot(N, P/(2*np.pi*N/60), color=c, label=f"P = {P/1e3:.4g} kW")
a2.plot([1440], [7.5e3/(2*np.pi*1440/60)], "o", color="#243c49", ms=4)
a2.annotate("1440 min⁻¹, 49.7 N·m\n(bài tự kiểm 5)", (1440, 49.74), xytext=(1650, 8), fontsize=7.5, arrowprops=dict(arrowstyle="-", color="gray", lw=.6))
a2.plot([1500], [100], "o", color="#243c49", ms=4)
a2.annotate("1500 min⁻¹, 100 N·m\n(ví dụ 1)", (1500, 100), xytext=(1750, 120), fontsize=7.5, arrowprops=dict(arrowstyle="-", color="gray", lw=.6))
a2.set(xlabel="tốc độ quay N (min$^{-1}$)", ylabel="mômen T (N·m)", ylim=(0, 220))
a2.legend(frameon=False, fontsize=8, loc="upper right")
a2.set_title("Cùng công suất: quay chậm thì T lớn", fontsize=9)
a2.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
