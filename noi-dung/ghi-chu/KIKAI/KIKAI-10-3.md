---
id: KIKAI-10-3
tieu_de: Pin thứ cấp (ắc quy)
ja: 二次電池
sach: KIKAI_JP 386-394
can_truoc: KIKAI-10-1
goc:
muc: C
---

## 1. Ý chính

Pin thứ cấp (二次電池) nạp lại được vì phản ứng hóa học của nó đảo ngược được: sạc là điện phân ngược chiều với phóng. Vì vậy điện áp, hiệu suất, tự phóng điện và cách sạc đều do phản ứng đó quyết định.

## Tóm tắt để thi

- **Pin thứ cấp** (二次電池), còn gọi là **ắc quy** (蓄電池): sạc (充電) để nạp điện năng, phóng (放電) khi dùng. Các loại chính (表10・2):

| Loại | Cực dương | Cực âm | Chất điện ly | Điện áp danh định | Dùng ở đâu |
|---|---|---|---|---|---|
| Chì (鉛蓄電池) | PbO₂ | Pb | H₂SO₄ | 2.0 V | ô tô, nguồn điện dự phòng (無停電電源装置) |
| Ni-Cd (ニッケルカドミウム) | NiOOH | Cd | KOH | 1.2 V | dụng cụ điện, đồ chơi |
| Ni-MH (ニッケル・水素) | NiOOH | hợp kim hấp thụ H (MH) | KOH | 1.2 V | pin sạc kiểu khô, thiết bị AV, xe hybrid |
| Li-ion (リチウムイオン) | LiCoO₂ | C | hữu cơ | 3.6 V | thiết bị di động, xe hybrid |

- **Pin chì** (鉛蓄電池): điện áp danh định 2 V mỗi ngăn, giảm dần khi phóng (例題13 (2) đúng).
  - Phóng: $\mathrm{Pb + PbO_2 + 2H_2SO_4 \rightarrow 2PbSO_4 + 2H_2O}$.
  - Sạc (chiều ngược lại, theo 例題11): cực dương bị oxy hóa (PbSO₄ → PbO₂, nhả electron); cực âm bị khử (PbSO₄ → Pb). Khi phóng thì ngược lại: cực dương khử, cực âm oxy hóa.

Hình so sánh phản ứng ở hai bản cực và chiều electron khi phóng và khi sạc.

![Ắc quy chì: phản ứng hai cực và chiều electron khi phóng và khi sạc](hinh/kikai103_ac_quy_chi.svg)

  - Khi sạc xong, cực dương màu nâu đen, cực âm màu xám trắng (例題12 (4) đúng).
  - Điện áp khi sạc tăng chậm, rồi tăng nhanh ở cuối; nước bị điện phân, H₂ và O₂ thoát ra nhiều. Điện áp không dừng ở 2.4 V (例題12 (2) sai, (3) đúng).
  - Tỉ trọng dịch: 1.20–1.30 khi sạc xong; khi phóng thì **giảm**, vì H₂SO₄ bị dùng và sinh nước (例題13 (3) sai).
  - Nhiệt độ thấp thì lấy được ít điện; nhiệt độ cao thì điện áp, lượng điện và tự phóng điện đều tăng (例題13 (4) đúng).
  - Mất dịch thì châm nước cất đến mức quy định (例題13 (5) đúng).
  - Đặc tính phóng: $I^n T$ = hằng số, với $n > 1$ (例題12 (5) đúng).
  - **Sulfat hóa** (サルフェーション): để cạn hoặc phóng quá mức, PbSO₄ trắng bám trên bản cực, không sạc lại được.
- **Pin Ni-MH:** phóng $\mathrm{MH + NiOOH \rightarrow M + Ni(OH)_2}$, trong đó MH là hợp kim hấp thụ hydro. Hydro thoát ra khi phóng: 0.15 g H cho 4.0 A·h (例題14).
  - Cực dương NiOOH, cực âm hợp kim hấp thụ hydro, chất điện ly KOH, điện áp 1.2 V (例題15).
  - So với Ni-Cd: hình dạng và điện áp giống nhau; Ni-MH có **mật độ năng lượng thể tích** lớn hơn và không dùng cadmium (例題15, đáp án có ý 体積エネルギー密度).
  - Chịu tải nặng tốt, số chu kỳ nạp xả dài; dung lượng gấp 2–2.5 lần Ni-Cd. Điện trở trong cao hơn chì nên điện áp dao động lớn, hiệu suất Ah và Wh thấp. Không có sulfat hóa.
  - Có hiệu ứng nhớ (メモリ効果): sạc thêm khi chưa hết điện thì chỉ dùng được phần vừa sạc thêm. Khắc phục bằng phóng hết rồi sạc lại nhiều lần (リフレッシュ).
