---
id: GOC-02
tieu_de: Định luật Ohm, Kirchhoff, công suất và năng lượng
ja: オームの法則・キルヒホッフの法則・電力
sach: RIRON_JP 121-131
can_truoc: GOC-01
goc: GOC-01
muc: A
---

## 1. Ý chính

Với mạch một chiều gồm nguồn đã biết đặc tính và điện trở thuần tuyến tính, ba định luật dưới đây đủ để tìm dòng và áp:
- **Định luật Ohm**: $V = RI$.
- **Kirchhoff về dòng (KCL)**: tổng dòng chảy vào một nút bằng tổng dòng chảy ra. Lý do: điện tích không tự sinh ra, cũng không tự mất đi.
- **Kirchhoff về áp (KVL)**: đi hết một vòng kín thì tổng các lần tăng áp bằng tổng các lần giảm áp. Lý do: năng lượng được bảo toàn.

Công suất $P = VI$ là năng lượng truyền đi trong mỗi giây. Trên điện trở, công suất này biến thành nhiệt: $P = I^2R = V^2/R$.

## 2. Suy ra từ gốc

1. Chọn dòng đi vào cực mang dấu cộng của điện áp. Trong thời gian dt, điện lượng dq = i·dt nhận năng lượng dW = v·dq, nên công suất phần tử hấp thụ là p = dW/dt = vi. Khi p âm, phần tử đang cấp điện.
2. Thay định luật Ohm $V = RI$ vào được $P = I^2R$. Thay $I = V/R$ vào được $P = V^2/R$. Ba công thức thực chất là một.
3. **Nối tiếp**: mọi điện trở có cùng dòng I, các điện áp cộng lại (KVL), nên $R = R_1 + R_2 + \dots$
4. **Song song**: mọi điện trở có cùng áp V, các dòng cộng lại (KCL), nên $1/R = 1/R_1 + 1/R_2 + \dots$. Riêng trường hợp 2 điện trở: $R = R_1R_2/(R_1+R_2)$ ("tích chia tổng").
5. **Chia áp** (nối tiếp): $V_1 = V\,R_1/(R_1+R_2)$. **Chia dòng** (song song, 2 nhánh): $I_1 = I\,R_2/(R_1+R_2)$. Chú ý: ở chia dòng, điện trở của nhánh **kia** nằm trên tử số.
6. **Năng lượng**: với công suất không đổi, $W = Pt$ (J). Nếu công suất thay đổi, lấy tích phân p(t) theo thời gian hoặc dùng công suất trung bình trong khoảng xét. Nhiệt Joule: $Q = I^2Rt$. Định luật Ohm ở mức vi mô được trình bày ở [[sach:RIRON_JP:55]].

## 3. Hình dung

Hãy coi mạch điện như hệ ống nước:
- điện áp là chênh lệch áp suất;
- dòng điện là lưu lượng nước;
- điện trở là đoạn ống hẹp.

Ở một ngã ba, nước chảy vào bao nhiêu thì chảy ra bấy nhiêu (KCL). Đi một vòng rồi quay về chỗ cũ thì độ cao không đổi (KVL). Cách ví von này dùng tốt cho mạch một chiều. KCL và KVL vẫn đúng với giá trị tức thời trong mạch tập trung. Ở chế độ xác lập hình sin thì dùng phasor ([[GOC-06]]).

## 4. Ví dụ mẫu

**Đề.** Nguồn E = 100 V nối tiếp điện trở $R_1$ = 10 Ω, rồi nối tiếp cụm gồm $R_2$ = 20 Ω song song với $R_3$ = 30 Ω. Tìm dòng nguồn, điện áp trên cụm song song, dòng và công suất của từng điện trở.

```calc
E = 100
R1 = 10
R2 = 20
R3 = 30
R23 = R2*R3/(R2+R3)   #= 12
R = R1 + R23          #= 22
I = E/R               #= 4.545
V23 = I*R23           #= 54.55
I2 = V23/R2           #= 2.727
I3 = V23/R3           #= 1.818
P1 = I**2*R1          #= 206.6
P2 = V23**2/R2        #= 148.8
P3 = V23**2/R3        #= 99.17
Ptong = E*I           #= 454.5
```

Hình dưới là mạch của đề, ghi sẵn chiều dòng, vòng KVL và nút KCL.

![Mạch ví dụ: nguồn 100 V, R1 nối tiếp với R2 song song R3; chiều dòng, vòng KVL, nút A và B](hinh/goc02_mach_kirchhoff.svg)

