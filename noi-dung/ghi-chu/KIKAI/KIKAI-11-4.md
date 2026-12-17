---
id: KIKAI-11-4
tieu_de: Cơ điện tử (メカトロニクス)
ja: メカトロニクス
sach: KIKAI_JP 447-451
can_truoc: KIKAI-11-1
goc:
muc: C
---

## 1. Ý chính

Cơ điện tử (メカトロニクス) ghép cơ khí, điện tử và xử lý thông tin: cảm biến đổi đại lượng vật lý thành tín hiệu điện, máy tính xử lý, cơ cấu chấp hành (アクチュエータ) tạo chuyển động.

![Sơ đồ cơ điện tử: cảm biến, bộ điều khiển, cơ cấu chấp hành, cơ cấu cơ khí](hinh/kikai114_co_dien_tu.svg)

## Tóm tắt để thi

- **Cảm biến** (表11・13):

| Loại | Nguyên lý | Đặc điểm đề hay hỏi |
|---|---|---|
| 熱電対 (cặp nhiệt điện) | sức điện động nhiệt (hiệu ứng Seebeck) | đo nhiệt độ, ra điện áp |
| サーミスタ | điện trở đổi mạnh theo nhiệt; PTC, NTC | đo nhiệt độ, ra điện trở |
| 測温抵抗体 | điện trở kim loại đổi theo nhiệt | đo nhiệt độ, ra điện trở |
| ひずみゲージ | điện trở đổi khi biến dạng; mạch cầu | đo áp lực, ra điện trở |
| ホール素子 | hiệu ứng Hall: có từ trường thì ra điện áp Hall | ra điện áp, không phải dòng (例題18) |

- **Cơ cấu chấp hành** (tr.448):
  - 電磁ソレノイド: lực điện từ kéo lõi sắt chuyển động.
  - サーボモータ: DC hoặc AC; bám theo lệnh (追従特性), giảm quán tính.
  - ステッピングモータ: mỗi xung quay một bước góc; số xung tỉ lệ với góc quay.
- **Động cơ bước** (1.8° × 200 xung = 360°, tr.448). Ví dụ tính sẵn:

```calc
N1 = 360/0.75       #= 480
A1 = 0.75*2400      #= 1800
```

Bước 0.75° cần {{N1:.0f}} xung cho một vòng. Với 2400 xung, trục quay {{A1:.0f}}°, tức {{A1/360:.0f}} vòng.

- **Robot công nghiệp** (表11・14): プレイバック (dạy rồi lặp lại), 可変シーケンス (trình tự đổi được), 知能 (tự quyết định theo cảm giác).
- **Viết tắt** (例題19): CAD thiết kế bằng máy tính; FMS sản xuất linh hoạt; CIM tích hợp; FA tự động hóa nhà máy.

Sau khi đọc sách, tự làm 例題18–19 [[sach:KIKAI_JP:451]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** ホール素子 cho ra điện áp Hall, không phải dòng điện (例題18).

> **Bẫy:** FA không chỉ dành cho sản xuất một loại số lượng lớn. FA vẫn áp dụng cho đa chủng loại ít số lượng, nên phương án (5) của 例題19 sai.

> **Nhớ:** số xung cho một vòng = 360 chia bước góc. Bước 1.8° cho 200 xung mỗi vòng.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| メカトロニクス | メカトロニクス | cơ điện tử |
| アクチュエータ | アクチュエータ | cơ cấu chấp hành |
| ステッピングモータ | ステッピングモータ | động cơ bước |
| 産業用ロボット | さんぎょうようロボット | robot công nghiệp |
| 熱電対 | ねつでんつい | cặp nhiệt điện |
| ホール素子 | ホールそし | phần tử Hall |
