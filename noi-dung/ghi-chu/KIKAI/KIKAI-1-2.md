---
id: KIKAI-1-2
tieu_de: Thử nghiệm máy biến áp và độ biến thiên điện áp
ja: 変圧器の試験と電圧変動率
sach: KIKAI_JP 37-46
can_truoc: KIKAI-1-1, GOC-07
goc: GOC-02, GOC-07
muc: A
---

## 1. Ý chính

Hai phép thử cho ta toàn bộ số liệu cần thiết: thử không tải đo tổn hao sắt, thử ngắn mạch đo trở kháng nội. Từ đó tính được **độ biến thiên điện áp** khi có tải (電圧変動率), là phần trăm điện áp thứ cấp thay đổi từ không tải đến đầy tải.

## 2. Suy ra từ gốc

1. **Thử không tải (無負荷試験).** Cấp điện áp định mức vào một phía, phía kia để hở. Dòng $I_0$ chỉ vài % dòng định mức nên tổn hao đồng $I_0^2r$ gần bằng 0. Công suất đọc được là tổn hao sắt, tức $V^2g_0$ của nhánh từ hóa ([[KIKAI-1-1]]). Vì vậy $g_0 = P_0/V^2$ và $b_0 = \sqrt{I_0^2 - (P_0/V)^2}/V$.
2. **Thử ngắn mạch (短絡試験).** Nối tắt phía thứ cấp, tăng điện áp sơ cấp đến khi dòng đạt $I_{1n}$. Điện áp đó là điện áp trở kháng ngắn mạch $v_1$. Vì $v_1$ chỉ vài % $V_{1n}$ nên từ thông rất nhỏ. Công suất đọc được (インピーダンスワット) $W_t$ xấp xỉ tổn hao tải ở đầy tải, gồm tổn hao đồng và tổn hao phụ.
3. **Điện trở, điện kháng.** Ở dòng định mức, $r_t' = W_t/I_{1n}^2$ và $z' = v_1/I_{1n}$ ở nhiệt độ thử t. Điện kháng $x' = \sqrt{z'^2 - r_t'^2}$ ([[GOC-06]]) được giữ khi đổi nhiệt độ ([[sach:KIKAI_JP:39]]).
4. **Đổi về 75 °C.** Điện trở đồng tăng theo nhiệt độ, còn tổn hao phụ (漂遊負荷損) thì tỉ lệ nghịch:
$$W_{75} = I^2R_t\frac{234.5+75}{234.5+t} + (W_t - I^2R_t)\frac{234.5+t}{234.5+75}$$
5. **Phần trăm.** Với $S_n = V_{1n}I_{1n}$ [VA]: $p_t = 100W_t/S_n$ và $q = 100\,I_{1n}x'/V_{1n}$ [%]. Từ tam giác trở kháng, $z_t = \sqrt{p_t^2+q^2}$ với $z_t = 100\,I_{1n}z'/V_{1n}$ [%] (1・10). Sau khi đổi về 75 °C, $p_{75} = 100W_{75}/S_n$ và $\%Z = \sqrt{p_{75}^2+q^2}$ (1・7).
6. **Dòng ngắn mạch.** Khi ngắn mạch ngay đầu cực thứ cấp, nguồn giữ điện áp định mức. Bỏ qua trở kháng nguồn và đường dây, dòng ngắn mạch xác lập quy về sơ cấp: $I_{1s} \approx V_{1n}/z' = I_{1n}\times100/\%Z$ (1・12).
7. **Độ biến thiên điện áp.** Cho máy mang dòng thứ cấp định mức ở hệ số công suất quy định, điều chỉnh để điện áp thứ cấp bằng $V_{2n}$. Cắt tải, giữ nguyên điện áp sơ cấp và tần số, đo điện áp thứ cấp $V_{20}$. Theo (1・8) [[sach:KIKAI_JP:40]], $\varepsilon = 100(V_{20}-V_{2n})/V_{2n}$ [%]. Theo đồ thị vectơ (図1・9) và công thức (1・6) của [[KIKAI-1-1]], ta chiếu hai sụt áp lên phương của V:
   - Sụt áp trên điện trở $I_{2n}r$ cùng pha với dòng, cho phần $I_{2n}r\cos\theta$.
   - Sụt áp trên điện kháng $I_{2n}x$ sớm 90° so với dòng, cho phần $I_{2n}x\sin\theta$.
   - Phần vuông góc với V rất nhỏ nên bỏ qua.

   Chia cho $V_{2n}$:
