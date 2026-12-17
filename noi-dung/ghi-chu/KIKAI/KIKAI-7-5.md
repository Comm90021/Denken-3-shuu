---
id: KIKAI-7-5
tieu_de: Hàn điện và các thiết bị nhiệt điện khác (bơm nhiệt…)
ja: 電気溶接とその他の電熱応用装置
sach: KIKAI_JP 298-307
can_truoc: KIKAI-7-1
goc:
muc: C
---

## 1. Ý chính

Hàn điện dùng nhiệt Joule ở chỗ tiếp xúc (hàn điện trở) hoặc nhiệt của hồ quang (hàn hồ quang). Các thiết bị khác dùng tổn hao điện môi, bơm nhiệt, bức xạ, chùm điện tử hay laser. Hai ý hay ra đề: nguồn hàn hồ quang phải có đặc tính rủ, và hệ số hiệu suất (COP) của bơm nhiệt.

## Tóm tắt để thi

| Loại | Nguyên lý | Đặc điểm đề hay hỏi |
|---|---|---|
| Hàn điện trở (抵抗溶接) | Nhiệt Joule ở chỗ tiếp xúc, kết hợp ép. Chồng: hàn điểm, hàn gờ, hàn đường. Đối đầu: hàn giáp mép, hàn tia lửa, hàn đinh tán | Dòng hàn lớn, vùng ảnh hưởng nhiệt nhỏ, ít biến dạng, năng suất cao, thiết bị đắt |
| Hàn hồ quang (アーク溶接) | Hồ quang giữa điện cực và vật hàn | Nhiệt độ mối hàn cao hơn hàn điện trở. Nguồn có đặc tính rủ (垂下特性) |
| Hàn MIG/CO₂ và TIG | Khí bảo vệ. MIG và CO₂ dùng dây điện cực tan. TIG dùng điện cực vonfram không tan | Khí bảo vệ là argon, helium (khí trơ) hoặc CO₂. 例題25 coi câu "不活性ガスアーク溶接 dùng CO₂, argon" là đúng: đừng chọn nó làm câu sai |
| Điện môi (誘電加熱) | Tổn hao điện môi trong vật cách điện, tần số 1–100 MHz | Công suất $P_d = 2\pi f C V^2\tan\delta$ (7・30). Tỉ lệ với $f$, $E^2$, $\tan\delta$ |
| Vi sóng (マイクロ波加熱) | Magnetron tạo sóng; điện trường xoay chiều làm phân tử có cực dao động | Tần số 300 MHz–300 GHz, lò vi sóng dùng 2450 MHz. Vật có $\tan\delta$ nhỏ khó nóng (例題26) |
| Hồng ngoại (赤外加熱) | Bóng hồng ngoại 1–4 μm; hồng ngoại xa 6–14 μm, nguồn 500–1200 °C | Nhanh, hiệu suất cao, dễ điều khiển |
| Điện tử, laser | Chùm điện tử trong chân không, hoặc chùm laser CO₂, YAG, bán dẫn | Chùm điện tử: vị trí rất nhỏ, nung chảy được vật chịu nhiệt cao. Laser: gần như mọi vật liệu |

