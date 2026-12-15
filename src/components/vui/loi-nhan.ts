/** Lời nhắn của Volt: đổi theo ngày (băm chuỗi ngày), tử tế, có chút chơi chữ về điện. */
import { bamChuoi } from "../../lib/nhiem-vu";

export const LOI_NHAN: string[] = [
  "Điện trở có cao đến mấy thì dòng quyết tâm vẫn chạy qua được.",
  "Hôm nay chỉ cần thêm một chút điện áp: mở sách ra là đủ.",
  "Không hiểu ngay cũng không sao, cuộn cảm cũng cần thời gian mới có dòng.",
  "Học đều như tần số 50 Hz: nhỏ nhịp nhưng không bao giờ ngừng.",
  "Bài sai hôm nay là điểm cộng của ngày thi. Cứ sai cho hết đi.",
  "Máy biến áp không tạo ra năng lượng, nó chỉ đổi cách đưa đi. Việc học cũng vậy: đổi cách học đúng là đỡ mệt.",
  "Một buổi học xong là một mối nối chắc thêm trên đường dây.",
  "Quá tải thì cho nghỉ. Máy nào cũng có định mức, bạn cũng vậy.",
  "Công thức chỉ nhớ lâu khi bạn biết nó từ đâu ra. Cứ hỏi vì sao thêm một lần nữa.",
  "Đề thi tháng không phải ngưỡng cửa, nó là cái công tắc: bật lên là sáng.",
  "Hệ số công suất của việc học: ít lãng phí, nhiều ra kết quả. Hôm nay làm ít mà hiểu thật.",
  "Ba pha thì cân bằng mới đẹp: lý thuyết, bài tập, nghỉ ngơi, mỗi thứ một pha.",
  "Điện áp có thể sụt, ý chí thì đừng sụt theo.",
  "Mạch hở thì không có dòng. Mở sách ra là đóng mạch rồi đó.",
  "Một câu hiểu thật còn hơn mười câu chép đáp án.",
  "Cầu chì tồn tại là để bảo vệ máy. Hôm nay mệt thì cho mình nghỉ, không có gì xấu hổ.",
  "Sóng hài nhiều đến mấy cũng lọc được. Lo lắng cũng vậy: viết ra giấy rồi lọc bớt.",
  "Chậm mà chắc như dòng điện một chiều: không nhảy nhót nhưng đến nơi.",
  "Đừng so với người khác, hãy so với đường cong của mình hôm qua.",
  "Mỗi lần tự giải được một câu là một lần nạp đầy tụ điện.",
  "電験三種 không phải cuộc chạy nước rút. Là một mạch nối tiếp dài, mỗi ngày nối thêm một đoạn dây.",
  "Hiểu rồi mới nhớ, nhớ rồi mới nhanh, nhanh rồi mới đỗ. Thứ tự đó đừng đảo.",
  "Cứ coi mỗi bài sai là một lần đo thử. Có số liệu rồi mới chỉnh được.",
  "Bình tĩnh nhìn đề: đề thi nào cũng chỉ hỏi những điều bạn đã học một lần.",
  "Nối đất cho đầu óc: hít thở sâu, uống ngụm nước, rồi quay lại bài.",
  "Đèn đỏ ở đầu bài không có nghĩa là bạn dở. Chỉ là chưa tới chỗ đóng mạch.",
  "Học bổng là phần thưởng, còn hiểu bài mới là điện năng thật sự bạn mang về.",
  "Chuyện nhỏ: sạc điện thoại còn cần cả đêm, học xong cũng cần ngủ đủ.",
  "Dòng quyết tâm của bạn đang chạy, tôi chỉ là cái đèn báo thôi.",
  "Mỗi ngày đều học thì ngày thi chỉ là một ngày bình thường nữa.",
  "Công thức quên thì tra lại. Không có tiêu chuẩn nào bắt thợ điện thuộc lòng sổ tay.",
  "Nếu hôm nay chỉ làm được một việc nhỏ, hãy làm việc nhỏ đó thật tốt.",
  "Đo hai lần, cắt một lần. Đọc đề hai lần, chọn đáp án một lần.",
  "Hôm nay là ngày để điện sáng, ngày mai là ngày để điện sáng hơn.",
];

export function loiNhanCuaNgay(ngay: string): string {
  return LOI_NHAN[bamChuoi("volt|" + ngay) % LOI_NHAN.length]!;
}
