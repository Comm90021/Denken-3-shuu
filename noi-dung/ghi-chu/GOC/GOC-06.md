---
id: GOC-06
tieu_de: Xoay chiều, phasor và trở kháng
ja: 正弦波交流・ベクトル図・インピーダンス
sach: RIRON_JP 145-164
can_truoc: GOC-02, GOC-04
goc: GOC-02, GOC-04
muc: A
---

## 1. Ý chính

Bài này xét mạch tuyến tính ở chế độ xác lập hình sin với một tần số f. Mọi điện áp và dòng điện trong mạch có **cùng tần số**; chúng chỉ khác nhau ở **độ lớn** và **góc pha**. Vì vậy ta biểu diễn mỗi đại lượng bằng một mũi tên (phasor), tức là một số phức. Các phasor dùng trị hiệu dụng và chung mốc pha.

Khi đó:
- cuộn cảm trở thành một "điện trở phức" $jX_L$, với $j^2 = -1$ (nhân với j làm phasor quay +90°);
- tụ điện trở thành một "điện trở phức" $-jX_C$;
- **định luật Ohm và Kirchhoff của mạch một chiều dùng lại được y nguyên**, chỉ khác là phải cộng vectơ chứ không cộng số.

## 2. Suy ra từ gốc

1. **Dạng sóng:** $v = V_m\sin(\omega t + \varphi)$, với $\omega = 2\pi f$.
2. **Trị hiệu dụng:** điện áp xoay chiều tỏa nhiệt trên R bằng điện áp một chiều bao nhiêu? Trung bình của $\sin^2$ là 1/2, nên $P = V_m^2/(2R)$. Viết lại thành $P = V^2/R$ với $V = V_m/\sqrt2$, công thức này chỉ đúng với sóng sin. Một sóng vuông đối xứng ±$V_m$ cũng là xoay chiều nhưng có trị hiệu dụng $V_m$. Mọi con số như "100 V", "200 V" ghi trên thiết bị đều là trị hiệu dụng.
3. **Cuộn cảm:** $v = L\,di/dt$ (xem [[GOC-04]]). Với $i = I_m\sin\omega t$ thì $v = \omega LI_m\cos\omega t$. Vậy điện áp **sớm pha 90°** so với dòng, và tỉ số độ lớn là $X_L = \omega L$. Viết gọn: $\dot V = jX_L\dot I$.
4. **Tụ điện:** $i = C\,dv/dt$, nên dòng sớm pha 90° so với áp, với $X_C = 1/(\omega C)$. Viết gọn: $\dot V = -jX_C\dot I$.
5. **Trở kháng:** với R, L, C nối tiếp, đặt $X = X_L - X_C$ thì $\dot Z = R + jX$. Có độ lớn $|Z| = \sqrt{R^2+X^2}$ và góc $\theta = \arg Z = \tan^{-1}(X/R)$. Với các nhánh song song, cộng các dẫn nạp $1/\dot Z$ của từng nhánh. Định luật Ohm: $\dot I = \dot V/\dot Z$.

## 3. Hình dung

![Phasor mạch RL nối tiếp: V_R và V_L vuông góc, cộng vectơ thành V](hinh/goc06_rl.svg)

Mỗi phasor giống một kim đồng hồ quay đều với tốc độ ω. Vì mọi kim quay cùng nhau, ta "chụp ảnh" tại một thời điểm và chỉ vẽ vị trí tương đối giữa chúng:
- với điện trở, áp cùng hướng với dòng;
- với cuộn cảm, áp quay trước dòng 90°;
- với tụ điện, áp quay sau dòng 90°.

## 4. Ví dụ mẫu

**Đề.** Mạch RL nối tiếp: R = 6 Ω, $X_L$ = 8 Ω, điện áp 100 V. Tìm |Z|, I, góc lệch pha và điện áp trên từng phần tử.

```calc
V = 100
R = 6
XL = 8
Z = R + 1j*XL
Zabs = abs(Z)              #= 10
I = V/Z
Iabs = abs(I)              #= 10
theta = degrees(phase(Z))  #= 53.13
VR = Iabs*R                #= 60
VL = Iabs*XL               #= 80
```

