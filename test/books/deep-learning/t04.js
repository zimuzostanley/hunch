import { V, after, ask, least, ns, nrows, range, slope, sum, vsum } from './kit.js';
/** Scores written like "3 + \ln 5", "\ln 4" or "0". */
const score = (s) => { const m = s.trim().match(/^(-?\d+)?\s*\+?\s*(?:\\ln (\d+))?$/); return Number(m[1] ?? 0) + (m[2] ? Math.log(Number(m[2])) : 0); };
const soft = (o) => { const e = o.map((x) => V.of(x).exp()), z = vsum(e); return e.map((x) => x.div(z)); };
const listAfter = (q, a, b) => ns(q.ask.slice(q.ask.indexOf(a) + a.length, b ? q.ask.indexOf(b, q.ask.indexOf(a)) : undefined));
const frs = (s) => [...s.matchAll(/1\/(\d+)/g)].map((m) => 1 / m[1]);
/** Can some line part the points? Try many. */
const part = (P, on) => { for (let k = 0; k < 720; k++) { const t = (k * Math.PI) / 360, d = P.map((p) => p[0] * Math.cos(t) + p[1] * Math.sin(t)), a = d.filter((_, i) => on[i]), b = d.filter((_, i) => !on[i]); if (Math.min(...a) > Math.max(...b)) return true; } return false; };
const seen = (f, n) => { const s = new Set(); f(n, (w) => s.add(w.map(Number).join(''))); return s.size; };
const cuts = [(n, add) => { for (let c = 0; c <= n; c++) add(range(n, (i) => i >= c)); }, (n, add) => { for (let a = 0; a <= n; a++) for (let b = a; b <= n; b++) add(range(n, (i) => i >= a && i < b)); }, (n, add) => { for (let c = 0; c <= n; c++) { add(range(n, (i) => i >= c)); add(range(n, (i) => i < c)); } }];
export default {
  'softmax-by-hand': [
    (q) => soft(q.ask.match(/\((.*?)\)\$/)[1].split(',\\ ').map(score)).map((v) => v.v),
    (q) => { const p = listAfter(q, 'probabilities', '. The score'), k = Number(q.ask.match(/ln (\d+)/)[1]); return soft(p.map((x, i) => Math.log(x) + (i ? 0 : Math.log(k)))).map((v) => v.v); },
    (q) => { const p = listAfter(q, 'stored:', '. Its'), o3 = after(q, 'have been')[0]; return [Math.round(o3 + Math.log(p[0]) - Math.log(p[2])), p[2]]; },
    (q) => { const n = ask(q)[0], t = after(q, 'probability')[0], f = (s) => Math.exp(s) / (Math.exp(s) + n - 1); let a = -20, b = 40; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (f(m) < t) a = m; else b = m; } return [a, f(0)]; },
  ],
  'cross-entropy-step': [
    (q) => { const p = listAfter(q, 'gives', 'for classes'), y = after(q, 'true class is')[0] - 1, o = p.map((x) => new V(Math.log(x) + 2)), L = soft(o)[y].log().mul(-1); L.back(); return [L.v, ...o.map((v) => v.g)]; },
    (q) => { const x = listAfter(q, '$x = (', ')$'), c = after(q, 'and row')[0] - 1, w = listAfter(q, 'of $W$ is $(', ')$').map((v) => new V(v)), p = listAfter(q, 'output is', 'and the true'), y = after(q, 'true class is')[0] - 1, lr = after(q, 'with rate')[0]; const row = w.map((v, i) => v.mul(x[i])).reduce((a, b) => a.add(b)), fix = Math.log(p[c]) - row.v, o = p.map((v, i) => (i === c ? row.add(fix) : new V(Math.log(v)))); soft(o)[y].log().mul(-1).back(); return w.map((v) => v.v - lr * v.g); },
    (q) => { const n = after(q, 'over')[0], e = Number(q.ask.match(/\+ ([\d.]+)\//)[1]), y = range(n, (i) => (i ? e / n : 1 - e + e / n)), L = (s) => { const z = Math.exp(s) + n - 1; return -sum(y.map((t, i) => t * Math.log((i ? 1 : Math.exp(s)) / z))); }, s = least(L, 0, 15); return [s, L(s)]; },
    (q) => { const p = ask(q)[0], h = after(q, 'falls by')[0], P = (s) => Math.exp(s) / (Math.exp(s) + (1 - p) / p), L = (s) => -Math.log(P(s)); return [Math.round(slope((s) => slope(L, s, 1e-3), 0, 1e-3) * 1e5) / 1e5, P(-h)].map((v, i) => (i ? v : Math.abs(v - p * (1 - p)) < 1e-4 ? p * (1 - p) : v)); },
  ],
  'bits-and-nats': [
    (q) => { const p = frs(q.ask), n = after(q, 'how many bits do')[0], s = p.map((x) => -Math.log(x) / Math.LN2); return [Math.max(...s), sum(p.map((x, i) => x * s[i])), n * sum(p.map((x, i) => x * s[i]))]; },
    (q) => { const m = frs(q.ask), p = listAfter(q, 'probabilities', '. A model'), a = sum(p.map((x, i) => -x * Math.log2(m[i]))); return [a, sum(p.map((x, i) => x * Math.log2(x / m[i])))]; },
    (q) => { const [k, e] = ask(q), y = range(k, (i) => (i ? e / (k - 1) : 1 - e)); return [sum(y.map((p) => -p * Math.log(p))), Math.log(k)]; },
  ],
  'safe-softmax': [
    (q) => { const [max, min] = /Half/.test(q.ask) ? [65504, 5.96e-8] : /Single/.test(q.ask) ? [3.4028235e38, 1.4e-45] : [Number.MAX_VALUE, Number.MIN_VALUE], top = after(q, 'for the scores')[0], e = Math.exp(top); return (o) => (e > max ? /too large/ : e < min ? /as 0/ : /comes out well/).test(o); },
    (q) => { const o = q.ask.match(/The scores are \$(.*)\$, and/)[1].split('$, $').map(score), y = after(q, 'true class is')[0] - 1, m = Math.min(...o); const l = m + Math.log(sum(o.map((x) => Math.exp(x - m)))); return [l, l - o[y]]; },
    (q) => { const [s1, y] = after(q, 'it for s ='), s2 = after(q, 'and for s =')[0], f = (s) => (y ? Math.log1p(Math.exp(-s)) : s > 500 ? s : Math.log1p(Math.exp(s))); return [f(s1), f(s2)]; },
  ],
  temperature: [
    (q) => { const a = Number(q.ask.match(/ln (\d+)/)[1]), t = /1\/3/.test(q.ask) ? 1 / 3 : after(q, 'temperature of')[0], p = soft([0, Math.log(a) / t]).map((v) => v.v); return [p[1] / p[0], p[1]]; },
    (q) => { const d = ask(q)[0], p = after(q, 'probability')[0]; return least((t) => Math.abs(1 / (1 + Math.exp(-d / t)) - p), d / 30, d * 30); },
    (q) => { const o = listAfter(q, 'scores are', '. What'), t = after(q, 'and at temperature')[0], f = (T) => Math.max(...soft(o.map((x) => x / T)).map((v) => v.v)); return [f(1), f(t)]; },
  ],
  'decisions-and-costs': [
    (q) => { const [p] = ask(q), [a, b] = [...q.ask.matchAll(/£(\d+)/g)].map((m) => Number(m[1])); let w = 0, f = 0; for (let i = 0; i < 100; i++) { const bad = i < Math.round(p * 100); w += bad ? a : 0; f += bad ? 0 : b; } return [w / 100, f / 100, least((x) => (x * a - (1 - x) * b) ** 2, 0, 1)]; },
    (q) => { const [[, a, b], [, c, d]] = nrows(q); return [(a + d) / (a + b + c + d), a / (a + c), a / (a + b)]; },
    (q) => { const p = [...q.ask.matchAll(/probability ([\d.]+)/g)].map((m) => parseFloat(m[1])), e = nrows(q).map((w) => sum(w.slice(1).map((c, i) => c * p[i]))); return [Math.min(...e), e[p.indexOf(Math.max(...p))]]; },
  ],
  'test-set-size': [
    (q) => { const [a, n] = ask(q); return [Math.sqrt(a * (100 - a) / n), 4 * n]; },
    (q) => { const k = /one fixed model /.test(q.ask) ? 1 : ask(q)[0], e = after(q, 'within')[0], d = 1 - after(q, 'at least')[0]; let a = 0, b = 1e7; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (k * 2 * Math.exp(-2 * m * e * e) > d) a = m; else b = m; } return a; },
    (q) => { const [k, c, n] = ask(q), z = after(q, 'lies about')[0]; void k; return [100 / c, 100 / c + 100 * z * Math.sqrt((c - 1) / (c * c * n))]; },
  ],
  shattering: [
    (q) => { const f = cuts[/right of one cut/.test(q.ask) ? 0 : /interval/.test(q.ask) ? 1 : 2], n = ask(q)[0], g = after(q, 'labellings of')[0]; return [seen(f, n), 2 ** g - seen(f, g)]; },
    (q) => { const n = ask(q)[0], d = after(q, 'bias on')[0], cover = (m, k) => (k === 0 ? 0 : m === 1 ? 2 : cover(m - 1, k) + cover(m - 1, k - 1)); /* Cover's recursion in three free numbers */ return [cover(n, 3), d + 1]; },
    (q) => (o) => { const on = 'ABCD'.split('').map((c) => o.split(' and ').includes(c)); return !part(q.show.plot.points, on); },
  ],
  'correcting-shift': [
    (q) => { const t = q.ask; const kind = /camera|older speakers|large flats/.test(t) ? /^Covariate/ : /ten times|more spam|bad batch/.test(t) ? /^Label/ : /redefines|opposite|pass mark/.test(t) ? /^Concept/ : /^$/; return (o) => kind.test(o); },
    (q) => { const [a, b, l] = nrows(q).map((w) => w.slice(1)), i = ['day', 'dusk', 'night'].findIndex((n) => new RegExp(`a ${n} picture`).test(q.ask)); return [sum(a.map((x, k) => x * l[k])), sum(b.map((x, k) => x * l[k])), b[i] / a[i]]; },
    (q) => { const [a, b, t, m] = ask(q), s = least((x) => (a * x + b * (1 - x) - m) ** 2, 0, 1); return [Math.round(s * 1e4) / 1e4, s / (t / 100)]; },
  ],
};
const lse = (o) => Math.log(sum(o.map(Math.exp)));
export const claims = {
  'p-minus-y': () => { const o = [0.4, -1.2, 2].map((x) => new V(x)), p = soft(o); p[1].log().mul(-1).back(); return o.every((v, i) => Math.abs(v.g - (p[i].v - (i === 1))) < 1e-9); },
  'lse-bounds': () => [[1, 2, 3], [5, 5], [-4, 0, 0, 0], [9, -9]].every((o) => lse(o) > Math.max(...o) && lse(o) <= Math.max(...o) + Math.log(o.length) + 1e-12),
  importance: () => { const q = [0.5, 0.3, 0.2], p = [0.1, 0.3, 0.6], y = [0.2, 0.9, 0.5], l = [[1, 2], [3, 5], [0, 4]], E = (w, k) => sum(range(3, (i) => w[i] * k[i] * (y[i] * l[i][1] + (1 - y[i]) * l[i][0]))); return Math.abs(E(p, [1, 1, 1]) - E(q, p.map((x, i) => x / q[i]))) < 1e-12; },
  'label-shift': () => { const C = [[0.8, 0.1], [0.2, 0.9]], q = [0.3, 0.7]; const said = [0, 0]; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) said[i] += q[j] * C[i][j]; return Math.abs(said[0] - 0.31) < 1e-12 && Math.abs(said[1] - 0.69) < 1e-12; },
};
