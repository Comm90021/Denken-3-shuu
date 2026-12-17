---
id: KIKAI-7-1
tieu_de: Cơ bản về gia nhiệt bằng điện: nhiệt lượng, truyền nhiệt
ja: 電気加熱の基礎事項
sach: KIKAI_JP 274-280
can_truoc: GOC-01, GOC-02
goc: GOC-01, GOC-02
muc: C
---

## 1. Ý chính

Gia nhiệt bằng điện cho nhiệt độ cao, nung từ bên trong và dễ điều khiển. Mọi bài tính nhiệt là hai việc: tính nhiệt lượng để tăng nhiệt độ hoặc nóng chảy, và tính dòng nhiệt qua vật bằng định luật Ohm của mạch nhiệt.

## Tóm tắt để thi

- **Đổi đơn vị:** $1\ \text{kW·h} = 3600\ \text{kJ}$ (7・14). Công suất $P$ [kW] chạy $T$ [h] cho $Q = 3600PT$ [kJ] (7・15).
- **Nhiệt tăng nhiệt độ (顕熱):** $Q_1 = cm(t_2-t_1) = C(t_2-t_1)$ [kJ] (7・1). **Nóng chảy, hóa hơi (潜熱):** $Q_2 = \beta m$ [kJ] (7・2).
- **Dẫn nhiệt:** $I = \lambda S\theta/l$ [W] (7・4), $\theta = t_2 - t_1$ [K]. Định luật Ohm mạch nhiệt: $\theta = IR$ (7・5), với $R = l/(\lambda S)$ [K/W].
- **Đối lưu:** $I_c = hS\theta = \theta/R_s$ (7・6), với $R_s = 1/(hS)$ là nhiệt trở bề mặt.
- **Đơn vị (例題1):** 熱抵抗 K/W; 熱容量 J/K; 熱流密度 W/m²; 熱伝導率 W/(m·K); 熱伝達係数 W/(m²·K).
- **Dẫn nhiệt (例題2, 3):** khoảng cách hai điểm đo là 0.2 m (30 cm trừ 10 cm). Đổi kJ/h sang W bằng cách chia 3.6, rồi tính $\lambda = Il/(S\theta)$ với $S = \pi r^2$. Đáp án 例題2 là (4), 例題3 là (3).
- **Đối lưu (例題4):** (ア) 放射, (イ) 熱伝達係数, (ウ) 表面熱抵抗. Đáp án (1).

- **Đo nhiệt độ (mục 5–6 của sách):** nhiệt kế điện trở đo bằng cầu (ブリッジ); cặp nhiệt điện dựa trên ゼーベック効果, cần mối nối lạnh; nhiệt kế bức xạ dựa trên luỹ thừa 4 của nhiệt độ, phải hiệu chỉnh hệ số phát xạ.

Ví dụ: vách lò có nhiệt trở $R = 0.12$ K/W, chênh nhiệt độ hai mặt $\theta = 180$ K.

```calc
theta = 180          # K, chênh nhiệt độ hai mặt vách
R = 0.12             # K/W, nhiệt trở vách
I = theta/R          #= 1500
Q = 3600*(I/1000)*2  #= 10800
```

Dòng nhiệt qua vách là {{I:.0f}} W. Trong 2 giờ, nhiệt lượng qua vách là {{Q:.0f}} kJ.

![Mạch nhiệt của vách lò đặt cạnh mạch điện tương ứng](hinh/kikai71_nhiet_mach.svg)

Sau khi đọc sách, tự làm 例題1–4 [[sach:KIKAI_JP:279]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** đổi kJ/h sang W phải chia 3.6, không nhân (例題3).

> **Bẫy:** đơn vị hệ số dẫn nhiệt là W/(m·K), không phải W/(m³·K). Đáp án (4) của 例題1 là sai đơn vị.

> **Nhớ:** nhiệt trở bề mặt $1/(hS)$ nối tiếp với nhiệt trở của vật (例題4).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 顕熱 | けんねつ | nhiệt hiện (làm tăng nhiệt độ) |
| 潜熱 | せんねつ | ẩn nhiệt (nóng chảy, hóa hơi) |
| 熱抵抗 | ねつていこう | nhiệt trở |
| 熱伝導率 | ねつでんどうりつ | hệ số dẫn nhiệt |
| 熱伝達係数 | ねつでんたつけいすう | hệ số truyền nhiệt |
| 表面熱抵抗 | ひょうめんねつていこう | nhiệt trở bề mặt |
