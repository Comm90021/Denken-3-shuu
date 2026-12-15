/**
 * Dựng 61 bài giảng (noi-dung/ghi-chu/{GOC,KIKAI}/*.md) thành src/data/hoc/ghi-chu.json.
 * Chạy: npm run ghi-chu
 *
 * Việc chia đôi:
 *   - Python (scripts/ghi-chu-tien-xu-ly.py) thay {{biểu_thức}}, kiểm khối calc bằng đúng
 *     calc.py của bộ dựng PDF cũ và vẽ hình matplotlib ra SVG. Làm bằng Python để số và
 *     công thức TeX giống hệt bản cũ, khỏi phải chép lại bộ đánh giá biểu thức.
 *   - Node (file này) dựng Markdown + KaTeX ra HTML, đổi link nội bộ, nhúng hình dạng data URI
 *     (CSP của app cho img-src 'self' data:).
 * Kiểu đầu ra: GhiChu trong src/lib/hoc-types.ts. Có lỗi TeX thì thoát mã 1.
 */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const MarkdownIt = require("markdown-it");
const katex = require("katex");
const texmath = require("markdown-it-texmath");

const GOC_REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NGUON = path.join(GOC_REPO, "noi-dung", "ghi-chu");
const RA = path.join(GOC_REPO, "src", "data", "hoc", "ghi-chu.json");

// 1. Chạy Python
const py = spawnSync("py", ["-I", "-X", "utf8", path.join(GOC_REPO, "scripts", "ghi-chu-tien-xu-ly.py")], {
  encoding: "utf8",
  maxBuffer: 256 * 1024 * 1024,
  env: { ...process.env, PYTHONUTF8: "1" },
});
if (py.status !== 0) {
  console.error(py.stderr || py.error);
  process.exit(1);
}
const bai = JSON.parse(py.stdout);

// 2. Sắp thứ tự: GOC theo số, KIKAI theo (chương, mục) so số; "TH" xếp cuối chương.
function khoa(id) {
  const [nhom, ...phan] = id.split("-");
  const so = phan.map((p) => (/^\d+$/.test(p) ? Number(p) : 1e6));
  return [nhom === "GOC" ? 0 : 1, ...so];
}
bai.sort((a, b) => {
  const x = khoa(a.id), y = khoa(b.id);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? -1) - (y[i] ?? -1);
    if (d) return d;
  }
  return 0;
});
const tieuDe = new Map(bai.map((b) => [b.id, b.meta.tieu_de]));

const KATEX = { output: "html", strict: "ignore", throwOnError: true };
const loi = [];
let linkGay = 0;
const canhBao = [];

// 3. Markdown
const md = new MarkdownIt({ html: false }).enable("table").use(texmath, { engine: katex, delimiters: "dollars", katexOptions: KATEX });
const esc = md.utils.escapeHtml;
const macDinhFence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, i, options, env, renderer) => {
  const token = tokens[i];
  if (token.info.trim() !== "calc") return macDinhFence(tokens, i, options, env, renderer);
  const rows = env.calcs[token.map[0]] || [];
  const nhieu = rows.length > 8 ? " bgi-nhieu" : "";
  const dong = ([ten, bt, kq, ghiChu, hang]) =>
    "<div>" + katex.renderToString(hang ? `${ten} = ${kq}` : `${ten} = ${bt} = ${kq}`, KATEX) +
    (ghiChu ? " <small>" + esc(ghiChu) + "</small>" : "") + "</div>";
  return `<aside class="bgi-calc${nhieu}"><strong>Tính</strong><div class="bgi-calc-dong">${rows.map(dong).join("")}</div></aside>\n`;
};
// Link nội bộ: tiền xử lý đổi [[...]] thành link markdown với giao thức riêng, rồi đổi thành thuộc tính data-*.
const macDinhLinkOpen = md.renderer.rules.link_open || ((t, i, o, e, r) => r.renderToken(t, i, o));
md.renderer.rules.link_open = (tokens, i, options, env, renderer) => {
  const tk = tokens[i];
  const href = tk.attrGet("href") || "";
  let m;
  if ((m = /^ghichu:(.+)$/.exec(href))) {
    tk.attrs = [["data-ghi-chu", m[1]], ["href", "#"]];
  } else if ((m = /^sach:([A-Z_]+):(\d+)$/.exec(href))) {
    tk.attrs = [["data-sach", m[1]], ["data-trang", m[2]], ["href", "#"]];
  }
  return macDinhLinkOpen(tokens, i, options, env, renderer);
};
md.renderer.rules.image = (tokens, i, options, env) => {
  const tk = tokens[i];
  const src = tk.attrGet("src") || "";
  const m = /^hinh\/([\w.-]+\.svg)$/.exec(src);
  const alt = esc(tk.content);
  if (!m) { loi.push(`${env.id}: hình lạ ${src}`); return ""; }
  const file = path.join(NGUON, "hinh", m[1]);
  if (!fs.existsSync(file)) { loi.push(`${env.id}: thiếu hình ${m[1]}`); return ""; }
  const uri = "data:image/svg+xml;base64," + fs.readFileSync(file).toString("base64");
  return `<img class="bgi-hinh" src="${uri}" alt="${alt}">`;
};

