---
id: KIKAI-6-4
tieu_de: Tính chiếu sáng: độ rọi trực tiếp từ nguồn điểm
ja: 照明計算の基礎事項と点光源による直接照度の計算
sach: KIKAI_JP 255-264
can_truoc: KIKAI-6-1
goc: GOC-01
muc: C
---

## 1. Ý chính

Độ rọi do một nguồn điểm giảm theo bình phương khoảng cách và phụ thuộc góc tới. Mọi bài tính trong mục này đi theo một chuỗi: góc khối, rồi cường độ sáng, rồi độ rọi. Nếu nguồn có nhiều đèn thì cộng độ rọi của từng đèn.

## Tóm tắt để thi

- **Góc khối:** $\omega = S/r^2$ (6・3). Cả mặt cầu là $4\pi$ sr. Với góc phẳng θ (góc nửa): $\omega = 2\pi(1-\cos\theta)$ (6・4).
- **Cường độ sáng:** $I = F/\omega$ (6・5), tức $F = \omega I$ (6・6). Đèn đều phát sáng ra mọi hướng thì $F = 4\pi I$ (例題12).
- **Độ rọi:** $E = F/S$ (6・7), tức $F = ES$ (6・8).
- **Độ chói:** $L = I/S'$ (6・9), với $S'$ là diện tích nhìn thấy. Với mặt khuếch tán hoàn toàn, $M = \pi L$ (6・11).
- **Phản xạ và truyền qua (例題13):** mặt phản xạ $M_\rho = \rho E$ (6・12). Mặt truyền qua $M_\tau = \tau E$ (6・13).
- **Định luật bình phương nghịch đảo:** $E_n = I/l^2$ (6・14).
- **Định luật cosin:** $E_h = E_n\cos\theta = \dfrac{I\cos\theta}{l^2}$ (6・15). Độ rọi thẳng đứng $E_v = \dfrac{I\sin\theta}{l^2}$ (6・16).
- **Nhiều nguồn điểm:** cộng độ rọi của từng nguồn (逐点法, 6・17–6・19) (例題18, 19).
- **Đèn đều phát sáng:** quang thông lọt vào mặt tỉ lệ với góc khối, $F_{vào} = F\,\omega/4\pi$ (例題16).

Ví dụ: đèn đều phát sáng $F = 2400$ lm treo ở độ cao $h = 3$ m. Độ rọi ngay dưới đèn và tại điểm cách 4 m theo phương ngang được tính như sau.

```calc
F5 = 2400           # lm, quang thông đều
h5 = 3.0            # m, độ cao treo
x5 = 4.0            # m, khoảng cách ngang
I5 = F5/(4*pi)      #= 190.99
E0 = I5/h5**2       #= 21.22
l5 = sqrt(h5**2 + x5**2)   #= 5
c5 = h5/l5          #= 0.6
E4 = I5*c5/l5**2    #= 4.584
```

Ngay dưới đèn độ rọi là {{E0:.2f}} lx. Tại điểm cách 4 m theo phương ngang, độ rọi là {{E4:.2f}} lx.

Hình dưới vẽ hình học của ví dụ và độ rọi theo khoảng cách ngang.
![Độ rọi pháp tuyến và độ rọi nằm ngang của nguồn điểm](hinh/kikai64_doroi.svg)

Các ý còn lại theo 例題11–20:
- **Natri cao áp (例題11):** đáp án là (5), vì khởi động cần vài phút, không phải vài chục giây. Các ý khác đúng: tuổi thọ dài, 100–150 lm/W, loại thường hoàn màu kém nhưng vẫn phân biệt được màu, công suất đổi mạnh theo điện áp nguồn.
- **Đèn ống thẳng khuếch tán (例題14):** diện tích nhìn thấy là $S' = d\cdot l$ (đường kính nhân chiều dài). Độ chói $L = I/S'$.
- **Đĩa tròn khuếch tán (例題20):** chỉ phát một mặt, $I_\theta = I_0\cos\theta$. Độ rọi ngang tại B là $E_h = I_0\cos^2\theta/l^2$. Độ chói là $I_\theta$ chia cho $\pi r^2\cos\theta$, nên $\cos\theta$ triệt tiêu, còn $L = I_0/(\pi r^2)$ (đáp án (2) của 例題20).
- **Đèn đều phát sáng trên bàn tròn (例題16):** quang thông lọt vào mặt tỉ lệ với góc khối, rồi chia cho diện tích mặt để có độ rọi trung bình.
- **Tìm cường độ từ độ rọi (例題17):** đảo công thức $E_v = I\sin\theta/l^2$ để tìm $I = E_v l^2/\sin\theta$.

Sau khi đọc sách, tự làm 例題11–20 [[sach:KIKAI_JP:255]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** 例題15: góc mở 30° là góc phẳng toàn bộ. Trong $\omega = 2\pi(1-\cos\theta)$ phải dùng $\theta = 15^\circ$.

> **Bẫy:** 例題14: để tính độ chói, mẫu số là diện tích nhìn thấy $d\cdot l$, không phải diện tích bề mặt.

> **Bẫy:** 例題18: bốn đèn phải cộng từng đèn một. Khoảng cách ngang từ góc tới tâm là $\sqrt{3^2+4^2} = 5$ m.

> **Bẫy:** 例題19 (a): $I_A(\theta) = 1000\cos\theta$ đã có một thừa số cos. Khi tính độ rọi cần thêm một thừa số cos nữa của hình học. Kết quả là $1000\cos^2\theta/l^2$.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 立体角 | りったいかく | góc khối |
| 光度 | こうど | cường độ sáng |
| 照度 | しょうど | độ rọi |
| 法線照度 | ほうせんしょうど | độ rọi theo pháp tuyến |
| 水平面照度 | すいへいめんしょうど | độ rọi mặt phẳng ngang |
| 鉛直面照度 | えんちょくめんしょうど | độ rọi mặt thẳng đứng |
| 見かけの面積 | みかけのめんせき | diện tích nhìn thấy |
| 逐点法 | ちくてんほう | phương pháp cộng từng điểm |
| 透過率 | とうかりつ | hệ số truyền qua |
| 反射率 | はんしゃりつ | hệ số phản xạ |
