---
id: KIKAI-4-CT
tieu_de: 4 máy: nhìn mạch ra công thức, tách các công thức giống nhau
ja: 4機種の等価回路から公式を導く
sach: KIKAI_JP 29-36, 78-87, 142-151, 168-174
can_truoc: KIKAI-1-1, KIKAI-2-2, KIKAI-3-4, KIKAI-4-2
goc: GOC-05, GOC-09
muc: A
---

## 1. Một quy trình cho mọi máy

Bốn máy (máy biến áp, động cơ cảm ứng, máy một chiều, máy đồng bộ) có rất nhiều công thức trông giống nhau. Chúng giống vì **cùng mọc ra từ một quy trình 4 bước** trên mạch tương đương. Muốn khỏi nhầm thì đừng nhớ công thức, hãy vẽ mạch rồi đi lại 4 bước này.

1. **Vẽ mạch một pha** (dùng điện áp pha, [[GOC-08]]). Xác định nguồn bên trong là gì: sức điện động E, hay nhánh từ hóa, hay điện trở $r_2'/s$.
2. **Viết KVL / KCL** ([[GOC-02]]) cho mạch đó. Giải ra dòng và điện áp.
3. **Nhân dòng để ra công suất.** Chỉ **điện trở** tiêu thụ công suất tác dụng ($P = I^2R$); điện kháng chỉ trao đổi công suất phản kháng. "Điện trở" $r_2'(1-s)/s$ của động cơ cảm ứng là **tải cơ**: công suất trên nó chính là công suất cơ. Nhân 3 để đi từ một pha sang ba pha.
4. **Chia cho tốc độ góc để ra mômen** ([[GOC-05]], [[GOC-09]]): $T = P/\omega$.

| Máy | "Nguồn bên trong" | Phương trình mạch | Công suất ra | Mômen |
|---|---|---|---|---|
| Máy biến áp | $E_1 = aE_2$, nhánh từ hóa $g_0 - jb_0$ | $\dot V_1' \approx \dot V_2 + \dot I(r + jx)$ | $P_2 = V_2I_2\cos\theta$ | không có (đứng yên) |
| Động cơ cảm ứng | tải cơ $r_2'(1-s)/s$ | $\dot I_2' = \dot V/(r_1 + r_2'/s + j(x_1+x_2'))$ khi bỏ qua nhánh từ hóa | $P_k = 3I_2'^2\,r_2'(1-s)/s$ | $T = P_2/\omega_s$, $P_2 = 3I_2'^2r_2'/s$ |
| Máy một chiều (động cơ) | sức phản điện động $E = K_v\Phi N$ | $V = E + R_aI_a$ | $P = EI_a$ | $T = P/\omega = K_t\Phi I_a$ |
| Máy đồng bộ (máy phát) | $\dot E$ do từ trường rôto | $\dot E = \dot V + jX_s\dot I$ | $P = 3VE\sin\delta/X_s$ | $T = P/\omega_s$ |

Cùng một câu hỏi lặp lại ở cả bốn máy: **dòng chảy qua điện trở nào, điện áp rơi trên phần tử nào, công suất tiêu thụ ở đâu**. Các mục dưới đây áp dụng đúng quy trình đó.

## 2. Máy biến áp

![Mạch tương đương máy biến áp: mạch T và mạch L gần đúng quy về sơ cấp](hinh/mach_mba.svg)

**Mạch.** Hai cuộn có chung từ thông Φ; mạch gồm $r_1, x_1$ (sơ cấp), $r_2, x_2$ (thứ cấp) và nhánh từ hóa $\dot Y_0 = g_0 - jb_0$ song song ([[KIKAI-1-1]]).

**Suy ra từng công thức**

