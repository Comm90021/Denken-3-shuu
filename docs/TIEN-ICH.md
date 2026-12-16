# Bản riêng: học theo sách + luyện tính + vui vẻ (v7)

Nhánh `them-tien-ich` của repo heynyren/Denken-3-shuu (MIT). Mục tiêu: đưa bộ
"học theo sách" từ thư mục cũ `D:\denken 3` vào app, thêm tiện ích cho việc học
vui hơn, rồi cài đè lên bản đang dùng (`C:\Program Files\Denken 3-shuu`).

Người dùng: học 電験三種 (thi ~29/8/2027), đọc đề tiếng Nhật tốt, giao diện
tiếng Việt. Mỗi tháng lớp thi một môn từ 過去問 (cần ≥ 60 % để giữ học bổng):
tháng 12 thi 機械 cả quyển (25–31/12), tháng 1 thi 電力. Học để HIỂU, không
học đối phó. Một buổi học ~2 tiếng: Học 60' / Làm 30' / Chữa 30'.

## Dữ liệu mới

| File | Là gì |
|---|---|
| `src/data/hoc/hoc.json` | 4 môn, 31 chương, 207 mục, 180 buổi học, gắn 1674 câu 過去問 vào mục/dạng/buổi (sinh bằng `scripts/nap-hoc-sach.mjs`, kiểu ở `src/lib/hoc-types.ts`) |
| `src/data/hoc/ghi-chu.json` | 61 bài giảng tiếng Việt đã dựng HTML (sinh bằng `scripts/dung-ghi-chu.mjs` từ `noi-dung/ghi-chu/`) |
| `noi-dung/` | Nguồn gốc giữ lại: bài giảng .md, bộ sinh phiếu Python (để port), chữ đề chính thức OCR, bộ dựng PDF cũ |

Tra cứu hoc.json CHỈ qua `src/lib/hoc.ts` (timBuoi, timMuc, ganCuaCau, buoiTiepTheo,
moTrangSach…). Không tự import hoc.json ở chỗ khác (trừ `src/lib/normalise.ts`/`defaults.ts`
không được import hoc.ts vì chạy cả trong tiến trình chính của Electron).

## Dữ liệu người học (AppData schema 7) — `src/lib/types.ts`

- `hocSach: Record<mãBuổi, BuoiTienDo>` — xong ngày nào, câu hỏi hiểu đã trả lời, tự đánh giá, ghi chú, phút học.
- `hoatDong: Record<YYYY-MM-DD, HoatDongNgay>` — đếm buoiXong, phutHoc, tinhLam, tinhDung, hieu, docBai, quay. Chỉ cộng.
- `luyenTinh: Record<Dang.id, LuyenTinhDang>` — lam, dung, lanCuoi, chuoi, chuoiMax.
- `thiThang: ThiThang[]` — lịch thi tháng (xoá = bia mộ `daXoa`).
- Settings thêm: `thuMucSach`, `amThanh`, `hieuUng`, `phutBuoi`.

Ghi dữ liệu CHỈ qua các hành động của `Store` (`src/state/useStore.ts`):
`setBuoiXong, toggleHieu, setBuoiDanhGia, setBuoiGhiChu, themPhutHoc, ghiLuyenTinh,
demHoatDong, luuThiThang, xoaThiThang` (+ các hành động cũ: `review`, `updateSettings`…).

XP, cấp độ, nhiệm vụ hằng ngày KHÔNG lưu: tính lại từ AppData (`src/lib/xp.ts`, `src/lib/nhiem-vu.ts`).

## v8 — Sổ lỗi, tự làm và hẹn làm lại

### Sổ lỗi

`AppData.soLoi` lưu cả lỗi đang mở, lỗi đã sửa và bia mộ. Mỗi `MucSoLoi` có
`id` dạng `loi-<thời gian cơ số 36>-<ngẫu nhiên>`, hai mốc ISO `taoLuc` và
`updatedAt`, `loai`, `ghiChu` (có thể rỗng) và `daSua`. Khi còn mở, `daSua`
là `null`. Khi đã sửa, trường này ghi ngày `YYYY-MM-DD`. Xoá thì giữ mục với
`daXoa: true` để lần đồng bộ sau không làm lỗi sống lại.

`NHAN_LOAI_LOI` trong `src/lib/so-loi.ts` tra nhãn theo mã
`khai-niem` (Khái niệm), `cong-thuc` (Công thức), `don-vi` (Đơn vị),
`tinh-toan` (Tính toán), `doc-de` (Đọc đề), `quen` (Quên) và `khac` (Khác).
Có thể gắn lỗi với `sach`, `trang`, `maBuoi`, `itemId` hoặc `dangId`.
`viTriTuCau` lấy trang đầu mục trong sách JP và mã buổi gắn với câu.
`viTriTuDang` lấy buổi đầu học mục đó nếu có. Dạng nền GOC không có vị trí sách.
`soLoiDangMo` xếp lỗi mới tạo trước. `locSoLoi` có thể lấy cả lỗi đã sửa,
còn `tongHopLoai` trả về các cặp `{ loai, so }` từ nhiều đến ít.

