# Hình cho KIKAI-10-3: ắc quy chì khi phóng (trái) và khi sạc (phải). Phản ứng từng cực theo dạng chuẩn sách giáo khoa.
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
from hinh_lib import save

C = "#235c72"; RED = "#b3402a"; GRN = "#2a7a4b"
fig, axs = plt.subplots(1, 2, figsize=(6.8, 4.3))

def arr(ax, a, b, color=C, lw=1.5, ms=10):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=ms, color=color, lw=lw, shrinkA=0, shrinkB=0))

def panel(ax, discharge):
    ax.set_xlim(0, 10); ax.set_ylim(-4.0, 7.3); ax.axis("off"); ax.grid(False)
    ax.set_title("PHÓNG ĐIỆN (dùng pin)" if discharge else "SẠC (nạp điện)", fontsize=10, color=C, weight="bold")
    ax.add_patch(Rectangle((0.8, 0.3), 8.4, 3.6, fc="#e8f1f3", ec=C, lw=1.5))
    ax.text(5, 0.6, r"dung dịch H$_2$SO$_4$ loãng", ha="center", fontsize=8)
    # hai bản cực
    ax.add_patch(Rectangle((2.0, 0.9), 0.8, 3.7, fc="#b7bec1", ec="#444", lw=1.2))
    ax.add_patch(Rectangle((7.2, 0.9), 0.8, 3.7, fc="#6b4a3a", ec="#444", lw=1.2))
    ax.text(2.4, 2.7, "Pb", ha="center", va="center", color="#222", fontsize=10)
    ax.text(7.6, 2.7, r"PbO$_2$", ha="center", va="center", color="white", fontsize=8.5, rotation=90)
    ax.text(1.9, 4.3, "cực âm (−)", ha="right", va="center", fontsize=8.5, color=C)
    ax.text(8.1, 4.3, "cực dương (+)", ha="left", va="center", fontsize=8.5, color=C)
    # mạch ngoài
    ax.plot([2.4, 2.4, 4.0], [4.6, 6.3, 6.3], color=C, lw=1.5)
    ax.plot([6.0, 7.6, 7.6], [6.3, 6.3, 4.6], color=C, lw=1.5)
    ax.add_patch(Rectangle((4.0, 6.0), 2.0, 0.6, fc="white", ec=C, lw=1.4))
    ax.text(5.0, 6.3, "tải" if discharge else "bộ sạc", ha="center", va="center", fontsize=9)
    if discharge:
        arr(ax, (2.6, 6.75), (3.9, 6.75), GRN); arr(ax, (6.1, 6.75), (7.4, 6.75), GRN)
        ax.text(5, 6.95, r"e$^-$: cực âm → cực dương", ha="center", fontsize=8, color=GRN)
        txt_neg = "Cực âm: Pb bị oxy hóa\n" + r"Pb + SO$_4^{2-}$ → PbSO$_4$ + 2e$^-$"
        txt_pos = "Cực dương: PbO$_2$ bị khử\n" + r"PbO$_2$ + 4H$^+$ + SO$_4^{2-}$ + 2e$^-$" + "\n" + r"→ PbSO$_4$ + 2H$_2$O"
        tot = r"Pb + PbO$_2$ + 2H$_2$SO$_4$ → 2PbSO$_4$ + 2H$_2$O" + "\n(H$_2$SO$_4$ giảm, tỉ trọng dịch giảm)"
    else:
        arr(ax, (7.4, 6.75), (6.1, 6.75), GRN); arr(ax, (3.9, 6.75), (2.6, 6.75), GRN)
        ax.text(5, 6.95, r"e$^-$: cực dương → bộ sạc → cực âm", ha="center", fontsize=8, color=GRN)
        txt_neg = "Cực âm: PbSO$_4$ bị khử\n" + r"PbSO$_4$ + 2e$^-$ → Pb + SO$_4^{2-}$"
        txt_pos = "Cực dương: PbSO$_4$ bị oxy hóa\n" + r"PbSO$_4$ + 2H$_2$O → PbO$_2$ + 4H$^+$" + "\n" + r"+ SO$_4^{2-}$ + 2e$^-$"
        tot = r"2PbSO$_4$ + 2H$_2$O → Pb + PbO$_2$ + 2H$_2$SO$_4$" + "\n(H$_2$SO$_4$ tăng, tỉ trọng dịch tăng)"
    ax.text(0.2, -0.15, txt_neg, fontsize=7.4, ha="left", va="top")
    ax.text(0.2, -1.25, txt_pos, fontsize=7.4, ha="left", va="top")
    ax.text(5, -2.9, tot, fontsize=7.4, ha="center", va="top", color=RED)

panel(axs[0], True); panel(axs[1], False)
fig.tight_layout(w_pad=0.5)
save(fig, OUT)
