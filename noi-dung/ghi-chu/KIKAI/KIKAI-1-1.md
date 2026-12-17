---
id: KIKAI-1-1
tieu_de: Máy biến áp: cấu tạo và mạch tương đương
ja: 変圧器の構造と等価回路
sach: KIKAI_JP 29-36
can_truoc: GOC-03, GOC-04, GOC-06
goc: GOC-03, GOC-04, GOC-06
muc: A
---

## 1. Ý chính

Máy biến áp là hai cuộn dây quấn chung một lõi sắt, và **một từ thông chung Φ móc qua cả hai cuộn**. Từ đó suy ra ba điều:
- Điện áp tỉ lệ với số vòng: $E_1/E_2 = N_1/N_2 = a$.
- Dòng tải tỉ lệ **nghịch** với số vòng: $I_1/I_2 = 1/a$, khi bỏ qua dòng kích từ.
- Công suất đi qua giữ nguyên ở máy lý tưởng.

Mạch tương đương và công thức quy đổi sau này là hệ quả của ba điều trên.

![Cấu tạo máy biến áp: kiểu lõi trụ (内鉄形) và kiểu bọc (外鉄形)](hinh/cau_tao_mba.svg)

Cả hai kiểu lõi đều cho một từ thông chung Φ khép vòng trong lõi thép và móc qua cả hai cuộn.

## 2. Suy ra từ gốc

1. **Điện áp.** Theo [[GOC-04]], mỗi cuộn sinh ra $E = 4.44\,fN\Phi_m$. Hai cuộn có cùng f và cùng Φm, nên
$$\frac{E_1}{E_2} = \frac{N_1}{N_2} = a \quad\text{(tỉ số vòng dây 巻数比, } a = \text{sơ cấp/thứ cấp)}$$
2. **Từ thông do nguồn quyết định.** Cũng theo [[GOC-04]], $\Phi_m = E_1/(4.44\,fN_1)$. Khi sụt áp trên dây quấn nhỏ, $E_1 \approx V_1$. Vì vậy V1 và f giữ nguyên thì Φm gần như không đổi, **bất kể tải nặng hay nhẹ**.
3. **Dòng điện.** Dòng I2 tạo sức từ động $N_2I_2$ muốn làm Φ đổi. Φ gần như không đổi (bước 2), nên cuộn sơ cấp hút thêm dòng để bù. Bỏ qua $I_0$ trước ([[GOC-03]]):
$$N_1I_1 = N_2I_2 \;\Rightarrow\; \frac{I_1}{I_2} = \frac{N_2}{N_1} = \frac1a$$
Với máy thật, $\dot I_1 = \dot I_0 + \dot I_2'$ với $I_2' = I_2/a$. Khi không tải, $I_1 = I_0$.
4. **Công suất.** $E_1I_1 = (aE_2)(I_2/a) = E_2I_2$. Máy lý tưởng không mất công suất.
5. **Quy đổi trở kháng.** Đứng ở phía sơ cấp nhìn sang, tải Z2 hiện ra thành
$$Z_2' = \frac{E_1}{I_1} = \frac{aE_2}{I_2/a} = a^2Z_2$$
   Điện áp được nhân a, dòng điện bị chia a, nên trở kháng nhân $a^2$.
6. **Máy biến áp thật** có thêm: điện trở dây r1, r2 (tổn hao đồng); điện kháng tản x1, x2 (漏れリアクタンス), gần như không đổi vì từ thông tản đi trong không khí; nhánh từ hóa $\dot Y_0 = g_0 - jb_0$ mắc song song, với $\dot I_0 = I_e - jI_\phi$. $I_e$ cùng pha điện áp, gây tổn hao sắt. $I_\phi$ chậm 90°, tạo từ thông.
7. **Mạch tương đương đơn giản (簡易等価回路).** $I_0$ chỉ vài % dòng định mức, nên chuyển nhánh $Y_0$ ra đầu vào. Trở kháng gộp quy về thứ cấp:
$$r = \frac{r_1}{a^2} + r_2,\qquad x = \frac{x_1}{a^2} + x_2$$
   Vẽ phasor ([[GOC-06]]), lấy V2 làm gốc, dòng chậm pha θ. Đây là công thức gần đúng: chỉ lấy phần chiếu lên V2, bỏ qua thành phần vuông góc nhỏ:
$$V_1' \approx V_2 + I_2\,(r\cos\theta + x\sin\theta)\qquad(1\cdot6)$$
   Đây là gốc của độ biến thiên điện áp ở [[KIKAI-1-2]].

   ![Mạch tương đương máy biến áp: mạch T và mạch L quy về sơ cấp](hinh/mach_mba.svg)

   Nhìn mạch: nhánh từ hóa $g_0$, $b_0$ mắc song song; $r$, $x$ mắc nối tiếp với tải.

