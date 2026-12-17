---
id: KIKAI-9-3
tieu_de: Biểu đồ Bode và quỹ đạo vectơ
ja: ボード線図とベクトル軌跡
sach: KIKAI_JP 358-364
can_truoc: KIKAI-9-2, GOC-06
goc: GOC-06
muc: C
---

## 1. Ý chính

Đáp ứng tần số của một khâu được vẽ bằng biểu đồ Bode (dB và pha theo $\log\omega$) hoặc quỹ đạo vectơ trên mặt phẳng phức.

Bode của khâu $K/(1+j\omega T)$ với $K=10$, $T=0.2$ s (ví dụ 例題13): gãy tại $\omega=1/T=5$ rad/s.

![Biểu đồ Bode khâu trễ bậc 1 K=10, T=0,2 s](hinh/kikai93_bode.svg)

## Tóm tắt để thi

- **Độ lợi, pha:** $g = 20\log_{10}|G(j\omega)|$ [dB], $\theta = \arg G(j\omega)$, $\omega = 2\pi f$ [rad/s] (GOC-06).
- **Khâu trễ bậc 1** $G(j\omega) = K/(1+j\omega T)$:
  - $g = 20\log_{10}K - 10\log_{10}\{1+(\omega T)^2\}$ [dB]; $\theta = -\tan^{-1}(\omega T)$.
  - $\omega T \ll 1$: $g \approx 20\log_{10}K$, $\theta \approx 0$. $\omega T = 1$: thấp hơn tiệm cận 3 dB, $-45^\circ$. $\omega T \gg 1$: $-20$ dB/dec, $-90^\circ$.
- **Quỹ đạo vectơ:** nửa đường tròn dưới trục thực, từ $K$ đến $0$.
- **Phản hồi trực tiếp (例題10):** $K = T/T'-1$ (đáp án (4)).
- **Phản hồi (例題13):** $W = 10/(1+j0.2\omega)$ (đáp án (1)); tiệm cận thấp là $20\log_{10}K$ dB, gãy tại $\omega = 1/T$.
- **Bậc 2 (例題11):** pha $-90^\circ$ khi phần thực của mẫu bằng 0 (đáp án (2)); lúc đó $|G| = 4/(1.6\omega)$ (đáp án (4)).
- **Pha (例題12):** $G = 10/(j\omega(1+j0.2\omega))$, pha $-135^\circ$ khi $0.2\omega = 1$ (đáp án (3)). Lúc đó $|G| = 10/(\omega\sqrt{1+(0.2\omega)^2})$ (đáp án (2)).
- **Nyquist (例題14):** $G = 1/(j\omega(1+j\omega)^2)$ cắt trục thực khi $1-\omega^2 = 0$, lấy nghiệm dương rồi tính phần thực (đáp án (2), (4)).

```calc
K1 = 8                       # hệ số K của khâu
T1 = 0.05                    # s, hằng số thời gian
w0 = 40                      # rad/s
G0 = K1/(1+1j*w0*T1)         #= 1.6-3.2j
Gm = abs(G0)                 #= 3.5777
gB = 20*log10(Gm)            #= 11.07
theta1 = degrees(phase(G0))  #= -63.43
```

Ví dụ ($K_1 = 8$, $T_1 = 0.05$ s, $\omega_0$ = {{w0}} rad/s): $G(j\omega_0)$ = {{G0}}, $|G| = {{Gm:.4f}}$, tức {{gB:.2f}} dB, pha {{theta1:.2f}}°.
Sau khi đọc sách, tự làm 例題10–14 [[sach:KIKAI_JP:358]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** trong $\omega T$, $\omega$ là góc [rad/s], không phải $f$ [Hz].

> **Bẫy:** tại tần số gãy, độ lợi thực thấp hơn tiệm cận 3 dB (例題13).

> **Nhớ:** pha $-90^\circ$ khi phần thực của mẫu bằng 0; Nyquist cắt trục thực khi phần ảo bằng 0 (例題11, 例題14).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| ボード線図 | ボードせんず | biểu đồ Bode |
| ベクトル軌跡 | ベクトルきせき | quỹ đạo vectơ |
| ナイキスト線図 | ナイキストせんず | biểu đồ Nyquist |
| 折れ点角周波数 | おれてんかくしゅうはすう | tần số góc gãy |
| 位相角 | いそうかく | góc pha |
| 複素平面 | ふくそへいめん | mặt phẳng phức |