1. **Tỉ số biến áp.** Cùng Φ, cùng f nên $E_1/E_2 = N_1/N_2 = a$ ([[GOC-04]]).
2. **Quy đổi.** Điện áp ×a, dòng ÷a nên trở kháng ×$a^2$. Đưa $r_2$ về sơ cấp: $r_2' = a^2r_2$ (và $x_2' = a^2x_2$). Ngược lại, đưa $r_1$ về thứ cấp: $r_1/a^2$.
3. **Dòng không tải.** Thứ cấp hở thì $I_2 = 0$, mạch chỉ còn nhánh $\dot Y_0$: $\dot I_0 = \dot V_1\dot Y_0$, với $I_e = g_0V_1$ (cùng pha V, tạo tổn hao) và $I_\phi = b_0V_1$ (chậm 90°, tạo từ thông). $I_0 = \sqrt{I_e^2 + I_\phi^2}$.
4. **Tổn hao.** Nhánh **song song** $g_0$ chịu điện áp V nên $P_i = g_0V^2$ (tổn hao sắt, không đổi theo tải). Nhánh **nối tiếp** $r$ chịu dòng I nên $P_c = I^2r = \alpha^2P_{cn}$ (tổn hao đồng).
5. **Độ sụt áp.** Chuyển nhánh $Y_0$ ra đầu vào (mạch L), còn lại $r + jx$ nối tiếp với tải. Vẽ giản đồ vectơ, lấy $V_2$ làm gốc, dòng chậm pha θ. Sụt áp trên $r$ cùng pha dòng, sụt áp trên $x$ sớm 90° so với dòng. Chiếu lên phương $V_2$:
$$V_1' \approx V_2 + I(r\cos\theta + x\sin\theta)\;\Rightarrow\; \varepsilon \approx p\cos\theta + q\sin\theta$$
   với $p = Ir/V\times100$ [%] và $q = Ix/V\times100$ [%], $\%Z = \sqrt{p^2 + q^2}$ ([[KIKAI-1-2]]). Phần vuông góc nhỏ nên bị bỏ.
6. **Hiệu suất cực đại.** Đầu ra $\alpha P_n\cos\theta$, tổn hao $P_i + \alpha^2P_{cn}$. Chia cả tử và mẫu cho α, mẫu có $P_i/\alpha + \alpha P_{cn}$, tích hai số hạng bằng $P_iP_{cn}$ không đổi, nên tổng nhỏ nhất khi chúng bằng nhau: $P_i = \alpha^2P_{cn}$, tức $\alpha_m = \sqrt{P_i/P_{cn}}$ ([[KIKAI-1-3]]).

## 3. Động cơ cảm ứng

![Mạch tương đương động cơ cảm ứng một pha và cách tách r2' thành r2' và r2'(1-s)/s](hinh/mach_kdb.svg)

**Mạch.** Giống máy biến áp, nhưng điện trở thứ cấp là $r_2'/s$ ([[KIKAI-2-2]]). Tách $\dfrac{r_2'}{s} = r_2' + r_2'\dfrac{1-s}{s}$: số hạng đầu là điện trở thật (tổn hao đồng), số hạng sau là tải cơ.

**Suy ra từng công thức**

1. **Công suất vào rôto (qua khe hở).** Dòng $I_2'$ chạy qua điện trở $r_2'/s$ nên $P_2 = 3I_2'^2\,r_2'/s$ (ba pha).
2. **Tổn hao đồng rôto.** Dòng cùng $I_2'$ qua $r_2'$: $P_{c2} = 3I_2'^2r_2'$. Chia cho $P_2$ được $P_{c2} = sP_2$.
3. **Công suất cơ.** Dòng cùng $I_2'$ qua $r_2'(1-s)/s$: $P_k = 3I_2'^2r_2'(1-s)/s = (1-s)P_2$. Ghép lại: $P_2 : P_{c2} : P_k = 1 : s : (1-s)$. Công suất trục $P_o = P_k$ trừ tổn hao cơ.
4. **Mômen.** $T = P_k/\omega$ với $\omega = (1-s)\omega_s$, nên
$$T = \frac{(1-s)P_2}{(1-s)\omega_s} = \frac{P_2}{\omega_s},\qquad \omega_s = \frac{2\pi N_s}{60},\; N_s = \frac{120f}{p}$$
   Cùng $\omega_s$ cố định nên $T \propto P_2 \propto V^2$.
