---
id: GOC-04
tieu_de: Cảm ứng điện từ và điện cảm
ja: 電磁誘導・インダクタンス
sach: RIRON_JP 83-97
can_truoc: GOC-03
goc: GOC-03
muc: A
---

## 1. Ý chính

Cuộn dây **chỉ "cảm thấy" sự thay đổi** của từ thông xuyên qua nó:
- Từ thông biến thiên thì sinh ra sức điện động $e = -N\dfrac{\Delta\Phi}{\Delta t}$ (trung bình, định luật Faraday).
- Dấu trừ là định luật Lenz: dòng cảm ứng trong mạch kín tạo từ trường chống lại biến thiên gây ra nó.

Dây dẫn chạy cắt qua từ trường cũng vậy: $e = Blv$.

Hai công thức này là gốc của **máy phát, máy biến áp và động cơ**. Cả quyển 機械 đứng trên chúng.

![Nam châm tiến lại gần cuộn dây: từ thông cảm ứng chống lại sự tăng (Lenz); đồ thị Φ và e hình sin](hinh/goc04_lenz.svg)

## 2. Suy ra từ gốc

1. **Faraday:** chọn chiều dương quanh vòng theo quy tắc tay phải với pháp tuyến dương. Khi đó sức điện động trung bình là $e = -N\dfrac{\Delta\Phi}{\Delta t}$, và tức thời là $e = -N\dfrac{d\Phi}{dt}$. Dấu trừ là định luật Lenz: nếu mạch kín, dòng cảm ứng tạo từ trường chống lại biến thiên gây ra nó.
2. **Thanh thẳng chuyển động:** thanh dài l trượt với tốc độ v, vuông góc với B. Sau thời gian Δt, mạch quét thêm diện tích $lv\,\Delta t$, nên $\Delta\Phi = Blv\,\Delta t$. Chia cho Δt được $e = Blv$. Tổng quát hơn, với thanh thẳng chuyển động tịnh tiến trong từ trường đều, sức điện động từ đầu a đến đầu b là $(\vec v \times \vec B)\cdot \vec l_{ab}$. Khi thanh song song với $\vec v \times \vec B$, độ lớn bằng $Blv\sin\theta$, với θ là góc giữa v và B.
3. **Từ thông hình sin:** $\Phi = \Phi_m\sin\omega t$ cho $e = -N\omega\Phi_m\cos\omega t$. Biên độ là $E_m = 2\pi f N\Phi_m$. Lấy trị hiệu dụng, chỉ xét độ lớn ([[GOC-06]]):
$$E = \frac{E_m}{\sqrt2} = \frac{2\pi}{\sqrt2}\,fN\Phi_m \approx 4.44\,fN\Phi_m$$
**Đây là công thức sức điện động của máy biến áp. Với máy phát đồng bộ, $E_{pha} = 4.44\,f k_w N_{pha}\Phi_m$, trong đó $N_{pha}$ là số vòng nối tiếp mỗi pha, $k_w$ là hệ số dây quấn và $\Phi_m$ là từ thông mỗi cực.**
4. **Điện cảm:** gọi $\lambda = N\Phi$ là tổng từ thông móc vòng. Với cuộn tuyến tính, $\lambda = LI$. Khi đó sức điện động tự cảm là $e = -\dfrac{d\lambda}{dt} = -L\dfrac{di}{dt}$. Điện áp trên cuộn lý tưởng theo quy ước dòng đi vào cực dương là $u_L = +L\dfrac{di}{dt}$. Từ [[GOC-03]] có $\Phi = NI/R_m$, nên $L = N^2/R_m$.
5. **Lật ngược công thức ở bước 3:** khi điện áp nguồn V cho trước thì $\Phi_m = \dfrac{V}{4.44\,fN}$. Nghĩa là **từ thông do điện áp và tần số quyết định, không do tải quyết định**. Với nguồn hình sin và sụt áp sơ cấp nhỏ, $E_1 \approx V_1$ nên $\Phi_m \approx V_1/(4.44 f N_1)$. Vì vậy tổn hao sắt của máy biến áp gần như không đổi khi thay tải.

Tự cảm: dòng qua cuộn tăng thì xuất hiện điện áp $u_L = L\,di/dt$, dòng không đổi thì $u_L$ = 0.

![Dòng i tăng tuyến tính rồi giữ nguyên và điện áp tự cảm u_L tương ứng](hinh/goc04_tucam.svg)

## 3. Hình dung

Hãy coi cuộn dây là một "cảm biến sự thay đổi":
- Từ thông đứng yên (dòng một chiều) thì ở xác lập cuộn dây không có điện áp cảm ứng. Khi đóng nguồn DC vẫn có quá độ cảm ứng, nhưng sau đó dòng sơ cấp chỉ còn xấp xỉ $V_1/R_1$. Đây là lý do máy biến áp không chạy với điện một chiều.
- Từ thông lên xuống càng nhanh (f lớn), càng mạnh (Φm lớn), cuộn càng nhiều vòng (N lớn) thì điện áp càng lớn.

