---
id: KIKAI-4-1
tieu_de: Máy phát đồng bộ: cấu tạo và phản ứng phần ứng
ja: 同期発電機の構造と電機子反作用
sach: KIKAI_JP 162-167
can_truoc: GOC-08, KIKAI-2-1
goc: GOC-04, GOC-08
muc: A
---

## 1. Ý chính

Máy phát đồng bộ có rôto mang cuộn kích từ một chiều quay, còn stato đứng yên mang cuộn ứng ba pha (回転界磁形: phần có điện áp và dòng lớn để đứng yên cho dễ cách điện, rôto chỉ cần dòng kích từ nhỏ). Tần số tỉ lệ với tốc độ quay, nên muốn tần số cố định thì rôto phải quay đúng tốc độ đồng bộ $N_s = 120f/p$. Dòng tải trong cuộn ứng tạo từ trường riêng, làm méo, giảm hoặc tăng từ thông chính tùy hệ số công suất. Đó là phản ứng phần ứng.

## 2. Suy ra từ gốc

1. **Tốc độ đồng bộ.** Khi rôto quay $n_s$ vòng mỗi giây thì mỗi cặp cực cho một chu kỳ, nên tần số $f = pn_s/2$. Đổi sang vòng mỗi phút ($N_s = 60n_s$) ta được $N_s = 120f/p$ (4・1).
2. **Sức điện động một pha.** Một thanh dẫn cắt từ thông φ của mỗi cực khi cực đi qua. Thời gian cực đi qua là $t = \dfrac{1}{p}\cdot\dfrac{60}{N_s}$, nên trị trung bình là $E_{av} = \phi/t = p\phi N_s/60$ ([[GOC-04]]).
   - Một pha có $2w$ thanh dẫn nối tiếp ($w$ là số vòng nối tiếp của một pha), và $pN_s/60 = 2f$, nên $E_{av} = 2w\cdot 2f\phi = 4fw\phi$.
   - Sóng hình sin có trị hiệu dụng bằng 1.11 lần trị trung bình: $E = 1.11\,E_{av} = 4.44\,fw\phi$.
3. **Hệ số cuộn dây.** Cuộn thật không đặt tất cả thanh dẫn đúng một chỗ, nên sức điện động nhỏ hơn: $E = 4.44\,fw\phi\,K_dK_p$ (4・2), với $K_w = K_dK_p$ là hệ số cuộn dây.
   - **Phân bố ($K_d$):** các thanh dẫn trong một pha lệch pha nhau, nên phải cộng véctơ. Tổng nhỏ hơn cộng số học.
   - **Rút ngắn bước ($K_p$):** cuộn có bước ngắn hơn một bước cực, nên sức điện động nhỏ đi một chút.
   - Đổi lại, cả hai cách làm sóng gần hình sin hơn vì giảm mạnh sóng hài bậc 5 và 7. Sách nêu thêm: tạo dáng mặt cực, dùng nêm từ ở miệng rãnh ([[sach:KIKAI_JP:166]]).
4. **Phản ứng phần ứng** (図4・6). Dòng ba pha cân bằng sinh từ trường quay đúng tốc độ đồng bộ ([[KIKAI-2-1]]), nên nó đứng yên so với cực từ của rôto và tác động thẳng lên từ thông chính. Tác động thế nào tùy pha của dòng $I$ so với $E$:
   - **Cùng pha** (hệ số công suất 1): dòng lớn nhất đúng lúc $E$ lớn nhất, tức lúc thanh dẫn nằm dưới tâm cực, nên từ thông phản ứng vuông góc với trục cực (横軸反作用). Phía trước cực yếu đi, phía sau mạnh lên, phân bố từ thông bị méo: **từ hóa ngang** (交さ磁化作用).
   - **Trễ 90°:** từ thông phản ứng nằm trên trục cực, ngược chiều từ thông chính: **khử từ** (減磁作用), điện áp giảm.
   - **Sớm 90°:** nằm trên trục cực, cùng chiều: **tăng từ** (増磁作用), điện áp tăng. Hai trường hợp này là 直軸反作用.
   - Dễ nhớ: tải điện cảm (dòng trễ) kéo điện áp máy phát xuống; tải điện dung (dòng sớm) đẩy điện áp lên.
5. **Hai kiểu máy phát, suy ra từ tốc độ** ($p = 120f/N_s$, 図4・1, 図4・2):

| | Thủy điện (水車発電機) | Tua-bin (タービン発電機) |
|---|---|---|
| Tốc độ, số cực | thấp (200–900 min⁻¹), nhiều cực | cao (1500–3600 min⁻¹), 2–4 cực |
| Rôto | cực lồi (突極形) | cực ẩn (円筒形), giảm tổn hao gió |
| Hình dáng | đường kính lớn, ngắn: đủ chỗ cho nhiều cực | đường kính nhỏ, dài: giảm lực ly tâm |
| Trục, làm mát | thường trục đứng (立軸形), làm mát bằng không khí | trục ngang (横軸形), làm mát bằng khí hydro: giảm tổn hao gió, làm mát tốt hơn |

![Rôto cực lồi (thủy điện) và rôto cực ẩn (tua-bin) trong stato ba pha, kích từ qua vành trượt](hinh/cau_tao_db.svg)

## 3. Hình dung

Coi dòng tải như một nam châm thứ hai quay cùng rôto. Đặt ngược chiều nam châm chính thì chính yếu đi, cùng chiều thì mạnh lên, vuông góc thì chỉ làm đường sức bị lệch (図4・6, [[sach:KIKAI_JP:167]]).