### Tự làm và làm lại

- `batDauTuLam` là ngày đầu theo dõi theo giờ máy. Trước ngày đó, câu đúng
  chưa rõ có cần trợ giúp hay không. Lượt đúng sau khi xem gợi ý hoặc lời giải
  có `troGiup: true`, giữ trạng thái đúng, về cấp 1 và hẹn ngày mai. Lượt
  chấm lặp trong ngày có `lapLai: true`, không tăng cấp, XP hay `dailyLog`.
- Mỗi dạng luyện tính đếm `tuLam` (tự làm đúng), `dungGoiY` (đúng sau khi xem
  gợi ý) và `moGoiY` (đã xem trước khi nộp, kể cả sai). Chỉ tự làm đúng mới
  nối `chuoi`. Sai hoặc xem gợi ý thì hẹn `henLamLai` vào ngày mai, `chang` 1.
  Tự làm đúng từ ngày hẹn trở đi thì chuyển sang `chang` 2, hẹn sau 7 ngày
  tính từ lần làm đó. Qua chặng 2 thì bỏ cả ngày hẹn và chặng. Tự làm đúng
  sớm hơn ngày hẹn vẫn giữ lịch cũ. `lamLai1` và `lamLai7` lưu
  `[số lần làm khi đến hạn, số lần tự làm đúng]` theo chặng trước khi đổi lịch.
- `tinhTuLam(data, today)` trả về `cauHoi` theo ba khoảng `1–2`, `3–6`, `≥7`
  ngày, hai nhóm phiếu `lamLai1`, `lamLai7` và tổng `troGiup` (lượt câu có
  trợ giúp cộng `moGoiY`). Mỗi nhóm có `lan`, `tuLamDung`, `duDuLieu` (từ 5 lần).
  Chỉ tính câu từ ngày bắt đầu đến hôm nay, bỏ lượt lặp. Lượt trước ngày bắt
  đầu vẫn làm mốc tính khoảng cách. Lượt đầu tiên còn lưu không có khoảng cách.
- `banDoChuong(data, mon)` trả về từng `chuong` theo thứ tự sách và bốn danh
  sách id theo lần chấm gần nhất bỏ qua lượt lặp. `chuaLam` chưa có lần chấm,
  `canLamLai` sai hoặc cần trợ giúp, `dungChuaRo` đúng trước mốc,
  `tuLamDung` tự làm đúng từ mốc trở đi. Chương có phiếu thêm `tongDang` và
  `dangChac`. Dạng chắc đã tự làm đúng ít nhất một lần và không còn hẹn.

### Di trú và đồng bộ

`normalise` và `parseBackup` giữ dữ liệu v7, gồm cả lịch sử chấm. Sổ trước
v8 hoặc thiếu ngày bắt đầu hợp lệ lấy ngày địa phương khi đọc. Thiếu sổ lỗi
thì dùng `[]`. Bỏ mục hỏng, đổi loại lạ thành `khac`. Chỉ nhận tên file PDF
của bốn môn với đuôi `_JP.pdf` hoặc `_VI.pdf` và số trang nguyên dương tính
từ 1. Tên sai thì bỏ cả tên và trang. Không điền số 0, cờ sai hoặc cặp rỗng
vào các trường tuỳ chọn mới của sổ cũ.

- Gộp sổ lỗi theo `id` như thi tháng. Bản có `updatedAt` mới hơn thắng kể cả
  bia mộ. Máy thiếu sổ lỗi không xoá mục nào. Giữ `batDauTuLam` hợp lệ sớm nhất.
- Lấy số lớn hơn cho từng bộ đếm mới và từng phần tử của hai cặp làm lại.
  Lấy cả `henLamLai` và `chang` theo bên có `lanCuoi` mới hơn, kể cả khi đã
  hết hẹn. Cùng ngày thì ưu tiên bên còn hẹn, rồi đến ngày hẹn sớm hơn.
- Giữ cả `troGiup` và `lapLai` trong lịch sử của bên thắng khi gộp khối ôn tập.

Chạy `npm run test:v8` và `npm run test:sync` để kiểm tra bằng dữ liệu trong bộ nhớ.

## Kênh sự kiện — `src/lib/vui-bus.ts`

- `chucMung({loai, xp?, tieuDe?, noiDung?})` → lớp phủ vui (pháo giấy, âm thanh, "+XP").
- `diToi({tab, buoi?, muc?, dang?, mon?})` → App đổi tab; màn đích tự mở đúng chỗ.
- `moBaiGiang(id)` → trình đọc bài giảng; `moBaiGiang("")` mở mục lục bài giảng.

## Sách PDF

`platform.moSach(thuMuc, file, trang)` mở file sách (`KIKAI_JP.pdf`…) ở đúng trang trong
cửa sổ đọc PDF của app. Thư mục mặc định `D:\10_Hoc_tap\denken\file dịch sách mới`.
Số trang là SỐ TRANG FILE PDF (không phải số in ở chân trang). Dùng `moTrangSach()` /
`moSachTheoMa()` trong `src/lib/hoc.ts`.

