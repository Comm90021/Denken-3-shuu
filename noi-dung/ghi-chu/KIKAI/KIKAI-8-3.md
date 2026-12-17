---
id: KIKAI-8-3
tieu_de: Công suất động cơ cho tời nâng và xe điện
ja: 巻上機や電気車用電動機の所要出力
sach: KIKAI_JP 321-324
can_truoc: KIKAI-8-1
goc: GOC-09
muc: C
---

## 1. Ý chính

Tời, cầu trục, thang máy và xe điện đều là bài toán lực nhân vận tốc, rồi chia hiệu suất: $P = Fv/\eta$. Chúng khác nhau ở chỗ lực $F$ đến từ đâu: trọng lượng tải, đối trọng, hay lực cản của đoàn tàu.

Hình dưới so tời nâng thẳng (kéo hết trọng lượng tải) với thang máy có đối trọng (chỉ kéo phần chênh lệch).

![Tời nâng và thang máy có đối trọng: lực và khối lượng thực M0](hinh/kikai83_toi.svg)

## Tóm tắt để thi

- **Tời nâng** (巻上, 8・26): $M_1$ (t), $v_1$ (m/s): $P = 9.8\,M_1v_1/\eta_1$ kW. Vì $9.8\,M_1$ ra kN, nên tấn nhân m/s chia hiệu suất ra kW luôn.
- **Xe con ngang** (横行, 8・27): $P = \mu_2(M_1+M_2)v_2/\eta_2 \times 10^{-3}$ kW, với $\mu_2$ là lực cản đơn vị (N/t). Không có $M_3$.
- **Cầu chạy dọc** (走行, 8・28): $P = \mu_3(M_1+M_2+M_3)v_3/\eta_3 \times 10^{-3}$ kW. Tính cả khối lượng cầu $M_3$ (ガータ).
- **Thang máy** (8・29–8・31): khối lượng nâng thực $M_0 = M_n + M_c - M_b$ (cabin cộng tải định mức, trừ đối trọng), $F_0 = 9.8M_0$ N, $P = kF_0v/\eta$ W, $k$ là hệ số cho phần gia tốc. Sách đặt $M_0 = \alpha M_n$ (α là 釣合い荷重率, khoảng 0.5) nên viết $P = 9.8k\alpha M_n v/\eta\times10^{-3}$ kW. Đề thi lại hay cho đối trọng $M_b = M_c + \alpha M_n$ (例題16, α khoảng 1/3–1/2), khi đó $M_0 = (1-\alpha)M_n$. Chở không thì $M_0 < 0$, máy chạy 回生 (例題16). Đề cho $v$ m/min, $\eta$ theo %: $P = 9.8M_0(v/60)(100/\eta)\times10^{-3}$ kW, $M_0$ tính bằng kg. Đối trọng được chọn để mômen trung bình nhỏ.
- **Xe điện** (8・32): lực kéo $F$ bằng tổng lực cản đoàn tàu (走行抵抗, 曲線抵抗, こう配抵抗, 出発抵抗 khi xuất phát) và lực gia tốc. Công suất mỗi động cơ: $P = Fv/(N\eta)\times 10^{-3}$ kW, $v$ m/s.

Ví dụ: tời nâng $M_1 = 2.5$ t, $v_1 = 0.4$ m/s, hiệu suất $\eta_1 = 0.85$.

```calc
M1 = 2.5
v1 = 0.4
eta1 = 0.85
P1 = 9.8*M1*v1/eta1   #= 11.53
```

Công suất động cơ tời là {{P1:.2f}} kW.

Sau khi đọc sách, tự làm 例題13–16 [[sach:KIKAI_JP:323]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** 例題13: khối lượng ghi bằng kg thì đổi ra tấn trước khi dùng $9.8\,M_1$.

> **Bẫy:** 例題14: tốc độ m/min phải chia 60. Xe con ngang không tính $M_3$, cầu chạy thì có.

> **Bẫy:** chữ α có hai nghĩa. Công thức (8・31) của sách dùng $M_0=\alpha M_n$, còn 例題15–16 cho $M_b=M_c+\alpha M_n$ nên $M_0=(1-\alpha)M_n$. Luôn tự tính $M_0=M_n+M_c-M_b$ từ số đề cho: 例題15 (đối trọng là cabin cộng 40 % tải) ra $M_0=0.6M_n$.

> **Bẫy:** 例題16: η ghi theo %, dùng hệ số $100/\eta$, không dùng $\eta/100$.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 巻上機 | まきあげき | tời nâng |
| 天井クレーン | てんじょうクレーン | cầu trục treo trần |
| 横行 | おうこう | di chuyển ngang (xe con) |
| 走行 | そうこう | chạy dọc (cầu) |
| 釣合いおもり | つりあいおもり | đối trọng |
| 定格積載質量 | ていかくせきさいしつりょう | khối lượng tải định mức $M_n$ |
| 列車抵抗 | れっしゃていこう | lực cản đoàn tàu |
| けん引力 | けんいんりょく | lực kéo |
