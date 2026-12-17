---
id: KIKAI-1-5
tieu_de: Máy cắt, dao cách ly, chống sét
ja: 遮断器,断路器,避雷器
sach: KIKAI_JP 66-68
can_truoc:
goc:
muc: C
---

## 1. Ý chính

Máy cắt (遮断器) là thiết bị cắt được dòng sự cố, nhờ dập hồ quang khi tiếp điểm mở. Dao cách ly (断路器) dùng để cô lập mạch sau khi máy cắt đã cắt dòng tải. Chống sét (避雷器) không cắt dòng mà giới hạn đỉnh điện áp xung xuống dưới mức cách điện của thiết bị.

Sơ đồ một sợi và thứ tự thao tác:

![Sơ đồ một sợi: dao cách ly, máy cắt, máy biến áp, chống sét và thứ tự đóng cắt](hinh/kikai15_don_soi.svg)

## Tóm tắt để thi

- **Máy cắt** cắt dòng sự cố và dòng tải. Các loại theo môi chất dập hồ quang:
  - GCB (ガス遮断器): khí SF6 thổi vào hồ quang, cách điện và dập tốt.
  - VCB (真空遮断器): chân không, nhỏ, nhẹ, dễ bảo trì.
  - OCB (油遮断器): hồ quang làm phân hủy dầu, khí sinh ra dập hồ quang.
  - MBB (磁気遮断器): từ trường kéo dài hồ quang.
- Theo 例題22, VCB thường thay OCB ở cấp **22 kV trở xuống** nhờ ưu điểm về phòng cháy và bảo trì. GCB được dùng nhiều ở cấp cao hơn. Đây là phạm vi thường gặp trong ví dụ.
- **Dao cách ly** dùng để cô lập mạch sau khi đã cắt dòng tải. Tùy khả năng định mức, dao có thể đóng cắt một số dòng nhỏ như dòng kích từ của máy biến áp hoặc dòng nạp của đường dây ngắn.
- **Chống sét** giới hạn xung sét và xung đóng cắt xuống mức cách điện của máy. Tụ đặt song song giúp giảm xung dốc (例題23).
- Khi VCB ngắt dòng cảm nhỏ trước điểm không tự nhiên, dòng thay đổi nhanh có thể gây quá điện áp (電流裁断現象). Trong 例題23–24, nhánh gồm R nối tiếp C được mắc giữa dây dẫn và đất để bảo vệ thiết bị.

## 5. Chỗ hay sai

> **Bẫy:** dao cách ly cắt được dòng tải. Sai: nó chỉ cô lập mạch sau khi máy cắt đã cắt dòng tải.

> **Bẫy:** VCB cắt tốt nên không cần bảo vệ. Sai: khi ngắt dòng cảm nhỏ trước điểm không tự nhiên, dòng bị cắt cụt và có thể sinh quá điện áp.

> **Bẫy:** chống sét cắt dòng sự cố. Sai: nó chỉ hạn chế đỉnh điện áp xung.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 遮断器 | しゃだんき | máy cắt |
| 断路器 | だんろき | dao cách ly |
| 避雷器 | ひらいき | chống sét (thiết bị chống sét) |
| 消弧 | しょうこ | dập hồ quang |
| 真空遮断器 | しんくうしゃだんき | máy cắt chân không (VCB) |
| ガス遮断器 | ガスしゃだんき | máy cắt khí SF6 (GCB) |
| 油遮断器 | あぶらしゃだんき | máy cắt dầu (OCB) |
| 電流裁断現象 | でんりゅうさいだんげんしょう | hiện tượng cắt cụt dòng |
