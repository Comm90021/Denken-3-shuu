import assert from "node:assert/strict";
import { describe, test } from "node:test";
import rawAnchors from "./anchors.json";
import { day, emptyData, labelFor, matchSpot, parseData, type Lang, type Note, type Pair, type Spot } from "./model";

import khung from "../../data/de-thi-khung.json";
import link from "../../data/de-thi-link.json";
import { items } from "../../lib/catalog";
import type { Doan } from "./de-cu";
import { cham, congNgay, denHan, khoa, laThe, lichCua } from "./on-ghi-chu";

type Row = [key: string, p: number, y: number, q: number, z: number, verified: boolean];
type Book = { size: [number, number]; count: [number, number]; pairs: Row[] };

const anchors = rawAnchors as unknown as Record<string, Book>;
const LANGS: readonly Lang[] = ["jp", "vi"];

function bookOf(name: string): Book {
  const book = anchors[name];
  assert.ok(book, `anchors.json thiếu ${name}`);
  return book;
}

function pairsOf(name: string): Pair[] {
  return bookOf(name).pairs.map(([key, p, y, q, z, verified]) => ({
    book: name,
    label: labelFor(key),
    jp: { page: p, y },
    vi: { page: q, y: z },
    verified,
  }));
}

const other = (lang: Lang): Lang => (lang === "jp" ? "vi" : "jp");
const position = (spot: Spot) => spot.page + spot.y;

function targetCount(name: string, from: Lang): number {
  const [jp, vi] = bookOf(name).count;
  return from === "jp" ? vi : jp;
}

function near(actual: number | undefined, expected: number, message = "", tolerance = 1e-6) {
  assert.ok(
    actual !== undefined && Math.abs(actual - expected) <= tolerance,
    `${message} nhận ${actual}, cần ${expected} ± ${tolerance}`,
  );
}

const KIKAI = pairsOf("KIKAI");
const kikai = (from: Lang, at: Spot, pairs: Pair[] = KIKAI) => matchSpot(from, at, pairs, targetCount("KIKAI", from));

function makePair(label: string, jp: Spot, vi: Spot, verified = true): Pair {
  return { book: "KIKAI", label, jp, vi, verified };
}

/* ---------- Dữ liệu mốc thật ---------- */

describe("anchors.json", () => {
  test("có đủ bốn môn, mỗi môn có mốc", () => {
    assert.deepEqual(Object.keys(anchors).sort(), ["DENRYOKU", "HOUKI", "KIKAI", "RIRON"]);
    for (const [name, book] of Object.entries(anchors)) assert.ok(book.pairs.length > 0, name);
  });

  test("mọi mốc đúng cấu trúc, nằm trong sách và có tên hiển thị", () => {
    for (const [name, book] of Object.entries(anchors)) {
      const [jpCount, viCount] = book.count;
      const seen = new Set<string>();
      for (const row of book.pairs) {
        const [key, p, y, q, z, verified] = row;
        const where = `${name} ${key}`;
        assert.equal(row.length, 6, where);
        assert.ok(!seen.has(key), `${where} bị lặp`);
        seen.add(key);
        assert.notEqual(labelFor(key), key, `${where} chưa có tên hiển thị`);
        assert.ok(Number.isInteger(p) && p >= 1 && p <= jpCount, `${where}: trang Nhật ${p}`);
        assert.ok(Number.isInteger(q) && q >= 1 && q <= viCount, `${where}: trang Việt ${q}`);
        assert.ok(y >= 0 && y < 1 && z >= 0 && z < 1, `${where}: tọa độ ngoài trang`);
        assert.equal(typeof verified, "boolean", where);
      }
    }
  });

  test("mốc tăng dần ở cả hai bản", () => {
    for (const name of Object.keys(anchors)) {
      const pairs = pairsOf(name);
      pairs.forEach((pair, i) => {
        const prev = pairs[i - 1];
        if (!prev) return;
        for (const lang of LANGS) {
          assert.ok(
            position(pair[lang]) > position(prev[lang]),
            `${name} ${lang}: ${prev.label} phải đứng trước ${pair.label}`,
          );
        }
      });
    }
  });

  test("các mốc KIKAI đã xác nhận giữ đúng tọa độ", () => {
    assert.deepEqual(
      bookOf("KIKAI").pairs.filter((row) => row[5]),
      [
        ["F1·5", 32, 0.39, 32, 0.39, true],
        ["V1", 35, 0.442, 35, 0.442, true],
        ["V2", 36, 0.727, 36, 0.74, true],
        ["L2", 37, 0.058, 37, 0.059, true],
        ["V3", 37, 0.294, 37, 0.276, true],
        ["L3", 37, 0.732, 37, 0.717, true],
        ["§1-2", 37, 0.871, 37, 0.836, true],
        ["§6-4", 255, 0.464, 252, 0.06, true],
        ["H6·22", 256, 0.237, 252, 0.669, true],
        ["F6·5", 256, 0.371, 252, 0.809, true],
        ["F6·6", 256, 0.424, 252, 0.864, true],
        ["H6·23", 256, 0.579, 253, 0.185, true],
        ["F6·7", 256, 0.712, 253, 0.323, true],
        ["H6·24", 256, 0.875, 253, 0.491, true],
        ["F6·8", 256, 0.932, 253, 0.552, true],
        ["F6·9", 257, 0.139, 253, 0.681, true],
        ["H6·25", 257, 0.358, 253, 0.901, true],
      ],
    );
  });
});

