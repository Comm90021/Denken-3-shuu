---
id: KIKAI-9-1
tieu_de: Cơ bản về điều khiển tự động
ja: 自動制御の基礎事項
sach: KIKAI_JP 338-346
can_truoc:
goc:
muc: C
---

## 1. Ý chính

Điều khiển phản hồi đo đại lượng điều khiển (制御量), so với giá trị mục tiêu (目標値) rồi tự sửa phần lệch, nên chống được nhiễu từ bên ngoài. Điều khiển trình tự làm từng bước theo thứ tự định trước, không đo kết quả nên không tự sửa sai.

## Tóm tắt để thi

- **Hai loại:**
  - Điều khiển phản hồi (フィードバック制御): vòng kín. Đo 制御量, so với 目標値, lấy hiệu (偏差) để sửa.
  - Điều khiển trình tự (シーケンス制御): vòng hở (開ループ). Làm theo thứ tự định trước, dùng khi ít nhiễu.
- **Các khâu của hệ phản hồi (図9・1):** 設定部 (đặt 目標値), 検出部 (đo 制御量), 比較部 (trừ tín hiệu phản hồi khỏi 基準入力 ra 偏差), 調節部 (bộ điều khiển), 操作部 (ra 操作量), 制御対象.
![Sơ đồ khối điều khiển phản hồi và điều khiển trình tự](hinh/kikai91_khoi.svg)

- **Phân loại theo 目標値 (表9・1):**
  - 定値制御: 目標値 không đổi. Điều khiển quá trình (プロセス制御) thường là loại này.
  - 追値制御: 目標値 đổi theo thời gian: 追従制御 (đổi tùy ý, như サーボ機構), 比率制御, プログラム制御.
- **Bù trước (例題1):** フィードフォワード制御 đo 外乱 trước khi nó làm lệch 制御量 rồi bù ngay. Thường đi kèm phản hồi (図9・6). Đáp án 例題1 là (3).
- **Servo và プロセス (例題2):** サーボ機構 là 追従制御, cần 過渡特性 tốt. プロセス制御 thường là 定値制御, cần triệt 外乱 mạnh (đáp án (4)).
- **PID (図9・5):**
  - P: tăng 比例感度 thì nhanh hơn nhưng 安定度 giảm, offset còn.
  - I: đưa offset về 0 nhưng chậm; mạnh quá thì 安定度 giảm.
  - D: cải thiện 過渡特性; mạnh quá thì 安定度 giảm.

Sau khi đọc sách, tự làm 例題1–2 [[sach:KIKAI_JP:345]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** 制御量 là đầu ra được đo, 操作量 là đại lượng hệ tác động vào 制御対象. Hai cái khác nhau (例題1).

> **Bẫy:** フィードバック chỉ sửa sau khi đã có sai lệch. Bù trước cho nhiễu là フィードフォワード (例題1).

> **Bẫy:** プログラム制御 là 追値制御 (目標値 đổi theo thời gian), không phải 定値制御 (例題2).

> **Nhớ:** I khử offset, D cải thiện quá độ, P cải thiện cả hai nhưng vẫn còn offset.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| フィードバック制御 | フィードバックせいぎょ | điều khiển phản hồi |
| シーケンス制御 | シーケンスせいぎょ | điều khiển trình tự |
| 制御量 | せいぎょりょう | đại lượng điều khiển |
| 目標値 | もくひょうち | giá trị mục tiêu |
| 操作量 | そうさりょう | đại lượng thao tác |
| 外乱 | がいらん | nhiễu ngoài |
| 偏差 | へんさ | sai lệch |
| 追従制御 | ついじゅうせいぎょ | điều khiển bám theo |
| プロセス制御 | プロセスせいぎょ | điều khiển quá trình |
