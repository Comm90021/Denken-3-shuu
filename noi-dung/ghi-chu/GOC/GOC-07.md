---
id: GOC-07
tieu_de: Công suất xoay chiều và hệ số công suất
ja: 有効電力・無効電力・皮相電力・力率
sach: RIRON_JP 165-174
can_truoc: GOC-06
goc: GOC-02, GOC-06
muc: A
---

## 1. Ý chính

Bài này xét mạch một pha có điện áp và dòng điện hình sin, V và I là trị hiệu dụng. Có ba loại công suất:
- **Công suất tác dụng** $P = VI\cos\theta$ [W]: chỉ phần dòng điện **cùng pha** với điện áp mới sinh công thật.
- **Công suất phản kháng** $Q = VI\sin\theta$ [var]: phần dòng lệch pha 90° chỉ chạy qua chạy lại để nạp rồi xả năng lượng cho cuộn cảm và tụ điện. Tính trung bình thì nó không sinh công, nhưng vẫn làm nóng dây và chiếm chỗ của thiết bị.
- **Công suất biểu kiến** $S = VI$ [V·A]: toàn bộ phần mà thiết bị phải chịu được.

Ba đại lượng tạo thành một tam giác vuông: $S^2 = P^2 + Q^2$. Hệ số công suất $P/S$ bằng $\cos\theta$, với $\theta$ = pha điện áp − pha dòng điện. Nó cho biết bao nhiêu phần dòng điện thực sự làm việc. Với dạng sóng méo, hệ số công suất vẫn là $P/S$.

![Phasor dòng trễ pha θ so với áp và tam giác công suất P, Q, S (V = 100 V, I = 10 A, cosθ = 0.6)](hinh/goc07_cong_suat.svg)
Hình: lấy đúng số của ví dụ 1 (P = 600 W, Q = 800 var, S = 1000 V·A).

## 2. Suy ra từ gốc

1. **Công suất tức thời:** $p = vi$. Với $v = \sqrt2V\sin\omega t$ và $i = \sqrt2I\sin(\omega t - \theta)$:
$$p = VI\cos\theta - VI\cos(2\omega t - \theta)$$
Số hạng thứ hai dao động quanh 0 nên trung bình bằng 0. Vậy **công suất trung bình** là $P = VI\cos\theta$.
2. **Tách phasor dòng điện thành hai phần:**
   - $I\cos\theta$, cùng pha với V, sinh công: $P = V\cdot I\cos\theta$;
   - $I\sin\theta$, vuông pha với V, không sinh công: $Q = V\cdot I\sin\theta$.
   Cùng với $S = VI$, ta có $S^2 = P^2 + Q^2$.
3. **Theo trở kháng:** $P = I^2R$ (chỉ điện trở tiêu thụ), $Q = I^2X$.
4. **Bù công suất phản kháng:**
   - Tải trễ pha có θ > 0 và $Q_1 = P\tan\theta_1 > 0$.
   - Tụ cấp công suất phản kháng. Gọi $Q_C \ge 0$ là dung lượng ghi trên tụ. Công suất phản kháng có dấu của tụ là $-Q_C$, nên $Q_2 = Q_1 - Q_C$. Tải sớm có θ < 0 và Q < 0.
   - Muốn nâng hệ số công suất lên $\cos\theta_2$ thì cần $Q_C = P(\tan\theta_1 - \tan\theta_2)$.
   - Tụ mắc song song ngay tại tải, giữ điện áp đầu tải. Khi bù, P và dòng của bản thân tải giữ nguyên. Q và S trên đoạn dây từ nguồn đến điểm bù giảm, nên dòng và tổn hao $I^2R$ trên đoạn ấy giảm.

## 3. Hình dung

Hình dung kéo một chiếc xe bằng sợi dây xiên:
- chỉ thành phần lực **dọc theo đường đi** mới đẩy xe chạy (đó là P);
- thành phần vuông góc chỉ làm căng dây (đó là Q);
- sợi dây phải chịu **toàn bộ** lực kéo (đó là S).

Bù tụ giống như kéo dây thẳng lại: sức kéo có ích vẫn vậy mà dây đỡ căng hơn.

## 4. Ví dụ mẫu

**Ví dụ 1.** Tiếp tục mạch RL của [[GOC-06]]: điện áp 100 V, I = 10 A, θ = 53.13° (cosθ = 0.6).

```calc
V = 100
I = 10
pf = 0.6
S = V*I                  #= 1000
P = S*pf                 #= 600
Q = S*sqrt(1-pf**2)      #= 800
P_R = I**2*6             #= 600
Q_X = I**2*8             #= 800
```

- S = {{S}} V·A.
- P = {{P}} W, khớp với $I^2R$ = {{P_R}} W ✓.
- Q = {{Q}} var, khớp với $I^2X$ = {{Q_X}} var ✓.

**Ví dụ 2 (bù hệ số công suất).** Tải 300 kW, cosθ = 0.6 trễ, tụ mắc song song ngay tại tải và điện áp đầu tải giữ nguyên. Cần mắc tụ bao nhiêu kvar để nâng hệ số công suất lên 0.8? Khi đó dòng và tổn hao trên đoạn dây phía nguồn giảm bao nhiêu?