describe("labelFor", () => {
  test("đổi mã thành tên tiếng Việt", () => {
    const cases: [string, string][] = [
      ["F6·5", "Công thức (6·5)"],
      ["V3", "Ví dụ 3"],
      ["L3", "Lời giải ví dụ 3"],
      ["H6·22", "Hình 6·22"],
      ["B2·1", "Bảng 2·1"],
      ["§6-4", "Mục 6-4"],
    ];
    for (const [key, label] of cases) assert.equal(labelFor(key), label);
  });

  test("giữ nguyên tên không phải mã", () => {
    for (const key of ["", "Mốc tự ghép", "F", "X1·1", "Hình"]) assert.equal(labelFor(key), key);
  });
});

/* ---------- Đối chiếu trên dữ liệu thật ---------- */

describe("matchSpot với mốc trong sách", () => {
  test("mốc đã xác nhận khớp chính xác theo cả hai chiều", () => {
    for (const from of LANGS) {
      const to = other(from);
      for (const pair of KIKAI.filter((p) => p.verified)) {
        const result = kikai(from, pair[from]);
        assert.equal(result.exact, true, `${from} ${pair.label}`);
        assert.equal(result.near, pair, `${from} ${pair.label}`);
        assert.equal(result.spot.page, pair[to].page, `${from} ${pair.label}`);
        near(result.spot.y, pair[to].y, `${from} ${pair.label}`);
      }
    }
  });

  test("mốc tự dò tới đúng chỗ nhưng không bao giờ được báo là chính xác", () => {
    for (const name of Object.keys(anchors)) {
      const pairs = pairsOf(name);
      for (const from of LANGS) {
        const to = other(from);
        const count = targetCount(name, from);
        for (const pair of pairs) {
          if (pair.verified) continue;
          const where = `${name} ${from} ${pair.label}`;
          const result = matchSpot(from, pair[from], pairs, count);
          assert.equal(result.exact, false, where);
          assert.equal(result.near, pair, where);
          near(position(result.spot), position(pair[to]), where);
        }
      }
    }
  });

  test("đọc tiến ở bản này thì bản kia không bao giờ lùi", () => {
    for (const name of Object.keys(anchors)) {
      const pairs = pairsOf(name);
      for (const from of LANGS) {
        const count = targetCount(name, from);
        let last = 0;
        pairs.forEach((pair, i) => {
          const next = pairs[i + 1];
          const start = position(pair[from]);
          const middle = next ? (start + position(next[from])) / 2 : start + 0.01;
          const page = Math.floor(middle);
          for (const at of [pair[from], { page, y: middle - page }]) {
            const there = position(matchSpot(from, at, pairs, count).spot);
            assert.ok(there >= last - 1e-9, `${name} ${from} quanh ${pair.label}: ${there} lùi so với ${last}`);
            last = there;
          }
        });
      }
    }
  });
});

