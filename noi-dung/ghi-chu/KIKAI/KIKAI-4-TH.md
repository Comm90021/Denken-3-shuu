---
id: KIKAI-4-TH
tieu_de: Tổng hợp 4 loại máy: so sánh, đặc tính mômen–tốc độ, tổn hao
ja: 変圧器・誘導機・直流機・同期機の比較
sach: KIKAI_JP 47-53, 88-101, 116-119, 142-159, 185-195
can_truoc: KIKAI-1-3, KIKAI-2-2, KIKAI-3-4, KIKAI-4-4
goc: GOC-09
muc: B
---

## 1. Ý chính

Bốn loại máy dùng chung hai định luật: từ thông biến thiên sinh ra sức điện động ([[GOC-04]]), dòng điện nằm trong từ trường thì chịu lực ([[GOC-05]]). Chúng chỉ khác nhau ở hai chỗ: **từ thông chính do đâu mà có**, và **rôto quay so với từ trường thế nào**. Nắm hai chỗ đó là suy ra được tốc độ, cách khởi động và tổn hao của từng máy. Đề hay trộn cả bốn máy trong một câu.

## 2. Suy ra từ gốc

1. **Bảng gốc.**

| Máy | Từ thông chính do | Sức điện động | Tốc độ | Mômen phụ thuộc |
|---|---|---|---|---|
| Biến áp | dòng kích từ $I_0$ của cuộn sơ cấp, $\Phi_m \propto V/f$ | $E = 4.44fN\Phi_m$ | không quay | — |
| Cảm ứng | dòng từ hóa lấy từ lưới (hệ số công suất trễ), $\Phi \propto V/f$ | $E_{2s} = sE_2$ | $N = (1-s)N_s$, giảm nhẹ khi tải tăng | **tốc độ tương đối** (độ trượt s) |
| Đồng bộ | dòng kích từ một chiều ở rôto, chỉnh được | $E = 4.44k_wfN\Phi$ | đúng $N_s = 120f/p$ ở mọi tải | **vị trí tương đối** (góc tải δ) |
| Một chiều | cuộn kích từ ở stato | $E = K\Phi N$ | $N = \dfrac{V - I_aR_a}{K\Phi}$ | dòng phần ứng: $T = K\Phi I_a$ |

2. **Mômen từ công suất.** Mọi máy quay đều có $T = P/\omega$ ([[GOC-09]]).
   - Cảm ứng: $T = P_2/\omega_s$ (同期ワット, [[KIKAI-2-2]]). Khi s nhỏ, $r_2/s$ lớn hơn hẳn các trở kháng khác, nên $I_2 \approx sV/r_2$ và $T \propto sV^2/r_2$ (quy về sơ cấp, bỏ qua nhánh từ hóa).
   - Đồng bộ: $P = 3VE\sin\delta/X_s$ ([[KIKAI-4-2]]). Lớn nhất ở δ = 90°. Tải đòi quá mức đó thì mất đồng bộ (同期はずれ) và máy dừng.
   - Một chiều: $EI_a = \omega T$ nên $T = K\Phi I_a$ ([[KIKAI-3-4]]).
3. **Tổn hao chung** (表2・5 trong lời giải 例題27 [[sach:KIKAI_JP:119]]):
   - **Cố định (không tải):** tổn hao sắt gồm từ trễ $\propto fB_m^{1.6\sim2}$ và dòng xoáy $\propto t^2f^2B_m^2$ (giảm bằng lá thép silic mỏng, sơn cách điện). Máy quay có thêm tổn hao cơ (ma sát, gió). **Biến áp không có tổn hao cơ.**
   - **Tải:** tổn hao đồng $\propto I^2$, cộng tổn hao phụ (漂遊負荷損). Hiệu suất cực đại khi tổn hao tải bằng tổn hao cố định ([[KIKAI-1-3]]).
   - Vì $B_m \propto V/f$: giữ V mà tăng f thì từ trễ $\propto f(V/f)^2 = V^2/f$ giảm, còn dòng xoáy $\propto f^2(V/f)^2 = V^2$ không đổi. Giữ f thì tổn hao sắt $\propto V^2$.
