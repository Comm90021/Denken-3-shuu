---
id: KIKAI-4-2
tieu_de: Trở kháng đồng bộ, góc tải và công suất
ja: 同期インピーダンスと負荷角,出力
sach: KIKAI_JP 168-174
can_truoc: KIKAI-4-1, GOC-07
goc: GOC-06, GOC-07
muc: A
---

## 1. Ý chính

Mỗi pha của máy phát đồng bộ giống một nguồn sức điện động E nối tiếp với một trở kháng đồng bộ. Điện áp đầu cực V là E trừ đi sụt áp trên trở kháng đó. Góc giữa E và V gọi là góc tải δ. Công suất phụ thuộc vào δ: δ càng lớn thì công suất càng lớn, đến δ = 90° thì đạt cực đại.

## 2. Suy ra từ gốc

1. **Điện kháng đồng bộ.** Dòng phần ứng sinh ra hai loại từ thông: một phần tản, chỉ móc qua chính cuộn dây phần ứng, và phần phản ứng phần ứng ([[KIKAI-4-1]]). Cả hai đều được mạch điện coi là điện kháng, gọi chung là điện kháng đồng bộ $X_s$ (同期リアクタンス). Điện trở cuộn phần ứng $r_a$ nhỏ hơn $X_s$ nhiều lần, nên bài này bỏ qua $r_a$ ([[sach:KIKAI_JP:169]]).
2. **Phương trình điện áp.** Sức điện động E do từ trường rôto sinh ra ([[KIKAI-4-1]]). Sụt áp $jX_s\dot I$ vuông pha với dòng I. Vì vậy, với máy phát:
$$\dot E = \dot V + jX_s\dot I \qquad\text{(mạch tương đương và đồ thị vectơ, 図4・10)}$$

   ![Máy đồng bộ một pha: mạch và giản đồ vectơ](hinh/mach_db.svg)

   Nhìn mạch: E nối tiếp $jX_s$ rồi tới đầu cực V.
3. **Tách thành phần.** Chọn V làm gốc. Gọi θ là góc dòng chậm pha so với V. Khi đó $jX_s\dot I$ có hai thành phần:
   - cùng phương V: $X_sI\sin\theta$;
   - vuông góc với V: $X_sI\cos\theta$.

   Thành phần vuông góc chính là $E\sin\delta$ (vì E lệch V một góc δ). Nên
$$X_sI\cos\theta = E\sin\delta$$
   Và tổng theo phương V cho
$$E\cos\delta = V + X_sI\sin\theta$$
   Từ đó ta có độ lớn và góc tải:
$$E = \sqrt{(V + X_sI\sin\theta)^2 + (X_sI\cos\theta)^2},\qquad \delta = \tan^{-1}\frac{X_sI\cos\theta}{V + X_sI\sin\theta}\qquad(4\text{・}3),(4\text{・}4)$$
4. **Công suất một pha.** $P_1 = VI\cos\theta$. Thay $I\cos\theta = E\sin\delta/X_s$ từ bước 3:
$$P_1 = \frac{VE}{X_s}\sin\delta\qquad(4\text{・}5)$$
   Ba pha thì nhân 3, với V và E là điện áp **pha**:
$$P_3 = \frac{3VE}{X_s}\sin\delta\qquad\text{(điện áp pha)}$$
   Đổi sang điện áp **dây** $V_l = \sqrt3 V$, $E_l = \sqrt3E$ thì $3VE = V_lE_l$, nên
$$P_3 = \frac{V_lE_l}{X_s}\sin\delta\qquad\text{(điện áp dây, không có hệ số 3)}\qquad(4\text{・}6)$$
   Hai công thức cho cùng kết quả. Khi dùng, phải ghi rõ đang dùng điện áp pha hay điện áp dây ([[GOC-08]]).