describe("KIKAI JP 256-257 và VI 252-253", () => {
  test("trang Nhật 256 vắt qua hai trang Việt 252 và 253", () => {
    const before = kikai("jp", { page: 256, y: 0.48 });
    assert.equal(before.exact, false);
    assert.equal(before.near?.label, "Công thức (6·6)");
    assert.equal(before.spot.page, 252);
    near(before.spot.y, 0.98, "trước chỗ sang trang", 0.001);

    const after = kikai("jp", { page: 256, y: 0.52 });
    assert.equal(after.exact, false);
    assert.equal(after.near?.label, "Hình 6·23");
    assert.equal(after.spot.page, 253);
    near(after.spot.y, 0.0628, "sau chỗ sang trang", 0.001);
  });

  test("hai trang Việt 252 và 253 cùng quay về trang Nhật 256", () => {
    const before = kikai("vi", { page: 252, y: 0.95 });
    assert.equal(before.spot.page, 256);
    near(before.spot.y, 0.4655, "VI 252", 0.001);

    const after = kikai("vi", { page: 253, y: 0.05 });
    assert.equal(after.spot.page, 256);
    near(after.spot.y, 0.5138, "VI 253", 0.001);
  });

  test("trang Việt 253 vắt qua hai trang Nhật 256 và 257", () => {
    assert.equal(kikai("vi", { page: 253, y: 0.59 }).spot.page, 256);
    assert.equal(kikai("vi", { page: 253, y: 0.6 }).spot.page, 257);
    assert.equal(kikai("jp", { page: 256, y: 0.98 }).spot.page, 253);
    assert.equal(kikai("jp", { page: 257, y: 0.05 }).spot.page, 253);
  });

  test("đi rồi về trở lại chỗ cũ", () => {
    for (const from of LANGS) {
      const places: Spot[] =
        from === "jp"
          ? [{ page: 256, y: 0.48 }, { page: 256, y: 0.52 }, { page: 256, y: 0.98 }, { page: 257, y: 0.05 }]
          : [{ page: 252, y: 0.95 }, { page: 253, y: 0.05 }, { page: 253, y: 0.6 }];
      for (const at of places) {
        const back = kikai(other(from), kikai(from, at).spot).spot;
        near(position(back), position(at), `${from} ${at.page} ${at.y}`);
      }
    }
  });
});

describe("K01 trang 37", () => {
  test("Ví dụ 3 khớp giữa 0.294 và 0.276", () => {
    const vi = kikai("jp", { page: 37, y: 0.294 });
    assert.equal(vi.near?.label, "Ví dụ 3");
    assert.deepEqual(vi.spot, { page: 37, y: 0.276 });
    const jp = kikai("vi", { page: 37, y: 0.276 });
    assert.equal(jp.near?.label, "Ví dụ 3");
    assert.deepEqual(jp.spot, { page: 37, y: 0.294 });
  });

  test("chỉ báo chính xác khi còn sát mốc", () => {
    for (const from of LANGS) {
      const y = from === "jp" ? 0.294 : 0.276;
      for (const sign of [-1, 1]) {
        assert.equal(kikai(from, { page: 37, y: y + sign * 0.011 }).exact, true, `${from} trong ngưỡng`);
        const outside = kikai(from, { page: 37, y: y + sign * 0.013 });
        assert.equal(outside.exact, false, `${from} ngoài ngưỡng`);
        assert.equal(outside.near?.label, "Ví dụ 3");
      }
    }
  });

  test("hai phía ranh giới K01 và Mục 1-2 không lẫn sang nhau", () => {
    const heading = { jp: 0.871, vi: 0.836 };
    for (const from of LANGS) {
      const to = other(from);
      const above = kikai(from, { page: 37, y: heading[from] - 0.03 });
      const below = kikai(from, { page: 37, y: heading[from] + 0.03 });
      assert.equal(above.exact, false);
      assert.equal(below.exact, false);
      assert.equal(above.spot.page, 37);
      assert.equal(below.spot.page, 37);
      assert.ok(above.spot.y < heading[to], `${from}: phần trên phải ở trước Mục 1-2`);
      assert.ok(below.spot.y > heading[to], `${from}: phần dưới phải ở sau Mục 1-2`);
    }
  });
});

/* ---------- Vùng công thức ---------- */

