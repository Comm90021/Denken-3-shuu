---
id: KIKAI-2-1
tieu_de: Động cơ cảm ứng: cấu tạo, tốc độ đồng bộ, độ trượt
ja: 誘導電動機の構造と同期速度,すべり
sach: KIKAI_JP 71-77
can_truoc: GOC-08, GOC-09, KIKAI-1-1
goc: GOC-08, GOC-09
muc: A
---

## 1. Ý chính

Động cơ cảm ứng là **máy biến áp có thứ cấp quay**. Stato nối với lưới và tạo ra **từ trường quay**. Rôto không nối điện với nguồn, dòng trong rôto sinh ra do cảm ứng, và ở chế độ động cơ rôto luôn phải **quay chậm hơn từ trường**. Nếu rôto đuổi kịp từ trường thì không còn cảm ứng, không còn dòng, và không còn mômen.

Cần nắm hai đại lượng: tốc độ của từ trường quay (tốc độ đồng bộ) và độ trượt (すべり) giữa rôto với từ trường đó.

## 2. Suy ra từ gốc

1. **Tốc độ từ trường quay.** Ba cuộn stato đặt lệch nhau 120° điện trong không gian (với $p$ cực, góc điện bằng $p/2$ lần góc cơ) và được nuôi bằng ba dòng lệch nhau 120° theo thời gian ([[GOC-08]]). Từ trường tổng hợp có độ lớn không đổi và quay đều. Mỗi chu kỳ dòng điện, từ trường quay đi đúng **một cặp cực** (N rồi S). Máy $p$ cực có $p/2$ cặp cực, nên mỗi chu kỳ từ trường quay được $2/p$ vòng. Có $f$ chu kỳ mỗi giây, vậy tốc độ là $2f/p$ vòng/giây, tức là, theo vòng/phút:
$$N_s = \frac{120f}{p}\qquad(2\text{・}1)$$
2. **Từ trường quét qua rôto sinh ra điện áp.** Thanh dẫn rôto nằm trong từ trường quay. Khi thanh chuyển động tương đối với từ trường, nó có sức điện động $e = Blv$, với $v$ là tốc độ tương đối ([[GOC-04]]). Sức điện động này đẩy dòng trong thanh, và dòng đó nằm trong từ trường nên chịu lực $F = BIl$ ([[GOC-05]]). Lực đẩy rôto theo chiều từ trường quay (図2・5, [[sach:KIKAI_JP:75]]).
3. **Vì sao rôto không đạt $N_s$.** Nếu rôto quay đúng bằng $N_s$ thì thanh đứng yên so với từ trường, $v = 0$, sức điện động bằng 0, dòng bằng 0, lực bằng 0. Vì vậy phải có chênh lệch tốc độ thì mới có mômen. Khi có tải, động cơ luôn chạy chậm hơn $N_s$.
4. **Định nghĩa độ trượt.** Gọi $N$ là tốc độ rôto. Độ trượt là phần chênh lệch so với tốc độ đồng bộ:
$$s = \frac{N_s - N}{N_s}\qquad(2\text{・}2),\qquad N = N_s(1-s)\qquad(2\text{・}3)$$
   Ở chế độ động cơ quay thuận, $0 < s < 1$ và $N < N_s$. Với $s < 0$, rôto bị kéo vượt $N_s$ (máy phát). Dấu của $s$ cho biết chiều chuyển động tương đối so với từ trường.
