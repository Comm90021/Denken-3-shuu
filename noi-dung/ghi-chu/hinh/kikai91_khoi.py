# Hình cho KIKAI-9-1: sơ đồ khối điều khiển phản hồi (vòng kín) và điều khiển trình tự (vòng hở).
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from hinh_lib import save
try:
    OUT
except NameError:
    OUT = r"C:\Users\duong\AppData\Local\Temp\claude\s\140528756139\scratchpad\F14\kikai91_khoi.svg"

C = "#235c72"
fig, ax = plt.subplots(figsize=(6.8, 4.6))
ax.set_xlim(0, 20); ax.set_ylim(0, 14); ax.axis("off"); ax.grid(False)

def box(x, y, w, h, txt):
    ax.add_patch(Rectangle((x, y), w, h, fc="#eef4f5", ec=C, lw=1.2))
    ax.text(x+w/2, y+h/2, txt, ha="center", va="center", fontsize=7.5)
def arr(p, q, color=C, ls="-"):
    ax.annotate("", xy=q, xytext=p, arrowprops=dict(arrowstyle="-|>", color=color, lw=1.3, ls=ls, shrinkA=0, shrinkB=0))
def line(p, q, color=C):
    ax.plot([p[0], q[0]], [p[1], q[1]], color=color, lw=1.3)

# --- Vòng kín ---
ax.text(0.2, 13.4, "a) Điều khiển phản hồi (vòng kín)", fontsize=9, weight="bold")
yb, h = 9.0, 2.2
box(0.2, yb, 2.8, h, "Đặt\n(設定部)")
ax.add_patch(Circle((5.3, yb+h/2), .5, fc="white", ec=C, lw=1.2))
ax.text(5.3, yb+h/2, "Σ", ha="center", va="center", fontsize=9)
ax.text(4.7, yb+h/2+.75, "+", fontsize=9); ax.text(5.55, yb+h/2-1.25, "−", fontsize=10)
box(7.2, yb, 3.0, h, "Bộ điều khiển\n(調節部)")
box(11.2, yb, 2.6, h, "Cơ cấu\nthao tác\n(操作部)")
box(14.8, yb, 3.0, h, "Đối tượng\nđiều khiển\n(制御対象)")
mid = yb+h/2
arr((3.0, mid), (4.8, mid)); ax.text(3.0, mid+.35, "基準入力", fontsize=7)
arr((1.6, yb+h+1.1), (1.6, yb+h)); ax.text(1.6, yb+h+1.25, "目標値", ha="center", va="bottom", fontsize=7)
arr((5.8, mid), (7.2, mid)); ax.text(5.9, mid+.35, "偏差", fontsize=7)
arr((10.2, mid), (11.2, mid))
arr((13.8, mid), (14.8, mid)); ax.text(13.8, mid+.35, "操作量", fontsize=7)
arr((17.8, mid), (19.7, mid)); ax.text(17.9, mid+.35, "制御量", fontsize=7)
# nhiễu
arr((16.3, yb+h+1.6), (16.3, yb+h), color="tab:red"); ax.text(16.5, yb+h+1.0, "nhiễu 外乱", fontsize=7.5, color="tab:red")
# phản hồi
yf = 6.0
box(8.0, yf-1.0, 3.2, 2.0, "Đo\n(検出部)")
line((18.7, mid), (18.7, yf)); arr((18.7, yf), (11.2, yf)); line((8.0, yf), (5.3, yf)); arr((5.3, yf), (5.3, mid-.5))
ax.text(14.0, yf+.3, "tín hiệu phản hồi", fontsize=7)

# --- Vòng hở ---
ax.text(0.2, 4.6, "b) Điều khiển trình tự (vòng hở): không đo kết quả, không tự sửa", fontsize=9, weight="bold")
yo = 0.8
box(0.2, yo, 4.2, 2.0, "Trình tự định trước\n(シーケンス)")
box(6.4, yo, 3.6, 2.0, "Cơ cấu\nthao tác")
box(12.0, yo, 3.8, 2.0, "Đối tượng")
arr((4.4, yo+1), (6.4, yo+1)); arr((10.0, yo+1), (12.0, yo+1)); arr((15.8, yo+1), (19.7, yo+1))
ax.text(16.0, yo+1.35, "kết quả", fontsize=7)
arr((13.9, yo+3.0), (13.9, yo+2.0), color="tab:red"); ax.text(14.1, yo+2.3, "nhiễu: không phát hiện", fontsize=7, color="tab:red")
fig.tight_layout()
save(fig, OUT)
