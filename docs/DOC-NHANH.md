# Đọc nhanh trong Denken 3-shuu trên Windows x64

Trong **Học sách**, chọn một buổi rồi bấm **Mở sách JP** hoặc **Mở sách VI**. Trang sách nằm cạnh bài học. Dùng ← và → khi đang đọc, hoặc nhập số trang rồi nhấn Enter. Esc đóng sách.

- **JP / VI** mở trang đầu của phần tương ứng với buổi học. Bố cục hai bản sách có thể khác nhau. Dấu `~` chỉ mốc gần đúng, đặc biệt ở các buổi chia nhỏ một mục của HOUKI.
- **Đọc tiếp** nhớ trang vừa hiện. Nút dấu trang lưu riêng một trang đã ghim cho mỗi buổi. Hai vị trí lưu cục bộ theo thư mục sách và mã buổi.
- **PDF đầy đủ** mở trình đọc của Electron ở trang hiện tại để tìm chữ, sao chép hoặc in khi tài liệu hỗ trợ. Chế độ nhanh hiển thị ảnh từng trang.
- Để đổi chế độ mặc định, vào **Cài đặt → Học theo sách → Đọc nhanh trong app**. Tùy chọn này chỉ áp dụng trên máy đang dùng.

## Cách hoạt động

`src/lib/doc-nhanh.ts` nhận lệnh từ các nút mở sách. `src/components/DocNhanh.tsx` hiển thị ảnh, kiểm tra kết quả theo trang đã chọn và giải phóng URL ảnh khi rời trang. Trình đọc nhanh chỉ bật trên Windows cho tám sách JP và VI trong cấu hình. Đề thi và tệp đính kèm giữ đường mở cũ.

`electron/main.ts` kiểm tra cửa sổ gọi và thư mục. `electron/doc-nhanh.ts` kiểm tra tên sách, số trang và chiều rộng. Khi có yêu cầu đầu tiên, tiến trình chính chạy `DenkenReader.exe` từ `dist/reader` ngoài ASAR. Chương trình C# gọi PDFium để đọc trực tiếp tệp trên đĩa, giữ một tài liệu đang mở và trả về PNG qua ống dữ liệu. Sách gốc giữ nguyên.

- Chiều rộng ảnh là 1200, 1800 hoặc 2400 px tùy mức phóng.
- Bộ nhớ đệm giữ tối đa 12 ảnh PNG và 32 MiB dữ liệu ảnh nén. Khóa gồm đường dẫn, thông tin phiên bản tệp, số trang và chiều rộng.
- Sau 450 ms ở mức 1200 px, ứng dụng chuẩn bị trang sau và trang trước. Khi người học đổi trang, các yêu cầu cũ còn trong hàng chờ sẽ được bỏ qua.
- Nếu một yêu cầu vẽ quá 10 giây, app dừng tiến trình đọc và đưa ra lựa chọn thử lại hoặc mở bản đầy đủ. Sau 5 phút không có yêu cầu vẽ mới, app đóng tiến trình đọc và giải phóng bộ nhớ đệm.

## Dựng bản Windows

Cần Node.js, npm, .NET Framework 4.x x64 có `csc.exe` và `vendor/pdfium/pdfium.dll` (từ pypdfium2 5.13.0, Windows x64, SHA256 `54f25765d8636b5a1753b0feda1b7301e517236ce5cce88475126120049cdd72`) cùng giấy phép trong `vendor/pdfium/BUILD_LICENSES`. Trên máy mới, chạy PowerShell trong thư mục dự án.

```powershell
npm ci
npm run build
.\node_modules\.bin\electron-builder.cmd --dir --win --x64 --publish never --config.directories.output=release/rieng2
```

pdfium.dll được giữ trong `vendor/pdfium` cùng giấy phép; `DENKEN_PDFIUM_PACKAGES` có thể trỏ đến thư mục site-packages chứa `pypdfium2_raw` và `pypdfium2-5.13.0.dist-info` để ghi đè nguồn này. Script kiểm tra SHA-256 của DLL và chép giấy phép từ `BUILD_LICENSES`. Nếu DLL đúng và giấy phép đã có trong `dist/reader`, có thể dùng lại để dựng ngoại tuyến. Khi nâng PDFium, cần đối chiếu lại mã băm, đường dẫn giấy phép và các lời gọi thư viện trong `electron/DenkenReader.cs`.

Bản chạy ở `release/rieng2/win-unpacked`. Khi phân phối phải giữ cả `resources/app.asar` và `resources/app.asar.unpacked`, bao gồm `dist/reader` cùng giấy phép. Lệnh `npm run pack:win` của dự án dựng thêm trình cài đặt.

## Kiểm thử

`npm run build` chạy kiểm tra kiểu, kiến trúc, đồng bộ, bài tính, đồng hồ, danh sách bài và tìm kiếm. Để kiểm thử giao diện từ gói đã dựng, cần đủ tám sách tại thư mục mặc định của `src/data/hoc/hoc.json`. Chạy từ thư mục dự án.

```powershell
$env:DENKEN_TEST_OUT = Join-Path $env:TEMP ('denken-test-' + [guid]::NewGuid())
$env:DENKEN_TEST_APP = (Resolve-Path '.\release\rieng2\win-unpacked\resources\app.asar').Path
$env:DENKEN_TEST_FULL = 'yes'
.\node_modules\.bin\electron.cmd .\scripts\kiem-thu-cua-so.cjs "--user-data-dir=$env:DENKEN_TEST_OUT\sandbox"
Get-Content -LiteralPath (Join-Path $env:DENKEN_TEST_OUT 'result.txt')
```

Script tạo hồ sơ thử riêng với dữ liệu giả. Bỏ biến `DENKEN_TEST_APP` để kiểm tra thư mục `dist` của dự án. Đặt thêm `DENKEN_TEST_CAPTURE=yes` nếu cần ảnh các màn hình thử. `DENKEN_TEST_FULL` kiểm tra việc mở và dùng lại cửa sổ PDF đầy đủ theo URL. Kiểm thử phần đọc nhanh đối chiếu ảnh qua các lần chuyển trang, kiểm tra đổi ngôn ngữ, ghim, phóng to, đọc tiếp và từ chối yêu cầu sai.

Cột `ms` đo từ khi giao diện yêu cầu một trang tới khung hình đầu sau khi ảnh đã tải. Đó là thời gian mở trang trong ứng dụng đang chạy. Tốc độ phụ thuộc tệp, máy, bộ nhớ đệm và mức phóng.
