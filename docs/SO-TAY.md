# Denken 3-shuu · Sổ tay 1.26.0-rieng.7

## Bắt đầu trong một buổi học

1. Vào **Học sách → Máy điện → K25 → Đọc song ngữ**. Nhập 256 rồi Enter ở bản Nhật. Chọn **Đối chiếu**. Biểu tượng mắt xích bật hoặc tắt cuộn đồng bộ. **⋯ → Căn lại hai bản** căn theo sách đang chọn. Bản Việt sẽ chuyển từ trang 252 sang 253 khi cuộn từ cường độ sáng xuống công thức độ rọi (6·7).
2. Kéo chọn chữ hoặc bấm biểu tượng **Khoanh vùng** để lấy hình hay công thức. Bấm **?** để lưu nhanh, **!** để đánh dấu quan trọng hoặc **Viết ghi chú** để nhập ngay. Có thể mở ghi chú từ cả hai sách. Dấu ở mốc gần nhất cần người học xác nhận. Dùng **Ghép đúng đoạn** rồi khoanh phần tương ứng để chỉnh.
3. **⋯ → Mở hai PDF bằng Chrome** yêu cầu Chrome mở hai sách ở cặp trang hiển thị. Nếu cần, hỏi Gemini trong Chrome và tự dán phần muốn giữ. Trình soạn giữ văn bản gốc, cho xem công thức LaTeX và nhận ảnh dán. Khi việc sao chép làm mất ký hiệu, hãy dùng ảnh gốc để kiểm tra.
4. Bấm **Sổ tay**, mở **Hôm qua** hoặc **Buổi trước**. Chọn ghi chú để trở về vùng đã lưu, bấm **Thử giải thích** nếu muốn tự nhớ lại. Đóng bảng để đọc tiếp hai sách tại nơi vừa tra. Mũi tên **←** ở đầu thanh công cụ đưa bạn về vị trí trước đó.
5. **Học sách → K01 → Ngoài đời và vì sao** có ảnh thật, sơ đồ chọn bộ phận, ba mức giải thích, dự đoán và so sánh hai tải, ba ý tự kiểm tra, Ví dụ 3 trang 37 và đề cũ. **Ôn nhanh · Tra từ** mở từ bảng dưới cùng. Lưu thẻ máy biến áp tùy ý.
6. Ở **Học sách → Lời thầy dặn**, bạn gặp Tú, Suzuki, Tanaka, Mori và Yamamoto. Chọn một người và đọc 12 lời của họ. Lưu lời thích, ghi cách mình đã thử, viết lại cho người sau. Lời của giáo viên thật có mục riêng. Mở trang này không tải sách. Khi đang đọc, nhân vật và lời dặn đều được ẩn.

## Giữ dữ liệu

- PDF gốc nằm ngoài ứng dụng. Trong Cài đặt của Denken, giữ đúng thư mục chứa 8 sách JP và VI. Các liên kết dùng số trang PDF, bắt đầu từ 1. Mốc tự động là gợi ý. Công thức (6·7) là ví dụ đã đối chiếu thủ công.
- Ghi chú, ảnh vùng, nhật ký và mốc riêng lưu trong `%APPDATA%\Denken 3-shuu\so-tay.json`. Tệp `so-tay.json.prev` là phiên bản liền trước. Tiến độ cũ vẫn ở `data.json`. Dùng **⋯ → Sao lưu và khôi phục** để xuất hoặc khôi phục riêng. Bản xuất này có các ảnh của ghi chú. ZIP sao lưu chung có thêm sổ tay khi đã tạo. Bản đồng bộ đám mây cũ không tự gửi sổ tay mới.
- Bản học mẫu là K01. K25 có phần ngắn về chiếu sáng. Các bài còn lại dùng trình đọc, mục lục, ghi chú chung và nội dung sẵn có. Danh sách mốc dùng trực tiếp các nhãn và vị trí của 8 PDF đang có trên máy. Cần đối chiếu lại khi dùng ấn bản khác.
- Gói ứng dụng này dành cho Windows x64. Bản đọc nhanh cũ vẫn có trong từng buổi. Dữ liệu mới không thay đổi PDF. Hai bản app dùng chung thư mục tiến độ, vì vậy đóng bản cũ trước khi mở bản mới.

## Tài liệu kỹ thuật

- Xem `src/components/sotay`, `electron/so-tay.ts` và `scripts/moc-song-ngu.py`. Trình tạo mốc dùng pypdfium2, chỉ cần chạy lại khi đổi sách.
- Chạy `npm run build` để kiểm tra và dựng. Kiểm tra cửa sổ trên dữ liệu tạm bằng `scripts/kiem-thu-so-tay.cjs` và `scripts/kiem-thu-cua-so.cjs` với biến `DENKEN_TEST_OUT` là thư mục thử tuyệt đối riêng và tham số `--user-data-dir` tách biệt. Có thể đặt `DENKEN_TEST_APP` tới `resources/app.asar` đã đóng gói.
- Hai ảnh K01 dùng nguyên bản của DMGualtieri (CC0) và Z22 (CC BY-SA 3.0). Xem đường dẫn và thông tin cấp phép tại [SOURCES.txt](../public/so-tay/SOURCES.txt).

## Các phép thử dành cho người phát triển

Sau khi dựng, chạy từng tệp bằng Electron với hồ sơ tạm riêng. Đặt cả biến môi trường DENKEN_USER_DATA và đối số --user-data-dir trỏ tới nơi thử. Không dùng thư mục đang học.

- **kiem-thu-khoi-dong.cjs** đo lần mở đầu, ba lần tải lại và một lần lỗi đọc dữ liệu. Kiểm tra khả năng thoát khỏi Sổ tay khi tệp hỏng.
- **kiem-thu-so-tay.cjs** kiểm tra cuộn hai chiều, ảnh vùng, công thức, bảng, khối mã, thẻ K01, các vai nghề nghiệp và nhật ký. Bản xuất nằm tại notebook.json trong thư mục thử.
- **kiem-thu-khoi-phuc.cjs** nhập bản xuất trên vào hồ sơ khác. Đặt DENKEN_TEST_IMPORT tới đường dẫn đầy đủ của notebook.json. Xem result-khoi-phuc.txt.
- **kiem-thu-lien-ket.cjs** kiểm tra R06, ranh giới K01/K02 và Sổ lỗi. Việc thiếu sách được giả lập trong hồ sơ thử.
- **kiem-thu-chrome.cjs** kiểm tra hai URL sách trong một Chrome riêng với hồ sơ tạm. Không đăng nhập hay gửi tin nhắn.
- **do-toc-do-so-tay.ts** đo 80.000 phép đối chiếu trong bốn môn và kiểm tra vị trí không đi lùi. Dùng esbuild với tùy chọn --bundle --platform=node để chạy bằng Node.
