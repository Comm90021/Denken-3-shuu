---
id: KIKAI-6-2
tieu_de: Đèn huỳnh quang, đèn LED, đèn sợi đốt
ja: 蛍光灯,LEDランプ,白熱電球
sach: KIKAI_JP 242-249
can_truoc: KIKAI-6-1
goc:
muc: C
---

## 1. Ý chính

Đèn sợi đốt phát sáng nhờ bức xạ nhiệt, đèn huỳnh quang nhờ phóng điện trong thủy ngân làm sáng lớp huỳnh quang, còn LED nhờ tái hợp điện tử và lỗ trống ở mối nối pn. Nguyên lý quyết định hiệu suất và tuổi thọ.

## Tóm tắt để thi

- **Nguyên lý phát quang (例題3):**

| Nguồn sáng | Nguyên lý | Ghi chú đề hay hỏi |
|---|---|---|
| Đèn sợi đốt, halogen | 熱放射 | phổ liên tục |
| Đèn huỳnh quang | フォトルミネセンス | tia tử ngoại kích thích lớp huỳnh quang |
| Đèn neon, đèn natri | 電気ルミネセンス | neon không phải カソードルミネセンス |
| EL | 電界ルミネセンス | vật rắn phát sáng trong điện trường |

- **Huỳnh quang:**
  - Mồi bằng スタータ式 (点灯管, khí argon, mồi bằng グロー放電): khi ngắt thì スパイク電圧 của chấn lưu làm đèn sáng (例題5 (1), 例題6 đáp án (5)).
  - ラピッドスタート式: không cần 点灯管, sáng trong khoảng 1 giây, mồi được ở điện áp thấp (nói ngược lại là sai, 例題5 (2)). インバータ式 không nhấp nháy, 50/60 Hz dùng chung, điều chỉnh độ sáng được (例題5 (3), (4), (5)).
  - Hiệu suất ランプ約40–90 lm/W, tuổi thọ 5 000–15 000 giờ. Bật tắt nhiều làm ngắn tuổi thọ điện cực.

![Cấu tạo, mạch mồi tắcte và nguyên lý phát sáng của đèn huỳnh quang](hinh/kikai62_huynhquang.svg)
- **Phân bố sáng (例題4):** tấm phẳng khuếch tán có $I_\theta = I_{90}\sin\theta$ (表6・1). Đèn tấm đặt nằm ngang là đáp án (4).
- **Sợi đốt và halogen:** sợi đốt 10–20 lm/W, tuổi thọ 1 000 giờ. Halogen: bóng thạch anh, ハロゲンサイクル chống đen bóng, màng hồng ngoại làm tăng hiệu suất (例題7, đáp án (3)). Điện áp cao hơn 10 % thì tuổi thọ chỉ còn khoảng 30 %.
- **LED:** hiệu suất tổng 1–2 lần đèn huỳnh quang, tuổi thọ khoảng 40 000 giờ. LED trắng là LED xanh cộng lớp huỳnh quang vàng.

![LED: mối nối pn phân cực thuận, điện tử và lỗ trống tái hợp phát photon](hinh/kikai62_led.svg)

Sau khi đọc sách, tự làm 例題3–7 [[sach:KIKAI_JP:242]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** ラピッドスタート式 mồi ở điện áp thấp hơn スタータ式. Nói "điện áp thấp thì khó mồi" là sai (例題5 (2)).

> **Bẫy:** đèn neon phát sáng do phóng điện (電気ルミネセンス), không phải カソードルミネセンス. Kiểu カソード là của CRT (例題3).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 蛍光灯 | けいこうとう | đèn huỳnh quang |
| 点灯管 | てんとうかん | bộ mồi (点灯管) |
| 安定器 | あんていき | chấn lưu |
| スパイク電圧 | スパイクでんあつ | điện áp xung khi ngắt mạch chấn lưu |
| 発光ダイオード | はっこうダイオード | điốt phát quang (LED) |
| ハロゲンサイクル | ハロゲンサイクル | chu trình halogen |
