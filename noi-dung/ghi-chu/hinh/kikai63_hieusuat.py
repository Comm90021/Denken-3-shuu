# Hình KIKAI-6-3 (kèm số của 6-2): khoảng hiệu suất phát quang lm/W các nguồn sáng, số lấy từ bảng của bài.
import sys
sys.path.insert(0, r"D:\10_Hoc_tap\denken\Denken-3-shuu\noi-dung\dung-pdf-cu")
import matplotlib.pyplot as plt
from hinh_lib import save

# (tên, thấp, cao, nhóm, tuổi thọ giờ hoặc None)
data = [
    ("Natri thấp áp", 130, 170, "hid", "9 000 h"),
    ("Natri cao áp", 100, 150, "hid", "dài nhất trong HID"),
    ("Metal halide", 70, 120, "hid", ""),
    ("Thủy ngân cao áp", 40, 60, "hid", "6 000–12 000 h"),
    ("Xenon", 25, 35, "hid", "≈1 000 h"),
    ("Huỳnh quang (bài 6-2)", 40, 90, "khac", "5 000–15 000 h"),
    ("Sợi đốt (bài 6-2)", 10, 20, "khac", "1 000 h"),
]
col = {"hid": "#235c72", "khac": "#9aa5a8"}
fig, ax = plt.subplots(figsize=(6.5, 3.2))
for i, (name, lo, hi, g, life) in enumerate(data):
    y = len(data) - 1 - i
    ax.barh(y, hi - lo, left=lo, color=col[g], height=.55)
    ax.text(hi + 3, y, f"{lo}–{hi}" + (f"   ({life})" if life else ""), va="center", fontsize=8)
ax.set_yticks(range(len(data)))
ax.set_yticklabels([d[0] for d in data][::-1])
ax.set_xlabel("hiệu suất phát quang (lm/W), khoảng giá trị theo bài")
ax.set_xlim(0, 255)
ax.spines[["top", "right"]].set_visible(False)
ax.grid(axis="y", visible=False)
ax.set_title("Natri thấp áp cao nhất, nhưng hoàn màu kém", fontsize=10, loc="left")
fig.tight_layout()
save(fig, OUT)
