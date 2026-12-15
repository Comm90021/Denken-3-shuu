# Hình cho GOC-06: phasor mạch RL nối tiếp (R = 6 Ω, XL = 8 Ω, V = 100 V).
# Bộ dựng chạy file này bằng runpy và truyền biến OUT (đường dẫn SVG đích).
import matplotlib.pyplot as plt
from hinh_lib import phasor, save

fig, ax = plt.subplots(figsize=(4.2, 3.4))
# V_R và V_L nối đuôi nhau: cộng vectơ
phasor(ax, [(60, 0, "$V_R$ = 60 V (cùng pha với $I$)", "tab:blue"),
            (80, 90, "$V_L$ = 80 V", "tab:red")], chain=True)
# V tổng (dòng I cùng pha với V_R nên không vẽ riêng)
phasor(ax, [(100, 53.13, "$V$ = 100 V", "black")])
save(fig, OUT)
