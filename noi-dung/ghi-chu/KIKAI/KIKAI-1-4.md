---
id: KIKAI-1-4
tieu_de: Đấu dây máy biến áp: 3 pha, V-V, tự ngẫu, chạy song song
ja: 変圧器の結線
sach: KIKAI_JP 54-65
can_truoc: KIKAI-1-1, GOC-08
goc: GOC-08
muc: A
---

## 1. Ý chính

Ba pha có thể là ba máy một pha ghép lại, hoặc một máy ba pha chung lõi. Cách ghép Y hoặc Δ quyết định góc lệch pha, đường đi của sóng hài bậc 3 và khả năng chạy khi hỏng một máy. Ghép song song thì phải cùng cực tính, tỉ số và góc lệch pha. Muốn chia tải đúng định mức thì %Z phải bằng nhau.

## 2. Suy ra từ gốc

1. **Điện áp pha và dây.** Với Y, điện áp pha bằng điện áp dây chia $\sqrt3$. Với Δ, điện áp pha bằng điện áp dây ([[GOC-08]]). Vì cuộn một pha có tỉ số vòng $a$, mọi bảng đấu dây đều là hệ quả của hai quy tắc này (表1・3).
2. **Góc lệch pha.** Với thứ tự pha và cách nối đầu dây của 図1・19(a), phía Δ trễ $30°$ so với phía Y ([[GOC-08]]). Y-Y và Δ-Δ không lệch. Đó là lý do không ghép song song Y-Δ với Δ-Δ.

![Đấu Y-Δ: điện áp dây phía Δ trễ 30° so với phía Y](hinh/kikai14_yd.svg)

3. **Sóng hài bậc 3.** Dòng từ hóa có sóng hài bậc 3 cùng pha ở cả ba máy. Ba dòng cùng pha phải có đường về. Trong Δ, dòng này quay vòng bên trong, không ra ngoài. Trong Y-Y có trung tính cô lập và không có cuộn Δ, dòng này không có đường về, nên điện áp pha bị méo ([[sach:KIKAI_JP:57]]). Y-Y có trung tính nối về nguồn thì có đường cho dòng thứ tự không.
4. **Đấu V-V.** Gọi $S_1 = VI$ là dung lượng định mức mỗi máy một pha. Tổ Δ-Δ ba máy có dung lượng $3S_1$. Khi bỏ một máy, tổ V-V còn $\sqrt3 S_1$. Vậy:
$$\frac{\text{V-V}}{\text{Δ}} = \frac{\sqrt3}{3} = 0.577,\qquad \text{hệ số sử dụng} = \frac{\sqrt3S_1}{2S_1} = \frac{\sqrt3}{2} = 0.866\qquad(1\cdot22,\ 1\cdot23)$$

![Δ-Δ bỏ một máy thành V-V: công suất còn √3·S₁ (ví dụ 50 kV·A)](hinh/kikai14_vv.svg)

   **Đấu Scott (スコット結線):** đổi ba pha thành hai pha để cấp cho tải một pha lớn như lò điện hay đường sắt. Nếu hai phía hai pha có tải cân bằng thì phía ba pha cũng gần cân bằng.
5. **Tự ngẫu (単巻).** Cuộn chung chỉ mang hiệu hai dòng: $N_{bc}(I_l - I_h) = N_{ab}I_h$ (図1・22). Vì vậy công suất riêng (自己容量) là $(V_h - V_l)I_h$, còn công suất tải (線路容量) là $V_hI_h$ (1・24, 1・25). Tỉ lệ giữa hai số này là $(V_h-V_l)/V_h$.
6. **Chạy song song.** Giả sử hai sức điện động thứ cấp không tải cùng độ lớn và cùng pha. Nếu hai tổng trở ngắn mạch có cùng góc (cùng tỉ số X/R), dòng hai máy cùng pha. Khi đó tổng kVA chia theo nghịch đảo độ lớn Z quy về cùng phía:
$$P_A = \frac{Z_B}{Z_A+Z_B}P,\qquad P_B = \frac{Z_A}{Z_A+Z_B}P\qquad(1\cdot26)$$
   Khi quy về cùng điện áp, $Z \propto \%Z/S_n$. Hệ quả: máy có %Z nhỏ hơn bị chất tải nặng hơn **so với định mức của nó**, nên quá tải trước. Hai %Z bằng nhau trên cơ sở định mức riêng thì cho cùng mức tải tương đối. Nếu góc tổng trở khác nhau, phải chia dòng theo phasor.

## 3. Hình dung

Tự ngẫu giống hai mạch dùng chung một đoạn dây: đoạn chung chỉ chịu phần chênh lệch hai dòng, nhưng hai phía không cách ly.

## 4. Ví dụ mẫu

**Ví dụ 1 (V-V).** Ba máy một pha 50 kV·A đấu Δ-Δ, một máy hỏng nên chuyển thành V-V.

