---
id: KIKAI-11-3
tieu_de: Lưu đồ và chương trình máy tính
ja: 流れ図とコンピュータのプログラム
sach: KIKAI_JP 439-446
can_truoc:
goc:
muc: C
---

## 1. Ý chính

Lưu đồ (流れ図) vẽ thuật toán bằng ký hiệu chuẩn; chương trình BASIC hay C là lưu đồ viết thành câu lệnh. Đề hỏi điều kiện hoặc phép gán nào điền vào chỗ trống: lần theo từng bước và xem giá trị biến đổi thế nào.

## Tóm tắt để thi

- **Ký hiệu lưu đồ** (図11・40): đầu và cuối (端子), chuẩn bị, nhập và xuất, xử lý (phép tính, gán), phán đoán (điều kiện rẽ nhánh), vòng lặp (ループ).
- **Gán** (代入): `I = I + 2` nghĩa là lấy giá trị cũ của I cộng 2 rồi gán lại. Đây không phải đẳng thức toán học (図11・41).
- **Ngôn ngữ** (図11・42):

| Loại | Cách dịch | Đặc điểm đề hay hỏi |
|---|---|---|
| 機械語 | nhị phân, máy đọc trực tiếp | ngôn ngữ mức thấp |
| コンパイラ | dịch cả chương trình một lần | không hợp chạy hội thoại |
| インタプリタ | dịch rồi chạy từng câu lệnh | hợp chạy hội thoại; BASIC trên máy tính cá nhân |

- **Lệnh BASIC** (表11・11): `READ`, `PRINT`; `DIM C(10)` tạo 11 phần tử C(0) đến C(10); `FOR I=1 TO 5 STEP 2 … NEXT`; `IF điều kiện THEN n`; `GOTO n`. Trong câu gán `A=B+C-D` dấu `=` là gán; trong `IF` dấu `=` là so sánh.
- **Lệnh C** (表11・12): `for(i=0;i<=10;i++)` lặp từ 0 đến 10; `a++` tăng 1; `a==1` là so sánh.
- **Đổi chỗ hai giá trị** (図11・45, 例題16): cần một biến tạm w. Thứ tự: w ← d(i); d(i) ← d(j); d(j) ← w.
- **Tìm lớn nhất, nhỏ nhất, tổng** (例題15, 例題17): gán giá trị ban đầu (max = d(1), tổng = d(1)), vòng lặp từ 2 đến N, so sánh rồi cập nhật. Trung bình = tổng / số dữ liệu.

Hình: các ký hiệu lưu đồ và một lưu đồ ví dụ có rẽ nhánh và vòng lặp.

![Ký hiệu lưu đồ và lưu đồ tìm lớn nhất, nhỏ nhất, tổng](hinh/kikai113_luu_do.svg)

- **Ví dụ 15 (例題15, đáp án 4):** (ア) d(1)→t; (イ) i chạy từ 2 đến 30; (ウ) so d(i) với s; (エ) nếu d(i) > s thì d(i)→s.
- **Ví dụ 16 (例題16, đáp án 2):** sắp xếp giảm dần. (ア) d(i) < d(j); (イ) d(j)→d(i); (ウ) w→d(j), với w được lưu từ d(i) trước đó.
- **Ví dụ 17 (例題17, đáp án 1):** tìm MAX và MIN, tính tổng. (ア) MAX<K; (イ) MAX=K; (ウ) MIN>K; (エ) MIN=K; (オ) KEI=KEI+K.

Sau khi đọc sách, tự làm 例題15–17 [[sach:KIKAI_JP:444]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** `I = I + 2` là gán: vế phải lấy giá trị cũ của I. Đọc thành phương trình là sai (図11・41).

> **Bẫy:** đổi chỗ hai biến mà không có biến tạm w thì mất một giá trị (例題16).

> **Bẫy:** điều kiện "K lớn hơn MAX" viết là MAX < K; điều kiện "K nhỏ hơn MIN" viết là MIN > K (例題17).

> **Nhớ:** `DIM C(10)` trong BASIC có 11 phần tử, C(0) đến C(10). `int d[5]` trong C có 5 phần tử, d(0) đến d(4).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 流れ図 | ながれず | lưu đồ |
| 機械語 | きかいご | ngôn ngữ máy |
| コンパイラ | コンパイラ | trình biên dịch |
| インタプリタ | インタプリタ | trình thông dịch |
| 配列 | はいれつ | mảng |
| 昇順 | しょうじゅん | thứ tự tăng dần |