$$\varepsilon \approx p\cos\theta + q\sin\theta\qquad(1\cdot9)$$


Hình dưới là giản đồ vectơ của ví dụ 1 (sụt áp phóng đại để dễ thấy).



![Giản đồ vectơ máy biến áp: V1 = V2 + (r + jx)I và hình chiếu của sụt áp lên phương V2](hinh/mba_vecto.svg)

8. **Theo góc trở kháng.** Đặt $\tan\alpha = p/q$, tức $p = \%Z\sin\alpha$, $q = \%Z\cos\alpha$ (図1・11). Với θ có dấu (θ > 0 khi tải trễ, θ < 0 khi tải sớm) thì $\varepsilon = \%Z\sin(\alpha+\theta)$ (1・11). ε lớn nhất khi $\alpha+\theta = 90°$.

## 3. Hình dung

Thử ngắn mạch giống đo độ cản của đường ống: bơm áp nhỏ cho đến khi nước chảy đúng định mức (図1・7 [[sach:KIKAI_JP:39]]).

## 4. Ví dụ mẫu

**Ví dụ 1.** Máy một pha 30 kV·A, 3300/110 V, coi số đo đã ở 75 °C. Thử ngắn mạch ở phía 3300 V: điện áp 165 V cho dòng định mức, công suất đọc được 600 W. Tìm r, x, %Z, p, q và ε khi $\cos\theta = 0.8$ chậm pha.

```calc
I1n = 30e3/3300           #= 9.0909
Vs = 165                  # V, điện áp ngắn mạch
Wt = 600                  # W, công suất đọc được
z = Vs/I1n                #= 18.15
r = Wt/I1n**2             #= 7.26
x = sqrt(z**2 - r**2)     #= 16.63
zpct = Vs/3300*100        #= 5
p = Wt/30e3*100           #= 2
q = sqrt(zpct**2 - p**2)  #= 4.583
eps8 = p*0.8 + q*0.6      #= 4.35
```

- Quy về sơ cấp: r = {{r:.2f}} Ω, x = {{x:.2f}} Ω.
- %Z = {{zpct:.1f}} %, p = {{p:.1f}} %, q = {{q:.2f}} %, ε = {{eps8:.2f}} %.

**Ví dụ 2.** Cũng máy trên, nhưng tải có $\cos\theta = 0.4$ chậm pha. Tính ε và so với %Z.

```calc
eps4 = p*0.4 + q*sqrt(1 - 0.4**2)   #= 5
```

- ε = {{eps4:.2f}} % = {{zpct:.1f}} % = %Z. Đây là trường hợp $\alpha+\theta = 90°$: điện áp rơi lớn nhất.

