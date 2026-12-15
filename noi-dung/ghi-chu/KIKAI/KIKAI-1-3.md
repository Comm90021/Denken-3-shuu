---
id: KIKAI-1-3
tieu_de: Tổn hao và hiệu suất máy biến áp
ja: 損失と効率
sach: KIKAI_JP 47-53
can_truoc: KIKAI-1-2, GOC-09
goc: GOC-04, GOC-09
muc: A
---

## 1. Ý chính

Máy biến áp chỉ có hai loại tổn hao đáng kể:
- **Tổn hao sắt $P_i$** sinh ra trong lõi. Nó do từ thông gây ra, mà từ thông do V và f quyết định, nên $P_i$ **không đổi theo tải**.
- **Tổn hao đồng $P_c$** sinh ra trong dây quấn. Nó do dòng gây ra, nên **tỉ lệ với bình phương tải** ($\alpha^2$).

Hiệu suất cao nhất đúng lúc hai tổn hao này bằng nhau.

## 2. Suy ra từ gốc

1. **Tổn hao sắt cố định.** Theo [[GOC-04]], $\Phi_m = E/(4.44\,fN)$, với $E \approx V$ khi sụt áp nhỏ, nên mật độ từ thông $B_m \propto V/f$. Tải không xuất hiện trong công thức này, vì vậy tổn hao sắt là **tổn hao không tải (無負荷損)**, gồm hai phần:
   - tổn hao trễ: $P_h = K_1 f B_m^{\,1.6\sim2}$;
   - tổn hao dòng xoáy: $P_e = K_2 t^2 f^2 B_m^2$ (t là bề dày lá thép).
2. **Tổn hao đồng tỉ lệ $\alpha^2$.** Theo [[GOC-02]], tổn hao đồng là $I^2R$. Đặt hệ số tải $\alpha = I/I_n$ thì $P_c = \alpha^2 P_{cn}$, trong đó $P_{cn}$ là tổn hao đồng lúc đầy tải. Đây là **tổn hao có tải (負荷損)**, gồm chủ yếu tổn hao đồng và một phần nhỏ tổn hao phụ. Trong mô hình quy ước, coi tổn hao có tải là $\alpha^2P_{cn}$.
3. **Hiệu suất quy ước (規約効率).** Hiệu suất bằng đầu ra chia cho (đầu ra + tổn hao), như ở [[GOC-09]]:
$$\eta_\alpha = \frac{\alpha P_n\cos\theta}{\alpha P_n\cos\theta + P_i + \alpha^2P_{cn}}\qquad(1\cdot17)$$
   Trong (1·17), $P_n$ là dung lượng định mức [VA]. Ở điện áp thứ cấp định mức, $\alpha = I/I_n = S/S_n$.
4. **Điều kiện hiệu suất cực đại.** Chia cả tử và mẫu cho α:
$$\eta_\alpha = \frac{P_n\cos\theta}{P_n\cos\theta + \dfrac{P_i}{\alpha} + \alpha P_{cn}}$$
   - η lớn nhất khi tổng $\dfrac{P_i}{\alpha} + \alpha P_{cn}$ nhỏ nhất.
   - Tích của hai số hạng này bằng $P_iP_{cn}$, không đổi. Hai số dương có tích cố định thì tổng nhỏ nhất khi chúng bằng nhau, vì $(\sqrt u - \sqrt v)^2 \ge 0$ nên $u + v \ge 2\sqrt{uv}$.
   - Do đó η cực đại khi
$$P_i = \alpha^2P_{cn}\;\Rightarrow\;\alpha_m = \sqrt{P_i/P_{cn}}\qquad(1\cdot18)$$
   Đúng khi điện áp và $\cos\theta$ không đổi, và $\alpha_m$ nằm trong vùng cho phép.
5. **Hiệu suất cả ngày (全日効率).** Tải thay đổi trong ngày, nên ta so **năng lượng** chứ không so công suất:
$$\eta_d = \frac{W_{ra}}{W_{ra} + 24P_i + \sum \alpha_k^2P_{cn}t_k}$$
   Nếu máy luôn được cấp điện, tổn hao sắt tính đủ **24 giờ**. Nếu biểu đồ tải giữ hình dạng và chỉ đổi hệ số, hiệu suất cả ngày cực đại khi điện năng tổn hao đồng bằng điện năng tổn hao sắt.
