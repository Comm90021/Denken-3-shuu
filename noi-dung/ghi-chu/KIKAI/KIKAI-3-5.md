---
id: KIKAI-3-5
tieu_de: Vận hành động cơ một chiều: khởi động, điều tốc, hãm
ja: 直流電動機の運転
sach: KIKAI_JP 152-159
can_truoc: KIKAI-3-4
goc: GOC-02, GOC-09
muc: B
---

## 1. Ý chính

Lúc mới đóng điện, động cơ chưa quay nên dòng rất lớn, phải thêm điện trở khởi động. Khi chạy, đổi tốc độ là đổi một trong ba đại lượng của $N = (V - I_aR_a)/(K_v\Phi)$. Hãm là làm mômen đổi dấu.

## 2. Suy ra từ gốc

1. **Dòng lúc khởi động.** Lúc $N = 0$ nên $E = 0$. Từ $V = E + I_aR_a$ ([[KIKAI-3-4]]), dòng khởi động là $I_s = V/R_a$. Vì $R_a$ nhỏ, dòng này gấp 10 đến vài chục lần định mức (sách ghi 定格電流の10～数十倍).
2. **Điện trở khởi động.** Thêm $R_s$ nối tiếp với cuộn ứng: $I_s = V/(R_a + R_s)$. Chọn $R_s$ để dòng khởi động khoảng 1 đến 1.5 lần định mức. Khi động cơ quay, E tăng và dòng giảm, nên rút dần $R_s$. Cuộn kích từ song song nối thẳng vào nguồn, không qua $R_s$, vì nếu qua $R_s$ thì Φ giảm và mômen khởi động nhỏ.
3. **Điều tốc.** Từ $N = (V - I_aR_a)/(K_v\Phi)$ có ba cách đổi:
   - **Đổi Φ** (điều khiển từ trường, 界磁制御法): Φ giảm thì N tăng. Dòng kích từ nhỏ nên tổn hao ít, chỉnh được rộng; dùng cho tải công suất không đổi (定出力).
   - **Đổi V** (điều khiển điện áp, 電圧制御法): Φ giữ nguyên nên N tỉ lệ với V. Kích từ độc lập dùng ワードレオナード (thay máy phát bằng thyristor thì gọi là 静止レオナード), động cơ nối tiếp dùng 直並列制御法.
   - **Thêm điện trở vào mạch cuộn ứng** (抵抗制御法): sụt áp $I_aR$ tăng nên N giảm. Tổn hao lớn, chỉ dùng cho xe điện.

   ![Đặc tính tốc độ–mômen động cơ một chiều và ba cách điều tốc](hinh/dac_tinh_dc.svg)

4. **Hãm.** Mômen $T = K_t\Phi I_a$ ([[KIKAI-3-4]]) đổi dấu khi $I_a$ hoặc Φ đổi dấu.
   - **Hãm phát điện (発電制動):** cắt khỏi nguồn, nối điện trở ngoài. Máy thành máy phát, dòng bị đốt thành nhiệt và tạo mômen cản.
   - **Hãm tái sinh (電力回生制動):** trả điện về nguồn, cần sức điện động lớn hơn điện áp nguồn.
   - **Hãm ngược (逆転制動, プラッギング):** đổi đầu cuộn ứng, mômen đảo dấu. Phải thêm điện trở giới hạn dòng.
5. **Đảo chiều quay.** Đổi chiều dòng cuộn ứng hoặc dòng kích từ, nhưng không đổi cả hai (xem 図3・37, [[sach:KIKAI_JP:154]]).

## 3. Hình dung

Điện trở khởi động giống số thấp của xe đạp: xuất phát đạp nhẹ, lúc chạy mới chuyển số cao (図3・34, [[sach:KIKAI_JP:153]]).

## 4. Ví dụ mẫu

**Ví dụ 1 (điện trở khởi động).** Động cơ kích từ song song 100 V, $R_a$ = 0.2 Ω, dòng định mức 20 A. Chọn $R_s$ để dòng khởi động bằng 1.5 lần định mức. Khi $E$ = 80 V và dòng còn 20 A thì điện trở còn lại bao nhiêu?

