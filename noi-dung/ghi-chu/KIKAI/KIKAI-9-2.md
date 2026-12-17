---
id: KIKAI-9-2
tieu_de: Sơ đồ khối và hàm truyền
ja: ブロック線図と伝達関数の計算
sach: KIKAI_JP 347-357
can_truoc: KIKAI-9-1
goc:
muc: C
---

## 1. Ý chính

Mỗi khâu của hệ điều khiển được mô tả bằng hàm truyền $G(s) = C(s)/R(s)$ (điều kiện đầu bằng 0). Sơ đồ khối phức tạp được rút gọn bằng ba quy tắc: nối tiếp thì nhân, song song thì cộng, phản hồi âm thì chia cho $1+GH$. Thay $s = j\omega$ thì được hàm truyền tần số, dùng để tính số phức.

Ba quy tắc rút gọn sơ đồ khối trong một hình.

![Ba phép rút gọn sơ đồ khối: nối tiếp, song song, hồi tiếp âm](hinh/kikai92_khoi.svg)

## Tóm tắt để thi

- **Hàm truyền (伝達関数):** $G(s) = C(s)/R(s)$ (式 9・2). Hàm truyền tần số (周波数伝達関数) là $G(j\omega)$, thay $s$ bằng $j\omega$, với $\omega$ là 角周波数 [rad/s] (式 9・4).
- **Khâu RC:** điện áp ra lấy trên tụ, $G = Z_2/(Z_1+Z_2)$ (式 9・6). Với R nối tiếp và tụ là đầu ra: $G(s) = 1/(1+sCR)$, nên $T = CR$ (式 9・8, 9・9).
- **Dạng chuẩn khâu trễ bậc 1:** $K/(1+sT)$, $K$ là ゲイン定数, $T$ là 時定数.
- **Rút gọn sơ đồ khối (表9・2, 9・3):**
  - Nối tiếp: $G_1G_2$.
  - Song song (cộng): $G_1+G_2$.
  - Phản hồi âm: $G/(1+GH)$. Khi $H=1$ là phản hồi trực tiếp: $G/(1+G)$.
  - Đổi vị trí điểm cộng hoặc điểm rẽ nhánh: đổi khối đi qua đó cho giữ đúng tín hiệu (表9・2).
- **Hai đầu vào (例題5):** đầu vào mục tiêu $R$ và nhiễu $D$.
  - $C/R = GG_1/(1+G(G_1+H))$ (đáp án (4)). Đặt $D=0$ để tính.
  - $C/D = G/(1+G(G_1+H))$ (đáp án (2)). Đặt $R=0$ để tính.
- **Phản hồi trực tiếp (式 9・12, 9・13):** với $H=1$, $K' = K/(1+K)$ và $T' = T/(1+K)$. Tổng quát với $H$ bất kỳ: $K' = K/(1+KH)$, $T' = T/(1+KH)$.
- **Khâu RC và bù pha (例題4, 例題7):**
  - 例題4(a): $G_1 = j\omega CR/(1+j\omega CR)$ (đáp án (5)).
  - 例題4(b): khi $K$ rất lớn, phản hồi âm cho $G \approx 1 + 1/(j\omega CR)$, là khâu tỉ lệ cộng tích phân (đáp án (3)).
  - 例題7: thêm $C_2$ thì $T_1 = R(C_1+C_2)$, $T_2 = RC_2$ (đáp án (3)).
- **Đưa về dạng chuẩn (例題6, 例題8):**
  - 例題6: rút vòng trong trước, rồi vòng ngoài. Chia cả tử và mẫu cho hệ số của $s^2$, rồi so với $a/(s^2+bs+a)$: $a$ là số hạng không chứa $s$, $b$ là hệ số của $s$ (đáp án (2)).
  - 例題8: $C/R = (F+K)K_1/(s+K_1(F+K+K_2))$ (đáp án (2)).
- **PID (例題3):** 積分 cải thiện 定常特性, 微分 cải thiện 過渡特性, 比例 cải thiện cả hai nhưng còn offset. Đáp án (5): 定常, 過渡, 比例.
- **Vòng đo dòng (例題9):** đổi mọi khâu về cùng đơn vị V (cảm biến, khuếch đại nguồn), giải vòng kín tìm $v_p$, rồi $i_L = v_p/R$ (đáp án (2)).

Ví dụ mẫu: khâu $G(s) = 4/(1+0.5s)$ nằm trong vòng phản hồi âm có $H = 0.5$. Hàm truyền vòng kín có dạng $W(s) = K'/(1+T's)$.

```calc
K = 4                       # hệ số khâu hở G = K/(1+sT)
T = 0.5                     # s, hằng số thời gian khâu hở
H = 0.5                     # hệ số phản hồi âm
Kc = K/(1+K*H)              #= 1.3333
Tc = T/(1+K*H)              #= 0.16667
w0 = 6                      # rad/s
W1 = Kc/(1+1j*w0*Tc)        #= 0.6667-0.6667j
Wg = abs(W1)                #= 0.9428
gB = 20*log10(Wg)           #= -0.5115
phiW = degrees(phase(W1))   #= -45
```

Kết quả: $K' = {{Kc:.4f}}$ và $T' = {{Tc:.4f}}$ s. Tại $\omega$ = {{w0}} rad/s: $|W| = {{Wg:.4f}}$, tức {{gB:.2f}} dB, góc pha {{phiW:.0f}}°.

Sau khi đọc sách, tự làm 例題3–9 [[sach:KIKAI_JP:347]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** tìm $C/D$ thì đặt $R = 0$, không đặt $D = 0$. Tìm $C/R$ thì đặt $D = 0$ (例題5).

> **Bẫy:** mẫu của phản hồi âm là $1+GH$ (dấu cộng), không phải $1-GH$ (例題5).

> **Bẫy:** trước khi so với dạng $a/(s^2+bs+a)$ phải chia cả tử và mẫu cho hệ số của $s^2$. Quên bước này thì hệ số $a$ ra sai (例題6).

> **Nhớ:** $T_1$ của 例題7 chứa cả $C_1$ và $C_2$, còn $T_2$ chỉ chứa $C_2$. Đổi đơn vị về cùng một loại trước khi giải vòng kín (例題7, 例題9).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| ブロック線図 | ブロックせんず | sơ đồ khối |
| 伝達関数 | でんたつかんすう | hàm truyền |
| 周波数伝達関数 | しゅうはすうでんたつかんすう | hàm truyền tần số |
| 等価変換 | とうかへんかん | biến đổi tương đương |
| 加え合わせ点 | くわえあわせてん | điểm cộng trừ |
| 引出し点 | ひきだしてん | điểm rẽ nhánh |
| 一次遅れ要素 | いちじおくれようそ | phần tử trễ bậc nhất |
| 直結フィードバック | ちょっけつフィードバック | phản hồi trực tiếp |
| 閉路伝達関数 | へいろでんたつかんすう | hàm truyền vòng kín |
| ゲイン定数 | ゲインていすう | hằng số độ lợi |