describe("tô vùng công thức", () => {
  test("chọn công thức (6·5) thì tô đúng khung bên kia, cả hai chiều", () => {
    const pair = KIKAI.find((p) => p.label === "Công thức (6·5)");
    assert.ok(pair);
    for (const from of LANGS) {
      const result = kikai(from, { page: pair[from].page, x: 0.3, w: 0.4, y: pair[from].y - 0.02, h: 0.04 });
      const target: Spot = pair[other(from)];
      assert.equal(result.exact, true);
      assert.equal(result.near, pair);
      assert.equal(result.spot.page, target.page);
      const { x, y, w, h } = result.spot;
      assert.ok(x !== undefined && w !== undefined && h !== undefined, "phải có khung");
      assert.ok(x >= 0 && w > 0 && x + w <= 1 && h > 0);
      near(y + h / 2, target.y, "tâm khung");
    }
  });

  test("vùng chứa hai công thức hoặc quá cao thì không đoán", () => {
    for (const at of [
      { page: 256, x: 0.3, w: 0.4, y: 0.36, h: 0.08 },
      { page: 256, x: 0.3, w: 0.4, y: 0.3, h: 0.2 },
    ]) {
      const result = kikai("jp", at);
      assert.equal(result.exact, false);
      assert.equal(result.spot.h, undefined);
    }
  });

  test("công thức tự dò không được tô như đã xác nhận", () => {
    const result = kikai("jp", { page: 255, x: 0.3, w: 0.4, y: 0.5635, h: 0.04 });
    assert.equal(result.near?.label, "Công thức (6·3)");
    assert.equal(result.exact, false);
    assert.equal(result.spot.w, undefined);
  });

  test("hình đã xác nhận không bị tô thành công thức", () => {
    const result = kikai("jp", { page: 256, x: 0.3, w: 0.4, y: 0.217, h: 0.04 });
    assert.equal(result.near?.label, "Hình 6·22");
    assert.equal(result.exact, true);
    assert.equal(result.spot.w, undefined);
  });

  test("khung ở sát đáy trang không tràn ra ngoài", () => {
    const pair = makePair("Công thức (9·9)", { page: 5, y: 0.5 }, { page: 6, y: 0.995 });
    const { spot } = matchSpot("jp", { page: 5, x: 0.3, w: 0.4, y: 0.48, h: 0.04 }, [pair], 10);
    assert.equal(spot.page, 6);
    assert.ok(spot.h !== undefined && spot.y + spot.h <= 1 + 1e-9);
  });
});

/* ---------- Không báo chính xác nhầm ---------- */

describe("không báo chính xác nhầm", () => {
  test("hai mốc sát nhau dẫn tới hai nơi khác nhau", () => {
    const pairs = [
      makePair("Hình A", { page: 10, y: 0.5 }, { page: 10, y: 0.5 }),
      makePair("Hình B", { page: 10, y: 0.501 }, { page: 12, y: 0.3 }),
    ];
    assert.equal(matchSpot("jp", { page: 10, y: 0.5005 }, pairs, 20).exact, false);
  });

  test("cùng độ cao nhưng khác trang", () => {
    const pairs = [makePair("Hình A", { page: 10, y: 0.5 }, { page: 10, y: 0.5 })];
    assert.equal(matchSpot("jp", { page: 11, y: 0.5 }, pairs, 20).exact, false);
  });

  test("vùng chọn không chạm khung tự ghép có tên Công thức", () => {
    const pair = makePair(
      "Công thức ghi tay",
      { page: 10, x: 0.22, y: 0.4, w: 0.1, h: 0.05 },
      { page: 12, x: 0.22, y: 0.6, w: 0.1, h: 0.05 },
    );
    const result = matchSpot("jp", { page: 10, x: 0.7, y: 0.4, w: 0.08, h: 0.05 }, [pair], 20);
    assert.equal(result.exact, false);
  });

  test("mốc cách hơn một trang không được nêu tên", () => {
    const pairs = [makePair("Hình A", { page: 10, y: 0.5 }, { page: 12, y: 0.5 })];
    const result = matchSpot("jp", { page: 15, y: 0.5 }, pairs, 30);
    assert.equal(result.near, undefined);
    assert.equal(result.exact, false);
    assert.equal(result.spot.page, 17);
  });

  test("không có mốc thì giữ vị trí, và không vượt quá số trang", () => {
    const same = matchSpot("jp", { page: 7, y: 0.25 }, [], 20);
    assert.equal(same.exact, false);
    assert.equal(same.near, undefined);
    near(position(same.spot), 7.25);
    assert.equal(matchSpot("jp", { page: 30, y: 0.5 }, [], 20).spot.page, 20);

    const outside = [makePair("Hình A", { page: 7, y: 0.25 }, { page: 25, y: 0.5 })];
    const result = matchSpot("jp", { page: 7, y: 0.25 }, outside, 20);
    assert.equal(result.exact, false);
    assert.ok(result.spot.page <= 20);
  });
});

/* ---------- Mốc tự ghép ---------- */