```calc
V1 = 100
Ra1 = 0.2
In1 = 20
Is1 = 1.5*In1                 #= 30
Rs1 = V1/Is1 - Ra1            #= 3.1333
Ea1 = 80
Rs2 = (V1 - Ea1)/In1 - Ra1    #= 0.8
```

- Lúc khởi động $R_s$ = {{Rs1:.2f}} Ω. Khi $E$ = {{Ea1:.0f}} V thì còn $R_s$ = {{Rs2:.2f}} Ω.

**Ví dụ 2 (điều tốc).** Động cơ kích từ song song 200 V, $R_a$ = 0.2 Ω, 40 A, 1000 min⁻¹. Giữ dòng ứng 40 A, tính N khi (a) điện áp còn 150 V, (b) Φ giảm 10 %.

```calc
V2 = 200
Kv2 = (V2 - 40*0.2)/1000      #= 0.192
N2a = (150 - 40*0.2)/Kv2      #= 739.6
N2b = (V2 - 40*0.2)/(0.9*Kv2) #= 1111.1
```

- (a) N = {{N2a:.0f}} min⁻¹. (b) N = {{N2b:.0f}} min⁻¹.

Sau khi đọc sách, tự làm 例題18–22 [[sach:KIKAI_JP:156]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** nối thẳng động cơ vào nguồn khi khởi động. Dòng $V/R_a$ gấp vài chục lần định mức, làm hỏng cuộn ứng, cổ góp và chổi than.

> **Bẫy:** mắc điện trở khởi động vào mạch kích từ song song. Mômen khởi động giảm mạnh vì Φ giảm.

> **Nhớ:** điều tốc bằng điện trở nối tiếp làm sụt áp và tổn hao lớn, tốc độ đổi nhiều theo tải.

## 6. Tự kiểm

1. Vì sao không được nối thẳng động cơ vào nguồn khi mới khởi động?
2. Vì sao điều tốc bằng Φ tiết kiệm điện hơn bằng điện trở nối tiếp?
3. Vì sao đổi chiều quay chỉ cần đổi một trong hai: dòng ứng hoặc dòng kích từ?
4. (Tính) Động cơ kích từ song song 220 V, $R_a$ = 0.1 Ω, dòng định mức 50 A. Tìm $R_s$ để dòng khởi động bằng 1.5 lần định mức.
5. (Tính) Động cơ kích từ song song 220 V, $R_a$ = 0.1 Ω, 50 A, 1500 min⁻¹. Muốn lên 1800 min⁻¹ với 50 A, Φ mới bằng bao nhiêu % Φ cũ?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 始動抵抗 | しどうていこう | điện trở khởi động $R_s$ |
| 界磁制御法 | かいじせいぎょほう | điều khiển từ trường (đổi dòng kích từ) |
| 電圧制御法 | でんあつせいぎょほう | điều khiển điện áp |
| 抵抗制御法 | ていこうせいぎょほう | điều khiển bằng điện trở |
| ワードレオナード方式 | ワードレオナードほうしき | Ward-Leonard |
| 発電制動 | はつでんせいどう | hãm phát điện |
| 電力回生制動 | でんりょくかいせいせいどう | hãm tái sinh |
| 逆転制動 | ぎゃくてんせいどう | hãm ngược (プラッギング) |

## 8. Lên 2種/1種

- **2種:** quá độ khởi động và hãm, dùng $J\dfrac{d\omega}{dt} = T - T_L$.

## Đáp án tự kiểm

1. Lúc $E = 0$ nên dòng $V/R_a$ rất lớn ([[KIKAI-3-4]]).
2. Đổi Φ chỉ cần dòng kích từ nhỏ, còn điện trở nối tiếp tổn hao $I_a^2R$ lớn ([[GOC-02]]).
3. Đổi cả hai thì $\Phi I_a$ không đổi dấu ([[KIKAI-3-4]]).

```calc
V4 = 220
Ra4 = 0.1
In4 = 50
Rs4 = V4/(1.5*In4) - Ra4      #= 2.8333
pct5 = 1500/1800*100          #= 83.33
```

4. $R_s$ = {{Rs4:.2f}} Ω.
5. Từ thông mới bằng {{pct5:.1f}} % từ thông cũ.
