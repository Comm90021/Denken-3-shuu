# Hình cho KIKAI-2-6: đường tăng nhiệt và định mức liên tục / ngắn hạn.
# Mô hình bậc nhất: θ(t) = θ∞ (1 - exp(-t/τ)); τ = 90 phút (tự chọn), bắt đầu từ nguội. θ_lim = giới hạn tăng nhiệt cho phép.
# Định mức liên tục: θ∞ = θ_lim. Định mức ngắn hạn t_r: chọn tải lớn hơn sao cho θ(t_r) = θ_lim, tức θ∞ = θ_lim/(1 - exp(-t_r/τ)).
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

tau = 90.0
t = np.linspace(0, 300, 600)
fig, ax = plt.subplots(figsize=(6.5, 3.3))
ax.axhline(1, color="#243c49", lw=1.2)
ax.text(300, 1.02, r"giới hạn tăng nhiệt $\theta_{lim}$", ha="right", va="bottom", fontsize=8.5)
ax.plot(t, 1 - np.exp(-t/tau), color="tab:blue", lw=2, label="định mức liên tục (tiến tới $\\theta_{lim}$)")
for tr, c in ((30, "tab:green"), (60, "tab:orange"), (90, "tab:red")):
    ki = 1/(1 - np.exp(-tr/tau))
    th = ki*(1 - np.exp(-t/tau))
    m = t <= tr
    ax.plot(t[m], th[m], color=c, lw=2, label=f"ngắn hạn {tr} phút (tải nặng hơn, $\\theta_\\infty$ = {ki:.1f} $\\theta_{{lim}}$)")
    ax.plot(t[~m], np.where(th[~m] < 2.6, th[~m], np.nan), color=c, lw=1.1, ls=":")
    ax.plot([tr], [1], "o", color=c, ms=5, zorder=5)
    ax.plot([tr, tr], [0, 1], color=c, lw=.7, ls="--")
ax.text(32, 2.35, "nét chấm: nếu cứ chạy tiếp thì quá nhiệt", fontsize=8, color="#555")
ax.set(xlabel="thời gian chạy từ trạng thái nguội (phút)", ylabel=r"độ tăng nhiệt $\theta/\theta_{lim}$", xlim=(0, 300), ylim=(0, 2.6),
       xticks=[0, 30, 60, 90, 150, 200, 250, 300])
ax.legend(frameon=False, fontsize=7.5, loc="upper center", bbox_to_anchor=(0.5, -0.2), ncol=1)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
