# Hình cho KIKAI-4-1: phản ứng phần ứng máy phát đồng bộ theo tính chất tải. Giản đồ vectơ trong hệ quay cùng rôto.
# Quy ước: Φ_f trên trục d (0°); E chậm sau Φ_f 90° (E = -dΦ/dt) nên ở -90°; I lệch E theo tải; Φ_a cùng pha I.
# Φ_a nối đuôi vào đầu Φ_f, Φ tổng = Φ_f + Φ_a. Độ dài Φ_a = 0.5 Φ_f là tham số tự chọn. Vectơ cùng phương được dời song song cho khỏi chồng.
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch
from hinh_lib import save

fig, axs = plt.subplots(1, 3, figsize=(6.8, 2.8))
cF, cE, cA, cR = "tab:blue", "#b5651d", "tab:red", "#2b8a3e"
k = 0.5
def A(ax, p, q, c, lw=2.0, ls="-", z=3):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle="-|>", mutation_scale=10, color=c, lw=lw, ls=ls, shrinkA=0, shrinkB=0, zorder=z))

def base(ax, title):
    ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
    ax.set_xlim(-0.45, 2.0); ax.set_ylim(-1.5, 0.55)
    ax.plot([-0.3, 1.95], [0, 0], color="#8b9aa0", lw=.7, zorder=0)
    ax.plot([0, 0], [-1.25, 0.45], color="#8b9aa0", lw=.7, zorder=0)
    ax.text(1.95, 0.03, "trục d", fontsize=7, color="#6b7a80", ha="right", va="bottom")
    ax.text(0.04, 0.42, "trục q", fontsize=7, color="#6b7a80", ha="left", va="top")
    A(ax, (0, 0), (1.0, 0), cF)
    ax.text(0.5, 0.05, r"$\Phi_f$", color=cF, ha="center", va="bottom", fontsize=9)
    A(ax, (0, 0), (0, -0.9), cE, lw=1.6, ls="--")
    ax.text(0.05, -0.85, r"$E$", color=cE, ha="left", va="center", fontsize=9)
    ax.set_title(title, fontsize=8, pad=2, linespacing=1.3)

a1, a2, a3 = axs
# R: I cùng pha E, Φ_a ở -90°
base(a1, "tải R: $I$ cùng pha $E$")
A(a1, (1.0, 0), (1.0, -k), cA)
A(a1, (0, 0), (1.0, -k), cR, lw=2.2, z=5)
a1.plot([0, 1.0], [0, 0], alpha=0)
a1.text(1.06, -0.25, r"$\Phi_a$ (cùng pha $I$)", color=cA, fontsize=8, ha="left", va="center")
a1.text(0.3, -0.38, r"$\Phi$ tổng", color=cR, fontsize=8, ha="center", va="top", rotation=-27)
a1.text(0.75, -1.12, "từ hóa ngang", fontsize=9, ha="center", fontweight="bold", color="#243c49")
a1.text(0.75, -1.32, r"$\Phi_a \perp$ trục d, từ thông bị méo", fontsize=7.5, ha="center", color="#243c49")
# L: I trễ 90° sau E => ở -180°, Φ_a ngược Φ_f
base(a2, "tải L: $I$ trễ 90° sau $E$")
A(a2, (1.0, -0.28), (1.0 - k, -0.28), cA)
a2.plot([1.0, 1.0], [0, -0.28], color=cA, lw=.7, ls=":")
a2.text(0.75, -0.36, r"$\Phi_a$ (cùng pha $I$)", color=cA, fontsize=8, ha="center", va="top")
A(a2, (0, -0.58), (1.0 - k, -0.58), cR, lw=2.2, z=5)
a2.plot([1.0 - k, 1.0 - k], [-0.28, -0.58], color=cR, lw=.7, ls=":")
a2.text(0.57, -0.58, r"$\Phi$ tổng (nhỏ hơn $\Phi_f$)", color=cR, fontsize=8, ha="left", va="center")
a2.text(0.75, -1.12, "khử từ", fontsize=9, ha="center", fontweight="bold", color="#243c49")
a2.text(0.75, -1.32, "ngược chiều $\\Phi_f$, điện áp giảm", fontsize=7.5, ha="center", color="#243c49")
# C: I sớm 90° trước E => ở 0°, Φ_a cùng Φ_f
base(a3, "tải C: $I$ sớm 90° trước $E$")
A(a3, (1.0, -0.28), (1.0 + k, -0.28), cA)
a3.plot([1.0, 1.0], [0, -0.28], color=cA, lw=.7, ls=":")
a3.text(1.25, -0.36, r"$\Phi_a$ (cùng pha $I$)", color=cA, fontsize=8, ha="center", va="top")
A(a3, (0, -0.58), (1.0 + k, -0.58), cR, lw=2.2, z=5)
a3.plot([1.0 + k, 1.0 + k], [-0.28, -0.58], color=cR, lw=.7, ls=":")
a3.text(0.95, -0.68, r"$\Phi$ tổng (lớn hơn $\Phi_f$)", color=cR, fontsize=8, ha="center", va="top")
a3.text(0.75, -1.12, "tăng từ (trợ từ)", fontsize=9, ha="center", fontweight="bold", color="#243c49")
a3.text(0.75, -1.32, "cùng chiều $\\Phi_f$, điện áp tăng", fontsize=7.5, ha="center", color="#243c49")
fig.tight_layout(w_pad=0.3)
save(fig, OUT)
