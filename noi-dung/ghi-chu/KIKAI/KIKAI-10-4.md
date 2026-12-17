---
id: KIKAI-10-4
tieu_de: Điện phân công nghiệp, mạ điện, chống ăn mòn điện hóa
ja: 工業電解プロセスと界面電解,電気防食
sach: KIKAI_JP 395-404
can_truoc: KIKAI-10-1
goc:
muc: C
---

## 1. Ý chính

Điện phân công nghiệp dùng dòng lớn để làm sản phẩm (xút, clo, kim loại, nhôm) hoặc để xử lý bề mặt (mạ, đánh bóng, anod hóa). Vật cần xử lý đặt ở cực âm hay cực dương quyết định nó được phủ kim loại hay bị hòa tan. Hiệu quả kinh tế phụ thuộc vào việc giảm điện áp của bình điện phân (槽電圧).

## Tóm tắt để thi

- **Các quy trình chính** (図10・23):

| Quy trình | Cách làm | Sản phẩm, ví dụ |
|---|---|---|
| Điện phân muối ăn (食塩電解) | $\mathrm{2NaCl + 2H_2O \rightarrow 2NaOH + Cl_2 + H_2}$ | NaOH, clo, hydro |
| Điện phân nước (水電解) | nước phân giải thành H₂ và O₂ | H₂, O₂ |
| Lấy kim loại (電解採取) | ion kim loại nhận electron, kết tủa ở cực âm | Zn, Cr, Mn, Ni, Co, Cd |
| Tinh luyện (電解精製) | kim loại thô là cực dương, tan ra; kim loại tinh khiết kết tủa ở cực âm; tạp chất lắng dưới đáy bể | Cu, Pb, Sn, Fe, Ni, Al, Au, Ag |
| Mạ điện (電気めっき), điện đúc (電鋳) | vật cần mạ là cực âm, kim loại mạ là cực dương (tan ra) | mạ Cr, Ni, Au, Ag, Cu; đúc khuôn CD, DVD |
| Đánh bóng điện (電解研磨) | vật cần đánh bóng là cực dương | bề mặt nhẵn, bóng |
| Gia công điện (電解加工) | dụng cụ là cực âm, vật gia công là cực dương | khuôn, chi tiết khó gia công cơ |
| Anod hóa (陽極酸化処理) | nhôm là cực dương, tạo lớp Al₂O₃ | アルマイト; tụ điện phân |
| Điện phân muối nóng chảy (溶融塩) | Al từ hỗn hợp 氷晶石 và alumina ~1000 °C; Al lỏng ở cực âm | Al, Mg, Na, Li |

- **Điện phân muối ăn** (イオン交換膜法, dùng ở Nhật): màng trao đổi ion chỉ cho ion dương (Na⁺) đi qua, từ phía cực dương sang phía cực âm, tạo NaOH ở phía cực âm (例題18). Phương pháp màng ngăn bằng amiăng và phương pháp thủy ngân không dùng vì môi trường.
- **Điện phân nước:** thêm khoảng 20 % NaOH hoặc KOH để tăng độ dẫn điện (xem 図10・25).
- **Điện áp bình điện phân** (槽電圧): $E = E_0 + E_v + IR$, với $E_0$ điện áp phân giải lý thuyết, $E_v$ quá điện áp hai cực, $IR$ sụt áp trên dung dịch (式10・7). Để giảm: tăng diện tích điện cực, giảm khoảng cách hai cực, tăng nhiệt độ, tăng nồng độ, giảm dòng.

```calc
E1 = 2.2          # V, điện áp phân giải lý thuyết E0
E2 = 0.4          # V, quá điện áp hai cực Ev
I1 = 100          # A, dòng điện
R1 = 0.006        # Ω, điện trở giữa hai cực
V1 = E1 + E2 + I1*R1     #= 3.2
```

Với dòng {{I1}} A, điện áp bình điện phân là {{V1:.1f}} V.

