# Hình cho GOC-08: ba điện áp pha lệch 120° và điện áp dây V_ab = E_a - E_b.
# Bộ dựng chạy file này bằng runpy và truyền biến OUT (đường dẫn SVG đích).
import matplotlib.pyplot as plt
from hinh_lib import phasor, save

fig, ax = plt.subplots(figsize=(4.2, 4.2))
phasor(ax, [(1, 0, "$E_a$", "tab:red"),
            (1, -120, "$E_b$", "tab:green"),
            (1, 120, "$E_c$", "tab:blue"),
            (3 ** 0.5, 30, r"$V_{ab}=\sqrt{3}E$, sớm 30°", "black")])
save(fig, OUT)
