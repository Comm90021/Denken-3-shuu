---
id: KIKAI-2-2
tieu_de: Động cơ cảm ứng: mạch tương đương, công suất và mômen
ja: 誘導電動機の等価回路と出力およびトルク
sach: KIKAI_JP 78-87
can_truoc: KIKAI-2-1, GOC-05
goc: GOC-05, GOC-07, GOC-09
muc: A
---

## 1. Ý chính

Mạch tương đương của động cơ cảm ứng giống máy biến áp, chỉ khác ở điện trở thứ cấp, vốn là $r_2/s$. Phần tăng thêm trong điện trở đó là **tải cơ**. Vì vậy công suất đi vào rôto chia thành ba phần theo tỉ lệ $1 : s : (1-s)$: công suất vào rôto, tổn hao đồng rôto và công suất cơ. Mômen tỉ lệ với công suất vào rôto.

## 2. Suy ra từ gốc

1. **Dòng rôto.** Khi quay với độ trượt $s$, sức điện động rôto là $sE_2$ và điện kháng tản rôto là $sx_2$, vì tần số trong rôto là $sf_1$ ([[KIKAI-2-1]]). Nên
$$I_2 = \frac{sE_2}{\sqrt{r_2^2 + (sx_2)^2}}\qquad(2\text{・}6)$$
   Chia tử và mẫu cho $s$:
$$I_2 = \frac{E_2}{\sqrt{(r_2/s)^2 + x_2^2}}\qquad(2\text{・}7)$$
   Đây là dòng của một mạch đứng yên có điện trở $r_2/s$ và điện kháng $x_2$ ở tần số $f_1$.
