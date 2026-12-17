# Hình cho KIKAI-5-1: đặc tính V-I của diode, thyristor (GTO thuận giống thyristor), MOSFET, IGBT.
# Diode: Shockley I = Is(exp(V/nVt)-1); MOSFET/IGBT: công thức bình phương (tham số minh họa); thyristor: dạng sơ đồ.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

fig, axs = plt.subplots(2, 2, figsize=(6.6, 5.0))
B, R, G = "#235c72", "#b0413e", "#6b7b82"

def axes(ax, xl, yl, title):
    ax.axhline(0, color="#243c49", lw=.9); ax.axvline(0, color="#243c49", lw=.9)
    ax.set(xticks=[], yticks=[]); ax.grid(False)
    ax.set_xlabel(xl, fontsize=8.5, loc="right"); ax.set_ylabel(yl, fontsize=8.5, loc="top")
    ax.set_title(title, fontsize=9.5)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)

# Hình cho KIKAI-5-1: đặc tính V-I của diode, thyristor (GTO thuận giống thyristor), MOSFET, IGBT.
# Diode
ax = axs[0, 0]
Is, nVt = 1e-9, 0.04
v = np.linspace(0, .9, 400); i = Is * (np.exp(v / nVt) - 1) * 1e3
ax.plot(v, i, color=B, clip_on=True)
vr = np.linspace(-1.6, 0, 100); ax.plot(vr, -0.3 * np.ones_like(vr), color=B)
ax.plot([-1.6, -1.6], [-.3, -22], color=B)
ax.text(-1.5, -16, "điện áp\nđánh thủng", fontsize=7.5, va="center")
ax.annotate("dẫn thuận\n(khoảng 0,7 V)", (.72, 22), xytext=(.05, 34), fontsize=7.5, arrowprops={"arrowstyle": "-", "color": G, "lw": .7})
ax.annotate("chặn ngược:\ndòng rò rất nhỏ", (-.8, -.3), xytext=(-1.2, 12), fontsize=7.5, arrowprops={"arrowstyle": "-", "color": G, "lw": .7})
ax.set_xlim(-1.9, 1.0); ax.set_ylim(-26, 45)
axes(ax, r"$V_{AK}$", r"$I_A$", "Diode")

# Thyristor (dạng sơ đồ)
ax = axs[0, 1]
IH = 12
def onstate(I): return 1.2 + 0.05 * I
Ion = np.linspace(IH, 44, 50); ax.plot(onstate(Ion), Ion, color=B, lw=1.6)
cols = {9: G, 5.5: R, 3.2: R}
for vbo, lbl in [(9, r"$I_G=0$"), (5.5, r"$I_{G1}$"), (3.2, r"$I_{G2}$")]:
    vv = np.linspace(0, vbo, 60); ib = 1 + 5 * (vv / vbo) ** 3
    ax.plot(vv, ib, color=cols[vbo], lw=1.2)
    ax.plot([vbo, onstate(IH)], [ib[-1], IH], ls="--", color=cols[vbo], lw=.9)
    ax.text(vbo, -4, lbl, fontsize=7.5, ha="center", color=cols[vbo])
ax.plot([-.35, onstate(IH)], [IH, IH], color=G, lw=.6, ls=":")
ax.text(-.6, IH, r"$I_H$", fontsize=8, ha="right", va="center")
ax.text(4.2, 39, "đang dẫn (thuận)", fontsize=7.5, va="center")
ax.annotate("điện áp\nbreakover", (9, 6), xytext=(10.8, 11), fontsize=7.5, arrowprops={"arrowstyle": "-", "color": G, "lw": .7})
ax.text(6.0, 26, r"$I_{G2}>I_{G1}>0$:" "\nxung cổng làm\ngiảm breakover", fontsize=7, color=R)
vv = np.linspace(-6, 0, 50); ax.plot(vv, -0.5 * np.ones_like(vv), color=B)
ax.plot([-6, -6], [-.5, -10], color=B)
ax.text(-6.5, 14, "chặn ngược", fontsize=7.5)
ax.set_xlim(-7.5, 16); ax.set_ylim(-14, 42)
axes(ax, r"$V_{AK}$", r"$I_A$", "Thyristor (GTO: thuận tương tự)")

# MOSFET
ax = axs[1, 0]
k, Vth = 1.0, 3.0
vds = np.linspace(0, 10, 300)
for vg in (4, 5, 6, 7):
    vov = vg - Vth
    i = np.where(vds < vov, k * (2 * vov * vds - vds ** 2), k * vov ** 2)
    ax.plot(vds, i, color=B)
    ax.text(10.1, k * vov ** 2, r"$V_{GS}=%d$ V" % vg, fontsize=7.5, va="center")
vsat = np.linspace(0, 3.5, 5)
ax.plot([0, 4], [0, 0], lw=0)
vv = np.linspace(0, 4, 100); ax.plot(vv, 1.0 * (2 * vv - vv**2 / 1) * 0 + 0, lw=0)
# biên giữa vùng điện trở và vùng bão hòa: Id = Vds^2 * k
vb = np.linspace(0, 4, 60); ax.plot(vb, k * vb ** 2, ls="--", color=G, lw=.8)
ax.text(0.1, 19.2, "vùng điện trở", fontsize=7, color=G, ha="left")
ax.text(8.5, 18.2, "vùng bão hòa", fontsize=7, color=G, ha="center")
ax.text(1.0, -2.2, "$V_{GS}<V_{th}$: ngắt", fontsize=7.5, color=R)
ax.set_xlim(-.5, 13); ax.set_ylim(-3.5, 21)
axes(ax, r"$V_{DS}$", r"$I_D$", "MOSFET công suất (kênh n)")

# IGBT
ax = axs[1, 1]
Vf = 0.8
vce = np.linspace(0, 10, 300)
for vg, c in [(8, 0), (9, 0), (10, 0), (11, 0)]:
    vov = vg - 6.0
    Isat = 1.2 * vov ** 2
    x = np.clip(vce - Vf, 0, None)
    i = np.where(x < vov, 1.2 * (2 * vov * x - x ** 2), Isat)
    ax.plot(vce, i, color=B)
    ax.text(10.1, Isat, r"$V_{GE}=%d$ V" % vg, fontsize=7.5, va="center")
ax.axvspan(-1.5, 0, color="#f3dcdc", alpha=.6, lw=0)
ax.text(-.75, 17, "chặn ngược", fontsize=7, ha="center", va="center", color=R, rotation=90)
ax.annotate(r"$V_{CE(sat)}$: sụt áp thuận" "\nkhi dẫn (vài V)", (Vf + .3, .2), xytext=(3.2, -2.6), fontsize=7.5)
ax.set_xlim(-1.5, 13.5); ax.set_ylim(-4, 35)
axes(ax, r"$V_{CE}$", r"$I_C$", "IGBT")

fig.suptitle("Dạng đặc tính (tham số minh họa, trục không chia số)", fontsize=8.5, color="#555", y=1.0)
fig.tight_layout()
save(fig, OUT)
