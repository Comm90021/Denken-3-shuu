# Hình cho KIKAI-11-4: sơ đồ cơ điện tử cảm biến - bộ điều khiển - cơ cấu chấp hành - cơ cấu cơ khí, kèm ví dụ động cơ bước.
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
from hinh_lib import save

C = "#235c72"; FC = "#eef4f5"; RED = "#b3402a"; GRN = "#2a7a4b"
fig, ax = plt.subplots(figsize=(6.8, 3.9))
ax.set_xlim(0, 14); ax.set_ylim(-0.3, 8.6); ax.axis("off"); ax.grid(False)

def box(cx, cy, w, h, t, fs=9, fc=FC):
    ax.add_patch(Rectangle((cx-w/2, cy-h/2), w, h, fc=fc, ec=C, lw=1.5)); ax.text(cx, cy, t, ha="center", va="center", fontsize=fs, weight="bold", color=C)
def arr(a, b, color=C, ls="-"):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=11, color=color, lw=1.5, ls=ls, shrinkA=0, shrinkB=0))

xs = [1.7, 5.1, 8.5, 11.9]
names = ["Cảm biến", "Bộ điều khiển\n(máy tính)", "Cơ cấu chấp hành\n(アクチュエータ)", "Cơ cấu cơ khí\n(máy, robot)"]
for x, n in zip(xs, names):
    box(x, 6.2, 2.5, 1.5, n, 7.5, "#dbe9ee" if x != xs[3] else "#f1ece0")
sig = ["tín hiệu\nđiện", "lệnh", "lực"]
for i in range(3):
    arr((xs[i]+1.25, 6.2), (xs[i+1]-1.25, 6.2))
    ax.text((xs[i]+xs[i+1])/2, 6.4, sig[i], ha="center", va="bottom", fontsize=6, color=GRN)
# phản hồi
ax.plot([xs[3], xs[3], xs[0]], [6.95, 7.85, 7.85], color=C, lw=1.4, ls="--")
ax.plot([xs[0], xs[0]], [7.85, 7.0], color=C, lw=1.4, ls="--")
arr((xs[0], 7.5), (xs[0], 6.95), ls="--")
ax.text(7.0, 8.0, "đại lượng vật lý (nhiệt độ, lực, từ trường, vị trí) → quay về cảm biến", ha="center", va="bottom", fontsize=7.5, color="#555")

ex = ["熱電対 (nhiệt độ → điện áp)\nサーミスタ, 測温抵抗体\n(nhiệt độ → điện trở)\nひずみゲージ (biến dạng →\nđiện trở)\nホール素子 (từ trường →\nđiện áp Hall)",
      "xử lý thông tin,\nso với giá trị đặt,\nphát lệnh", "電磁ソレノイド\nサーボモータ (DC/AC)\nステッピングモータ", "robot công nghiệp:\nプレイバック,\n可変シーケンス,\n知能"]
for x, t in zip(xs, ex):
    ax.text(x, 5.3, t, ha="center", va="top", fontsize=7)

# ví dụ động cơ bước tính bằng Python
step = 0.75; pulses = 2400
N1 = 360/step; A1 = step*pulses
ax.add_patch(Rectangle((0.2, -0.15), 13.4, 1.6, fc="white", ec="#aab7bb", lw=1))
ax.text(6.9, 0.65, f"Ví dụ động cơ bước (bước góc {step}°, minh họa):\nsố xung mỗi vòng = 360 / {step} = {N1:.0f} xung;  "
        f"{pulses} xung → quay {pulses} × {step} = {A1:.0f}° = {A1/360:.0f} vòng.", ha="center", va="center", fontsize=7.5, color=RED)
save(fig, OUT)