Sau khi đọc sách, tự làm 例題3–8 [[sach:KIKAI_JP:37]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** cộng thẳng $\%Z = p + q$. Sai: $\%Z = \sqrt{p^2+q^2}$, vì $p$ và $q$ lệch 90°.

> **Bẫy:** lấy tổn hao đo ở $t$ °C làm tổn hao đồng ở 75 °C. Phải đổi theo mục 2 bước 4.

> **Bẫy:** tính dòng ngắn mạch bằng $I_n/\%Z$. Đúng là $I_{1n}\times100/\%Z$.

> **Bẫy:** tải **sớm pha** thì θ < 0, nên $\sin\theta$ âm và $\varepsilon \approx p\cos\theta + q\sin\theta$ vẫn đúng. Nếu dùng góc sớm dương β = −θ thì $\varepsilon \approx p\cos\beta - q\sin\beta$. ε có thể âm, tức điện áp lại tăng lên khi có tải.

## 6. Tự kiểm

1. Vì sao thử không tải đo gần đúng tổn hao sắt?
2. Vì sao điện áp ngắn mạch chỉ vài % mà vẫn cho dòng định mức?
3. Vì sao ε là tổng $p\cos\theta + q\sin\theta$ chứ không chỉ một số hạng?
4. (Tính) Máy một pha 20 kV·A, 4000/200 V, số đo đã ở 75 °C. Thử ngắn mạch: 240 V ở phía 4000 V, công suất đọc được 300 W. Tìm %Z, p, q và ε khi $\cos\theta = 0.8$ chậm pha.
5. (Tính) Thử không tải máy 10 kV·A ở 1000 V: công suất 40 W, dòng 0.25 A. Tìm $I_e$, $I_\phi$, $g_0$, $b_0$.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 無負荷試験 | むふかしけん | thử không tải |
| 短絡試験 | たんらくしけん | thử ngắn mạch |
| 短絡インピーダンス電圧 | たんらくインピーダンスでんあつ | điện áp trở kháng ngắn mạch |
| 百分率短絡インピーダンス | ひゃくぶんりつたんらくインピーダンス | trở kháng ngắn mạch %Z |
| 電圧変動率 | でんあつへんどうりつ | độ biến thiên điện áp ε |
| 百分率抵抗降下 / 百分率リアクタンス降下 | ひゃくぶんりつていこうこうか / ひゃくぶんりつリアクタンスこうか | sụt áp %R (p) / %X (q) |
| 基準巻線温度 | きじゅんまきせんおんど | nhiệt độ chuẩn cuộn dây 75 °C |

## 8. Lên 2種/1種

- **2種:** với $A = p\cos\theta + q\sin\theta$ và $B = q\cos\theta - p\sin\theta$ (p, q tính theo %), $\varepsilon = \sqrt{(100+A)^2+B^2} - 100$. Khai triển đến bậc hai: $\varepsilon \approx A + B^2/200$.
- **2種:** hệ đơn vị tương đối (pu), và tính ngắn mạch cho hệ nhiều máy bằng %Z quy về cùng công suất cơ sở.
- **2種 二次 (記述):** tự suy ra ε từ đồ thị vectơ, kể cả khi tải sớm pha.

## Đáp án tự kiểm

1. Dòng $I_0$ chỉ vài %, nên tổn hao đồng $I_0^2r$ nhỏ. Công suất đọc được là $V^2g_0$, tức tổn hao sắt.
2. Trở kháng nội $z'$ nhỏ nên $v_1 = I_{1n}z'$ cũng chỉ vài % $V_{1n}$. Điện áp thấp thì tổn hao sắt gần bằng 0.
3. Điện trở gây sụt áp cùng pha với dòng, điện kháng gây sụt áp vuông góc với điện trở. Theo phasor, $\dot V_1' = V_2 + I_2r + jI_2x$. Chiếu lên phương V₂ và bỏ qua thành phần vuông góc nhỏ, ta được ε ≈ p cosθ + q sinθ (mục 2 bước 7).

```calc
I1n4 = 20e3/4000          #= 5
zp4 = 240/4000*100        #= 6
p4 = 300/20e3*100         #= 1.5
q4 = sqrt(zp4**2 - p4**2) #= 5.809
eps4b = p4*0.8 + q4*0.6   #= 4.685
```

4. %Z = {{zp4:.1f}} %, p = {{p4:.1f}} %, q = {{q4:.2f}} %, ε = {{eps4b:.2f}} %.

```calc
Ie = 40/1000              #= 0.04
Iphi = sqrt(0.25**2 - Ie**2)   #= 0.24678
g0 = Ie/1000              #= 4e-5
b0 = Iphi/1000            #= 2.4678e-4
```

5. $I_e$ = {{Ie:.2f}} A, $I_\phi$ = {{Iphi:.4f}} A, $g_0$ = {{g0*1e6:.0f}} μS, $b_0$ = {{b0*1e6:.1f}} μS.
