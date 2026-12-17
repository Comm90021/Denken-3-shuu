# Hình cho KIKAI-3-2: đổi chiều dòng và cách khắc phục. Số lấy theo Ví dụ 1 của bài: L = 0.1 mH, Ic = 40 A, T = 2 ms.
# (a) mặt cắt: cực phụ (trên trục hình học, nối tiếp phần ứng) và cuộn bù trong mặt cực. Máy phát, quay ngược chiều kim đồng hồ.
#     Cực phụ cùng cực tính với cực chính ngay phía trước theo chiều quay: bên trái S, bên phải N.
# (b) dòng cuộn đổi chiều i(t): lý tưởng (tuyến tính) và đổi chiều chậm (mô hình trễ bậc nhất, hằng số thời gian 0.25T, tự chọn).
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Wedge, Rectangle, FancyArrowPatch
from hinh_lib import save

L, Ic, T = 0.1e-3, 40.0, 2e-3
Er = L * 2 * Ic / T

fig, (ax, bx) = plt.subplots(1, 2, figsize=(6.8, 3.0), gridspec_kw={"width_ratios": [1.05, 1.15]})
ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
ax.set_xlim(-2.45, 2.45); ax.set_ylim(-1.95, 1.95)
ax.add_patch(Circle((0, 0), 1.0, fc="#eef4f5", ec="#235c72", lw=1.4))
ax.add_patch(Wedge((0, 0), 1.55, 55, 125, width=0.5, fc="#cfe0e6", ec="#235c72", lw=1.2))
ax.add_patch(Wedge((0, 0), 1.55, 235, 305, width=0.5, fc="#cfe0e6", ec="#235c72", lw=1.2))
ax.text(0, 1.38, "N", ha="center", va="center", fontweight="bold")
ax.text(0, -1.38, "S", ha="center", va="center", fontweight="bold")
# cuộn bù: thanh dẫn trong mặt cực, dòng ngược với thanh dẫn phần ứng ngay gần (cực N: phần ứng ra, bù vào)
for a_ in (70, 90, 110):
    cx, cy = 1.12*np.cos(np.radians(a_)), 1.12*np.sin(np.radians(a_))
    ax.plot([cx], [cy], "o", mfc="white", mec="#b5651d", ms=5.5, mew=.9); ax.plot([cx], [cy], "x", color="#b5651d", ms=3.5, mew=.9)
    ax.plot([cx], [-cy], "o", mfc="white", mec="#b5651d", ms=5.5, mew=.9); ax.plot([cx], [-cy], ".", color="#b5651d", ms=2.5)
ax.annotate("cuộn bù\n(trong mặt cực)", (0.38, 1.1), xytext=(1.3, 1.62), fontsize=8, color="#b5651d", ha="left",
            arrowprops=dict(arrowstyle="-", color="#b5651d", lw=.8))
# cực phụ ở trục hình học
for sx, name in ((-1, "S"), (1, "N")):
    ax.add_patch(Rectangle((sx*1.0 - (0.45 if sx < 0 else 0), -0.17), 0.45, 0.34, fc="#f5dcc3", ec="#b5651d", lw=1.2))
    ax.text(sx*1.22, 0, name, ha="center", va="center", fontsize=9, fontweight="bold", color="#8a4a10")
ax.text(1.5, -0.4, "cực phụ\n(nối tiếp\nphần ứng)", fontsize=8, color="#b5651d", ha="left", va="top")
ax.plot([-1.5, 1.5], [0, 0], color="#243c49", ls="--", lw=.8, zorder=0)
ax.text(-1.5, 0.12, "trục hình học\n(chổi ở đây)", fontsize=8, color="#243c49", ha="right", va="bottom")
ax.annotate("chiều quay", xy=(-1.95, -1.25), xytext=(-1.95, -0.55), fontsize=8, ha="center", va="bottom",
            arrowprops=dict(arrowstyle="-|>", color="#555", connectionstyle="arc3,rad=0.0"))
ax.text(0, -1.9, "chấm: dòng ra, chéo: dòng vào", fontsize=7, color="#555", ha="center", va="bottom")
ax.set_title("(a) cực phụ và cuộn bù", fontsize=8.5, pad=2)

t = np.linspace(0, 1, 400)
lin = Ic * (1 - 2 * t)
tc = 0.25
slow = lin + 2 * Ic * tc * (1 - np.exp(-t / tc))
bx.axhline(0, color="#8b9aa0", lw=.8)
bx.plot(t * T * 1e3, lin, color="#2b8a3e", lw=2, label="lý tưởng (có cực phụ): thẳng")
bx.plot(t * T * 1e3, slow, color="tab:red", lw=1.8, label="đổi chiều chậm (不足整流)")
bx.plot([T * 1e3, T * 1e3], [slow[-1], -Ic], color="tab:red", lw=1.8, ls=":")
bx.annotate("dòng còn lại bị cắt\nđột ngột: tia lửa", (T * 1e3, (slow[-1] - Ic) / 2), xytext=(0.62, -34), fontsize=8, color="tab:red",
            arrowprops=dict(arrowstyle="->", color="tab:red", lw=.8), ha="center")
bx.text(0.04, 40.5, r"$+I_c$", fontsize=8, va="bottom"); bx.text(1.96, -Ic-1, r"$-I_c$", fontsize=8, ha="right", va="top")
bx.text(1.0, 34, r"$E_r \approx L\cdot 2I_c/T$ = %.0f V" % Er + "\n(L = 0.1 mH, $I_c$ = 40 A, T = 2 ms)", fontsize=7.5, ha="left", va="top")
bx.set(xlabel="thời gian đổi chiều (ms)", ylabel=r"dòng cuộn $i$ (A)", xlim=(0, 2.05), ylim=(-48, 50))
bx.legend(frameon=False, fontsize=7.5, loc="upper center", bbox_to_anchor=(0.5, -0.2))
bx.set_title("(b) dòng cuộn khi ngắn mạch qua chổi", fontsize=8.5, pad=2)
bx.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
save(fig, OUT)
