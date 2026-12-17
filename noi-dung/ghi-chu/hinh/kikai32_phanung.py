# Hình cho KIKAI-3-2: phản ứng phần ứng máy một chiều (máy phát, 2 cực, chổi ở trục hình học, quay ngược chiều kim đồng hồ).
# (a) mặt cắt: từ thông chính Φ_f, sức từ động phần ứng F_a (vuông góc), trục trung tính dời theo chiều quay.
# (b) mật độ từ thông dọc khe hở theo vị trí: chỉ cực chính / cộng F_a tuyến tính / có bão hòa (mô hình tanh, tham số tự chọn).
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Wedge, FancyArrowPatch
from hinh_lib import save

fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.8, 3.0), gridspec_kw={"width_ratios": [1, 1.25]})

# ---------- (a) mặt cắt ----------
ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
ax.set_xlim(-2.0, 2.0); ax.set_ylim(-1.95, 1.95)
ax.add_patch(Circle((0, 0), 1.0, fc="#eef4f5", ec="#235c72", lw=1.4))
ax.add_patch(Wedge((0, 0), 1.55, 55, 125, width=0.5, fc="#cfe0e6", ec="#235c72", lw=1.2))   # cực N (trên)
ax.add_patch(Wedge((0, 0), 1.55, 235, 305, width=0.5, fc="#cfe0e6", ec="#235c72", lw=1.2))  # cực S (dưới)
ax.text(0, 1.38, "N", ha="center", va="center", fontweight="bold")
ax.text(0, -1.38, "S", ha="center", va="center", fontweight="bold")
# chổi ở trục hình học (nằm ngang), dòng phần ứng: chấm trên, chéo dưới (máy phát quay ngược chiều kim đồng hồ)
for sx in (-1, 1):
    ax.plot([sx*1.0, sx*1.18], [0, 0], color="#243c49", lw=5, solid_capstyle="butt")
ax.text(1.28, 0.0, "chổi", fontsize=8, va="center")
for a_ in (65, 90, 115):   # thanh dẫn dưới cực N: dòng ra (chấm); dưới cực S: dòng vào (chéo)
    cx, cy = 0.88*np.cos(np.radians(a_)), 0.88*np.sin(np.radians(a_))
    ax.plot([cx], [cy], "o", mfc="white", mec="#555", ms=6, mew=.9); ax.plot([cx], [cy], ".", color="#555", ms=2.5)
    ax.plot([cx], [-cy], "o", mfc="white", mec="#555", ms=6, mew=.9); ax.plot([cx], [-cy], "x", color="#555", ms=4, mew=.9)
ax.text(-1.95, -1.42, "chấm: dòng ra\nchéo: dòng vào", fontsize=7, color="#555", ha="left", va="top")
def arr(p, q, c, lw=2.0, ls="-"):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle="-|>", mutation_scale=11, color=c, lw=lw, ls=ls, shrinkA=0, shrinkB=0))
arr((0, 0.5), (0, -0.5), "tab:blue")                       # Φ_f hướng xuống (N ở trên)
arr((-0.5, 0), (0.5, 0), "tab:red")                        # F_a hướng sang phải
arr((0, 0), (0.5, -0.5), "#2b8a3e", lw=2.2)                # tổng
ax.text(-0.08, 0.3, r"$\Phi_f$", color="tab:blue", ha="right", va="center", fontsize=9)
ax.text(0.5, 0.1, r"$F_a$", color="tab:red", ha="center", va="bottom", fontsize=9)
ax.text(0.58, -0.5, "tổng", color="#2b8a3e", fontsize=8, va="top")
# trục trung tính điện: vuông góc với tổng, quay ngược chiều kim đồng hồ một góc 45° so với trục hình học
ax.plot([-1.75*np.cos(np.radians(45)), 1.75*np.cos(np.radians(45))], [-1.75*np.sin(np.radians(45)), 1.75*np.sin(np.radians(45))],
        color="#b5651d", ls="--", lw=1.3)
ax.text(1.35, 1.35, "trục trung tính\nđiện", fontsize=8, color="#b5651d", ha="left", va="center")
ax.annotate("chiều quay", xy=(-1.72, -0.75), xytext=(-1.72, 0.3), fontsize=8, ha="center",
            arrowprops=dict(arrowstyle="-|>", color="#555", connectionstyle="arc3,rad=-0.35"))
