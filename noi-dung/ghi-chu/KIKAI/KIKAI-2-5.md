---
id: KIKAI-2-5
tieu_de: Các cách khởi động động cơ cảm ứng
ja: 誘導電動機の始動方法
sach: KIKAI_JP 107-115
can_truoc: KIKAI-2-3
goc: GOC-08
muc: A
---

## 1. Ý chính

Lúc khởi động, rôto đứng yên nên s = 1 và trở kháng rất nhỏ, dòng vào lớn gấp 5–7 lần định mức. Nhưng dòng này lệch pha nhiều (hệ số công suất thấp), nên mômen khởi động không lớn tương xứng với dòng. Mọi cách khởi động đều nhằm **giảm dòng** hoặc **tăng mômen** (bằng điện trở rôto). Giảm điện áp thì mômen giảm theo **bình phương** điện áp, còn dòng động cơ chỉ giảm theo bậc nhất.

## 2. Suy ra từ gốc

1. **Dòng khởi động.** Từ mạch tương đương ([[KIKAI-2-2]]), đặt s = 1 và bỏ qua nhánh từ hóa. Mạch một pha quy về stato, với $r_2'$, $x_2'$ là tham số rôto đã quy đổi:
$$I_s = \frac{V_{pha}}{Z_s},\qquad Z_s = \sqrt{(r_1+r_2')^2+(x_1+x_2')^2} \qquad (2\cdot30)$$
   Khi vận hành, s nhỏ làm $r_2/s$ lớn, trở kháng lớn, dòng nhỏ. Khi khởi động, $r_2/s = r_2$ là nhỏ nhất, trở kháng nhỏ, dòng lớn.
