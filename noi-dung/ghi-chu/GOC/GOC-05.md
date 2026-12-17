---
id: GOC-05
tieu_de: Lực điện từ và mô-men
ja: 電磁力・トルク
sach: RIRON_JP 68-74
can_truoc: GOC-03, GOC-04
goc: GOC-03, GOC-04
muc: A
---

## 1. Ý chính

Dây dẫn có dòng điện, đặt trong từ trường, sẽ bị đẩy với lực $F = BIl$ (chiều theo quy tắc **bàn tay trái**). Gắn dây lên một khung quay thì lực ở hai cạnh tạo ra **mô-men**. Đó chính là động cơ.

Đây là mặt kia của [[GOC-04]]: dây chuyển động trong từ trường thì sinh ra điện áp $e = Blv$. Hai định luật được nối với nhau bằng bảo toàn năng lượng: **độ lớn công suất điện từ $EI$ bằng $Fv$**.

![Bàn tay trái: lực lên dây dẫn có dòng trong từ trường; khung dây chịu ngẫu lực tạo mô-men](hinh/goc05_fleming.svg)

## 2. Suy ra từ gốc

1. **Lực lên dây:** $F = BIl$ khi B vuông góc với dây. Nếu lệch góc θ thì nhân thêm $\sin\theta$.
2. **Mô-men của khung:** khung có N vòng, diện tích mỗi vòng là S. Trong từ trường đều, độ lớn mô-men là $T = NIBS\sin\alpha$, với α là góc giữa pháp tuyến khung và B. Khi pháp tuyến khung song song B thì mô-men bằng 0. Khi mặt khung song song B thì mô-men cực đại. Khung chữ nhật có hai cạnh dài l cách nhau 2r thì S = 2rl và $T_{max} = 2NBIlr$.
3. **Cân bằng năng lượng:** ở chế độ động cơ, dây chuyển động dọc lực điện từ, vuông góc với cả B lẫn dây. Khi đó sức phản điện động $e = Blv$ có chiều ngược điện áp cấp. Độ lớn công suất điện từ biến đổi là
$$EI = BlvI = (BIl)\,v = Fv$$
Công suất trục bằng công suất biến đổi trừ tổn hao cơ.
4. **Viết cho máy quay:** ta có $P = T\omega$ ([[GOC-09]]) và $P = EI$, nên $T = EI/\omega$. Ở máy điện một chiều, $E = K\Phi\omega$, suy ra $T = K\Phi I$: **mô-men tỉ lệ với từ thông × dòng điện** ([[KIKAI-3-4]]).
5. **Hai dây song song:** coi hai dây thẳng dài trong không khí, bỏ qua hiệu ứng ở đầu dây, cách nhau r. Dây 1 tạo ra tại vị trí dây 2 từ trường $B = \mu_0 I_1/(2\pi r)$. Lực trên mỗi đơn vị chiều dài là
$$f = \frac{\mu_0 I_1 I_2}{2\pi r}$$
Dòng cùng chiều thì **hút** nhau, ngược chiều thì **đẩy** nhau.

## 3. Hình dung

Máy điện là một "đường hai chiều":
- Dùng sức đẩy dây đi (cơ năng) thì thu được điện: đó là máy phát (bàn tay phải).
- Bơm điện vào dây thì dây tự chạy: đó là động cơ (bàn tay trái).

Vẫn là cùng một cỗ máy, chỉ khác chiều của dòng năng lượng.

## 4. Ví dụ mẫu

**Ví dụ 1 (động cơ).** Dây dài 0.3 m mang dòng 20 A, đặt vuông góc trong từ trường B = 0.5 T. Dây chuyển động với v = 10 m/s dọc lực điện từ, vuông góc với cả B lẫn dây.

```calc
B = 0.5
I = 20
l = 0.3
v = 10
F = B*I*l        #= 3
ev = B*l*v       #= 1.5
Pco = F*v        #= 30
Pdien = ev*I     #= 30
```

Lực F = {{F}} N. Công suất cơ $Fv$ = {{Pco}} W, đúng bằng công suất điện $eI$ = {{Pdien}} W ✓.

**Ví dụ 2.** Khung N = 50 vòng, hai cạnh dài l = 0.2 m cách nhau 2r = 0.1 m, trong từ trường B = 0.6 T, dòng I = 5 A. Xét vị trí mặt khung song song B, lúc mô-men cực đại.

