---
id: GOC-10
tieu_de: Bán dẫn công suất — công tắc điện tử
ja: 電力用半導体素子の基礎
sach: KIKAI_JP 199-204
can_truoc: GOC-02, GOC-06
goc: GOC-02, GOC-06
muc: B
---

## 1. Ý chính

Linh kiện bán dẫn công suất là những **công tắc điện tử**:
- **Diode** tự dẫn điện theo một chiều.
- **Thyristor** thông thường (SCR) giống diode có thêm "cò": khi phân cực thuận, xung cổng đủ lớn sẽ kích dẫn. SCR tắt khi dòng anôt xuống dưới dòng duy trì và có đủ thời gian phục hồi. **GTO** là loại thyristor có thể tắt bằng cổng.
- **Transistor, MOSFET, IGBT** bật hoặc tắt được theo lệnh, tức là tự tắt được.

![Ký hiệu và điều kiện dẫn/khóa của diode, thyristor, IGBT](hinh/goc10_ky_hieu.svg)

Mọi mạch パワーエレクトロニクス (chỉnh lưu, nghịch lưu, chopper) chỉ là **bật–tắt đúng lúc** để cắt ghép dạng sóng. Sau chỉnh lưu, điện áp một chiều được tính theo **giá trị trung bình**. Với nghịch lưu AC, trung bình cả chu kỳ có thể bằng 0 mà vẫn cấp công suất. Khi đó phải xét trị hiệu dụng hoặc thành phần cơ bản.

## 2. Suy ra từ gốc

1. **Diode:** phân cực thuận (anode dương hơn cathode) thì dẫn; phân cực ngược thì khóa.
2. **Thyristor (SCR):** khi phân cực thuận, xung cổng đủ lớn sẽ kích dẫn. Dòng anôt phải đạt dòng chốt trước khi bỏ xung thì linh kiện mới tự giữ dẫn. Dòng anôt xuống dưới dòng duy trì và có đủ thời gian phục hồi thì SCR tắt. Phát xung cổng trễ đi một góc α (góc điều khiển) sẽ cắt bớt phần đầu của mỗi nửa chu kỳ, nhờ đó điều chỉnh được điện áp trung bình.
3. **Công tắc tự tắt** (IGBT, MOSFET): đóng trong khoảng $t_{on}$ của mỗi chu kỳ T thì điện áp ra trung bình là $V_o = \dfrac{t_{on}}{T}V$ (bộ chopper hạ áp). Chopper hạ áp lý tưởng có điện áp xung bằng V lúc đóng và 0 lúc ngắt. Tỉ số $d = t_{on}/T$ gọi là tỉ số đóng (通流率).
4. **Chỉnh lưu cầu diode một pha, tải điện trở:** giá trị trung bình của $|\sqrt2V\sin\omega t|$ là $\dfrac{2\sqrt2}{\pi}V \approx 0.9V$. Với chỉnh lưu nửa sóng thì khoảng $0.45V$.

Xem mạch chỉnh lưu ở [[KIKAI-5-2]] và mạch chopper ở phần ứng dụng [[KIKAI-5-3]].

## 3. Hình dung

Hình dung một chiếc kéo cắt tờ giấy vẽ hình sin:
- một diode nối tiếp tải trở chặn nửa chu kỳ âm;
- cầu diode đảo cực nửa âm trên tải, nên dùng được cả hai nửa sóng;
- thyristor cắt muộn đi một góc α;
- chopper cắt thành các xung vuông.

Với chỉnh lưu, điện áp một chiều mà tải "cảm thấy" là giá trị trung bình của phần còn lại. Với tải điện trở, công suất nhiệt là $V_{hd}^2/R$. Với nghịch lưu AC, phải xét trị hiệu dụng.

![Dạng sóng điện áp trên tải: cầu diode, cầu thyristor α = 60°, chopper d = 0.6](hinh/goc10_dang_song.svg)
Hình: giá trị trung bình là đường đỏ (90.0 V, 67.5 V, 120 V).

## 4. Ví dụ mẫu

**Ví dụ 1 (chopper hạ áp).** V = 200 V, $t_{on}$ = 30 μs, chu kỳ T = 50 μs.

