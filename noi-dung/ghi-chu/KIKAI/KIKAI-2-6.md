---
id: KIKAI-2-6
tieu_de: Những điều chung về máy điện quay (định mức, làm mát)
ja: 回転機の一般事項
sach: KIKAI_JP 116-118
can_truoc: GOC-09
goc: GOC-09
muc: C
---

## 1. Ý chính

Định mức là công suất máy được thiết kế cung cấp trong điều kiện đã quy định, thỏa giới hạn tăng nhiệt ([[GOC-09]]).

## Tóm tắt để thi

- **Định mức:** 連続定格 là chạy liên tục trong giới hạn nhiệt. 短時間定格 là máy bắt đầu ở trạng thái nguội và chạy trong thời gian ghi trên nhãn, chẳng hạn 10, 30, 60 hoặc 90 phút.
- **Đặc tính:** có 9 loại, ví dụ 定電圧機, 定電流機, 定速度電動機.
- **Làm mát** (冷却方式): 空冷形, 水素冷却形, 水冷形, 油冷形.
- **Quá dòng:** trừ loại đặc biệt, máy phát chịu được về cơ khí 1.5 lần dòng định mức trong 15 giây khi điện áp đầu cực gần định mức ([[sach:KIKAI_JP:117]]).
- **Tổn hao:**
  - 固定損 (tức 無負荷損): tổn hao sắt và cơ, coi là cố định khi tốc độ và từ thông gần như không đổi. Phép đo đầu vào lúc không tải còn chứa tổn hao đồng của dòng không tải.
  - Có tải: 銅損 và 漂遊負荷損 (tổn hao phụ, chỉ có khi mang tải).
- **Hiệu suất quy ước (規約効率):** với cả động cơ và máy phát, $\eta = P_{ra}/P_{vào}$. Theo tổn hao: động cơ $\eta = \dfrac{P_{vào} - P_{tổn\,hao}}{P_{vào}} \times 100\ \%$ (2・34); máy phát $\eta = \dfrac{P_{ra}}{P_{ra} + P_{tổn\,hao}} \times 100\ \%$ (2・33). Hai cách viết vì đại lượng dễ đo là đầu vào ở động cơ, đầu ra ở máy phát.

Đường tăng nhiệt cho thấy vì sao định mức ngắn hạn cho phép tải nặng hơn định mức liên tục.

![Đường tăng nhiệt từ trạng thái nguội: định mức liên tục và định mức ngắn hạn 30, 60, 90 phút](hinh/kikai26_nhiet.svg)

Ví dụ: đầu vào 12 kW; tổn hao cố định 0.36 kW, tổn hao đồng 0.54 kW, tổn hao phụ 0.06 kW.

```calc
Pin = 12
Pfix = 0.36
Pcu = 0.54
Pstr = 0.06
Ploss = Pfix + Pcu + Pstr   #= 0.96
eta = (Pin - Ploss)/Pin     #= 0.92
```

Hiệu suất quy ước của động cơ là {{eta*100:.1f}} %.

## 5. Chỗ hay sai

> **Bẫy:** coi tổn hao phụ là tổn hao cố định. Tổn hao phụ 漂遊負荷損 chỉ có khi mang tải.

> **Bẫy:** nghĩ hiệu suất phụ thuộc loại máy. Luôn là $\eta = P_{ra}/P_{vào}$.

> **Bẫy:** nhầm 連続定格 với 短時間定格. Chạy liên tục khác với chạy ngắn hạn 10–90 phút sau khi nguội.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 連続定格 | れんぞくていかく | định mức liên tục |
| 短時間定格 | たんじかんていかく | định mức ngắn hạn |
| 固定損 | こていそん | tổn hao cố định |
| 漂遊負荷損 | ひょうゆうふかそん | tổn hao phụ khi có tải |
| 規約効率 | きやくこうりつ | hiệu suất quy ước |
