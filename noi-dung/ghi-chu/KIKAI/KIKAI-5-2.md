---
id: KIKAI-5-2
tieu_de: Bộ chỉnh lưu và bộ nghịch lưu
ja: 順変換装置と逆変換装置
sach: KIKAI_JP 205-220
can_truoc: KIKAI-5-1
goc: GOC-10, GOC-06
muc: C
---

## 1. Ý chính

Bộ chỉnh lưu (順変換) đổi xoay chiều thành một chiều. Điện áp trung bình tỉ lệ với $\cos\alpha$, với $\alpha$ là góc kích của thyristor. Khi $\pi/2 < \alpha < \pi$ thì cùng mạch đó đảo công suất từ một chiều sang xoay chiều (逆変換). Lúc đó cần nguồn xoay chiều để chuyển mạch, hoặc linh kiện tự chuyển mạch.

## Tóm tắt để thi

- **Ký hiệu:** $E$ là điện áp hiệu dụng phía xoay chiều (V). Với cầu ba pha, $E$ là điện áp dây. Với nửa sóng ba pha, $E$ là điện áp pha. $\alpha$ là góc kích (độ hoặc rad). $E_d$ là điện áp trung bình một chiều (V).

| Mạch | Tải trở | Tải cảm lớn | Ghi chú |
|---|---|---|---|
| Một pha nửa sóng | $0.45E\dfrac{1+\cos\alpha}{2}$ | $0.45E\dfrac{\cos\alpha+\cos\beta}{2}$ (dòng tắt ở góc $\pi+\beta$) | Đập mạch tần số $f$ (5・1), (5・2) |
| Một pha cầu (toàn sóng) | $0.9E\dfrac{1+\cos\alpha}{2}$ | $0.9E\cos\alpha$ | Đập mạch $2f$; gấp đôi nửa sóng (5・3), (5・4) |
| Ba pha nửa sóng | $1.17E\cos\alpha$ | (sách ghi một công thức) | (5・5) |
| Ba pha cầu | $1.35E\cos\alpha$ | (sách ghi một công thức) | Đập mạch $6f$ (5・6) |

- **Cầu một pha:** khi $\alpha = 0$ thì $E_d = 0.9E$. Khi $\alpha$ tăng đến $180^\circ$ thì $E_d$ giảm theo $\cos$ về 0. Đồ thị $E_d(\alpha)$ là đường cong cos, không phải đường thẳng (例題5).
- **Điện áp ngược đỉnh của diode cầu một pha:** $\sqrt2 E$, bằng khoảng $1.57$ lần $E_d$ không tải (例題4).
- **Cầu ba pha:** mỗi chu kỳ có 6 lần, tương đương mạch sáu pha nửa sóng có điện áp pha $E$. Với $\alpha = 0$ thì $E_d = 1.35E$ (例題10). Với góc kích, phải trừ điện áp rơi trên van: điện áp ra $= 1.35E\cos\alpha - V_F$, trong đó $V_F$ là 2 V mỗi van nhân hai van dẫn cùng lúc (例題9). Lời giải sách dùng chữ E cho cả điện áp ra lẫn điện áp nguồn: đọc kỹ.
- **Nghịch lưu:** $\pi/2 < \alpha < \pi$, công suất đi từ một chiều sang xoay chiều. Cầu có diode một phía (混合ブリッジ) không đảo được công suất (例題13 (5)).
- **Tải cảm và diode hồi tiếp (還流ダイオード):** khi điện áp nguồn âm, dòng tải chạy qua diode và giảm theo hằng số thời gian $L/R$; điện áp tải bằng 0 trong khoảng đó. Vì vậy dòng tải chạy **lâu hơn** so với khi không có diode (例題11, ô エ). Không có diode thì điện cảm vẫn đẩy dòng chạy tiếp một lúc sau khi điện áp nguồn đổi dấu, nên điện áp tải có đoạn âm. $L$ càng lớn thì dòng càng phẳng (例題11).
- **Đập mạch và làm phẳng (平滑回路):** nửa sóng đập ở $f$, cầu một pha đập ở $2f$ (例題6). Tụ $C$ lớn (CR lớn) và dòng tải nhỏ thì đập mạch nhỏ hơn (例題6).
- **Điều khiển pha xoay chiều:** cần linh kiện hai chiều, ví dụ triac hoặc hai thyristor đấu ngược song song (hình 5・4, 例題7).
- **IGBT (例題2):** cổng MOS ghép với transistor lưỡng cực (ý (4) đúng). Các ý sai: công suất cổng khi tắt lớn hơn GTO (sai, điều khiển bằng áp nên nhỏ); không tự tắt (sai, tự tắt được); nhanh hơn MOSFET (sai, chậm hơn); khó đấu song song (sai).
- **Linh kiện bán dẫn (例題3):** diode chỉnh lưu dùng tiếp giáp pn (ý (1) đúng). Thyristor chặn ngược chỉ điều khiển được lúc bật (ý (2) đúng). Transistor công suất làm công tắc ở vùng ngắt và bão hòa, không dùng vùng tích cực (ý (3) sai). MOSFET hợp điện áp thấp, tần số cao (ý (4) đúng). IGBT kết hợp hai loại (ý (5) đúng).
- **Cầu một pha, tải trở (例題8):** dùng công thức trung bình với góc kích đã cho, rồi chia cho điện trở tải để ra dòng trung bình.
- **Nghịch lưu (例題13):** ý (1) đúng: cầu sáu pha đôi dùng cuộn kháng liên pha (三相二重星形). Ý (2) đúng: công suất đi từ một chiều sang xoay chiều. Ý (4) đúng: nghịch lưu 他励式 phải giữ góc dự trữ chuyển mạch (転流余裕角).
- **Linh kiện L và C (例題14):** cuộn kháng tích năng lượng bằng dòng, tụ tích bằng áp (ý (1) đúng). Tụ phẳng chưa nạp tới đỉnh thì khi bật van sẽ sinh dòng nạp lớn (ý (3) đúng). Cuộn kháng và tụ làm phẳng xung do van đóng ngắt (ý (5) đúng). Diode hồi tiếp có hằng số $L/R$ (ý (4) đúng).
- **Nghịch lưu bằng transistor (例題12):** khi transistor không dẫn, dòng tải chạy qua diode hồi tiếp. Trong $t_0$ là D1 và D4. Trong $t_2$ là D2 và D3.
- **Chuyển mạch khi nghịch lưu:**
  - 他励式 (chuyển mạch nhờ nguồn ngoài): lấy điện áp lưới làm điện áp chuyển mạch. Phải nhận công suất phản kháng trễ từ lưới, có thể cần tụ.
  - 自励式: tự chuyển mạch bằng linh kiện tự tắt. Có hai loại: 電圧形 (nguồn áp, trở kháng nhìn từ AC thấp) và 電流形 (có cuộn kháng một chiều, dòng xung 120°).
  - Chọn linh kiện: GTO hoặc thyristor cho dung lượng lớn; IGBT hoặc transistor cho cỡ vài trăm kV·A; MOSFET cho nhỏ.