**Kiểm tra lại kết quả:**
- Bảo toàn năng lượng: $P_1 + P_2 + P_3$ = {{P1+P2+P3:.1f}} W, đúng bằng công suất nguồn $EI$ = {{Ptong:.1f}} W ✓.
- KCL: $I_2 + I_3$ = {{I2+I3:.3f}} A, đúng bằng $I$ ✓.

**Nhận xét:** trong cụm song song, **điện trở nhỏ hơn tiêu thụ công suất lớn hơn**, vì cùng V nên $P = V^2/R$.

## 5. Chỗ hay sai

> **Bẫy:** "tích chia tổng" chỉ đúng với **2** điện trở song song. Từ 3 điện trở trở lên thì phải cộng nghịch đảo.

> **Bẫy:** trong công thức chia dòng, điện trở của nhánh **kia** mới nằm trên tử số.

> **Bẫy:** khi dùng $P = V^2/R$ phải lấy V là điện áp **trên chính điện trở đó**, không phải điện áp nguồn.

## 6. Tự kiểm

1. Vì sao KCL đúng? Nó là định luật bảo toàn gì? Còn KVL thì sao?
2. Vì sao trong mạch nối tiếp, điện trở lớn hơn tỏa nhiệt nhiều hơn, còn trong mạch song song thì ngược lại?
3. Bóng đèn ghi 100 V 100 W được nối vào nguồn 50 V. Coi điện trở của đèn không đổi, công suất còn bao nhiêu? Vì sao không phải 50 W?
4. (Tính) Hai điện trở 6 Ω và 3 Ω mắc song song, rồi nối tiếp với 4 Ω, đặt vào nguồn 24 V. Tìm dòng qua điện trở 3 Ω.
5. (Tính) Ấm điện 1.2 kW đun nước trong 5 phút. Điện năng tiêu thụ là bao nhiêu kJ, bao nhiêu kWh?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| オームの法則 | オームのほうそく | định luật Ohm |
| キルヒホッフの電流則 | キルヒホッフのでんりゅうそく | định luật Kirchhoff về dòng (KCL) |
| キルヒホッフの電圧則 | キルヒホッフのでんあつそく | định luật Kirchhoff về áp (KVL) |
| 合成抵抗 | ごうせいていこう | điện trở tương đương |
| 直列 / 並列 | ちょくれつ / へいれつ | nối tiếp / song song |
| 分圧 / 分流 | ぶんあつ / ぶんりゅう | chia áp / chia dòng |
| 消費電力 | しょうひでんりょく | công suất tiêu thụ |
| ジュール熱 | ジュールねつ | nhiệt Joule |
| 電力量 | でんりょくりょう | điện năng |

## 8. Lên 2種/1種

Mạch có nhiều nhánh, ở 2種/1種 học thêm các công cụ sau:
- viết KCL, KVL và định luật Ohm thành hệ ma trận, giải bằng phương pháp dòng vòng hoặc thế nút. Dòng vòng đã có ở 3種 ([[sach:RIRON_JP:129]]);
- định lý Thévenin–Norton;
- mạng hai cửa (四端子定数), cũng là nền để học đường dây truyền tải trong 電力.

Tất cả vẫn chỉ là KCL + KVL + Ohm, được viết gọn lại.

## Đáp án tự kiểm

```calc
P_den = 100*(50/100)**2  #= 25
Rss = 6*3/(6+3)          #= 2
Rt = Rss + 4             #= 6
It = 24/Rt               #= 4
Vss = It*Rss             #= 8
I_3ohm = Vss/3           #= 2.667
W_kJ = 1.2e3*5*60/1e3    #= 360
W_kWh = 1.2*5/60         #= 0.1
```

1. KCL là bảo toàn điện tích. KVL là bảo toàn năng lượng: điện thế là năng lượng trên mỗi coulomb, nên đi một vòng quay về điểm cũ thì thế năng không đổi.
2. Nối tiếp: các điện trở có cùng I, nên $P = I^2R$ tăng theo R. Song song: các điện trở có cùng V, nên $P = V^2/R$ giảm khi R tăng.
3. Giữ R không đổi, P tỉ lệ với V² nên công suất của đèn còn {{P_den}} W.
4. Dòng qua điện trở 3 Ω là {{I_3ohm:.3f}} A.
5. Điện năng là {{W_kJ}} kJ = {{W_kWh}} kWh.
