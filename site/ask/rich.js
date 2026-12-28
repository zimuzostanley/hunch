// An AI's answer as nodes: paragraphs, lists, code, bold and maths. Everything it wrote goes in as text or through KaTeX, never as HTML.
import { h, tex } from '../dom.js';
import { coloured } from './code.js';

const INLINE = /(\$\$[\s\S]+?\$\$|\$(?!\s)[^$\n]+?(?<![\s\\])\$(?!\d)|`[^`\n]+`|\*\*[^*\n]+\*\*|(?<![\w*])\*[^*\s][^*\n]*\*(?![\w*]))/;
const maths = (t) => { const el = h('span', { class: 'display' }); try { globalThis.katex.render(t, el, { throwOnError: false, displayMode: true }); } catch { el.textContent = t; } return el; };
const plain = (t) => t.replace(/\\\$/g, '$');
const TAIL = /^[.,;:?!)”]+(?=\s|$)/;
/** A list of nodes and strings. A full stop or comma stays with the maths before it. */
const inline = (t) => t.split(INLINE).flatMap((x, i, all) => {
  const short = (y) => y?.startsWith('$') && !y.startsWith('$$');
  if (!(i % 2)) return plain(short(all[i - 1]) ? x.replace(TAIL, '') : x);
  if (x.startsWith('$$')) return maths(x.slice(2, -2)); if (short(x)) return tex(x + (all[i + 1].match(TAIL)?.[0] ?? '')); if (x.startsWith('`')) return h('code', null, x.slice(1, -1));
  return x.startsWith('**') ? h('b', null, inline(x.slice(2, -2))) : h('i', null, inline(x.slice(1, -1)));
}).filter((x) => x !== '');

export function rich(text) {
  // The other way of marking maths, which some models can't leave alone.
  const t = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, x) => `$$${x}$$`).replace(/\\\(([\s\S]+?)\\\)/g, (_, x) => `$${x.trim()}$`), out = [];
  // Code may stand inside a step, and is then indented with it.
  t.split(/(?:^|\n)([^\S\n]*)```([^\n]*)\n([\s\S]*?)(?:\n[^\S\n]*```(?=\s|$)|$)/).forEach((part, i, all) => {
    if (i % 4 === 3) { const by = all[i - 2].length; out.push(h('pre', null, h('code', null, coloured(by ? part.split('\n').map((l) => l.slice(Math.min(by, l.search(/\S|$/)))).join('\n') : part, all[i - 1])))); return; } if (i % 4) return;
    let list = null; const lines = part.replace(/\$\$[\s\S]+?\$\$/g, (m) => m.replace(/\s*\n\s*/g, ' ')).split('\n'); let para = [];
    const end = () => { if (para.length) out.push(h('p', null, inline(para.join(' ')))); para = []; };
    for (const raw of lines) {
      const line = raw.trim(), item = /^([-*•]|\d+[.)])\s+(.*)$/.exec(line);
      if (item) { end(); const kind = /\d/.test(item[1]) ? 'ol' : 'ul'; if (!list || list.localName !== kind) { list = h(kind, kind === 'ol' ? { start: parseInt(item[1], 10) } : null); out.push(list); } list.append(h('li', null, inline(item[2]))); }
      else if (!line) { end(); }
      else if (/^#{1,6}\s/.test(line)) { end(); list = null; out.push(h('p', null, h('b', null, inline(line.replace(/^#+\s*/, ''))))); }
      else if (list && (/^\s{2,}/.test(raw) || /^\$\$[^$]+\$\$$/.test(line)) && !para.length) list.lastElementChild.append(' ', ...inline(line));
      else { list = null; para.push(line); }
    }
    end();
  });
  return out;
}