describe("mốc tự ghép và hoàn tác", () => {
  const manual = makePair(
    "Mốc tự ghép",
    { page: 256, x: 0.1, y: 0.6, w: 0.3, h: 0.08 },
    { page: 253, x: 0.15, y: 0.2, w: 0.3, h: 0.08 },
  );
  const inside: Record<Lang, Spot> = {
    jp: { page: 256, x: 0.25, y: 0.61, w: 0.1, h: 0.04 },
    vi: { page: 253, x: 0.25, y: 0.22, w: 0.1, h: 0.04 },
  };

  test("chọn trong khung đã ghép thì ra đúng khung bên kia", () => {
    const pairs = [manual, ...KIKAI];
    for (const from of LANGS) {
      const target = manual[other(from)];
      const result = kikai(from, inside[from], pairs);
      assert.equal(result.exact, true, from);
      assert.equal(result.near, manual, from);
      assert.deepEqual(result.spot, target);
      assert.notEqual(result.spot, target, "phải trả về bản sao");
    }
  });

  test("chọn ngoài khung theo chiều ngang thì không dùng mốc tự ghép", () => {
    const result = kikai("jp", { page: 256, x: 0.6, y: 0.61, w: 0.1, h: 0.04 }, [manual, ...KIKAI]);
    assert.equal(result.exact, false);
    assert.equal(result.spot.w, undefined);
  });

  test("khung nhỏ nằm trong khung lớn được ưu tiên", () => {
    const outer = makePair(
      "Cả đoạn",
      { page: 256, x: 0.05, y: 0.55, w: 0.9, h: 0.2 },
      { page: 253, x: 0.05, y: 0.15, w: 0.9, h: 0.2 },
    );
    for (const pairs of [[outer, manual], [manual, outer]]) {
      assert.equal(kikai("jp", inside.jp, pairs).near, manual);
    }
  });

  test("bỏ mốc vừa ghép thì mọi kết quả trở lại như trước", () => {
    for (const from of LANGS) {
      const before = kikai(from, inside[from]);
      assert.equal(before.exact, false);
      const added = [manual, ...KIKAI];
      assert.notDeepEqual(kikai(from, inside[from], added), before);
      assert.deepEqual(kikai(from, inside[from], added.filter((p) => p !== manual)), before);
    }
  });

  test("mốc tự ghép thắng mốc tự dò mâu thuẫn, hoàn tác thì trả lại", () => {
    const auto = makePair("Hình 1·1", { page: 10, y: 0.5 }, { page: 10, y: 0.5 }, false);
    const mine = makePair("Của tôi", { page: 10, y: 0.5 }, { page: 12, y: 0.5 });
    const at: Spot = { page: 10, y: 0.5 };
    const chosen = matchSpot("jp", at, [mine, auto], 20);
    assert.equal(chosen.exact, true);
    assert.equal(chosen.near, mine);
    assert.equal(chosen.spot.page, 12);
    const undone = matchSpot("jp", at, [mine, auto].filter((p) => p !== mine), 20);
    assert.equal(undone.exact, false);
    assert.equal(undone.near, auto);
    assert.equal(undone.spot.page, 10);
  });

  test("đối chiếu không làm thay đổi dữ liệu đầu vào", () => {
    const pairs = [manual, ...KIKAI];
    const copy = structuredClone(pairs);
    const at = { ...inside.jp };
    kikai("jp", at, pairs);
    assert.deepEqual(pairs, copy);
    assert.deepEqual(at, inside.jp);
  });
});

/* ---------- Đọc sổ tay ---------- */

const PNG = "data:image/png;base64,iVBORw0KGgo=";

function makeNote(change: Partial<Note> = {}): Note {
  return {
    id: "n1",
    ma: "K01",
    book: "KIKAI",
    title: "Quy đổi về sơ cấp",
    quote: "変圧器の等価回路",
    thought: "Vì sao nhân với a²?\nXem lại Ví dụ 3.",
    answer: "",
    mine: "Giữ nguyên công suất",
    source: "KIKAI tr. 37",
    mark: "?",
    ask: true,
    star: false,
    created: "2026-12-25T01:02:03.000Z",
    updated: "2026-12-25T01:02:03.000Z",
    images: [PNG],
    confidence: "vừa",
    errorId: "loi-1",
    jp: { page: 37, y: 0.25, x: 0.125, w: 0.5, h: 0.25, stamp: "jp-1" },
    vi: { page: 37, y: 0.276 },
    linked: true,
    origin: "jp",
    ...change,
  };
}

