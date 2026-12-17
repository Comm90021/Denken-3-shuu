---
id: KIKAI-2-3
tieu_de: Đồ thị vòng tròn và 比例推移 (dịch chuyển tỉ lệ)
ja: 誘導電動機の円線図と比例推移
sach: KIKAI_JP 88-101
can_truoc: KIKAI-2-2
goc: GOC-06
muc: B
---

## 1. Ý chính

Mômen và dòng của động cơ cảm ứng không phụ thuộc riêng r2 hay s, mà chỉ phụ thuộc **r2/s**. Vì vậy thêm điện trở vào rôto dây quấn chỉ kéo dãn đường đặc tính theo trục độ trượt, còn đỉnh mômen không đổi.

## 2. Suy ra từ gốc

1. **Dòng rôto.** Từ mạch tương đương rôto nhìn từ stato ([[KIKAI-2-2]]), chia tử và mẫu của $I_2 = sE_2/\sqrt{r_2^2+(sx_2)^2}$ cho s:
$$I_2 = \frac{E_2}{\sqrt{(r_2/s)^2 + x_2^2}}$$
   Dòng chỉ phụ thuộc $r_2/s$.
2. **Mômen.** Bỏ qua trở kháng stato và giữ $E_2$, $x_2$, $\omega_s$ cố định. Công suất khe hở là $P_2 = 3I_2^2\,r_2/s$, nên với $X = r_2/s$ ta có $P_2 = 3E_2^2\,X/(X^2+x_2^2)$ (2・25). Mômen $T = P_2/\omega_s$ với $\omega_s = 2\pi N_s/60$ ([[GOC-09]]). Chỉ X xuất hiện, nên mômen và dòng chỉ phụ thuộc $r_2/s$ khi $E_2$ và $x_2$ không đổi.
3. **比例推移.** Thêm R thì $r_2 \to r_2+R$. Để giữ cùng mômen và cùng dòng, điểm làm việc phải nằm trên cùng nhánh đặc tính (cùng phía của đỉnh). Khi đó $(r_2+R)/s_2 = r_2/s_1$. Đường đặc tính cũ dời ra theo trục độ trượt với cùng hệ số (2・28).
4. **Đỉnh mômen.** $X/(X^2+x_2^2) = 1/(X + x_2^2/X)$ lớn nhất khi $X = x_2$, tức $s_m = r_2/x_2$ (2・26). Công suất khe hở cực đại là $P_{2,\max} = 3E_2^2/(2x_2)$ [W], còn mômen cực đại là $T_{\max} = 3E_2^2/(2\omega_s x_2)$ [N·m] (2・27). Thêm R chỉ làm đỉnh dời ra xa, không làm đỉnh cao hơn.

Lúc khởi động s = 1, nên $X = r_2+R$. Đặt $r_2+R = x_2$ thì khởi động đúng tại đỉnh mômen. Đường tròn (円線図) dựng từ đo điện trở dây quấn stato, thử không tải và thử khóa rôto ([[sach:KIKAI_JP:89]], [[sach:KIKAI_JP:90]]).

## 3. Hình dung

Thêm điện trở rôto giống kéo dãn đường cong mômen–tốc độ theo độ trượt: hình dáng giữ nguyên, đỉnh không cao hơn, chỉ đến ở tốc độ thấp hơn.

![Đường đặc tính mômen–tốc độ khi thêm điện trở rôto: đỉnh giữ nguyên, s_m dịch tỉ lệ](hinh/dac_tinh_kdb.svg)

## 4. Ví dụ mẫu

**Ví dụ 1 (khởi động bằng điện trở rôto).** Rôto dây quấn 6 cực, 50 Hz, $r_2$ = 0.02 Ω, độ trượt đầy tải 0.04. Muốn mômen khởi động bằng đầy tải, cần thêm bao nhiêu điện trở?

```calc
f = 50
p = 6
Ns = 120*f/p              #= 1000
s1 = 0.04
r2 = 0.02
N1 = Ns*(1-s1)            #= 960
X1 = r2/s1                #= 0.5
R = X1 - r2               #= 0.48
```

- Tốc độ đồng bộ {{Ns:.0f}} min⁻¹, tốc độ đầy tải {{N1:.0f}} min⁻¹.
- Dùng 比例推移: điểm đầy tải cũ dịch đến s = 1, giữ cả mômen và dòng rôto. Điện trở tổng lúc khởi động phải bằng $r_2/s_1 = {{X1:.2f}}$ Ω, nên R = {{R:.2f}} Ω.

