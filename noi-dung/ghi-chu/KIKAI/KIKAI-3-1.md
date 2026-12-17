---
id: KIKAI-3-1
tieu_de: Máy điện một chiều: cấu tạo và sức điện động
ja: 直流機の構造と誘導起電力
sach: KIKAI_JP 122-126
can_truoc: GOC-04, GOC-05
goc: GOC-04, GOC-05
muc: A
---

## 1. Ý chính

Máy một chiều dùng cùng nguyên lý với máy phát xoay chiều: thanh dẫn quét qua từ trường thì sinh sức điện động. Mỗi thanh dẫn lần lượt đi qua cực N rồi cực S nên sức điện động của nó là xoay chiều; cổ góp (整流子) đảo đầu nối mỗi nửa vòng để chổi than lấy ra điện một chiều. Sức điện động phụ thuộc số cực, từ thông mỗi cực, tốc độ và số thanh dẫn.

## 2. Suy ra từ gốc

1. **Vận tốc thanh dẫn.** Phần ứng có đường kính $D$ (m) và quay $N$ vòng/phút. Một điểm trên chu vi đi được $\pi D$ trong một vòng, nên vận tốc là $v = \dfrac{\pi DN}{60}$ (m/s).
2. **Mật độ từ thông.** Máy có $p$ cực, mỗi cực có từ thông $\Phi$, nên tổng từ thông đi vào phần ứng là $p\Phi$. Mặt khe hở có diện tích $\pi Dl$ ($l$ là chiều dài lõi). Mật độ từ thông trung bình là $B = \dfrac{p\Phi}{\pi Dl}$.
3. **Sức điện động một thanh dẫn.** Theo [[GOC-04]], thanh dài $l$ chuyển động vuông góc với $B$ với vận tốc $v$ thì sinh $e = Blv$. Thay $B$ và $v$ vào:
$$e = \frac{p\Phi}{\pi Dl}\cdot l\cdot\frac{\pi DN}{60} = \frac{p\Phi N}{60}\qquad(3\cdot1)$$
   Chiều dài $l$ và đường kính $D$ triệt tiêu. Một thanh dẫn chỉ phụ thuộc $\Phi$, $p$ và $N$.
4. **Cộng các thanh dẫn.** Có $z$ thanh dẫn chia thành $a$ mạch nhánh song song. Mỗi mạch có $z/a$ thanh nối tiếp, và sức điện động của các thanh nối tiếp cộng dồn. Các mạch song song có cùng điện áp, nên không cộng thêm:
$$E = \frac{z}{a}\cdot\frac{p\Phi N}{60} = \frac{pz}{60a}\,\Phi N\qquad(3\cdot2)$$
   Sách gọi $K_v = \dfrac{pz}{60a}$ là 電圧定数, nên $E = K_v\Phi N$.
5. **Số mạch $a$ phụ thuộc kiểu quấn** (図3・4).
   - Quấn xếp (重ね巻): $a = p$, mỗi cực một mạch nhánh, số chổi bằng số cực. Thay vào (3・2): $E = \dfrac{z}{60}\Phi N$, $p$ triệt tiêu.
   - Quấn sóng (波巻): $a = 2$ với mọi số cực, chỉ cần một cặp chổi. Thay vào: $E = \dfrac{pz}{120}\Phi N$.
6. **Dòng phần ứng.** Mỗi mạch nhánh mang dòng $I_c$ chạy qua các thanh nối tiếp của nó; có $a$ mạch song song nên $I_a = aI_c$. Công suất $EI_a = \dfrac{z}{a}e\cdot aI_c = z\,e\,I_c$ không phụ thuộc $a$: kiểu quấn chỉ chia cùng một công suất thành áp và dòng khác nhau. Vì vậy quấn xếp ($a$ lớn) hợp máy điện áp thấp, dòng lớn; quấn sóng hợp máy điện áp cao, dòng nhỏ.

## 3. Hình dung

