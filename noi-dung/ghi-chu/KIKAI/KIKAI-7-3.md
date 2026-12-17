---
id: KIKAI-7-3
tieu_de: Tính nhiệt: làm nóng, làm nóng chảy vật
ja: 物体の加熱昇温・融解などの電熱計算
sach: KIKAI_JP 286-290
can_truoc: KIKAI-7-1
goc: GOC-01, GOC-09
muc: C
---

## 1. Ý chính

Điện năng đưa vào bằng nhiệt hữu ích chia cho hiệu suất: $3600PT\eta$ phải bằng tổng nhiệt cần để tăng nhiệt độ, nóng chảy, hóa hơi. Mọi bài trong mục này là cùng một cân bằng năng lượng, chỉ khác ở số hạng nào có mặt ([[KIKAI-7-1]], [[GOC-09]]).

## Tóm tắt để thi

- **Cân bằng năng lượng (7・18):** $3600\,PT\eta = cm(t_2 - t_1) + \beta m$ [kJ]. $P$ [kW], $T$ [h], $\eta$ là hiệu suất (phần thập phân), $c$ [kJ/(kg·K)], $\beta$ [kJ/kg], $m$ [kg].
- **Công suất và điện năng (7・19, 7・20):** $P = \dfrac{cm(t_2-t_1)+\beta m}{3600T\eta}$ [kW]; $W = PT$ [kW·h].
- **Nung nóng chảy (例題12, 13):** $t_1$ là nhiệt độ ban đầu, $t_2$ là điểm nóng chảy (融点). Đổi 1 t = 1000 kg. Đáp án 例題12 là (4), 例題13 là (a) (4) và (b) (3).
- **Quạt thông gió (例題10, 11):** $V = w/[cm(t_2-t_1)]$ [m³/s] (7・17), $w$ là nhiệt cần thải [kJ/s]. Ví dụ 例題10: 3×10³ kJ/min, đổi sang kJ/s rồi chia cho $cm\Delta t$, kết quả m³/min; đáp án (3). Ví dụ 例題11: máy biến áp 三相 500 kV·A và 単相 50 kV·A, hiệu suất 98 %, hệ số công suất 100 % nên kV·A = kW. Từ $\eta = P/(P+w)$ suy ra $w = P(1-\eta)/\eta$, rồi thay vào (7・17). Đáp án (5).
- **Đun nước (7・21 đến 7・23):** bỏ số hạng $\beta m$. Nước có $c = 4.186$ kJ/(kg·K); 1 L = 1 kg. $P = \dfrac{4.186\,m(t_2-t_1)}{3600T\eta}$ (7・22), $T = \dfrac{4.186\,m(t_2-t_1)}{3600P\eta}$ (7・23). Đáp án 例題14 là (3). Sau khi có $P$, tính điện trở của dây đốt bằng $R = V^2/P$ với $V$ = 200 V.
- **Nước bay hơi, sấy (7・24 đến 7・26):** ba phần cộng lại: nước nóng lên $c_1m_1(t_2-t_1)$, bay hơi $\beta m_2$ (với $\beta$ = 2260 kJ/kg ở 1 atm, $t_2$ = 100 °C), vật khô nóng lên $c_3m_3(t_2-t_1)$. Đáp án 例題15 là (3); 例題16 là (a) (5) và (b) (2).
- **Làm lạnh và đông đặc (7・27):** $Q = [c_1(t_1 - 0) + \beta + c_2(0 - t_2)]m$ [kJ]. Ở đây $c_2$ là nhiệt dung riêng của nước đá, $\beta$ là ẩn nhiệt đông đặc. Phần lý thuyết ghi 333.6 kJ/kg; đề thi thường làm tròn thành 334 kJ/kg.
- **Tốc độ tăng nhiệt ban đầu (7・28):** tự suy từ (7・21) với $T = t/60$: $\theta/t = 60P\eta/(cm)$ [K/min].
- **Độ rọi bức xạ (例題17):** $P\cdot$(hiệu suất bức xạ) chia cho diện tích $l\times l$ của mỗi đèn. Đề cho $E$ = 4 kW/m², tức 4000 W/m². Đáp án (2).

Ví dụ: đun 200 kg nước từ 15 °C lên 75 °C trong 3 h, hiệu suất 85 %.

```calc
c = 4.186            # kJ/(kg·K), nhiệt dung riêng nước
m = 200              # kg
t1 = 15              # °C
t2 = 75              # °C
T = 3                # h
eta = 0.85           # hiệu suất
Q = c*m*(t2-t1)      #= 50232
P = Q/(3600*T*eta)   #= 5.472
```

Nhiệt cần là {{Q:.0f}} kJ, công suất điện cần là {{P:.2f}} kW.

![Nhiệt độ theo thời gian khi đun nước (ví dụ) và các đoạn ngang ẩn nhiệt khi nóng chảy, hóa hơi](hinh/kikai73_dun_nong.svg)

Sau khi đọc sách, tự làm 例題10–17 [[sach:KIKAI_JP:286]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** đổi đơn vị thời gian. Thời gian 20 phút phải đổi ra giờ (1/3 h) trước khi thay vào công thức có $T$ [h] (例題12).

> **Bẫy:** khi vật đã đạt điểm sôi hoặc điểm nóng chảy thì phải cộng số hạng ẩn nhiệt $\beta m$. Chỉ tính $cm\Delta t$ là thiếu (例題13, 例題15).

> **Bẫy:** sấy thì chỉ tính lượng nước bay hơi là $70 - 5 = 65$ kg, không tính cả 70 kg. Vật khô (30 kg) vẫn phải tính nhiệt riêng (例題16).

> **Nhớ:** độ rọi bức xạ là công suất trên 1 m², tính bằng W/m² hoặc kW/m². Đổi đơn vị trước khi chia (例題17).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 融解 | ゆうかい | nóng chảy |
| 融点 | ゆうてん | nhiệt độ nóng chảy |
| 融解潜熱 | ゆうかいせんねつ | ẩn nhiệt nóng chảy |
| 蒸発潜熱 | じょうはつせんねつ | ẩn nhiệt hóa hơi |
| 凝固潜熱 | ぎょうこせんねつ | ẩn nhiệt đông đặc |
| 比熱 | ひねつ | nhiệt dung riêng |
| 沸点 | ふってん | điểm sôi |
| 効率 | こうりつ | hiệu suất |
| 乾燥 | かんそう | sấy khô |
| 放射照度 | ほうしゃしょうど | cường độ bức xạ trên 1 m² |