ax.set_title("(a) máy phát, mặt cắt; góc dời 45° chỉ minh họa", fontsize=8.5, pad=2)

# ---------- (b) mật độ từ thông ----------
# Trục hoành đi THEO CHIỀU QUAY ở (a) (ngược chiều kim đồng hồ), tính từ chổi bên phải; 0° và 180° là trục hình học.
# F_a hướng sang phải: phần ứng đẩy từ thông ra ở nửa phải, hút vào ở nửa trái. Dưới cực N, mép mà thanh dẫn
# gặp trước (bên phải, 0°→90°) bị yếu đi, mép gặp sau (bên trái, 90°→180°) mạnh lên; điểm B = 0 dời theo chiều quay
# (đúng với máy phát; động cơ dời ngược chiều quay).
th = np.linspace(0, 360, 1441)
t = np.radians(th)
Fm = np.tanh(3.0*np.sin(t))/np.tanh(3.0)                    # sức từ động cực chính, phẳng dưới cực, 0 ở trục hình học
tri = np.arcsin(np.cos(t))*2/np.pi                          # sóng tam giác: +1 ở 0°, −1 ở 180°, 0 ở tâm cực
Fa = -0.7*tri                                               # phía N tính dương; F_a hướng sang phải nên dấu trừ
Fs = 1.15                                                   # mức bão hòa (tương đối)
B0 = Fs*np.tanh(Fm/Fs)
B1 = Fm + Fa
B2 = Fs*np.tanh((Fm + Fa)/Fs)
bx.axhline(0, color="#8b9aa0", lw=.8)
bx.plot(th, B0, color="tab:blue", lw=1.6, label=r"chỉ có $\Phi_f$")
bx.plot(th, B1, color="tab:red", lw=1.1, ls=":", label=r"cộng $F_a$, không bão hòa")
bx.plot(th, B2, color="#2b8a3e", lw=1.8, label="cộng $F_a$, có bão hòa")
m = (th >= 0) & (th <= 180)
bx.fill_between(th[m], B2[m], B0[m], where=(B2[m] < B0[m]), color="#2b8a3e", alpha=.22, lw=0)
def diem0(lo, hi):                                          # điểm B = 0 (trục trung tính điện) trong [lo, hi]
    k = (th >= lo) & (th <= hi)
    return th[k][np.argmin(np.abs(B2[k]))]
z1, z2 = diem0(0, 60), diem0(180, 240)
bx.plot([0, 180, 360], [0, 0, 0], "o", color="#b5651d", ms=3, mfc="white")   # trục hình học
bx.plot([z1, z2], [0, 0], "o", color="#b5651d", ms=4)                        # trục trung tính điện
bx.annotate("trung tính điện\ndời theo chiều quay\n(máy phát)", (z2, 0), xytext=(282, 0.95), fontsize=7.5,
            color="#b5651d", arrowprops=dict(arrowstyle="->", color="#b5651d", lw=.8), ha="center", va="center")
bx.text(90, 0.2, "cực N", ha="center", fontsize=8)
bx.text(270, -0.3, "cực S", ha="center", fontsize=8)
bx.annotate("yếu đi", (50, B2[200]), xytext=(32, 1.3), fontsize=8, color="#2b8a3e", ha="center",
            arrowprops=dict(arrowstyle="->", color="#2b8a3e", lw=.8))
bx.annotate("mạnh lên", (140, B2[560]), xytext=(128, 1.55), fontsize=8, color="#2b8a3e", ha="center",
            arrowprops=dict(arrowstyle="->", color="#2b8a3e", lw=.8))
bx.set(xlim=(0, 360), ylim=(-1.75, 1.75), xticks=[0, 90, 180, 270, 360],
       xlabel="vị trí theo chiều quay, tính từ chổi phải (độ điện)\n0° và 180°: trục hình học, chỗ đặt chổi",
       ylabel="mật độ từ thông B (tương đối)")
bx.legend(frameon=False, fontsize=7, loc="lower left")
bx.set_title("(b) phân bố B quanh khe hở", fontsize=8.5, pad=2)
bx.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