2. **Mạch tương đương.** Vì (2・7) chỉ có $f_1$, mạch rôto được đưa về tần số lưới và nối vào sau nhánh từ hóa như máy biến áp ([[KIKAI-1-1]]). Khi đứng yên, $s = 1$ và điện trở là $r_2$, đúng như máy biến áp có thứ cấp ngắn mạch (図2・8, [[sach:KIKAI_JP:79]]).
3. **Tách tải cơ.** Viết $r_2/s = r_2 + R$, với
$$R = r_2\,\frac{1-s}{s}\qquad(2\text{・}8)$$
   Điện trở $r_2$ là tổn hao đồng thật. Điện trở $R$ là tải tương đương: công suất tiêu thụ trên $R$ chính là công suất cơ (図2・9, [[sach:KIKAI_JP:80]]). Khi không tải, $s$ nhỏ và $R$ lớn. Khi đứng yên, $s = 1$ và $R = 0$, không có công suất cơ.

   ![Mạch tương đương động cơ cảm ứng, tách $r_2'/s$](hinh/mach_kdb.svg)

   Nhìn mạch: điện trở $r_2'/s$ gồm $r_2'$ (tổn hao) nối tiếp $r_2'(1-s)/s$ (công suất cơ).
4. **Phân chia công suất.** Máy ba pha cân bằng, $I_2$ là dòng một pha. Gọi $P_2$ là toàn bộ công suất qua khe hở, đi vào rôto (二次入力). $P_{c2} = 3I_2^2r_2$ là tổn hao đồng rôto, $P_k = 3I_2^2R$ là công suất cơ điện từ. Từ (2・8):
   - $P_2 = 3I_2^2\,\dfrac{r_2}{s}$;
   - $P_{c2} = 3I_2^2r_2 = sP_2$;
   - $P_k = 3I_2^2\,r_2\dfrac{1-s}{s} = (1-s)P_2$.

   Suy ra
$$P_2 : P_{c2} : P_k = 1 : s : (1-s)\qquad(2\text{・}17)$$
5. **Mômen.** Công suất cơ điện từ phát triển là $P_k = \omega T$ ([[GOC-09]]), với tốc độ góc rôto $\omega = (1-s)\omega_s$ theo (2・3), trong đó $\omega_s = 2\pi N_s/60$ là tốc độ góc đồng bộ. Thay vào:
$$T = \frac{P_k}{\omega} = \frac{(1-s)P_2}{(1-s)\,\omega_s} = \frac{P_2}{\omega_s}\qquad(2\text{・}19)$$
   Khi đứng yên chỉ $T = P_2/\omega_s$ còn dùng được, vì $P_k/\omega$ là $0/0$.
   - Với $f_1$ không đổi, $\omega_s$ cố định: mômen tỉ lệ $P_2$, nên $P_2$ là thước đo mômen (同期ワット).
   - Từ (2・7), ở cùng tần số, cùng $s$ và tham số coi như không đổi, dòng $I_2$ tỉ lệ với điện áp $V_1$. Do đó $P_2 \propto V_1^2$ và $T \propto V_1^2$.
6. **Dòng công suất đầy đủ.** Lưới $P_1$ trừ tổn hao đồng stato và sắt còn $P_2$. $P_2$ trừ $sP_2$ còn $P_k$. $P_k$ trừ tổn hao cơ (ma sát, quạt gió) còn công suất trục $P_o$. Hiệu suất $\eta = P_o/P_1$ ([[GOC-09]]).

## 3. Hình dung

Coi $P_2$ như nước chảy vào bể có hai ngăn: ngăn tổn hao đồng rôto ($sP_2$) và ngăn công suất cơ ($(1-s)P_2$). Độ trượt càng nhỏ thì phần lớn nước vào ngăn cơ khí.

Nên xem 図2・9 ([[sach:KIKAI_JP:80]]) và 図2・13 ([[sach:KIKAI_JP:82]]).

## 4. Ví dụ mẫu

**Ví dụ 1.** Động cơ cảm ứng 3 pha, 4 cực, 50 Hz. Công suất vào rôto $P_2$ = 4 kW, độ trượt 0.03. Tìm tổn hao đồng rôto, công suất cơ và mômen.

```calc
P2 = 4000
s = 0.03
Pc2 = s*P2              #= 120
Pk = (1 - s)*P2         #= 3880
Ns = 120*50/4           #= 1500
ws = 2*pi*Ns/60         #= 157.08
T = P2/ws               #= 25.46
```

- Tổn hao đồng rôto {{Pc2:.0f}} W, công suất cơ {{Pk:.0f}} W.
- Tốc độ góc đồng bộ {{ws:.2f}} rad/s, mômen {{T:.2f}} N·m.

**Ví dụ 2.** Dòng thứ cấp quy đổi $I_2$ = 20 A mỗi pha, điện trở rôto quy đổi $r_2$ = 0.25 Ω, độ trượt 0.04. Tính $r_2/s$, $R$ và phân chia công suất ba pha.

```calc
I2 = 20
r2 = 0.25
s = 0.04
Rt = r2/s               #= 6.25
R = r2*(1 - s)/s        #= 6
P2 = 3*I2**2*Rt         #= 7500
Pc2 = 3*I2**2*r2        #= 300
Pk = 3*I2**2*R          #= 7200
```

- $r_2/s$ = {{Rt:.2f}} Ω, $R$ = {{R:.2f}} Ω.
- Công suất ba pha: $P_2$ = {{P2:.0f}} W, $P_{c2}$ = {{Pc2:.0f}} W, $P_k$ = {{Pk:.0f}} W. Tỉ lệ $P_{c2}/P_2$ = {{Pc2/P2:.2f}}, đúng bằng $s$.

**Ví dụ 3.** Một động cơ cảm ứng cho mômen $T_1$ = 30 N·m khi điện áp lưới 200 V. Nếu điện áp còn 180 V, cùng độ trượt, thì mômen là bao nhiêu?

```calc
T1 = 30
Vr = 180/200            #= 0.9
T2 = T1*Vr**2           #= 24.3
```

- Mômen còn {{T2:.1f}} N·m. Điện áp chỉ giảm 10 % nhưng mômen giảm {{(1 - Vr**2)*100:.0f}} %, vì $T \propto V^2$.

Sau khi đọc sách, tự làm 例題4–9 [[sach:KIKAI_JP:78]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** dùng $r_2$ thay cho $r_2/s$ trong mạch tương đương. $r_2$ chỉ dùng để tính tổn hao đồng rôto.

> **Bẫy:** ghép sai cặp khi tính mômen. Đúng là $T = P_k/\omega$ (công suất cơ chia tốc độ **thực**) hoặc $T = P_2/\omega_s$ (công suất vào rôto chia tốc độ **đồng bộ**). Lấy $P_k/\omega_s$ hay $P_2/\omega$ đều sai.

> **Bẫy:** nghĩ rằng $P_{c2}$ là công suất đưa ra. Công suất cơ điện từ là $P_k = (1-s)P_2$. Công suất ra trục $P_o$ còn trừ tổn hao cơ. $P_{c2} = sP_2$ là phần nhiệt.

> **Nhớ:** độ trượt càng nhỏ thì phần lớn $P_2$ thành công suất cơ. Ở cùng $s$, mômen đi theo $V^2$. Khi giữ mômen tải, $s$ thường thay đổi.

## 6. Tự kiểm

1. Vì sao có thể coi mạch rôto như mạch có điện trở $r_2/s$ ở tần số $f_1$, dù tần số thực trong rôto là $sf_1$?
2. Vì sao tổn hao đồng rôto bằng $s$ lần công suất vào rôto?
3. Vì sao khi tải tăng thì $s$ tăng và dòng rôto cũng tăng?
4. (Tính) Động cơ 3 pha, công suất vào rôto $P_2$ = 10 kW, độ trượt 0.05. Tìm tổn hao đồng rôto và công suất cơ.
5. (Tính) Động cơ 3 pha 4 cực, 50 Hz, lấy từ lưới $P_1$ = 11 kW. Tổn hao đồng stato cộng tổn hao sắt là 500 W, độ trượt 0.04, tổn hao cơ 150 W. Tìm $P_2$, công suất trục, hiệu suất và mômen trên trục.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 二次入力 | にじにゅうりょく | công suất vào rôto $P_2$ |
| 二次銅損 | にじどうそん | tổn hao đồng rôto $P_{c2}$ |
| 機械的出力 | きかいてきしゅつりょく | công suất cơ $P_k$ |
| 等価回路 | とうかかいろ | mạch tương đương |
| 等価負荷抵抗 | とうかふかていこう | điện trở tải tương đương $R$ |
| 同期ワット | どうきわっと | công suất $P_2$ dùng làm thước đo mômen |
| 角速度 | かくそくど | tốc độ góc $\omega$ |
| 漏れリアクタンス | もれりあくたんす | điện kháng tản |
| 励磁アドミタンス | れいじあどみたんす | dẫn nạp nhánh từ hóa |
| 力率 | りきりつ | hệ số công suất |

## 8. Lên 2種/1種

- **2種:** suy ra quỹ tích dòng để hiểu đồ thị vòng tròn (円線図), đã dùng ở [[KIKAI-2-3]].
- **2種 (記述):** mômen cực đại và độ trượt tương ứng, chứng minh bằng đạo hàm theo $s$.

## Đáp án tự kiểm

1. Ở tần số thực $sf_1$, rôto có $sE_2$ và $sx_2$. Chia tử và mẫu của $I_2 = sE_2/(r_2 + jsx_2)$ cho $s$ được (2・7): $I_2 = E_2/(r_2/s + jx_2)$. Đây là biểu diễn tương đương ở $f_1$, giữ nguyên trị hiệu dụng và góc lệch dòng.
2. $P_{c2} = 3I_2^2r_2$ và $P_2 = 3I_2^2 r_2/s$. Lấy tỉ số thì $P_{c2} = sP_2$.
3. Tải tăng làm tốc độ rôto giảm, nên $s$ tăng. Khi đó $r_2/s$ giảm, tổng trở rôto giảm, nên dòng $I_2$ tăng.
4. Tổn hao đồng rôto và công suất cơ:

```calc
P2a = 10000
sa = 0.05
Pc2a = sa*P2a           #= 500
Pka = (1 - sa)*P2a      #= 9500
P2b = 11000 - 500        #= 10500
Pkb = (1 - 0.04)*P2b     #= 10080
Pob = Pkb - 150          #= 9930
etab = Pob/11000         #= 0.90273
Nsb = 120*50/4           #= 1500
omegab = 2*pi*Nsb*(1 - 0.04)/60   #= 150.80
Tob = Pob/omegab         #= 65.85
```

   Tổn hao đồng rôto {{Pc2a:.0f}} W, công suất cơ {{Pka:.0f}} W.
5. $P_2$ = {{P2b:.0f}} W, $P_k$ = {{Pkb:.0f}} W, công suất trục {{Pob:.0f}} W, hiệu suất {{etab*100:.1f}} %, mômen trục {{Tob:.1f}} N·m (chia tốc độ **thực**).