```calc
V = 200
ton = 30e-6
Tck = 50e-6
d = ton/Tck            #= 0.6
Vo = d*V               #= 120
```

Tỉ số đóng d = {{d}}, điện áp ra $V_o$ = {{Vo}} V.

**Ví dụ 2 (chỉnh lưu cầu một pha).** Nguồn 100 V hiệu dụng, tải điện trở.

```calc
Vac = 100
Vd = 2*sqrt(2)/pi*Vac  #= 90.03
```

$V_d$ ≈ {{Vd:.1f}} V, tức khoảng 0.9 × 100.

## 5. Chỗ hay sai

> **Bẫy:** SCR **không** tắt được bằng cực cổng. Muốn tắt phải để dòng anôt xuống dưới dòng duy trì và có đủ thời gian phục hồi, bằng cách đổi chiều áp nguồn hoặc dùng mạch chuyển mạch. GTO thì tắt được bằng cổng.

> **Bẫy:** tỉ số đóng là $t_{on}/T$, không phải $t_{on}/t_{off}$.

> **Bẫy:** lẫn giá trị trung bình (dùng cho điện một chiều sau chỉnh lưu) với trị hiệu dụng. Công suất nhiệt trên tải điện trở là $V_{hd}^2/R$, không dùng trung bình.

## 6. Tự kiểm

1. SCR khác diode ở điểm nào? Khác IGBT ở điểm nào?
2. Vì sao điện áp ra của chopper bằng $d \times V$?
3. Xét chỉnh lưu thyristor lý tưởng với tải thuần trở. Tăng góc điều khiển α trong khoảng 0 đến π thì điện áp trung bình tăng hay giảm?
4. (Tính) Xét chopper hạ áp lý tưởng: nguồn 300 V, muốn điện áp ra 75 V. Tỉ số đóng bằng bao nhiêu?
5. (Tính) Nguồn sin 200 V hiệu dụng, cầu diode lý tưởng, tải thuần trở không có tụ lọc. Điện áp trung bình bằng bao nhiêu?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| ダイオード | ダイオード | diode |
| サイリスタ | サイリスタ | thyristor |
| ゲート | ゲート | cực cổng |
| ターンオン / ターンオフ | ターンオン / ターンオフ | bật / tắt |
| 自己消弧素子 | じこしょうこそし | linh kiện tự tắt được |
| 整流回路 | せいりゅうかいろ | mạch chỉnh lưu |
| 制御角 | せいぎょかく | góc điều khiển α |
| 通流率 | つうりゅうりつ | tỉ số đóng d |
| 降圧チョッパ | こうあつチョッパ | chopper hạ áp |
| 平均値 | へいきんち | giá trị trung bình |

## 8. Lên 2種/1種

2種/1種 học thêm:
- góc trùng dẫn (重なり角) khi chuyển mạch;
- hệ số công suất và sóng hài của bộ biến đổi dùng thyristor;
- nghịch lưu PWM và phân tích sóng hài bằng chuỗi Fourier;
- tổn hao và tản nhiệt của linh kiện.

Mạch chỉnh lưu có điều khiển được trình bày chi tiết ở [[KIKAI-5-2]].

## Đáp án tự kiểm

1. SCR cần xung ở cực cổng mới dẫn, còn diode tự dẫn khi phân cực thuận. IGBT tắt được bằng cực cổng, còn SCR thì không. GTO là loại thyristor tắt được bằng cổng.
2. Trong mỗi chu kỳ, tải nhận điện áp V trong khoảng $t_{on}$ và 0 trong phần còn lại (chopper hạ áp lý tưởng), nên trung bình là $V\,t_{on}/T$.
3. Giảm. Khi α tăng, khoảng dẫn trong mỗi nửa chu kỳ ngắn lại nên điện áp trung bình giảm.

```calc
d4 = 75/300                 #= 0.25
Vd5 = 2*sqrt(2)/pi*200      #= 180.1
```

4. Tỉ số đóng d = {{d4}}.
5. $V_d$ ≈ {{Vd5:.0f}} V.