## 4. Ví dụ mẫu

**Ví dụ 1.** Thanh dẫn dài l = 0.5 m chạy với v = 10 m/s, vuông góc trong từ trường B = 0.8 T. Thanh, v và B đôi một vuông góc.

```calc
Bt = 0.8
lt = 0.5
v = 10
e1 = Bt*lt*v        #= 4
```

Sức điện động e = {{e1}} V.

**Ví dụ 2.** Cuộn sơ cấp máy biến áp có N = 200 vòng, f = 50 Hz, Φm = 0.01 Wb.

```calc
k = 2*pi/sqrt(2)    #= 4.443
f = 50
N = 200
Phim = 0.01
E = k*f*N*Phim      #= 444.3
```

E ≈ {{E:.0f}} V. Hệ số 4.44 không cần học thuộc: nó chính là $2\pi/\sqrt2$ = {{k:.4f}}.

**Ví dụ 3.** Giữ điện áp 444 V nhưng chuyển sang lưới 60 Hz. Từ thông cực đại thành bao nhiêu?

```calc
Phim60 = E/(k*60*N) #= 8.333e-3
```

Φm = {{Phim60*1e3:.2f}} mWb, tức giảm còn 50/60 lần so với lúc chạy 50 Hz. Kết quả này dùng ở [[KIKAI-1-3]]: tổn hao trễ thay đổi theo f.

## 5. Chỗ hay sai

> **Bẫy:** dùng Φ hiệu dụng thay cho Φm. Công thức $4.44\,fN\Phi_m$ nhận giá trị **cực đại** của từ thông và cho ra giá trị **hiệu dụng** của điện áp.

> **Bẫy:** $e = Blv$ chỉ đúng khi B, l, v vuông góc với nhau từng đôi một. Khi thanh song song với $\vec v \times \vec B$ thì độ lớn là $Blv\sin\theta$, với θ là góc giữa v và B.

> **Bẫy:** nhầm hai quy tắc Fleming. **Bàn tay phải** cho sức điện động (máy phát). **Bàn tay trái** cho lực (động cơ, xem [[GOC-05]]).

## 6. Tự kiểm

1. Vì sao máy biến áp không làm việc với điện một chiều?
2. Giữ nguyên V, tăng f lên 1.2 lần thì Φm thay đổi thế nào? Vì sao?
3. Vì sao L tỉ lệ với $N^2$ chứ không phải với N?
4. (Tính) Máy biến áp 6600 V, 50 Hz, Φm = 0.05 Wb. Cuộn sơ cấp có bao nhiêu vòng?
5. (Tính) Cuộn N = 500 vòng quấn trên lõi có $R_m$ = 5 × 10⁵ H⁻¹. L bằng bao nhiêu?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 電磁誘導 | でんじゆうどう | cảm ứng điện từ |
| 誘導起電力 | ゆうどうきでんりょく | sức điện động cảm ứng |
| ファラデーの法則 | ファラデーのほうそく | định luật Faraday |
| レンツの法則 | レンツのほうそく | định luật Lenz |
| フレミングの右手の法則 | フレミングのみぎてのほうそく | quy tắc bàn tay phải |
| 鎖交磁束 | さこうじそく | từ thông móc vòng NΦ |
| 自己インダクタンス | じこインダクタンス | hệ số tự cảm L |
| 相互インダクタンス | そうごインダクタンス | hệ số hỗ cảm M |
| 最大値 / 実効値 | さいだいち / じっこうち | giá trị cực đại / hiệu dụng |

## 8. Lên 2種/1種

- Lập hệ phương trình điện áp cho hai cuộn dây ghép từ với L₁, L₂ và M. Hỗ cảm và dòng điện xoáy đã có ở 3種 ([[sach:RIRON_JP:93]], [[sach:RIRON_JP:95]]).
- Năng lượng từ trường $\tfrac12 LI^2$, và lực suy ra từ năng lượng.
- Phương trình Maxwell–Faraday dạng vi phân (1種).

## Đáp án tự kiểm

1. Điện một chiều tạo từ thông không đổi, nên ở xác lập ΔΦ/Δt = 0 và cuộn thứ cấp không có điện áp cảm ứng. Lúc đóng nguồn vẫn có quá độ cảm ứng. Ở xác lập, dòng sơ cấp xấp xỉ V₁/R₁ vì chỉ còn điện trở dây nhỏ, nên dòng rất lớn và có thể làm cháy cuộn dây.
2. Vì $\Phi_m = V/(4.44\,fN)$ nên Φm giảm còn 1/1.2 ≈ 0.83 lần.
3. N vòng tạo ra từ thông tỉ lệ với N (thông qua NI), và mỗi vòng trong N vòng đều móc từ thông đó. Vì vậy L tỉ lệ N × N.

```calc
N4 = 6600/(k*50*0.05)     #= 594.2
L5 = 500**2/5e5           #= 0.5
```

4. Cuộn sơ cấp có N ≈ {{N4:.0f}} vòng.
5. L = {{L5}} H.