- |Z| = {{Zabs}} Ω, I = {{Iabs}} A, dòng **trễ** áp {{theta:.2f}}°.
- $V_R$ = {{VR}} V, $V_L$ = {{VL}} V.
- Nếu cộng như số thường thì được {{VR+VL}} V ≠ 100 V. Cộng vectơ mới đúng: $\sqrt{60^2+80^2}$ = {{sqrt(VR**2+VL**2)}} V ✓.

## 5. Chỗ hay sai

> **Bẫy:** cộng độ lớn các điện áp thành phần (60 + 80). Phải cộng **vectơ**.

> **Bẫy:** quên $2\pi f$. Nhớ rằng $X_L = 2\pi fL$, $X_C = 1/(2\pi fC)$, và C phải tính bằng F (μF nhân 10⁻⁶).

> **Bẫy:** để nhầm chế độ của máy tính giữa độ (deg) và radian (rad). Sai chế độ là sai góc.

## 6. Tự kiểm

1. Vì sao trị hiệu dụng của sóng sin bằng $V_m/\sqrt2$? Chữ "hiệu dụng" là hiệu dụng cho việc gì? Sóng vuông đối xứng ±$V_m$ có trị hiệu dụng bằng bao nhiêu?
2. Tần số tăng thì $X_L$ và $X_C$ thay đổi thế nào? Vì sao người ta nói tụ điện "chặn DC ở xác lập, cho AC đi qua"?
3. Trong mạch RLC nối tiếp, khi $X_L = X_C$ thì chuyện gì xảy ra?
4. (Tính) R = 30 Ω nối tiếp với tụ có $X_C$ = 40 Ω, điện áp 200 V. Tìm I và góc lệch pha.
5. (Tính) Cuộn cảm L = 0.1 H. Tìm $X_L$ ở 50 Hz và ở 60 Hz.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 正弦波交流 | せいげんはこうりゅう | xoay chiều hình sin |
| 実効値 / 最大値 | じっこうち / さいだいち | trị hiệu dụng / cực đại |
| 角周波数 | かくしゅうはすう | tần số góc ω |
| 位相 | いそう | pha |
| 遅れ / 進み | おくれ / すすみ | trễ pha / sớm pha |
| ベクトル図 | ベクトルず | giản đồ vectơ (phasor) |
| インピーダンス | インピーダンス | trở kháng Z |
| 誘導性 / 容量性リアクタンス | ゆうどうせい / ようりょうせいリアクタンス | cảm kháng / dung kháng |
| 複素数表示 | ふくそすうひょうじ | biểu diễn bằng số phức |

## 8. Lên 2種/1種

- Công suất phức $\dot S = \dot V\,\bar{\dot I}$ (dùng liên hợp của dòng).
- Cộng hưởng và hệ số phẩm chất Q.
- Mạch ba pha không cân bằng, giải bằng **thành phần đối xứng** (対称座標法).
- Đường dây có thông số rải (1種).
- Giải quá độ bằng Laplace. Với hệ tuyến tính ổn định, tỉ số phasor đầu ra/đầu vào ở xác lập hình sin bằng hàm truyền $H(s)$ tại $s = j\omega$.

## Đáp án tự kiểm

1. Trị hiệu dụng là giá trị một chiều cho **cùng công suất nhiệt** trên điện trở. Trung bình của $\sin^2$ là 1/2, nên $V = V_m/\sqrt2$. Sóng vuông ±$V_m$ có bình phương luôn bằng $V_m^2$, nên trị hiệu dụng là $V_m$.
2. $X_L$ tăng theo f, $X_C$ giảm theo f. Điện một chiều có f = 0, nên $X_C$ lớn vô cùng. Tụ lý tưởng có dòng nạp trong quá độ, còn khi điện áp DC đã ổn định thì $i = C\,dv/dt = 0$.
3. Phần kháng triệt tiêu nhau, nên Z = R là nhỏ nhất và dòng lớn nhất; áp và dòng cùng pha. Đây là cộng hưởng nối tiếp.

```calc
Z4 = 30 - 40j
I4 = abs(200/Z4)                 #= 4
th4 = degrees(phase(Z4))         #= -53.13
XL50 = 2*pi*50*0.1               #= 31.42
XL60 = 2*pi*60*0.1               #= 37.7
```

4. I = {{I4}} A; dòng **sớm** áp {{-th4:.2f}}° (mạch có tính dung).
5. $X_L$ = {{XL50:.2f}} Ω ở 50 Hz và {{XL60:.2f}} Ω ở 60 Hz.
