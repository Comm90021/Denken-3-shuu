---
id: GOC-01
tieu_de: Đại lượng, đơn vị và tỉ lệ
ja: 単位と記号・比例
sach: RIRON_JP 103-106
can_truoc:
goc:
muc: B
---

## 1. Ý chính

Mỗi con số trong đề 電験 là **giá trị × đơn vị**. Bài nào cũng cần hai kỹ năng:
- đổi đơn vị cho đúng;
- nhìn công thức mà nhận ra quan hệ tỉ lệ (thuận, nghịch, hay bình phương).

Phần lớn câu hỏi kiểu "X tăng 2 lần thì Y thế nào?" giải được chỉ bằng cách nhìn số mũ trong công thức.

## 2. Suy ra từ gốc

- **Bảy đơn vị cơ bản của SI**: mét (m), kilôgam (kg), giây (s), ampe (A), kelvin (K), mol và candela (cd). Ba đơn vị cuối (K, mol, cd) không dùng trong bài điện–cơ này. Các đơn vị điện–cơ dưới đây biểu diễn được bằng m, kg, s và A:
  - Năng lượng: 1 J = 1 N·m. Công suất: 1 W = 1 J/s.
  - Điện áp: 1 V = 1 W/A, tức năng lượng trên mỗi coulomb. Điện trở: 1 Ω = 1 V/A.
  - Từ thông: 1 Wb = 1 V·s. Trong khoảng Δt, độ lớn sức điện động cảm ứng trung bình là N·|ΔΦ|/Δt, khi cùng một từ thông Φ móc vòng qua từng vòng dây (xem [[GOC-04]]). Số vòng N không có thứ nguyên. Mật độ từ thông: 1 T = 1 Wb/m².
  - Điện cảm: 1 H = 1 Wb/A = 1 Ω·s. Điện dung: 1 F = 1 C/V.
  - 1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J.
- **Tiền tố**: G = 10⁹, M = 10⁶, k = 10³, m = 10⁻³, μ = 10⁻⁶, n = 10⁻⁹, p = 10⁻¹². Với diện tích thì tiền tố cũng bị bình phương: 1 cm² = 10⁻⁴ m², 1 mm² = 10⁻⁶ m².
- **Luật tỉ lệ**: nếu $y = k\,x^{a}$ và $k$ giữ nguyên thì khi $x$ nhân lên $r$ lần, $y$ nhân lên $r^{a}$ lần.
  - Tỉ lệ thuận: a = 1.
  - Tỉ lệ nghịch: a = −1.
  - Tỉ lệ với bình phương: a = 2.

![Bốn quan hệ tỉ lệ y ∝ x, x², 1/x, 1/x²: khi x tăng từ 1 lên 2 thì y đổi 2, 4, 1/2, 1/4 lần](hinh/goc01_ti_le.svg)
Hình: cùng một phép "x gấp đôi", mỗi số mũ cho một hệ số khác nhau.

> **Vì sao:** so đơn vị hai vế là cách bắt lỗi nhanh nhất. Ví dụ với $P = I^2R$: A²·Ω = A·(A·Ω) = A·V = W ✓.

## 3. Hình dung

- Đổi đơn vị giống đổi tiền: nhân với một phân số có giá trị bằng 1, ví dụ (1000 W / 1 kW).
- Luật tỉ lệ giống phóng to một tấm ảnh: chiều dài ×2 thì diện tích ×4 (bình phương), thể tích ×8 (lập phương).

## 4. Ví dụ mẫu

**Ví dụ 1 (đổi đơn vị).** Lò điện 2 kW chạy trong 3 giờ. Điện năng tiêu thụ là bao nhiêu kWh, bao nhiêu MJ?

```calc
P = 2e3          # W
t = 3*3600       # s
W = P*t          # J
W_kWh = W/3.6e6  #= 6
W_MJ = W/1e6     #= 21.6
```

Điện năng = {{W_kWh}} kWh = {{W_MJ}} MJ.

**Ví dụ 2 (luật tỉ lệ).** Tổn hao đồng là $P_c = I^2R$. Dòng tải giảm còn 0.6 lần thì tổn hao đồng còn bao nhiêu lần? Coi điện trở dây quấn không đổi.

```calc
r = 0.6
ti_le = r**2     #= 0.36
```

Tổn hao còn {{ti_le}} lần (vì tỉ lệ với bình phương), không phải 0.6 lần.

## 5. Chỗ hay sai

> **Bẫy:** cm² → m² là nhân 10⁻⁴, không phải 10⁻². μF → F là nhân 10⁻⁶.

> **Bẫy:** kW (công suất), kWh (điện năng) và kV·A (công suất biểu kiến, xem [[GOC-07]]) là ba đại lượng khác nhau.

> **Bẫy:** khi bình phương thì tiền tố cũng bị bình phương: (2 mA)² = 4 × 10⁻⁶ A².

## 6. Tự kiểm

1. Vì sao 1 Wb = 1 V·s? (Gợi ý: xem [[GOC-04]].)
2. Dung kháng $X_C = 1/(2\pi f C)$. Tần số f tăng 2 lần thì $X_C$ thay đổi thế nào?
3. Hai dây thẳng dài song song trong không khí, cách nhau r, chịu lực trên một đơn vị chiều dài $f = \mu_0 I_1 I_2/(2\pi r)$. Nếu cả hai dòng điện tăng gấp ba và khoảng cách tăng gấp đôi thì f thay đổi bao nhiêu lần?
4. (Tính) Đổi 50 μF ra F, đổi 4 cm² ra m².
5. (Tính) Điện trở dây là $R = \rho l/S$. Dây dài gấp đôi, tiết diện gấp ba thì R thay đổi bao nhiêu lần?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 単位 | たんい | đơn vị |
| 接頭語 | せっとうご | tiền tố (k, M, m…) |
| 比例する | ひれいする | tỉ lệ thuận |
| 反比例する | はんぴれいする | tỉ lệ nghịch |
| 2乗に比例する | にじょうにひれいする | tỉ lệ với bình phương |
| 電力量 | でんりょくりょう | điện năng (kWh) |
| 最も近いもの | もっともちかいもの | (chọn) giá trị gần nhất |

## 8. Lên 2種/1種

- Ở 2種/1種, phép phân tích thứ nguyên (次元) dùng để tự kiểm tra công thức mình vừa suy ra trong bài viết (記述).
- Hệ đơn vị tương đối (単位法, per-unit) và %Z bên môn 電力 thực chất là một cách "đổi đơn vị" để mọi máy về cùng một thang đo. Nắm vững bài này là có nền để học %Z.

## Đáp án tự kiểm

```calc
C = 50e-6       #= 5e-5
S = 4e-4        #= 0.0004
k_R = 2/3       #= 0.6667
k_F = 3*3/2     #= 4.5
```

1. Từ độ lớn sức điện động trung bình $e = N\,|\Delta\Phi|/\Delta t$ với N không thứ nguyên, ta có V = Wb/s, suy ra Wb = V·s.
2. $X_C$ tỉ lệ nghịch với f, nên còn 1/2.
3. $f \propto I_1I_2/r$. Khi dòng tăng ba lần mỗi dòng và r tăng hai lần, f mới bằng {{k_F}} lần f cũ.
4. 50 μF = {{C}} F; 4 cm² = {{S}} m².
5. Với cùng điện trở suất, R mới bằng {{k_R:.3f}} lần R cũ.
