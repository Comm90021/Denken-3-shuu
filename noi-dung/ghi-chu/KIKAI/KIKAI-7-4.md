---
id: KIKAI-7-4
tieu_de: Các phương thức gia nhiệt và các loại lò điện
ja: 電気加熱方式と電気炉などの種類
sach: KIKAI_JP 291-297
can_truoc: KIKAI-7-1
goc:
muc: C
---

## 1. Ý chính

Mỗi phương pháp gia nhiệt khác nhau ở chỗ nhiệt sinh ra ở đâu (trong vật hay ở ngoài) và dựa trên hiện tượng nào: Joule, hồ quang, dòng điện xoáy, tổn hao điện môi hay bức xạ. Khi chọn lò, xem vật có dẫn điện không và cần nung sâu hay chỉ nung mặt ngoài.

## Tóm tắt để thi

| Phương pháp | Nguyên lý | Đặc điểm đề hay hỏi |
|---|---|---|
| Điện trở (抵抗加熱) | Nhiệt Joule $I^2R$. Trực tiếp: dòng chạy qua vật. Gián tiếp: nhiệt từ dây đốt truyền vào vật trong lò | Sạch, nhiệt độ dùng rộng, dễ điều khiển, hiệu suất cao, không ồn (例題21). Lò trực tiếp có hệ số công suất xấu (50–30 %), phải bù |
| Hồ quang (アーク加熱) | Hồ quang giữa điện cực và vật (trực tiếp), hoặc giữa hai điện cực (gián tiếp) | Nhiệt rất cao. Lò lớn gây nhấp nháy đèn (フリッカ) (例題22) |
| Cảm ứng (誘導加熱) | Dòng điện xoáy trong vật dẫn do từ trường xoay chiều | Vật có điện trở suất thấp khó nóng. Tần số cao thì nóng ở mặt ngoài (表皮効果) |
| Điện môi (誘電加熱) | Tổn hao điện môi trong vật cách điện, tần số 1–100 MHz | Chỉ nóng vật cách điện. Xem [[KIKAI-7-5]] |
| Hồng ngoại (赤外加熱) | Bức xạ hồng ngoại chiếu vào vật | Bóng hồng ngoại và bức xạ, nhanh và dễ điều khiển |

- **Làm lạnh nước thành đá (例題18):** $Q = (c_1t_1 + \beta - c_2t_2)m$ [kJ] (7・27), với $t_2$ = −10 °C nên số hạng $-c_2t_2$ là số dương. Đổi 2 t = 2000 kg. Đáp án (3).
- **Lò điện trở trực tiếp:** dòng đi qua chính vật, ví dụ lò graphit hóa (黒鉛化炉), lò cacbua silic (カーボランダム炉).
- **Lò điện trở gián tiếp:** lò dây đốt (発熱体炉), lò タンマン (黒鉛ống, tới khoảng 2500 °C), lò muối (ソルトバス炉), lò クリプトール (間接式抵抗炉, 例題20).
- **Lò hồ quang trực tiếp:** lò エルー (製鋼用), lò カーバイド. Lò gián tiếp: lò 揺動式 (銅, hợp kim đồng, nhôm).
- **Lò cảm ứng:** lò tần số cao 1–400 kHz không có lõi sắt, kiểu nồi (るつぼ形). Lò tần số thấp (商用周波) không lõi, và lò rãnh (溝形) có lõi sắt. Hệ số công suất xấu nên phải bù bằng tụ.
- **Hiệu ứng pinch (ピンチ効果):** dòng trong kim loại lỏng sinh lực điện từ làm kim loại lỏng được khuấy.
- **Độ sâu thấm (7・29):** $\delta \propto 1/\sqrt{f\mu\sigma}$. Tần số $f$ càng cao thì $\delta$ càng nhỏ, nung mặt ngoài. Muốn nung sâu thì chọn tần số thấp (例題24).
- **Bếp điện từ (電磁調理器, IH):** cuộn dây dùng dòng tần số vài chục kHz, đáy nồi sắt nóng bằng dòng xoáy. Nồi đồng, nhôm nóng kém vì điện trở suất thấp và độ thấm từ thấp.

Ví dụ: thép có độ sâu thấm 6.0 mm ở 1 kHz. Tăng tần số lên 9 kHz thì độ sâu thấm thay đổi như sau (vì $\delta$ tỉ lệ $1/\sqrt f$).

```calc
d1 = 6.0             # mm, độ sâu thấm ở 1 kHz
f1 = 1.0             # kHz
f2 = 9.0             # kHz
d2 = d1*sqrt(f1/f2)  #= 2.0
```

Độ sâu thấm ở 9 kHz là {{d2:.1f}} mm.

![Sơ đồ nguyên lý năm kiểu gia nhiệt điện và độ sâu thấm theo tần số](hinh/kikai74_cac_kieu_gia_nhiet.svg)

Sau khi đọc sách, tự làm 例題18–24 [[sach:KIKAI_JP:291]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** nhầm kiểu lò. クリプトール炉 là lò điện trở gián tiếp, không phải lò cảm ứng tần số cao (例題20).

> **Bẫy:** gia nhiệt điện môi dùng điện trường xoay chiều tần số cao trong vật cách điện, không phải điện trường tĩnh (例題19). Ý "静電界" là sai.

> **Bẫy:** lò hồ quang gây nhấp nháy đèn (フリッカ). Muốn giảm thì giảm trở kháng nguồn, không tăng (例題22, đáp án (3)).

> **Nhớ:** tần số cao thì nung mặt ngoài, tần số thấp thì nung sâu. Vật có độ thấm từ và điện trở lớn (như sắt) nóng tốt hơn; ý "độ thấm từ nhỏ thì nung sâu hơn" là sai (例題23 (2), 例題24).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 抵抗炉 | ていこうろ | lò điện trở |
| アーク炉 | アークろ | lò hồ quang |
| 誘導炉 | ゆうどうろ | lò cảm ứng |
| 誘導加熱 | ゆうどうかねつ | gia nhiệt cảm ứng |
| 直接式 | ちょくせつしき | kiểu trực tiếp |
| 間接式 | かんせつしき | kiểu gián tiếp |
| 表皮効果 | ひょうひこうか | hiệu ứng bề mặt |
| 浸透深さ | しんとうふかさ | độ sâu thấm |
| うず電流 | うずでんりゅう | dòng điện xoáy |
| 電磁調理器 | でんじちょうりき | bếp điện từ |