5. **Tần số và sức điện động trong rôto.** Từ trường quét qua rôto với tốc độ tương đối $|s|N_s$, nên tần số vật lý của dòng rôto là $f_2 = |s|f_1$. Sức điện động tỉ lệ với tần số (như ở [[GOC-04]]), nên khi đứng yên ($s = 1$) là $E_2$. Khi từ thông giữ nguyên, độ lớn sức điện động khi quay là
$$|E_{2s}| = |s|E_2,\qquad f_2 = |s|f_1\qquad(2\text{・}5)$$
6. **Liên hệ với máy biến áp.** Khi rôto đứng yên, stato là sơ cấp và rôto là thứ cấp, với tỉ số vòng như [[KIKAI-1-1]]. Khi quay, rôto vẫn là thứ cấp, chỉ khác là tần số trong rôto là $sf_1$.
7. **Hai loại rôto** (表2・1, 図2・3):
   - **Rôto lồng sóc:** các thanh dẫn hai đầu nối tắt bằng vòng ngắn mạch (端絡環). Cấu tạo đơn giản, rẻ, bền, là loại thông dụng nhất. Số cực rôto tự thích ứng với stato. Không nối thêm điện trở vào rôto được, nên muốn giảm dòng khởi động phải giảm điện áp (Y-Δ, biến áp tự ngẫu: [[KIKAI-2-5]]) hoặc dùng biến tần.
   - **Rôto dây quấn:** ba pha đưa ra ngoài qua vành trượt (スリップリング) và chổi than, nối với điện trở bên ngoài. Khởi động và điều tốc dễ, dùng cho máy lớn như tời, cần cẩu, máy cán. Cấu tạo phức tạp và đắt hơn. Số cực phải bằng số cực của stato.

Mặt cắt động cơ cảm ứng rôto lồng sóc, với từ trường quay ở stato kéo rôto theo.

![Mặt cắt động cơ cảm ứng lồng sóc: stato, cuộn ba pha, khe hở, rôto và lồng sóc](hinh/cau_tao_kdb.svg)

## 3. Hình dung

Hình dung một người đứng trên băng chuyền. Băng chuyền là từ trường quay, người là rôto. Nếu người đi đúng tốc độ băng thì đứng yên so với băng, không bị kéo. Muốn băng kéo được, người phải chậm hơn băng. Phần chậm hơn đó chính là độ trượt. Tải càng nặng thì người càng phải chậm hơn để băng còn đủ lực kéo.

Nên xem 図2・4 (từ trường quay, [[sach:KIKAI_JP:74]]) và 図2・5 (mômen, [[sach:KIKAI_JP:75]]).

## 4. Ví dụ mẫu

**Ví dụ 1.** Động cơ cảm ứng 4 cực, 50 Hz, đầy tải quay 1440 min⁻¹. Tính tốc độ đồng bộ, độ trượt và tần số rôto.

```calc
f1 = 50
p = 4
Ns = 120*f1/p         #= 1500
N = 1440
s1 = (Ns - N)/Ns      #= 0.04
f2 = s1*f1            #= 2
```

- Tốc độ đồng bộ $N_s$ = {{Ns:.0f}} min⁻¹, độ trượt s = {{s1:.2f}}.
- Tần số thực sự của dòng trong rôto khi chạy là {{f2:.0f}} Hz, không phải 50 Hz.

**Ví dụ 2.** Rôto dây quấn khi đứng yên có sức điện động 180 V. Khi chạy ở lưới 60 Hz với $s$ = 0.025, sức điện động và tần số rôto là bao nhiêu?

```calc
E2 = 180
s2 = 0.025
E2s = s2*E2           #= 4.5
fb = 60
f2b = s2*fb           #= 1.5
```

- Sức điện động rôto khi quay: $E_{2s} = sE_2$ = {{E2s:.1f}} V.
- Tần số rôto: {{f2b:.1f}} Hz. Cả hai giảm theo cùng hệ số $s$, vì cả hai đều tỉ lệ với tốc độ tương đối.

