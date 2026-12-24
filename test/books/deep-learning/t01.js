import { V, after, ask, least, ns, nrows, prod, range, sum, vsum } from './kit.js';
/** A tensor as a flat list with its shape, for running small programs. */
const flat = (s) => { const n = prod(s); return { s, d: range(n) }; };
const pyRange = (c, n) => { const [a, b, st] = c.split(':'); if (!c.includes(':')) return null; const fix = (x, e) => (x === '' || x === undefined ? e : Number(x) < 0 ? n + Number(x) : Number(x)), out = []; for (let i = fix(a, 0); i < Math.min(n, fix(b, n)); i += Number(st || 1)) out.push(i); return out; };
const shp = (s) => ns(s);
const headline = [[/exactly one of/, /through one softmax/], [/any set of/, /each through its own/], [/measured quantities/, /plain numbers/], [/only whether it belongs/, /^1 score through a sigmoid/]];
export default {
  'kinds-of-problem': [(q) => { const [, re] = headline.find(([a]) => a.test(q.ask)); return (o) => re.test(o); }],
  'fit-by-hand': [
    (q) => { const w = ask(q).slice(0, 3), [y] = nrows(q).map((x) => x.slice(1)), x = q.show.table.head.slice(1).map(Number), L = w.map((k) => sum(x.map((a, i) => (k * a - y[i]) ** 2))), m = Math.min(...L); return [w[L.indexOf(m)], m]; },
    (q) => { const y = nrows(q)[0].slice(1), x = q.show.table.head.slice(1).map(Number); return least((w) => sum(x.map((a, i) => (w * a - y[i]) ** 2)), -50, 50); },
  ],
  'tensor-shapes': [
    (q) => { const a = ask(q).filter((x) => x !== -1), m = a.pop(), n = flat(a).d.length; return [n, a[0], n / m]; },
    (q) => { const s = ask(q), cuts = q.show.code.match(/\[(.*)\]/)[1].split(', '), out = []; cuts.forEach((c, i) => { const k = pyRange(c, s[i]); if (k) out.push(k.length); }); return out; },
    (q) => { const L = q.show.code.split('\n'), [b, n, d] = shp(L[0].split('==')[1]); let s = [b, n, d]; const fill = (a, tot) => { const k = -prod(a); return a.map((x) => (x === -1 ? tot / k : x)); };
      if (/@ \w\.transpose/.test(q.show.code)) { const a = fill(shp(L[1].split('reshape')[1]), prod(s)); const t = [a[0], a[2], a[1], a[3]]; return [t[0], t[1], t[2], t[2]]; }
      if (/cat/.test(q.show.code)) { const w = shp(L[1].split('==')[1]); return [s[0], s[1] + s[1], w[1]]; }
      if (/stack/.test(q.show.code)) { const k = Number(L[1].match(/\* (\d+)/)[1]); s = [b, k, n, d]; return [prod(s) / d, d]; }
      return fill(shp(L[2].split('reshape')[1]), prod(s)); },
  ],
  broadcasting: [
    (q) => { const [a, b] = [...q.ask.matchAll(/\(([^)]*)\)/g)].map((m) => ns(m[1])), k = Math.max(a.length, b.length), out = []; for (let i = 0; i < k; i++) { const x = a[a.length - 1 - i] ?? 1, y = b[b.length - 1 - i] ?? 1; if (x === y) out.push(x); else if (x === 1) out.push(y); else if (y === 1) out.push(x); else return 'error'; } return out.reverse(); },
    (q) => { const x = after(q, 'shape'), m = x[0], a = x.slice(2, 2 + m), n = x[3 + m], b = x.slice(4 + m, 4 + m + n), all = a.flatMap((u) => b.map((v) => u + v)); return [sum(all), Math.max(...all)]; },
    (q) => { const x = after(q, '`p` are'), p = x.slice(0, 3), y = after(q, '`y` are').slice(0, 3), all = p.flatMap((u) => y.map((v) => (u - v) ** 2)); return [sum(all) / 9, sum(p.map((u, i) => (u - y[i]) ** 2)) / 3]; },
  ],
  'axis-sums': [
    (q) => { const s = ask(q), c = q.show.code, ax = ns(c.match(/axis=(\([^)]*\)|\d)/)[1]), keep = /keepdims/.test(c), out = []; s.forEach((n, i) => { if (!ax.includes(i)) out.push(n); else if (keep) out.push(1); }); return out; },
    (q) => { const A = q.show.matrix, [i, j] = ask(q), ax = Number(q.ask.match(/axis=(\d)/)[1]), B = A.map((w, a) => w.map((x, b) => x / (ax ? sum(w) : A.reduce((t, z) => t + z[b], 0)) + 0 * a)); return [B[i][j], sum(B.flat())]; },
    (q) => { const u = after(q, 'u = (').slice(0, 3), v = after(q, 'v = (').slice(0, 3); return [sum(u.map(Math.abs)), Math.hypot(...u), Math.sqrt(sum(u.flatMap((a) => v.map((b) => (a * b) ** 2))))]; },
    (q) => { const A = q.show.matrix, [i, j] = after(q, 'entry'), s = A.map((w) => sum(w)); return [A[i][j] / s[j], A[i][j] / s[i]]; },
  ],
  'views-and-strides': [
    (q) => { const x = ask(q), s = x.slice(0, 3), by = x[3], ix = x.slice(-3); let n = 0, at = -1, a0 = -1; for (let i = 0; i < s[0]; i++) for (let j = 0; j < s[1]; j++) for (let k = 0; k < s[2]; k++) { if (i === ix[0] && j === ix[1] && k === ix[2]) at = n; if (i === 1 && !j && !k) a0 = n; n++; } return [a0, at * by]; },
    (q) => { const L = q.show.code.split('\n'), x = ns(L[0]), [i, j, v] = ns(L[2]), t = ns(L[3])[0], own = /clone|\+/.test(L[1]), y = own ? [...x] : x; y[i * 3 + j] = v; return sum(x.slice(0, t)); },
    (q) => { const [p, a, b, c, d, t] = ask(q); if (a !== b || c !== d) throw new Error('shapes'); return [(p * a * c + p * c * t) / 1e6, (a * c * t + p * a * t) / 1e6, Math.min(p * c, a * t) / 1e3]; },
  ],
  'table-to-tensor': [
    (q) => { const n = q.ask.match(/has (\d+) numeric/)[1], v = after(q, 'columns with').slice(0, 3), m = /Nothing/.test(q.ask) ? 0 : /One text column/.test(q.ask) ? 1 : Number(q.ask.match(/(\d) of the text/)[1]); return Number(n) + sum(v) + m; },
    (q) => { const v = after(q, 'column holds').slice(0, 4), m = sum(v) / 4, s = Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / 4), x = after(q, 'test value of')[0]; return [m, (x - m) / s]; },
    (q) => { const [a, b, c, d] = [...q.ask.matchAll(/£([\d,.]+)k/g)].map((m) => ns(m[1])[0]); return [Math.hypot(c - a, d - b) / Math.SQRT2, Math.sqrt((Math.log(c / a) ** 2 + Math.log(d / b) ** 2) / 2)]; },
  ],
};
export const judge = [
  [/photos and .* new kinds.*(cannot|will) name/, (m) => m[1] === 'cannot'], [/Ordering \d+ search.* (ranking|clustering) problem/, (m) => m[1] === 'ranking'], [/seconds of speech.*length (is not|is) fixed/, (m) => m[1] === 'is not'], [/number of buses.* (regression|classification)\./, (m) => m[1] === 'regression'],
  [/If 1 mail in (\d+) is junk.* is (right|wrong) most/, (m) => (1 - 1 / m[1] > 0.5) === (m[2] === 'right')], [/Data from \d+ summers (need not|must)/, (m) => m[1] === 'need not'],
];
void V; void vsum;
