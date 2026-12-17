# Hình cho KIKAI-4-TH: đặc tính mômen–tốc độ của 4 loại động cơ trên một hình (tham số tự chọn, định tính có tính toán).
# Trục: tốc độ N/N0 (N0 = tốc độ không tải hoặc đồng bộ); mômen T/Tn (Tn = mômen định mức), tại T = Tn tốc độ 0.96 N0 (trừ đồng bộ).
#  - Cảm ứng: T = 2Tmax/(s/sm + sm/s), sm = 0.2, s = 0.04 tại Tn  => Tmax = 2.6 Tn.
#  - Một chiều song song: N/N0 = 1 - 0.04 T/Tn  (sụt tốc Ia*Ra = 4 % điện áp ở định mức, Φ không đổi).
#  - Một chiều nối tiếp (chưa bão hòa): T ∝ I^2, N ∝ (V - I*Ra)/I, Ia*Ra = 5 % V ở định mức; chuẩn hóa để N = 0.96 N0 tại Tn.
#  - Đồng bộ: đứng thẳng tại N = N0 từ 0 đến mômen cực đại lúc δ = 90°; chọn Tmax = 2 Tn (sin δ = 0.5 ở định mức).
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

fig, ax = plt.subplots(figsize=(6.5, 3.6))
# cảm ứng
s = np.linspace(1e-3, 1.0, 600)
sm = 0.2
Tm = 2*2.6/(s/sm + sm/s)
ax.plot(1 - s, Tm, color="tab:blue", lw=2, label="cảm ứng (lồng sóc)")
# một chiều song song
T = np.linspace(0, 2.0, 50)
ax.plot(1 - 0.04*T, T, color="tab:green", lw=2, label="một chiều song song / độc lập")
# một chiều nối tiếp
x = np.linspace(0.58, 2.0, 200)         # I/In
Ts = x**2
Ns = 0.96*(1 - 0.05*x)/(0.95*x)
ax.plot(Ns, Ts, color="tab:red", lw=2, label="một chiều nối tiếp")
ax.annotate("không tải: tốc độ\ntăng vọt (cấm chạy không tải)", (1.55, 0.34), xytext=(1.22, 0.1), fontsize=8, color="tab:red",
            arrowprops=dict(arrowstyle="->", color="tab:red", lw=.8))
# đồng bộ
ax.plot([1, 1], [0, 2.0], color="tab:orange", lw=2, label="đồng bộ (đúng $N_s$ ở mọi tải)")
ax.annotate("mất đồng bộ\n(δ = 90°)", (1, 2.0), xytext=(1.04, 2.45), fontsize=8, color="tab:orange",
            arrowprops=dict(arrowstyle="->", color="tab:orange", lw=.8))
ax.annotate("một chiều song song:\ntốc độ chỉ giảm nhẹ (~4 %)", (0.968, 0.8), xytext=(0.5, 0.45), fontsize=8, color="tab:green",
            arrowprops=dict(arrowstyle="->", color="tab:green", lw=.8))
ax.axhline(1, color="#8b9aa0", lw=.8, ls=":")
ax.text(1.62, 1.03, r"$T_n$ (định mức)", fontsize=8, ha="right", va="bottom", color="#555")
ax.annotate(r"$T_{max}$ cảm ứng = 2.6 $T_n$", (1 - 0.2, 2.6), xytext=(0.15, 2.7), fontsize=8, color="tab:blue",
            arrowprops=dict(arrowstyle="->", color="tab:blue", lw=.8))
ax.annotate("khởi động\n($s$ = 1): có mômen", (0.0, Tm[-1]), xytext=(0.03, 1.55), fontsize=8, color="tab:blue",
            arrowprops=dict(arrowstyle="->", color="tab:blue", lw=.8))
ax.annotate("đồng bộ: $T$ = 0\nkhi đứng yên", (0.0, 0.0), xytext=(0.12, 0.35), fontsize=8, color="tab:orange",
            arrowprops=dict(arrowstyle="->", color="tab:orange", lw=.8))
ax.set(xlabel=r"tốc độ $N/N_0$ ($N_0$: không tải hoặc đồng bộ)", ylabel=r"mômen $T/T_n$", xlim=(0, 1.65), ylim=(0, 3.0))
ax.legend(frameon=False, fontsize=7.5, loc="upper center", bbox_to_anchor=(0.5, -0.2), ncol=2)
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