**Ví dụ 2 (đổi tốc độ, giữ mômen).** Động cơ 4 cực, 60 Hz, đầy tải s = 0.03. Tăng điện trở rôto lên 3 lần.

```calc
NsB = 120*60/4            #= 1800
sB = 0.03
N0B = NsB*(1-sB)          #= 1746
kB = 3
sB2 = kB*sB               #= 0.09
NB2 = NsB*(1-sB2)         #= 1638
```

- Độ trượt mới là {{kB:.0f}} × {{sB:.2f}} = {{sB2:.2f}}, tốc độ giảm từ {{N0B:.0f}} xuống {{NB2:.0f}} min⁻¹. $P_2$ không đổi, còn tổng tổn hao điện trở thứ cấp $sP_2$ tăng 3 lần. Vì dòng giữ nguyên, tổn hao trong dây quấn rôto không đổi, phần tăng tỏa ở điện trở ngoài.

Sau khi đọc sách, tự làm 例題10–18 [[sach:KIKAI_JP:95]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** 比例推移 cho mômen, dòng, $P_2$ và dòng stato trùng nhau tại hai điểm tương ứng. Công suất cơ và hiệu suất không dời theo cùng cách.

> **Bẫy:** thêm điện trở làm đỉnh mômen dời ra xa, không làm đỉnh cao hơn. Mômen cực đại không phụ thuộc r2 (例題12).

> **Nhớ:** trên đồ thị vòng tròn, đoạn ab ứng với tổn hao không tải, và $\cos\theta$ = độ dài $Pb$/độ dài $OP$ (例題15).

## 6. Tự kiểm

1. Vì sao thêm điện trở rôto không làm mômen cực đại tăng lên?
2. Vì sao mômen và dòng stato phụ thuộc $r_2/s$ (cùng điện áp và tần số)?
3. Vì sao hiệu suất không theo quy tắc 比例推移 như mômen?
4. (Tính) Rôto dây quấn 8 cực, 50 Hz, $r_2$ = 0.03 Ω, đầy tải s = 0.05. Tìm R để mômen khởi động bằng đầy tải.
5. (Tính) Vẫn động cơ trên, $r_2$ tăng gấp đôi, mômen đầy tải không đổi. Tìm độ trượt mới và tốc độ.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 比例推移 | ひれいすいい | dịch chuyển tỉ lệ |
| 円線図 | えんせんず | đồ thị vòng tròn |
| 停動トルク | ていどうトルク | mômen cực đại trên đặc tính mômen–tốc độ |
| 始動トルク | しどうトルク | mômen khởi động, đo khi rôto đứng yên (s = 1) |
| 同期ワット | どうきわっと | công suất khe hở |
| 二次銅損 | にじどうそん | tổn hao đồng rôto |
| 無負荷試験 | むふかしけん | thí nghiệm không tải |
| 拘束試験 | こうそくしけん | thí nghiệm khóa rôto |
| 巻線形 | まきせんがた | rôto dây quấn |

## 8. Lên 2種/1種

- **2種 一次:** đọc các đại lượng trên đường tròn (円線図) đã dựng ở 3種 để tính hiệu suất ở từng tải.
- **2種 二次 (記述):** tự suy ra $P_2$ từ mạch tương đương và chứng minh $s_m = r_2/x_2$.

## Đáp án tự kiểm

1. Đỉnh mômen đạt khi $r_2/s = x_2$. Điều kiện này có chứa r₂, nên r₂ quyết định tốc độ tại đỉnh. Giá trị đỉnh $3E_2^2/(2\omega_s x_2)$ không phụ thuộc r₂. R chỉ dời vị trí đỉnh.
2. Với điện áp, tần số và tham số còn lại giữ nguyên, tổng điện trở thứ cấp chia cho s giữ nguyên làm mạch tương đương nhìn từ stato giữ nguyên. Do đó dòng stato, dòng rôto, $P_2$ và mômen trùng nhau tại hai điểm tương ứng. Công suất cơ $(1-s)P_2$ và hiệu suất còn phụ thuộc s.
3. Phần tăng của $sP_2$ khi thêm điện trở ngoài tỏa ở điện trở ngoài. Công suất cơ $(1-s)P_2$ đổi theo s, nên hiệu suất đổi khi s đổi.

```calc
R4 = 0.03/0.05 - 0.03     #= 0.57
s4b = 2*0.05              #= 0.1
N4b = 750*(1-s4b)         #= 675
```

4. Điện trở cần thêm là R = {{R4:.2f}} Ω.
5. Độ trượt mới là {{s4b:.2f}}, tốc độ là {{N4b:.0f}} min⁻¹.
