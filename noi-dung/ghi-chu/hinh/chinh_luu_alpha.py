# Hình cho KIKAI-5-2: dạng sóng điện áp ra của chỉnh lưu cầu một pha thyristor, E = 120 V (hiệu dụng).
# (a) tải trở, α = 45° (ví dụ trong bài): Ed = 0.9E(1+cosα)/2.  (b) tải cảm lớn, α = 30°: Ed = 0.9E cosα.
# (c) tải cảm lớn, α = 120° (nghịch lưu): Ed = 0.9E cosα < 0.
import numpy as np
import matplotlib.pyplot as plt
from hinh_lib import save

E = 120.0
Vm = np.sqrt(2)*E
th = np.linspace(0, 2*np.pi, 1200)
e = Vm*np.sin(th)

def wave_res(al):
    ud = np.zeros_like(th)
    on = ((th >= al) & (th <= np.pi)) | ((th >= np.pi + al) & (th <= 2*np.pi))
    ud[on] = np.abs(e[on]); return ud

def wave_ind(al):
    # dòng liên tục: van dẫn thay nhau mỗi nửa chu kỳ, ud = |e| trong [al, π+al] và -e... dùng e đổi dấu theo nửa chu kỳ
    ud = np.empty_like(th)
    for k, t in enumerate(th):
        x = (t - al) % (2*np.pi)
        ud[k] = Vm*np.sin(t) if x < np.pi else -Vm*np.sin(t)
    return ud

panels = [
    ("(a) Tải trở, $\\alpha$ = 45°", np.radians(45), wave_res, 0.9*E*(1 + np.cos(np.radians(45)))/2),
    ("(b) Tải cảm lớn, $\\alpha$ = 30°", np.radians(30), wave_ind, 0.9*E*np.cos(np.radians(30))),
    ("(c) Tải cảm lớn, $\\alpha$ = 120° (nghịch lưu)", np.radians(120), wave_ind, 0.9*E*np.cos(np.radians(120))),
]
fig, axs = plt.subplots(1, 3, figsize=(6.9, 2.7), sharey=True)
for ax, (title, al, f, Ed) in zip(axs, panels):
    ud = f(al)
    ax.plot(th, e, color="#9aa7ac", lw=.9, ls="--")
    ax.fill_between(th, 0, ud, where=ud >= 0, color="#235c72", alpha=.35, lw=0)
    ax.fill_between(th, 0, ud, where=ud < 0, color="#b5461e", alpha=.4, lw=0)
    ax.plot(th, ud, color="#235c72", lw=1.4)
    ax.axhline(Ed, color="#b5461e", lw=1.3)
    ax.axhline(0, color="#243c49", lw=.7)
    ax.text(np.pi if Ed > 0 else 2*np.pi*.99, Ed + (6 if Ed >= 0 else -6), "$E_d$ = %.1f V" % Ed, color="#b5461e", fontsize=8,
            ha="center" if Ed > 0 else "right", va="bottom" if Ed >= 0 else "top",
            bbox=dict(boxstyle="round,pad=0.1", fc="white", ec="none", alpha=.85))
    ax.annotate("", xy=(al, -22), xytext=(0, -22), arrowprops=dict(arrowstyle="<->", lw=.9, color="#243c49", shrinkA=0, shrinkB=0))
    ax.text(al/2, -28, r"$\alpha$", ha="center", va="top", fontsize=8.5)
    ax.set_title(title, fontsize=8)
    ax.set_xlim(0, 2*np.pi)
    ax.set_xticks([0, np.pi, 2*np.pi]); ax.set_xticklabels(["0", r"$\pi$", r"$2\pi$"])
    ax.set_xlabel(r"$\omega t$", fontsize=9)
    ax.spines[["top", "right"]].set_visible(False)
axs[0].set_ylabel(r"điện áp ra $u_d$ (V)")
axs[0].set_ylim(-190, 195)
fig.tight_layout()
save(fig, OUT)