const mdChu = (s) => s.replace(/([\\[\]*_`$])/g, "\\$1");

function doiLink(body, id) {
  return body.replace(/\[\[([^\]]*)\]\]/g, (goc, ma) => {
    ma = ma.trim();
    let m;
    if ((m = /^sach:([A-Z_]+):(\d+)(?:\s*[-–]\s*\d+)?$/.exec(ma))) {
      return `[${mdChu(`${m[1]} tr. ${m[2]}${/[-–]/.test(ma.slice(5)) ? ma.slice(ma.lastIndexOf(m[2]) + m[2].length) : ""}`)}](sach:${m[1]}:${m[2]})`;
    }
    if (tieuDe.has(ma)) return `[${mdChu(`${ma} · ${tieuDe.get(ma)}`)}](ghichu:${ma})`;
    linkGay++;
    canhBao.push(`${id}: link gãy [[${ma}]]`);
    return mdChu(ma);
  });
}

const MAU = { "Bẫy": "bgi-bay", "Nhớ": "bgi-nho", "Vì sao": "bgi-visao" };

function dung(b) {
  const body = doiLink(b.body, b.id);
  const env = { id: b.id, calcs: b.calcs };
  const tokens = md.parse(body, env);
  for (const [i, tk] of tokens.entries()) {
    if (tk.type === "blockquote_open") {
      const m = /^\*\*(Bẫy|Nhớ|Vì sao):\*\*/.exec(tokens[i + 2]?.content || "");
      if (m) tk.attrSet("class", MAU[m[1]]);
    }
    if (tk.type === "heading_open" && tk.tag === "h2" && tokens[i + 1].content === "Đáp án tự kiểm") {
      tk.attrSet("class", "bgi-dapan");
    }
    // Kiểm từng công thức với throwOnError (texmath mặc định nuốt lỗi và vẽ chữ đỏ).
    let off = 0;
    for (const p of tk.children || [tk]) {
      if (!p.type.startsWith("math_")) continue;
      const idx = tk.children ? tk.content.indexOf(p.content, off) : 0;
      off = idx + p.content.length;
      try {
        katex.renderToString(p.content, { ...KATEX, displayMode: !tk.children });
      } catch (err) {
        const dong = b.first + (tk.map?.[0] ?? 0) + tk.content.slice(0, Math.max(idx, 0)).split("\n").length - 1;
        loi.push(`noi-dung/ghi-chu/${b.id.split("-")[0]}/${b.id}.md:${dong}: TeX: ${err.message}`);
      }
    }
  }
  return md.renderer.render(tokens, md.options, env);
}

const ra = [];
for (const b of bai) {
  for (const [dong, msg] of b.errors) loi.push(`${b.id}.md:${dong}: ${msg}`);
  const canTruoc = b.meta.can_truoc.split(",").map((s) => s.trim()).filter((s) => s && s !== "-" && s !== "—");
  for (const c of canTruoc) if (!tieuDe.has(c)) { linkGay++; canhBao.push(`${b.id}: can_truoc gãy ${c}`); }
  ra.push({
    id: b.id,
    nhom: b.id.split("-")[0],
    tieuDe: b.meta.tieu_de,
    ja: b.meta.ja,
    sach: b.meta.sach,
    canTruoc: canTruoc.filter((c) => tieuDe.has(c)),
    muc: b.meta.muc,
    html: dung(b),
  });
}

for (const w of canhBao) console.warn("cảnh báo:", w);
if (loi.length) {
  for (const l of loi) console.error("LỖI:", l);
  console.error(`${loi.length} lỗi, không ghi file.`);
  process.exit(1);
}
fs.mkdirSync(path.dirname(RA), { recursive: true });
const json = JSON.stringify(ra);
fs.writeFileSync(RA, json);
console.log(`ghi-chu: ${ra.length} bài, ${(Buffer.byteLength(json) / 1024).toFixed(0)} KB, 0 lỗi TeX, ${linkGay} link gãy -> ${path.relative(GOC_REPO, RA)}`);
