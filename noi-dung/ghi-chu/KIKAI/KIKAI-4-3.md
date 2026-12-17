---
id: KIKAI-4-3
tieu_de: Đặc tính máy phát đồng bộ: tỉ số ngắn mạch, chạy song song
ja: 同期発電機の特性
sach: KIKAI_JP 175-184
can_truoc: KIKAI-4-2
goc: GOC-06
muc: A
---

## 1. Ý chính

Hai đường thí nghiệm, không tải và ngắn mạch, cho biết gần như toàn bộ đặc tính của máy phát đồng bộ. Từ chúng lấy ra **tỉ số ngắn mạch** $K_s$. Đại lượng này quyết định trở kháng đồng bộ, độ biến thiên điện áp, và kích thước của máy. Muốn nối máy vào lưới đang chạy thì trước đó phải làm cho sức điện động của máy khớp với lưới về tần số, độ lớn và pha.

## 2. Suy ra từ gốc

1. **Đường không tải.** Chạy ở tốc độ định mức, mạch ngoài hở, tăng dòng kích từ $I_f$ và đo điện áp: $V_0 = E$. Chưa bão hòa thì E tỉ lệ với $I_f$ ([[KIKAI-4-1]]); lõi sắt bão hòa thì E tăng chậm lại, đường cong bẻ xuống ([[sach:KIKAI_JP:176]]).
2. **Đường ngắn mạch.** Nối tắt đầu ra, chạy ở tốc độ định mức, đo dòng ngắn mạch $I_s$ theo $I_f$. Mạch chỉ còn $X_s$ ($r_a$ rất nhỏ) nên dòng ngắn mạch trễ E gần 90°: phản ứng phần ứng khử từ, mạch từ không bão hòa, $I_s$ tỉ lệ với $I_f$. Đường ngắn mạch là đường thẳng qua gốc ([[sach:KIKAI_JP:177]]).
3. **Tỉ số ngắn mạch.** Gọi $I'_f$ là kích từ để đường không tải cho $V_n$, và $I''_f$ là kích từ để đường ngắn mạch cho $I_n$. Vì đường ngắn mạch là đường thẳng qua gốc, cùng kích từ $I'_f$ cho dòng ngắn mạch $I_s$. Hai tam giác đồng dạng cho
$$K_s = \frac{I'_f}{I''_f} = \frac{I_s}{I_n}\qquad(4\text{・}7)$$

Hình dưới vẽ hai đường thí nghiệm cho máy B ở ví dụ 2.

![Đường không tải bão hòa và đường ngắn mạch thẳng, đánh dấu I'f, I''f và Ks](hinh/db_bao_hoa.svg)
4. **Liên hệ với trở kháng.** Tại $I'_f$, sức điện động pha là $E = V_n/\sqrt3$. Ngắn mạch thì $I_s = E/Z_s$, nên
$$Z_s = \frac{V_n/\sqrt3}{I_s}\qquad(4\text{・}8)$$
   Đổi sang phần trăm theo định nghĩa (4・9): $\%Z_s = \dfrac{Z_sI_n}{V_n/\sqrt3}\times100 = \dfrac{I_n}{I_s}\times100$, nên
$$\%Z_s = \frac{100}{K_s}\qquad(4\text{・}10)$$
   Tức là $I_s = K_sI_n = I_n\cdot 100/\%Z_s$. Trở kháng $Z_s$ này chính là trở kháng đồng bộ ở [[KIKAI-4-2]] khi bỏ qua $r_a$.
5. **Độ biến thiên điện áp.** Định nghĩa: $\varepsilon = (V_0 - V_n)/V_n \times 100$ (4・11), với $V_0$ là điện áp đầu cực khi bỏ tải, giữ nguyên kích từ và tốc độ. Với máy chưa bão hòa, $V_0 = E$, và E tính như (4・3) ở [[KIKAI-4-2]]:
$$E = \sqrt{(V + Z_sI\sin\theta)^2 + (Z_sI\cos\theta)^2}$$
   Khi đã bão hòa, E thực tế nhỏ hơn số này, nên ε thực tế cũng nhỏ hơn. Sách dùng phương pháp 起磁力法 hoặc 起電力法 để tính chính xác hơn.
6. **Máy nhiều sắt, máy nhiều đồng** (表4・1). Bớt vòng dây phần ứng thì phản ứng phần ứng và $Z_s$ nhỏ đi, nhưng muốn đủ điện áp ($E = 4.44fw\Phi$) thì phải tăng từ thông kích từ, tức cực từ và khe hở lớn hơn: nhiều sắt, $K_s$ lớn. Làm ngược lại thì được máy nhiều đồng, $K_s$ nhỏ.

| | Máy nhiều sắt (鉄機械, $K_s$ lớn) | Máy nhiều đồng (銅機械, $K_s$ nhỏ) |
|---|---|---|
| Cấu tạo | khe hở lớn, ít vòng dây phần ứng; to, nặng, đắt | khe hở nhỏ, nhiều vòng dây; nhỏ, nhẹ |
| Phản ứng phần ứng, $Z_s$ | nhỏ | lớn |
| ε, độ ổn định | ε nhỏ, ổn định cao | ε lớn, ổn định thấp |
| Tổn hao | tổn hao sắt lớn, hiệu suất thấp | tổn hao đồng lớn, hiệu suất cao |

7. **Tự kích từ** (自己励磁現象, 図4・24). Máy phát không tải, chưa kích từ, nối vào đường dây dài (tải điện dung). Từ dư ở cực sinh một điện áp nhỏ, đẩy dòng nạp sớm pha vào đường dây. Dòng sớm pha thì tăng từ ([[KIKAI-4-1]]), nên điện áp tăng, dòng nạp lại tăng; cứ thế điện áp lên đến giao điểm của đặc tính nạp đường dây với đặc tính bão hòa của máy khi dòng sớm pha, có thể thành quá áp. Cách chống là giảm dòng nạp mỗi máy phải gánh: chạy song song nhiều máy hơn; ở đầu nhận nối máy biến áp, máy bù đồng bộ chạy trễ pha, hoặc cuộn kháng song song.
8. **Chạy song song** (並行運転). Khi nối máy mới vào, cần:
   - tần số bằng nhau;
   - độ lớn điện áp bằng nhau (chỉnh kích từ);
   - pha bằng nhau (chỉnh tốc độ quay);
   - thứ tự pha giống nhau (kiểm khi lắp đặt).

   Kiểm bằng đồng bộ kế (同期検定器). Lệch độ lớn thì sinh dòng vô công chạy vòng giữa hai máy. Lệch pha thì hiệu hai vectơ điện áp sinh dòng có công, lệch 180° thì dòng lớn nhất ([[sach:KIKAI_JP:181]]).

## 3. Hình dung

Coi $Z_s$ như cái đệm giữa nguồn E và đầu ra V. Đệm **mềm** ($Z_s$ lớn, $K_s$ nhỏ): tải nặng thì V rớt nhiều, dòng ngắn mạch nhỏ. Đệm **cứng**: ngược lại. Xem 図4・23 ([[sach:KIKAI_JP:179]]).

## 4. Ví dụ mẫu

**Ví dụ 1 (tỉ số ngắn mạch từ $\%Z_s$).** Máy phát 10 MV·A, 11 kV, đấu Y, $Z_s$ = 11 Ω/pha. Tìm $I_n$, $V_p$, $I_s$, $K_s$ và $\%Z_s$.

```calc
Pn = 10e6
Vn = 11000
In = Pn/(sqrt(3)*Vn)             #= 524.86
Vp = Vn/sqrt(3)                  #= 6350.85
Zs = 11
Is = Vp/Zs                       #= 577.35
Ks = Is/In                       #= 1.1000
pZs = 100/Ks                     #= 90.91
pZs2 = Zs*In/Vp*100              #= 90.91
```

- $I_n$ = {{In:.1f}} A, $V_p$ = {{Vp:.0f}} V; $I_s$ = {{Is:.1f}} A, tức {{Ks:.2f}} lần $I_n$, nên $K_s$ = {{Ks:.2f}}.
- $\%Z_s$ = $100/K_s$ = {{pZs:.1f}} %. Kiểm bằng (4・9): {{pZs2:.1f}} %, khớp.

**Ví dụ 2 (tỉ số ngắn mạch từ đường cong kích từ).** Máy B cùng định mức với ví dụ 1. Trên đường không tải cần $I'_f$ = 300 A để có $V_n$. Trên đường ngắn mạch cần $I''_f$ = 265 A để có $I_n$. Tìm $K_s$, $\%Z_s$ và $I_s$.

```calc
If0 = 300
Ifs = 265
Ks2 = If0/Ifs                    #= 1.1321
pZs2b = 100/Ks2                  #= 88.33
Is2 = Ks2*In                     #= 594.2
```

- $K_s$ = {{Ks2:.4f}}, $\%Z_s$ = {{pZs2b:.2f}} %, $I_s$ = {{Is2:.1f}} A.

**Ví dụ 3 (độ biến thiên điện áp).** Máy ở ví dụ 1 chạy đầy tải $I_n$, hệ số công suất 0.8 chậm pha, bỏ qua bão hòa ($V_0 = E$). Tìm $\varepsilon$.

```calc
theta = acos(0.8)
E3 = sqrt((Vp + Zs*In*sin(theta))**2 + (Zs*In*cos(theta))**2)   #= 10847
epsilon3 = (E3 - Vp)/Vp*100      #= 70.8
```

- $E$ = {{E3:.0f}} V/pha, nên $\varepsilon$ = {{epsilon3:.1f}} %. Đây là ước lượng không bão hòa như 例題12; máy thật bão hòa nên ε nhỏ hơn.

Sau khi đọc sách, tự làm 例題8–14 [[sach:KIKAI_JP:181]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** lấy $K_s = I_n/I_s$ (ngược). Đúng là $K_s = I_s/I_n = I'_f/I''_f = 100/\%Z_s$.

> **Bẫy:** tính $\%Z_s$ bằng điện áp dây. Phải dùng điện áp pha: $\%Z_s = Z_sI_n/(V_n/\sqrt3)\times100$, hoặc gọn hơn $\%Z_s = Z_sP_n/V_n^2\times100$ ($P_n$ ba pha, $V_n$ điện áp dây).

> **Bẫy:** chỉnh kích từ chỉ đổi **độ lớn** điện áp, không sửa được **dạng sóng**; muốn khớp **pha** thì chỉnh tốc độ quay (例題11).

## 6. Tự kiểm

1. Vì sao đường ngắn mạch gần như thẳng, còn đường không tải bẻ cong?
2. Vì sao $K_s$ lớn thì điện áp đầu cực ít thay đổi khi tải thay đổi?
3. Vì sao máy phát không tải nối vào đường dây dài có thể tự tăng điện áp dù không kích từ?
4. (Tính) Máy phát 3 pha 8 MV·A, 13.2 kV, đấu Y, $Z_s$ = 22 Ω/pha. Tìm $I_n$, $I_s$, $K_s$ và $\%Z_s$.
5. (Tính) Máy trong câu 4, đầy tải, hệ số công suất 0.8 chậm pha, bỏ qua bão hòa. Tìm $\varepsilon$.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 無負荷飽和曲線 | むふかほうわきょくせん | đường không tải bão hòa (V theo $I_f$) |
| 三相短絡曲線 | さんそうたんらくきょくせん | đường ngắn mạch ba pha (I theo $I_f$) |
| 短絡比 | たんらくひ | tỉ số ngắn mạch $K_s$ |
| 電圧変動率 | でんあつへんどうりつ | độ biến thiên điện áp $\varepsilon$ |
| 自己励磁現象 | じこれいじげんしょう | hiện tượng tự kích từ |
| 並行運転 | へいこううんてん | chạy song song |
| 鉄機械 / 銅機械 | てつきかい / どうきかい | máy nhiều sắt / máy nhiều đồng |

## 8. Lên 2種/1種

- **2種:** tính ε khi có bão hòa (起磁力法, 起電力法); tính dòng chạy vòng khi hai máy song song lệch điện áp hoặc lệch pha.
- **1種:** ổn định (安定度) và dao động khi nhiều máy chạy song song.

## Đáp án tự kiểm

1. Dòng ngắn mạch trễ 90°, làm khử từ, nên từ thông không bão hòa và $I_s$ tỉ lệ với $I_f$. Đường không tải có bão hòa nên bẻ cong.
2. $K_s$ lớn nghĩa là $Z_s$ nhỏ. Sụt áp $Z_sI$ nhỏ nên V ít thay đổi, và $\varepsilon$ nhỏ.
3. Đường dây dài là tải điện dung: từ dư sinh điện áp nhỏ, đẩy dòng nạp sớm pha; dòng sớm pha thì tăng từ, điện áp tăng, dòng nạp tăng thêm. Vòng lặp này đẩy điện áp lên đến giao điểm của đặc tính nạp với đặc tính bão hòa (図4・24).

```calc
In4 = 8e6/(sqrt(3)*13200)       #= 349.9
Vp4 = 13200/sqrt(3)              #= 7621.0
Zs4 = 22
Is4 = Vp4/Zs4                    #= 346.4
Ks4 = Is4/In4                    #= 0.9900
pZs4 = 100/Ks4                   #= 101.0
E5 = sqrt((Vp4 + Zs4*In4*0.6)**2 + (Zs4*In4*0.8)**2)   #= 13702
epsilon5 = (E5 - Vp4)/Vp4*100    #= 79.8
```

4. $I_n$ = {{In4:.1f}} A, $I_s$ = {{Is4:.1f}} A, $K_s$ = {{Ks4:.2f}}, $\%Z_s$ = {{pZs4:.1f}} %.
5. Sức điện động pha $E$ = {{E5:.0f}} V, nên $\varepsilon$ = {{epsilon5:.1f}} %.
