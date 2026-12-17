---
id: GOC-09
tieu_de: Chuyển động quay, công suất cơ và hiệu suất
ja: トルク・回転速度・出力・効率
sach: KIKAI_JP 116-118
can_truoc: GOC-01, GOC-05
goc: GOC-05
muc: A
---

## 1. Ý chính

Mọi máy điện đều là một **bộ đổi năng lượng**:
- ở chế độ xác lập, lấy trung bình trên một chu kỳ: năng lượng vào = năng lượng ra + tổn hao;
- hiệu suất $\eta$ = năng lượng ra / năng lượng vào.

Ở phía cơ, công suất bằng **mô-men × tốc độ góc**: $P = T\omega$, với $\omega = 2\pi N/60$ (N tính bằng min⁻¹).

![Mômen T = r·F_t của bánh quay và đường T theo N khi công suất không đổi](hinh/goc09_momen.svg)
Hình: bên phải là đúng hai số của ví dụ 1 và bài tự kiểm 5.

Chỉ cần hai ý này là đọc hiểu được toàn bộ phần 電動機応用: bơm, quạt, cần cẩu, tàu điện ([[sach:KIKAI_JP:310]]).

## 2. Suy ra từ gốc

1. **Chuyển động thẳng:** công suất của lực là tích vô hướng của lực và vận tốc, $P = \vec F\cdot\vec v$. Khi lực cùng phương chuyển động thì $P = Fv$.
2. **Chuyển động quay:** một điểm quay cách trục r, gọi $F_t$ là thành phần lực tiếp tuyến. Khi đó $T = rF_t$ và $v = r\omega$. Suy ra
$$P = F_t v = \frac{T}{r}\cdot r\omega = T\omega$$
3. **Đổi tốc độ:** N vòng/phút = $N/60$ vòng/giây, mỗi vòng là $2\pi$ rad, nên $\omega = 2\pi N/60$.
4. **Bảo toàn năng lượng:** $P_{vào} = P_{ra} + P_{tổn\,hao}$ và $\eta = P_{ra}/P_{vào}$, lấy trung bình trên một chu kỳ ở chế độ xác lập. Khi máy tăng tốc, vế phải cộng thêm tốc độ tăng động năng quay và các dạng năng lượng tích trữ khác.
   - Nhiều khâu nối tiếp nhau thì hiệu suất nhân lại: $\eta = \eta_1\eta_2\cdots$
   - Với động cơ, $P_{vào} = P_{ra}/\eta$. Phải **chia** cho η, không phải nhân.
5. **Các công thức ứng dụng trong sách** đều chỉ là (1)–(4) ghép lại:
   - **Bơm:** công suất thủy lực của nước là $\rho gQH$, tức $9.8\,QH$ kW, với H là tổng cột áp. Nếu truyền động trực tiếp, công suất trục động cơ cần cấp cho bơm là $\dfrac{9.8\,QH}{\eta_{bơm}}$ kW. Khi chọn định mức mới nhân thêm hệ số dư K.
   - **Cần cẩu:** nâng đều khối lượng m (kg) với tốc độ v (m/s) cần công suất trục $P = \dfrac{mgv}{\eta_{cơ\,cấu}}$ W. Muốn tìm công suất điện vào còn phải chia cho hiệu suất động cơ.

## 3. Hình dung

Hình dung "dòng năng lượng" như một dòng sông. Điện năng chảy vào máy. Một nhánh lớn đi ra trục, thành cơ năng có ích. Vài nhánh nhỏ rẽ ra thành nhiệt: tổn hao đồng, tổn hao sắt, ma sát. Hiệu suất là phần nước sông chảy tới được đích.

## 4. Ví dụ mẫu

**Ví dụ 1.** Động cơ quay 1500 min⁻¹ với mô-men 100 N·m. Tính công suất.

```calc
N = 1500
T = 100
w = 2*pi*N/60            #= 157.1
P = T*w/1e3              #= 15.71
```

