---
id: KIKAI-6-1
tieu_de: Cơ bản về chiếu sáng: quang thông, cường độ sáng, độ rọi, độ chói
ja: 照明の基礎事項
sach: KIKAI_JP 236-241
can_truoc: GOC-01
goc: GOC-01
muc: C
---

## 1. Ý chính

Ánh sáng là phần của sóng điện từ mà mắt cảm nhận được, khoảng 360–830 nm. Bốn đại lượng này đo lượng ánh sáng theo cảm nhận của mắt.

## Tóm tắt để thi

- **Dải nhìn thấy (例題1):** 360–830 nm. Mắt nhạy nhất ở 555 nm, với 683 lm/W.
- **Các đại lượng cơ bản:**

| Đại lượng | Ký hiệu, đơn vị | Định nghĩa | Công thức |
|---|---|---|---|
| Quang thông (光束) | $F$, lm | Công suất bức xạ mà mắt cảm nhận được | $F = \omega I$ (6・6) |
| Cường độ sáng (光度) | $I$, cd | Quang thông trên một đơn vị góc khối, theo một hướng | $I = F/\omega$ (6・5) |
| Độ rọi (照度) | $E$, lx | Quang thông rọi lên một đơn vị diện tích | $E = F/S$ (6・7) |
| Độ chói (輝度) | $L$, cd/m² | Cường độ sáng chia cho diện tích nhìn thấy | $L = I/S'$ (6・9) |
| Độ trưng (光束発散度) | $M$, lm/m² | Quang thông phát ra trên một đơn vị diện tích bề mặt | $M = F/S$ (6・10) |

Bốn đại lượng trên nhìn bằng hình như sau.
![Góc khối và cường độ sáng, độ rọi, độ chói](hinh/kikai61_quang.svg)

- **Bức xạ nhiệt (Stefan–Boltzmann):** $\Phi = \varepsilon\sigma S T^4$ (6・1). Công suất tỉ lệ với $T^4$. Nhiệt độ tăng 20 % thì công suất tăng $1.2^4 \approx 2.1$ lần (例題2).
- **Ra (演色性):** Ra = 100 là ánh sáng chuẩn. Ra chỉ đo độ trung thực của màu.

Ví dụ: nhiệt độ tuyệt đối tăng 50 % (số khác 例題2).

```calc
k5 = 1.5            # hệ số tăng nhiệt độ tuyệt đối
G5 = k5**4          #= 5.0625
```

Khi đó công suất bức xạ tăng gấp {{G5:.2f}} lần.

Sau khi đọc sách, tự làm 例題1–2 [[sach:KIKAI_JP:241]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** ngoài 360–830 nm, mắt không thấy, nên không gọi là ánh sáng (例題1).

> **Bẫy:** nhầm quang thông với cường độ sáng hay độ rọi. Quang thông là toàn bộ; cường độ sáng là theo một hướng; độ rọi là trên một đơn vị diện tích được chiếu.

> **Bẫy:** nhiệt độ tăng 20 % không làm công suất bức xạ tăng 20 %. Công suất tỉ lệ $T^4$ nên tăng khoảng 2.1 lần (例題2).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 視感度 | しかんど | độ nhạy của mắt (lm/W) |
| 光束 | こうそく | quang thông |
| 光度 | こうど | cường độ sáng |
| 照度 | しょうど | độ rọi |
| 輝度 | きど | độ chói |
| 演色性 | えんしょくせい | độ hoàn màu |
