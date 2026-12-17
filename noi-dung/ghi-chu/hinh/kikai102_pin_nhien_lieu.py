# Hình cho KIKAI-10-2: pin nhiên liệu (PEFC): H2 ở cực âm, O2 ở cực dương, H+ qua chất điện ly, e- qua mạch ngoài.
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
from hinh_lib import save

C = "#235c72"; RED = "#b3402a"; GRN = "#2a7a4b"
fig, ax = plt.subplots(figsize=(6.6, 3.9))
ax.set_xlim(0, 10); ax.set_ylim(-2.3, 6.5); ax.axis("off"); ax.grid(False)

def arr(a, b, color=C, lw=1.6, ms=11, ls="-"):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=ms, color=color, lw=lw, ls=ls, shrinkA=0, shrinkB=0))

# ba lớp
ax.add_patch(Rectangle((2.6, 0.6), 0.7, 3.3, fc="#d9e6ea", ec=C, lw=1.5))
ax.add_patch(Rectangle((3.3, 0.6), 3.4, 3.3, fc="#f6f1df", ec=C, lw=1.5))
ax.add_patch(Rectangle((6.7, 0.6), 0.7, 3.3, fc="#d9e6ea", ec=C, lw=1.5))
ax.text(2.95, 2.0, "cực âm\n(燃料極)", rotation=90, ha="center", va="center", fontsize=8.5)
ax.text(7.05, 2.0, "cực dương\n(空気極)", rotation=90, ha="center", va="center", fontsize=8.5)
ax.text(5.0, 0.95, "chất điện ly\n(màng dẫn H$^+$)", ha="center", va="center", fontsize=8.5)
ax.text(2.95, 3.55, "(−)", ha="center", fontsize=9, color=C, weight="bold")
ax.text(7.05, 3.55, "(+)", ha="center", fontsize=9, color=C, weight="bold")

# H2 vào, O2 vào, H2O ra
arr((0.6, 3.0), (2.6, 3.0)); ax.text(0.6, 3.25, r"H$_2$ (nhiên liệu)", fontsize=9, ha="left")
arr((9.4, 3.0), (7.4, 3.0)); ax.text(9.4, 3.25, r"O$_2$ (không khí)", fontsize=9, ha="right")
arr((7.4, 1.4), (9.4, 1.4)); ax.text(9.4, 1.0, r"H$_2$O (nước), nhiệt", fontsize=9, ha="right")

# ion H+ qua chất điện ly: trái -> phải
arr((3.5, 2.6), (6.5, 2.6), color=RED)
ax.text(5.0, 2.8, r"H$^+$", color=RED, ha="center", fontsize=10)

# mạch ngoài: electron từ cực âm sang cực dương
ax.plot([2.95, 2.95, 4.0], [3.9, 5.6, 5.6], color=C, lw=1.6)
ax.plot([6.0, 7.05, 7.05], [5.6, 5.6, 3.9], color=C, lw=1.6)
ax.add_patch(Rectangle((4.0, 5.3), 2.0, 0.6, fc="white", ec=C, lw=1.5))
ax.text(5.0, 5.6, "tải", ha="center", va="center", fontsize=9)
arr((3.1, 5.95), (3.9, 5.95), color=GRN, ms=9); ax.text(3.5, 6.1, r"e$^-$", color=GRN, ha="center", fontsize=9)
arr((6.1, 5.9), (6.9, 5.9), color=GRN, ms=9); ax.text(6.5, 6.1, r"e$^-$", color=GRN, ha="center", fontsize=9)
ax.text(5.0, 4.9, "electron chạy mạch ngoài\n(âm → dương)", ha="center", fontsize=7.5, color=GRN, va="center")

# phản ứng
ax.text(0.2, -0.3, "Cực âm: nhả electron\n" + r"H$_2$ → 2H$^+$ + 2e$^-$", fontsize=8.5, ha="left", va="top")
ax.text(9.8, -0.3, "Cực dương: nhận electron\n" + r"2H$^+$ + 2e$^-$ + ½O$_2$ → H$_2$O", fontsize=8.5, ha="right", va="top")
ax.text(5.0, -1.8, r"Tổng: H$_2$ + ½O$_2$ → H$_2$O + điện + nhiệt (tỏa nhiệt)", ha="center", fontsize=9)
save(fig, OUT)
