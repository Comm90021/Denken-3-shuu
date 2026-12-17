---
id: KIKAI-4-4
tieu_de: Động cơ đồng bộ: công suất, đường cong V, khởi động
ja: 同期電動機の特性
sach: KIKAI_JP 185-195
can_truoc: KIKAI-4-2
goc: GOC-07
muc: A
---

## 1. Ý chính

Động cơ đồng bộ quay đúng tốc độ đồng bộ $N_s = 120f/p$ ở mọi mức tải, miễn là còn giữ được đồng bộ. Tải chỉ làm góc tải δ thay đổi. Mômen tỉ lệ với $\sin\delta$. Dòng kích từ không đổi công suất cơ, nhưng đổi dòng điện và hệ số công suất. Thiếu kích từ thì dòng trễ pha, quá kích từ thì dòng sớm pha. Vì động cơ tự nó không có mômen khi đứng yên nên phải có cách khởi động riêng.

## 2. Suy ra từ gốc

1. **Vì sao tốc độ cố định.** Từ trường quay do dòng xoay chiều ở stato tạo ra có tốc độ $N_s = 120f/p$ ([[KIKAI-4-1]]). Rôto có từ trường một chiều, bị từ trường quay này "hút" và quay cùng tốc độ. Nếu hai tốc độ khác nhau, mômen đổi chiều liên tục nên không quay được ([[sach:KIKAI_JP:186]]).
2. **Mạch tương đương.** Khi không kể tổn hao, động cơ có sức phản điện động E (lệch sau V một góc δ) và sụt áp $jX_s\dot I$:
$$\dot V = \dot E + jX_s\dot I$$
   Đây là cùng mạch với máy phát ở [[KIKAI-4-2]], chỉ đổi chiều dòng điện (máy phát có $\dot E = \dot V + jX_s\dot I$).
3. **Công suất.** Từ phương trình trên, $X_sI\cos\varphi = E\sin\delta$ và $P = VI\cos\varphi$, nên một pha có $P_1 = VE\sin\delta/X_s$. Ba pha, điện áp pha:
$$P_3 = \frac{3VE}{X_s}\sin\delta\qquad(4\text{・}12)$$
   Với điện áp dây, công thức là $V_lE_l\sin\delta/X_s$, không có số 3 ([[GOC-08]]).
4. **Mômen.** Công suất ra $P_3 = \omega_sT$ với $\omega_s = 2\pi N_s/60$ ([[GOC-09]]). Vì động cơ quay đúng tốc độ đồng bộ nên ω = $\omega_s$:
$$T = \frac{P_3}{\omega_s} = \frac{3VE}{\omega_sX_s}\sin\delta\qquad(4\text{・}14)$$
   Mômen tăng theo δ đến 90°. Quá mức này thì máy mất đồng bộ (脱出トルク).
5. **Đường cong V** (位相特性曲線, 図4・31). Giữ V và công suất P không đổi. Chia dòng thành hai thành phần:
   - thành phần cùng pha V, $I_p$: $I_p = P/(3V)$, cố định vì P cố định;
   - thành phần vuông góc, $I_r$: đây là phần phản kháng (lấy dấu dương khi trễ pha).

   Từ $\dot V = \dot E + jX_s\dot I$, phần cùng phương V cho $E\cos\delta = V - X_sI_r$. Khi đổi kích từ, E đổi, nên $I_r$ đổi:
   - thiếu kích từ, $E\cos\delta < V$, nên $I_r > 0$: dòng **trễ** pha, giống cuộn cảm;
   - quá kích từ, $E\cos\delta > V$, nên $I_r < 0$: dòng **sớm** pha, giống tụ điện.

   Dòng $I = \sqrt{I_p^2 + I_r^2}$ nhỏ nhất khi $I_r = 0$, tức $\cos\varphi = 1$, nên đường dòng theo kích từ có dạng chữ V. Tải càng lớn thì chữ V càng dịch lên trên và hơi sang phải ([[sach:KIKAI_JP:188]]). Động cơ đồng bộ chạy không tải chỉ để chỉnh kích từ, phát hay hút công suất phản kháng cho lưới, gọi là máy bù đồng bộ (同期調相機).

   ![Đường cong V: dòng phần ứng theo dòng kích từ ở ba mức tải](hinh/duong_cong_v.svg)