## Phiếu đổi số — `src/lib/phieu/`

`kieu.ts` (hợp đồng `Dang`), `khung.ts` (Rng, fmtG, dinhDang, buoc, ketQua, chon5, chamDapAn),
`index.ts` (TAT_CA_DANG, taoBai). Dạng bài ở `dang/GOC/*.ts`, `dang/KIKAI/*.ts`, đăng ký
trong `dang/phan-1.ts` (GOC + 機械 ch1–4) và `dang/phan-2.ts` (機械 ch5–11).
Kiểm: `npm run test:phieu` (GOLDEN khớp sách + 300 hạt giống mỗi dạng).

## Ai sửa file nào (làm song song, KHÔNG sửa file của người khác)

| Thợ | Được sửa/tạo |
|---|---|
| Opus (điều phối) | `src/App.tsx`, `src/lib/types.ts`, `src/lib/hoc*.ts`, `src/lib/vui-bus.ts`, `src/lib/phieu/{kieu,khung,index}.ts`, `src/platform/types.ts`, `src/platform/index.ts`, `package.json`, `src/styles.css`, `src/lib/chu-bang.ts`, `docs/` |
| A – lõi | `src/lib/defaults.ts`, `src/lib/normalise.ts`, `src/lib/sync.ts`, `src/state/useStore.ts` (phần cài đặt), `electron/*`, `src/platform/desktop.ts`, `src/platform/android.ts`, `src/views/Settings.tsx`, `scripts/kiem-thu-gop.ts`, `scripts/chup-man-hinh.mjs` |
| B – bài giảng | `scripts/dung-ghi-chu.mjs`, `src/data/hoc/ghi-chu.json`, `noi-dung/ghi-chu/hinh/*` (ảnh sinh ra), `src/components/bai-giang/*`, `src/styles/bai-giang.css` |
| C1 – phiếu phần 1 | `src/lib/phieu/dang/GOC/*`, `src/lib/phieu/dang/KIKAI/KIKAI-{1,2,3,4}-*`, `src/lib/phieu/dang/phan-1.ts`, `scripts/kiem-thu-phieu.ts` |
| C2 – phiếu phần 2 | `src/lib/phieu/dang/KIKAI/KIKAI-{5..11}-*`, `src/lib/phieu/dang/phan-2.ts` |
| D – học sách | `src/views/HocSach.tsx`, `src/components/hoc/*`, `src/state/useDongHo.ts`, `src/styles/hoc-sach.css` |
| E – vui vẻ | `src/lib/xp.ts`, `src/lib/nhiem-vu.ts`, `src/lib/am-thanh.ts`, `src/components/vui/*`, `src/styles/vui.css`, `src/views/Dashboard.tsx` |
| F – sách trong danh sách bài | `src/components/ItemDetail.tsx`, `src/views/Browse.tsx`, `src/styles/muc-sach.css` |
| G – luyện tính | `src/views/LuyenTinh.tsx`, `src/components/luyen-tinh/*`, `src/styles/luyen-tinh.css` |

Cần đổi một file không phải của mình (kể cả types.ts, hoc.ts, khung.ts): KHÔNG sửa,
ghi yêu cầu vào báo cáo cuối cho Opus.

## Quy ước

- Chữ trên màn hình bằng tiếng Việt, bọc `t()` / `t2()` (`src/lib/chu.ts`); không sửa `chu-bang.ts`.
- Chú thích trong mã bằng tiếng Việt, giải thích VÌ SAO, theo giọng của mã sẵn có.
- Icon dùng `lucide-react` (app cố ý không dùng emoji, xem App.tsx). Vui bằng màu, chuyển động, SVG.
- CSS: mỗi phần một file riêng trong `src/styles/`, import từ component của mình; dùng biến
  màu sẵn có trong `src/design/theme.css` và lớp sẵn có trong `src/styles.css`
  (card, btn, chip…); chạy được cả nền sáng lẫn nền tối nếu theme có.
  Tôn trọng `prefers-reduced-motion`.
- Không thêm thư viện npm (đã cài sẵn: katex, markdown-it, markdown-it-texmath, lucide-react).
- Kiểm: `npx tsc --noEmit` không còn lỗi Ở FILE CỦA MÌNH (lỗi ở file thợ khác đang làm dở thì
  bỏ qua). Không chạy `npm run build` (gồm bước của người khác).
- KHÔNG chạy lệnh git làm thay đổi (add/commit/checkout/stash/reset) — Opus commit.
- KHÔNG đụng dữ liệu thật `%APPDATA%\Denken 3-shuu\` và thư mục cài `C:\Program Files\Denken 3-shuu`.
  `D:\denken 3` chỉ đọc và sắp bị xoá: dùng bản đã chép trong `noi-dung/`.
- Không để sót tiến trình (người dùng theo dõi CPU): server/electron nào mình mở thì tự tắt.
- Máy Windows: Node 24, Python `py -I -X utf8`, Git Bash hoặc PowerShell 5.1.