- **Pin Li-ion:** điện áp 3.6 V, mật độ năng lượng lớn, tự phóng điện ít, gần như không có hiệu ứng nhớ. Nhưng phải có mạch sạc riêng, không được quá phóng hay để đầy lâu, và đảo cực khi sạc có thể gây cháy nổ.
- **Tự phóng điện** (自己放電) do tạp chất trong điện cực, ion tạp hoặc chất hữu cơ, không do độ dẫn điện của chất điện ly; độ dẫn cao chỉ làm điện trở trong nhỏ hơn (例題9 (5)).
- **Dung lượng** (定格容量): chì tính theo phóng 10 giờ (hoặc 5 giờ), kiềm theo 5 giờ. Thời gian rate = dung lượng (A·h) / dòng (A). Dòng lớn thì dung lượng nhỏ vì phản ứng không kịp (図10・19).
- **Hiệu suất** (式10・4, 10・5): $\eta_{Ah}$ = Ah phóng / Ah sạc; $\eta_{Wh}$ = Wh phóng / Wh sạc. Ví dụ 例題16: phóng 1.9 V, 60 A, 4 h; sạc 2.2 V, 50 A, 5.5 h cho $\eta_{Ah} \approx 0.87$ và $\eta_{Wh} \approx 0.75$ (đáp án (5)).
- **Phương pháp sạc:** phao (浮動充電): pin, bộ sạc và tải mắc song song, sạc thường xuyên; khoảng 1 tháng sạc cân bằng một lần (均等充電). Trickle (トリクル充電): dự phòng khi mất điện, sạc bằng dòng gần bằng dòng tự phóng.
- **Hoạt chất và điện lượng:** 207 g Pb (cực âm chì) phóng ra $2F$ = 193 000 C = 53.6 A·h. 239 g PbO₂ (cực dương) cũng cho 53.6 A·h (図10・21).
- **Ví dụ:** pin chì phản ứng 30 g Pb, hiệu suất 1.

```calc
m1 = 30           # g, khối lượng Pb đã phản ứng
M1 = 207          # g/mol, nguyên tử lượng Pb
n1 = 2            # hóa trị của Pb trong phản ứng phóng
F = 96500         # C/mol, hằng số Faraday
Q1 = n1*F*m1/M1   # C, điện lượng lấy ra (A·h = C / 3600)
Qah = Q1/3600     #= 7.77
```

Điện lượng lấy ra khoảng {{Qah:.2f}} A·h.

- **Pin nhiên liệu** (例題10): PEFC làm việc ở 80–100 °C, nhiên liệu như khí thành phố phải qua 改質器 để lấy H₂. Cực âm nhả electron, cực dương nhận electron và kết hợp với O₂ tạo nước; phản ứng tỏa nhiệt (đáp án (1)). Chi tiết xem [[KIKAI-10-2]].
- **Đường cong phóng** (例題17, đồ thị không có trong chữ sách): theo đáp án, đường A là Li-ion, B là chì, C là Ni-MH. Đường cao nhất ứng với điện áp danh định cao nhất (表10・2).
- **Pin mặt trời** (太陽電池) có điện áp khoảng 0.6 V (một ý trong 例題9 được coi là đúng).

Sau khi đọc sách, tự làm 例題9–17 [[sach:KIKAI_JP:386]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** tỉ trọng dịch chì tăng khi sạc và giảm khi phóng, không phải ngược lại (例題13).

> **Bẫy:** pin chì khi sạc: cực dương bị oxy hóa thành PbO₂, cực âm bị khử thành Pb. Cuối sạc sinh H₂ và O₂ (例題11, 例題12).

> **Bẫy:** Ni-MH có điện áp 1.2 V, không phải 1.5 V. Ưu điểm so với Ni-Cd là mật độ năng lượng thể tích lớn và không dùng cadmium (例題15).

> **Nhớ:** hiệu suất Wh có điện áp trong tử số và mẫu số, nên luôn khác hiệu suất Ah. Ví dụ 例題16 cho 0.87 (Ah) và 0.75 (Wh).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 二次電池 | にじでんち | pin thứ cấp |
| 蓄電池 | ちくでんち | ắc quy (pin thứ cấp) |
| 鉛蓄電池 | なまりちくでんち | ắc quy chì |
| サルフェーション | サルフェーション | sulfat hóa (PbSO₄ bám bản cực) |
| 比重 | ひじゅう | tỉ trọng (của dịch điện ly) |
| 希硫酸 | きりゅうさん | axit sulfuric loãng |
| 定格容量 | ていかくようりょう | dung lượng định mức |
| 時間率 | じかんりつ | thời gian rate (tỉ lệ thời gian phóng) |
| 浮動充電 | ふどうじゅうでん | sạc phao (sạc song song với tải) |
| メモリ効果 | メモリこうか | hiệu ứng nhớ |