const makeFile = (change: Record<string, unknown> = {}) =>
  JSON.stringify({ version: 1, notes: [], journal: {}, pairs: [], ...change });
const withNote = (change: Record<string, unknown>) => makeFile({ notes: [{ ...makeNote(), ...change }] });
const INVALID = /Sổ tay không hợp lệ/;

describe("parseData", () => {
  test("chuỗi rỗng là sổ mới, mỗi lần một đối tượng riêng", () => {
    assert.deepEqual(parseData(""), { version: 1, notes: [], journal: {}, pairs: [] });
    const first = emptyData();
    first.journal.a = "b";
    assert.deepEqual(emptyData().journal, {});
  });

  test("giữ nguyên ghi chú, ảnh, nhật ký và mốc khi lưu rồi mở lại", () => {
    const data = {
      version: 1 as const,
      notes: [makeNote(), makeNote({ id: "n2", mark: "✓", origin: "vi", images: [], book: "RIRON" })],
      journal: { last: "{\"ma\":\"K01\"}", "pin:K01": "Học lại trước khi ngủ" },
      pairs: [makePair("Mốc tự ghép", { page: 37, y: 0.25 }, { page: 37, y: 0.5 })],
    };
    assert.deepEqual(parseData(JSON.stringify(data)), data);
    assert.deepEqual(parseData("\uFEFF" + JSON.stringify(data)), data);
  });

  test("nhận các loại ảnh an toàn", () => {
    const images = ["png", "jpeg", "webp", "gif"].map((type) => `data:image/${type};base64,AAAA`);
    assert.deepEqual(parseData(withNote({ images })).notes[0]?.images, images);
  });

  test("từ chối ảnh không an toàn hoặc bị hỏng", () => {
    for (const image of [
      "data:image/svg+xml;base64,PHN2Zz4=",
      "data:text/html;base64,PGI+",
      "https://example.com/a.png",
      "javascript:alert(1)",
      "data:image/png;base64,",
      "data:image/png;base64,AAA",
      "data:image/png;base64,AA=A",
      "data:image/png;base64,A===",
      "data:image/png;base64,AAA\"",
      PNG + "\" onerror=\"alert(1)",
      "",
      null,
      42,
    ]) {
      assert.throws(() => parseData(withNote({ images: [image] })), INVALID, String(image));
    }
  });

  test("bỏ ký tự điều khiển nhưng giữ chữ, tab và xuống dòng", () => {
    const note = parseData(withNote({ quote: "a\u0000b\u0007\tc\nd\u000Ce 変" })).notes[0];
    assert.equal(note?.quote, "ab\tc\nd\ne 変");
  });

  test("bỏ trường lạ, không bắt buộc errorId", () => {
    const { errorId: _errorId, ...plain } = makeNote();
    const note = parseData(makeFile({ notes: [{ ...plain, extra: "x" }] })).notes[0];
    assert.deepEqual(note, plain);
  });

  test("từ chối nội dung không phải JSON", () => {
    for (const text of ["{", " ", "abc", makeFile().slice(0, -1)]) assert.throws(() => parseData(text), /JSON/);
  });

  test("từ chối tệp sai cấu trúc", () => {
    for (const text of [
      "null",
      "[]",
      "1",
      "{}",
      makeFile({ version: 2 }),
      makeFile({ version: "1" }),
      makeFile({ notes: null }),
      makeFile({ notes: {} }),
      makeFile({ notes: [null] }),
      makeFile({ journal: [] }),
      makeFile({ journal: { a: 1 } }),
      makeFile({ journal: { " ": "x" } }),
      '{"version":1,"notes":[],"journal":{"__proto__":"x"},"pairs":[]}',
      makeFile({ pairs: undefined }),
      makeFile({ pairs: [{}] }),
    ]) {
      assert.throws(() => parseData(text), INVALID, text);
    }
  });

  test("từ chối ghi chú sai và ghi chú trùng mã", () => {
    const changes: Record<string, unknown>[] = [
      { id: " " },
      { id: 1 },
      { book: "TOAN" },
      { title: null },
      { mark: "x" },
      { ask: "true" },
      { star: 1 },
      { linked: undefined },
      { origin: "en" },
      { images: PNG },
      { created: "hôm qua" },
      { created: "2026-02-30" },
      { updated: "2026-13-01" },
      { updated: "2026-12-25T25:00:00Z" },
      { errorId: 5 },
    ];
    for (const change of changes) {
      assert.throws(() => parseData(withNote(change)), INVALID, JSON.stringify(change));
    }
    assert.throws(() => parseData(makeFile({ notes: [makeNote(), makeNote()] })), INVALID);
  });

  test("từ chối vị trí ngoài sách, trong ghi chú lẫn mốc", () => {
    const good = { page: 1, y: 0.5 };
    for (const bad of [
      null,
      [],
      { page: 0, y: 0.5 },
      { page: 1.5, y: 0.5 },
      { page: "1", y: 0.5 },
      { page: 10001, y: 0.5 },
      { page: 1 },
      { page: 1, y: null },
      { page: 1, y: -0.1 },
      { page: 1, y: 1.1 },
      { page: 1, y: 0.5, x: "0" },
      { page: 1, y: 0.5, stamp: 7 },
    ]) {
      const why = JSON.stringify(bad);
      for (const lang of LANGS) {
        assert.throws(() => parseData(withNote({ [lang]: bad })), INVALID, why);
        const pair = { book: "KIKAI", label: "", jp: good, vi: good, verified: true, [lang]: bad };
        assert.throws(() => parseData(makeFile({ pairs: [pair] })), INVALID, why);
      }
    }
    const pair = { book: "KIKAI", label: "", jp: good, vi: good, verified: "true" };
    assert.throws(() => parseData(makeFile({ pairs: [pair] })), INVALID);
  });

  test("sai số nhỏ ở mép trang được thu về trong trang", () => {
    const spot = parseData(withNote({ jp: { page: 1, x: -0.01, y: 0.75, w: 1.01, h: 0.5 } })).notes[0]?.jp;
    assert.deepEqual(spot, { page: 1, x: 0, y: 0.75, w: 1, h: 0.25 });
  });
});

