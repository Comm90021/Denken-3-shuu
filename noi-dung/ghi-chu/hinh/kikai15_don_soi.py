# Hình cho KIKAI-1-5: sơ đồ một sợi nguồn - dao cách ly - máy cắt - dao cách ly - máy biến áp - tải, chống sét rẽ xuống đất,
# kèm thứ tự thao tác (đóng: dao trước, máy cắt sau; cắt: máy cắt trước, dao sau).
# Ký hiệu đơn giản hóa; chống sét đặt ở phía máy biến áp (thực tế đặt sát thiết bị cần bảo vệ).
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from hinh_lib import save

C1, C2, C3 = "#235c72", "#c0562a", "#8b9aa0"
fig, ax = plt.subplots(figsize=(6.6, 3.6))
ax.set_aspect("equal"); ax.axis("off"); ax.grid(False)
ax.set_xlim(-.2, 13.2); ax.set_ylim(-5.9, 2.2)
lw = 2

def wire(x0, x1, y=0):
    ax.plot([x0, x1], [y, y], color="k", lw=lw, solid_capstyle="butt")

def knife(x):          # dao cách ly: lưỡi dao hở
    wire(x - 1.3, x - .5); wire(x + .5, x + 1.3)
    ax.plot([x - .5, x + .35], [0, .7], color=C1, lw=lw + .5, solid_capstyle="round")
    for dx in (-.5, .5):
        ax.plot(x + dx, 0, "o", color="k", ms=4)

def breaker(x):        # máy cắt: hộp có dấu X
    wire(x - 1.3, x - .4); wire(x + .4, x + 1.3)
    ax.add_patch(Rectangle((x - .4, -.4), .8, .8, fc="#eef4f5", ec=C2, lw=lw))
    ax.plot([x - .4, x + .4], [-.4, .4], color=C2, lw=1.5)
    ax.plot([x - .4, x + .4], [.4, -.4], color=C2, lw=1.5)

wire(-.1, .8)
ax.text(-.1, .35, "nguồn", fontsize=8, ha="left", color=C3)
wire(.8, 1.4)
knife(2.7)
breaker(5.4)
knife(8.1)
wire(9.4, 10.6)
ax.add_patch(Circle((10.9, 0), .5, fc="none", ec="k", lw=lw))
ax.add_patch(Circle((11.5, 0), .5, fc="none", ec="k", lw=lw))
wire(12.0, 12.6)
ax.annotate("", xy=(13.1, 0), xytext=(12.6, 0), arrowprops={"arrowstyle": "-|>", "color": "k", "lw": lw})
ax.text(12.9, .55, "tải", ha="center", fontsize=9)
ax.text(11.2, .85, "MBA", ha="center", fontsize=9)

# chống sét: nhánh rẽ xuống đất, có điện trở phi tuyến
xb = 9.9
ax.plot(xb, 0, "o", color="k", ms=5)
ax.plot([xb, xb], [0, -1.0], color="k", lw=lw)
ax.add_patch(Rectangle((xb - .3, -2.3), .6, 1.3, fc="#eef4f5", ec=C2, lw=lw))
ax.annotate("", xy=(xb, -2.0), xytext=(xb, -1.3), arrowprops={"arrowstyle": "-|>", "color": C2, "lw": 1.3})
ax.plot([xb, xb], [-2.3, -3.0], color="k", lw=lw)
for i, w in enumerate((.5, .32, .14)):
    ax.plot([xb - w, xb + w], [-3.0 - .2*i, -3.0 - .2*i], color="k", lw=lw)
ax.text(xb + .55, -1.65, "chống sét\n(giới hạn đỉnh áp xung)", fontsize=8, color=C2, va="center")

ax.text(2.7, 1.15, "Dao cách ly", ha="center", fontsize=9, color=C1, weight="bold")
ax.text(5.4, 1.15, "Máy cắt", ha="center", fontsize=9, color=C2, weight="bold")
ax.text(5.4, .72, "(cắt dòng sự cố)", ha="center", fontsize=7.5, color=C2)
ax.text(8.1, 1.15, "Dao cách ly", ha="center", fontsize=9, color=C1, weight="bold")

ax.text(0, -4.1, "Đóng điện:", fontsize=9, weight="bold", va="center")
ax.text(2.4, -4.1, "① đóng dao cách ly (chưa có dòng)  →  ② đóng máy cắt", fontsize=9, va="center")
ax.text(0, -4.85, "Cắt điện:", fontsize=9, weight="bold", va="center")
ax.text(2.4, -4.85, "① cắt máy cắt (dập hồ quang)  →  ② cắt dao cách ly (cô lập)", fontsize=9, va="center")
ax.text(0, -5.6, "Dao cách ly không cắt được dòng tải: chỉ thao tác dao khi máy cắt đang mở.", fontsize=8, color=C3, va="center")
save(fig, OUT)