Cổ góp giống một công tắc xoay đảo đầu nối của mỗi thanh dẫn sau mỗi nửa vòng. Dòng trong thanh dẫn đổi chiều theo vị trí, nhưng chổi luôn tiếp xúc với phía có dòng cùng chiều, nên chổi lấy ra dòng một chiều. Xem cấu tạo ở 図3・1 [[sach:KIKAI_JP:122]] và nguyên lý ở 図3・3 [[sach:KIKAI_JP:124]].

![Mặt cắt máy điện một chiều: gông từ, cực chính, cực phụ, phần ứng, cổ góp, chổi than](hinh/cau_tao_dc.svg)

## 4. Ví dụ mẫu

**Ví dụ 1 (quấn xếp và quấn sóng).** Máy 6 cực, $z$ = 360 thanh dẫn, $\Phi$ = 0.02 Wb, $N$ = 1200 min⁻¹. Tính sức điện động với quấn xếp và với quấn sóng.

```calc
p = 6
z = 360
Phi = 0.02
N = 1200
a = p                      #= 6
E1 = p*z*Phi*N/(60*a)      #= 144
a2 = 2
E2 = p*z*Phi*N/(60*a2)     #= 432
```

- Quấn xếp ($a$ = 6): $E$ = {{E1:.0f}} V.
- Quấn sóng ($a$ = 2): $E$ = {{E2:.0f}} V. Cùng máy, cùng $\Phi$ và $N$, nhưng quấn sóng cho điện áp gấp 3 lần vì số mạch nhánh giảm từ 6 xuống 2.

**Ví dụ 2 (từ thông khe hở và sức điện động một thanh dẫn).** Máy 4 cực, $D$ = 0.3 m, $l$ = 0.2 m, $\Phi$ = 0.03 Wb, $N$ = 1500 min⁻¹. Tính $B$, $v$ và sức điện động của một thanh dẫn.

```calc
p = 4
Phi = 0.03
N = 1500
D = 0.3
l = 0.2
B = p*Phi/(pi*D*l)        #= 0.63662
v = pi*D*N/60             #= 23.562
e1 = B*l*v                #= 3.0
chk = p*Phi*N/60          #= 3.0
```

- Mật độ từ thông trung bình $B$ = {{B:.3f}} T, vận tốc chu vi $v$ = {{v:.1f}} m/s.
- Sức điện động một thanh dẫn $e$ = {{e1:.2f}} V. Kiểm bằng (3・1): $p\Phi N/60$ = {{chk:.2f}} V, khớp.

**Ví dụ 3 (tìm từ thông cần thiết).** Máy 4 cực, quấn sóng, $z$ = 200 thanh dẫn, $N$ = 1500 min⁻¹. Cần $E$ = 220 V. Tìm $\Phi$.

```calc
p = 4
E3 = 220
N3 = 1500
z3 = 200
a3 = 2
Phi = 60*a3*E3/(p*z3*N3)  #= 0.022
```

- Từ thông cần là $\Phi$ = {{Phi:.3f}} Wb.