6. **Ảnh hưởng của V và f.** Thay $B_m \propto V/f$ (lấy số mũ 2): $P_h \propto V^2/f$, $P_e \propto V^2$. V tăng thì tổn hao sắt tăng gần theo $V^2$. V giữ nguyên mà f tăng thì $P_h$ giảm, còn $P_e$ **không đổi**.

## 3. Hình dung

Tổn hao sắt là **tiền thuê mặt bằng**, trả dù có khách. Tổn hao đồng là **chi phí theo khách**. Máy phân phối vắng khách nên chọn **lõi có $P_i$ nhỏ** (アモルファス).

![Tổn hao và hiệu suất theo hệ số tải](hinh/kikai13_hieusuat.svg)

## 4. Ví dụ mẫu

**Ví dụ 1 (tách hai loại tổn hao).** Máy biến áp có điện áp thứ cấp 200 V. Khi I2 = 200 A, tổng tổn hao là 1300 W. Khi I2 = 100 A, tổng tổn hao là 700 W. Tìm tổn hao sắt.

```calc
tile = (100/200)**2       #= 0.25
Pc200 = (1300 - 700)/(1 - tile)   #= 800
Pi1 = 1300 - Pc200        #= 500
```

- Tổn hao sắt không đổi, nên hiệu hai lần đo là do tổn hao đồng ({{Pc200:.0f}} W ở 200 A). Tổn hao sắt là {{Pi1:.0f}} W.

**Ví dụ 2 (hiệu suất theo tải).** Máy biến áp 100 kV·A, $P_i$ = 400 W, $P_{cn}$ = 1600 W, hệ số công suất 1.

```calc
Pn = 100e3
Pi = 400
Pcn = 1600
eta1 = Pn/(Pn + Pi + Pcn)                    #= 0.98039
alpham = sqrt(Pi/Pcn)                            #= 0.5
etam = alpham*Pn/(alpham*Pn + Pi + alpham**2*Pcn)        #= 0.98425
eta025 = 0.25*Pn/(0.25*Pn + Pi + 0.25**2*Pcn) #= 0.98039
```

- Đầy tải: η = {{eta1*100:.2f}} %.
- Hiệu suất cực đại ở α = {{alpham:.2f}}, đạt η = {{etam*100:.2f}} %. Ở tải này tổn hao đồng đúng bằng 400 W, bằng tổn hao sắt.
- Ở α = 0.25: η = {{eta025*100:.2f}} %, **bằng đúng lúc đầy tải** (hai α có cùng $\dfrac{P_i}{\alpha} + \alpha P_{cn}$, vì $0.25 \times 1 = 0.5^2$).

**Ví dụ 3 (hiệu suất cả ngày).** Vẫn máy trên, hệ số công suất 1, máy luôn được cấp điện. Trong ngày máy chạy 80 kW trong 8 giờ, 30 kW trong 10 giờ, và không tải 6 giờ còn lại.

```calc
Wra = 80*8 + 30*10                    #= 940
Wsat = 0.4*24                         #= 9.6
Wdong = 1.6*(0.8**2*8 + 0.3**2*10)    #= 9.632
etad = Wra/(Wra + Wsat + Wdong)       #= 0.97995
```

- Năng lượng ra {{Wra:.0f}} kWh; tổn hao sắt {{Wsat:.1f}} kWh; tổn hao đồng {{Wdong:.2f}} kWh trong ngày.
- $\eta_d$ = {{etad*100:.2f}} %. Tổn hao sắt và tổn hao đồng trong ngày gần bằng nhau, nên máy đang chạy gần mức hiệu suất cả ngày tốt nhất (図1・16).