> **Vì sao:** trị trung bình độ lớn của điện áp hình sin là $4fN\Phi_m$. Nhân với hệ số dạng sóng $\dfrac{\pi}{2\sqrt2} \approx 1.11$ thì ra $4.44\,fN\Phi_m$.

## 3. Hình dung

Máy biến áp giống một **bộ bánh răng điện**: bên nhiều vòng điện áp cao, dòng nhỏ; tích V·I hai bên bằng nhau. Nhìn tải qua máy biến áp như nhìn qua kính lúp độ phóng $a^2$.

Hình mạch tương đương nên xem ở 図1・4 [[sach:KIKAI_JP:33]] và 図1・5 [[sach:KIKAI_JP:34]].

## 4. Ví dụ mẫu

**Ví dụ 1.** Máy biến áp lý tưởng có N1 = 3000 vòng, N2 = 100 vòng, V1 = 6600 V, f = 50 Hz. Phía thứ cấp nối điện trở 4 Ω.

```calc
k = 2*pi/sqrt(2)          #= 4.443
N1 = 3000
N2 = 100
V1 = 6600
a = N1/N2                 #= 30
V2 = V1/a                 #= 220
Phim = V1/(k*50*N1)       #= 9.904e-3
I2 = V2/4                 #= 55
I1 = I2/a                 #= 1.833
Rq = a**2*4               #= 3600
I1b = V1/Rq               #= 1.833
P2 = V2*I2                #= 12100
P1 = V1*I1                #= 12100
```

- Kết quả: a = {{a:.0f}}, V2 = {{V2:.0f}} V, Φm = {{Phim*1e3:.2f}} mWb.
- Dòng: I2 = {{I2:.0f}} A, I1 = {{I1:.3f}} A. Nhìn từ sơ cấp, tải thành {{Rq:.0f}} Ω, cho I1 = {{I1b:.3f}} A (cùng kết quả). Công suất hai bên: {{P1:.0f}} W = {{P2:.0f}} W.

**Ví dụ 2.** Máy biến áp 10 kV·A, 6600/200 V. Phía sơ cấp có r1 = 20 Ω, x1 = 50 Ω. Phía thứ cấp có r2 = 0.02 Ω, x2 = 0.045 Ω. Máy chạy đầy tải, hệ số công suất 0.8 (chậm pha). Dùng mạch tương đương đơn giản quy về phía thứ cấp.

```calc
a = 6600/200              #= 33
r = 20/a**2 + 0.02        #= 0.03837
x = 50/a**2 + 0.045       #= 0.09091
In2 = 10000/200           #= 50
dV = In2*(r*0.8 + x*0.6)  #= 4.262
V1q = 200 + dV            #= 204.26
V1can = V1q*a             #= 6741
eps = dV/200*100          #= 2.131
```

- Trở kháng nối tiếp quy về thứ cấp: r = {{r:.4f}} Ω, x = {{x:.4f}} Ω.
- Theo (1·6), muốn đầu ra giữ đúng 200 V khi đầy tải, điện áp sơ cấp quy về thứ cấp $V_1'$ phải là {{V1q:.2f}} V, tức $V_1 = aV_1'$ ≈ {{V1can:.0f}} V ở phía sơ cấp. Đây là giá trị gần đúng.
- Giữ nguyên điện áp sơ cấp đó rồi cắt tải: đầu ra vọt lên {{V1q:.2f}} V. Mức chênh {{eps:.2f}} % chính là **độ biến thiên điện áp** của [[KIKAI-1-2]].

