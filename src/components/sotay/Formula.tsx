/** Ô soạn công thức: gõ hoặc dán LaTeX, xem ngay kết quả, bấm để chèn vào ghi chú. */
import { useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import { X } from "lucide-react";

/** Mỗi mẫu: chữ hiện trên nút và đoạn LaTeX được chèn. `#` là chỗ con trỏ dừng lại. */
const SYMBOLS: [string, string][] = [
  ["\\frac{a}{b}", "\\frac{#}{}"], ["\\sqrt{x}", "\\sqrt{#}"], ["x^{2}", "^{#}"], ["x_{1}", "_{#}"],
  ["\\times", "\\times #"], ["\\pm", "\\pm #"], ["\\dot{I}", "\\dot{#}"], ["\\Delta", "\\Delta #"],
  ["\\Omega", "\\Omega #"], ["\\omega", "\\omega #"], ["\\theta", "\\theta #"], ["\\varphi", "\\varphi #"],
  ["\\Phi", "\\Phi #"], ["\\eta", "\\eta #"], ["\\pi", "\\pi #"], ["\\cos\\theta", "\\cos\\theta #"],
];
const SAMPLES: [string, string][] = [
  ["Công suất 3 pha", "P=\\sqrt{3}VI\\cos\\theta"],
  ["Tổng trở", "Z=\\sqrt{R^{2}+(X_L-X_C)^{2}}"],
  ["Dung kháng", "X_C=\\frac{1}{2\\pi fC}"],
  ["Tỷ số biến áp", "\\frac{V_1}{V_2}=\\frac{N_1}{N_2}=\\frac{I_2}{I_1}"],
  ["Tốc độ đồng bộ", "N_s=\\frac{120f}{p}"],
  ["Độ rọi", "E=\\frac{F}{S}"],
];

const small = (tex: string) => katex.renderToString(tex, { throwOnError: false, trust: false });
/** Bỏ dấu bao khi dán nguyên $...$, $$...$$, \(...\) hoặc \[...\]. */
const bare = (tex: string) => tex.trim().replace(/^(\$\$|\$|\\\(|\\\[)([\s\S]*?)(\$\$|\$|\\\)|\\\])$/, "$2").trim();

export default function Formula({ insert, close }: { insert: (text: string, block: boolean) => void; close: () => void }) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [tex, setTex] = useState("");
  useEffect(() => { input.current?.focus(); }, []);

  const { html, error } = useMemo(() => {
    const body = bare(tex);
    if (!body) return { html: "", error: "" };
    try {
      return { html: katex.renderToString(body, { displayMode: true, throwOnError: true, trust: false, strict: "ignore", maxSize: 20 }), error: "" };
    } catch (e) {
      return { html: "", error: e instanceof Error ? e.message.replace(/^KaTeX parse error:\s*/, "") : "Chưa đọc được" };
    }
  }, [tex]);

  const add = (snippet: string) => {
    const el = input.current;
    const from = el?.selectionStart ?? tex.length, to = el?.selectionEnd ?? from;
    const stop = snippet.indexOf("#");
    // Chữ đang bôi đen được đưa vào trong mẫu.
    const text = snippet.replace("#", tex.slice(from, to));
    setTex(tex.slice(0, from) + text + tex.slice(to));
    const caret = from + (stop < 0 ? text.length : stop + (to - from));
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(caret, caret); });
  };
  const send = (block: boolean) => {
    if (!html) return;
    const body = bare(tex);
    insert(block ? `$$\n${body}\n$$` : `$${body.replace(/\s*\n\s*/g, " ")}$`, block);
  };

  return (
    <div
      className="nb-formula" role="group" aria-label="Soạn công thức"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
        if (e.key === "Enter" && !e.shiftKey && e.target === input.current) { e.preventDefault(); send(true); }
      }}
    >
      <div className="nb-formula-head">
        <strong>Công thức LaTeX</strong>
        <button type="button" className="nb-icon" aria-label="Đóng ô công thức" title="Đóng (Esc)" onClick={close}><X size={16} aria-hidden /></button>
      </div>
      <div className="nb-formula-keys">
        {SYMBOLS.map(([label, snippet]) => (
          <button key={label} type="button" title={snippet.replace("#", "")} aria-label={snippet.replace("#", "")}
            onMouseDown={(e) => e.preventDefault()} onClick={() => add(snippet)} dangerouslySetInnerHTML={{ __html: small(label) }} />
        ))}
      </div>
      <textarea
        ref={input} className="nb-input nb-formula-input" rows={2} spellCheck={false} value={tex}
        aria-label="Mã LaTeX" placeholder="Gõ hoặc dán LaTeX, ví dụ E=\frac{F}{S}" onChange={(e) => setTex(e.target.value)}
      />
      <div className="nb-formula-view" aria-live="polite">
        {html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <span>{error ? `Chưa xong: ${error}` : "Công thức hiện ở đây"}</span>}
      </div>
      <div className="nb-formula-actions">
        <button type="button" className="nb-primary" disabled={!html} onClick={() => send(true)}>Chèn thành dòng riêng</button>
        <button type="button" className="nb-secondary" disabled={!html} onClick={() => send(false)}>Chèn vào giữa câu</button>
      </div>
      <div className="nb-formula-samples">
        <span>Mẫu:</span>
        {SAMPLES.map(([name, body]) => <button key={name} type="button" className="nb-text-button" onClick={() => setTex(body)}>{name}</button>)}
      </div>
    </div>
  );
}
