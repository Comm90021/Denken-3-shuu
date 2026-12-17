---
id: KIKAI-8-5
tieu_de: Đặc điểm các loại tải và đặc tính động cơ cần có
ja: 各種負荷の特徴と電動機の所要特性
sach: KIKAI_JP 330-336
can_truoc: KIKAI-8-1
goc: GOC-09
muc: C
---

## 1. Ý chính

Mỗi loại tải có một quan hệ mômen–tốc độ riêng. Nếu mômen tỉ lệ với $N^k$ thì công suất tỉ lệ với $N^{k+1}$. Biết quan hệ này là đoán được công suất cần và chọn được đặc tính động cơ phù hợp.

## Tóm tắt để thi

- **Bốn loại tải** (図8・20):

| Loại tải | Mômen theo tốc độ | Công suất theo tốc độ | Ví dụ |
|---|---|---|---|
| 定トルク負荷 (mômen không đổi) | $T$ không đổi | $P \propto N$ | Tời, máy tiện, băng tải |
| 速度比例負荷 (tỉ lệ tốc độ) | $T \propto N$ | $P \propto N^2$ | Máy phát DC kích từ và điện trở tải không đổi |
| 低減トルク負荷 (mômen giảm) | $T \propto N^2$ | $P \propto N^3$ | Bơm nước, quạt gió |
| 定動力負荷 (công suất không đổi) | $T \propto 1/N$ | $P$ không đổi | Máy cuộn, máy cán |

Hình: đặc tính tải cắt đặc tính động cơ cho điểm làm việc, và công suất theo tốc độ.

![Đặc tính các loại tải, điểm làm việc và công suất theo tốc độ](hinh/kikai85_tai.svg)

- **Tải mômen không đổi** (表8・4): 巻上機・クレーン đổi chiều thường xuyên, dải tốc độ rộng; khi hạ tải (負性負荷) phải tránh để động cơ bị kéo tăng tốc. Thang máy: mômen khởi động lớn, dòng khởi động và quán tính nhỏ, ít dao động mômen (例題27). Thang cuốn: chạy đều, quán tính lớn, dùng động cơ cảm ứng vì động cơ đồng bộ không có mômen khởi động (例題28). Chống chạy ngược khi mất điện bằng bánh vít (ウォーム歯車) hoặc phanh cơ. 往復(動)圧縮機: mômen dao động, dùng 始動アンローダ để giảm mômen khởi động.
- **Bơm và quạt** (低減トルク, 表8・5): lưu lượng gần tỉ lệ tốc độ. $GD^2$ lớn, khởi động lâu, rôto nóng bằng động năng lúc khởi động (例題24). Máy nén turbo có $GD^2$ tương đối lớn do tăng tốc qua hộp số.
- **Điều tiết lưu lượng** (例題25): đặt damper để tăng trở kháng gió thì công suất giảm rất ít. Dùng biến tần giữ $V/f$ không đổi thì lưu lượng $\propto N$, công suất $\propto N^3$. Giảm lưu lượng còn 50 % thì công suất còn 12.5 %. Với damper, tốc độ giảm nhẹ vì trượt tăng (例題25).
- **Cán và cuộn** (定動力, 表8・6): tải va đập lặp lại, mômen đỉnh khoảng 300 % tùy công đoạn. Nếu quá tải thì dùng bánh đà (はずみ車, không phải 減速装置) (例題29). Có định tốc, tốc độ thay đổi và đảo chiều (dùng Leonard hoặc Ilgner, 例題29). Phải chống bụi và chịu nóng.
- **Điện áp thấp** (例題21, 22): mômen của động cơ cảm ứng $\propto V^2$. Điện áp giảm thì mômen giảm, trượt tăng, tốc độ đầy tải giảm, mômen cực đại giảm, dòng khởi động giảm, còn nhiệt đầy tải tăng vì trượt tăng (例題22).
- **Dòng tương đương** (例題20): tải chu kỳ, tính theo 2 乗平均 (8・33) như [[KIKAI-8-4]]. Đề cho sẵn bốn giai đoạn và hệ số bằng 1.

Ví dụ: quạt 22 kW ở tốc độ định mức. Giảm tốc còn 80 % thì công suất ước tính là bao nhiêu, theo đặc tính $T \propto N^2$?

```calc
P0 = 22
r = 0.8
P = P0*r**3   #= 11.26
```

Công suất ước tính {{P:.2f}} kW.

Sau khi đọc sách, tự làm 例題20–29 [[sach:KIKAI_JP:330]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** 例題26: tải trọng không đổi thì công suất tỉ lệ tốc độ, không phải không đổi. Chỉ tải định công suất (定動力負荷, 図8・20) mới có $P$ không đổi, và khi đó mômen tỉ lệ nghịch với tốc độ.

> **Bẫy:** 例題25: giảm lưu lượng bằng damper thì công suất gần như không giảm. Bằng biến tần, lưu lượng $\propto N$ nhưng công suất $\propto N^3$: 50 % lưu lượng ứng với 12.5 % công suất.

> **Bẫy:** 例題21, 22: điện áp giảm 10 % làm dòng động cơ bơm tăng, không giảm, vì công suất gần như không đổi. Mômen $\propto V^2$ nên trượt tăng, tốc độ đầy tải giảm, còn dòng khởi động và mômen cực đại cũng giảm. Trượt tăng nên tổn hao đồng rôto và nhiệt đầy tải tăng, không giảm.

> **Bẫy:** 例題24, 28, 29: $GD^2$ của máy nén pit-tông nhỏ, không lớn như bơm hoặc quạt (例題24). Thang cuốn dùng động cơ cảm ứng, không dùng đồng bộ (例題28). Tải va đập ở cán thì cần bánh đà (例題29).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 定トルク負荷 | ていトルクふか | tải mômen không đổi |
| 低減トルク負荷 | ていげんトルクふか | tải mômen giảm |
| 定動力負荷 | ていどうりょくふか | tải công suất không đổi |
| 往復(動)圧縮機 | おうふく(どう)あっしゅくき | máy nén pit-tông |
| ターボ型圧縮機 | ターボがたあっしゅくき | máy nén turbo |
| 圧延機 | あつえんき | máy cán |
| 巻取機 | まきとりき | máy cuộn |
| 始動アンローダ | しどうアンローダ | bộ giảm tải khi khởi động |
| はずみ車 | はずみぐるま | bánh đà |
| 負性負荷 | ふせいふか | tải âm (bị kéo ngược) |
