---
id: KIKAI-2-4
tieu_de: Điều khiển tốc độ động cơ cảm ứng
ja: 誘導電動機の速度制御
sach: KIKAI_JP 102-106
can_truoc: KIKAI-2-3
goc: GOC-10
muc: B
---

## 1. Ý chính

Động cơ cảm ứng gần như có tốc độ không đổi theo tải. Vì tốc độ là $N = (1-s)\cdot 120f/p$, muốn đổi tốc độ phải đổi độ trượt s, tần số f hoặc số cực p. Mỗi cách trả một giá: điện trở làm tổn hao, biến tần thường giữ tỉ số V/f dưới tần số cơ bản, đổi cực thì tốc độ nhảy theo bậc.

## 2. Suy ra từ gốc

1. **Tốc độ.** Từ trường stato quay với tốc độ đồng bộ $N_s = 120f/p$ ([[KIKAI-2-1]]). Rôto chỉ sinh ra dòng khi nó chuyển động tương đối so với từ trường, tức là quay chậm hơn $N_s$ một lượng $sN_s$. Vì vậy $N = N_s(1-s) = (1-s)\cdot 120f/p$ (2・29), trong đó N là tốc độ rôto theo vòng/phút.
2. **Vì sao f và V phải đi cùng nhau.** Theo [[GOC-04]], $E_1 \approx 4.44\,f_1k_{w1}N_1\Phi_m$, với $N_1$ là số vòng nối tiếp mỗi pha, $k_{w1}$ là hệ số dây quấn và $\Phi_m$ là từ thông cực đại mỗi cực. Nên $\Phi_m \propto E_1/f \approx V/f$. Nếu chỉ giảm f mà giữ V, từ thông tăng và lõi bão hòa. Ở tần số rất thấp, cần bù sụt áp stato. Trong mô hình bỏ qua sụt áp stato, giữ V/f ổn định giữ gần nguyên từ thông và mômen cực đại ([[sach:KIKAI_JP:104]]).
3. **Đổi s bằng điện trở rôto.** Dùng 比例推移 ([[KIKAI-2-3]]): thêm R thì độ trượt tăng cùng mômen. Tổng tổn hao điện trở thứ cấp $sP_2$, gồm cả tổn hao trên điện trở ngoài ([[KIKAI-2-2]]), tăng theo s, nên chạy chậm thì hiệu suất thấp.
4. **Đổi p.** Từ $N_s = 120f/p$, $N_s$ tỉ lệ nghịch với số cực. Đổi số cực thì tốc độ chỉ đổi theo bậc, vì p là số nguyên.
5. **Đổi f bằng biến tần.** Biến tần ([[GOC-10]]) tạo tần số thay đổi liên tục, nên $N_s$ đổi liên tục. Dưới tần số cơ bản, giữ V/f gần hằng số theo bước 2. Trên tần số cơ bản, điện áp đã đạt giới hạn nên máy làm việc trong vùng yếu từ.

![Họ đặc tính mômen–tốc độ khi đổi tần số (giữ V/f), đổi số cực và thêm điện trở rôto](hinh/kikai24_toc_do.svg)

## 3. Hình dung

Đổi f giống đổi tốc độ bánh xe bằng bộ điều khiển; đổi p giống hộp số cứng có vài nấc; đổi s giống ly hợp trượt, phần trượt biến thành nhiệt.

## 4. Ví dụ mẫu

**Ví dụ 1 (đổi tần số, giữ V/f).** Động cơ 6 cực, định mức 400 V, 50 Hz, đầy tải s = 0.04. Đổi sang 40 Hz và giữ V/f không đổi. Giả sử độ trượt không đổi.

```calc
f = 50
Vn = 400
p = 6
Ns = 120*f/p              #= 1000
s1 = 0.04
N1 = Ns*(1-s1)            #= 960
f2 = 40
V2 = Vn*f2/f             #= 320
Ns2 = 120*f2/p            #= 800
N2 = Ns2*(1-s1)           #= 768
```

- Điện áp phải giảm còn {{V2:.0f}} V để V/f không đổi.
- Tốc độ đồng bộ giảm từ {{Ns:.0f}} xuống {{Ns2:.0f}} min⁻¹, còn tốc độ thực từ {{N1:.0f}} xuống {{N2:.0f}} min⁻¹.
- Mômen làm việc còn phụ thuộc tần số trượt $sf_1$. Ví dụ này cho s không đổi chỉ để tính tốc độ.

**Ví dụ 2 (đổi độ trượt bằng điện trở rôto).** Động cơ rôto dây quấn 6 cực, 50 Hz, công suất qua khe hở $P_2$ = 20 kW (mômen giữ nguyên), đang chạy với s = 0.04. Tăng điện trở để s = 0.10.