6. **Khởi động** (図4・33, 図4・34). Lúc đứng yên không có mômen đồng bộ, nên phải kéo rôto lên gần tốc độ đồng bộ rồi mới cấp kích từ một chiều.
   - **Tự khởi động (自己始動法):** thanh đồng hoặc đồng thau đặt trong rãnh mặt cực, hai đầu nối tắt, tức cuộn cản (制動巻線), làm việc như lồng sóc của [[KIKAI-2-5]]. Lúc này cuộn kích từ phải được nối tắt qua điện trở: để hở thì từ trường quay cảm ứng điện áp rất cao trên nó. Có thể giảm áp khi khởi động (cuộn kháng, biến áp tự ngẫu) như động cơ cảm ứng.
   - **Máy lớn:** dùng động cơ khởi động riêng (始動電動機法), hoặc khởi động đồng bộ, khởi động tần số thấp (低周波始動法).
7. **Dao động (乱調).** Khi tần số nguồn hay mômen tải dao động theo chu kỳ, rôto lắc tới lui quanh góc tải; lắc mạnh thì mất đồng bộ. Lúc rôto lắc, dòng cảm ứng chạy trong cuộn cản sinh mômen hãm lắc. Vì vậy cuộn cản cần điện trở **nhỏ** để chống dao động, nhưng cần điện trở **lớn** để có mômen khởi động lớn (例題20).

## 3. Hình dung

Rôto giống một nam châm được từ trường quay kéo theo bằng sợi dây chun. Tải kéo nam châm lùi lại một góc δ; lực kéo lớn nhất khi δ = 90°, vượt qua thì nam châm tuột khỏi nhịp. Xem 図4・28 ([[sach:KIKAI_JP:186]]) và 図4・31 ([[sach:KIKAI_JP:188]]).

## 4. Ví dụ mẫu

**Ví dụ 1 (công suất, tốc độ, mômen).** Động cơ đồng bộ 3 pha, đấu Y, 6 kV, 50 Hz, 6 cực, $X_s$ = 9 Ω/pha. Công suất ra 2 MW (bỏ qua tổn hao), góc tải δ = 20°. Tìm sức điện động pha, tốc độ đồng bộ và mômen.

```calc
Vl = 6000
Xs = 9
P3 = 2e6
delta = radians(20)
V1 = Vl/sqrt(3)                  #= 3464.1
E1 = P3*Xs/(3*V1*sin(delta))     #= 5065
Ns = 120*50/6                    #= 1000
omegas = 2*pi*Ns/60              #= 104.72
T = P3/omegas                    #= 19099
```

- Sức điện động pha E = {{E1:.0f}} V, lớn hơn điện áp pha {{V1:.0f}} V, nên máy đang quá kích từ.
- Tốc độ đồng bộ {{Ns:.0f}} min$^{-1}$, mômen {{T:.0f}} N·m.

**Ví dụ 2 (đường cong V).** Cùng động cơ, công suất ra mỗi pha $P/3$ không đổi. Tìm dòng và hệ số công suất khi $E$ = 3300 V (thiếu kích từ) và $E$ = 4500 V (quá kích từ). So với điểm cosφ = 1.

```calc
Pph = P3/3                        #= 666667
I1 = Pph/V1                       #= 192.45
E0 = sqrt(V1**2 + (Xs*I1)**2)     #= 3873
E2 = 3300
sd2 = Pph*Xs/(V1*E2)              #= 0.52484
Ia2 = sqrt((V1 - E2*sqrt(1 - sd2**2))**2 + (E2*sd2)**2)/Xs   #= 205.8
cos2 = Pph/(V1*Ia2)               #= 0.9352
E3 = 4500
sd3 = Pph*Xs/(V1*E3)              #= 0.38490
Ia3 = sqrt((V1 - E3*sqrt(1 - sd3**2))**2 + (E3*sd3)**2)/Xs   #= 207.1
cos3 = Pph/(V1*Ia3)               #= 0.9293
```

- Khi $\cos\varphi = 1$: $E$ = {{E0:.0f}} V, dòng {{I1:.1f}} A là nhỏ nhất.
- Thiếu kích từ, $E$ = {{E2:.0f}} V: dòng {{Ia2:.1f}} A, trễ pha, $\cos\varphi$ = {{cos2:.3f}}.
- Quá kích từ, $E$ = {{E3:.0f}} V: dòng {{Ia3:.1f}} A, sớm pha, $\cos\varphi$ = {{cos3:.3f}}.
- Hai phía đều lớn hơn điểm giữa. Đường biểu diễn có dạng chữ V.

