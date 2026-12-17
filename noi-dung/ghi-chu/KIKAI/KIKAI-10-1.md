---
id: KIKAI-10-1
tieu_de: Cơ bản điện hóa và tính điện phân (định luật điện phân Faraday)
ja: 電気化学の基礎事項と電気分解の計算
sach: KIKAI_JP 375-380
can_truoc: GOC-01
goc: GOC-01
muc: C
---

## 1. Ý chính

Điện phân dùng điện năng để gây phản ứng ở điện cực. Lượng chất thu được tỉ lệ với điện lượng (định luật Faraday).

## Tóm tắt để thi

- **Chất điện ly** (電解質) tan trong nước và phân ly thành ion; **chất không điện ly** (非電解質) là đường, cồn, urê, benzen, thủy ngân; một số polyme cũng là chất điện ly (例題1). Dung dịch dẫn điện bằng ion: ion dương về cực âm (カソード), ion âm về cực dương (アノード). Độ dẫn tăng theo nồng độ và nhiệt độ; dòng và áp vẫn theo định luật Ohm (例題1).
- **pH** = $-\log_{10}[\mathrm{H^+}]$. Nước trung tính pH = 7; pH nhỏ hơn 7 là axit. Đo bằng máy đo pH (例題2).
- **Điện phân** (電気分解): cực âm nhận electron (khử), cực dương nhả electron (oxy hóa); chì clorua nóng chảy: chì ở cực âm, clo ở cực dương (như khi sạc ắc quy). **Dãy ion hóa** (イオン化傾向) cho biết kim loại nào nhả electron trước.
![Bình điện phân CuSO4: ion, anốt, catốt, chiều dòng điện và electron](hinh/kikai101_dienphan.svg)

- **Định luật Faraday** (式10・1): khối lượng kết tủa $w = \dfrac{1}{F}\cdot\dfrac{m}{n}\cdot It\cdot\eta$ [g], với $F = 96\,500$ C/mol (= 26.8 A·h/mol), $I$ [A], $t$ [s], $m$ nguyên tử lượng, $n$ hóa trị, $\eta$ hiệu suất dòng. $m/n$ là đương lượng hóa học: 96 500 C kết tủa đúng một đương lượng gam (例題3–6). 1 A·h = 3600 C (例題3).
- **Hiệu suất** $\eta$ = thực tế / lý thuyết, vì có dòng rò và phản ứng phụ (例題4). Ví dụ: Cu²⁺, 4 A, 2 giờ, $\eta$ = 0.9 cho {{w:.2f}} g Cu.

```calc
M = 63.5          # g/mol, nguyên tử lượng Cu
n = 2             # hóa trị của Cu
I1 = 4            # A, dòng điện
t1 = 2*3600       # s, 2 giờ
eta = 0.9         # hiệu suất dòng
w = (M/n)*I1*t1*eta/96500     #= 8.53
```

Sau khi đọc sách, tự làm 例題1–6 [[sach:KIKAI_JP:379]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** đổi giờ ra giây trước khi dùng F; C chia 3600 thành A·h (例題3, 例題4).

> **Bẫy:** O₂ trong $\mathrm{4OH^- \rightarrow O_2 + 2H_2O + 4e^-}$ có hóa trị 2, không phải 4 (例題5).

> **Bẫy:** so điện lượng giữa các chất phải dùng đương lượng gam $m/n$, không dùng nguyên tử lượng (例題6).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 電解質 | でんかいしつ | chất điện ly |
| 電気分解 | でんきぶんかい | điện phân |
| 析出 | せきしゅつ | kết tủa (ở điện cực) |
| 電流効率 | でんりゅうこうりつ | hiệu suất dòng |
| 原子価 | げんしか | hóa trị |
| 電解液 | でんかいえき | dung dịch điện ly |