ω = {{w:.1f}} rad/s, suy ra P = {{P:.2f}} kW.

**Ví dụ 2.** Bơm nước với lưu lượng Q = 0.1 m³/s lên tổng cột áp H = 30 m, hiệu suất bơm 0.75. Công suất trục động cơ cần cấp cho bơm là bao nhiêu kW?

```calc
Q = 0.1
H = 30
eta_b = 0.75
P_bom = 9.8*Q*H/eta_b    #= 39.2
```

Công suất trục động cơ cần cấp cho bơm là {{P_bom}} kW.

**Ví dụ 3.** Động cơ nhận vào 20 kW, tổn hao 1.8 kW. Tính hiệu suất.

```calc
Pv = 20
Pth = 1.8
eta = (Pv - Pth)/Pv      #= 0.91
```

η = {{eta*100:.0f}} %.

## 5. Chỗ hay sai

> **Bẫy:** đưa thẳng N (min⁻¹) vào $P = T\omega$. Phải đổi sang rad/s trước.

> **Bẫy:** muốn tìm công suất **đầu vào** của động cơ thì phải **chia** cho η. Nhân là sai chiều.

> **Bẫy:** bài bơm, quạt có cho hệ số dư (余裕係数) K thì nhân thêm K khi chọn định mức.

## 6. Tự kiểm

1. Vì sao $P = T\omega$? Hãy suy ra lại từ $P = Fv$.
2. Cùng một công suất, động cơ quay chậm hơn thì mô-men lớn hơn hay nhỏ hơn?
3. Vì sao hiệu suất của cả hệ là **tích** các hiệu suất thành phần?
4. (Tính) Cần cẩu nâng đều 2 t với tốc độ 0.5 m/s, hiệu suất cơ cấu 0.8. Công suất trục cần cấp cho cơ cấu là bao nhiêu?
5. (Tính) Động cơ 7.5 kW quay 1440 min⁻¹. Mô-men định mức là bao nhiêu?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| トルク | トルク | mô-men |
| 角速度 | かくそくど | tốc độ góc ω |
| 回転速度 | かいてんそくど | tốc độ quay N [min⁻¹] |
| 出力 / 入力 | しゅつりょく / にゅうりょく | công suất ra / vào |
| 損失 | そんしつ | tổn hao |
| 効率 | こうりつ | hiệu suất |
| 揚程 / 流量 | ようてい / りゅうりょう | cột áp / lưu lượng |
| 巻上機 | まきあげき | tời, cần cẩu nâng |
| 余裕係数 | よゆうけいすう | hệ số dư |

## 8. Lên 2種/1種

Phương trình chuyển động, GD² và quán tính quy đổi về trục động cơ đã có ở 3種, xem [[KIKAI-8-1]]. 2種/1種 học thêm phần **động lực học**:
- tích phân phương trình $J\,d\omega/dt = T_M - T_L$ khi mô-men động cơ và mô-men tải cùng biến thiên theo tốc độ, để tính thời gian khởi động và tìm điểm làm việc ổn định của cặp động cơ–tải;
- tách các loại tổn hao bằng thí nghiệm.

Tất cả vẫn là bảo toàn năng lượng cộng với $P = T\omega$.

## Đáp án tự kiểm

1. Xem bước 2 ở mục "Suy ra từ gốc".
2. Vì $T = P/\omega$ nên quay chậm thì mô-men lớn hơn, giống như về số nhỏ trên xe đạp.
3. Mỗi khâu chỉ giữ lại phần η của năng lượng nó nhận được, nên các hiệu suất nhân liên tiếp với nhau.

```calc
P4 = 2000*9.8*0.5/0.8/1e3       #= 12.25
T5 = 7.5e3/(2*pi*1440/60)       #= 49.74
```

4. Công suất trục là {{P4}} kW.
5. T ≈ {{T5:.1f}} N·m.