5. **比例推移 (dời theo tỉ lệ).** Dòng và mômen chỉ phụ thuộc $r_2'/s$ ([[KIKAI-2-3]]). Thêm điện trở R vào rôto thì $r_2' \to r_2' + R$; muốn giữ mômen thì $s$ phải tăng cùng tỉ lệ: $\dfrac{r_2'}{s_1} = \dfrac{r_2'+R}{s_2}$. Đỉnh mômen không đổi, chỉ dời sang độ trượt lớn hơn.

## 4. Máy một chiều

![Mạch tương đương máy một chiều: động cơ, máy phát và các kiểu kích từ](hinh/mach_dc.svg)

**Mạch.** Phần ứng gồm sức điện động E nối tiếp $R_a$ ([[KIKAI-3-4]]). Ở động cơ, E ngược chiều nguồn (sức phản điện động); ở máy phát, E là nguồn và V là điện áp đầu cực.

**Suy ra từng công thức**

1. **Phương trình mạch.** KVL ([[GOC-02]]): động cơ $V = E + R_aI_a$; máy phát $E = V + R_aI_a$.
2. **Sức điện động.** $E = K_v\Phi N$ ($e = Blv$ cộng trên mọi thanh dẫn, [[GOC-04]]).
3. **Tốc độ.** Thay vào (1) rồi giải: $N = \dfrac{V - R_aI_a}{K_v\Phi}$.
4. **Mômen.** Nhân $V = E + R_aI_a$ với $I_a$: $VI_a = EI_a + R_a I_a^2$. Số hạng $EI_a$ là công suất cơ. Chia cho $\omega = 2\pi N/60$:
$$T = \frac{EI_a}{\omega} = K_t\Phi I_a,\qquad K_t = \frac{60}{2\pi}K_v$$
   N bị triệt tiêu: mômen chỉ phụ thuộc Φ và $I_a$.
5. **Khởi động.** Lúc đứng yên $N = 0$ nên $E = 0$, dòng chỉ bị $R_a$ giới hạn: $I_{st} = V/R_a$, rất lớn. Vì vậy phải thêm điện trở khởi động nối tiếp (hoặc hạ V).
6. **Các kiểu kích từ.** Song song / độc lập: Φ không đổi, $T \propto I_a$, N gần không đổi. Nối tiếp: $\Phi \propto I_a$ nên $T \propto I_a^2$, $N \propto 1/I_a$; tuyệt đối không chạy không tải.

## 5. Máy đồng bộ

![Mạch tương đương máy đồng bộ một pha và giản đồ vectơ](hinh/mach_db.svg)

**Mạch.** Mỗi pha là sức điện động E nối tiếp $jX_s$ (bỏ qua $r_a$), V là điện áp đầu cực ([[KIKAI-4-2]]).

**Suy ra từng công thức**

1. **Phương trình mạch.** Máy phát: $\dot E = \dot V + jX_s\dot I$. Máy điện động thì dòng đổi chiều: $\dot V = \dot E + jX_s\dot I$.
2. **Tách thành phần.** Lấy V làm gốc, dòng chậm θ. Thành phần vuông góc với V của $jX_s\dot I$ là $X_sI\cos\theta$, và đó cũng là $E\sin\delta$. Suy ra $I\cos\theta = E\sin\delta/X_s$.
3. **Công suất.** $P_1 = VI\cos\theta = VE\sin\delta/X_s$; ba pha nhân 3 (điện áp pha): $P = 3VE\sin\delta/X_s$. Lớn nhất ở $\delta = 90°$.
4. **Mômen.** $T = P/\omega_s$, với $\omega_s$ là tốc độ góc đồng bộ.
5. **Tỉ số ngắn mạch.** Khi ngắn mạch ba pha thì $V = 0$ nên $I_s = E/X_s$, tức $I_s/I_n = E/(X_sI_n)$. Với E khi không tải ở điện áp định mức (E = V_n), $K_s = \dfrac{I_s}{I_n} = \dfrac{V_n}{X_sI_n} = \dfrac{1}{Z_s\,[\text{pu}]} = \dfrac{100}{\%Z_s}$ ([[KIKAI-4-3]]).

## 6. Giống mà khác: 12 cặp công thức hay nhầm

| # | Công thức A | Công thức B | Khác ở mạch chỗ nào | Mẹo nhớ |
|---|---|---|---|---|
| 1 | $V = E + R_aI_a$ (động cơ) | $E = V + R_aI_a$ (máy phát) | Động cơ: E là sức phản điện động, **chống** nguồn. Máy phát: E là nguồn, sụt áp làm V nhỏ hơn E | Nguồn nào thì ở vế trái đứng một mình, nguồn luôn lớn hơn |
| 2 | $T = P_2/\omega_s$ | $T = P_k/\omega$ (hay $P_o/\omega$) | $P_2$ ở điện trở $r_2'/s$ (cả công suất qua khe hở), $P_k$ ở điện trở $r_2'(1-s)/s$ | Công suất to ↔ tốc độ **đồng bộ**; công suất cơ ↔ tốc độ **thực**. Không đảo chéo |
| 3 | $E = K_v\Phi N$ (DC) | $E = 4.44fN\Phi_m$ (AC) | DC: thanh dẫn quét từ trường, N là tốc độ min⁻¹. AC: từ thông biến thiên, N là số vòng dây | Chữ N hai nghĩa: DC là tốc độ, AC là số vòng |
| 4 | $P = 3VE\sin\delta/X_s$ | $P = V_lE_l\sin\delta/X_s$ | Cùng một công thức; $3VE = V_lE_l$ khi đổi pha sang dây | Dùng điện áp pha thì có 3, điện áp dây thì không có 3 |
| 5 | $\varepsilon \approx p\cos\theta + q\sin\theta$ | $\cos\theta$ (hệ số công suất) | ε lấy từ chiếu sụt áp $r$, $x$ lên V; $\cos\theta$ là góc giữa V và I | r đi với $\cos$, x đi với $\sin$. ε có điện áp, $\cos\theta$ không có |
| 6 | $s$ | $1 - s$ | $s$ là phần thất thoát (tổn hao đồng); $1-s$ là phần thành cơ | $s$ nhỏ ⇒ gần hết thành công suất cơ |
| 7 | $r_2'$ | $r_2'/s$ rồi $r_2'(1-s)/s$ | $r_2'$ là điện trở thật (tổn hao); $r_2'/s$ là tổng; $r_2'(1-s)/s$ là tải cơ | $r_2'/s = r_2' + r_2'(1-s)/s$; chỉ phần cuối ra trục |
| 8 | Điện áp dây $V_l$ | Điện áp pha $V$ | Mạch một pha dùng điện áp pha. Y: $V = V_l/\sqrt3$, $I_l = I_p$. Δ: $V = V_l$, $I_p = I_l/\sqrt3$ | Mạch vẽ một pha thì phải đổi về pha trước |
| 9 | $N_s = 120f/p$ (p = số **cực**) | $N_s = 60f/p'$ (p' = số **đôi cực**) | Cùng một tốc độ, hai cách đếm | Hai cực, 50 Hz: 3000 min⁻¹. Bốn cực: 1500 |
| 10 | $P_{c2} = sP_2$ (đồng rôto) | $P_{c1}$ (đồng stato) | $P_{c2}$ nằm ở $r_2'$ sau khe hở; $P_{c1} = 3I_1^2r_1$ nằm trước khe hở | $P_{c1}$ trừ **trước** $P_2$, $P_{c2}$ trừ **sau** $P_2$ |
| 11 | Khởi động Y–Δ: dòng ÷3 | Dòng pha Δ: $I_l/\sqrt3$ | Y: điện áp mỗi pha ÷√3 nên dòng pha ÷√3, và dòng dây = dòng pha. Δ: dòng dây = √3 × dòng pha. Tỉ số dòng dây Y/Δ = 1/3 (cùng điện áp dây của lưới, cùng lúc khởi động) | Điện áp ÷√3, dòng pha ÷√3, dòng dây ÷3 (cũng mômen ÷3) |
| 12 | Tổn hao sắt $P_i \propto V^2$ | Tổn hao đồng $P_c \propto I^2$ | $g_0$ là nhánh **song song** (chịu điện áp); $r$ là nhánh **nối tiếp** (chịu dòng) | Song song ↔ $V^2$, nối tiếp ↔ $I^2$ |

