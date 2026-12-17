---
id: KIKAI-5-3
tieu_de: Ứng dụng điện tử công suất: chopper, PWM, biến tần
ja: パワーエレクトロニクスの応用
sach: KIKAI_JP 221-233
can_truoc: KIKAI-5-2
goc: GOC-10
muc: C
---

## 1. Ý chính

Các ứng dụng đều dựa trên một ý: bật tắt linh kiện nhanh để đổi điện áp hoặc tần số trung bình. Chopper đổi điện áp một chiều bằng tỉ lệ thời gian dẫn (通流率) $d$. PWM và biến tần đổi điện áp và tần số xoay chiều cho động cơ, và cho nguồn năng lượng tái tạo nối lưới.

## Tóm tắt để thi

- **Ký hiệu:** $d = T_{ON}/(T_{ON}+T_{OFF})$ là tỉ lệ thời gian dẫn (通流率). $E$ là điện áp nguồn một chiều (V).
- **Chopper giảm áp** (降圧, xe điện một chiều, xe ắc quy): $V_d = dE$ (5・7). **Chopper tăng áp** (昇圧): $V_d = \dfrac{E}{1-d}$. Với $d = 0.7$, $E = 200$ V: 140 V và khoảng 667 V (例題16).
- **Nguyên lý:** giảm áp: $Q$ bật thì cấp cho tải, tắt thì cuộn cảm $L$ giữ dòng qua diode hồi tiếp. Tăng áp: $Q$ bật thì $L$ tích năng lượng, tắt thì điện áp của $L$ cộng với $E$ đẩy vào tải; $L$ nằm phía nguồn của $Q$, diode $D$ nối tiếp về phía tải (例題17, hình ở [[sach:KIKAI_JP:228]]).

Mạch và dạng sóng của hai chopper (điểm N là chỗ nối Q với diode D):

![Mạch và dạng sóng chopper giảm áp và tăng áp](hinh/kikai53_chopper.svg)
- **Điều khiển động cơ** (hình 5・30):

| Đối tượng | Phương pháp | Điểm đề hay hỏi |
|---|---|---|
| Động cơ một chiều | サイリスタレオナード: chỉnh lưu thyristor thay máy phát một chiều; hoặc chopper | Hiệu suất và bảo trì tốt hơn ワードレオナード |
| Động cơ cảm ứng rôto dây quấn | 二次電力制御: クレーマ (trả công suất về trục) hoặc セルビウス (trả về lưới). 超同期セルビウス dùng cycloconverter (揚水発電) | Công suất thứ cấp được trả về trục hoặc về lưới |
| Động cơ cảm ứng | 一次電圧制御 (T tỉ lệ $V^2$, vùng điều khiển hẹp). V/f (VVVF). すべり周波数 (tàu điện). ベクトル制御 (tách từ hóa và mômen) | V/f giữ độ trượt nhỏ, hiệu suất cao (例題18) |
| Động cơ đồng bộ | サイリスタモータ (無整流子): nghịch lưu dòng; chuyển mạch nhờ sức phản điện động | Đổi tần số là đổi tốc độ đồng bộ (周波数, 同期速度); kích từ (励磁) chỉnh hệ số công suất; khe hở (空げき) lớn chịu va đập như máy cán thép; cần cách khởi động (始動) (例題19) |
| Động cơ DC không chổi (ブラシレスDC) | Cảm biến vị trí rôto (Hall) đổi chiều dòng từng pha | Không chổi, không mòn, dùng cho động cơ nhỏ |

- **PWM:** so sóng chuẩn (基準波) với sóng mang tam giác (搬送波): sóng chuẩn lớn hơn thì xuất xung. Chu kỳ cố định, độ rộng xung đổi để đổi điện áp trung bình và giảm sóng hài bậc thấp. Độ rộng xung giảm dần là đang giảm tốc động cơ một chiều (例題22).

So sóng chuẩn với sóng mang tam giác để ra điện áp xung:

