// What each kind of problem looks like. A view gives back
// {field, panel, value(), reveal(given), hint?()} and calls changed(ready).
import { apply, bearing, bets, best, growth, norm, solutions, times } from './boards.js';
import { inBase } from './core.js';
import { exact, fmt } from './easy.js';
import { icon } from './icons.js';

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === false || v === null) continue;
    if (k.startsWith('on')) el[k] = v; else if (k in el && k !== 'style') el[k] = v; else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
export const matrix = (rows) => h('span', { class: 'mat', role: 'img', 'aria-label': `matrix, rows ${rows.map((r) => r.join(' ')).join(' and ')}` }, tex(`$\\begin{pmatrix}${rows.map((r) => r.map((x) => fmt(x).replace('−', '-').replace(/,/g, '{,}')).join(' & ')).join(' \\\\ ')}\\end{pmatrix}$`));
/** Shrinks a formula on its own line until it fits, so none of it is hidden. */
const fit = (el) => { el.style.fontSize = ''; el.classList.remove('wraps'); const k = el.querySelector('.katex-html') ?? el.firstElementChild, room = el.clientWidth; if (!k || !room) return; const all = [...k.querySelectorAll('.base')], need = all.length ? Math.max(...all.map((x) => x.getBoundingClientRect().right)) - el.getBoundingClientRect().left : k.scrollWidth; if (room / need < 0.74 && all.length > 2) el.classList.add('wraps'); else if (need > room - 2) el.style.fontSize = `${(Math.max(0.5, (room - 4) / need) * parseFloat(getComputedStyle(el).fontSize)).toFixed(2)}px`; };
const fits = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((all) => all.forEach((x) => fit(x.target)));
// The maths fonts arrive after the first formula, and change its width.
if (typeof document !== 'undefined') document.fonts?.addEventListener?.('loadingdone', () => document.querySelectorAll('.shown').forEach(fit));
const formula = (t) => { const el = h('span', { class: 'shown' }), inner = h('span'); el.append(inner); try { globalThis.katex.render(t, inner, { throwOnError: false, displayMode: true }); } catch { inner.textContent = t; } fits?.observe(el); return el; };
/** How to type an answer, which nobody needs when the answer is tapped. */
const TYPING = /^\(?(Give|Type|Answer|Write|Name|List|Put|Enter)\b(?=.*\b(letters?|numbers? of|the numbers|none|in that order|line numbers|rows?)\b)(?!.*(decimal|percent|fraction|nearest|\$)).{0,110}$/;
/** A long problem in three voices: the setup, the main formula on a line of its own, and what's being asked. */
function spoken(ask, how) {
  if (ask.includes('\n')) return [tex(ask), how ? h('span', { class: 'note' }, how) : null];
  const parts = ask.split('$'), bits = []; parts.forEach((p, i) => { if (i % 2) bits.push([true, p]); else p.split(/(?<=[.?]["”)]?)\s+(?=\S)(?=(?:[^`]*`[^`]*`)*[^`]*$)/).forEach((x, j) => { if (j) bits.push(null); if (x) bits.push([false, x]); }); if (!(i % 2) && /[.?]["”)]?\s+$/.test(p) && i < parts.length - 1) bits.push(null); });
  const lines = [[]]; for (const b of bits) { if (b) lines.at(-1).push(b); else if (lines.at(-1).length) lines.push([]); }
  const said = lines.filter((x) => x.length && !(how && TYPING.test(x.map((y) => y[1]).join('').trim()))), flat = said.map((x) => x.map((y) => y[1]).join('')), size = (t) => t.replace(/\\[a-zA-Z]+|[{}^_\s]/g, '').length, big = (t) => /=|\\frac|\\sum|\\int|\\begin/.test(t) && size(t) > 11 && (size(t) < 30 || t.includes('begin'));
  // How to write the answer is a note. Every question is asked in the same voice; with no question mark, it's the last instruction.
  const note = flat.map((t, i) => i > 0 && !/\?/.test(t) && /^\(?(Give|Answer|Round|Type|Use|Count|Write|Ignore|Within|Get within|Name)\b/.test(t) && /decimal|percent|lowest|fraction|nearest|whole number|in order|in that order|separated|clock|letters|numbers of|ignored?|overhead|[Ww]ithin/.test(t) && t.length < 110), asks = flat.map((t) => /\?["”)]?\s*$/.test(t));
  if (!asks.includes(true)) { let i = note.lastIndexOf(false); if (i < 0) i = said.length - 1; note[i] = false; asks[i] = true; }
  const voice = said.map((_, i) => (asks[i] ? 'want' : note[i] ? 'note' : 'setup')), blocks = []; let shown = 0;
  said.forEach((line, i) => {
    let run = blocks.at(-1); if (!run || run.voice !== voice[i] || (run.length > 200 && voice[i] === 'setup')) blocks.push(run = { voice: voice[i], kids: [], length: 0 }); else run.kids.push(' ');
    let text = ''; const flush = () => { if (text) run.kids.push(...tex(text)); text = ''; }; run.length += flat[i].length;
    line.forEach(([math, t], j) => {
      if (math && big(t) && shown < 2 && (size(t) > 17 || j === line.length - 1 || (/^[.,:;?]?\s*$/.test(line[j + 1]?.[1] ?? 'x') && !line[j + 1][0]))) { shown++; flush(); run.kids.push(formula(t)); return; }
      const after = j && line[j - 1][0] && run.kids.at(-1)?.className === 'shown' && !text; text += math ? `$${t}$` : after ? t.replace(/^[.,:;?]\s*/, '') : t;
    }); flush();
  });
  return [...blocks.map((x) => h('span', { class: x.voice }, x.kids)), how ? h('span', { class: 'note' }, how) : null];
}
/** A hyphen before a number is a minus sign, unless it's an option of a command, as in kill -9. */
export const minus = (t) => t.replace(/(?<!\b(?:kill|head|tail|nice|gzip|zip|ls|diff|git \w+)\s)(?<=[\s(\[{,=:+×÷·→≤≥<>|])-(?=\.?\d)/g, '−');
/** Numbers such as 0x7f3a, and code between backticks, stand in even-width type. */
const digits = (t) => t.split(/(`[^`]+`|\b0[xb][0-9a-fA-F_]+\b)/).map((x, i) => (i % 2 ? h('span', { class: x.length < 21 ? 'hexa whole' : 'hexa' }, x.replace(/`/g, '')) : minus(i ? x : ` ${x}`).slice(i ? 0 : 1))).filter((x) => x !== '');
/** Straight quotes become opening and closing ones. Maths and code between backticks keep theirs. */
export const quotes = (t) => (t.includes('"') ? t.split(/(\$[^$]*\$|`[^`]*`)/).map((x, i) => (i % 2 ? x : x.replace(/"/g, (_, at) => (/[\s([{–—/]/.test(at ? x[at - 1] : i ? 'x' : ' ') ? '“' : '”')))).join('') : t);
/** Text with $TeX$ in it, as nodes. */
export function tex(text) {
  const parts = quotes(String(text)).split('$');
  return parts.flatMap((part, i) => {
    if (!(i % 2)) return digits((i ? part.replace(TAIL, '') : part).replace(/([0-9a-f]{4}):(?=[0-9a-f]{4})/g, '$1:\u200b'));
    // A full stop or comma stays with the maths before it.
    const el = h('span', { class: 'tex' }), end = parts[i + 1]?.match(TAIL)?.[0]; try { globalThis.katex.render(airy(part), el, { throwOnError: false }); } catch { el.textContent = part; } if (end) el.append(end); return el;
  });
}
const TAIL = /^[.,;:?!)”]+(?=\s|$)/;
/** TeX never breaks a line inside \left( … \right). In a long formula the outer brackets become plain ones, so that it fits on a phone. */
export const loose = (t) => {
  if (t.length < 45 || !t.includes('\\left(') || t.includes('\\begin')) return t;
  let out = '', deep = 0;
  for (let i = 0; i < t.length; i++) {
    if (!deep && t.startsWith('\\left(', i)) {
      let open = 0, end = -1; for (const m of t.slice(i).matchAll(/\\(left|right)(?![a-zA-Z])/g)) { open += m[1] === 'left' ? 1 : -1; if (!open) { end = i + m.index; break; } }
      if (end > 0 && t.startsWith('\\right)', end)) {
        const inner = t.slice(i + 6, end), tall = /\\([dt]?frac|sum|int|prod|left|binom)(?![a-zA-Z])/.test(inner), power = /^\^(\{[^{}]*\}|\w)/.exec(t.slice(end + 7))?.[0] ?? '';
        out += `${tall ? '\\Bigl(' : '('}${inner}${tall ? '\\Bigr)' : ')'}${power}`; i = end + 6 + power.length; if (/^\s*(\\left)?\(/.test(t.slice(i + 1))) out += '\\allowbreak '; continue;
      }
    }
    if (t[i] === '\\') { out += t[i] + (t[++i] ?? ''); continue; }
    deep += { '{': 1, '}': -1 }[t[i]] ?? 0; out += t[i];
  }
  return out;
};
/** A long list may break after its commas. */
const airy = (raw) => { const t = loose(raw); if (t.length < 26 || t.includes('\\begin') || t.includes('\\left')) return t; let deep = 0, out = ''; for (let i = 0; i < t.length; i++) { if (t[i] === '\\') { out += t[i] + (t[++i] ?? ''); continue; } deep += { '{': 1, '}': -1 }[t[i]] ?? 0; out += t[i] === ',' && !deep ? ',\\allowbreak ' : t[i]; } return out; };
const NS = 'http://www.w3.org/2000/svg', v = (tag, at, ...kids) => { const el = document.createElementNS(NS, tag); for (const [k, x] of Object.entries(at)) el.setAttribute(k, x); el.append(...kids.filter((x) => x !== null)); return el; };
function graphPicture({ nodes, edges, directed }) {
  const W = 340, H = 270, at = Object.fromEntries(nodes.map((n) => [n.id, [30 + n.x * (W - 60), 28 + n.y * (H - 56)]])), pairs = new Set(edges.map(([a, b]) => `${a}>${b}`));
  const say = edges.map(([a, b, w]) => `${a} ${directed ? 'to' : 'and'} ${b}${w === undefined ? '' : ` (${w})`}`).join(', '), lines = [], labels = [];
  for (const [a, b, w] of edges) {
    const [p, q] = [at[a], at[b]], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], bend = directed && pairs.has(`${b}>${a}`) ? 20 : 0, m = [(p[0] + q[0]) / 2 - u[1] * bend, (p[1] + q[1]) / 2 + u[0] * bend];
    if (a === b) { lines.push(v('circle', { cx: p[0], cy: p[1] - 22, r: 11, class: 'edge' })); if (w !== undefined) labels.push([p[0] + 20, p[1] - 28, w]); continue; }
    const aim = bend ? Math.atan2(q[1] - m[1], q[0] - m[0]) : Math.atan2(u[1], u[0]), tip = [q[0] - 17 * Math.cos(aim), q[1] - 17 * Math.sin(aim)], stop = directed ? [q[0] - 24 * Math.cos(aim), q[1] - 24 * Math.sin(aim)] : q;
    const mid = bend ? [(p[0] + stop[0]) / 2 - u[1] * bend * 1.4, (p[1] + stop[1]) / 2 + u[0] * bend * 1.4] : m;
    lines.push(v('path', { d: bend ? `M${p}Q${mid} ${stop}` : `M${p}L${stop}`, class: 'edge' }));
    if (directed) lines.push(v('path', { d: `M${tip}L${tip[0] - 11 * Math.cos(aim - 0.45)},${tip[1] - 11 * Math.sin(aim - 0.45)}L${tip[0] - 11 * Math.cos(aim + 0.45)},${tip[1] - 11 * Math.sin(aim + 0.45)}Z`, class: 'tip' }));
    if (w !== undefined) labels.push([...(bend ? [(p[0] + q[0]) / 2 - u[1] * bend * 0.9, (p[1] + q[1]) / 2 + u[0] * bend * 0.9] : m), w]);
  }
  // Slide a weight along its edge if it would sit on another one.
  const spots = labels.map(([x, y, w]) => ({ x, y, w })); spots.forEach((s, i) => { for (let k = 0; k < i; k++) if (Math.hypot(s.x - spots[k].x, s.y - spots[k].y) < 19) { const [a, b] = edges.filter((e) => e[2] !== undefined)[i] ?? []; if (a && a !== b) { s.x += (at[b][0] - s.x) * 0.36; s.y += (at[b][1] - s.y) * 0.36; } } });
  return v('svg', { viewBox: `0 0 ${W} ${H}`, class: 'pic', role: 'img', 'aria-label': `Graph. ${say}` }, ...lines, ...spots.map((s) => v('g', {}, v('rect', { x: s.x - 5 - 4 * String(s.w).length, y: s.y - 10, width: 10 + 8 * String(s.w).length, height: 20, class: 'pad' }), v('text', { x: s.x, y: s.y + 5, class: 'weight' }, String(s.w)))), ...nodes.map((n) => v('g', {}, v('circle', { cx: at[n.id][0], cy: at[n.id][1], r: 16, class: 'node' }), v('text', { x: at[n.id][0], y: at[n.id][1] + 5.5, class: 'name' }, String(n.label ?? n.id)))));
}
function plotPicture({ x: [x0, x1], y: [y0, y1], curves = [], points = [] }) {
  const W = 340, H = 240, X = (x) => 34 + ((x - x0) / (x1 - x0)) * (W - 46), Y = (y) => H - 24 - ((y - y0) / (y1 - y0)) * (H - 36), nice = (lo, hi) => { const raw = (hi - lo) / 5, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 5, 10].find((k) => k * p >= raw) * p, out = []; for (let t = Math.ceil(lo / s - 1e-9) * s; t <= hi + 1e-9; t += s) out.push(Math.round(t * 1e6) / 1e6 || 0); return out; };
  const clip = `c${Math.random().toString(36).slice(2)}`;
  return v('svg', { viewBox: `0 0 ${W} ${H}`, class: 'pic', role: 'img', 'aria-label': 'A plot' }, v('clipPath', { id: clip }, v('rect', { x: 34, y: 10, width: W - 46, height: H - 34 })),
    ...nice(x0, x1).flatMap((t) => [v('line', { x1: X(t), x2: X(t), y1: 12, y2: H - 24, class: t ? 'grid' : 'axis' }), v('text', { x: X(t), y: H - 7, class: 'tick' }, fmt(t))]), ...nice(y0, y1).flatMap((t) => [v('line', { x1: 34, x2: W - 12, y1: Y(t), y2: Y(t), class: t ? 'grid' : 'axis' }), v('text', { x: 28, y: Y(t) + 4, class: 'tick end' }, fmt(t))]),
    ...curves.map((c) => v('polyline', { points: c.map(([a, b]) => `${X(a)},${Y(b)}`).join(' '), class: 'curve', 'clip-path': `url(#${clip})` })), ...points.map(([a, b, t]) => v('g', {}, v('circle', { cx: X(a), cy: Y(b), r: 5, class: 'dot' }), t ? v('text', { x: X(a) + 8, y: Y(b) - 8, class: 'at' }, String(t)) : null)));
}
/** The picture under a question. */
export function picture(show) {
  if (show.matrix) return h('div', { class: 'under big' }, matrix(show.matrix));
  if (show.code) return h('pre', { class: 'under', style: `--n:${Math.max(...String(show.code).split('\n').map((x) => x.length))}` }, h('code', null, show.code));
  // A long, narrow table lies on its side, which leaves room to answer.
  const t = show.table; if (t && t.head.length === 2 && t.rows.length > 3 && t.rows.length < 9 && t.rows.every((r) => r.every((x) => String(x).length < 5))) return h('div', { class: 'under scroll' }, h('table', { class: 'lying' }, [0, 1].map((i) => h('tr', null, h('th', null, tex(t.head[i])), t.rows.map((r) => h('td', null, tex(String(r[i]).replace(/^-(?=\d)/, '−'))))))));
  if (show.table) return h('div', { class: 'under scroll' }, h('table', null, h('thead', null, h('tr', null, show.table.head.map((x) => h('th', null, tex(x))))), h('tbody', null, show.table.rows.map((r) => h('tr', null, r.map((x) => h('td', null, tex(String(x).replace(/\\[t]?frac/g, '\\dfrac').replace(/^-(?=\d)/, '−')))))))));
  return h('div', { class: 'under' }, show.graph ? graphPicture(show.graph) : plotPicture(show.plot));
}
const square = (m) => matrix([[m[0], m[1]], [m[2], m[3]]]);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rad = (d) => (d * Math.PI) / 180;

/** A canvas that redraws itself at its own size. draw(g, w, h). */
export function board(draw, label) {
  const el = h('canvas', { role: 'img', 'aria-label': label }), g = el.getContext('2d'); let raf = 0;
  const paint = () => {
    const w = el.clientWidth, t = el.clientHeight, d = devicePixelRatio || 1; if (!w) return;
    if (el.width !== Math.round(w * d) || el.height !== Math.round(t * d)) { el.width = Math.round(w * d); el.height = Math.round(t * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, t); g.lineCap = g.lineJoin = 'round'; g.font = '17px KaTeX_Main, serif'; draw(g, w, t);
  };
  const sizes = new ResizeObserver(paint); sizes.observe(el); document.fonts?.load('17px KaTeX_Main').then(() => el.isConnected && paint(), () => {});
  const play = (ms, step) => new Promise((done) => {
    cancelAnimationFrame(raf); if (still()) { step(1); paint(); done(); return; }
    let t0 = 0; const tick = (now) => { if (!el.isConnected) return done(); t0 ||= now; const t = Math.min(1, (now - t0) / ms); step(t); paint(); if (t < 1) raf = requestAnimationFrame(tick); else done(); };
    raf = requestAnimationFrame(tick);
  });
  return { el, paint, play };
}
const seg = (g, a, b, c, w = 2, dash = []) => { g.beginPath(); g.setLineDash(dash); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
const dot = (g, [x, y], r, fill, line) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 3; g.stroke(); } };
const arrow = (g, a, b, c, w = 5) => { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 8 + w; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 4) return; seg(g, a, [b[0] - s * 0.7 * Math.cos(t), b[1] - s * 0.7 * Math.sin(t)], c, w); g.beginPath(); g.moveTo(...b); g.lineTo(b[0] - s * Math.cos(t - 0.45), b[1] - s * Math.sin(t - 0.45)); g.lineTo(b[0] - s * Math.cos(t + 0.45), b[1] - s * Math.sin(t + 0.45)); g.fillStyle = c; g.fill(); };
const word = (g, s, x, y, c, w) => { const n = g.measureText(s).width; g.fillStyle = c; g.fillText(s, Math.max(4, Math.min(w - n - 4, x)), y); };

// ---------- Type a number, or a few, or a short piece of text
const coarse = () => matchMedia('(pointer: coarse)').matches;
const parse = (t) => { const s = t.replace(/[,\s%°£]/g, '').replace('−', '-'), f = s.match(/^(-?[\d.]+)\/([\d.]+)$/), n = f ? f[1] / f[2] : Number(s); return s && Number.isFinite(n) ? n : null; };
function question(q, how) {
  if (typeof q.ask !== 'string') return h('h1', { class: 'ask' }, matrix(q.ask.rows), q.say ? h('p', null, `${q.say} …`) : null);
  const plain = q.ask.replace(/\\[a-z]+|[${}\\^_]/gi, ''), size = q.wordy || q.show || plain.length > 26 || (q.ask.includes('$') && !q.big) ? (plain.length > 170 ? 'long more' : 'long') : q.ask.length > 11 ? 'mid' : '';
  return h('h1', { class: `ask ${size}` }, size.startsWith('long') ? spoken(q.ask, how) : tex(q.ask), q.say ? h('p', null, tex(`${q.say} …`)) : null, q.show && !how ? picture(q.show) : null);
}
// Keys for each way of writing a number. The last of a row that is left over spreads out.
const PADS = { 10: ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', 'go', '0', '.', '/'], 16: ['7', '8', '9', 'A', 'B', '⌫', '4', '5', '6', 'C', 'D', 'go', '1', '2', '3', 'E', 'F', '0'], 8: ['5', '6', '7', '⌫', '2', '3', '4', 'go', '1', '0'], 2: ['0', '1', '⌫', 'go'] };
/** Bits in fours from the right, bytes in pairs from the left, so they can be read. */
const grouped = (t, f) => { const s = t.replace(/\s/g, ''); return /^0[xbo]/i.test(s) ? t : f.bytes ? s.replace(/(..)(?=.)/g, '$1 ') : f.base === 2 ? s.replace(/\B(?=(.{4})+$)/g, ' ') : t; };
function typed(q, { changed, check }, fields) {
  const read = (t, f) => { if (!f.base) return parse(t); const n = inBase(t, f.base); return n === null ? null : f.words ? t.trim() : Number(n); };
  let at = 0; const value = () => { const v = inputs.map((x, i) => read(x.value, fields[i])); return v.includes(null) ? null : v; };
  const inputs = fields.map((f, i) => h('input', { id: i ? `answer-${i}` : 'answer', inputMode: coarse() ? 'none' : f.base ? 'text' : 'decimal', spellcheck: false, autocapitalize: 'off', autocomplete: 'off', 'aria-label': f.label ? f.label.replace(/[$\\{}]/g, '') : 'Your answer', onfocus: () => { at = i; lay(); }, oninput: ({ target: x }) => { if (f.base && x.selectionEnd === x.value.length) x.value = grouped(x.value, f); changed(value() !== null); } }));
  const put = (k) => { const x = inputs[at], f = fields[at]; if (f.base) { const s = x.value.replace(/\s/g, ''); x.value = grouped(k === '⌫' ? s.slice(0, -1) : s.length < (f.base === 2 ? 64 : f.bytes ? 32 : 22) ? s + k : s, f); x.scrollLeft = x.scrollWidth; changed(value() !== null); return; } x.value = k === '⌫' ? x.value.slice(0, -1) : k === '−' ? (x.value.startsWith('−') ? x.value.slice(1) : `−${x.value}`) : x.value.length < 14 ? x.value + k : x.value; changed(value() !== null); };
  const go = h('button', { type: 'button', class: 'go', onclick: () => { const empty = inputs.findIndex((x, i) => read(x.value, fields[i]) === null); if (empty >= 0) inputs[empty].focus(); else check(); } }, 'Check');
  const keys = h('div'), lay = () => { const pad = fields[at].base ?? 10; if (keys.className === `keys base-${pad}`) return; keys.className = `keys base-${pad}`; keys.replaceChildren(...PADS[pad].map((k) => (k !== 'go' ? h('button', { type: 'button', 'aria-label': { '⌫': 'Delete', '−': 'Minus', '/': 'Over' }[k], onpointerdown: (e) => e.preventDefault(), onclick: () => put(k) }, k) : go))); }; lay();
  if (coarse()) setTimeout(() => inputs[0].focus({ preventScroll: true }));
  return { keyed: true, value, focus: () => inputs[0].focus({ preventScroll: true }), inner: [go], field: question(q), panel: [h('div', { class: fields.length > 1 ? 'many' : '' }, fields.map((f, i) => h('label', { class: 'typed' }, f.label ? h('span', null, tex(f.label)) : null, inputs[i], f.unit ? h('span', null, f.unit) : null))), keys], reveal: (given, right) => (fields.length > 1 && !right ? h('p', { class: 'asked' }, fields.flatMap((f, i) => [i ? ',  ' : '', tex(f.label), /=\$?\s*$/.test(f.label) ? ' ' : ': ', f.base ? f.answer.toString(f.base).toUpperCase() : exact(f.answer, f.near ?? 1e-6)])) : null) };
}
const num = (q, on) => { const v = typed(q, on, [{ unit: q.unit }]), get = v.value; return { ...v, value: () => get()?.[0] ?? null }; };
const nums = (q, on) => typed(q, on, q.fields);
/** When every row of the table has its own letter or number and the answer is made of those, the rows are the answer: tap them. */
const labels = (q) => { const first = q.show?.table?.rows.map((r) => String(r[0])); return first && first.length > 1 && new Set(first).size === first.length && first.every((x) => /^([A-Z]|\d)$/.test(x)) ? first : null; };
export function tapped(q) {
  const own = q.kind === 'text' && labels(q), hint = String(q.hint); if (!own) return null;
  const got = q.answer === 'none' ? [] : [...String(q.answer).replace(/[ ,]/g, '')], full = got.length === own.length && new Set(got).size === own.length;
  if (!got.every((x) => own.includes(x)) || new Set(got).size !== got.length) return null;
  const mode = /^all the letters|^four letters, (rarest first, )?like [A-Z]{4}$/.test(hint) ? (full ? 'order' : null) : /^like [A-Z]( [A-Z])+$|^letters in order, like [A-Z] [A-Z]/.test(hint) ? 'order' : /^letters in order, like [A-Z]+$|^like \d( \d)*(, or none)?$|^(visit )?numbers in order/.test(hint) ? 'some' : /^a letter(, or none)?$/.test(hint) ? 'one' : null;
  return mode && { mode, own, all: mode === 'order' && /^(all|four)/.test(hint), none: /or none/.test(hint), gap: /\d|[A-Z] [A-Z]/.test(hint) ? ' ' : '' };
}
function rows(q, { changed }, { mode, own, all, none, gap }) {
  const t = q.show.table, wide = t.head.length > 2, picked = [], cell = (x) => tex(String(x).replace(/\\[t]?frac/g, '\\dfrac').replace(/^-(?=\d)/, '−'));
  const tap = (n) => { const i = picked.indexOf(n); if (mode === 'order') { if (i >= 0) picked.splice(i); else picked.push(n); } else if (mode === 'one') { picked.length = 0; if (i < 0) picked.push(n); } else if (i >= 0) picked.splice(i, 1); else picked.push(n); show(); };
  const keys = t.rows.map((r, n) => h('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': wide ? `Row ${own[n]}` : undefined, onclick: (e) => { e.stopPropagation(); tap(n); } }, h('i', null, own[n]), wide ? null : h('span', null, cell(r[1])), mode === 'order' && !wide ? h('b') : null));
  const lines = wide ? t.rows.map((r, n) => h('tr', { onclick: () => tap(n) }, h('td', null, keys[n], mode === 'order' ? h('b') : null), r.slice(1).map((x) => h('td', null, cell(x))))) : keys;
  const show = () => { lines.forEach((x, n) => { const i = picked.indexOf(n); press(keys[n], i >= 0); x.classList.toggle('on', i >= 0); if (mode === 'order') x.querySelector('b').textContent = i >= 0 ? i + 1 : ''; }); changed(all ? picked.length === own.length : none || picked.length > 0); };
  const box = wide ? h('div', { class: 'under scroll' }, h('table', { class: 'taps' }, h('thead', null, h('tr', null, t.head.map((x) => h('th', null, tex(x))))), h('tbody', null, lines))) : h('div', { class: 'lines taps' }, t.head[1] && !/^(statement|claim|line|case|option|set|map)s?$/i.test(t.head[1]) ? h('p', { class: 'note' }, tex(t.head[1])) : null, lines);
  const how = mode === 'one' ? (none ? 'Tap one, or none of them.' : 'Tap one.') : mode === 'order' ? 'Tap them in order.' : none ? 'Tap every one that fits. It may be none.' : 'Tap every one that fits.';
  setTimeout(show);
  return { field: h('div', { class: 'asked-rows' }, question(q, how), box), panel: [], ready: none, value: () => (mode === 'some' ? (picked.length ? picked.map((n) => own[n]).sort().join(gap) : none ? 'none' : null) : picked.length ? picked.map((n) => own[n]).join(gap) : none ? 'none' : null),
    reveal: (given, right) => {
      const good = q.answer === 'none' ? [] : [...String(q.answer).replace(/[ ,]/g, '')].map((x) => own.indexOf(x)), best = mode === 'order' && right ? [...picked] : good;
      lines.forEach((x, n) => { const i = best.indexOf(n), mine = picked.indexOf(n); keys[n].disabled = true; x.onclick = null; x.classList.remove('on'); press(keys[n], false); if (mode === 'order') { x.querySelector('b').textContent = i >= 0 ? i + 1 : ''; if (i >= 0) x.classList.add('true', ...(given === null || i === mine ? [] : ['missed'])); else if (mine >= 0) x.classList.add('false'); } else if (i >= 0) x.classList.add('true', ...(given !== null && mine < 0 ? ['missed'] : [])); else if (mine >= 0) x.classList.add('false'); });
      return null;
    } };
}
function text(q, on) {
  const taps = tapped(q); if (taps) return rows(q, on, taps);
  if (q.base) { const v = typed(q, on, [{ base: q.base, bytes: q.bytes, words: true }]), get = v.value; v.panel[0].firstChild.classList.add('digits'); v.panel[0].append(h('p', { class: 'soft how' }, tex(q.hint ?? { 2: 'in binary', 8: 'in octal', 16: 'in hex' }[q.base]))); return { ...v, value: () => get()?.[0] ?? null }; }
  const { changed } = on;
  const input = h('input', { id: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Your answer', maxLength: 60, oninput: () => changed(Boolean(input.value.trim())) });
  const field = question(q);
  // On a graph, tapping a node writes its letter.
  if (q.show?.graph && /letter|^like [A-Z]( [A-Z])+$/.test(q.hint)) { const names = q.show.graph.nodes.map((n) => String(n.label ?? n.id)); field.querySelectorAll('.pic g:has(.node)').forEach((el, i) => { el.style.cursor = 'pointer'; el.onclick = () => { if (input.disabled || !input.isConnected) return; input.value = `${input.value.trim()} ${names[i]}`.trim(); changed(true); }; }); }
  return { typing: true, field, panel: [h('label', { class: 'typed words' }, input), h('p', { class: 'soft' }, tex(q.hint))], value: () => input.value.trim() || null, focus: () => input.focus({ preventScroll: true }), reveal: () => null };
}
function pick(q, { changed }) {
  let at = null; const opts = h('div', { class: 'opts' }, q.options.map((t, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { at = i; [...opts.children].forEach((x, j) => press(x, j === i)); changed(true); } }, tex(t))));
  return { field: question(q), panel: [opts], value: () => at, reveal: (given) => h('div', { class: 'opts' }, given !== null && given !== q.right ? h('button', { type: 'button', class: 'false', disabled: true }, tex(q.options[given])) : null, h('button', { type: 'button', class: 'true', disabled: true }, tex(q.options[q.right]))) };
}

// ---------- Matrices: play cards in order, or write one
const SPAN = 8.6, same = (p, q) => p.every((x, i) => Math.abs(x - q[i]) < 1e-6);
function plane(q) {
  // Each stage is a matrix; t runs from 0 to the number of stages.
  const s = { stages: [], t: 0, done: false };
  const part = (m, t) => [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t];
  const now = () => s.stages.reduce((M, m, i) => (s.t <= i ? M : times(part(m, Math.min(1, s.t - i)), M)), [1, 0, 0, 1]);
  const b = board((g, w, t) => {
    const M = now(), at = q.starts.map((p) => apply(M, p)), ended = s.t > 0 && s.t >= s.stages.length;
    // Pull back when a point flies off the edge.
    const u = Math.min(w, t) / 2 / Math.max(SPAN, 1.3 + Math.max(...at.flat().map(Math.abs))), P = ([x, y]) => [w / 2 + x * u, t / 2 - y * u], n = Math.ceil(Math.max(w, t) / 2 / u);
    for (let i = -n; i <= n; i++) { const c = i ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.5)'; seg(g, P([i, -n]), P([i, n]), c, 1); seg(g, P([-n, i]), P([n, i]), c, 1); }
    if (s.t) for (let i = -8; i <= 8; i++) { const c = 'rgba(255,216,102,.3)'; seg(g, P(apply(M, [i, -8])), P(apply(M, [i, 8])), c, 1.3); seg(g, P(apply(M, [-8, i])), P(apply(M, [8, i])), c, 1.3); }
    const names = q.starts.length > 1 ? ['A', 'B'] : [''], gap = Math.max(11, u * 0.42);
    q.goals.forEach((p, i) => { dot(g, P(p), gap, null, '#ffd866'); const [x, y] = P(p); word(g, names[i], p[0] < 0 ? x - gap - 16 : x + gap + 4, y + 6, '#ffd866', w); });
    q.starts.forEach((p, i) => { const [x, y] = P(at[i]), hit = same(at[i], q.goals[i]), c = !ended ? '#fff' : hit ? '#83c167' : '#fc6255'; if (s.t) { dot(g, P(p), 4, 'rgba(255,255,255,.6)'); seg(g, P(p), [x, y], 'rgba(255,255,255,.35)', 1.5, [3, 5]); } if (ended && !hit) seg(g, [x, y], P(q.goals[i]), '#fc6255', 2, [6, 5]); dot(g, [x, y], 8, c); if (!(ended && hit)) word(g, names[i], x - 6, y - 14, '#fff', w); });
  }, 'A grid with the points to move and where they must land');
  const go = async (stages) => { s.stages = stages; s.t = 0; for (let i = 0; i < stages.length; i++) await b.play(1100, (t) => { s.t = i + (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); s.on?.(s.t); }); };
  const set = (stages) => { s.stages = stages; s.t = stages.length; b.paint(); };
  /** What each answer does to the plane: yours first, the right one when you ask. */
  const compare = (mine, right, { note, edit } = {}) => {
    const names = q.starts.length > 1 ? ['A', 'B'] : ['The point'], says = h('div', { class: 'landed' }), slide = h('input', { type: 'range', min: 0, step: 0.01, 'aria-label': 'Run the move by hand' }), extra = h('div', { class: 'edit' });
    let stages = mine ?? right; const all = () => stages.reduce((M, m) => times(m, M), [1, 0, 0, 1]), at = (x) => { slide.value = x; slide.style.setProperty('--at', `${(x / stages.length) * 100}%`); };
    const tell = () => { const M = all(), flat = Math.abs(M[0] * M[3] - M[1] * M[2]) < 1e-9; says.replaceChildren(...[...q.starts.map((p, i) => { const to = apply(M, p), hit = same(to, q.goals[i]); return h('p', { class: hit ? 'hit' : 'miss' }, h('b', null, hit ? '✓' : '✗'), h('span', null, `${names[i]} `, ...(hit ? ['lands on ', ...tex(`$${point(to)}$`), ', where it should.'] : ['lands on ', ...tex(`$${point(to)}$`), ', not ', ...tex(`$${point(q.goals[i])}$`), '.']))); }), flat ? h('p', null, 'This one squashes the whole plane onto a line.') : null, stages === mine && note ? h('p', null, note) : null].filter(Boolean)); };
    const play = async () => { at(0); s.on = (t) => at(t); tell(); await go(stages); };
    slide.oninput = () => { s.stages = stages; s.t = Number(slide.value); at(s.t); b.paint(); };
    const tabs = mine ? h('div', { class: 'spans duo', role: 'group', 'aria-label': 'Whose matrix' }, [['Yours', mine], ['The answer', right]].map(([name, x]) => h('button', { type: 'button', 'aria-pressed': String(x === stages), onclick: (e) => { [...tabs.children].forEach((y) => y.setAttribute('aria-pressed', String(y === e.currentTarget))); stages = x; slide.max = x.length; extra.hidden = x !== mine; play(); } }, name))) : null;
    slide.max = stages.length; if (edit && mine) extra.append(h('p', { class: 'soft' }, 'Change yours and watch the plane follow.'), edit((m) => { mine[0] = m; set(mine); at(1); tell(); }));
    // On a phone the grid stays in view while you read and change things below it.
    requestAnimationFrame(() => { const f = b.el.closest('.field'); if (f && matchMedia('(max-width:819px)').matches) { f.style.top = `${-(b.el.getBoundingClientRect().top - f.getBoundingClientRect().top)}px`; f.classList.add('held'); } play(); });
    return h('div', { class: 'compare' }, tabs, says, h('div', { class: 'run' }, h('button', { type: 'button', class: 'bare', title: 'Play again', 'aria-label': 'Play again', onclick: play }, icon('replay')), slide), extra);
  };
  return { ...b, compare };
}
const point = (p) => `(${p.map((x) => fmt(x).replace('−', '-')).join(',\\, ')})`;
const routes = (q) => q.starts.map((p, i) => h('span', { class: 'route' }, tex(`$${q.starts.length > 1 ? `${'AB'[i]}:\\ ` : ''}${point(p)} \\to ${point(q.goals[i])}$`)));
function cards(q, { changed }) {
  const b = plane(q), order = [], hand = h('div', { class: 'cards' }), slots = h('div', { class: 'slots' });
  const show = () => {
    slots.replaceChildren(...Array.from({ length: q.k }, (_, i) => (order[i] === undefined ? h('span', { class: 'slot' }) : h('button', { type: 'button', class: 'slot on', 'aria-label': `Take back move ${i + 1}`, onclick: () => { order.splice(i, 1); show(); } }, square(q.cards[order[i]])))));
    hand.replaceChildren(...q.cards.map((m, i) => h('button', { type: 'button', class: 'card', disabled: order.includes(i) || order.length === q.k, onclick: () => { order.push(i); show(); } }, square(m))));
    changed(order.length === q.k);
  };
  show();
  return {
    field: b.el, title: `Pick ${['', 'one matrix', 'two matrices', 'three matrices', 'four matrices'][q.k]}, in order, to take ${q.starts.length > 1 ? 'both points' : 'the point'} home.`, sub: routes(q), panel: [slots, hand], value: () => [...order],
    reveal: (given, right) => {
      const ans = solutions(q)[0].map((i) => q.cards[i]), turned = given && !right && solutions(q).some((o) => o.length > 1 && [...o].sort().join() === [...given].sort().join());
      return b.compare(right || !given ? null : given.map((i) => q.cards[i]), right ? given.map((i) => q.cards[i]) : ans, { note: turned ? 'You picked the right matrices. It’s the order that’s off: the first one you play acts first.' : null });
    },
  };
}
function forge(q, { changed }) {
  const b = plane(q), m = [0, 0, 0, 0]; let touched = false, live = null;
  const cell = (i) => { const out = h('output', null, fmt(m[i])), step = (d) => { m[i] = Math.max(-9, Math.min(9, m[i] + d)); out.textContent = fmt(m[i]); touched = true; if (live) live([...m]); else changed(true); }; return h('div', null, h('button', { type: 'button', 'aria-label': 'Less', onclick: () => step(-1) }, '−'), out, h('button', { type: 'button', 'aria-label': 'More', onclick: () => step(1) }, '+')); };
  const cells = () => h('div', { class: 'forge' }, [0, 1, 2, 3].map(cell));
  const slip = (g) => (same([g[0], g[2], g[1], g[3]], q.m) ? 'You have the right numbers with rows and columns swapped. Each column is where one arrow lands, read downwards.' : q.was && same(g, q.was) ? 'That’s the same move again, not the one that undoes it.' : null);
  return {
    field: b.el, title: q.was ? 'Write the matrix that undoes this one:' : 'Write the one matrix that takes both points home.', sub: q.was ? null : routes(q), extra: q.was && square(q.was), panel: [cells()], value: () => (touched ? [...m] : null),
    reveal: (given, right) => b.compare(right || !given ? null : [given], [q.m], { note: given && slip(given), edit: (f) => { live = f; return cells(); } }),
  };
}

// ---------- Aim: an angle, and often a distance
function aim(q, { changed }) {
  let angle = 0, range = 150, given = null, t = 0, after = false;
  const on = '#f4f3ee', faint = 'rgba(255,255,255,.28)', yours = '#ffd866', truth = '#83c167';
  const far = q.image ? Math.max(q.wall, q.roof ?? 0, Math.abs(q.target[0]), Math.abs(q.target[1])) * 1.12 : q.circle || q.eigen ? 1.3 : 325;
  const b = board((g, w, k) => {
    const u = Math.min(w, k) / 2 / far, P = ([x, y]) => [w / 2 + x * u, k / 2 - y * u], O = P([0, 0]), dir = [Math.cos(rad(angle)), Math.sin(rad(angle))];
    seg(g, [0, O[1]], [w, O[1]], faint, 1); seg(g, [O[0], 0], [O[0], k], faint, 1);
    const R = q.circle || q.eigen ? 1 : far * 0.94;
    if (!q.image) { dot(g, O, R * u, null, faint); }
    for (let d = 0; d < 360; d += 15) { const l = d % 45 ? 5 : 10, z = q.image ? 34 / u : R; seg(g, P([Math.cos(rad(d)) * (z - l / u), Math.sin(rad(d)) * (z - l / u)]), P([Math.cos(rad(d)) * z, Math.sin(rad(d)) * z]), faint, 2); }
    if (q.image) { seg(g, [P([q.wall, 0])[0], 0], [P([q.wall, 0])[0], k], on, 5); if (q.roof) seg(g, [0, P([0, q.roof])[1]], [w, P([0, q.roof])[1]], on, 5); }
    if (given && q.target && (!q.image || t >= 0)) {
      if (q.beacon) { seg(g, O, P(q.beacon), faint, 2, [5, 6]); seg(g, P(q.beacon), P(q.target), faint, 2, [5, 6]); dot(g, P(q.beacon), 6, null, on); word(g, 'beacon', P(q.beacon)[0] + 10, P(q.beacon)[1] + 18, on, w); }
      if (q.from) { arrow(g, P(q.from), P(q.target), faint, 3); dot(g, P(q.from), 6, null, on); { const [x, y] = P(q.from), far = [P(q.target), P([0, 0])], wide = g.measureText('was here').width, gap = ([a, b]) => Math.min(...far.map(([u, v]) => Math.hypot(Math.max(a - u, 0, u - a - wide), v - b + 5))); const [a, b] = [[x + 12, y - 10], [x + 12, y + 20], [x - 12 - wide, y - 10], [x - 12 - wide, y + 20]].sort((m, n) => gap(n) - gap(m))[0]; word(g, 'was here', a, b, on, w); } }
      dot(g, P(q.target), 12, null, truth); dot(g, P(q.target), 4, truth); word(g, 'target', P(q.target)[0] + 17, P(q.target)[1] - 8, truth, w);
    }
    if (q.image) { // the shot, folded back off the walls
      const path = (a, stop, c) => { let d = [Math.cos(rad(a)), Math.sin(rad(a))], x = [0, 0], left = stop, n = 0; g.beginPath(); g.moveTo(...O); while (left > 0 && n++ < 4) { const hits = [[d[0] > 0 ? (q.wall - x[0]) / d[0] : Infinity, 0], [q.roof && d[1] > 0 ? (q.roof - x[1]) / d[1] : Infinity, 1]].filter(([v]) => v > 1e-6).sort((p, r) => p[0] - r[0])[0], go = Math.min(left, hits?.[0] ?? Infinity); x = [x[0] + d[0] * go, x[1] + d[1] * go]; g.lineTo(...P(x)); left -= go; if (left > 0) d = hits[1] ? [d[0], -d[1]] : [-d[0], d[1]]; } g.strokeStyle = c; g.lineWidth = 4; g.stroke(); return x; };
      const total = Math.hypot(...q.image); if (given) { if (t >= 1) path(q.answers[0], total, truth); dot(g, P(path(after ? angle : given.angle, total * Math.min(1, t), yours)), 6, yours); } else arrow(g, O, [O[0] + 62 * dir[0], O[1] - 62 * dir[1]], yours);
      dot(g, O, 5, on); return;
    }
    if (q.lines && given) q.lines.forEach(({ v }) => { const n = Math.hypot(...v), e = v.map((x) => (x / n) * 3); seg(g, P(e), P(e.map((x) => -x)), truth, 4); });
    else if (given && t >= 1) q.answers.forEach((a) => { const z = q.range ?? 1; arrow(g, O, P([Math.cos(rad(a)) * z, Math.sin(rad(a)) * z]), truth, 4); });
    const z = q.bearingOnly ? 1 : range; arrow(g, O, P([dir[0] * z, dir[1] * z]), yours);
    if (q.lines && given) { const v = apply(q.m, dir), n = Math.max(1, Math.hypot(...v) / 1.2); arrow(g, O, P(v.map((x) => x / n)), on, 3); }
    dot(g, O, 5, on);
  }, 'An arrow to aim');
  const A = h('b'), R = h('b'), slide = (id, max, get, set, out, say) => { const i = h('input', { type: 'range', id, min: 0, max, value: get(), 'aria-label': id === 'angle' ? 'Angle' : 'Distance', oninput: () => set(Number(i.value)) }); return { row: h('div', { class: 'dial' }, out, h('button', { type: 'button', 'aria-label': 'Less', onclick: () => set(get() - 1) }, '−'), i, h('button', { type: 'button', 'aria-label': 'More', onclick: () => set(get() + 1) }, '+')), sync: () => { i.value = get(); out.textContent = say(get()); } }; };
  const sync = () => { a.sync(); d.sync(); changed(true); b.paint(); };
  const a = slide('angle', 359, () => angle, (v) => { angle = norm(v); sync(); }, A, (v) => `${v}°`), d = slide('distance', 320, () => range, (v) => { range = Math.max(10, Math.min(320, v)); sync(); }, R, (v) => `${v} away`);
  const drag = (e) => { if (given && !after) return; if (e.type === 'pointermove' && !e.buttons) return; const z = b.el.getBoundingClientRect(), x = e.clientX - z.left - z.width / 2, y = z.height / 2 - (e.clientY - z.top); angle = Math.round(bearing([x, y])) % 360; if (!q.bearingOnly) range = Math.max(10, Math.min(320, Math.round((Math.hypot(x, y) / (Math.min(z.width, z.height) / 2)) * far))); sync(); };
  b.el.onpointerdown = (e) => { b.el.setPointerCapture(e.pointerId); drag(e); }; b.el.onpointermove = drag;
  a.sync(); d.sync();
  const deg = [10, 20, 30, 40, 45, 50, 60, 70, 80], table = !q.circle && !q.eigen && h('details', null, h('summary', null, 'Trig table'), h('table', null, h('tr', null, ['', 'sin', 'cos', 'tan'].map((x) => h('th', null, x))), deg.map((v) => h('tr', null, [`${v}°`, ...['sin', 'cos', 'tan'].map((fn) => Math[fn](rad(v)).toFixed(2))].map((x) => h('td', null, x))))));
  return {
    field: b.el, title: q.ask, extra: q.eigen && square(q.m), panel: [a.row, q.bearingOnly ? null : d.row, table], value: () => ({ angle, range }), ready: true,
    reveal: async (g0) => { given = g0 ?? { angle, range }; b.paint(); await b.play(q.image ? 1100 : 500, (x) => { t = x; }); after = q.eigen || q.image; return q.eigen ? h('p', null, 'Turn the yellow arrow. The white one is where the matrix sends it.') : q.image ? h('p', null, 'Turn the angle to try other shots.') : null; },
  };
}

// ---------- Bets: stake or pass, then watch forty futures
function bet(q, { changed }) {
  let share = 0, seen = false; const pays = Math.round(q.pays * 100);
  const luck = Array.from({ length: 40 }, () => Array.from({ length: 100 }, () => Math.random() < q.p));
  const b = board((g, w, k) => {
    const lo = Math.log(20), hi = Math.log(50000), Y = (v) => k - 24 - ((Math.log(Math.max(20, v)) - lo) / (hi - lo)) * (k - 40), X = (i) => 62 + (i / 100) * (w - 70);
    for (const v of [100, 1000, 10000]) { seg(g, [62, Y(v)], [w, Y(v)], v === 1000 ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.22)', 1); g.fillStyle = '#fff'; g.fillText(`£${fmt(v)}`, 0, Y(v) + 5); }
    word(g, '100 bets like this', w - 140, k - 4, '#fff', w);
    luck.forEach((run) => { let m = 1000; g.beginPath(); g.moveTo(X(0), Y(m)); run.forEach((win, i) => { m = Math.max(1, Math.min(1e9, m * (win ? 1 + q.pays * share : 1 - share))); g.lineTo(X(i + 1), Math.max(2, Y(m))); }); g.strokeStyle = m >= 1000 ? 'rgba(255,216,102,.75)' : 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; g.stroke(); });
  }, 'Forty possible futures, making this bet 100 times');
  const out = h('b', null, '£0'), why = h('p');
  const say = () => { out.textContent = `£${fmt(share * 1000)}`; if (seen) { const e = growth(q.p, q.pays, share), n = share ? Math.round((Math.exp(e) - 1) * 1000) / 10 : 0; why.textContent = share ? `At ${Math.round(share * 100)}% of your money each time, it ${n > 0 ? 'grows' : n < 0 ? 'shrinks' : 'stays level'}${n ? ` about ${Math.abs(n)}% a bet` : ''} in the long run.` : 'Staking nothing, nothing changes.'; b.paint(); } };
  const slider = h('input', { type: 'range', id: 'stake', min: 0, max: 75, value: 0, 'aria-label': 'Stake', oninput: () => { share = Number(slider.value) / 100; say(); changed(true); } });
  const head = h('div', { class: 'ask long' }, tex(`${q.ask}.`), h('p', null, `Win £${pays} for every £100 you stake.`));
  const stake = h('div', null, h('p', null, 'You have £1,000. Stake what you’d risk, or leave it at £0 to pass.'), h('div', { class: 'dial', style: 'grid-template-columns:auto 1fr' }, out, slider)), holder = h('div', { style: 'display:contents' }, head);
  return {
    field: holder, panel: [stake], value: () => share, ready: true, check: () => (share ? `Stake £${fmt(share * 1000)}` : 'Pass'),
    reveal: () => {
      const [won, came] = bets[q.bet].play(Math.random, q.of); seen = true;
      if (!share) { share = q.edge > 0 ? Math.round(best(q.p, q.pays) * 100) / 100 : 0.1; slider.value = share * 100; }
      head.style.margin = '0'; holder.append(b.el); say();
      return h('div', null, h('p', null, `This time: ${came}. ${won ? 'It came in.' : 'It didn’t come in.'} One result says little, so judge the choice, not the luck.`), h('div', { class: 'dial', style: 'grid-template-columns:auto 1fr;margin-top:8px' }, out, slider), why);
    },
  };
}

// ---------- Proofs
const press = (el, on) => el.setAttribute('aria-pressed', on);
function flaw(q, { changed }) {
  let line = null, because = null; const say = h('div');
  const pick = (i) => { line = i; because = null; rows.forEach((x, j) => press(x, j === i)); press(all, i === -1); const need = i >= 0; say.replaceChildren(...(need ? [reasons] : [])); [...opts.children].forEach((x) => press(x, false)); changed(!need); };
  const rows = q.lines.map((t, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(i) }, h('i', null, i + 1), h('span', null, tex(t))));
  const all = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(-1) }, 'Every line holds');
  const opts = h('div', { class: 'opts' }, q.because.map((t, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { because = i; [...opts.children].forEach((x, j) => press(x, j === i)); changed(true); } }, tex(t)))), reasons = h('div', null, h('p', { style: 'margin-bottom:8px' }, 'What’s wrong with it?'), opts);
  return {
    field: h('div', { class: 'lines' }, q.show ? picture(q.show) : null, rows), title: ['Claim: ', tex(q.claim)], sub: 'Tap the first line that doesn’t follow.', panel: [h('div', { class: 'opts' }, all), say], value: () => (line === null || (line >= 0 && because === null) ? null : { line, because }),
    reveal: (given) => { rows.forEach((x, i) => { x.disabled = true; if (i === q.bad) x.classList.add('true'); else if (given?.line === i) x.classList.add('false'); }); return q.bad < 0 ? null : h('p', { class: 'asked' }, `Line ${q.bad + 1}. `, tex(q.because[q.right])); },
  };
}
function next(q, { changed }) {
  let at = null; const opts = h('div', { class: 'opts' }, q.opts.map((t, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { at = i; [...opts.children].forEach((x, j) => press(x, j === i)); changed(true); } }, tex(t))));
  return {
    field: h('div', { class: 'lines' }, q.lines.map((t) => h('p', { class: 'given' }, tex(t)))), title: ['Claim: ', tex(q.claim)], sub: 'Which line carries the proof on?', panel: [opts], value: () => at,
    reveal: () => h('div', { class: 'opts' }, h('button', { type: 'button', class: 'true', disabled: true }, tex(q.opts[q.right]))),
  };
}
function order(q, { changed }) {
  const picked = []; const rows = q.mix.map((n) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { const i = picked.indexOf(n); if (i >= 0) picked.splice(i); else picked.push(n); show(); } }, h('i'), h('span', null, tex(q.lines[n]))));
  const show = () => { rows.forEach((x, j) => { const i = picked.indexOf(q.mix[j]); press(x, i >= 0); x.firstChild.textContent = i >= 0 ? i + 1 : '·'; }); changed(picked.length === q.mix.length); };
  const box = h('div', { class: 'lines' }, rows); show();
  return {
    field: box, title: ['Claim: ', tex(q.claim)], sub: 'Tap the lines in the order that makes a proof.', panel: [], value: () => (picked.length === q.mix.length ? [...picked] : null),
    reveal: (given, right) => { box.replaceChildren(...(right && given ? given : q.lines.map((_, i) => i)).map((n, i) => h('button', { type: 'button', disabled: true, class: given ? (given[i] === n ? 'true' : 'false') : '' }, h('i', null, i + 1), h('span', null, tex(q.lines[n]))))); return null; },
  };
}
export const views = { num, nums, text, pick, cards, forge, aim, bet, flaw, next, order };
