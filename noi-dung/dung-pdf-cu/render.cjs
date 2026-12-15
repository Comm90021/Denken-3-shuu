'use strict';
const fs = require('node:fs');
const MarkdownIt = require('markdown-it');
const katex = require('katex');
const md = new MarkdownIt({ html: false }).enable('table')
  .use(require('markdown-it-texmath'), { engine: katex, delimiters: 'dollars' });
const esc = md.utils.escapeHtml;
const validUrl = md.validateLink;
md.validateLink = url => /^file:\/\/\//i.test(url) || validUrl(url);
const defaultFence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, i, options, env, renderer) => {
  const token = tokens[i];
  if (token.info.trim() !== 'calc') return defaultFence(tokens, i, options, env, renderer);
  const rows = env.calcs[token.map[0]] || [];
  const many = rows.length > 8 ? ' many' : '';
  const row = ([name, expr, result, note, constant]) => '<div>' +
    katex.renderToString(constant ? name + ' = ' + result : name + ' = ' + expr + ' = ' + result) +
    (note ? ' <small>' + esc(note) + '</small>' : '') + '</div>';
  return '<aside class="calc' + many + '"><strong>Tính (máy đã kiểm ✓)</strong><div class="rows">' +
    rows.map(row).join('') + '</div></aside>';
};
const colors = {'Bẫy':'trap', 'Nhớ':'remember', 'Vì sao':'why'};

function render(lesson) {
  const tokens = md.parse(lesson.body, lesson);
  const headings = [], errors = [];
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'blockquote_open') {
      const match = /^\*\*(Bẫy|Nhớ|Vì sao):\*\*/.exec(tokens[i+2]?.content || '');
      if (match) token.attrSet('class', colors[match[1]]);
    }
    if (token.type === 'heading_open' && token.tag === 'h2') {
      const title = tokens[i+1].content;
      headings.push([token.map[0], lesson.body.split('\n')[token.map[0]]]);
      if (title === 'Đáp án tự kiểm') token.attrSet('class', 'answer');
    }
    let offset = 0;
    for (const part of token.children || [token]) {
      if (!part.type.startsWith('math_')) continue;
      const index = token.children ? token.content.indexOf(part.content, offset) : 0;
      offset = index + part.content.length;
      try {
        katex.renderToString(part.content, { throwOnError:true, displayMode:!token.children });
      } catch (err) {
        errors.push([token.map[0] + token.content.slice(0,index).split('\n').length-1, err.message]);
      }
    }
  }
  return {html:md.renderer.render(tokens, md.options, lesson), headings, errors};
}
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
process.stdout.write(JSON.stringify(input.map(render)));