- **Ví dụ (có tính):** chỉnh lưu cầu một pha, $E = 120$ V, $\alpha = 45^\circ$, $R = 8\ \Omega$.

```calc
E = 120                                  # V, điện áp hiệu dụng phía xoay chiều
alpha = 45                               # độ, góc kích
R = 8                                    # Ω, điện trở tải
Ed = 0.9*E*(1+cos(radians(alpha)))/2    #= 92.18
Id = Ed/R                                #= 11.52
```

Điện áp trung bình là {{Ed:.1f}} V. Dòng trung bình là {{Id:.2f}} A.

Dạng sóng điện áp ra của cầu một pha $E = 120$ V: (a) ví dụ trên, (b) và (c) tải cảm lớn với $E_d = 0.9E\cos\alpha$.

![Dạng sóng điện áp ra chỉnh lưu cầu một pha: tải trở α = 45°, tải cảm α = 30° và α = 120° (nghịch lưu)](hinh/chinh_luu_alpha.svg)

Sau khi đọc sách, tự làm 例題2–14 [[sach:KIKAI_JP:205]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** cầu có diode một phía không nghịch lưu được, vì diode không đảo được chiều điện áp. Chỉ cầu gồm toàn thyristor mới đảo công suất được (例題13 (5)).

> **Bẫy:** đập mạch: nửa sóng một pha là $f$, cầu một pha là $2f$, cầu ba pha là $6f$. Đề hay đảo các số này (例題6, 例題13 (3)).

> **Bẫy:** "nguồn xoay chiều có điện cảm nên cắt dòng không làm áp đầu cực tăng" là sai. Chính vì có điện cảm nên cắt dòng đột ngột sinh điện áp cao $L\,di/dt$ (例題14 (2)).

> **Bẫy:** dòng chạy qua diode hồi tiếp kéo dài và giảm theo $L/R$, không về nguồn. Đề hỏi "dài hơn hay ngắn hơn" thì chọn dài hơn (例題11).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 順変換装置 | じゅんへんかんそうち | bộ chỉnh lưu (converter) |
| 逆変換装置 | ぎゃくへんかんそうち | bộ nghịch lưu (inverter) |
| 点弧位相角 | てんこいそうかく | góc kích (góc điều khiển α) |
| 誘導性負荷 | ゆうどうせいふか | tải cảm |
| 還流ダイオード | かんりゅうダイオード | diode hồi tiếp (フリーホイーリングダイオード) |
| 平滑回路 | へいかつかいろ | mạch làm phẳng |
| 転流 | てんりゅう | chuyển mạch |
| 他励式 | たれいしき | kiểu chuyển mạch nhờ nguồn ngoài |
| 自励式 | じれいしき | kiểu tự chuyển mạch |
| 電圧形インバータ | でんあつけいインバータ | nghịch lưu nguồn áp |
| 電流形インバータ | でんりゅうけいインバータ | nghịch lưu nguồn dòng |
| サイクロコンバータ | サイクロコンバータ | bộ biến tần trực tiếp |
