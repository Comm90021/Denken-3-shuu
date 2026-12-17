# Hình KIKAI-6-2: cấu tạo, mạch mồi スタータ式 và nguyên lý phát sáng của đèn huỳnh quang.
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyBboxPatch
from hinh_lib import save

C = "#235c72"
fig, (ax, bx) = plt.subplots(2, 1, figsize=(6.5, 5.2), gridspec_kw={"height_ratios": [3.1, 1]})
for a in (ax, bx):
    a.axis("off"); a.grid(False)
ax.set_xlim(-0.5, 12.6); ax.set_ylim(-0.3, 7.4)

def w(xs, ys, **k):
    ax.plot(xs, ys, color=k.pop("color", "#243c49"), lw=1.4, solid_capstyle="round", **k)

# ống thủy tinh có lớp huỳnh quang bên trong
ax.add_patch(Rectangle((4.7, 2.7), 6.6, 2.6, fc="#fdf6d8", ec="#b59b2a", lw=3))
ax.add_patch(Rectangle((4.7, 2.7), 6.6, 2.6, fc="#fffdf0", ec="#9aa5a8", lw=1))
ax.text(7.4, 5.62, "ống thủy tinh phủ bột huỳnh quang (viền vàng)", ha="center", fontsize=8, color="#7a6a10")
ax.text(8, 2.28, "khí argon + hơi thủy ngân", ha="center", fontsize=8, color="#555")
# điện cực (tóc tóc)
for x in (5.2, 10.8):
    ax.plot([x, x], [3.4, 4.6], color="#c0392b", lw=2.2)
    ax.plot([x - .15, x + .15, x - .15, x + .15, x - .15], [4.6, 4.3, 4.0, 3.7, 3.4], color="#c0392b", lw=0)
ax.text(5.2, 3.0, "điện cực", ha="center", fontsize=8, color="#c0392b")
ax.text(10.8, 3.0, "điện cực", ha="center", fontsize=8, color="#c0392b")
# electron bay trong ống, tia UV
ax.annotate("", (7.4, 4.0), (5.55, 4.0), arrowprops=dict(arrowstyle="-|>", color="tab:blue", lw=1.4))
ax.text(6.4, 4.12, "e⁻", color="tab:blue", fontsize=9, ha="center", va="bottom")
ax.plot([7.6], [4.0], "o", color="#7d3c98", ms=6)
ax.text(7.6, 3.6, "Hg", color="#7d3c98", fontsize=8, ha="center", va="top")
ax.annotate("", (9.2, 4.55), (7.7, 4.1), arrowprops=dict(arrowstyle="-|>", color="#7d3c98", lw=1.2, ls="--"))
ax.text(9.2, 4.62, "tia cực tím", color="#7d3c98", fontsize=8, ha="center", va="bottom")
ax.annotate("", (10.5, 6.5), (10.5, 5.35), arrowprops=dict(arrowstyle="-|>", color="#e6a700", lw=2))
ax.text(10.6, 6.5, "ánh sáng thấy được", color="#b07f00", fontsize=8, va="center")

# mạch: nguồn xoay chiều
ax.add_patch(Circle((1, 3.5), .55, fc="white", ec="#243c49", lw=1.4))
ax.text(1, 3.5, "~", ha="center", va="center", fontsize=16)
ax.text(0.3, 3.5, "nguồn\nAC", ha="right", va="center", fontsize=8)
w([1, 1], [4.05, 6.0]); w([1, 2.3], [6.0, 6.0])
ax.add_patch(Rectangle((2.3, 5.6), 2.0, .8, fc="#eef4f5", ec=C, lw=1.4))
ax.text(3.3, 6.0, "chấn lưu", ha="center", va="center", fontsize=9)
ax.text(3.3, 6.65, "安定器 (cuộn cảm)", ha="center", fontsize=7.5, color="#555")
w([4.3, 5.2], [6.0, 6.0]); w([5.2, 5.2], [6.0, 4.6])
w([5.2, 5.2], [3.4, 1.5]); w([5.2, 7.0], [1.5, 1.5])
ax.add_patch(Rectangle((7.0, 1.0), 2.0, 1.0, fc="#eef4f5", ec=C, lw=1.4))
ax.text(8.0, 1.5, "tắcte (点灯管)", ha="center", va="center", fontsize=8.5)
w([9.0, 10.8], [1.5, 1.5]); w([10.8, 10.8], [1.5, 3.4])
w([10.8, 12.2], [4.6, 4.6]); w([12.2, 12.2], [4.6, 0.2]); w([12.2, 1], [0.2, 0.2]); w([1, 1], [0.2, 2.95])
ax.text(8, 0.55, "chuyển mạch hai kim loại + khí argon, mồi bằng phóng điện グロー", ha="center", fontsize=7.5, color="#555")
ax.set_title("Đèn huỳnh quang mồi bằng tắcte (スタータ式)", fontsize=10, loc="left")
ax.text(3.35, 3.55, "Mồi: tắcte đóng →\ndòng làm nóng điện cực;\ntắcte ngắt → chấn lưu\nsinh xung áp (スパイク電圧)\n→ phóng điện trong ống.\nSau đó chấn lưu hạn dòng.",
        fontsize=7, color="#243c49", va="center", ha="center",
        bbox=dict(boxstyle="round,pad=0.3", fc="#f4f8f9", ec="#b6c6cc"))

# chuỗi nguyên lý
bx.set_xlim(0, 10); bx.set_ylim(0, 2)
steps = ["Phóng điện\nelectron va chạm\nhơi Hg", "Tia cực tím\n(tử ngoại)", "Lớp bột\nhuỳnh quang\nhấp thụ", "Ánh sáng\nthấy được"]
colors = ["#dbeaf5", "#e8dcf0", "#fdf3c4", "#fff0b0"]
for i, (t, c) in enumerate(zip(steps, colors)):
    x = .15 + i * 2.5
    bx.add_patch(FancyBboxPatch((x, .35), 2.0, 1.3, boxstyle="round,pad=0.03", fc=c, ec=C))
    bx.text(x + 1.0, 1.0, t, ha="center", va="center", fontsize=8)
    if i < 3:
        bx.annotate("", (x + 2.5, 1.0), (x + 2.03, 1.0), arrowprops=dict(arrowstyle="-|>", color=C, lw=1.5))
bx.text(5, 0.05, "フォトルミネセンス: tia tử ngoại kích thích lớp huỳnh quang", ha="center", fontsize=8, color="#555")
fig.tight_layout()
save(fig, OUT)