5. **Công suất cực đại.** Vì $\sin\delta \le 1$, công suất lớn nhất khi δ = 90°:
$$P_{max} = \frac{3VE}{X_s}\quad\text{(điện áp pha)}$$
   Khi δ vượt 90°, công suất giảm trong khi máy vẫn được kéo bởi động cơ sơ cấp, nên máy tăng tốc và mất đồng bộ (同期はずれ) ([[sach:KIKAI_JP:171]]).

## 3. Hình dung

Coi $X_s$ như một lò xo nối giữa nguồn E và điểm đấu tải V. Khi E lệch so với V một góc δ, lò xo bị kéo và truyền lực từ E sang V. Lệch càng nhiều thì lực càng lớn, đến 90° thì lực lớn nhất. Nếu lệch quá 90° thì lực giảm, máy không còn giữ được nhịp với lưới nữa.

Nên xem 図4・10 ([[sach:KIKAI_JP:169]]) và 図4・12 ([[sach:KIKAI_JP:171]]).

## 4. Ví dụ mẫu

**Ví dụ 1.** Máy phát đồng bộ 3 pha, đấu Y, điện áp dây 11 kV, $X_s$ = 8 Ω/pha. Sức điện động pha E = 7500 V, góc tải δ = 25°. Tìm công suất ba pha, dòng điện và hệ số công suất.

```calc
Vl = 11000
Xs = 8
E1 = 7500
delta = radians(25)
V1 = Vl/sqrt(3)                  #= 6350.85
P3 = 3*V1*E1*sin(delta)/Xs       #= 7.5487e6
El = sqrt(3)*E1                  #= 12990
P3b = Vl*El*sin(delta)/Xs        #= 7.5487e6
Icos = E1*sin(delta)/Xs          #= 396.2
Isin = (E1*cos(delta) - V1)/Xs   #= 55.81
I1 = sqrt(Icos**2 + Isin**2)     #= 400.1
pf = Icos/I1                     #= 0.9902
```

- Công suất ba pha {{P3/1e6:.2f}} MW, tính bằng điện áp pha. Tính bằng điện áp dây cho {{P3b/1e6:.2f}} MW: cùng kết quả.
- Dòng $I$ = {{I1:.1f}} A, $\cos\theta$ = {{pf:.4f}} (chậm pha). Máy đang phát công suất tác dụng với hệ số công suất gần 1.

**Ví dụ 2.** Cùng máy ở ví dụ 1 (E = 7500 V/pha, $X_s$ = 8 Ω). Tìm công suất cực đại và tỉ số dự trữ so với công suất đang phát.

```calc
Pmax = 3*V1*E1/Xs                #= 1.7862e7
dtr = Pmax/P3                    #= 2.3664
```

- $P_{max}$ = {{Pmax/1e6:.2f}} MW. Công suất đang phát bằng {{100/dtr:.1f}} % công suất cực đại, nên còn dự trữ {{dtr:.2f}} lần trước khi mất đồng bộ.