> **Bẫy:** đảo chéo ở cặp 2. $P_2/\omega$ hay $P_k/\omega_s$ đều sai.

> **Bẫy:** cặp 8 và 4. Điện áp đề bài cho thường là điện áp dây; công thức mạch một pha cần điện áp pha.

## 7. Ví dụ mẫu

Mỗi ví dụ đều đi qua 4 bước: (1) vẽ mạch, (2) KVL/KCL, (3) công suất, (4) mômen (hoặc ý nghĩa tương đương).

**Ví dụ 1 (máy biến áp).** Máy một pha 20 kV·A, 6600/220 V. Điện trở và điện kháng gộp quy về thứ cấp: $r$ = 0.05 Ω, $x$ = 0.08 Ω. Tổn hao sắt $P_i$ = 200 W, tổn hao đồng đầy tải $P_{cn}$ = 800 W. Máy chạy đầy tải, hệ số công suất 0.8 chậm pha. Tìm độ biến thiên điện áp và tải ứng với hiệu suất cực đại.

- Bước 1: mạch L quy về thứ cấp, gồm $r + jx$ nối tiếp với tải.
- Bước 2: sụt áp chiếu lên V: $I(r\cos\theta + x\sin\theta)$.
- Bước 3: tổn hao sắt cố định, đồng ∝ $\alpha^2$.
- Bước 4: không có mômen. Hiệu suất cực đại khi $P_i = \alpha^2P_{cn}$.

