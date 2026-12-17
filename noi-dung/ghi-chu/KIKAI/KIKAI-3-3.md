---
id: KIKAI-3-3
tieu_de: Đặc tính máy phát một chiều
ja: 直流発電機の特性
sach: KIKAI_JP 135-141
can_truoc: KIKAI-3-1
goc: GOC-02
muc: B
---

## 1. Ý chính

Điện áp đầu cực thay đổi theo dòng tải, vì phần ứng có điện trở và từ thông đổi theo tải. Kiểu kích từ quyết định mức thay đổi đó, dựa trên $V = E - I_aR_a$.

## 2. Suy ra từ gốc

1. **Điện áp đầu cực.** Theo sơ đồ tương đương (図3・14 [[sach:KIKAI_JP:135]]), nguồn $E$ nối tiếp điện trở phần ứng $R_a$. Định luật Kirchhoff về điện áp ([[GOC-02]]) cho $E = V + I_aR_a$, nên
$$V = E - I_aR_a\qquad(3\cdot3)$$
   Bỏ qua điện áp rơi ở chổi và phản ứng phần ứng vì chúng nhỏ.
2. **Kích từ độc lập (他励式).** $E$ tỉ lệ với $\Phi$ và $N$ ([[KIKAI-3-1]]). Dòng kích từ lấy từ nguồn riêng nên không phụ thuộc $V$; $\Phi$ và $E$ hầu như không đổi theo tải. Chỉ có $I_aR_a$ làm $V$ giảm, theo đường gần thẳng dốc xuống.
3. **Kích từ song song (分巻式).** Cuộn kích từ chịu điện áp $V$. Tải tăng → $V$ giảm → $I_f$ giảm → $\Phi$ giảm → $E$ giảm → $V$ giảm thêm. Vòng hồi tiếp này làm $V$ rơi nhiều hơn máy kích từ độc lập.
4. **Kích từ nối tiếp (直巻式).** $I_f = I_a$ và $V = E - I_a(R_a + R_f)$. Tải tăng thì $\Phi$ tăng đến bão hòa, $E$ bù một phần sụt áp. Không tải thì không có dòng kích từ, không tạo được điện áp (例題7 (1)).
5. **Kích từ hỗn hợp (複巻式).** Cuộn nối tiếp cùng chiều (和動複巻) tăng từ thông khi tải tăng, bù sụt áp. Chỉnh để điện áp không tải bằng đầy tải là 平複巻 ([[sach:KIKAI_JP:137]]).
6. **Tự kích (自己励磁) của máy kích từ song song.** Từ dư (残留磁気) sinh $E$ nhỏ, dòng kích từ tăng từ thông đến giao điểm với đường từ hóa. Cần $R_f$ nhỏ hơn 臨界抵抗 $R_c$, tức độ dốc đường từ hóa ở gốc (図3・19 [[sach:KIKAI_JP:138]]).
7. **Chạy song song.** Máy cần điện áp bằng nhau và đặc tính ngoài dốc xuống (垂下特性) thì chia tải theo công suất (図3・20). Máy đặc tính tăng cần 均圧線 (図3・21).

Hình dưới minh họa mục 3 và 6 (tham số minh họa): (a) tự kích từ, (b) đặc tính ngoài.

![Máy phát một chiều: giao điểm tự kích, điện trở tới hạn và đặc tính ngoài kích từ độc lập, song song](hinh/dc_may_phat.svg)

## 3. Hình dung

Dòng tải càng lớn thì sụt áp $I_aR_a$ càng nhiều. Kích từ song song làm sụt áp thêm nữa (図3・16 [[sach:KIKAI_JP:136]]).

## 4. Ví dụ mẫu

**Ví dụ 1 (sụt áp phần ứng).** Kích từ độc lập, $E$ = 240 V, $I_a$ = 50 A, $R_a$ = 0.2 Ω. Tìm $V$.

