---
id: KIKAI-3-2
tieu_de: Phản ứng phần ứng và đổi chiều dòng (整流)
ja: 電機子反作用と整流
sach: KIKAI_JP 127-134
can_truoc: KIKAI-3-1
goc: GOC-03
muc: B
---

## 1. Ý chính

Dòng trong phần ứng tạo ra từ trường riêng, làm méo từ trường cực chính và dời trục trung tính điện. Khi cuộn đổi chiều dòng ở chổi, điện cảm của cuộn chống lại sự đổi chiều, sinh điện áp phản kháng và gây tia lửa. 

## 2. Suy ra từ gốc

1. **Sức từ động phần ứng.** Dòng $I_a$ trong thanh dẫn tạo sức từ động, và theo [[GOC-03]] từ thông đi theo sức từ động này. Sức từ động phần ứng vuông góc với trục cực chính, gọi là từ hóa ngang (交さ起磁力), xem 図3・7 [[sach:KIKAI_JP:128]].
2. **Trục trung tính điện bị dời.** Từ thông cực chính và từ thông phần ứng cộng ở một nửa cực, trừ ở nửa kia, nên điểm có từ thông bằng 0 bị dời đi. Chổi đặt ở trục hình học sẽ ngắn mạch một cuộn vẫn còn từ thông, cuộn đó sinh sức điện động và gây tia lửa.
3. **Từ thông giảm.** Nửa cực có từ thông tăng thì lõi bão hòa, nên tổng $p\Phi$ giảm. Theo [[KIKAI-3-1]], $E = K_v\Phi N$, nên $E$ giảm theo $\Phi$.
4. **Điện áp phản kháng.** Khi chổi ngắn mạch cuộn trong thời gian đổi chiều $T$ (整流時間), dòng một cuộn đổi từ $+I_c$ sang $-I_c$ ($I_c = I_a/a$ là dòng mỗi mạch nhánh, [[KIKAI-3-1]]). Cuộn có điện cảm $L$, theo định luật tự cảm ([[GOC-04]]) nó sinh điện áp chống lại sự đổi chiều. Ước lượng trung bình là $E_r \approx L\cdot 2I_c/T$; sách không ghi công thức này. Dòng đổi chậm (不足整流) và chổi phát tia lửa, xem 図3・11 [[sach:KIKAI_JP:131]].
5. **Cách khắc phục.**
   - Cực phụ (補極) đặt trên trục hình học, nối tiếp với phần ứng. Nó tạo điện áp $e_c$ ngược $E_r$ (電圧整流), nên cải thiện đổi chiều.
   - Cuộn bù (補償巻線) đặt trong mặt cực, triệt hẳn phản ứng phần ứng dưới cực, nhưng không cải thiện đổi chiều; đắt nên chỉ dùng cho máy lớn.
   - Chổi có điện trở tiếp xúc lớn (抵抗整流) làm dòng ngắn mạch nhỏ.

## 3. Hình dung

Điện cảm của cuộn giống bánh đà, đổi chiều càng nhanh thì càng chống lại. Cực phụ là người đẩy thêm đúng lúc (図3・9 [[sach:KIKAI_JP:130]]).

Hình dưới cho thấy từ thông bị méo và trục trung tính dời.

![Phản ứng phần ứng máy một chiều: từ thông chính, sức từ động phần ứng vuông góc, phân bố B và trục trung tính bị dời](hinh/kikai32_phanung.svg)

Còn đây là cực phụ, cuộn bù và dòng cuộn khi đổi chiều với số của Ví dụ 1.

![Cực phụ, cuộn bù và dòng cuộn khi đổi chiều: lý tưởng và đổi chiều chậm](hinh/kikai32_cucphu.svg)

## 4. Ví dụ mẫu

**Ví dụ 1 (điện áp phản kháng).** Cuộn phần ứng có điện cảm $L$ = 0.1 mH, dòng mỗi cuộn $I_c$ = 40 A, thời gian đổi chiều $T$ = 2 ms. Tính điện áp phản kháng trung bình. Nếu $T$ còn 1 ms thì sao?