Sau khi đọc sách, tự làm 例題9–13 [[sach:KIKAI_JP:50]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** α tính theo **dòng** (= S/S_n ở điện áp định mức), không theo kW. Giữ kV·A mà giảm cosθ thì tổn hao không đổi, đầu ra giảm, η giảm (例題12).

> **Bẫy:** điều kiện hiệu suất cực đại là $P_i$ bằng tổn hao đồng **ở chính mức tải đó** ($\alpha^2P_{cn}$), không phải $P_i = P_{cn}$.

> **Bẫy:** điện áp giảm 20 %, công suất ra, $\cos\theta$ và f giữ nguyên thì dòng tăng 1/0.8 lần, tổn hao đồng tăng $1/0.8^2$, còn tổn hao sắt còn $0.8^2$ (số mũ 2, 例題13).

> **Nhớ:** tổn hao sắt ~80 % là trễ, ~20 % là xoáy (図1・17). Lá mỏng giảm xoáy vì $P_e \propto t^2$.

## 6. Tự kiểm

1. Vì sao tổn hao sắt gần như không đổi từ lúc không tải đến lúc đầy tải?
2. Vì sao máy phân phối nên chọn $P_i$ nhỏ?
3. Giữ nguyên V, đổi f từ 50 Hz lên 60 Hz. Tổn hao trễ và tổn hao dòng xoáy thay đổi thế nào? Vì sao?
4. (Tính) Máy biến áp 50 kV·A có $P_i$ = 250 W, $P_{cn}$ = 1000 W, hệ số công suất 0.8. Tìm hiệu suất đầy tải, hệ số tải $\alpha_m$ và hiệu suất cực đại.
5. (Tính) Ở 50 Hz, tổn hao sắt trễ : xoáy = 0.8 : 0.2 (số mũ 2). Chuyển sang 60 Hz, giữ V. Tổn hao sắt còn bao nhiêu phần?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 鉄損 / 銅損 | てっそん / どうそん | tổn hao sắt / tổn hao đồng |
| 無負荷損 / 負荷損 | むふかそん / ふかそん | tổn hao không tải / có tải |
| ヒステリシス損 | ヒステリシスそん | tổn hao trễ |
| うず電流損 | うずでんりゅうそん | tổn hao dòng xoáy |
| 漂遊負荷損 | ひょうゆうふかそん | tổn hao phụ do từ thông tản |
| 規約効率 / 実測効率 | きやくこうりつ / じっそくこうりつ | hiệu suất quy ước / đo thực |
| 全負荷効率 | ぜんふかこうりつ | hiệu suất đầy tải |
| 負荷率 | ふかりつ | hệ số tải α |
| 最大効率 | さいだいこうりつ | hiệu suất cực đại |
| 全日効率 | ぜんじつこうりつ | hiệu suất cả ngày |
| 成層鉄心 | せいそうてっしん | lõi ghép lá thép |

## 8. Lên 2種/1種

- **2種:** tổn hao kèm sóng hài; nhiệt độ và làm mát; chọn máy theo tổng chi phí tổn hao.
- **2種 二次 (記述):** chứng minh điều kiện hiệu suất cực đại bằng $d\eta/d\alpha = 0$, cùng kết quả bước 4 (lộ trình toán 4–8/2027).
- **1種:** mô hình tổn hao lõi chi tiết, Steinmetz và ảnh hưởng của sóng hài.

## Đáp án tự kiểm

1. Từ thông do V và f quyết định, không phụ thuộc tải ([[GOC-04]]), nên $P_h$ và $P_e$ không đổi.
2. Máy non tải phần lớn thời gian, nên giảm $P_i$ có lợi hơn giảm $P_{cn}$.
3. $P_h \propto V^2/f$ (lấy số mũ 2 như bước 6) nên giảm còn 50/60 lần. $P_e \propto V^2$ nên không đổi.

```calc
etan4 = 40000/(40000 + 250 + 1000)   #= 0.9697
alpham4 = sqrt(250/1000)                 #= 0.5
etam4 = 20000/(20000 + 250 + 250)    #= 0.97561
tl5 = 0.8*50/60 + 0.2                #= 0.8667
```

4. Hiệu suất đầy tải là {{etan4*100:.2f}} %. Hệ số tải $\alpha_m$ = {{alpham4:.1f}}, hiệu suất cực đại là {{etam4*100:.2f}} %.
5. Tổn hao sắt còn {{tl5:.4f}} lần so với lúc 50 Hz, tức giảm khoảng {{(1-tl5)*100:.0f}} %.