![PWM so sánh sóng sin với sóng tam giác](hinh/kikai53_pwm.svg)
- **Biến tần V/f (例題18):** biến tần chỉnh cho động cơ **60 Hz** (100 % áp ở 60 Hz) đem chạy một động cơ **50 Hz** ở 50 Hz. Giữ V/f nên áp chỉ còn 50/60, khoảng 83 % áp định mức của động cơ 50 Hz. Mômen tỉ lệ bình phương điện áp, nên mômen cực đại còn khoảng 69 %. Còn với chính động cơ của nó, giữ V/f thì mômen cực đại gần như không đổi ([[KIKAI-2-4]]).
- **Năng lượng tái tạo (例題20, 21):** pin mặt trời dùng chopper tăng áp giữ điểm công suất cực đại (MPPT, đỉnh của đường P–V có trục đứng là 電力), rồi nghịch lưu PWM (逆変換装置) nối lưới qua cuộn kháng 連系リアクトル; dòng ra được điều khiển cùng pha (同相) với áp lưới (例題21). 単独運転 (vẫn cấp cho lưới khi lưới mất điện) phải phát hiện, qua pha điện áp và tần số, rồi cắt; 自立運転 chỉ cấp cho tải trong nhà; sụt áp tức thời (瞬時電圧低下) thì không được cắt (例題20). Bảng 5・2: mặt trời, pin nhiên liệu dùng DC-AC; gió, bánh đà dùng AC-AC (VVVF).
- **UPS:** bình thường lưới qua chỉnh lưu nạp ắc quy và qua nghịch lưu ra tải; mất điện thì ắc quy qua nghịch lưu cấp điện.
- **例題15 (chọn câu sai, đáp án (1)):** (1) cầu diode không nghịch lưu được (không đưa công suất từ một chiều về xoay chiều), dù thêm tụ; chỉ van điều khiển được như thyristor mới làm được. (2) Chỉnh lưu nửa sóng thyristor tải cảm, thêm diode hồi tiếp thì không còn đoạn áp âm nên áp trung bình không bị kéo xuống. (3) Cầu diode tải trở: $E_d = \dfrac{2}{\pi}V_m$, $V_m$ là đỉnh. (4) Darlington: hệ số khuếch đại bằng tích hai hệ số. (5) Điều khiển pha xoay chiều cần hai nửa chu kỳ như nhau: dùng triac.

```calc
E = 300                 # V, điện áp nguồn một chiều
T1 = 0.8                # ms, thời gian Q bật
T2 = 1.2                # ms, thời gian Q tắt
d = T1/(T1+T2)          #= 0.4
Vd = d*E                #= 120
R = 6                   # Ω, điện trở tải
Id = Vd/R               #= 20
```

Ví dụ chopper giảm áp: $E = 300$ V, $T_{ON} = 0.8$ ms, $T_{OFF} = 1.2$ ms, tải $6\ \Omega$. Điện áp trung bình là {{Vd:.0f}} V và dòng trung bình là {{Id:.0f}} A.

Sau khi đọc sách, tự làm 例題15–22 [[sach:KIKAI_JP:221]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** nhầm công thức giảm áp $V_d = dE$ với tăng áp $V_d = E/(1-d)$ (例題16).

> **Bẫy:** đổi tần số động cơ cảm ứng mà giữ nguyên điện áp làm sai từ thông và mômen. Phải giữ V/f không đổi (例題18).

> **Bẫy:** 単独運転 phải được cắt khi lưới mất điện, còn 自立運転 chỉ cấp cho tải trong nhà. Đừng nhầm hai khái niệm này (例題20).

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 降圧チョッパ | こうあつチョッパ | chopper giảm áp |
| 昇圧チョッパ | しょうあつチョッパ | chopper tăng áp |
| 通流率 | つうりゅうりつ | tỉ lệ thời gian dẫn ($d$) |
| パルス幅変調方式 | パルスはばへんちょうほうしき | điều chế độ rộng xung (PWM) |
| 搬送波 | はんそうは | sóng mang (tam giác) |
| 基準波 | きじゅんは | sóng cơ bản (sóng chuẩn) |
| 二次電力制御 | にじでんりょくせいぎょ | điều khiển công suất thứ cấp |
| 無停電電源装置 | むていでんでんげんそうち | bộ nguồn không gián đoạn (UPS) |
| 単独運転 | たんどくうんてん | vận hành đơn độc (vẫn cấp cho lưới khi lưới mất) |
| 自立運転 | じりつうんてん | vận hành tự lập (chỉ cấp cho tải nội bộ) |