```calc
L = 0.1e-3
Ic = 40
T1 = 2e-3
Er1 = L*2*Ic/T1           #= 4
T2 = 1e-3
Er2 = L*2*Ic/T2           #= 8
```

- Với $T$ = 2 ms: $E_r$ = {{Er1:.1f}} V.
- Với $T$ = 1 ms: $E_r$ = {{Er2:.1f}} V. Đổi chiều càng nhanh thì điện áp cản càng lớn.

**Ví dụ 2 (từ thông giảm do phản ứng phần ứng).** Máy phát 4 cực, không có phản ứng phần ứng thì $E$ = 200 V. Khi có tải, từ thông cực giảm 4 %, tốc độ giữ nguyên. Tìm $E$ lúc có tải.

```calc
E0 = 200
dPhi = 0.04
E = E0*(1 - dPhi)         #= 192
```

- $E$ lúc có tải là {{E:.0f}} V, vì tốc độ không đổi nên $E$ tỉ lệ với $\Phi$.

Sau khi đọc sách, tự làm 例題3–6 [[sach:KIKAI_JP:127]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** chỉ nhớ "từ thông giảm". Phản ứng phần ứng còn dời trục trung tính, là nguyên nhân chính gây tia lửa.

> **Bẫy:** máy không có cực phụ thì phải dời chổi theo trục trung tính điện. Máy có cực phụ thì chổi đặt ở trục hình học.

> **Bẫy:** cuộn bù không cải thiện đổi chiều. Muốn cải thiện đổi chiều thì dùng cực phụ (例題6 (4)).

## 6. Tự kiểm

1. Vì sao dòng phần ứng làm lệch trục trung tính, dù dòng kích từ không đổi?
2. Vì sao với cùng một cuộn, đổi chiều dòng càng nhanh thì điện áp phản kháng càng lớn?
3. Vì sao cuộn bù không cải thiện được đổi chiều, dù đã triệt được phản ứng phần ứng?
4. (Tính) Cuộn phần ứng có $L$ = 0.15 mH, dòng mỗi cuộn $I_c$ = 50 A, thời gian đổi chiều $T$ = 1.5 ms. Tìm điện áp phản kháng trung bình.
5. (Tính) Máy phát 4 cực có $E$ = 230 V khi từ thông đầy đủ. Phản ứng phần ứng làm từ thông giảm 3 %, tốc độ giữ nguyên. Tìm $E$ sau khi giảm.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 電機子反作用 | でんきしはんさよう | phản ứng phần ứng |
| 整流 | せいりゅう | đổi chiều dòng trong cuộn khi qua chổi |
| 電気的中性軸 | でんきてきちゅうせいじく | trục trung tính điện |
| 補極 | ほきょく | cực phụ |
| 補償巻線 | ほしょうまきせん | cuộn bù |
| リアクタンス電圧 | リアクタンスでんあつ | điện áp phản kháng khi đổi chiều |
| 整流時間 | せいりゅうじかん | thời gian đổi chiều $T$ |
| 不足整流 | ふそくせいりゅう | đổi chiều chậm, tia lửa ở sau chổi |

## 8. Lên 2種/1種

- **2種:** chọn chổi theo điện trở tiếp xúc, và tính dòng ngắn mạch khi đổi chiều.
- **1種:** phân tích đổi chiều bằng phương trình vi phân của mạch cuộn có chổi và điện trở tiếp xúc.

## Đáp án tự kiểm

1. Từ trường phần ứng vuông góc trục cực chính, làm từ thông hai nửa cực không đối xứng, nên trục trung tính điện bị dời.
2. $E_r \approx L\cdot 2I_c/T$: $T$ càng nhỏ thì $E_r$ càng lớn.
3. Cuộn bù không tạo điện áp đối nghịch ở vùng đổi chiều; việc đó là của cực phụ (例題6 (4)).

```calc
L4 = 0.15e-3
Ic4 = 50
T4 = 1.5e-3
Er4 = L4*2*Ic4/T4         #= 10
E5 = 230
dphi5 = 0.03
E5b = E5*(1 - dphi5)      #= 223.1
```

4. Điện áp phản kháng trung bình là {{Er4:.0f}} V.
5. $E$ sau khi giảm là {{E5b:.1f}} V.
