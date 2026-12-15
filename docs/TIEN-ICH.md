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