Sau khi đọc sách, tự làm 例題1–3 [[sach:KIKAI_JP:76]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** nhầm $N_s$ (tốc độ từ trường quay) với $N$ (tốc độ rôto). Độ trượt là $(N_s - N)/N_s$, không phải $N/N_s$.

> **Bẫy:** lấy $p$ là số cặp cực. Trong $N_s = 120f/p$, $p$ là **số cực**; số cặp cực là $p/2$.

> **Nhớ:** tần số rôto là $|s|f_1$ (chế độ động cơ: $sf_1$), không phải $f_1$. Chỉ khi đứng yên ($s = 1$) mới bằng tần số lưới.

> **Nhớ:** $0 < s < 1$ là động cơ; $s < 0$ là máy phát.

## 6. Tự kiểm

1. Vì sao rôto không bao giờ đạt đúng tốc độ từ trường quay khi còn tải?
2. Vì sao khi đứng yên, tần số trong rôto bằng tần số lưới, còn khi đầy tải thì nhỏ hơn nhiều?
3. Vì sao rôto lồng sóc không cần vành trượt mà vẫn tạo được mômen?
4. (Tính) Động cơ cảm ứng 6 cực, 50 Hz, đầy tải quay 960 min⁻¹. Tìm tốc độ đồng bộ, độ trượt và tần số rôto.
5. (Tính) Động cơ cảm ứng 2 cực, 60 Hz, độ trượt 0.04. Tìm tốc độ rôto và tần số rôto.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 誘導電動機 | ゆうどうでんどうき | động cơ cảm ứng |
| 固定子 / 回転子 | こていし / かいてんし | stato / rôto |
| 回転磁界 | かいてんじかい | từ trường quay |
| 同期速度 | どうきそくど | tốc độ đồng bộ $N_s$ |
| すべり | すべり | độ trượt $s$ |
| すべり周波数 | すべりしゅうはすう | tần số trượt (tần số rôto) $f_2$ |
| かご形 / 巻線形 | かごがた / まきせんがた | rôto lồng sóc / rôto dây quấn |
| 端絡環 | たんらくかん | vòng ngắn mạch hai đầu thanh dẫn |
| スリップリング | すりっぷりんぐ | vành trượt |
| 誘導起電力 | ゆうどうきでんりょく | sức điện động cảm ứng |
| 極数 | きょくすう | số cực $p$ |
| 成層 | せいそう | ghép lá thép (lõi chồng lá) |

## 8. Lên 2種/1種

- **2種:** chứng minh từ trường quay bằng toán. Cộng ba sóng sức từ động lệch nhau 120° điện được một sóng quay, biên độ bằng 3/2 biên độ một pha.
- **2種:** động cơ cảm ứng một pha. Với một dây quấn chính, từ trường đập mạch tách thành hai từ trường quay ngược chiều, mô-men tổng bằng 0 khi đứng yên. Có thể tạo mô-men khởi động bằng cuộn phụ lệch pha, tụ cùng cuộn phụ, hoặc vòng chập.
- **2種/1種:** vùng $s < 0$ (máy phát cảm ứng) và $s > 1$ (hãm).

## Đáp án tự kiểm

1. Nếu rôto đạt đúng $N_s$ thì nó đứng yên so với từ trường, sức điện động và dòng đều bằng 0, mômen cũng bằng 0 (xem bước 3). Vì vậy rôto luôn chậm hơn một chút khi còn tải.
2. Tần số rôto là $sf_1$. Khi đứng yên $s = 1$ nên bằng $f_1$. Khi đầy tải, $s$ chỉ vài phần trăm nên tần số rôto còn rất thấp.
3. Dòng trong thanh rôto lồng sóc được cảm ứng trực tiếp, và hai đầu thanh đã nối tắt bằng vòng ngắn mạch nên không cần đưa dòng ra ngoài. Vành trượt chỉ cần khi phải nối điện trở bên ngoài vào rôto dây quấn.

```calc
f6 = 50
p6 = 6
Ns6 = 120*f6/p6       #= 1000
N6 = 960
s6 = (Ns6 - N6)/Ns6   #= 0.04
f26 = s6*f6           #= 2
f7 = 60
p7 = 2
Ns7 = 120*f7/p7       #= 3600
s7 = 0.04
N7 = Ns7*(1 - s7)     #= 3456
f27 = s7*f7           #= 2.4
```

4. Tốc độ đồng bộ {{Ns6:.0f}} min⁻¹, độ trượt {{s6:.2f}}, tần số rôto {{f26:.0f}} Hz.
5. Tốc độ rôto {{N7:.0f}} min⁻¹, tần số rôto {{f27:.1f}} Hz.
