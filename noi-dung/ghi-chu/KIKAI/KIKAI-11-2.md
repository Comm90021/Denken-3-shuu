---
id: KIKAI-11-2
tieu_de: Mạch logic, phần cứng máy tính
ja: 論理回路,コンピュータのハードウェア
sach: KIKAI_JP 410-438
can_truoc:
goc:
muc: C
---

## 1. Ý chính

Mạch logic chỉ có hai trạng thái 1 và 0. Mỗi mạch tổ hợp đều viết được thành biểu thức logic, rồi rút gọn bằng các luật Boole và De Morgan. Mạch nhớ (フリップフロップ) giữ trạng thái cho đến khi có tín hiệu mới. Máy tính biểu diễn số bằng hệ nhị phân và xử lý bằng các mạch này.

## Tóm tắt để thi

- **Các cổng logic** (図11・6 đến 11・14):

| Loại | Nguyên lý | Đặc điểm đề hay hỏi |
|---|---|---|
| AND (論理積) | Y = A·B; ra 1 khi mọi đầu vào bằng 1 | hai công tắc nối tiếp |
| OR (論理和) | Y = A+B; ra 1 khi có ít nhất một đầu vào bằng 1 | hai công tắc song song |
| NOT (否定) | Y = Ā; ra ngược với vào | |
| NAND | ngược AND: $\overline{A\cdot B}$ | ra 0 khi cả hai vào bằng 1 |
| NOR | ngược OR: $\overline{A+B}$ | ra 1 khi cả hai vào bằng 0 |
| EX-OR (排他的論理和) | Y = $A\overline{B}+\overline{A}B$; ra 1 khi hai vào khác nhau | ra 0 khi hai vào bằng nhau |

![Sáu cổng logic AND, OR, NOT, NAND, NOR, EX-OR và bảng chân trị](hinh/kikai112_logic.svg)

- **Từ bảng chân trị sang biểu thức** (主加法標準展開): lấy các dòng có ra = 1; mỗi dòng thành một tích (biến = 1 giữ nguyên, biến = 0 lấy bù); cộng các tích lại. Ví dụ EX-OR có hai dòng ra 1 nên là $A\overline{B}+\overline{A}B$.
- **Luật Boole và De Morgan** (表11・4, 11・5): $A+\overline{A}=1$; $A\cdot\overline{A}=0$; $A+A\cdot B=A$; $A+\overline{A}B=A+B$; $\overline{A+B}=\overline{A}\cdot\overline{B}$; $\overline{A\cdot B}=\overline{A}+\overline{B}$. Đọc luật từ bảng chân trị 0/1 nếu nhớ không chắc.
- **Rút gọn mạch** (例題3, 例題6): tiếp tục gộp $A+\overline{A}=1$ và luật hấp thụ.
- **Ví dụ 7 (例題7, đáp án 2):** ra 1 ở các dòng 000, 010, 100, 101. Biểu thức $\overline{A+C}+A\overline{B}$: NOR của A và C, rồi OR với AND của A và $\overline{B}$.
- **Ví dụ 3 (例題3, đáp án 2):** cổng cuối là NOR nên $X=\overline{\overline{A}C+(B+\overline{C})+A\overline{C}}$. Rút gọn phần trong: $\overline{C}+A\overline{C}=\overline{C}$, rồi $\overline{C}+\overline{A}C=\overline{C}+\overline{A}$ (hấp thụ), còn $\overline{A}+B+\overline{C}$. De Morgan cho $X=A\cdot\overline{B}\cdot C$. Chữ trích từ PDF mất gạch trên: xem hình ở [[sach:KIKAI_JP:424]].
- **Ví dụ 6 (例題6, đáp án 3):** lấy 8 dòng ra 1 thành tổng các tích, gộp bằng $A+\overline{A}=1$, rồi rút gọn bằng hấp thụ. Phương án đúng là (3).
- **Mạch rơle tự giữ (例題2, đáp án 1):** tiếp điểm MC-a đặt song song với nút start S1 (vị trí ➂), nút stop S2-b là tiếp điểm b đặt nối tiếp (vị trí ➀) ([[sach:KIKAI_JP:410]]). Xem [[KIKAI-11-1]].
- **Ví dụ 4 (例題4, đáp án 1):** đi từng cổng, không rút gọn ngay. Đầu ra X là OR của bốn tích; với A=0, B=1, C=1 thì Y=1.
- **Ví dụ 5 (例題5, đáp án 4):** mạch có EX-OR (S1) và AND (T1) là **半加算器** (half adder): S = A⊕B, C = A·B. Bảng đúng: 00 → 0,0; 01 và 10 → 1,0; 11 → 0,1.
- **Ví dụ 9 (例題9, đáp án 3):** lập biểu thức của biểu đồ thời gian, so với các mạch (ア)–(オ). (ウ) và (エ) cùng biểu thức; (オ) có thêm X1 nên sai.
- **Flip-flop** (図11・18 đến 11・21; 例題8, 例題10):