/* ---------- Ngày địa phương ---------- */

describe("day", () => {
  test("dùng ngày theo giờ máy ở cả đầu và cuối ngày", () => {
    assert.equal(day(new Date(2026, 0, 2, 0, 15).toISOString()), "2026-01-02");
    assert.equal(day(new Date(2026, 0, 2, 23, 45).toISOString()), "2026-01-02");
    assert.equal(day(new Date(2026, 11, 31, 23, 59).toISOString()), "2026-12-31");
  });

  test("ngày không kèm giờ giữ nguyên ở mọi múi giờ", () => {
    assert.equal(day("2026-12-25"), "2026-12-25");
    assert.equal(day("2028-02-29"), "2028-02-29");
  });

  test("bỏ trống là hôm nay", () => {
    const local = () => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    };
    // Lấy hai lần để không hỏng khi chạy đúng nửa đêm.
    const before = local();
    const actual = day();
    assert.ok([before, local()].includes(actual), actual);
  });

  test("ngày sai trả về chuỗi rỗng", () => {
    for (const bad of ["", "hôm qua", "2026-13-01", "2026-02-30"]) assert.equal(day(bad), "", bad);
  });
});

describe("lịch ôn ghi chú", () => {
  const note = (over: Partial<Note> = {}): Note => ({
    id: "a", ma: "K25", book: "KIKAI", title: "t", quote: "q", thought: "", answer: "", mine: "", source: "", mark: "?", ask: false, star: false,
    created: "2026-12-25", updated: "2026-12-25", images: [], confidence: "", jp: { page: 1, y: 0 }, vi: { page: 1, y: 0 }, linked: false, origin: "jp", ...over,
  });
  test("cộng ngày qua tháng, năm và năm nhuận", () => {
    assert.equal(congNgay("2026-12-31", 1), "2027-01-01");
    assert.equal(congNgay("2028-02-28", 1), "2028-02-29");
  });
  test("nhớ thì giãn dần, mang máng thì gần lại, quên thì về đầu", () => {
    let l = { den: "2027-01-01", buoc: 0 };
    const nghi: string[] = [];
    for (let i = 0; i < 8; i++) { l = cham(l, "nho", "2027-01-01"); nghi.push(l.den); }
    assert.deepEqual(nghi.slice(0, 3), ["2027-01-03", "2027-01-06", "2027-01-13"]);
    assert.equal(l.buoc, 6);
    assert.ok(nghi.every((d, i) => !i || d >= nghi[i - 1]!));
    assert.ok(cham(l, "tam", "2027-01-01").den < l.den);
    assert.deepEqual(cham(l, "quen", "2027-01-01"), { den: "2027-01-02", buoc: 0 });
  });
  test("vết tô vàng không thành thẻ, lịch hỏng thì hỏi từ hôm sau", () => {
    assert.equal(laThe(note({ mark: "•" })), false);
    assert.equal(laThe(note({ mark: "•", mine: "x" })), true);
    for (const v of ["", "{", "null", '{"den":"x","buoc":1}', '{"den":"2020-01-01","buoc":99}'])
      assert.deepEqual(lichCua({ [khoa("a")]: v }, note()), { den: "2026-12-26", buoc: 0 }, v);
  });
  test("chỉ lấy thẻ đến hạn, hẹn sớm đứng trước", () => {
    const notes = [note(), note({ id: "b" }), note({ id: "c" }), note({ id: "d", mark: "•" })];
    const journal = { [khoa("b")]: '{"den":"2026-12-20","buoc":1}', [khoa("c")]: '{"den":"2027-02-01","buoc":3}' };
    assert.deepEqual(denHan({ notes, journal }, "2026-12-26").map((n) => n.id), ["b", "a"]);
    assert.deepEqual(parseData(JSON.stringify({ version: 1, notes, journal, pairs: [] })).journal, journal);
  });
});

