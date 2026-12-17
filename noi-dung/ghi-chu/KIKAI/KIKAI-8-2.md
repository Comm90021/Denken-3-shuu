---
id: KIKAI-8-2
tieu_de: Công suất động cơ cho bơm nước và quạt gió
ja: 揚水ポンプ・送風機用電動機の所要出力
sach: KIKAI_JP 317-320
can_truoc: KIKAI-8-1
goc: GOC-09
muc: C
---

## 1. Ý chính

Bơm và quạt tốn công suất bằng lưu lượng nhân áp lực (cột áp hoặc áp suất), chia cho hiệu suất. Hệ số 9.8 là gia tốc trọng trường nhân khối lượng riêng nước (1000 kg/m³), đổi ra kW. Còn lại là đổi đơn vị và cộng các cột áp.

Hình dưới cho thấy công suất đi qua từng tầng và mỗi tầng hao bao nhiêu.

![Bơm nâng nước: cột áp H0, lưu lượng q và chuỗi công suất từ nước tới điện vào động cơ](hinh/kikai82_bom.svg)

## Tóm tắt để thi

- **Bơm, công suất lý thuyết:** $q$ (m³/s), $H_0$ (m, cột áp toàn phần): $P_0 = 9.8\,qH_0$ kW (8・18).
- **Bơm, công suất trục động cơ:** $P = 9.8\,k\,qH_0/\eta_p$ kW, với $k$ là hệ số dư (thường 1.1–1.2), $\eta_p$ hiệu suất bơm (8・19).
  - Nếu lưu lượng $Q$ tính bằng m³/min: $P = 9.8\,kQH_0/(60\,\eta_p)$ kW (8・20).
- **Điện vào động cơ:** $P_m = P/\eta_m = 9.8\,kqH_0/(\eta_m\eta_p)$ kW (8・21).
- **Cột áp toàn phần** $H_0$ = cột áp thực + cột áp tổn thất + cột áp đổi từ áp suất bình. $1\ \text{kPa} = 0.102$ mH₂O (8・22, 8・23).
- **Quạt, áp suất $h$ tính bằng Pa:** $P = k\,q\,h/(1000\,\eta)$ kW (8・25), với $q$ (m³/s). Nếu $h'$ tính bằng mmH₂O thì $h = 9.8\,h'$ Pa (8・24). Lưu lượng Q m³/min thì $q = Q/60$.
- **Bánh đà và khởi động** (例題6): động năng $E = GD^2N^2/730$ kJ (8・10), công suất trung bình $GD^2(N_1^2-N_2^2)/(730\,t)$ (W, với $t$ tính bằng giây) (8・15). Xem [[KIKAI-8-1]].
- **Ổn định** (例題7): ở trạng thái xác lập $T_m = T_l$. Trong đề, tốc độ cho bằng $n$ (s⁻¹), cần nhân 60 để đổi sang $N$ (min⁻¹).

Ví dụ: bơm $Q = 4$ m³/min, $H_0 = 25$ m, $\eta_p = 0.78$, $k = 1.15$, $\eta_m = 0.93$.

```calc
Q = 4
H0 = 25
etap = 0.78
etam = 0.93
k = 1.15
P = 9.8*k*Q*H0/(60*etap)   #= 24.08
Pm = P/etam                #= 25.89
```

Công suất trục {{P:.2f}} kW, điện vào động cơ {{Pm:.2f}} kW.

Sau khi đọc sách, tự làm 例題6–12 [[sach:KIKAI_JP:317]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** đề cho lưu lượng theo phút, giờ hoặc km² × mm mưa, trong khi công thức cần m³/s. Đổi trước: m³/min chia 60 (例題8), m³/h chia 3600 (例題9), 1 km² mưa 60 mm/h là $10^6 \times 0.06$ m³ trong một giờ, chia đều cho số bơm (例題11).

> **Bẫy:** cột áp $H_0$ phải cộng cả cột áp tổn thất (例題9) và cột áp đổi từ áp suất bình (例題10). Áp suất kPa không cộng thẳng vào mét: nhân 0.102 trước (100 kPa ≈ 10.2 m).

> **Bẫy:** quạt đo áp suất bằng Pa thì không nhân 9.8 (例題12). Nếu áp suất ghi bằng mmH₂O thì phải nhân 9.8 để đổi sang Pa.

> **Bẫy:** trạng thái xác lập có $T_m = T_l$ với tốc độ đo bằng s⁻¹ (例題7). Nhân 60 để ra min⁻¹. Bánh đà thì dùng $GD^2N^2/730$ ra kJ, và chia công suất cho giây (例題6).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 揚水ポンプ | ようすいポンプ | bơm nước |
| 送風機 | そうふうき | quạt gió |
| 全揚程 | ぜんようてい | cột áp toàn phần $H_0$ |
| 実揚程 | じつようてい | cột áp thực |
| 損失水頭 | そんしつすいとう | cột áp tổn thất |
| 余裕係数 | よゆうけいすう | hệ số dư $k$ |
| 効率 | こうりつ | hiệu suất ($\eta_p$, $\eta_m$) |
| 風圧 | ふうあつ | áp suất gió $h$ |
| 風量 | ふうりょう | lưu lượng gió $q$ |
| 圧力タンク | あつりょくタンク | bình áp suất |