4. **Đặc tính tốc độ–mômen của động cơ:**
   - **Một chiều kích từ độc lập / song song:** Φ gần không đổi, tốc độ chỉ giảm theo phần $I_aR_a$. Gọi là 定速度電動機.
   - **Một chiều nối tiếp** (chưa bão hòa): $\Phi \propto I$ nên $T \propto I^2$ và $N \propto 1/I$. Mômen khởi động lớn, dùng cho tàu điện, cần trục. Không tải thì tốc độ tăng vọt: cấm chạy không tải, cấm kéo bằng dây đai.
   - **Cảm ứng:** chạy ở s nhỏ nên tốc độ gần không đổi. Mômen cực đại (停動トルク) không phụ thuộc $r_2$; thêm điện trở rôto chỉ dời nó về phía s lớn ([[KIKAI-2-3]]).
   - **Đồng bộ:** quay đúng $N_s$, tải tăng thì δ tăng. Lúc đứng yên không có mômen trung bình nên không tự khởi động.
   - **Điểm làm việc ổn định:** tốc độ tụt một chút mà mômen động cơ lớn hơn mômen tải thì động cơ tăng tốc trở lại, vậy là ổn định. Với tải mômen không đổi, động cơ cảm ứng chỉ ổn định ở đoạn từ tốc độ có mômen cực đại đến $N_s$ (例題16 [[sach:KIKAI_JP:99]]).

   Đặc tính mômen–tốc độ của bốn loại động cơ trên cùng một hình:

   ![Đặc tính mômen–tốc độ của động cơ cảm ứng, một chiều song song, một chiều nối tiếp và đồng bộ](hinh/kikai4th_dactinh.svg)
5. **Hạn chế dòng khởi động.** Dòng khởi động lớn vì lúc đứng yên chưa có sức phản điện động (máy một chiều), hoặc s = 1 nên $r_2/s$ nhỏ nhất (cảm ứng).

| Máy | Cách hạn chế | Ghi nhớ |
|---|---|---|
| Một chiều | điện trở khởi động nối tiếp phần ứng, giảm dần | không đặt vào mạch kích từ |
| Cảm ứng lồng sóc | Y-Δ, biến áp tự ngẫu (始動補償器), điện kháng, biến tần | Y-Δ: dòng và mômen còn 1/3; tự ngẫu tỉ số k: cả hai còn $k^2$; điện kháng: dòng còn k, mômen còn $k^2$ |
| Cảm ứng dây quấn | điện trở thứ cấp (比例推移) | dòng giảm mà mômen khởi động tăng |
| Đồng bộ | cuộn cản (制動巻線) cho tự khởi động như lồng sóc; máy lớn: động cơ khởi động, khởi động tần số thấp | cuộn kích từ nối tắt qua điện trở khi khởi động |

   Chi tiết ở [[KIKAI-3-5]], [[KIKAI-2-5]], [[KIKAI-4-4]].

6. **Giữ điện áp nguồn và mômen tải, đổi một đại lượng:**
   - Một chiều: giảm Φ (tăng điện trở mạch kích từ) thì N tăng, và $I_a = T/(K\Phi)$ cũng tăng.
   - Cảm ứng dây quấn: điện trở rôto tăng m lần thì s tăng m lần, hiệu suất giảm (Tự kiểm 5).
   - Đồng bộ: tăng kích từ thì tốc độ vẫn là $N_s$, E tăng nên δ giảm. Dòng phần ứng đi theo đường cong V, nhỏ nhất khi cosφ = 1.
   - **Điện áp nguồn giảm khoảng 10 %** (例題21 [[sach:KIKAI_JP:333]]): cảm ứng thì s tăng và dòng tăng; đồng bộ thì tốc độ không đổi (lưu lượng quạt không đổi) và dòng tăng vì P không đổi; một chiều kích từ song song thì tốc độ giảm (Φ giảm không nhanh hơn V, còn $I_a = T/(K\Phi)$ tăng làm sụt áp $I_aR_a$ tăng).

## 3. Hình dung

- **Cảm ứng:** người chạy theo băng chuyền phải chậm hơn băng một chút mới bị kéo đi. Có trượt mới có mômen.
- **Đồng bộ:** toa xe móc cứng vào đầu máy, luôn đúng tốc độ đầu máy. Tải nặng thì móc căng (δ lớn), căng quá thì đứt (mất đồng bộ).

## 4. Ví dụ mẫu

**Ví dụ 1 (tổn hao sắt khi đổi tần số).** Máy biến áp 50 Hz có tổn hao từ trễ 480 W và dòng xoáy 120 W ở điện áp định mức (tỉ lệ 0.8 : 0.2 như sách). Đem dùng ở 60 Hz, cùng điện áp. Lấy số mũ từ trễ bằng 2.

```calc
Wh50 = 480            # W, từ trễ ở 50 Hz
We50 = 120            # W, dòng xoáy: không đổi theo f
Wh60 = Wh50*50/60     #= 400
Wi60 = Wh60 + We50    #= 520
```

Chỉ phần từ trễ giảm, từ 480 W xuống {{Wh60:.0f}} W. Tổn hao sắt ở 60 Hz là {{Wi60:.0f}} W.

**Ví dụ 2 (điện áp giảm 10 %, động cơ cảm ứng, giữ mômen).** $N_s$ = 1500 min⁻¹, s = 0.04 ở điện áp định mức. Ở vùng s nhỏ, $T \propto sV^2$ và $I_2 \propto sV$.

