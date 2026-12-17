---
id: KIKAI-7-2
tieu_de: Vật phát nhiệt, tính dây điện trở, tính quạt thông gió
ja: 発熱体の種類と電熱線の計算,換気扇容量の計算
sach: KIKAI_JP 281-285
can_truoc: KIKAI-7-1
goc: GOC-02
muc: C
---

## 1. Ý chính

Dây điện trở (電熱線) đốt nóng bằng nhiệt Joule; chiều dài và đường kính quyết định công suất và nhiệt độ dây ([[KIKAI-7-1]], [[GOC-02]]).

## Tóm tắt để thi

- **Yêu cầu của vật phát nhiệt (図7・7):** chịu nhiệt, chống ăn mòn, điện trở suất lớn, hệ số nhiệt điện trở nhỏ (例題6, đáp án (2)).
- **Đo nhiệt độ (例題5):** đáp án (4) sai, vì bức xạ tỉ lệ T⁴ (Stefan–Boltzmann), không phải T³.
- **Điện trở dây (7・11):** $R = \rho l/S$, $S = \pi d^2/4$; đường kính 0.5 mm thì bán kính 0.25 mm. Đáp án (a) (3), (b) (4) (例題7).
- **Công suất theo kích thước (7・12):** điện áp không đổi thì $P = kd^2/l$. Dây ngắn đi $a\%$, đường kính giảm $b\%$: công suất thành $1 + a/100 - 2b/100$ lần (例題8, đáp án (2)).
- **Nhiệt độ bề mặt (例題9):** tỉ lệ với đường kính; giảm 1.3% mỗi 100 h. Đáp án (4).
- **Mật độ công suất bề mặt** $P_s = P/(\pi d l)$ [W/m²] (図7・8).

Ví dụ: dây ni-crôm 1.2 mm, dài 40 m, 200 V.

```calc
l = 40               # m, chiều dài dây; ρ = 1.1e-6 Ω·m
d = 1.2e-3           # m, đường kính dây
R = 1.1e-6*l/(pi*d*d/4)   #= 38.90
P = 200*200/R        #= 1028.2
Ps = P/(pi*d*l)      #= 6818
Qm = P*60/1000       #= 61.69
```

Điện trở là {{R:.1f}} Ω, công suất {{P:.0f}} W, mật độ công suất bề mặt {{Ps:.0f}} W/m², nhiệt sinh ra {{Qm:.1f}} kJ mỗi phút.

![Công suất dây điện trở theo đường kính và chiều dài, điểm đánh dấu là ví dụ](hinh/kikai72_day_dien_tro.svg)

Sau khi đọc sách, tự làm 例題5–9 [[sach:KIKAI_JP:281]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** hệ số nhiệt điện trở phải nhỏ, điện trở suất phải lớn (例題6).

> **Bẫy:** đường kính giảm $b$% làm công suất giảm $2b$%; dây ngắn đi $a$% làm công suất tăng $a$% (例題8).

> **Nhớ:** đổi đường kính sang mét; 1 phút = 60 s (例題7).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 発熱体 | はつねつたい | phần tử phát nhiệt |
| 電熱線 | でんねつせん | dây điện trở (dây đốt) |
| 表面電力密度 | ひょうめんでんりょくみつど | mật độ công suất bề mặt |
| 抵抗率 | ていこうりつ | điện trở suất |
| 抵抗温度係数 | ていこうおんどけいすう | hệ số nhiệt điện trở |
| 最高使用温度 | さいこうしようおんど | nhiệt độ sử dụng tối đa |
| 抵抗温度係数 | ていこうおんどけいすう | hệ số nhiệt điện trở |
| 最高使用温度 | さいこうしようおんど | nhiệt độ sử dụng tối đa |