Sau khi đọc sách, tự làm 例題1–2 [[sach:KIKAI_JP:35]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** quy đổi trở kháng mà nhân a thay vì $a^2$. Quy tắc khi chuyển từ thứ cấp sang sơ cấp: điện áp ×a, dòng ÷a, trở kháng ×$a^2$. Chiều ngược lại thì làm ngược lại. Riêng **dẫn nạp** $Y_0$ thì ngược với trở kháng: quy về thứ cấp phải nhân $a^2$ (表1・1).

> **Bẫy:** nghĩ rằng tải tăng thì Φ tăng. Sai: Φm do E1 (≈ V1) và f quyết định. Thứ tăng theo tải là dòng điện và từ thông tản.

> **Bẫy:** lấy $I_1/I_2 = a$. Đúng phải là $1/a$ (máy lý tưởng). Cuộn cao áp có nhiều vòng nên dòng nhỏ, vì vậy dây quấn mảnh.

> **Nhớ:** máy 3 pha tương đương **một pha của sơ đồ Y**, điện áp pha = điện áp dây/√3 ([[GOC-08]]). Khi hai phía nối khác kiểu (Y–Δ), tỉ số điện áp dây khác tỉ số vòng.

## 6. Tự kiểm

1. Khi tải tăng, không ai điều khiển, vậy vì sao dòng sơ cấp tự tăng theo?
2. Vì sao trở kháng quy đổi phải nhân $a^2$ mà không phải a?
3. Vì sao điện kháng tản được coi là hằng số, còn dòng từ hóa thì méo khi lõi bão hòa?
4. (Tính) Máy biến áp lý tưởng 6600/220 V, phía thứ cấp nối tải 11 Ω. Tìm điện trở tải nhìn từ phía sơ cấp, dòng thứ cấp và dòng sơ cấp.
5. (Tính) Thí nghiệm ở 3300 V cho dòng không tải I0 = 0.1 A và tổn hao sắt 198 W. Tìm $I_e$, $I_\phi$, $g_0$ và $b_0$.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 変圧器 | へんあつき | máy biến áp |
| 巻数比 | まきすうひ | tỉ số vòng dây a |
| 一次巻線 / 二次巻線 | いちじまきせん / にじまきせん | cuộn sơ cấp / thứ cấp |
| 励磁電流 | れいじでんりゅう | dòng kích từ $I_0$, gồm $I_e$ và $I_\phi$ |
| 鉄損電流 / 磁化電流 | てっそんでんりゅう / じかでんりゅう | $I_e$ là thành phần tổn hao sắt; $I_\phi$ là thành phần từ hóa (磁化電流), chỉ phần này tạo từ thông |
| 励磁アドミタンス | れいじアドミタンス | dẫn nạp nhánh từ hóa Y0 |
| 主磁束 / 漏れ磁束 | しゅじそく / もれじそく | từ thông chính / từ thông tản |
| 漏れリアクタンス | もれリアクタンス | điện kháng tản |
| 等価回路 / 簡易等価回路 | とうかかいろ / かんいとうかかいろ | mạch tương đương / mạch tương đương đơn giản |
| 一次側換算 | いちじがわかんさん | quy đổi về phía sơ cấp |
| 波形率 | はけいりつ | hệ số dạng sóng (1.11) |
| けい素鋼板 | けいそこうはん | tôn silic |
| 比率差動継電器 | ひりつさどうけいでんき | rơ-le so lệch có hãm |

## 8. Lên 2種/1種

- **2種 一次:** mạch tương đương viết bằng L1, L2, M và hệ số ghép; hệ đơn vị tương đối (pu); máy ba cuộn dây.
- **2種 二次 (記述):** tự suy ra mạch tương đương và (1・6); dòng xung kích khi đóng điện (励磁突入電流); sóng hài bậc 3 trong dòng kích từ và lý do cần cuộn Δ.
- **1種:** từ hóa phi tuyến, bão hòa và quá độ; thiết kế lõi từ $E = 4.44\,fNB_mS$.

## Đáp án tự kiểm

1. Φ bị điện áp nguồn "khóa" ở $E_1/(4.44\,fN_1)$, nên sơ cấp hút thêm dòng sao cho $N_1I_1' = N_2I_2$. Đây là cân bằng tự nhiên của mạch từ.
2. Điện áp nhân a, dòng chia a, nên trở kháng nhân $a^2$.
3. Từ thông tản đi trong không khí nên x không đổi. Từ thông chính đi trong sắt bão hòa và trễ, nên dòng từ hóa phải méo.

```calc
a = 6600/220              #= 30
R4 = a**2*11              #= 9900
I2_4 = 220/11             #= 20
I1_4 = 6600/R4            #= 0.6667
Ie5 = 198/3300            #= 0.06
Iphi5 = sqrt(0.1**2 - Ie5**2)   #= 0.08
g05 = Ie5/3300            #= 1.818e-5
b05 = Iphi5/3300          #= 2.424e-5
```

4. Điện trở nhìn từ sơ cấp là {{R4:.0f}} Ω. Dòng thứ cấp I2 = {{I2_4:.0f}} A, dòng sơ cấp I1 = {{I1_4:.4f}} A.
5. $I_e$ = {{Ie5:.2f}} A và $I_\phi$ = {{Iphi5:.2f}} A, vuông góc với nhau thành tam giác 3-4-5. $g_0$ = {{g05*1e6:.1f}} μS, $b_0$ = {{b05*1e6:.1f}} μS.