![Phản ứng phần ứng máy phát đồng bộ với tải R, L, C: từ hóa ngang, khử từ, tăng từ](hinh/kikai41_phanung.svg)

## 4. Ví dụ mẫu

**Ví dụ 1 (tốc độ đồng bộ).** Máy thủy điện 16 cực, 50 Hz. Tua-bin 2 cực, 60 Hz.

```calc
f1 = 50
p1 = 16
Ns1 = 120*f1/p1               #= 375
f2 = 60
p2 = 2
Ns2 = 120*f2/p2               #= 3600
```

- Máy thủy điện: $N_s$ = {{Ns1:.0f}} min⁻¹. Tua-bin 2 cực: $N_s$ = {{Ns2:.0f}} min⁻¹. Nhiều cực thì tốc độ thấp, nên thủy điện có nhiều cực.

**Ví dụ 2 (sức điện động).** Máy phát 3 pha đấu Y, 16 cực, 50 Hz, quay 375 min⁻¹. Một pha có $w$ = 200 vòng nối tiếp, Φ = 0.15 Wb, hệ số cuộn dây $K_w$ = 0.92.

```calc
w2 = 200
Phi2 = 0.15
Kw2 = 0.92
Eph2 = 4.44*f1*w2*Phi2*Kw2    #= 6127
El2 = sqrt(3)*Eph2            #= 10613
```

- Sức điện động một pha $E$ = {{Eph2:.0f}} V. Điện áp dây $E_l = \sqrt3\,E$ = {{El2:.0f}} V ([[GOC-08]]).

Sau khi đọc sách, tự làm 例題1 [[sach:KIKAI_JP:167]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** lấy $N_s = 60f/p$. Đúng là $N_s = 120f/p$ với $p$ là số cực. Với 2 cực, 60 Hz thì $N_s$ = 3600 min⁻¹.

> **Bẫy:** với **động cơ** đồng bộ thì đảo lại: dòng sớm 90° khử từ, dòng trễ 90° tăng từ (図4・6). Đề hay trộn máy phát với động cơ.

> **Bẫy:** lấy điện áp pha làm điện áp dây. Khi đấu Y, điện áp dây bằng $\sqrt3$ lần điện áp pha ([[GOC-08]]).

## 6. Tự kiểm

1. Vì sao máy phát đồng bộ phải quay đúng $N_s$ thì tần số mới cố định?
2. Vì sao dòng cùng pha với $E$ chủ yếu làm méo từ trường, chứ không làm tăng hay giảm từ thông chính?
3. Vì sao cuộn ứng phải phân bố và rút ngắn bước?
4. (Tính) Máy phát 4 cực, 60 Hz. Tìm tốc độ đồng bộ.
5. (Tính) Máy phát 3 pha đấu Y, 8 cực, 50 Hz, một pha có 160 vòng, Φ = 0.2 Wb, $K_w$ = 0.9. Tìm tốc độ đồng bộ, sức điện động một pha và điện áp dây.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 回転界磁形 | かいてんかいじがた | kiểu cực từ quay, cuộn ứng đứng yên |
| 同期速度 | どうきそくど | tốc độ đồng bộ $N_s$ |
| 突極形 | とっきょくがた | rôto cực lồi |
| 円筒形 | えんとうがた | rôto cực ẩn |
| 電機子反作用 | でんきしはんさよう | phản ứng phần ứng |
| 減磁作用 | げんじさよう | khử từ |
| 増磁作用 | ぞうじさよう | tăng từ |
| 交さ磁化作用 | こうさじかさよう | từ hóa ngang |
| 分布巻係数 | ぶんぷまきけいすう | hệ số cuộn phân bố $K_d$ |
| 短節巻係数 | たんせつまきけいすう | hệ số cuộn rút ngắn bước $K_p$ |

## 8. Lên 2種/1種

- **2種:** mô hình hai trục d và q cho rôto cực lồi, với điện kháng đồng bộ dọc trục $X_d$ và ngang trục $X_q$.
- **1種:** phân tích máy phát khi tải không cân bằng, bằng thành phần thứ tự nghịch.

## Đáp án tự kiểm

1. Tần số $f = pN/120$ tỉ lệ với tốc độ (đảo của (4・1)). Lưới cần tần số cố định 50 hay 60 Hz, nên rôto phải giữ đúng $N = N_s$.
2. Dòng cùng pha với $E$ vuông góc với trục cực, nên từ thông phản ứng nằm ngang. Nó không cộng hay trừ trực tiếp vào từ thông dọc trục, mà chủ yếu làm méo phân bố.
3. Phân bố và rút ngắn bước làm sóng sức điện động gần hình sin hơn và triệt sóng hài bậc 5, 7 ([[sach:KIKAI_JP:166]]). Đổi lại, $K_dK_p$ nhỏ hơn 1 một chút.

```calc
p4 = 4
f4 = 60
Ns4 = 120*f4/p4               #= 1800
p5 = 8
f5 = 50
Ns5 = 120*f5/p5               #= 750
Eph5 = 4.44*f5*160*0.2*0.9    #= 6394
El5 = sqrt(3)*Eph5            #= 11073
```

4. Tốc độ đồng bộ = {{Ns4:.0f}} min⁻¹.
5. Tốc độ đồng bộ {{Ns5:.0f}} min⁻¹, sức điện động một pha {{Eph5:.0f}} V, điện áp dây {{El5:.0f}} V.