```calc
E = 240
Ia = 50
Ra = 0.2
drop = Ia*Ra              #= 10
V = E - drop              #= 230
```

- Sụt áp trên phần ứng là {{drop:.0f}} V, nên $V$ = {{V:.0f}} V.

**Ví dụ 2 (máy kích từ song song).** Cấp 80 A ở 200 V, $R_f$ = 100 Ω, $R_{a2}$ = 0.1 Ω. Tìm $I_f$, $I_a$, $E$.

```calc
Vs = 200
IL = 80
Rf = 100
Ra2 = 0.1
If2 = Vs/Rf               #= 2
Ia2 = IL + If2            #= 82
Es = Vs + Ia2*Ra2         #= 208.2
```

- $I_f$ = {{If2:.1f}} A; $I_a$ = {{Ia2:.1f}} A, vì $I_a = I_L + I_f$; $E$ = {{Es:.1f}} V.

Sau khi đọc sách, tự làm 例題7–10 [[sach:KIKAI_JP:139]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** tưởng máy kích từ song song giữ điện áp tốt hơn máy kích từ độc lập. Sai: khi tải tăng, máy kích từ song song rơi áp nhiều hơn (例題7 (4)).

> **Nhớ:** tự kích của máy kích từ song song cần từ dư, chiều cuộn kích từ đúng, và $R_f$ nhỏ hơn 臨界抵抗.


## 6. Tự kiểm

1. Vì sao máy kích từ song song có điện áp rơi nhiều hơn máy kích từ độc lập khi tải tăng?
2. Vì sao máy kích từ nối tiếp không phát được điện áp khi không tải?
3. Vì sao muốn máy kích từ song song tự kích thì $R_f$ phải nhỏ hơn điện trở tới hạn?
4. (Tính) Máy phát kích từ độc lập có $E$ = 220 V, $I_a$ = 40 A, $R_a$ = 0.25 Ω. Tìm điện áp đầu cực $V$.
5. (Tính) Máy phát kích từ song song 100 V cấp 50 A cho tải, $R_f$ = 50 Ω, $R_a$ = 0.1 Ω. Tìm $I_f$, $I_a$ và $E$.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 他励式 | たれいしき | kích từ độc lập |
| 分巻式 | ぶんまきしき | kích từ song song (cuộn kích từ song song với phần ứng) |
| 直巻式 | ちょくまきしき | kích từ nối tiếp (cuộn kích từ nối tiếp với phần ứng) |
| 複巻式 | ふくまきしき | kích từ hỗn hợp, có cả hai cuộn |
| 残留磁気 | ざんりゅうじき | từ dư |
| 臨界抵抗 | りんかいていこう | điện trở tới hạn $R_c$ của mạch kích từ |
| 電圧変動率 | でんあつへんどうりつ | độ biến thiên điện áp ε (3・4) |
| 垂下特性 | すいかとくせい | đặc tính dốc xuống |

## 8. Lên 2種/1種

- **2種:** tính đường đặc tính ngoài từ đường từ hóa và điện trở mạch.
- **1種:** ổn định khi chạy song song nhiều máy.

## Đáp án tự kiểm

1. Khi $V$ giảm, dòng kích từ song song giảm, $E$ giảm, nên $V$ giảm thêm.
2. Không tải thì cuộn nối tiếp không có dòng, không có từ thông.
3. Nếu $R_f > R_c$, đường $I_fR_f$ nằm trên đường từ hóa ở đoạn đầu, nên không có điểm làm việc khác không.

```calc
V4 = 220 - 40*0.25        #= 210
If5 = 100/50              #= 2
Ia5 = 50 + If5            #= 52
E5 = 100 + Ia5*0.1        #= 105.2
```

4. Điện áp đầu cực $V$ = {{V4:.0f}} V.
5. $I_f$ = {{If5:.0f}} A, $I_a$ = {{Ia5:.0f}} A, $E$ = {{E5:.1f}} V.