```calc
s1 = 0.04
Ns = 1500             # min^-1
s2 = s1/0.9**2        #= 0.04938
N2m = (1 - s2)*Ns     #= 1425.9
kI = s2*0.9/s1        #= 1.111
kT = 0.9**2           #= 0.81
```

Độ trượt tăng lên {{s2:.4f}}, tốc độ còn {{N2m:.0f}} min⁻¹. Dòng rôto tăng {{kI:.2f}} lần, mômen cực đại chỉ còn {{kT:.2f}} lần. Vì vậy ý (1) của 例題21 sai: dòng **tăng**, không giảm.

Sau khi đọc sách, tự làm 例題27 [[sach:KIKAI_JP:119]], 例題16 [[sach:KIKAI_JP:99]], 例題21 [[sach:KIKAI_JP:333]] và 練習問題10 ch4 [[sach:KIKAI_JP:197]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** biến áp cũng có tổn hao cơ. Sai: chỉ máy quay mới có ma sát và tổn hao gió (例題27, ô エ).

> **Bẫy:** điện áp giảm thì dòng động cơ cảm ứng giảm theo. Sai khi tải giữ mômen: s tăng nên dòng tăng (Ví dụ 2).

> **Bẫy:** chỉnh kích từ động cơ đồng bộ về cosφ = 1 thì dòng phần ứng lớn nhất. Sai: ở cosφ = 1 dòng **nhỏ nhất**, đó là đáy đường cong V (練習問題10 ch4, ý 3).

## 6. Tự kiểm

1. Vì sao động cơ cảm ứng tự khởi động được, còn động cơ đồng bộ thì không?
2. Vì sao động cơ một chiều nối tiếp không được chạy không tải?
3. Vì sao giữ điện áp mà tăng tần số thì tổn hao từ trễ giảm, còn tổn hao dòng xoáy không đổi?
4. (Tính) Động cơ đồng bộ chạy với δ = 30°. Giữ mômen tải, tăng kích từ để E tăng 1.25 lần. Tìm góc tải mới.
5. (Tính) Động cơ cảm ứng dây quấn, $N_s$ = 1800 min⁻¹, chạy mômen định mức với s = 0.03. Mắc thêm điện trở ngoài bằng $2r_2$ mỗi pha, giữ mômen. Tìm tốc độ mới và tổn hao đồng rôto tăng mấy lần.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 無負荷損 | むふかそん | tổn hao không tải (tổn hao cố định) |
| ヒステリシス損 | ヒステリシスそん | tổn hao từ trễ |
| うず電流損 | うずでんりゅうそん | tổn hao dòng xoáy |
| 機械損 | きかいそん | tổn hao cơ |
| 停動トルク | ていどうトルク | mômen cực đại của động cơ cảm ứng |
| 脱出トルク | だっしゅつトルク | mômen lớn nhất trước khi mất đồng bộ (同期はずれ) |
| 制動巻線 | せいどうまきせん | cuộn cản (để tự khởi động, dập dao động) |

## 8. Lên 2種/1種

- **2種:** máy đồng bộ cực lồi tính theo lý thuyết hai phản ứng (二反作用理論). Công suất có thêm một thành phần theo $\sin 2\delta$ (mômen từ trở, リラクタンストルク).
- **2種/1種:** điện kháng quá độ và siêu quá độ của máy đồng bộ; dòng ngắn mạch đột ngột giảm dần theo thời gian.

## Đáp án tự kiểm

1. Cảm ứng: mômen theo tốc độ tương đối; lúc đứng yên s = 1, từ trường quay cắt rôto nên có dòng và mômen. Đồng bộ: mômen theo vị trí tương đối; lúc đứng yên từ trường quay lướt qua cực, lực đổi chiều liên tục nên mômen trung bình bằng 0.
2. $\Phi \propto I$: không tải thì Φ nhỏ, mà $N = E/(K\Phi)$ nên tốc độ tăng vọt. Đai tuột cũng thành không tải, nên cấm dây đai.
3. $B_m \propto V/f$. Từ trễ $\propto fB_m^2 \propto V^2/f$ nên giảm khi f tăng. Dòng xoáy $\propto f^2B_m^2 \propto V^2$, không còn f.
4. và 5. Giữ mômen thì giữ P, nên $E\sin\delta$ không đổi. Điện trở rôto tăng 3 lần thì s tăng 3 lần (比例推移); $P_2$ không đổi nên tổn hao đồng rôto $sP_2$ tăng theo s.

```calc
delta4 = 30           # độ
kE4 = 1.25
delta4m = degrees(asin(sin(radians(delta4))/kE4))   #= 23.58
s5m = 3*0.03          #= 0.09
N5m = (1 - s5m)*1800  #= 1638
kPc5 = s5m/0.03       #= 3
```

   Góc tải mới là {{delta4m:.1f}}°. Tốc độ mới là {{N5m:.0f}} min⁻¹, tổn hao đồng rôto tăng {{kPc5:.0f}} lần.
