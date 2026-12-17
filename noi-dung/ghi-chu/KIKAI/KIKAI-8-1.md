---
id: KIKAI-8-1
tieu_de: Cơ bản về vận hành động cơ: mômen quán tính, đặc tính tải
ja: 電動機運転の基礎事項
sach: KIKAI_JP 310-316
can_truoc: GOC-09
goc: GOC-05, GOC-09
muc: C
---

## 1. Ý chính

Động cơ chỉ chạy được khi mômen của nó lớn hơn mômen tải, và tốc độ ổn định nằm ở chỗ hai mômen bằng nhau. Công suất vẫn là $P = T\omega$ ([[GOC-09]]).

## Tóm tắt để thi

- **Đơn vị:** $\omega = 2\pi N/60$ (rad/s, $N$ tính bằng min⁻¹). Lực trên đai hoặc tang: $F = P/v$, với $v = \omega R$ và $R = D/2$ (例題1).
- **Qua bộ giảm tốc** (tỉ số $\alpha$, hiệu suất $\eta$): $n_m = \alpha n$, $P_m = P/\eta$, $T = \alpha\eta\,T_m$ (例題2). Tải nhân $\eta$, động cơ chia $\eta$.
- **Mômen quán tính:** $J = GR^2 = GD^2/4$ (kg·m²). $GD^2$ là hiệu ứng bánh đà (はずみ車効果).
  - Quy tải về trục động cơ: $J_0 = J_m + J_L/\alpha^2$ (例題3).
  - Vật nâng tịnh tiến khối lượng $W$ (kg) qua tang bán kính $r$: $J = J_d + Wr^2$ (例題4).
- **Năng lượng bánh đà:** $E = GD^2N^2/730$ (J, $N$ min⁻¹). Khi tốc độ giảm từ $N_1$ xuống $N_2$: $E_1 - E_2 = GD^2(N_1^2 - N_2^2)/730$ (J). Công suất trung bình $= \Delta E/t$ (例題5).
- **Điều kiện chạy:** lúc khởi động cần $T_m > T_l$. Tốc độ cân bằng $N_0$ là giao điểm $T_m = T_l$. Trên $N_0$ thì $T_m < T_l$ (giảm tốc). Dưới $N_0$ thì $T_m > T_l$ (tăng tốc) (8・16, 8・17).

  ![Mômen động cơ cảm ứng và ba loại mômen tải, giao điểm là tốc độ cân bằng](hinh/tai_va_dong_co.svg)

Ví dụ: bánh đà $GD^2 = 40$ kg·m², giảm từ 1500 xuống 1200 min⁻¹ trong 5 s.

```calc
E = 40*(1500**2 - 1200**2)/730/1000   #= 44.38
P = E/5                                #= 8.88
```

Năng lượng giải phóng {{E:.2f}} kJ, công suất trung bình {{P:.2f}} kW.

Sau khi đọc sách, tự làm 例題1–5 [[sach:KIKAI_JP:314]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** 例題1 cho đường kính, công thức cần bán kính. Lực tổng chia cho số dây đai.

> **Bẫy:** 例題2 có chiều ngược: qua bộ giảm tốc, mômen tải bằng mômen động cơ nhân $\alpha\eta$. Nhân η, đừng chia.

> **Bẫy:** 例題3, 例題5: quy đổi quán tính chia $\alpha^2$, không chia α. $GD^2 = 4J$. Công thức 730 dùng min⁻¹.

> **Bẫy:** 例題4: vật nâng cũng có quán tính, bằng $Wr^2$ quy về trục tang, không chỉ tính quán tính của tang.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 慣性モーメント | かんせいモーメント | mômen quán tính $J$ |
| はずみ車効果 | はずみしゃこうか | hiệu ứng bánh đà $GD^2$ |
| 減速比 | げんそくひ | tỉ số giảm tốc $\alpha$ |
| 効率 | こうりつ | hiệu suất $\eta$ |
| 平衡運転速度 | へいこううんてんそくど | tốc độ cân bằng $N_0$ |
| 予張力 | よちょうりょく | lực căng trước của đai |