```calc
In2 = 20000/220                    #= 90.909
dV = In2*(0.05*0.8 + 0.08*0.6)     #= 8.0
eps = dV/220*100                   #= 3.636
alm = sqrt(200/800)                #= 0.5
```

- $I_{2n}$ = {{In2:.2f}} A, sụt áp {{dV:.1f}} V, ε ≈ {{eps:.2f}} %.
- $\alpha_m$ = {{alm:.2f}}: hiệu suất cực đại ở nửa tải.

**Ví dụ 2 (động cơ cảm ứng).** Động cơ 3 pha, 4 cực, 50 Hz. Dòng rôto quy đổi $I_2'$ = 15 A mỗi pha, $r_2'$ = 0.2 Ω, độ trượt $s$ = 0.05. Tìm $P_2$, $P_{c2}$, $P_k$ và mômen.

- Bước 1: nhánh rôto $r_2'/s$ rồi tách $r_2' + r_2'(1-s)/s$.
- Bước 2: dòng đã cho, $I_2'$ = 15 A.
- Bước 3: nhân dòng² cho từng điện trở, nhân 3.
- Bước 4: $T = P_2/\omega_s$, kiểm lại bằng $P_k/\omega$.

```calc
rs = 0.2/0.05                        #= 4
P2 = 3*15**2*rs                      #= 2700
Pc2 = 3*15**2*0.2                    #= 135
Rm = 0.2*(1-0.05)/0.05               #= 3.8
Pk = 3*15**2*Rm                      #= 2565
Ns = 120*50/4                        #= 1500
ws = 2*pi*Ns/60                      #= 157.08
T = P2/ws                            #= 17.189
Tk = Pk/(ws*(1-0.05))                #= 17.189
```

