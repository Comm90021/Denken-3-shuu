# Hình cho KIKAI-3-3: (a) tự kích từ của máy phát một chiều kích từ song song; (b) đặc tính ngoài.
# Tham số minh họa: E(If) = Er + Em*tanh(If/a), Er = 8 V (từ dư), Em = 200 V, a = 1 A; Rf = 150 Ω; Ra = 0.15 Ω.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

Er, Em, a = 8.0, 200.0, 1.0
Rf, Ra = 150.0, 0.15
Rc = Em/a                       # độ dốc đường từ hóa ở gốc: điện trở tới hạn
E = lambda i: Er + Em*np.tanh(i/a)
C1, C2, C3, C4 = "#235c72", "#b5461e", "#6b4aa0", "#2b8a3e"

# giao điểm tự kích (Rf*If = E(If)), giải bằng chia đôi
lo, hi = 0.3, 4.0
for _ in range(60):
    mid = (lo + hi)/2
    if Rf*mid < E(mid): lo = mid
    else: hi = mid
If0 = (lo + hi)/2; V0 = Rf*If0

fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.8, 3.2), gridspec_kw={"width_ratios": [1.05, 1]})
i = np.linspace(0, 3.0, 300)
ax.plot(i, E(i), color=C1, lw=2, label=r"$E$ (có từ dư $E_r$)")
ax.plot(i, Rf*i, color=C2, lw=1.6, label=r"$V=R_fI_f$ ($R_f<R_c$)")
ax.plot(i, Rc*i, color="#8b9aa0", lw=1.3, ls="--", label=r"$R_c$ (tới hạn)")
ax.plot(i, 1.35*Rc*i, color=C3, lw=1.3, ls="-.", label=r"$R_f>R_c$: không tự kích")
ax.plot([If0], [V0], "o", color=C2, ms=5)
ax.plot([If0, If0], [0, V0], ":", color="#8b9aa0", lw=.8)
ax.plot([0, If0], [V0, V0], ":", color="#8b9aa0", lw=.8)
ax.annotate("điện áp tự kích\n%d V" % round(V0), (If0, V0), xytext=(If0 + .25, V0 - 75), fontsize=8.5, color=C2,
            arrowprops=dict(arrowstyle="-", color=C2, lw=.8))
ax.annotate(r"$E_r$", (0, Er), xytext=(.5, 14), fontsize=8.5, color=C1, arrowprops=dict(arrowstyle="-", color=C1, lw=.8))
ax.set(xlim=(0, 3.0), ylim=(0, 260), xlabel=r"dòng kích từ $I_f$ (A)", ylabel=r"điện áp (V)", title="(a) Tự kích từ", fontsize=9) if False else None
ax.set(xlim=(0, 3.0), ylim=(0, 270), xlabel=r"dòng kích từ $I_f$ (A)", ylabel="điện áp (V)")
ax.set_title("(a) Tự kích từ (song song)", fontsize=9.5)
ax.legend(frameon=False, fontsize=7.5, loc="lower right")

# (b) đặc tính ngoài
Ii = np.linspace(0, 180, 200)
bx.plot(Ii, V0 - Ra*Ii, color=C4, lw=2, label="kích từ độc lập")
Vs = np.linspace(V0, 0, 400)
Is = (E(Vs/Rf) - Vs)/Ra - Vs/Rf
m = Is <= 185
bx.plot(Is[m], Vs[m], color=C2, lw=2, label="kích từ song song")
bx.set(xlim=(0, 185), ylim=(0, 190), xlabel=r"dòng tải $I$ (A)", ylabel=r"điện áp đầu cực $V$ (V)")
bx.set_title("(b) Đặc tính ngoài", fontsize=9.5)
bx.legend(frameon=False, fontsize=8, loc="lower left")
bx.annotate("song song sụt nhanh hơn\n(giảm $V$ → giảm $I_f$ → giảm $E$)", (Is[np.argmin(abs(Vs-120))], 120),
            xytext=(60, 20), textcoords="data", fontsize=7.5, color=C2, ha="left", va="bottom") if False else None
bx.text(100, 165, r"$V=E-I_aR_a$", fontsize=8.5, color=C4, ha="left", va="bottom")
bx.text(100, 105, "song song\nsụt nhanh hơn", fontsize=8.5, color=C2, ha="right", va="center")
for x_ in (ax, bx): x_.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
