# Hình cho KIKAI-2-5: so dòng và mômen khởi động của đóng thẳng (Δ), Y-Δ (lúc đấu Y) và biến áp tự ngẫu k = 0.6.
# Số lấy từ ví dụ 1-2 của bài: I_r = 20 A, T_n = 30 N·m, đấu Δ: dòng 6I_r = 120 A, mômen 1.6T_n = 48 N·m; tải 20 N·m.
# Dòng vẽ là dòng phía lưới (biến áp tự ngẫu: k²·120 = 43.2 A).
import matplotlib.pyplot as plt
from hinh_lib import save

Id, Td, TL, k = 120.0, 48.0, 20.0, 0.6
names = ["Đóng thẳng\n(Δ)", "Y-Δ\n(lúc đấu Y)", "Tự ngẫu\nk = 0.6"]
I = [Id, Id/3, k**2*Id]
T = [Td, Td/3, k**2*Td]
cols = ["#8b9aa0", "#235c72", "#c0562a"]

fig, (a0, a1) = plt.subplots(1, 2, figsize=(6.6, 2.7))
for ax, vals, yl, fmt in ((a0, I, "dòng phía lưới (A)", "%.1f"), (a1, T, "mômen khởi động (N·m)", "%.1f")):
    bars = ax.bar(names, vals, color=cols, width=.6)
    for b, v in zip(bars, vals):
        ax.text(b.get_x() + b.get_width()/2, v - max(vals)*.03, fmt % v, ha="center", va="top", fontsize=9, color="white")
    ax.set_ylabel(yl, fontsize=9)
    ax.set_ylim(0, max(vals)*1.2)
    ax.tick_params(axis="x", labelsize=8)
    ax.spines[["top", "right"]].set_visible(False)
a1.axhline(TL, color="tab:red", ls="--", lw=1.2)
a1.text(2.45, TL + 1.5, "tải 20 N·m", color="tab:red", fontsize=8.5, ha="right")
a0.set_title("Dòng khởi động", fontsize=9)
a1.set_title("Mômen khởi động", fontsize=9)
fig.tight_layout()
save(fig, OUT)
