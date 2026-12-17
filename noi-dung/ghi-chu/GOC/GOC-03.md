---
id: GOC-03
tieu_de: Từ trường, từ thông và mạch từ
ja: 磁界と磁束・磁気回路
sach: RIRON_JP 60-82
can_truoc: GOC-01, GOC-02
goc: GOC-02
muc: A
---

## 1. Ý chính

Dòng điện sinh ra từ trường. Trong lõi sắt, từ thông Φ "chảy" dọc theo lõi giống như dòng điện chảy trong dây. Vì vậy có hẳn một **định luật Ohm cho mạch từ**:

$$\Phi = \frac{NI}{R_m}, \qquad R_m = \frac{l}{\mu S}$$

Trong đó:
- $NI$ (đơn vị: ampe-vòng) là "nguồn" đẩy từ thông đi;
- $R_m$ là **từ trở**, cản trở từ thông.

Chỉ một khe hở không khí rất mỏng cũng làm từ trở tăng vọt. Đây là chìa khóa để hiểu máy biến áp và động cơ.

## 2. Suy ra từ gốc

1. **Định luật Ampère (định luật mạch toàn phần):** trong mạch từ tĩnh, tổng H tiếp tuyến nhân chiều dài từng đoạn bằng tổng đại số các ampe-vòng móc với đường kín, tức $\sum H\,\Delta l = \sum I$. Xét cuộn N vòng quấn trên lõi hình xuyến, đường từ dài l, H đều trên đường đó: $Hl = NI$, suy ra $H = NI/l$ [A/m].
2. **Vật liệu biến H thành mật độ từ thông:** $B = \mu H$, với $\mu = \mu_0\mu_r$ và $\mu_0 = 4\pi\times10^{-7}$ H/m. Sắt có $\mu_r$ cỡ hàng nghìn.
3. **Từ thông qua tiết diện S:**
$$\Phi = BS = \mu S\,\frac{NI}{l} = \frac{NI}{l/(\mu S)}$$
4. Đặt $F = NI$ (sức từ động, đơn vị A) và $R_m = l/(\mu S)$ (từ trở, đơn vị H⁻¹), ta được $\Phi = F/R_m$. So với $I = E/R$, $R = l/(\sigma S)$ của mạch điện thì giống hệt.
5. Các đoạn mắc nối tiếp nhau (ví dụ đoạn sắt và khe hở) thì **từ trở cộng lại**, đúng như điện trở mắc nối tiếp.

| Mạch điện | Mạch từ |
|---|---|
| Sức điện động E [V] | Sức từ động F = NI [A] |
| Dòng điện I [A] | Từ thông Φ [Wb] |
| Điện trở $R = l/(\sigma S)$ | Từ trở $R_m = l/(\mu S)$ |
| Độ dẫn điện σ | Độ từ thẩm μ |

![Mạch từ có khe hở đặt cạnh mạch điện tương tự: sức từ động NI như nguồn, từ trở như điện trở, từ thông như dòng](hinh/goc03_mach_tu.svg)

## 3. Hình dung

Lõi sắt giống một ống nước to; khe hở không khí giống một đoạn ống bị bóp nghẹt. Không khí dẫn từ kém sắt cả nghìn lần, nên 1 mm không khí có thể cản từ thông còn mạnh hơn nửa mét sắt.

## 4. Ví dụ mẫu

**Đề.** Lõi sắt hình xuyến có chiều dài đường từ l = 0.5 m, tiết diện S = 4 cm², $\mu_r$ = 2000. Quấn N = 200 vòng, cho dòng I = 1 A.
- (a) Tìm $R_m$, Φ và B.
- (b) Cắt một khe hở 1 mm trên lõi. Coi B đều và vuông góc tiết diện, bỏ qua từ thông tản và loe mép khe. Lấy chiều dài sắt xấp xỉ 0.5 m cả sau khi cắt. Φ còn lại bao nhiêu?

```calc
mu0 = 4*pi*1e-7
l = 0.5
S = 4e-4            # m² (4 cm²)
mur = 2000
N = 200
I = 1
F = N*I             #= 200
Rfe = l/(mu0*mur*S) #= 4.974e5
Phi = F/Rfe         #= 4.021e-4
B = Phi/S           #= 1.005
lg = 1e-3
Rg = lg/(mu0*S)     #= 1.989e6
Phi2 = F/(Rfe+Rg)   #= 8.042e-5
B2 = Phi2/S         #= 0.2011
ti_so = Rg/Rfe      #= 4
```

**(a)** $R_m$ = {{Rfe/1e5:.2f}} × 10⁵ H⁻¹, Φ = {{Phi*1e4:.2f}} × 10⁻⁴ Wb, B ≈ {{B:.2f}} T.