Sau khi đọc sách, tự làm 例題15–21 [[sach:KIKAI_JP:191]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** nghĩ động cơ đồng bộ có mômen khởi động lớn. Đứng yên thì không có mômen đồng bộ, nên phải có cuộn cản hoặc động cơ phụ.

> **Bẫy:** cho rằng đổi kích từ là đổi công suất. Công suất do tải quyết định. Kích từ chỉ đổi dòng và hệ số công suất.

> **Bẫy:** quá kích từ thì dòng trễ pha. Đúng là quá kích từ thì dòng sớm pha (như tụ), thiếu kích từ thì trễ pha (như cuộn cảm) (図4・31).

> **Bẫy:** nghĩ động cơ đồng bộ không bao giờ mất đồng bộ. Tần số nguồn hay mômen tải dao động thì có thể sinh dao động (乱調) rồi mất đồng bộ (例題19).

> **Nhớ:** $T = P_3/\omega_s$ và $T \propto \sin\delta$. Tới δ = 90° là mômen cực đại (脱出トルク), vượt qua là mất đồng bộ.

## 6. Tự kiểm

1. Vì sao động cơ đồng bộ quay đúng $N_s$ dù tải thay đổi?
2. Vì sao đổi dòng kích từ không làm đổi công suất ra của động cơ?
3. Vì sao đường cong V có điểm dòng nhỏ nhất? Tại điểm đó hệ số công suất là bao nhiêu? Bên trái và bên phải điểm đó, dòng trễ hay sớm pha?
4. (Tính) Động cơ đồng bộ 3 pha đấu Y, 3300 V, 4 cực, 50 Hz, $X_s$ = 10 Ω/pha, công suất ra 1 MW (bỏ qua tổn hao), góc tải δ = 30°. Tìm sức điện động pha, tốc độ đồng bộ và mômen.
5. (Tính) Cùng động cơ ở câu 4, công suất ra 1 MW, cosφ = 1. Tìm sức điện động pha và dòng điện.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 位相特性曲線 / V曲線 | いそうとくせいきょくせん / ブイきょくせん | đường cong V (dòng theo kích từ) |
| 同期調相機 | どうきちょうそうき | máy bù đồng bộ |
| 制動巻線 | せいどうまきせん | cuộn cản (cuộn khởi động) |
| 引入れトルク | ひきいれトルク | mômen kéo vào đồng bộ |
| 脱出トルク | だっしゅつトルク | mômen cực đại trước khi mất đồng bộ |
| 乱調 | らんちょう | dao động (乱調) của rôto |
| 自己始動法 | じこしどうほう | khởi động tự thân bằng cuộn cản |
| 始動電動機法 | しどうでんどうきほう | khởi động bằng động cơ phụ |

## 8. Lên 2種/1種

- **2種:** công suất phản kháng động cơ cấp cho lưới $Q = \dfrac{3V(E\cos\delta - V)}{X_s}$ (dương khi quá kích từ) và giới hạn vận hành của máy đồng bộ trên mặt phẳng P–Q.
- **2種/1種:** phương trình chuyển động của rôto quanh góc tải để phân tích dao động (乱調) và ổn định.

## Đáp án tự kiểm

1. Từ trường quay ở stato có tốc độ $N_s$, rôto bị kéo theo với cùng tốc độ, không có trượt. Tải chỉ làm góc δ thay đổi.
2. $P_3 = 3VE\sin\delta/X_s$ là công suất do tải quyết định. Đổi kích từ làm E đổi và δ đổi theo để P không đổi. Chỉ dòng và hệ số công suất thay đổi.
3. $I = \sqrt{I_p^2 + I_r^2}$, với $I_p$ cố định. Dòng nhỏ nhất khi $I_r = 0$, tức $\cos\varphi = 1$. Bên trái (thiếu kích từ) dòng trễ pha, bên phải (quá kích từ) dòng sớm pha.

```calc
Xs4 = 10
P4 = 1e6
V4 = 3300/sqrt(3)                #= 1905.3
E4 = P4*Xs4/(3*V4*sin(radians(30)))   #= 3498.8
Ns4 = 120*50/4                   #= 1500
T4 = P4/(2*pi*Ns4/60)            #= 6366
I5 = P4/3/V4                     #= 174.96
E5 = sqrt(V4**2 + (Xs4*I5)**2)   #= 2586.7
```

4. Sức điện động pha {{E4:.0f}} V, tốc độ đồng bộ {{Ns4:.0f}} min$^{-1}$, mômen {{T4:.0f}} N·m.
5. Sức điện động pha {{E5:.0f}} V, dòng điện {{I5:.1f}} A (cosφ = 1).
