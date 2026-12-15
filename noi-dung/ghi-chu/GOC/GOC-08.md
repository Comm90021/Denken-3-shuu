---
id: GOC-08
tieu_de: Điện ba pha
ja: 三相交流・Y結線とΔ結線・三相電力
sach: RIRON_JP 185-202
can_truoc: GOC-06, GOC-07
goc: GOC-06, GOC-07
muc: A
---

## 1. Ý chính

Điện ba pha gồm ba nguồn sin bằng nhau, lệch nhau 120°, cấp cho ba trở kháng giống nhau. Khi đó ba dòng cũng cân bằng: cộng ba phasor lại được **0**. Vì vậy có hai lợi ích:
- không cần dây trung tính để mang dòng, tiết kiệm dây;
- tổng công suất tức thời **không đổi theo thời gian**, nên động cơ quay êm.

Mẹo giải mọi bài ba pha cân bằng: **quy về một pha nối Y**, giải như mạch một pha ([[GOC-06]], [[GOC-07]]), rồi nhân 3 với công suất. Đổi áp và dòng theo quan hệ dây–pha của kiểu nối.

## 2. Suy ra từ gốc

1. **Nối Y:** điện áp dây là hiệu của hai điện áp pha, $\dot V_{ab} = \dot E_a - \dot E_b$. Hai phasor cùng độ dài E, lệch nhau 120°, có hiệu dài $2E\cos30° = \sqrt3E$ và sớm pha 30°. Với thứ tự pha thuận a–b–c, $V_{ab}$ sớm hơn $V_{aN}$ 30°. Vậy **$V_{dây} = \sqrt3\,V_{pha}$**, còn dòng dây bằng dòng pha.
2. **Nối Δ:** dòng dây là hiệu của hai dòng pha, nên **$I_{dây} = \sqrt3\,I_{pha}$**, còn áp dây bằng áp pha. Ở tải Δ cân bằng, lấy dòng nhánh theo chiều a→b→c→a và dòng dây đi vào tải thì $I_a = I_{ab} - I_{ca}$ trễ hơn $I_{ab}$ 30°. Đảo thứ tự pha sẽ đảo dấu các góc này.
3. **Công suất:** $P = 3V_pI_p\cos\theta$.
   - Nối Y: $V_p = V/\sqrt3$, $I_p = I$, nên $P = \sqrt3VI\cos\theta$.
   - Nối Δ: $V_p = V$, $I_p = I/\sqrt3$, nên cũng ra $P = \sqrt3VI\cos\theta$.
   - Vậy một công thức dùng được cho cả hai cách nối. Chú ý: θ là góc giữa áp **pha** và dòng **pha**.
4. **Đổi tải Δ sang Y tương đương:** $Z_Y = Z_\Delta/3$ (giữ nguyên dòng dây). Nhờ vậy lúc nào cũng giải được theo "một pha nối Y".

## 3. Hình dung

![Ba phasor pha lệch 120° và điện áp dây V_ab dài √3 lần, sớm 30°](hinh/goc08_3pha.svg)

Hình dung ba người cùng đạp một chiếc xe đạp nhiều yên, nhưng lệch nhịp nhau 1/3 vòng. Lúc nào cũng có người đang đạp mạnh, nên lực tổng đều đặn, không giật.

## 4. Ví dụ mẫu

**Đề.** Tải ba pha cân bằng, mỗi pha có Z = 8 + j6 Ω, nối vào lưới 200 V (điện áp dây). Tính cho hai trường hợp:
- (a) tải nối Y;
- (b) cùng ba trở kháng đó nhưng nối Δ.

```calc
V = 200
Z = abs(8 + 6j)            #= 10
pf = 8/Z                   #= 0.8
Vp_Y = V/sqrt(3)           #= 115.5
I_Y = Vp_Y/Z               #= 11.55
P_Y = sqrt(3)*V*I_Y*pf     #= 3200
P_Y_kiem = 3*I_Y**2*8      #= 3200
Ip_D = V/Z                 #= 20
I_D = sqrt(3)*Ip_D         #= 34.64
P_D = 3*Ip_D**2*8          #= 9600
ti_so = P_D/P_Y            #= 3
```

**(a) Nối Y:** áp pha {{Vp_Y:.1f}} V, dòng {{I_Y:.2f}} A, P = {{P_Y:.0f}} W. Kiểm lại bằng $3I^2R$ = {{P_Y_kiem:.0f}} W ✓.

**(b) Nối Δ:** dòng pha {{Ip_D}} A, dòng dây {{I_D:.2f}} A, P = {{P_D:.0f}} W, tức **gấp {{ti_so:.0f}} lần** so với nối Y.