Sau khi đọc sách, tự làm 例題1–2 [[sach:KIKAI_JP:125]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** quấn xếp có $a = p$, quấn sóng có $a = 2$. Không được dùng $a = p$ cho mọi máy.

> **Bẫy:** lấy $z$ làm số thanh nối tiếp. $z$ là tổng số thanh dẫn; số thanh nối tiếp trong một mạch là $z/a$.

> **Bẫy:** 均圧結線 (nối cân bằng) cần cho **quấn xếp**: nhiều mạch song song, sức điện động các mạch lệch nhau một chút sẽ gây tia lửa ở chổi. Quấn sóng không cần (例題2 bẫy đúng chỗ này).

> **Nhớ:** máy phát dùng quy tắc bàn tay phải để tìm chiều $e$; quy tắc bàn tay trái dùng cho lực (xem [[GOC-05]]).

## 6. Tự kiểm

1. Vì sao cổ góp cần thiết để lấy dòng một chiều từ cuộn dây quay, trong khi cuộn dây tự sinh điện áp xoay chiều?
2. Vì sao với cùng $\Phi$, $N$ và $z$, quấn sóng cho điện áp lớn hơn quấn xếp khi số cực lớn hơn 2?
3. Vì sao sức điện động không phụ thuộc chiều dài lõi $l$ khi $\Phi$ và $N$ đã cho?
4. (Tính) Máy phát quấn xếp 6 cực có 240 cuộn dây; mỗi cuộn sinh trung bình 1.5 V và chịu dòng tối đa 8 A. Tìm số mạch song song, số chổi, điện áp phần ứng và dòng phần ứng lớn nhất.
5. (Tính) Máy 6 cực, quấn sóng, $z$ = 600 thanh dẫn, $N$ = 1000 min⁻¹, cần $E$ = 300 V. Tìm $\Phi$.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 直流機 | ちょくりゅうき | máy điện một chiều |
| 界磁 | かいじ | phần cảm, tạo từ trường |
| 電機子 | でんきし | phần ứng, cuộn dây quay |
| 整流子 | せいりゅうし | cổ góp |
| ブラシ | ブラシ | chổi than |
| 重ね巻 | かさねまき | quấn xếp, $a = p$ |
| 波巻 | なみまき | quấn sóng, $a = 2$ |
| 電圧定数 | でんあつていすう | hằng số điện áp $K_v = pz/(60a)$ |
| 誘導起電力 | ゆうどうきでんりょく | sức điện động cảm ứng |
| 均圧結線 | きんあつけっせん | nối cân bằng điện áp giữa các mạch nhánh |

## 8. Lên 2種/1種

- **2種:** công thức vẫn là $E = K_v\Phi N$, nhưng $\Phi$ không còn là hằng số: phải đọc $\Phi$ (hay $E$) trên đường cong từ hóa và tính đến phản ứng phần ứng làm giảm $\Phi$.
- **2種/1種 (記述):** từ $E = K\Phi\omega$ và $T = K\Phi I_a$ (cùng một hằng số $K$, xem [[KIKAI-3-4]]) chứng minh $EI_a = T\omega$: công suất điện bằng công suất cơ. Đây là nền cho bài điều khiển động cơ một chiều bằng điện tử công suất.

## Đáp án tự kiểm

1. Mỗi thanh dẫn đổi cực khi quay qua cực N và cực S nên dòng trong cuộn xoay chiều. Cổ góp đảo đầu nối mỗi nửa vòng, nên chổi đứng yên luôn tiếp xúc với phía có cùng chiều dòng và lấy ra dòng một chiều.
2. Quấn sóng có $a = 2$, quấn xếp có $a = p$, nên tỉ số điện áp là $E_{sóng}/E_{xếp} = p/2$. Với $p$ > 2 thì quấn sóng cho điện áp lớn hơn, như Ví dụ 1 ({{E2:.0f}} V so với {{E1:.0f}} V).
3. Trong (3・1), $l$ xuất hiện ở $B$ dưới dạng $1/l$ và ở $e = Blv$ dưới dạng $l$, nên hai $l$ triệt tiêu. Khi $\Phi$ và $N$ đã cho, $E$ không đổi theo $l$.

```calc
a4 = 6
V4 = 240/a4*1.5               #= 60
I4 = a4*8                     #= 48
p5 = 6
z5 = 600
N5 = 1000
E5 = 300
Phi5 = 60*2*E5/(p5*z5*N5)     #= 0.01
```

4. Quấn xếp nên $a$ = số cực = 6 mạch song song, và có 6 chổi. Mỗi mạch có 240/6 = 40 cuộn nối tiếp nên điện áp phần ứng là {{V4:.0f}} V; dòng phần ứng lớn nhất là 6 × 8 = {{I4:.0f}} A.
5. Từ thông $\Phi$ = {{Phi5:.2f}} Wb.