describe("Đề cũ cạnh sách", async () => {
  // Hai tệp này chạm tới cầu nối cửa sổ, nên phải có window trước khi nạp.
  Object.assign(globalThis, { window: {} });
  const { cauCuaBuoi, HOC } = await import("../../lib/hoc");
  const { coDe, doanCua, dsCau, khoaDe, vungCat } = await import("./de-cu");
  test("mọi câu của kỳ có đề đều có khung hợp lệ, đúng thứ tự trang", () => {
    assert.deepEqual(Object.keys(khung).sort(), Object.keys(link.links).sort());
    let co = 0;
    for (const i of items) {
      if (!coDe(i)) { assert.match(i.exam, /^H(18|19|20)$/); continue; }
      const ds = doanCua(i);
      assert.ok(ds.length >= 1 && ds.length <= 4, i.id);
      ds.forEach(([p, t, d, x, r], n) => {
        assert.ok(p >= 3 && p < 60 && t >= 0 && d - t > 70 && d <= 1330 && x >= 60 && r <= 951 && r > x, `${i.id} ${n}`);
        if (n) assert.ok(p > ds[n - 1]![0], i.id);
      });
      co++;
    }
    assert.equal(co, 1471);
  });
  test("câu trong một đề không đè lên nhau", () => {
    for (const [k, { c }] of Object.entries(khung as unknown as Record<string, { c: Doan[][] }>)) {
      const m = c.flat().map(([p, t, d]) => [p * 2000 + t, p * 2000 + d] as const);
      m.forEach((v, n) => { if (n) assert.ok(v[0] >= m[n - 1]![1], `${k} đoạn ${n}`); });
      assert.equal(c.length, k.endsWith("houki") ? 13 : k.endsWith("denryoku") ? 17 : 18, k);
    }
  });
  test("mỗi buổi giữ đủ câu, câu nên làm đứng đầu", () => {
    for (const b of HOC.buoi) {
      const ds = dsCau(b.ma), nen = b.deNghi.filter((id) => ds.some((i) => i.id === id));
      assert.equal(ds.length, cauCuaBuoi(b.ma).length);
      assert.deepEqual(ds.slice(0, nen.length).map((i) => i.id), nen, b.ma);
    }
    assert.equal(khoaDe({ exam: "R08上", subject: "kikai" }), "R08上|kikai");
  });
  test("vùng cắt nằm trong trang và các đoạn thẳng lề", () => {
    const v = vungCat([[4, 10, 700, 140, 860], [5, 150, 1310, 160, 850]], 2000, 2820);
    assert.ok(v.every((x) => x.x === v[0]!.x && x.w === v[0]!.w && x.y >= 0 && x.y + x.h <= 2820));
    assert.deepEqual(vungCat([[4, 10, 700, 60, 950]], 2000, 2820).map((x) => [x.x, x.w]), [[0, 2000]]);
    assert.deepEqual(vungCat([[4, 10, 700, 140, 860]], 2000, 2820, true), [{ trang: 4, x: 0, y: 0, w: 2000, h: 2820 }]);
  });
});
