---
id: KIKAI-8-4
tieu_de: Điều tốc và hãm động cơ cho các loại tải
ja: 各種負荷用電動機の速度制御・制動法などと適用例
sach: KIKAI_JP 325-329
can_truoc: KIKAI-8-1, KIKAI-2-4, KIKAI-3-5
goc: GOC-09
muc: C
---

## 1. Ý chính

Điều tốc hiện nay chủ yếu là biến tần GTO, IGBT, MOSFET ([[KIKAI-2-4]], [[KIKAI-3-5]]). Hãm điện tiêu hao điện năng hoặc trả về lưới, nhưng không giữ được lực ở tốc độ thấp, nên luôn có hãm cơ đi kèm.

## Tóm tắt để thi

- **Các cách hãm** (表8・1):

| Cách hãm | Nguyên lý | Ứng dụng |
|---|---|---|
| 発電ブレーキ | Động cơ thành máy phát, tiêu hao trên điện trở ngoài | Tời, máy cán, xe điện |
| 回生ブレーキ | Trả điện về lưới (DC: tăng kích từ; AC: qua nghịch lưu) | Tời hạ, thang máy, xe điện |
| 逆転ブレーキ (逆相制動) | Đảo nối nguồn, sinh mômen ngược (プラッギング) | Máy cán |
| 機械式ブレーキ | Má phanh ép vào bánh phanh, sinh nhiệt, mòn | Đi kèm hãm điện |

Hình: mômen theo độ trượt (hãm tái sinh ứng với trượt âm, hãm ngược với trượt lớn hơn 1) và tần số biến tần lúc tăng tốc, hãm.

![Mômen theo độ trượt: vùng động cơ, hãm tái sinh, hãm ngược; tần số biến tần](hinh/kikai84_ham.svg)

- **Xe điện một chiều** (表8・2): đổi điện áp (抵抗制御, 直並列制御, チョッパ制御) hoặc từ thông (界磁タップ制御, 界磁分流制御).
- **Xe điện xoay chiều** (表8・3): chỉnh lưu (タップ制御, 位相制御, 弱め界磁) hoặc biến tần (滑り周波数制御, ベクトル制御).
- **Định mức** (図8・17): 連続, 短時間 (xe điện 60 phút), 反復, 等価定格.
- **Xe điện** (例題17): $P = Fv/(N\eta)\times10^{-3}$ kW (8・32), $F$ là lực kéo; đổi km/h sang m/s ([[KIKAI-8-3]]).
- **Lồng sóc, biến tần** (例題18): cấp cho động cơ tần số sơ cấp (一次周波数) = tần số quay đo được + tần số trượt. Trượt dương là động cơ, trượt âm là máy phát. Tăng tốc dùng trượt dương, hãm tái sinh dùng trượt âm. Điều khiển mômen trực tiếp là ベクトル制御.
- **Hãm biến tần** (例題19): tải quán tính lớn làm điện áp một chiều tăng. Điện trở song song tụ là 発電制動; trả về lưới là 回生制動.
- **Dòng tương đương** (8・33): $I_a = \sqrt{(I_1^2t_1 + I_2^2t_2 + I_3^2t_3)/(\alpha t_1 + t_2 + \beta t_3 + \gamma t_4)}$.

Ví dụ (他力通風, hệ số bằng 1): tăng tốc 5 s ở 200 A, chạy đều 15 s ở 150 A, giảm tốc 5 s ở 80 A, dừng 5 s.

```calc
Ia = sqrt((200**2*5 + 150**2*15 + 80**2*5)/(5 + 15 + 5 + 5))   #= 137.78
```

Dòng tương đương {{Ia:.1f}} A.

Sau khi đọc sách, tự làm 例題17–19 [[sach:KIKAI_JP:325]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** 例題19: đốt trên điện trở là 発電, trả về nguồn là 回生.

> **Bẫy:** 例題18: hãm tái sinh ứng với trượt âm, không phải dương.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 発電ブレーキ | はつでんブレーキ | hãm phát điện |
| 回生ブレーキ | かいせいブレーキ | hãm tái sinh |
| 逆相制動 | ぎゃくそうせいどう | hãm ngược pha |
| 滑り周波数制御 | すべりしゅうはすうせいぎょ | điều khiển tần số trượt |
| ベクトル制御 | ベクトルせいぎょ | điều khiển vectơ |
