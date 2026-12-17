# Hình cho KIKAI-10-4: (a) mạ điện Ni; (b) bảo vệ catốt bằng nguồn điện ngoài; (c) bảo vệ catốt bằng anod hy sinh.
# Phản ứng mạ theo bài (Ni2+ nhận electron ở cực âm); các phản ứng còn lại theo dạng sách giáo khoa. Mọi phần là minh họa.
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
from hinh_lib import save

C = "#235c72"; RED = "#b3402a"; GRN = "#2a7a4b"; GR = "#9aa5a9"

def arr(ax, a, b, color=C, lw=1.4, ms=9, ls="-"):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=ms, color=color, lw=lw, ls=ls, shrinkA=0, shrinkB=0))

def source(ax, x, y, w=1.6):
    """Nguồn một chiều: ô chữ nhật nhỏ, đầu trái (−), đầu phải (+)... đặt nhãn bằng chữ."""
    ax.add_patch(Rectangle((x, y), w, 0.7, fc="white", ec=C, lw=1.4))
    ax.text(x + w/2, y + 0.35, "nguồn 1 chiều", ha="center", va="center", fontsize=7)

fig = plt.figure(figsize=(6.8, 6.2))
axa = fig.add_axes([0.02, 0.55, 0.96, 0.42])
axb = fig.add_axes([0.02, 0.0, 0.47, 0.45])
axc = fig.add_axes([0.51, 0.0, 0.47, 0.45])
for ax in (axa, axb, axc):
    ax.axis("off"); ax.grid(False)

# ---- (a) mạ điện Ni
ax = axa; ax.set_xlim(0, 12); ax.set_ylim(0, 6.4)
ax.set_title("(a) Mạ điện Ni (電気めっき)", fontsize=10, color=C, weight="bold", loc="left")
ax.add_patch(Rectangle((1.5, 0.2), 9, 3.2, fc="#e8f1f3", ec=C, lw=1.5))
ax.text(6, 0.45, r"dung dịch muối Ni (Ni$^{2+}$, SO$_4^{2-}$)", ha="center", fontsize=8)
ax.add_patch(Rectangle((2.6, 0.9), 0.7, 3.3, fc="#d6c27a", ec="#444"))   # tấm Ni (anod)
ax.add_patch(Rectangle((8.7, 0.9), 0.7, 3.3, fc="#b7bec1", ec="#444"))   # vật cần mạ
ax.text(2.95, 2.5, "tấm Ni", rotation=90, ha="center", va="center", fontsize=8)
ax.text(9.05, 2.5, "vật cần mạ", rotation=90, ha="center", va="center", fontsize=8)
ax.text(2.95, 4.6, "cực dương (+)\nkim loại mạ", ha="center", fontsize=8, color=C)
ax.text(9.05, 4.6, "cực âm (−)\nvật cần mạ", ha="center", fontsize=8, color=C)
ax.plot([2.95, 2.95, 4.9], [4.2, 5.8, 5.8], color=C, lw=1.4)
ax.plot([7.1, 9.05, 9.05], [5.8, 5.8, 4.2], color=C, lw=1.4)
source(ax, 4.9, 5.45, 2.2)
arr(ax, (3.1, 6.15), (4.5, 6.15), GRN); arr(ax, (7.5, 6.15), (8.9, 6.15), GRN)
ax.text(6, 6.3, "", fontsize=7)
ax.text(6, 5.0, r"e$^-$: cực dương → nguồn → cực âm", ha="center", fontsize=7.5, color=GRN)
arr(ax, (3.6, 2.2), (8.5, 2.2), RED, ms=10)
ax.text(6, 2.35, r"Ni$^{2+}$ chạy sang cực âm", ha="center", fontsize=8, color=RED)
ax.text(6, 1.7, r"SO$_4^{2-}$ về phía cực dương", ha="center", fontsize=8, color="#555")
ax.text(1.5, 0.0, r"Cực dương: Ni → Ni$^{2+}$ + 2e$^-$ (tan ra)", fontsize=8, ha="left", va="top")
ax.text(10.5, 0.0, r"Cực âm: Ni$^{2+}$ + 2e$^-$ → Ni (bám lên vật)", fontsize=8, ha="right", va="top")

