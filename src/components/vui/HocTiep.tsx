import { ArrowRight, BookOpen, CalendarCheck, RotateCcw } from "lucide-react";
import { useMemo } from "react";

import { subjectName } from "../../lib/catalog";
import { t, t2 } from "../../lib/chu";
import { timChuong } from "../../lib/hoc";
import { goiYBuoi, loiHomNay } from "../../lib/on-hom-nay";
import type { AppData, ThiThang } from "../../lib/types";
import { diToi } from "../../lib/vui-bus";
import { TEN_CHANG, useDongHo } from "../../state/useDongHo";

export default function HocTiep({ data, ngay, ky, denHan, quaHan }: {
  data: AppData;
  ngay: string;
  ky?: ThiThang;
  denHan: number;
  quaHan: number;
}) {
  const dh = useDongHo();
  const { buoi, tiepTuc, canTruoc } = useMemo(
    () => goiYBuoi(data.hocSach, dh?.ma, ky),
    [data.hocSach, dh?.ma, ky],
  );
  const soLoi = useMemo(
    () => loiHomNay({ progress: data.progress, examResults: data.examResults }, ngay).length,
    [data.progress, data.examResults, ngay],
  );
  const chuong = buoi && timChuong(buoi.chuong);
  const ten = buoi?.loai === "on_chuong"
    ? t2("Ôn chương {so} · {ten}", { so: chuong?.so ?? "", ten: chuong?.vi ?? "" })
    : buoi?.muc[0]?.vi || buoi?.muc[0]?.ja;
  const nhan = tiepTuc ? t("Học tiếp") : t("Buổi tiếp theo");
  let lyDo = t("Theo thứ tự sách");
  if (dh && dh.ma === buoi?.ma) {
    lyDo = dh.hetHet ? t("Đã hết giờ") : t(TEN_CHANG[dh.chang] ?? "Học");
    if (!dh.chay && !dh.hetHet) lyDo += " · " + t("Tạm dừng");
  } else if (tiepTuc) {
    lyDo = t("Buổi đang học dở");
  } else if (ky && ky.mon === buoi?.mon) {
    const moc = ky.tu.slice(8, 10) + "/" + ky.tu.slice(5, 7);
    lyDo = ky.tu <= ngay
      ? t("Đang trong kỳ thi")
      : t2(ky.tu === ky.den ? "Thi {ngay}" : "Thi từ {ngay}", { ngay: moc });
  }

  return (
    <section className="vui-hoc" aria-label={t("Học và ôn hôm nay")}>
      <div className="vui-hoc-sach">
        <button type="button" className="vui-hoc-mo" onClick={() => diToi({ tab: "hocSach", buoi: buoi?.ma })}>
          <span className="vui-hoc-ic"><BookOpen size={21} /></span>
          <span className="vui-hoc-chu">
            <span className="vui-hoc-nhan">
              {buoi ? <>{nhan} · <span className="ja">{subjectName(buoi.mon)}</span> · {lyDo}</> : t("Đã xong tất cả buổi")}
            </span>
            <strong>{buoi ? `${buoi.ma} · ${ten ?? buoi.chuong}` : t("Xem lại các chương")}</strong>
          </span>
          <ArrowRight size={17} />
        </button>
        {canTruoc && !tiepTuc && (
          <button
            type="button" className="vui-hoc-truoc"
            onClick={() => diToi({ tab: "hocSach", buoi: canTruoc.ma })}
          >
            {t2("Ôn trước {ma}", { ma: canTruoc.ma })} · <span className="ja">{canTruoc.ten}</span>
          </button>
        )}
      </div>
      <button
        type="button" className="vui-hoc-on"
        onClick={() => diToi({ tab: "review", dang: "due" })}
      >
        <span className="vui-hoc-nhan"><CalendarCheck size={15} /> {t("Ôn đến hạn")}</span>
        <span><strong>{denHan}</strong> {t("câu")}</span>
        {!!quaHan && <small>{t2("{n} câu quá hạn", { n: quaHan })}</small>}
      </button>
      <button
        type="button" className="vui-hoc-on"
        onClick={() => diToi({ tab: "review", dang: "mistakes" })}
        disabled={!soLoi}
      >
        <span className="vui-hoc-nhan"><RotateCcw size={15} /> {t("Chữa lỗi hôm nay")}</span>
        <span><strong>{soLoi}</strong> {t("câu")}</span>
        <small>{soLoi ? t("Luyện thêm, giữ lịch ôn") : t("Chưa có câu sai")}</small>
      </button>
    </section>
  );
}