- **Đặc tính nguồn hàn (図7・22):** hồ quang có đặc tính âm (負特性), nên nguồn phải có đặc tính rủ (垂下特性) để hồ quang ổn định khi chiều dài hồ quang đổi (例題25).
- **Tổn hao điện môi (7・30, 7・31):** $P_d = 2\pi f C V^2\tan\delta$ [W]. Mật độ công suất $P'_d = 2\pi f\varepsilon_0\varepsilon_r E^2\tan\delta$ [W/m³], với $\varepsilon_0 = 1/(4\pi\cdot 9\cdot 10^9)$ F/m. Thay $\varepsilon_0$ vào: $P'_d = \tfrac{5}{9}\times 10^{-10}\, f\,\varepsilon_r E^2\tan\delta$ [W/m³].
- **Lò vi sóng (例題27):** dùng sóng vài GHz, nhiệt sinh từ tổn hao điện môi của phân tử có cực (như nước). Tổn hao tỉ lệ với tần số, còn độ sâu thấm nhỏ khi tần số cao. Đáp án (2).
- **Đun nước bằng bình điện (例題30a):** thời gian $t = cm\Delta t/(3600P\eta)$ với $m$ = 0.37 m³ nước = 370 kg (dùng $\rho$ = 1000 kg/m³). Đáp án (3).
- **Bơm nhiệt (図7・26):** chu trình Carnot ngược (逆カルノーサイクル): máy nén, bình ngưng (thả nhiệt), van tiết lưu, bình bay hơi (hút nhiệt). Van bốn chiều đổi chiều nóng và lạnh.
- **COP (7・32, 7・33):** $\text{COP} = Q_{\text{nhiệt có ích}}/W_{\text{điện}}$, cùng đơn vị. Thường từ 3 đến 7. Chênh nhiệt độ càng nhỏ thì COP càng lớn. Đáp án 例題29 là (1): (ア) 低温, (イ) 高温, (ウ) $Q_2 = Q_1 + W$, (エ) $Q_2/W$, (オ) 成績係数.
- **Hiệu ứng Peltier (ペルチェ効果) (図7・28):** tiếp xúc bán dẫn p–n với kim loại. Một mối nóng lên, mối kia lạnh đi, dùng cho làm lạnh điện tử (電子冷凍).

Ví dụ: bơm nhiệt sưởi công suất nhiệt 7.0 kW, COP 3.5, chạy 6 giờ.

```calc
Qh = 7.0             # kW, công suất nhiệt sưởi
Cop = 3.5            # hệ số hiệu suất COP
Pe = Qh/Cop          #= 2.0
T = 6                # h
W = Pe*T             #= 12.0
Qmj = Qh*T*3.6       #= 151.2
```

Điện tiêu thụ là {{Pe:.1f}} kW, điện năng {{W:.1f}} kW·h, nhiệt cung cấp {{Qmj:.1f}} MJ.

![Bơm nhiệt theo ví dụ của bài và đặc tính rủ của nguồn hàn hồ quang](hinh/kikai75_bom_nhiet_han.svg)

Sau khi đọc sách, tự làm 例題25–31 [[sach:KIKAI_JP:305]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** nguồn hàn hồ quang phải có đặc tính rủ (垂下特性), không phải đặc tính phẳng (例題25).

> **Bẫy:** gia nhiệt điện môi và vi sóng là tổn hao điện môi, không phải hiệu ứng Joule. Vật có $\tan\delta$ nhỏ (thủy tinh, polyetylen) khó nóng (例題26, 例題31).

> **Bẫy:** bơm nhiệt chạy theo chu trình Carnot ngược, COP khi sưởi lớn hơn 1 (例題28, 例題29).

> **Nhớ:** COP = nhiệt có ích / điện tiêu thụ. Khi đun nước bằng bơm nhiệt, COP = $cm\Delta t/(3600PT)$ với nhiệt có ích là $cm\Delta t$ (例題30b, đáp án (4)).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 抵抗溶接 | ていこうようせつ | hàn điện trở |
| アーク溶接 | アークようせつ | hàn hồ quang |
| 垂下特性 | すいかとくせい | đặc tính rủ (của nguồn hàn) |
| 誘電加熱 | ゆうでんかねつ | gia nhiệt điện môi |
| マイクロ波加熱 | マイクロはかねつ | gia nhiệt vi sóng |
| ヒートポンプ | ヒートポンプ | bơm nhiệt |
| 成績係数 | せいせきけいすう | hệ số hiệu suất (COP) |
| 逆カルノーサイクル | ぎゃくカルノーサイクル | chu trình Carnot ngược |
| ペルチェ効果 | ペルチェこうか | hiệu ứng Peltier |
| 電子冷凍 | でんしれいとう | làm lạnh điện tử |