- $r_2'/s$ = {{rs:.0f}} Ω, tải cơ {{Rm:.1f}} Ω.
- $P_2$ = {{P2:.0f}} W, $P_{c2}$ = {{Pc2:.0f}} W (đúng $sP_2$), $P_k$ = {{Pk:.0f}} W.
- $T$ = {{T:.2f}} N·m, và $P_k/\omega$ = {{Tk:.2f}} N·m: hai cách ra cùng kết quả.

**Ví dụ 3 (máy một chiều).** Động cơ kích từ song song 220 V, $R_a$ = 0.2 Ω, $I_a$ = 25 A, quay 1200 min⁻¹. Tìm E, $K_v\Phi$, công suất cơ, mômen, và dòng khởi động nếu không có điện trở phụ.

- Bước 1: nguồn V nối tiếp $R_a$ và sức phản điện động E.
- Bước 2: $E = V - R_aI_a$; $K_v\Phi = E/N$.
- Bước 3: công suất cơ $EI_a$.
- Bước 4: $T = EI_a/\omega$, $\omega = 2\pi N/60$.

```calc
E = 220 - 0.2*25                    #= 215
KvPhi = E/1200                      #= 0.17917
Pm = E*25                           #= 5375
w = 2*pi*1200/60                    #= 125.66
T = Pm/w                            #= 42.77
Ist = 220/0.2                       #= 1100
rat = Ist/25                        #= 44
```

- E = {{E:.0f}} V, $K_v\Phi$ = {{KvPhi:.4f}}, $P$ = {{Pm:.0f}} W, $T$ = {{T:.2f}} N·m.
- $I_{st}$ = {{Ist:.0f}} A, gấp {{rat:.0f}} lần dòng làm việc, nên cần điện trở khởi động.

## 8. Tự kiểm: công thức này mọc từ đâu?

1. $r_2' = a^2r_2$ mọc từ đâu?
2. Vì sao tổn hao sắt ở nhánh $g_0$ tỉ lệ $V^2$, còn tổn hao đồng tỉ lệ $I^2$?
3. $T = P_2/\omega_s$ mọc từ điện trở nào của mạch và phép chia nào?
4. $P_{c2} = sP_2$ mọc từ tỉ số của hai điện trở nào?
5. $V = E + R_aI_a$ ở động cơ: vì sao E ở vế phải?
6. $T = K_t\Phi I_a$: N đã biến đi đâu?
7. $P = 3VE\sin\delta/X_s$: sin δ xuất hiện từ thành phần nào của vectơ?
8. (Tính) Động cơ cảm ứng có $P_2$ = 5 kW, $s$ = 0.04. Tìm công suất cơ $P_k$.

## 9. Đáp án tự kiểm

1. Điện áp ×a, dòng ÷a nên trở kháng ($Z = V/I$) nhân $a^2$.
2. $g_0$ song song, chịu điện áp V: $P = g_0V^2$. $r$ nối tiếp, chịu dòng I: $P = I^2r$.
3. Từ $P_k = 3I_2'^2r_2'(1-s)/s$ chia cho $\omega = (1-s)\omega_s$: thừa số $(1-s)$ triệt tiêu, còn $P_2/\omega_s$ với $P_2 = 3I_2'^2r_2'/s$.
4. $P_{c2}/P_2 = (3I_2'^2r_2')/(3I_2'^2r_2'/s) = s$, tỉ số của $r_2'$ và $r_2'/s$ (cùng dòng).
5. Ở động cơ, E là sức phản điện động chống nguồn; nguồn V gánh E và sụt áp $R_aI_a$ (KVL).
6. $EI_a = K_v\Phi N I_a$ và $\omega = 2\pi N/60$ đều tỉ lệ N, chia nhau thì N triệt tiêu.
7. Từ thành phần vuông góc với V của $jX_s\dot I$: $X_sI\cos\theta = E\sin\delta$, rồi thay vào $P_1 = VI\cos\theta$.

```calc
Pk8 = (1-0.04)*5000     #= 4800
```

8. $P_k$ = {{Pk8:.0f}} W.