2. **Mômen khởi động.** Công suất vào rôto lúc s = 1 là $P_2 = 3I_s^2 r_2'$ (máy ba pha), nên
$$T_{ws} = \frac{P_2}{\omega_s} = \frac{3V_{pha}^2\,r_2'}{\omega_s Z_s^2} \qquad (2\cdot31)$$
   Công suất vào rôto $P_2$ được gọi là 同期ワット ([[KIKAI-2-2]]). Chia cho $\omega_s$ thì ra N·m. Mômen tỉ lệ $V_{pha}^2$, còn dòng tỉ lệ $V_{pha}$. Vì $r_1, r_2$ nhỏ hơn nhiều so với x nên hệ số công suất lúc khởi động thấp (2・32): dòng lớn nhưng mômen nhỏ.
3. **Giảm điện áp đầu vào với hệ số k (0 < k < 1).** Điện áp vào động cơ còn $kV_1$, nên dòng động cơ còn k và mômen còn $k^2$.
   - **Điện kháng nối tiếp** (リアクトル): tạo sụt áp, nên động cơ nhận $kV_1$. Dòng còn k, mômen còn $k^2$.
   - **Biến áp tự ngẫu** (始動補償器) tỉ số k: động cơ nhận $kV_1$ như trên. Công suất phía lưới bằng công suất phía động cơ, nên dòng phía lưới là $k \times$ (dòng động cơ) = $k^2 I_s$, với $I_s$ là dòng khởi động trực tiếp như ở bước 1. Mômen vẫn là $k^2$.
4. **Y-Δ.** Khi đấu Y, điện áp pha là $V/\sqrt3$ (theo [[GOC-08]]). Dòng dây lúc Y bằng dòng pha $(V/\sqrt3)/Z$. Lúc Δ, dòng dây là $\sqrt3\,V/Z$. Tỉ số $= (1/\sqrt3)/\sqrt3 = 1/3$. Mômen tỉ lệ bình phương điện áp pha nên cũng là $1/3$.

![Ba cuộn stato đấu Y lúc khởi động và đấu Δ lúc chạy](hinh/kikai25_so_do.svg)

5. **Rôto dây quấn.** Thêm điện trở R vào rôto, lúc khởi động điện trở rôto thành $r_2+R$. Theo 比例推移 ([[KIKAI-2-3]]), và bỏ qua trở kháng stato như sách, mômen khởi động lớn nhất khi $r_2 + R = x_2$. Dòng khởi động giảm khi R tăng. Sách ghi tăng R làm tăng mômen khởi động chỉ khi $r_2+R < x_2$.
6. **Lồng sóc đặc biệt.** Lúc khởi động $f_2 = f$ lớn, dòng dồn ra mặt ngoài thanh dẫn (hiệu ứng mặt ngoài) nên điện trở hiệu dụng lớn, giống như có R thêm vào. Lúc chạy $f_2 = sf$ nhỏ, dòng phân bố đều hơn trên tiết diện thanh và điện trở hiệu dụng nhỏ. Lồng sóc kép: lồng ngoài có điện trở lớn và điện kháng nhỏ, lồng trong có điện trở nhỏ và điện kháng lớn. Khởi động: dòng ở lồng ngoài; chạy gần đồng bộ: dòng ở lồng trong.

## 3. Hình dung

Đóng điện thẳng vào động cơ đang đứng yên giống như mở toang van vào một ống nước trống. Nước (dòng) ào vào rất mạnh, nhưng phần lớn chỉ làm rung đường ống (phần phản kháng) chứ không đẩy được bao nhiêu (mômen).

Có hai cách xử lý:
- **Vặn bớt van**, tức giảm điện áp. Nhưng lực đẩy giảm theo bình phương.
- **Đổi cách nước đẩy**, tức thêm điện trở vào rôto (比例推移). Dòng giảm mà lực đẩy còn tăng.

## 4. Ví dụ mẫu

**Ví dụ 1 (Y-Δ và điều kiện tải).** Động cơ lồng sóc có dòng định mức $I_r$ = 20 A, mômen định mức $T_n$ = 30 N·m. Khi đấu Δ, dòng khởi động là $6I_r$ và mômen khởi động là $1.6T_n$. Tải lúc khởi động là 20 N·m. Có khởi động được bằng Y-Δ không?

```calc
Ir = 20
Id = 6*Ir                 #= 120
Iy = Id/3                 #= 40
Tn = 30
Td = 1.6*Tn               #= 48
Ty = Td/3                 #= 16
TL = 20
```

- Dòng khởi động: {{Id:.0f}} A khi đấu Δ, {{Iy:.0f}} A khi đấu Y.
- Mômen khởi động: {{Td:.0f}} N·m khi đấu Δ, {{Ty:.0f}} N·m khi đấu Y.
- Tải {{TL:.0f}} N·m lớn hơn mômen khi đấu Y {{Ty:.0f}} N·m, nên đấu Y không bắt đầu quay được. Đấu Δ, mômen {{Td:.0f}} N·m đủ để bắt đầu tăng tốc. Muốn biết có lên được tốc độ làm việc, phải so hai đặc tính mômen theo tốc độ.

![So dòng và mômen khởi động: đóng thẳng, Y-Δ, tự ngẫu k = 0.6 (số của ví dụ 1–2)](hinh/kikai25_so_sanh.svg)

**Ví dụ 2 (biến áp tự ngẫu, k = 0.6).** Dùng lại động cơ trên, khởi động bằng biến áp tự ngẫu tỉ số k = 0.6, so với khởi động trực tiếp.

```calc
k = 0.6
Ik = k*Id                 #= 72
Il = k**2*Id              #= 43.2
Tk = k**2*Td              #= 17.28
pk = k**2*100             #= 36
```

- Dòng vào động cơ là {{Ik:.0f}} A, còn dòng phía lưới chỉ là {{Il:.1f}} A.
- Mômen khởi động còn {{Tk:.2f}} N·m, tức là {{pk:.0f}} % so với trực tiếp. Mômen giảm theo $k^2$ nên không đủ cho tải 20 N·m.

**Ví dụ 3 (rôto dây quấn, R = $x_2 - r_2$).** Rôto dây quấn có $r_2$ = 0.05 Ω và $x_2$ = 0.3 Ω (quy về một pha). Thêm R để $r_2 + R = x_2$. Ở s = 1, bỏ qua stato: $T \propto \dfrac{r_2+R}{(r_2+R)^2+x_2^2}$ và $I \propto \dfrac{1}{\sqrt{(r_2+R)^2+x_2^2}}$.

```calc
r2 = 0.05
x2 = 0.3
R = x2 - r2               #= 0.25
Tr0 = r2/(r2**2+x2**2)    #= 0.5405
TrR = (r2+R)/((r2+R)**2+x2**2)   #= 1.6667
kT = TrR/Tr0              #= 3.083
IR = sqrt(r2**2+x2**2)/sqrt((r2+R)**2+x2**2)   #= 0.717
```

- Điện trở thêm vào R = {{R:.2f}} Ω.
- Mômen khởi động tăng gấp {{kT:.2f}} lần, còn dòng khởi động chỉ còn {{IR:.3f}} lần. Đây là lý do rôto dây quấn khởi động bằng R.

Sau khi đọc sách, tự làm 例題22–24 [[sach:KIKAI_JP:113]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** Y-Δ làm cả dòng dây lẫn mômen về 1/3. Nếu tải khởi động lớn hơn mômen khởi động Y thì không khởi động được (Ví dụ 1).

> **Bẫy:** với biến áp tự ngẫu tỉ số k, dòng phía lưới là $k^2$ chứ không phải k. Dòng phía động cơ mới là k (例題23: 単巻変圧器の一次側).

> **Nhớ:** lúc khởi động hệ số công suất thấp nên dòng lớn không kéo theo mômen lớn. Mômen tỉ lệ $V^2$, dòng tỉ lệ V.

> **Nhớ:** động cơ một pha chỉ có dây quấn chính thì mômen khởi động tổng bằng 0. Cần khởi động phân pha, tụ với cuộn phụ, vòng chập, hoặc kiểu đẩy (反発始動形).

## 6. Tự kiểm

1. Vì sao lúc khởi động dòng lớn nhưng mômen lại nhỏ?
2. Vì sao hạ điện áp làm mômen giảm nhiều hơn dòng?
3. Vì sao động cơ một pha không tự khởi động được?
4. (Tính) Động cơ có $I_r$ = 15 A. Khởi động trực tiếp, dòng là $6I_r$ và mômen là $2.0T_n$ với $T_n$ = 40 N·m. Tìm dòng và mômen khi khởi động Y-Δ.
5. (Tính) Dùng biến áp tự ngẫu tỉ số k = 0.8 để khởi động động cơ có dòng khởi động trực tiếp 90 A. Tìm dòng phía lưới và mômen khởi động so với trực tiếp.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 始動電流 | しどうでんりゅう | dòng khởi động |
| 始動トルク | しどうとるく | mômen khởi động |
| 始動抵抗器 | しどうていこうき | điện trở khởi động (rôto dây quấn) |
| 始動補償器 | しどうほしょうき | biến áp khởi động (biến áp tự ngẫu) |
| 単巻変圧器 | たんまきへんあつき | biến áp tự ngẫu |
| 全電圧始動 | ぜんでんあつしどう | khởi động trực tiếp ở điện áp định mức |
| 比例推移 | ひれいすいい | dịch chuyển tỉ lệ (dùng để khởi động) |
| 深みぞかご形 | ふかみぞかごがた | lồng sóc rãnh sâu |
| 二重かご形 | にじゅうかごがた | lồng sóc kép |
| ゲルゲス現象 | げるげすげんしょう | hở một pha thứ cấp rôto dây quấn; máy chỉ tăng tốc tới khoảng một nửa tốc độ đồng bộ |

## 8. Lên 2種/1種

- **2種 二次 (記述):** từ mạch tương đương chứng minh $T_s \propto V^2$ và $I_s \propto V$, rồi suy ra tỉ lệ cho từng cách giảm điện áp.
- **1種:** tính dòng và mômen khởi động của lồng sóc kép từ hai nhánh rôto, mỗi nhánh có điện trở và điện kháng riêng.

## Đáp án tự kiểm

1. Dòng tỉ lệ $V_{pha}/Z_s$, còn mômen tỉ lệ $3V_{pha}^2r_2'/Z_s^2$ (Z_s là trở kháng đã quy về stato). Hệ số công suất thấp làm dòng lớn không sinh ra mômen tương ứng.
2. Dòng tỉ lệ V, mômen tỉ lệ $V^2$ ((2・31)). Giảm điện áp k lần thì dòng còn k lần, mômen còn $k^2$.
3. Lúc s = 1 chỉ có từ trường đập mạch nên mômen khởi động tổng bằng 0. Cần cuộn phụ lệch pha, tụ, vòng chập hoặc kiểu đẩy (反発始動形).

```calc
Ir4 = 15
Ist4 = 6*Ir4              #= 90
Iy4 = Ist4/3              #= 30
Tn4 = 40
Ty4 = 2*Tn4/3             #= 26.67
kk = 0.8
Il5 = kk**2*90            #= 57.6
Tr5 = kk**2               #= 0.64
```

4. Dòng khởi động Y-Δ là {{Iy4:.0f}} A, mômen là {{Ty4:.2f}} N·m.
5. Dòng phía lưới là {{Il5:.1f}} A, mômen khởi động còn {{Tr5:.2f}} lần so với trực tiếp.
