---
id: KIKAI-3-4
tieu_de: Đặc tính động cơ một chiều
ja: 直流電動機の特性
sach: KIKAI_JP 142-151
can_truoc: KIKAI-3-1
goc: GOC-02, GOC-05, GOC-09
muc: A
---

## 1. Ý chính

Động cơ một chiều là máy phát chạy ngược. Điện áp đặt vào tạo ra dòng, dòng trong từ trường sinh ra lực quay. Nhưng cuộn đang quay lại sinh ra một điện áp chống lại nguồn, gọi là sức phản điện động. Vì vậy tốc độ phụ thuộc vào điện áp, dòng và từ thông, còn mômen chỉ phụ thuộc vào từ thông và dòng ứng.

## 2. Suy ra từ gốc

1. **Sức phản điện động.** Theo [[KIKAI-3-1]], sức điện động của cuộn ứng là $E = K_v\Phi N$, với $K_v = \dfrac{pz}{60a}$ chỉ phụ thuộc cấu tạo máy. Đây là $e = Blv$ ([[GOC-04]]) cộng trên mọi thanh dẫn. Theo định luật Lenz ([[GOC-04]]), điện áp này chống lại nguyên nhân sinh ra nó, tức chống lại dòng cấp vào.
2. **Phương trình mạch.** Cuộn ứng gồm nguồn V, điện trở $R_a$ và sức phản điện động E mắc ngược chiều nguồn. Định luật Kirchhoff về điện áp ([[GOC-02]]) cho:
$$V = E + I_aR_a$$

   ![Mạch máy một chiều: động cơ và máy phát kích từ song song, động cơ nối tiếp](hinh/mach_dc.svg)

   Nhìn mạch: vòng kín qua $R_a$ và E cho $V = E + R_aI_a$; nút tại nhánh kích từ cho $I = I_a + I_f$.
3. **Suy ra N.** Thay $E = K_v\Phi N$ rồi giải theo N:
$$N = \frac{V - I_aR_a}{K_v\Phi}\qquad(3\cdot8)$$
   - Tải tăng làm $I_a$ tăng, sụt áp $I_aR_a$ tăng, nên N giảm nhẹ.
   - Giảm Φ thì N tăng.
4. **Suy ra T.** Nhân phương trình mạch với $I_a$: $VI_a = EI_a + I_a^2R_a$. Công suất điện vào trừ tổn hao đồng ([[GOC-02]]) còn $P = EI_a$, chính là công suất cơ, và theo [[GOC-09]] $P = EI_a = \omega T$ (3・7) với $\omega = 2\pi N/60$. Thay $E = K_v\Phi N$ vào:
$$T = \frac{P}{\omega} = \frac{K_v\Phi N\cdot I_a}{2\pi N/60} = K_t\Phi I_a,\qquad K_t = \frac{pz}{2\pi a}\qquad(3\cdot6)$$
   - N bị triệt tiêu. Tốc độ tăng làm E và P tăng cùng tỉ lệ, nhưng ω cũng tăng cùng tỉ lệ. Mômen chỉ đổi khi Φ hoặc $I_a$ đổi.
5. **Các cách nối kích từ** (図3・30, 図3・31).
   - **Kích từ song song hoặc kích từ độc lập (分巻, 他励):** Φ gần như không đổi, nên $T \propto I_a$ và N gần như không đổi khi tải thay đổi.
   - **Kích từ nối tiếp (直巻):** dòng kích từ chính là $I_a$, và khi chưa bão hòa $\Phi = kI_a$. Khi đó $T \propto I_a^2$ và $N \approx V/(K_vkI_a) \propto 1/I_a$, nên $T \propto 1/N^2$. Mômen khởi động lớn, tốc độ đổi mạnh theo tải (変速度電動機): dùng cho tàu điện, cần cẩu.
   - **Kích từ hỗn hợp (複巻):** có cả hai cuộn. 和動複巻 (từ thông hai cuộn cộng nhau) có đặc tính nằm giữa hai loại trên, không tải vẫn an toàn; dùng cho máy nâng, máy công cụ, thang máy. 差動複巻 (trừ nhau) có tải thì Φ giảm, N tăng, chạy không ổn định nên không dùng.
