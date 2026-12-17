---
id: KIKAI-9-4
tieu_de: Đáp ứng và xét ổn định hệ điều khiển
ja: 自動制御系の応答と安定判別
sach: KIKAI_JP 365-370
can_truoc: KIKAI-9-2
goc:
muc: C
---

## 1. Ý chính

Đáp ứng là quá trình từ trạng thái cũ sang trạng thái xác lập mới. Hệ phản hồi ổn định khi tín hiệu đi một vòng không bị khuếch đại lên lại, tức độ lợi vòng hở dưới 0 dB ở tần số có pha $-180^\circ$.

Đáp ứng bậc thang: bậc 1 (đọc $K$ và $T$ từ đồ thị) và bậc 2 (ζ càng nhỏ càng vọt lố).

![Đáp ứng bậc thang khâu bậc 1 và bậc 2](hinh/kikai94_bacthang.svg)

## Tóm tắt để thi

- **Khâu $K/(1+sT)$ từ đáp ứng bậc thang (例題15):** $K$ là giá trị xác lập (定常値). $T$ là thời gian tiếp tuyến ban đầu cắt đường giá trị xác lập, đơn vị s. Với điện trở $R$ và tụ $C$: $T = RC$ (đáp án (1)).
- **Đặc tính quá độ (図9・32):** 立上り時間, 最大行き過ぎ量, 整定時間 (vào và giữ trong ±5 % của 目標値). Sai số xác lập là 定常偏差 (オフセット).
- **Nyquist (図9・33, 例題16):** cắt trục thực bên phải $(-1, j0)$ thì ổn định. Đường phức tạp: vẽ đường tròn tâm gốc qua $(-1, j0)$, giao góc phần tư thứ ba là ổn định, thứ hai là không (đáp án (5)).
- **Bode (図9・34):**
  - Dư độ lợi (ゲイン余裕) = $-g$ tại tần số pha $-180^\circ$ [dB].
  - Dư pha (位相余裕) = $180^\circ + \theta$ tại tần số có $g = 0$ dB.
  - Cả hai dương: ổn định. Bằng 0: giới hạn. Âm: không ổn định.
- **Số mũ đáp ứng (例題17):** $e^{-\alpha t}$ với $\alpha > 0$ tắt về 0 (ổn định); $e^{+\alpha t}$ tăng vô hạn (không ổn định) (đáp án (2)).
- **Dư độ lợi (例題18):** đọc $g$ tại pha $-180^\circ$, dư là $-g$ (đáp án (2)).

```calc
Ac = 0.25                 # |GH| tại tần số có pha -180 độ
gM = -20*log10(Ac)        #= 12.04
Kx = 1/Ac                 #= 4
theta2 = -150             # độ, pha tại tần số có |GH| = 1
pM = 180+theta2           #= 30
```

Dư độ lợi {{gM:.2f}} dB, tức có thể nhân độ lợi thêm {{Kx:.0f}} lần. Dư pha {{pM:.0f}}°, dương nên ổn định.

Sau khi đọc sách, tự làm 例題15–18 [[sach:KIKAI_JP:368]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** dư độ lợi là $-g$, không phải $g$. Ở 例題18 $g$ khoảng $-10$ dB nên dư là $+10$ dB.

> **Bẫy:** ổn định Nyquist xét so với $(-1, j0)$. Cắt trục thực bên trái điểm này là không ổn định (例題16).

> **Nhớ:** số mũ dương thì phân kỳ, số mũ âm thì về 0 (例題17).

> **Nhớ:** tăng độ lợi vòng thì nhanh hơn, sai số nhỏ hơn, nhưng hệ bậc 3 trở lên có thể mất ổn định.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| ステップ応答 | ステップおうとう | đáp ứng bậc thang |
| 過渡特性 | かとうとくせい | đặc tính quá độ |
| 行き過ぎ量 | いきすぎりょう | độ quá điều chỉnh |
| 定常偏差 | ていじょうへんさ | sai lệch xác lập |
| ゲイン余裕 | ゲインよゆう | dư độ lợi |
| 位相余裕 | いそうよゆう | dư pha |
