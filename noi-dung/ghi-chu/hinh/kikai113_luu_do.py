# Hình cho KIKAI-11-3: ký hiệu lưu đồ (trái) và lưu đồ ví dụ kiểu 例題17 có rẽ nhánh + vòng lặp (phải).
# Giá trị khởi đầu (MAX, MIN, KEI = d(1)) và dữ liệu d là minh họa; kết quả được tính lại bằng chính thuật toán trong hình.
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Polygon, FancyBboxPatch, FancyArrowPatch
from hinh_lib import save

C = "#235c72"; FC = "#eef4f5"; RED = "#b3402a"
fig, ax = plt.subplots(figsize=(6.6, 7.4))
ax.set_xlim(0, 12.8); ax.set_ylim(-0.2, 19.2); ax.axis("off"); ax.grid(False)

def term(cx, cy, w, h, t, fs=8.5):
    ax.add_patch(FancyBboxPatch((cx-w/2, cy-h/2), w, h, boxstyle=f"round,pad=0,rounding_size={h/2}", fc=FC, ec=C, lw=1.4))
    ax.text(cx, cy, t, ha="center", va="center", fontsize=fs)
def proc(cx, cy, w, h, t, fs=8.5):
    ax.add_patch(Rectangle((cx-w/2, cy-h/2), w, h, fc=FC, ec=C, lw=1.4)); ax.text(cx, cy, t, ha="center", va="center", fontsize=fs)
def para(cx, cy, w, h, t, fs=8.5):
    s = h*0.3
    ax.add_patch(Polygon([(cx-w/2+s, cy+h/2), (cx+w/2+s, cy+h/2), (cx+w/2-s, cy-h/2), (cx-w/2-s, cy-h/2)], fc=FC, ec=C, lw=1.4)); ax.text(cx, cy, t, ha="center", va="center", fontsize=fs)
def dec(cx, cy, w, h, t, fs=8.5):
    ax.add_patch(Polygon([(cx, cy+h/2), (cx+w/2, cy), (cx, cy-h/2), (cx-w/2, cy)], fc=FC, ec=C, lw=1.4)); ax.text(cx, cy, t, ha="center", va="center", fontsize=fs)
def prep(cx, cy, w, h, t, fs=8.5):
    k = h*0.4
    ax.add_patch(Polygon([(cx-w/2, cy), (cx-w/2+k, cy+h/2), (cx+w/2-k, cy+h/2), (cx+w/2, cy), (cx+w/2-k, cy-h/2), (cx-w/2+k, cy-h/2)], fc=FC, ec=C, lw=1.4)); ax.text(cx, cy, t, ha="center", va="center", fontsize=fs)
def loop(cx, cy, w, h, t, top=True, fs=8.5):
    k = h*0.35
    if top: pts = [(cx-w/2, cy-h/2), (cx-w/2, cy+h/2-k), (cx-w/2+k, cy+h/2), (cx+w/2-k, cy+h/2), (cx+w/2, cy+h/2-k), (cx+w/2, cy-h/2)]
    else:   pts = [(cx-w/2, cy+h/2), (cx-w/2, cy-h/2+k), (cx-w/2+k, cy-h/2), (cx+w/2-k, cy-h/2), (cx+w/2, cy-h/2+k), (cx+w/2, cy+h/2)]
    ax.add_patch(Polygon(pts, fc=FC, ec=C, lw=1.4)); ax.text(cx, cy, t, ha="center", va="center", fontsize=fs)
def arr(a, b, ls="-", color=C):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=9, color=color, lw=1.3, ls=ls, shrinkA=0, shrinkB=0))
def line(xs, ys, ls="-"):
    ax.plot(xs, ys, color=C, lw=1.3, ls=ls)

# ---- trái: ký hiệu
ax.text(0.2, 19.0, "Ký hiệu lưu đồ", fontsize=10, color=C, weight="bold", va="top")
syms = [(term, "端子", "đầu / cuối"), (prep, "", "chuẩn bị"), (para, "", "nhập / xuất"), (proc, "", "xử lý (tính, gán)"),
        (dec, "", "phán đoán (rẽ nhánh)"), (loop, "", "vòng lặp (ループ)")]
