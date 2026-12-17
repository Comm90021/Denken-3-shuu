---
id: KIKAI-11-1
tieu_de: Mạch điều khiển trình tự (シーケンス)
ja: シーケンス制御回路
sach: KIKAI_JP 406-409
can_truoc:
goc:
muc: C
---

## 1. Ý chính

Điều khiển trình tự (シーケンス制御) đi qua các bước theo thứ tự và điều kiện định sẵn. Mạch rơle làm việc đó bằng tiếp điểm: tiếp điểm a giữ rơle có điện (tự giữ), tiếp điểm b chặn hai rơle chạy cùng lúc (khóa liên động).

## Tóm tắt để thi

- **Tiếp điểm rơle** (表11・2):

| Loại | Nguyên lý | Đặc điểm đề hay hỏi |
|---|---|---|
| a (メーク接点, thường mở, NO) | bình thường hở; cấp điện cuộn dây thì đóng | dùng làm tiếp điểm tự giữ |
| b (ブレーク接点, thường đóng, NC) | bình thường kín; cấp điện cuộn dây thì mở | dùng làm tiếp điểm chặn (khóa liên động, nút dừng) |
| c (切換接点, chuyển đổi) | bình thường C-NC kín, C-NO hở; cấp điện thì ngược lại | có chân chung C |

- **Nút nhấn** (押しボタンスイッチ): đóng hoặc mở khi đang nhấn, buông ra thì trở về.
- **Bộ định thời** (タイマ) (図11・1, 11・2, tr.408):

| Loại | Nguyên lý | Đặc điểm đề hay hỏi |
|---|---|---|
| 限時動作瞬時復帰形 | cấp điện: đóng sau thời gian đặt; cắt điện: mở ngay | tác động trễ khi đóng |
| 瞬時動作限時復帰形 | cấp điện: đóng ngay; cắt điện: mở sau thời gian đặt | tác động trễ khi mở |

- **Mạch tự giữ** (自己保持回路) (図11・3, [[sach:KIKAI_JP:408]]): nút BS1 mắc song song với tiếp điểm a của rơle R. Bấm BS1, R có điện và tự đóng tiếp điểm a; buông BS1, R vẫn có điện.
- **Khóa liên động** (インタロック回路) (図11・4, [[sach:KIKAI_JP:409]]): tiếp điểm b của rơle B nối tiếp vào cuộn rơle A, và ngược lại. Khi B đang chạy thì A không chạy được.
![Sơ đồ bậc thang mạch tự giữ, biểu đồ thời gian và mạch khóa liên động](hinh/kikai111_tugiu.svg)

- **PLC** (Programmable Logic Controller): mạch rơle vẽ thành sơ đồ bậc thang (ladder), rồi đổi thành mã lệnh (ví dụ LD). Đổi trình tự chỉ cần đổi chương trình, không đổi dây.
- **Điều khiển tự động** chia thành trình tự và phản hồi (フィードバック). Biểu đồ thời gian (タイムチャート): trục ngang là thời gian, trục dọc là trạng thái cuộn dây, tiếp điểm (例題1).

Sau khi đọc sách, tự làm 例題1 [[sach:KIKAI_JP:409]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** tự giữ dùng tiếp điểm a song song với nút nhấn. Dùng tiếp điểm b thì không giữ được.

> **Bẫy:** khóa liên động dùng tiếp điểm b của rơle kia, nối tiếp vào cuộn dây. Không dùng tiếp điểm a.

> **Nhớ:** tác động trễ (限時) và tác động tức thời (瞬時) là hai chiều ngược nhau trên ký hiệu bộ định thời: đọc đúng chiều phải và chiều trái (図11・1, 11・2).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| シーケンス制御 | シーケンスせいぎょ | điều khiển trình tự |
| リレーシーケンス | リレーシーケンス | điều khiển trình tự bằng rơle |
| 自己保持回路 | じこほじかいろ | mạch tự giữ |
| インタロック回路 | インタロックかいろ | mạch khóa liên động |
| 有接点 | ゆうせってん | có tiếp điểm (rơle, công tắc cơ học) |
| 限時動作 | げんじどうさ | tác động trễ (có thời gian đặt) |
