---
id: KIKAI-5-1
tieu_de: Linh kiện bán dẫn công suất
ja: 電力用変換素子
sach: KIKAI_JP 199-204
can_truoc: GOC-10
goc: GOC-10
muc: C
---

## 1. Ý chính

Linh kiện bán dẫn công suất là van đóng cắt dòng lớn. Phân biệt chúng bằng tín hiệu điều khiển (dòng hay áp) và khả năng **tự tắt** (自己消弧). Thyristor chỉ bật được bằng cổng. Transistor, GTO, MOSFET và IGBT tự tắt được.

Ký hiệu các linh kiện (A: anode, K: cathode, G: cổng, D: drain, S: source, C: collector, E: emitter):

![Ký hiệu diode, thyristor, GTO, MOSFET, IGBT](hinh/kikai51_ky_hieu.svg)

## Tóm tắt để thi

- **Chọn theo dung lượng, tần số** (図5・8): GTO dung lượng lớn nhất; MOSFET trên 10 kHz nhưng dung lượng nhỏ; transistor và IGBT vài kHz, dưới vài trăm kV·A.
- **Thyristor:** xung cổng làm giảm ブレークオーバ電圧, linh kiện bật (ターンオン). Bỏ xung vẫn dẫn. Muốn tắt phải đặt điện áp ngược; dòng dưới 保持電流 thì ngừng dẫn.
- **Ví dụ (例題1):** thyristor bật khi anode dương so với cathode (ア = 正). Npn bật khi collector dương so với emitter (イ = 正). Linh kiện tắt được bằng cổng là npn transistor (ウ), không phải thyristor.

| Linh kiện | Tín hiệu điều khiển | Tự tắt (自己消弧) | Đặc điểm đề hay hỏi |
|---|---|---|---|
| Diode | Không có cổng | Không | Chỉ cho dòng một chiều (順方向) |
| Thyristor ba cực chặn ngược | Xung dòng vào cổng để bật | Không, tắt bằng điện áp ngược | Chỉ điều khiển được lúc bật |
| Triac (トライアック) | Một cổng, dẫn hai chiều | Không | Điều khiển pha xoay chiều |
| Thyristor kích sáng (光トリガサイリスタ) | Ánh sáng qua sợi quang | Không | Cách điện tốt; HVDC, SVC |
| GTO | Xung dương bật, xung âm (khoảng 20 % dòng chính) tắt | Có | Cổng gần cathode; dung lượng lớn nhất |
| Transistor lưỡng cực | Dòng gốc (ベース電流) | Có | Công tắc: vùng ngắt và vùng bão hòa |
| MOSFET công suất | Điện áp cổng | Có | Nhanh nhất; có diode nội cho dòng ngược |
| IGBT | Điện áp cổng | Có | Cổng MOS + transistor; không cho dòng ngược |

Đặc tính V–I: thyristor chỉ chuyển sang dẫn khi có xung cổng (hoặc vượt breakover), MOSFET và IGBT điều khiển bằng áp cổng.

![Đặc tính V–I của diode, thyristor, MOSFET, IGBT](hinh/kikai51_dac_tinh.svg)

Sau khi đọc sách, tự làm 例題1 [[sach:KIKAI_JP:204]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** thyristor đã bật thì không tắt bằng xung cổng. Đề 例題1 hỏi linh kiện tắt được bằng cổng: đó là npn transistor, không phải thyristor.

> **Bẫy:** GTO tắt được bằng xung cổng âm nhờ cổng đặt gần cathode. Thyristor thường thì không.

> **Bẫy:** IGBT không cho dòng đi ngược. MOSFET thì có diode nội nên cho dòng ngược.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 逆阻止三端子サイリスタ | ぎゃくそしさんたんしさいりすた | thyristor ba cực chặn ngược |
| トライアック | トライアック | triac (thyristor hai chiều) |
| 自己消弧形素子 | じこしょうこけいそし | linh kiện tự tắt |
| 保持電流 | ほじでんりゅう | dòng duy trì |
| ターンオフ | ターンオフ | tắt |
| 絶縁ゲートバイポーラトランジスタ | ぜつえんゲートバイポーラトランジスタ | IGBT |