| Loại | Nguyên lý | Đặc điểm đề hay hỏi |
|---|---|---|
| RS-FF | S = 1 đặt Q = 1, R = 1 xóa; giữ khi R = S = 0 | R = S = 1 bị cấm (không xác định) |
| JK-FF | J=K=0 giữ; J=0,K=1 → 0; J=1,K=0 → 1; J=K=1 đảo | (例題10a, đáp án (ア)1 (イ)0 (ウ)1 (エ)1 (オ)0) |
| T-FF | T = 1 làm Q đảo ở mỗi xung | đếm hai trạng thái |
| D-FF | Q lấy giá trị D tại xung clock | |

- **Ví dụ 8 (例題8, đáp án (a)-(1), (b)-(5)):** đọc từng ô của biểu đồ thời gian ([[sach:KIKAI_JP:430]]). Cổng C là reset, nên nối tiếp vào mạch.
- **Ví dụ 10 (例題10b):** hai JK-FF với K = 1 (+5 V); J lấy từ Q của FF kia. J = 0 thì Q′ = 0, J = 1 thì Q đảo ở mỗi xung. Đáp án (b)-(5).
- **Hệ đếm** (表11・9, 図11・24): chia 2 lấy dư để đổi thập phân sang nhị phân; chia 16 để sang thập lục phân. Đổi nhị phân sang thập lục phân: nhóm 4 bit từ phải, mỗi nhóm là một chữ số hex. 10 = A, 15 = F. **BCD** (2進化10進): mỗi chữ số thập phân thành 4 bit.
- **Số âm bù 2:** đảo tất cả bit rồi cộng 1. Ví dụ tính sẵn:

```calc
X1 = 0b10110110     #= 182
X2 = X1 - 256       #= -74
X3 = 256 - X1       #= 74
X4 = 0x2F           #= 47
```

Số 8 bit $10110110_{(2)}$ bằng {{X1}} thập phân. Nếu coi là số bù 2 (8 bit) thì giá trị là {{X2}}. Độ lớn của số âm đó là 256 − {{X1}} = {{X3}}. Số $2F_{(16)}$ bằng {{X4}} thập phân.

- **Bit theo bit** (例題14, đáp án 2): AND, OR, EX-OR, NAND làm trên từng bit, **không cộng**. Kết quả đổi sang hex (81, E7, 66, 7E).
- **Phần cứng máy tính** (図11・22, 表11・6, 11・7, 11・8): CPU gồm đơn vị điều khiển, đơn vị logic-số học và thanh ghi. **CPI** là số xung clock cho một lệnh; chu kỳ $T = 1/f$; thời gian thực hiện trung bình = CPI / f (例題12).
- **Bộ nhớ** (例題11, đáp án 2): ROM mặt nạ (マスクROM) ghi lúc chế tạo; EEPROM xóa và ghi bằng điện. RAM tĩnh (SRAM, スタティック) dùng flip-flop, không cần làm tươi, nhanh, dùng làm cache. RAM động (DRAM, ダイナミック) dùng tụ điện, phải làm tươi, rẻ, dung lượng lớn.
- **D-A** (例題13): đầu ra = mã × độ phân giải. Mã offset: mã giữa là 0 V. Bù 2 cho điện áp âm (đáp án 5).

Sau khi đọc sách, tự làm 例題2–14 [[sach:KIKAI_JP:410]] mà không nhìn lời giải.

## 5. Chỗ hay sai

> **Bẫy:** EX-OR không phải OR. OR cho 1 khi 1 1; EX-OR cho 0 khi 1 1 (hai vào bằng nhau).

> **Bẫy:** số bù 2 không chỉ là đảo bit. Phải cộng thêm 1 (例題13).

> **Bẫy:** logic bit theo bit (例題14) không phải cộng nhị phân. 1 AND 1 = 1, 1 OR 0 = 1, không có nhớ.

> **Bẫy:** JK-FF với J = K = 1 là đảo Q, không phải giữ (例題10). Giữ là J = K = 0.

## 7. Thuật ngữ đề thi

| JP | Đọc | Nghĩa |
|---|---|---|
| 論理回路 | ろんりかいろ | mạch logic |
| 真理値表 | しんりちひょう | bảng chân trị |
| 論理式 | ろんりしき | biểu thức logic |
| 論理積 | ろんりせき | tích logic (AND) |
| 論理和 | ろんりわ | tổng logic (OR) |
| 排他的論理和 | はいたてきろんりわ | OR loại trừ (EX-OR) |
| 半加算器 | はんかさんき | mạch cộng nửa (half adder) |
| 全加算器 | ぜんかさんき | mạch cộng toàn phần (full adder) |
| フリップフロップ | フリップフロップ | mạch lật (flip-flop) |
| ブール代数 | ブールだいすう | đại số Boole |
| 状態遷移 | じょうたいせんい | chuyển trạng thái |