> **Vì sao:** so với khởi động trực tiếp ở Δ của chính động cơ, tại cùng điện áp dây, tần số và rôto đứng yên, nối Y làm điện áp mỗi cuộn còn 1/√3. Theo mô hình trở kháng pha không đổi, dòng dây còn 1/3 và mô-men khởi động cũng còn khoảng 1/3. Sẽ gặp lại ở [[KIKAI-2-5]].

## 5. Chỗ hay sai

> **Bẫy:** dùng điện áp **dây** cho phép tính **một pha** của tải nối Y. Phải chia cho √3 trước.

> **Bẫy:** θ trong $\sqrt3VI\cos\theta$ là góc của **tải mỗi pha**, không phải góc 30° giữa các điện áp.

> **Bẫy:** nhầm √3 với 3. Với tải ba pha cân bằng, $P = 3P_{pha} = \sqrt3\,V_{dây}I_{dây}\cos\theta$ [W]. Công suất biểu kiến là $S = \sqrt3\,V_{dây}I_{dây}$ [VA].

## 6. Tự kiểm

1. Vì sao hệ ba pha cân bằng không cần dây trung tính?
2. Vì sao $V_{dây} = \sqrt3\,V_{pha}$ chứ không phải $2V_{pha}$?
3. So với khởi động trực tiếp ở Δ, vì sao khởi động Y–Δ làm dòng dây khởi động còn khoảng 1/3?
4. (Tính) Động cơ ba pha cân bằng có điện áp dây 200 V, dòng dây 50 A, cosθ = 0.85. Tính công suất tác dụng điện động cơ nhận từ lưới. P bằng bao nhiêu kW?
5. (Tính) Tải nối Δ, mỗi pha là điện trở 30 Ω, nối vào lưới 400 V. Tìm dòng dây và P.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 三相交流 | さんそうこうりゅう | điện ba pha |
| 平衡三相 | へいこうさんそう | ba pha cân bằng |
| Y結線 | ワイけっせん | nối sao |
| Δ結線 | デルタけっせん | nối tam giác |
| 相電圧 / 線間電圧 | そうでんあつ / せんかんでんあつ | áp pha / áp dây |
| 相電流 / 線電流 | そうでんりゅう / せんでんりゅう | dòng pha / dòng dây |
| 三相電力 | さんそうでんりょく | công suất ba pha |
| 一相分 | いっそうぶん | (tính) cho một pha |
| Δ-Y変換 | デルタワイへんかん | đổi Δ–Y |

## 8. Lên 2種/1種

2種/1種 học thêm:
- ba pha **không cân bằng**, giải bằng thành phần đối xứng (thứ tự thuận, thứ tự nghịch, thứ tự không);
- tính sự cố chạm đất một pha, hai pha;
- đơn vị %Z và per-unit cho cả hệ thống.

Từ trường quay do dòng ba pha cân bằng tạo ra là kiến thức 3種 dùng ngay ở [[KIKAI-2-1]].

Với tải cân bằng, mọi thứ vẫn bắt đầu từ "quy về một pha".

## Đáp án tự kiểm

1. Ba dòng cân bằng cộng phasor lại bằng 0, nên dây trung tính không có dòng.
2. Hai phasor lệch 120° trừ cho nhau cho độ dài $2E\cos30° = \sqrt3E$ ≈ 1.73E, không phải cộng thẳng thành 2E.
3. So với khởi động trực tiếp ở Δ của chính động cơ, cùng điện áp dây, tần số và rôto đứng yên:
   - Khi nối Y, áp mỗi cuộn còn $1/\sqrt3$, nên dòng pha cũng còn $1/\sqrt3$.
   - Khi nối Δ, dòng dây lớn gấp √3 lần dòng pha. Khi nối Y, dòng dây bằng dòng pha.
   - Tỉ số dòng dây là $(1/\sqrt3)/\sqrt3 = 1/3$. Theo mô hình trở kháng pha không đổi, mô-men tỉ lệ với bình phương điện áp trên mỗi cuộn, tức $(1/\sqrt3)^2 = 1/3$.

```calc
P4 = sqrt(3)*200*50*0.85/1e3   #= 14.72
Ip5 = 400/30                   #= 13.33
I5 = sqrt(3)*Ip5               #= 23.09
P5 = 3*400**2/30/1e3           #= 16
```

4. P_vào ≈ {{P4:.2f}} kW.
5. Dòng dây là {{I5:.2f}} A, P = {{P5}} kW.