6. **Độ biến thiên tốc độ (速度変動率).** So tốc độ không tải $N_0$ với tốc độ định mức $N_n$:
$$\varepsilon = \dfrac{N_0 - N_n}{N_n}\times 100\,\%\qquad(3\cdot9)$$
   Điện trở $R_a$ càng lớn thì ε càng lớn ([[sach:KIKAI_JP:145]]).

## 3. Hình dung

Động cơ tự cân bằng: quay càng nhanh thì $E$ càng lớn, phần điện áp còn lại đẩy dòng $V - E$ càng nhỏ, nên $I_a$ và mômen tự giảm. Nó tăng tốc đến khi mômen vừa bằng mômen tải. Tải nặng thêm thì máy chậm lại một chút, $E$ giảm, $I_a$ tăng đủ để kéo tải. Xem mạch ở 図3・24 ([[sach:KIKAI_JP:143]]).

## 4. Ví dụ mẫu

**Ví dụ 1 (tốc độ và mômen).** Động cơ kích từ song song 200 V, $R_a$ = 0.25 Ω, $K_v\Phi$ = 0.13, dòng ứng 40 A.

```calc
V1 = 200
Ra1 = 0.25
Kv1 = 0.13
Ia1 = 40
dV1 = Ia1*Ra1          #= 10
pct1 = dV1/V1*100      #= 5
E1 = V1 - dV1          #= 190
N1 = E1/Kv1            #= 1461.5
Pe1 = E1*Ia1           #= 7600
w1 = 2*pi*N1/60        #= 153.05
T1 = Pe1/w1            #= 49.66
Kt1 = 60/(2*pi)*Kv1    #= 1.2414
T1b = Kt1*Ia1          #= 49.66
Ia2 = 5
N01 = (V1 - Ia2*Ra1)/Kv1  #= 1528.8
eps1 = (N01 - N1)/N1*100  #= 4.6
```

- Sụt áp trên $R_a$ là {{dV1:.0f}} V ({{pct1:.0f}} %). $E$ = {{E1:.0f}} V, $N$ = {{N1:.1f}} min⁻¹.
- Mômen $K_t\Phi I_a$ = {{T1b:.2f}} N·m, trùng với $P/\omega$ = {{T1:.2f}} N·m.
- Khi dòng còn 5 A, $N_0$ = {{N01:.1f}} min⁻¹, độ biến thiên {{eps1:.1f}} %.

**Ví dụ 2 (động cơ nối tiếp).** Động cơ nối tiếp 200 V, $R_a + R_f$ = 0.3 Ω, chưa bão hòa, $K_v\Phi = 0.0045\,I_a$.

```calc
V2 = 200
R2 = 0.3
c2 = 0.0045
Ib2 = 50
F2b = c2*Ib2                  #= 0.225
N2b = (V2 - Ib2*R2)/F2b       #= 822.2
T2b = 60/(2*pi)*F2b*Ib2       #= 107.4
Ic2 = 25
F2c = c2*Ic2                  #= 0.1125
N2c = (V2 - Ic2*R2)/F2c       #= 1711.1
T2c = 60/(2*pi)*F2c*Ic2       #= 26.86
rN2 = N2c/N2b                 #= 2.08
rT2 = T2c/T2b                 #= 0.25
Id2 = 5
N2d = (V2 - Id2*R2)/(c2*Id2)  #= 8822
```

- Dòng ứng giảm còn một nửa thì tốc độ tăng {{rN2:.2f}} lần, còn mômen chỉ còn {{rT2:.2f}} lần. Đúng với $T \propto I_a^2$, $N \propto 1/I_a$.
- Khi gần không tải ($I_a$ = 5 A), N ≈ {{N2d:.0f}} min⁻¹. Đó là lý do không được chạy không tải (例題11).