y = 17.4
for i, (f, t, name) in enumerate(syms):
    if f is term: term(1.9, y, 2.4, 1.0, "Bắt đầu", 8)
    elif f is prep: prep(1.9, y, 2.4, 1.0, "I = 2", 8)
    elif f is para: para(1.9, y, 2.1, 1.0, "K", 8)
    elif f is proc: proc(1.9, y, 2.4, 1.0, "S = S + K", 8)
    elif f is dec: dec(1.9, y, 2.6, 1.5, "A > B ?", 8)
    else:
        loop(1.9, y+0.45, 2.4, 0.9, "I = 2…N", True, 8); loop(1.9, y-0.45, 2.4, 0.9, "(hết)", False, 8)
    ax.text(3.5, y, name, fontsize=7.5, va="center", ha="left")
    y -= 2.4 if f is not dec else 2.8
ax.text(0.2, 2.6, "Gán: S = S + K nghĩa là\nlấy S cũ cộng K rồi\ngán lại cho S (không phải\nđẳng thức toán học).", fontsize=7.5, va="top")

# ---- phải: ví dụ tìm MAX, MIN, tổng
X = 8.0
ax.plot([5.4, 5.4], [-0.1, 19.0], color="#c5ced1", lw=0.8, ls=":")
ax.text(5.7, 19.0, "Ví dụ: tìm lớn nhất, nhỏ nhất, tổng", fontsize=10, color=C, weight="bold", va="top")
term(X, 17.6, 2.2, 0.9, "Bắt đầu")
proc(X, 16.1, 4.6, 1.0, "MAX, MIN, KEI ← d(1)", 8.5)
loop(X, 14.7, 3.4, 0.8, "I = 2 … N", True)
para(X, 13.4, 2.6, 0.9, "K ← d(I)")
dec(X, 11.5, 3.0, 1.7, "MAX < K ?")
proc(10.9, 11.5, 1.8, 0.8, "MAX ← K", 8)
dec(X, 8.7, 3.0, 1.7, "MIN > K ?")
proc(10.9, 8.7, 1.8, 0.8, "MIN ← K", 8)
proc(X, 6.4, 3.4, 0.9, "KEI ← KEI + K")
loop(X, 5.0, 3.4, 0.8, "(lặp tiếp)", False)
para(X, 3.6, 4.2, 0.9, "ra MAX, MIN, KEI/N")
term(X, 2.2, 2.2, 0.9, "Kết thúc")
for a, b in [(17.15, 16.6), (15.6, 15.1), (14.3, 13.85), (12.95, 12.35), (10.65, 9.55), (7.85, 6.85), (5.95, 5.4), (4.6, 4.05), (3.15, 2.65)]:
    arr((X, a), (X, b))
# nhánh Yes
arr((X+1.5, 11.5), (10.0, 11.5)); ax.text(X+1.55, 11.65, "có", fontsize=8, color=RED)
arr((X+1.5, 8.7), (10.0, 8.7)); ax.text(X+1.55, 8.85, "có", fontsize=8, color=RED)
ax.text(X+0.1, 10.4, "không", fontsize=8, color=RED, va="center"); ax.text(X+0.1, 7.6, "không", fontsize=8, color=RED, va="center")
# hợp nhánh
for yb, ym in [(11.1, 10.2), (8.3, 7.4)]:
    line([10.9, 10.9], [yb, ym]); arr((10.9, ym), (X, ym))
ax.add_patch(FancyArrowPatch((X, 10.2), (X, 9.55), arrowstyle="-|>", mutation_scale=9, color=C, lw=1.3, shrinkA=0, shrinkB=0))
# mũi tên quay lại vòng lặp (đi bên phải)
line([X+1.7, 12.4, 12.4], [5.0, 5.0, 14.7], ls="--"); arr((12.4, 14.7), (X+1.7, 14.7), ls="--")
ax.text(12.3, 9.8, "lặp lại cho I tiếp theo", fontsize=7.5, rotation=90, ha="right", va="center", color="#555")

# chạy thử bằng chính thuật toán
d = [3, 7, 2, 9, 4]; N = len(d)
MAX = MIN = KEI = d[0]
for I in range(1, N):
    K = d[I]
    if MAX < K: MAX = K
    if MIN > K: MIN = K
    KEI += K
ax.text(5.7, 1.0, f"Chạy thử (minh họa): d = {d}, N = {N}\n→ MAX = {MAX}, MIN = {MIN}, KEI = {KEI}, KEI/N = {KEI/N:.1f}", fontsize=8, va="top", color=RED)
save(fig, OUT)