```calc
Pdelta = 3*50             #= 150
Pv = sqrt(3)*50           #= 86.60
ratio = Pv/Pdelta         #= 0.5774
util = Pv/(2*50)          #= 0.866
```

- Công suất V-V là {{Pv:.1f}} kV·A, bằng {{ratio:.3f}} công suất Δ-Δ ({{Pdelta:.0f}} kV·A). Hệ số sử dụng là {{util:.3f}}.

**Ví dụ 2 (song song).** Máy A 20 kV·A, %Z = 4; máy B 30 kV·A, %Z = 5. Tải 40 kV·A. Giả thiết: hai sức điện động thứ cấp không tải cùng độ lớn và cùng pha, hai tổng trở cùng góc.

```calc
zA = 4/20                 #= 0.2
zB = 5/30                 #= 0.16667
PA = zB/(zA+zB)*40        #= 18.18
PB = zA/(zA+zB)*40        #= 21.82
Pmax = 20*(zA+zB)/zB      #= 44
```

- Máy A gánh {{PA:.2f}} kV·A, máy B gánh {{PB:.2f}} kV·A. Tải tối đa trước khi A quá tải là {{Pmax:.0f}} kV·A.

Sau khi đọc sách, tự làm 例題14–21 [[sach:KIKAI_JP:59]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** V-V của hai máy $S$ cho $\sqrt3 S$, không phải $2S$.

> **Bẫy:** ghép song song Y-Δ với Δ-Δ hoặc Y-Y. Trước khi ghép, đối chiếu thứ tự pha, cực tính, tỉ số điện áp và góc lệch của các điện áp dây tương ứng.

> **Bẫy:** biến dòng (CT) để hở mạch thứ cấp khi đang có dòng sơ cấp. Toàn bộ dòng sơ cấp thành dòng từ hóa, làm cuộn quá áp và cháy ([[sach:KIKAI_JP:58]]).

## 6. Tự kiểm

1. Vì sao Y-Δ lệch 30° còn Δ-Δ thì không?
2. Vì sao Y-Y làm méo điện áp pha bằng sóng hài bậc 3?
3. Vì sao công suất riêng của máy tự ngẫu nhỏ hơn công suất tải?
4. (Tính) Hai máy 25 kV·A (%Z = 4) và 40 kV·A (%Z = 5) chạy song song, tải 50 kV·A, giả thiết như ví dụ 2. Tìm phân chia tải và tải tối đa.
5. (Tính) Máy tự ngẫu 6600/5500 V, tải 80 kV·A. Tìm công suất riêng (自己容量).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 極性 | きょくせい | cực tính |
| 角変位 | かくへんい | góc lệch pha giữa sơ cấp và thứ cấp |
| V結線 | ブイけっせん | đấu V-V |
| 単巻変圧器 | たんまきへんあつき | máy biến áp tự ngẫu |
| 自己容量 / 線路容量 | じこようりょう / せんろようりょう | công suất riêng / công suất tải |
| 並行運転 | へいこううんてん | chạy song song |
| 循環電流 | じゅんかんでんりゅう | dòng vòng (dòng tuần hoàn) |
| 第3調波 | だいさんちょうは | sóng hài bậc 3 |

## 8. Lên 2種/1種

- **2種:** chứng minh vì sao đấu Scott cho hai pha vuông góc (tỉ số vòng $\sqrt3/2$ ở máy T).
- **2種:** tính dòng vòng khi hai máy song song có tỉ số vòng khác nhau.
- **2種:** cuộn thứ ba nối Δ (三次巻線) trong máy Y-Y để dòng bậc 3 tuần hoàn bên trong và giảm méo điện áp pha.

## Đáp án tự kiểm

1. Vì Y-Δ đổi cách nối giữa hai phía, phía Δ trễ 30° so với phía Y ([[GOC-08]]), với thứ tự pha của 図1・19(a). Δ-Δ không đổi cách nối nên không lệch.
2. Dòng từ hóa bậc 3 của ba pha cùng pha, nên phải có đường về. Y-Y có trung tính cô lập và không có Δ thì không có đường nên điện áp pha bị méo bậc 3 (mục 2 bước 3).
3. Cuộn chung chỉ mang hiệu hai dòng $I_l - I_h$, nên công suất riêng là phần chênh lệch $(V_h - V_l)I_h$.

```calc
PA4 = 0.125/(0.16+0.125)*50   #= 21.93
PB4 = 0.16/(0.16+0.125)*50    #= 28.07
Pmax4 = 25*(0.16+0.125)/0.125 #= 57
Ss = (6600-5500)/6600*80      #= 13.33
```

4. Máy 25 kV·A gánh {{PA4:.2f}} kV·A, máy 40 kV·A gánh {{PB4:.2f}} kV·A. Tải tối đa là {{Pmax4:.0f}} kV·A.
5. Công suất riêng là {{Ss:.2f}} kV·A.
