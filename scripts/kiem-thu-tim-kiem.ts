/**
 * Kiểm tra bộ lọc buổi học và tìm kiếm trên danh mục thật, không đọc sổ cá nhân.
 * Dùng esbuild --bundle --platform=node --format=cjs rồi chạy bằng Node.
 */
import assert from "node:assert/strict";
import { items } from "../src/lib/catalog";
import {
  expandQuery, haystackOf, highlight, matchesQuery, noAccent, prepareQuery, searchTextOf,
} from "../src/lib/vi";

async function kiemBuoi() {
  // hoc.ts nhập cả cầu nối nền tảng. Bài kiểm chỉ dùng dữ liệu tĩnh.
  Object.assign(globalThis, { window: {} });
  const { HOC, cauCuaBuoi, ganCuaCau } = await import("../src/lib/hoc");
  const hoc = HOC.buoi.filter((b) => b.loai === "hoc");
  const on = HOC.buoi.filter((b) => b.loai === "on_chuong");
  const daGap = new Set<string>();
  for (const b of hoc) {
    const ds = cauCuaBuoi(b.ma);
    assert.equal(ds.length, b.soDe, b.ma);
    assert.deepEqual(ds, items.filter((i) => HOC.gan[i.id]?.[2] === b.ma), b.ma);
    for (const item of ds) {
      assert.equal(item.subject, b.mon);
      assert.equal(ganCuaCau(item.id)?.muc.chuong, b.chuong);
      assert(!daGap.has(item.id), item.id);
      daGap.add(item.id);
    }
  }
  assert.equal(daGap.size, Object.keys(HOC.gan).length);
  assert.equal(hoc.filter(b => b.trangVi).length, 149);
  assert.deepEqual(hoc.find(b => b.ma === "H43")?.trangVi, [490,494]);
  assert.deepEqual(hoc.find(b => b.ma === "K25")?.trangVi, [247,261]);
  for (const b of on) assert.equal(cauCuaBuoi(b.ma).length, 0);
  assert.deepEqual(
    ["K04", "R01", "K45", "K46", "K47", "H43"].map((ma) => cauCuaBuoi(ma).length),
    [24, 32, 17, 7, 15, 0],
  );
  console.log(`Khớp ${hoc.length} buổi học, ${on.length} buổi ôn và ${daGap.size} câu có mã buổi.`);
}

function kiemTimKiem() {
  const boThu = [
    "", "  ", "may bien ap", "Máy biến áp", "変圧器", "tu dien", "tụ điện", "コンデンサ",
    "điện trở", "dien tro", "ĐIỆN", "R07下", " 問8 ", "電気機器", "zzzxxxx",
  ];
  for (const s of boThu) {
    const q = prepareQuery(s);
    const ketQua = items.filter((i) => matchesQuery(searchTextOf(i), q));
    const needle = s.trim();
    const terms = expandQuery(needle);
    // Đối chiếu với ba phép khớp trước khi có chỉ mục, kể cả thứ tự kết quả.
    const goc = items.filter((i) => {
      const text = haystackOf(i, "", "");
      return text.toLowerCase().includes(needle.toLowerCase())
        || noAccent(text).includes(noAccent(needle))
        || terms.some((term) => text.includes(term));
    });
    assert.deepEqual(ketQua, goc, s);
  }
  assert(highlight("コンデンサ", prepareQuery("tụ điện")).every((m) => m.hit));
  assert(highlight("Điện trở", prepareQuery("dien tro")).some((m) => m.hit && m.text === "Điện"));
  const item = items[0]!;
  const khong = searchTextOf(item);
  const note = { id: "n", text: "Ghi chú zxtest", createdAt: "", attachments: [] };
  const link = { id: "l", label: "Ôn lại zylink", url: "https://example.org/kiem-tra" };
  const cu = { notes: [note], links: [link] };
  const dau = searchTextOf(item, cu);
  assert.notEqual(dau, khong);
  assert.equal(searchTextOf(item, { ...cu }), dau);
  assert(matchesQuery(dau, "ghi chu zxtest"));
  assert(matchesQuery(dau, "ôn lại zylink"));
  assert(matchesQuery(dau, "example.org/kiem-tra"));
  const sua = { ...cu, notes: [{ ...note, text: "Đã sửa zqtest" }] };
  assert(!matchesQuery(searchTextOf(item, sua), "zxtest"));
  assert(matchesQuery(searchTextOf(item, sua), "da sua zqtest"));
  assert(!matchesQuery(searchTextOf(item, { ...sua, links: [] }), "zylink"));
  assert(!matchesQuery(searchTextOf(item), "zqtest"));
  console.log(`Đúng ${boThu.length} truy vấn trên ${items.length} bài, tô sáng và sửa/xóa ghi chú, link.`);
}

kiemBuoi().then(kiemTimKiem).catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
