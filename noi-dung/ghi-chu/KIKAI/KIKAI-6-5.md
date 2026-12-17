---
id: KIKAI-6-5
tieu_de: Độ rọi từ nguồn thẳng; chiếu sáng trong nhà và đường phố
ja: 直線光源による照度計算と屋内照明・道路照明計算
sach: KIKAI_JP 265-270
can_truoc: KIKAI-6-4
goc: GOC-01
muc: C
---

## 1. Ý chính

Nguồn thẳng vô hạn cho độ rọi tỉ lệ với $1/h$. Số đèn trong nhà tính theo phương pháp quang thông (光束法).

## Tóm tắt để thi

- **Nguồn thẳng vô hạn, quang thông $F$ lm/m, đường kính $D$:** độ trưng $M = F/(\pi D)$ (6・23) (例題21a). Ngay dưới nguồn $E = F/(2\pi h)$ (6・20) (例題21b, 22a). Cách $x$ theo phương ngang: $E_h = Fh/(2\pi(h^2+x^2))$ (6・22).
- **Tỉ số độ rọi (例題22b):** $E_P/E_O = h^2/(h^2+x^2)$. Tỉ số bằng 1/2 khi $x = h$. Tính $E_O$ trước, rồi lấy 1/2 làm $E_P$ (22a).

![Nguồn sáng thẳng: độ rọi tại P theo khoảng cách ngang x](hinh/kikai65_nguonthang.svg)
- **Hệ số:** 照明率 $U$ = quang thông đến mặt / quang thông nguồn (6・24). 保守率 $M$ = độ rọi sau thời gian dùng / độ rọi mới (25 (5)).
- **Số đèn (光束法, 例題23, 24):** $N F U M = EA$, tức $N = EA/(FUM)$ (6・25, 6・26). Với bộ hai bóng, $F$ là tổng quang thông của bộ. Đường phố dùng $F = EA/(UM)$ cho một đèn (6・27, 6・28).
- **Tiết kiệm điện (例題24):** hiệu số bộ đèn trước và sau khi giảm độ rọi, nhân công suất một bộ (24a). Điều hòa tiết kiệm $1/\mathrm{COP}$ lần (24b).
- **Ý khác của 例題25:** lm/W là quang thông chia công suất. Ra là chỉ số 演色性. Tuổi thọ là thời gian ngắn hơn giữa lúc hỏng và lúc quang thông xuống dưới mức chuẩn.

Ví dụ: phòng 8 m × 10 m, 500 lx, mỗi bộ 2 bóng 3 300 lm, $U = 0.6$, $M = 0.75$.

```calc
N5 = 500*(8*10)/((2*3300)*0.6*0.75)   #= 13.47   # 500 lx, phòng 8x10 m, bộ 2 bóng 3300 lm, U=0.6, M=0.75
R5 = round(N5+0.5)                    #= 14
```

Cần {{N5:.2f}} bộ, làm tròn lên thành {{R5:.0f}} bộ.

![Phương pháp quang thông: N F U M = E A với số của ví dụ](hinh/kikai65_quangthong.svg)

Sau khi đọc sách, tự làm 例題21–25 [[sach:KIKAI_JP:268]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** dưới nguồn thẳng, $E = F/(2\pi h)$, không có $h^2$ (例題21b).

> **Bẫy:** 例題22b: tỉ số là $h^2/(h^2+x^2)$, không phải $h/\sqrt{h^2+x^2}$.

> **Bẫy:** 例題25 (4): nhiệt độ màu càng cao thì ánh sáng càng xanh trắng và lạnh, không phải đỏ và ấm.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 照明率 | しょうめいりつ | hệ số chiếu sáng |
| 保守率 | ほしゅりつ | hệ số bảo trì |
| 光束法 | こうそくほう | phương pháp quang thông |
| 被照面 | ひしょうめん | mặt được chiếu sáng |
| 直線光源 | ちょくせんこうげん | nguồn sáng thẳng |
| 無限長 | むげんちょう | vô hạn (chiều dài) |