# ---- (b) nguồn điện ngoài
def soil(ax):
    ax.add_patch(Rectangle((0.2, 0.2), 9.6, 3.3, fc="#efe6d6", ec="#8a7a5a", lw=1.3))
    ax.text(3.0, 0.5, "đất / nước (chất điện ly)", ha="center", fontsize=7.5, color="#6a5a3a")

ax = axb; ax.set_xlim(0, 10); ax.set_ylim(-1.9, 6.4)
ax.set_title("(b) Nguồn điện ngoài (外部電源法)", fontsize=9, color=C, weight="bold", loc="left")
soil(ax)
ax.add_patch(Rectangle((1.2, 1.4), 3.2, 0.8, fc=GR, ec="#444"))
ax.text(2.8, 1.8, "ống thép (−)", ha="center", va="center", fontsize=7.5)
ax.add_patch(Rectangle((7.6, 1.0), 0.6, 1.6, fc="#444", ec="#222"))
ax.text(7.9, 0.9, "anod\nphụ (+)", ha="center", va="top", fontsize=7.5)
ax.plot([2.8, 2.8, 3.8], [2.2, 4.9, 4.9], color=C, lw=1.4)
ax.plot([6.2, 7.9, 7.9], [4.9, 4.9, 2.6], color=C, lw=1.4)
source(ax, 3.8, 4.55, 2.4)
ax.text(3.0, 5.4, "−", fontsize=11, color=C, ha="center"); ax.text(7.1, 5.4, "+", fontsize=11, color=C, ha="center")
arr(ax, (7.5, 1.8), (4.6, 1.8), RED, ms=10)
ax.text(6.0, 1.9, "dòng điện\nvào ống", ha="center", va="bottom", fontsize=7.5, color=RED)
ax.text(0.2, -0.1, "Dòng từ anod phụ qua đất vào ống: ống chịu khử,\nkhông bị hòa tan; anod phụ bị tiêu hao dần.", fontsize=7.5, ha="left", va="top")
ax.text(0.2, -1.2, "Electron đi trong dây từ anod phụ về nguồn rồi ra ống.", fontsize=7.5, ha="left", va="top", color=GRN)

# ---- (c) anod hy sinh
ax = axc; ax.set_xlim(0, 10); ax.set_ylim(-1.9, 6.4)
ax.set_title("(c) Anod hy sinh (犠牲陽極法)", fontsize=9, color=C, weight="bold", loc="left")
soil(ax)
ax.add_patch(Rectangle((1.2, 1.4), 3.2, 0.8, fc=GR, ec="#444"))
ax.text(2.8, 1.8, "ống thép", ha="center", va="center", fontsize=7.5)
ax.add_patch(Rectangle((7.6, 1.0), 0.6, 1.6, fc="#c9a5d6", ec="#444"))
ax.text(7.9, 0.9, "Mg / Zn\n(anod hy sinh)", ha="center", va="top", fontsize=7.5)
ax.plot([2.8, 2.8, 7.9, 7.9], [2.2, 4.6, 4.6, 2.6], color=C, lw=1.4)
arr(ax, (6.9, 5.0), (3.6, 5.0), GRN, ms=9)
ax.text(5.2, 5.25, r"e$^-$ chạy trong dây", ha="center", fontsize=7.5, color=GRN)
arr(ax, (7.5, 1.8), (4.6, 1.8), RED, ms=10)
ax.text(6.0, 1.9, "dòng điện\nvào ống", ha="center", va="bottom", fontsize=7.5, color=RED)
ax.text(0.2, -0.1, "Kim loại ion hóa mạnh hơn sắt (Mg, Zn) tan ra thay ống:\n" + r"Zn → Zn$^{2+}$ + 2e$^-$. Không cần nguồn ngoài." , fontsize=7.5, ha="left", va="top")
ax.text(0.2, -1.2, "Phải thay anod khi nó bị ăn hết.", fontsize=7.5, ha="left", va="top")
save(fig, OUT)
