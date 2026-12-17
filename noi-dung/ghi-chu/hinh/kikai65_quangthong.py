# Hình KIKAI-6-5: phương pháp quang thông (光束法), N F U M = E A, ví dụ phòng 8 m x 10 m, 500 lx, bộ 2 bóng 3300 lm, U=0.6, M=0.75.
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
def so(x):  # tách nghìn bằng khoảng trắng như trong bài (dấu phẩy là dấu thập phân trong tiếng Việt)
    return f"{x:,.0f}".replace(",", " ")
from hinh_lib import save

E, W, L, F1, U, M = 500, 8, 10, 3300, 0.6, 0.75
F = 2 * F1
A = W * L
need = E * A                 # lm cần đến mặt làm việc
per = F * U * M              # lm hữu ích mỗi bộ
N = need / per
R = int(N) + (N > int(N))

fig, ax = plt.subplots(figsize=(6.5, 2.9))
ax.axis("off"); ax.grid(False); ax.set_xlim(0, 12); ax.set_ylim(0, 5.6)
def box(x, y, w, h, t, fc, fs=8):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.03", fc=fc, ec="#235c72"))
    ax.text(x + w/2, y + h/2, t, ha="center", va="center", fontsize=fs)
def arr(x0, x1, y):
    ax.annotate("", (x1, y), (x0, y), arrowprops=dict(arrowstyle="-|>", color="#235c72", lw=1.5))
y = 3.4
box(0.1, y, 2.6, 1.5, f"Quang thông\nmột bộ (2 bóng)\n$F$ = {so(F)} lm", "#fdf3c4")
arr(2.75, 3.55, y + .75)
box(3.6, y, 2.6, 1.5, f"× hệ số chiếu sáng\n$U$ = {U}\n= {so(F*U)} lm tới mặt", "#e8f1f4")
arr(6.25, 7.05, y + .75)
box(7.1, y, 2.6, 1.5, f"× hệ số bảo trì\n$M$ = {M}\n= {so(per)} lm hữu ích", "#e8f1f4")
ax.text(10.9, y + .75, f"mỗi bộ\n{so(per)} lm", ha="center", va="center", fontsize=9, fontweight="bold")
arr(9.75, 10.25, y + .75)
box(0.1, 0.4, 4.4, 1.7, f"Nhu cầu mặt làm việc\n$E\\cdot A$ = {E} lx × ({W}×{L}) m²\n= {so(need)} lm", "#dfe9fb")
ax.text(5.0, 1.25, "÷", fontsize=16, ha="center", va="center")
box(5.5, 0.4, 2.9, 1.7, f"quang thông hữu ích\nmỗi bộ = $F U M$\n= {so(per)} lm", "#e8f1f4")
ax.text(8.8, 1.25, "=", fontsize=16, ha="center", va="center")
box(9.2, 0.4, 2.7, 1.7, f"$N = EA/(FUM)$\n= {N:.2f} bộ\n→ làm tròn lên {R}", "#e1f2dc", fs=8.5)
ax.set_title(r"Phương pháp quang thông: $N\,F\,U\,M = E\,A$", fontsize=10, loc="left")
fig.tight_layout()
save(fig, OUT)