```calc
P2 = 20000
s2 = 0.10
Pc1 = s1*P2               #= 800
Pc2 = s2*P2               #= 2000
eta2 = 1-s2               #= 0.9
N3 = Ns*(1-s2)            #= 900
```

- Tổng tổn hao điện trở thứ cấp $sP_2$ tăng từ {{Pc1:.0f}} W lên {{Pc2:.0f}} W. Hiệu suất phần rôto còn {{eta2:.2f}}, tốc độ {{N3:.0f}} min⁻¹.

Sau khi đọc sách, tự làm 例題19–21 [[sach:KIKAI_JP:104]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** đổi f mà giữ V không đổi thì từ thông tăng và lõi bão hòa. Dưới tần số cơ bản, giữ V/f gần không đổi. Trên tần số cơ bản, điện áp đã đạt giới hạn nên không tăng V/f được.

> **Bẫy:** điều khiển bằng điện trở rôto biến công suất trượt thành nhiệt ở điện trở rôto và điện trở ngoài. Chạy chậm thì tổn hao lớn và hiệu suất thấp.

> **Bẫy:** đổi điện áp sơ cấp làm mômen đổi theo $V^2$, nên đỉnh mômen giảm mạnh và dải điều khiển hẹp (例題19).

> **Nhớ:** đổi số cực với rôto dây quấn phải đổi cả cuộn rôto; rôto lồng sóc thì không cần (sách mục 2(3)).

## 6. Tự kiểm

1. Vì sao khi đổi tần số phải đổi điện áp theo cùng tỉ lệ?
2. Vì sao điều khiển tốc độ bằng điện trở rôto làm hiệu suất giảm, dù mômen vẫn đủ?
3. Vì sao đổi số cực làm tốc độ chỉ thay đổi theo bậc?
4. (Tính) Động cơ 6 cực, 60 Hz, đầy tải s = 0.02. Đổi tần số xuống 45 Hz và giữ độ trượt. Tìm tốc độ.
5. (Tính) Động cơ 4 cực, 60 Hz, công suất qua khe hở $P_2$ = 50 kW. Đổi độ trượt từ 0.02 lên 0.06 bằng điện trở rôto, mômen không đổi. Tìm tổng tổn hao điện trở thứ cấp mới và tốc độ.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 速度制御 | そくどせいぎょ | điều khiển tốc độ |
| 二次抵抗制御 | にじていこうせいぎょ | điều khiển bằng điện trở rôto (thứ cấp) |
| 周波数制御 | しゅうはすうせいぎょ | điều khiển bằng tần số |
| 極数切換 | きょくすうきりかえ | đổi số cực |
| 二次励磁 | にじれいじ | kích từ thứ cấp (đưa điện áp vào rôto) |
| 一次電圧制御 | いちじでんあつせいぎょ | điều khiển bằng điện áp sơ cấp |
| 比例推移 | ひれいすいい | dịch chuyển tỉ lệ |
| 二次銅損 | にじどうそん | tổn hao đồng rôto |

## 8. Lên 2種/1種

- **2種 一次:** tính tốc độ, mômen và dòng khi vừa đổi f vừa đổi V theo V/f không đổi.
- **2種 二次 (記述):** từ mạch tương đương chứng minh mômen cực đại gần như không đổi khi V/f không đổi, và mômen làm việc phụ thuộc tần số trượt $sf_1$.

## Đáp án tự kiểm

1. Từ thông $\Phi_m \approx E_1/(4.44fN_1k_{w1})$ phải giữ gần không đổi. Nếu đổi f mà V giữ nguyên thì V/f tăng, từ thông tăng và có nguy cơ bão hòa. Nên dưới tần số cơ bản V đổi theo f để V/f gần không đổi.
2. Vì công suất trượt $sP_2$ biến thành nhiệt ở điện trở thứ cấp, gồm cả điện trở ngoài. Mômen vẫn đủ vì điện trở thêm vào chỉ dời độ trượt đến điểm có cùng mômen. Phần tổn hao $sP_2$ thì tăng theo s.
3. Vì p là số nguyên: đổi p chỉ cho các giá trị như 2, 4, 6 cực, nên $N_s$ nhảy theo bậc.

```calc
f4 = 45
p4 = 6
Ns4 = 120*f4/p4           #= 900
s4 = 0.02
N4 = Ns4*(1-s4)           #= 882
P5 = 50000
sb5 = 0.06
Ns5 = 120*60/4            #= 1800
Pc5 = sb5*P5              #= 3000
N5 = Ns5*(1-sb5)          #= 1692
```

4. Tốc độ là {{N4:.0f}} min⁻¹.
5. Tổng tổn hao điện trở thứ cấp mới là {{Pc5:.0f}} W, tốc độ là {{N5:.0f}} min⁻¹.
