import { t } from "../../lib/chu";
import type { BaiTinh } from "../../lib/phieu";

/**
 * buoc() viết “Tên bước. Biểu thức = kết quả.”. Chỉ đưa tên ở lần bấm
 * đầu, rồi lần lượt mở phép tính, chừa kết quả cho người học tự tính.
 * Với câu không theo mẫu, không dùng nguyên văn làm gợi ý.
 */
export function cacGoiY(bai: BaiTinh): string[] {
  const cacBuoc = bai.loiGiai.buoc;
  if (!cacBuoc.length) return [];
  const dau = cacBuoc[0]!;
  const tach = dau.indexOf(". ");
  const huong = tach > 0 ? dau.slice(0, tach)
    : bai.dang.id === "KIKAI-3-1.suc_dien_dong"
      ? t("Xác định số nhánh song song theo kiểu dây quấn")
      : bai.dang.ten;
  const goiY = [huong];
  for (const [i, buoc] of cacBuoc.entries()) {
    const ngan = buoc.indexOf(". ");
    const bang = buoc.lastIndexOf(" = ");
    if (ngan < 1 || bang <= ngan + 2) continue;
    const ten = buoc.slice(0, ngan);
    let tinh = buoc.slice(ngan + 2, bang);
    // Bài đổi cơ số đã có đáp án nhị phân trước dấu bằng cuối.
    tinh = tinh.replace(/ = \([01]+\)2$/, "");
    // Nối Y thì dòng dây bằng dòng pha. Chỉ nhắc quan hệ, tránh in thẳng đáp số.
    if (/^Id = [\d.e+\-]+$/i.test(tinh)) tinh = "Id = Ip";
    goiY.push((i ? ten + ". " : "") + tinh);
  }
  return goiY;
}

export default function LoiGiaiBuoc({ bai }: { bai: BaiTinh }) {
  return (
    <ol className="lt-buoc">
      {bai.loiGiai.buoc.length === 0 && <li>{t("Chưa có lời giải từng bước.")}</li>}
      {bai.loiGiai.buoc.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ol>
  );
}
