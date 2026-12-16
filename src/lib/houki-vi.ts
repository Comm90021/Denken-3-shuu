import type { BuoiHoc } from "./hoc-types";

// Đối chiếu mục và trang PDF của HOUKI_VI (746 trang) với HOUKI_JP (734 trang).
// Từ 2-20 bản Việt dàn trang khác. Các buổi tách giữa một mục chỉ có mốc gần đúng.
const moc: Record<string, [number,number]> = {
  H01:[17,24], H02:[25,35], H03:[36,45], H04:[46,50], H05:[57,67],
  H06:[68,81], H07:[82,94], H08:[95,100], H09:[101,110], H10:[111,115],
  H11:[116,121], H12:[122,125], H13:[136,148], H14:[149,160], H15:[161,174],
  H16:[175,184], H17:[185,192], H18:[193,208], H19:[209,219], H20:[220,225],
  H21:[226,237], H22:[238,247], H23:[248,255], H24:[256,268], H25:[269,281],
  H26:[282,291], H27:[292,299], H28:[302,313], H29:[314,319], H30:[320,336],
  H31:[337,347], H32:[348,352], H33:[353,366], H34:[367,379], H35:[380,394],
  H36:[395,411], H37:[412,420], H38:[421,425], H39:[426,432], H40:[447,464],
  H41:[465,475], H42:[476,489], H43:[490,494], H44:[495,505],
};
const chiaMuc = new Set(["H03","H04","H11","H12","H26","H27","H37","H38","H39","H44"]);
export function doiChieuHouki(b: BuoiHoc): BuoiHoc {
  const trangVi = moc[b.ma];
  if (b.mon !== "houki" || b.trangVi || !trangVi) return b;
  return {...b, trangVi, trangViUoc: chiaMuc.has(b.ma)};
}