```calc
P2 = 300
c1 = 0.6
c2 = 0.8
Q1 = P2*sqrt(1-c1**2)/c1      #= 400
Q2 = P2*sqrt(1-c2**2)/c2      #= 225
QC = Q1 - Q2                  #= 175
S1 = P2/c1                    #= 500
S2 = P2/c2                    #= 375
ti_le_ton_hao = (S2/S1)**2    #= 0.5625
```

- Cần tụ {{QC}} kvar.
- Dòng trên đoạn dây phía nguồn còn {{S2/S1}} lần so với trước.
- Tổn hao trên đoạn dây phía nguồn còn {{ti_le_ton_hao}} lần, tức giảm {{(1-ti_le_ton_hao)*100:.2f}} %.

## 5. Chỗ hay sai

> **Bẫy:** lẫn đơn vị. W là của P, var là của Q, V·A là của S. Máy biến áp ghi định mức bằng **kV·A**. Ở tần số định mức, điện áp định mức giới hạn từ thông và cách điện, còn dòng định mức giới hạn phát nóng dây quấn.

> **Bẫy:** tính $\tan\theta$ từ $\cos\theta$ sai cách. Làm theo hai bước: $\sin\theta = \sqrt{1-\cos^2\theta}$ (với tải sớm lấy dấu âm), rồi $\tan\theta = \sin\theta/\cos\theta$. Ví dụ: cosθ = 0.6 cho tanθ = 0.8/0.6; cosθ = 0.8 cho tanθ = 0.6/0.8.

> **Bẫy:** "trễ pha" (遅れ) là tải cảm, ví dụ động cơ. "Sớm pha" (進み) là tải dung, ví dụ tụ điện.

## 6. Tự kiểm

1. Q "không sinh công", vậy vì sao điện lực vẫn tính tiền hoặc yêu cầu phải bù?
2. Vì sao máy biến áp ghi định mức bằng kV·A chứ không phải kW?
3. Khi bù tụ, công suất tác dụng P của tải có thay đổi không? Đại lượng nào thay đổi?
4. (Tính) Động cơ một pha 200 V, 30 A, cosθ = 0.85 trễ. Tìm P, Q, S.
5. (Tính) Tải 400 kW, cosθ = 0.8 trễ, mắc thêm tụ 300 kvar. Hệ số công suất mới là bao nhiêu?

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 有効電力 | ゆうこうでんりょく | công suất tác dụng P [W] |
| 無効電力 | むこうでんりょく | công suất phản kháng Q [var] |
| 皮相電力 | ひそうでんりょく | công suất biểu kiến S [V·A] |
| 力率 | りきりつ | hệ số công suất P/S (bằng cosθ với dạng sóng hình sin) |
| 遅れ力率 / 進み力率 | おくれりきりつ / すすみりきりつ | hệ số công suất trễ / sớm |
| 力率改善 | りきりつかいぜん | cải thiện (bù) hệ số công suất |
| 電力用コンデンサ | でんりょくようコンデンサ | tụ bù công suất |
| 無効率 | むこうりつ | sinθ |

## 8. Lên 2種/1種

Đây là phần nặng ký của 二次 電力・管理. Công suất phức và dấu Q đã có ở [[sach:RIRON_JP:167]]. 2種/1種 học thêm:
- dòng công suất phản kháng và **điều chỉnh điện áp** trong hệ thống điện. Trong lưới chủ yếu có điện kháng, truyền P phụ thuộc mạnh vào chênh góc pha, còn Q liên hệ mạnh với độ lớn điện áp;
- mất cân bằng công suất tác dụng toàn hệ thống làm tần số biến đổi;
- bài toán bù sao cho tối ưu về kinh tế;
- đặc tính P–δ của đường dây (từ [[GOC-08]] sang 電力).

## Đáp án tự kiểm

1. Dòng phản kháng vẫn chạy trong dây, nên vẫn gây tổn hao $I^2R$ và sụt áp, đồng thời chiếm dung lượng của máy phát, máy biến áp và dây dẫn.
2. Ở tần số định mức, điện áp định mức giới hạn từ thông và cách điện, còn dòng định mức giới hạn phát nóng dây quấn. Công suất định mức ghi bằng VA nên không phụ thuộc cosθ của tải. Khi vận hành vẫn phải kiểm riêng điện áp và dòng điện.
3. P và dòng của bản thân tải không đổi. Q và S trên đoạn dây phía nguồn giảm, nên dòng điện trên đoạn đó giảm.

```calc
S4 = 200*30             #= 6000
P4 = S4*0.85            #= 5100
Q4 = S4*sqrt(1-0.85**2) #= 3161
Q5 = 400*0.6/0.8 - 300  #= 0 ±0.001
pf5 = 400/sqrt(400**2 + Q5**2)   #= 1
```

4. S = {{S4}} V·A, P = {{P4}} W, Q ≈ {{Q4:.0f}} var.
5. Q còn lại {{Q5:.0f}} kvar, nên cosθ = {{pf5}} (bù vừa đủ).