Sau khi đọc sách, tự làm 例題11–17 [[sach:KIKAI_JP:147]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** viết $V = E - I_aR_a$ như máy phát. Với động cơ, đúng là $V = E + I_aR_a$.

> **Bẫy:** nghĩ rằng tốc độ tăng thì mômen tăng. Sai: N đã triệt tiêu trong $T = K_t\Phi I_a$.

> **Bẫy:** tính $\omega = 2\pi N$ mà quên chia 60. Với N tính bằng min⁻¹ thì $\omega = 2\pi N/60$.

> **Nhớ:** động cơ kích từ nối tiếp không được chạy không tải, cũng không được kéo tải bằng dây đai (ベルトがけ運転: dây tuột là thành không tải), vì dòng nhỏ làm từ thông nhỏ và tốc độ vọt rất cao. Phải nối thẳng trục hoặc qua bánh răng (例題11).

## 6. Tự kiểm

1. Vì sao cuộn ứng quay lại sinh ra sức phản điện động chống lại điện áp đặt vào?
2. Vì sao mômen không phụ thuộc trực tiếp vào tốc độ N, dù $P = EI_a$ tỉ lệ với N?
3. Vì sao động cơ kích từ song song có tốc độ gần không đổi, còn động cơ nối tiếp thì tốc độ đổi mạnh theo tải?
4. (Tính) Động cơ kích từ song song 220 V, $R_a$ = 0.1 Ω, dòng ứng 50 A, $K_v\Phi$ = 0.14. Tìm tốc độ N và mômen T.
5. (Tính) Động cơ kích từ song song 220 V, $R_a$ = 0.2 Ω, chạy 1500 min⁻¹ với dòng ứng 50 A. Tải tăng làm dòng ứng lên 80 A, Φ không đổi. Tìm tốc độ mới.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 逆起電力 | ぎゃくきでんりょく | sức phản điện động $E$ |
| 他励 | たれい | kích từ độc lập |
| 複巻 (和動・差動) | ふくまき (かどう・さどう) | kích từ hỗn hợp (cộng, trừ từ thông) |
| 分巻 | ぶんまき | kích từ song song |
| 直巻 | ちょくまき | nối tiếp (kích từ nối tiếp) |
| 速度変動率 | そくどへんどうりつ | độ biến thiên tốc độ $\varepsilon$ |
| トルク定数 | トルクていすう | hằng số mômen $K_t$ |
| 銅損 | どうそん | tổn hao đồng |

## 8. Lên 2種/1種

- **2種:** đặc tính khi từ hóa có bão hòa ($\Phi$ không còn tỉ lệ với dòng kích từ), đọc $\Phi$ trên đường cong từ hóa.
- **2種/1種:** phương trình chuyển động $J\,d\omega/dt = T - T_L$ để tính quá trình khởi động và hãm; điều khiển tốc độ bằng bộ băm điện áp (チョッパ) dựa trên chính (3・8).

## Đáp án tự kiểm

1. Theo định luật Lenz ([[GOC-04]]), điện áp ngược chống lại nguồn: tốc độ tăng thì dòng tự giảm.
2. Cả $P = EI_a$ và $\omega$ đều tỉ lệ với N, nên $P/\omega$ không phụ thuộc N ([[GOC-09]]).
3. Kích từ song song: Φ không đổi, N gần không đổi. Nối tiếp: N ∝ 1/$I_a$.

```calc
Ia4 = 50
Ra4 = 0.1
F4 = 0.14
E4 = 220 - Ia4*Ra4            #= 215
N4 = E4/F4                    #= 1535.7
T4 = 60/(2*pi)*F4*Ia4         #= 66.84
E5 = 220 - 50*0.2             #= 210
E5b = 220 - 80*0.2            #= 204
N5 = 1500*E5b/E5              #= 1457.1
```

4. Sức phản điện động E = {{E4:.0f}} V, tốc độ N = {{N4:.1f}} min⁻¹, mômen T = {{T4:.2f}} N·m.
5. Φ không đổi nên N tỉ lệ với $E$. $E$ giảm từ {{E5:.0f}} V còn {{E5b:.0f}} V, nên N = 1500 × {{E5b:.0f}}/{{E5:.0f}} = {{N5:.0f}} min⁻¹.