Sau khi đọc sách, tự làm 例題2–7 [[sach:KIKAI_JP:168]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** dùng công thức $3VE\sin\delta/X_s$ với điện áp dây. Với điện áp dây phải dùng $V_lE_l\sin\delta/X_s$, không có số 3.

> **Bẫy:** coi δ là góc giữa I và V. δ là góc giữa E và V (góc tải). Góc giữa I và V là θ (góc hệ số công suất).

> **Bẫy:** viết $X_sI\cos\theta = E\cos\delta$. Đúng là $X_sI\cos\theta = E\sin\delta$, vì đó là thành phần vuông góc với V.

> **Nhớ:** kích từ không đổi thì E không đổi; tải tăng thì δ tăng để $P = 3VE\sin\delta/X_s$ tăng theo. Muốn máy phát nhiều công suất hơn thì phải tăng công suất cơ đưa vào (mở thêm van tua-bin), không phải tăng kích từ.

## 6. Tự kiểm

1. Vì sao có thể bỏ qua điện trở phần ứng $r_a$ khi tính công suất?
2. Vì sao δ tăng thì công suất tăng, nhưng khi δ vượt 90° thì công suất giảm?
3. Khi tải tăng với kích từ không đổi, vì sao góc tải δ tăng còn E không đổi?
4. (Tính) Máy phát 3 pha đấu Y, điện áp dây 6600 V, $X_s$ = 6 Ω/pha, sức điện động pha E = 4400 V, góc tải δ = 30°. Tìm công suất ba pha.
5. (Tính) Máy phát đấu Y, điện áp dây 6600 V, $X_s$ = 6 Ω/pha, sức điện động pha E = 4400 V, công suất ba pha 3 MW. Tìm góc tải δ, dòng điện I và hệ số công suất.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 同期インピーダンス | どうきインピーダンス | trở kháng đồng bộ (điện trở $r_a$ + $jX_s$) |
| 同期リアクタンス | どうきリアクタンス | điện kháng đồng bộ $X_s$ |
| 負荷角 / 内部相差角 | ふかかく / ないぶそうさかく | góc tải δ (góc giữa E và V) |
| 漏れリアクタンス | もれリアクタンス | điện kháng tản phần ứng |
| 電機子反作用 | でんきしはんさよう | phản ứng phần ứng |
| 電機子巻線抵抗 | でんきしまきせんていこう | điện trở cuộn phần ứng $r_a$ |
| 力率角 | りきりつかく | góc hệ số công suất θ |
| 出力 | しゅつりょく | công suất ra của máy |
| 同期はずれ | どうきはずれ | mất đồng bộ |
| 星形 | ほしがた | đấu Y |
| 等価回路 | とうかかいろ | mạch tương đương |

## 8. Lên 2種/1種

- **2種:** máy cực lồi (突極形) có $X_d \ne X_q$, công suất có thêm số hạng $\sin2\delta$ (mômen từ trở, リラクタンストルク): $P = \dfrac{VE}{X_d}\sin\delta + \dfrac{V^2}{2}\left(\dfrac{1}{X_q} - \dfrac{1}{X_d}\right)\sin2\delta$.
- **2種/1種:** đường cong $P$–δ là nền của ổn định quá độ (過渡安定度), xét bằng phương pháp diện tích bằng nhau (等面積法).

## Đáp án tự kiểm

1. Sụt áp trên $r_a$ nhỏ hơn nhiều so với trên $X_s$, nên ảnh hưởng đến công suất rất ít. Tổn hao đồng trên $r_a$ cũng nhỏ.
2. Công suất theo $\sin\delta$, tăng khi δ tăng đến 90°. Vượt quá 90° thì $\sin\delta$ giảm, nên công suất giảm.
3. Kích từ không đổi nên E không đổi. Khi tải tăng, công suất $P = 3VE\sin\delta/X_s$ tăng, nên $\sin\delta$ phải tăng, tức δ tăng.
4. Công suất ba pha:

```calc
Vl4 = 6600
Xs4 = 6
E4 = 4400
V4 = Vl4/sqrt(3)                  #= 3810.51
P4 = 3*V4*E4*sin(radians(30))/Xs4 #= 4.1916e6
```

   Công suất ba pha {{P4/1e6:.2f}} MW.

5. Dùng lại số của câu 4:

```calc
P5 = 3e6
delta5 = asin(P5*Xs4/(3*V4*E4))   #= 0.36602
delta5d = degrees(delta5)         #= 20.97
Ic5 = E4*sin(delta5)/Xs4          #= 262.5
Is5 = (E4*cos(delta5) - V4)/Xs4   #= 49.7
I5 = sqrt(Ic5**2 + Is5**2)        #= 267.2
pf5 = Ic5/I5                      #= 0.9824
```

   Góc tải δ = {{delta5d:.2f}}°, dòng I = {{I5:.1f}} A, hệ số công suất {{pf5:.3f}} (chậm pha).