**(b)**
- Từ trở của khe 1 mm gấp {{ti_so:.1f}} lần từ trở của **toàn bộ** 0.5 m sắt.
- Vì vậy Φ tụt còn {{Phi2/Phi*100:.0f}} % (B ≈ {{B2:.2f}} T).
- Muốn giữ nguyên Φ như lúc chưa có khe thì phải tăng NI lên {{(Rfe+Rg)/Rfe:.1f}} lần.

> **Vì sao:** đây chính là lý do động cơ cảm ứng cần dòng từ hóa lớn hơn hẳn máy biến áp. Động cơ có khe hở giữa stator và rotor, còn máy biến áp có lõi kín. Khe hở làm tăng dòng từ hóa cần cho cùng từ thông. Dòng từ hóa lớn làm hệ số công suất của động cơ thấp, nhất là khi non tải. Sẽ gặp lại ở [[KIKAI-2-2]].

## 5. Chỗ hay sai

> **Bẫy:** 4 cm² = 4 × 10⁻⁴ m², 1 mm = 10⁻³ m. Sai tiền tố là sai cả bài.

> **Bẫy:** quên nhân $\mu_r$ cho đoạn sắt, hoặc lại nhân $\mu_r$ cho khe hở không khí (với không khí, $\mu_r$ = 1).

> **Bẫy:** sắt thật bị **bão hòa**: khi B lên tới khoảng 1.5–2 T thì μ giảm mạnh. Bài tính ở 3種 thường coi μ không đổi, nhưng câu hỏi lý thuyết hay hỏi về hiện tượng bão hòa.

## 6. Tự kiểm

1. Trong mạch từ, đại lượng nào đóng vai trò "dòng điện", đại lượng nào đóng vai trò "điện trở"?
2. Vì sao một khe hở rất mỏng lại làm từ thông giảm mạnh?
3. Giữ nguyên N và I, tăng tiết diện lõi lên 2 lần (không có khe hở). Φ và B thay đổi thế nào?
4. (Tính) Lõi có l = 0.4 m, S = 5 cm², $\mu_r$ = 1000, quấn N = 100 vòng. Muốn Φ = 2 × 10⁻⁴ Wb thì cần dòng bao nhiêu?
5. (Tính) Cũng lõi đó nhưng có thêm khe hở 0.5 mm. Dòng cần tăng lên bao nhiêu?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 磁界の強さ | じかいのつよさ | cường độ từ trường H [A/m] |
| 磁束 | じそく | từ thông Φ [Wb] |
| 磁束密度 | じそくみつど | mật độ từ thông B [T] |
| 透磁率 / 比透磁率 | とうじりつ / ひとうじりつ | độ từ thẩm μ / độ từ thẩm tương đối μr |
| 起磁力 | きじりょく | sức từ động F = NI [A] |
| 磁気抵抗 | じきていこう | từ trở Rm [H⁻¹] |
| 磁気回路 | じきかいろ | mạch từ |
| 空げき | くうげき | khe hở không khí |
| 鉄心 | てっしん | lõi sắt |
| 磁気飽和 | じきほうわ | bão hòa từ |
| アンペアの周回積分の法則 | アンペアのしゅうかいせきぶんのほうそく | định luật Ampère (mạch toàn phần) |

## 8. Lên 2種/1種

- Mạch từ có thêm từ thông tản (漏れ磁束) và đường cong B–H phi tuyến. Sách 3種 đã giới thiệu đường B–H, vòng trễ (ヒステリシス) và Biot–Savart ([[sach:RIRON_JP:65]], [[sach:RIRON_JP:81]]), nên đây là phần học sâu hơn.
- Với khe không khí có B đều, năng lượng trong khe là $W_g = \tfrac12\Phi F_g$, trong đó $F_g = H_g l_g$ là phần sức từ động rơi trên khe. Từ năng lượng này suy ra lực hút của nam châm điện.

## Đáp án tự kiểm

1. Φ đóng vai trò dòng điện, $R_m$ đóng vai trò điện trở, NI đóng vai trò sức điện động.
2. Với cùng tiết diện, $R_{khe}/R_{sắt} \approx \mu_r\,l_{khe}/l_{sắt}$. Vì μ của sắt lớn hơn của không khí hàng nghìn lần, một khe chỉ vài mm vẫn có thể chiếm phần lớn từ trở. Các từ trở nối tiếp cộng lại. Trong ví dụ này khe chiếm phần lớn tổng từ trở.
3. $R_m$ giảm còn 1/2 nên Φ tăng gấp đôi. B = Φ/S thì giữ nguyên, vì H = NI/l không đổi.

```calc
l4 = 0.4
S4 = 5e-4
R4 = l4/(mu0*1000*S4)     #= 6.366e5
I4 = 2e-4*R4/100          #= 1.273
Rg5 = 0.5e-3/(mu0*S4)     #= 7.958e5
I5 = 2e-4*(R4+Rg5)/100    #= 2.865
```

4. Cần I = {{I4:.2f}} A.
5. Cần I = {{I5:.2f}} A, tức gấp {{I5/I4:.2f}} lần so với khi không có khe hở.