- **Không điều chế được bằng dung dịch nước:** Al, Mg và kim loại kiềm (Na, Li) không tách được từ dung dịch nước, vì ở cực âm H₂ thoát ra trước. Chỉ điều chế được bằng điện phân muối nóng chảy (例題20 (1), 例題21).
- **Các ý đề hay hỏi:** điện phân dung dịch muối ăn cho NaOH, Cl₂, H₂ (例題19 (3) đúng). Tinh luyện Cu: cực dương là Cu thô, cực âm là Cu tinh khiết (例題19 (1) đúng). Lấy Zn: Zn ở cực âm, O₂ ở cực dương (例題20 (2) đúng). Ba phương pháp điện phân muối ăn: màng ngăn, trao đổi ion, thủy ngân (例題20 (3) đúng). Điện phân nước: O₂ ở cực dương, H₂ ở cực âm (例題20 (5) đúng).
- **Mạ điện** (例題22): kim loại cần mạ là cực âm (陰極), tấm kim loại mạ là cực dương (陽極). Ni²⁺ là ion dương, SO₄²⁻ là ion âm; Ni²⁺ nhận electron ở cực âm và kết tủa thành Ni kim loại. Điện đúc (電鋳) là mạ để sao chép hình dạng khuôn (CD, DVD, khuôn đúc).
- **Đánh bóng và gia công điện:** đánh bóng điện thì vật là cực dương, tan ra, mặt phẳng hơn. Gia công điện: dụng cụ (không tan) là cực âm, vật gia công là cực dương, khe hở giữa hai cực rất nhỏ (例題19 (5)).
- **Hiện tượng bề mặt** (界面電解, 例題23, 例題24): 
  - **Điện thẩm** (電気浸透): dung dịch chảy qua màng xốp khi đặt điện áp hai cực; dùng để khử nước đất sét, bùn (例題23 (ア)).
  - **Điện di** (電気泳動): hạt keo mang điện chạy về cực trái dấu với điện tích của nó. Dùng tách protein, axit nucleic, sơn điện di (電着塗装) bằng sơn nước (水溶性) (例題24).
  - **Thẩm tách điện** (電気透析): dùng màng trao đổi ion; loại muối khỏi dung dịch ở khoang giữa, dùng để khử mặn nước biển và cô đặc muối (例題23 (イ)).
- **Chống ăn mòn điện hóa** (電気防食, 例題25): chỗ ăn mòn tạo pin cục bộ, kim loại có xu hướng ion hóa lớn hơn sẽ tan ra. Biện pháp: **nguồn điện ngoài** (外部電源法), **anod hy sinh** (犠牲陽極法), **thoát dòng chọn lọc** (選択排流法) cho đường sắt điện một chiều. Với đường sắt, thoát dòng chọn lọc đưa dòng đã chảy vào vật được bảo vệ trở lại ray; nó không ngăn dòng chảy vào. Các biện pháp khác: tăng cách điện của ray, lắp dây dẫn phụ song song với ray, đổi cực định kỳ, rút ngắn đoạn cấp điện.

Hình: (a) mạ điện, (b) và (c) hai cách bảo vệ catốt, chú ý chiều dòng điện và chiều electron.

![Mạ điện Ni và bảo vệ catốt bằng nguồn điện ngoài hoặc anod hy sinh](hinh/kikai104_ma_bao_ve.svg)


Sau khi đọc sách, tự làm 例題18–25 [[sach:KIKAI_JP:401]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** điện áp giữa hai cực khi điện phân là **槽電圧**, không phải điện áp phân giải lý thuyết (例題20 (4)).

> **Bẫy:** gia công điện: vật gia công là cực dương (tan ra), dụng cụ là cực âm. Đừng đảo (例題19 (5)).

> **Bẫy:** màng trao đổi ion chỉ cho ion dương đi qua, nên Na⁺ đi sang cực âm tạo NaOH (例題18).

> **Bẫy:** thoát dòng chọn lọc không ngăn dòng vào vật được bảo vệ; nó đưa dòng đã vào trở lại ray (例題25 (3) sai).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 食塩電解 | しょくえんでんかい | điện phân muối ăn |
| 電解精製 | でんかいせいせい | tinh luyện điện phân |
| 電解採取 | でんかいさいしゅ | lấy kim loại bằng điện phân |
| 電気めっき | でんきめっき | mạ điện |
| 槽電圧 | そうでんあつ | điện áp bình điện phân |
| 電気浸透 | でんきしんとう | điện thẩm |
| 電気泳動 | でんきえいどう | điện di |
| 電気透析 | でんきとうせき | thẩm tách điện |
| 電気防食 | でんきぼうしょく | chống ăn mòn điện hóa |
| 選択排流法 | せんたくはいりゅうほう | phương pháp thoát dòng chọn lọc |