```calc
N = 50
B = 0.6
I = 5
S = 2*0.05*0.2              # m², S = 2rl
T = N*I*B*S                 #= 3
```

Mô-men cực đại T = {{T}} N·m.

**Ví dụ 3.** Coi hai dây thẳng dài trong không khí, bỏ qua hiệu ứng ở đầu dây. Hai dây song song cách nhau 0.1 m, mỗi dây mang 1000 A cùng chiều. Lực trên mỗi đơn vị chiều dài là bao nhiêu?

```calc
mu0 = 4*pi*1e-7
f = mu0*1000*1000/(2*pi*0.1)   #= 2
```

Lực trên mỗi đơn vị chiều dài là {{f}} N/m. Hai dòng cùng chiều nên hai dây hút nhau.

## 5. Chỗ hay sai

> **Bẫy:** lẫn hai bàn tay. **Tay trái → lực (động cơ)**; **tay phải → điện áp (máy phát)**.

> **Bẫy:** quên rằng cả hai cạnh của khung đều chịu lực, nên mô-men phải nhân 2.

> **Bẫy:** hai dòng cùng chiều thì **hút** nhau. Điều này ngược với trực giác "cùng dấu thì đẩy nhau" của điện tích.

## 6. Tự kiểm

1. Vì sao nói động cơ và máy phát là "cùng một máy"?
2. Với động cơ một chiều ở xác lập, điện áp phần ứng V, điện trở R và từ thông Φ giữ nguyên. Khi tốc độ tăng, sức phản điện động tăng hay giảm? Vì thế dòng phần ứng thay đổi thế nào?
3. Hai dây có cùng dòng I. Tăng I lên 2 lần thì lực giữa chúng tăng mấy lần?
4. (Tính) Dây dài 0.4 m, I = 15 A, B = 0.8 T, dây lệch 30° so với B. Tìm lực.
5. (Tính) Coi hai dây thẳng dài trong không khí. Hai dây cách nhau 5 cm, mang dòng 200 A và 300 A ngược chiều. Lực tác dụng lên đoạn dài 1 m là bao nhiêu? Hút hay đẩy?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 電磁力 | でんじりょく | lực điện từ |
| フレミングの左手の法則 | フレミングのひだりてのほうそく | quy tắc bàn tay trái |
| トルク | トルク | mô-men |
| 逆起電力 | ぎゃくきでんりょく | sức điện động ngược |
| 平行導体 | へいこうどうたい | dây dẫn song song |
| 吸引力 / 反発力 | きゅういんりょく / はんぱつりょく | lực hút / lực đẩy |

## 8. Lên 2種/1種

- 2種/1種 tính lực bằng **phương pháp năng lượng**. Lực theo chiều tăng x là $F = \partial W'/\partial x$ khi giữ dòng i cố định, với W′ là đồng năng lượng. Nếu dùng năng lượng từ trường W thì $F = -\partial W/\partial x$ khi giữ từ thông móc vòng λ cố định. Ngoài ra còn có ứng suất Maxwell.
- Học thêm lực điện động khi ngắn mạch: dòng sự cố lớn kéo các thanh cái.
- Phương trình mô-men của máy đồng bộ và máy cảm ứng đều suy ra từ bài này.

## Đáp án tự kiểm

1. Cả hai cùng dựa trên hai định luật $e = Blv$ và $F = BIl$. Năng lượng chảy từ cơ sang điện thì là máy phát; chảy từ điện sang cơ thì là động cơ.
2. Ở động cơ một chiều xác lập, sức phản điện động $E = K\Phi\omega$ tăng theo tốc độ. Vì V, R và Φ giữ nguyên nên $I = (V - E)/R$ giảm. Nhờ vậy động cơ tự điều chỉnh dòng theo tải.
3. Vì $f \propto I_1I_2$ nên lực tăng 4 lần.

```calc
F4 = 0.8*15*0.4*sin(radians(30))   #= 2.4
f5 = mu0*200*300/(2*pi*0.05)       #= 0.24
```

4. F = {{F4}} N.
5. Lực trên mỗi đơn vị chiều dài là {{f5}} N/m, do đó lực tác dụng lên đoạn dài 1 m bằng {{f5}} N. Hai dòng ngược chiều nên hai dây đẩy nhau.
