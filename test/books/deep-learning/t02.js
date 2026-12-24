import { V, after, ask, least, mm, ns, range, slope, sum } from './kit.js';
/** Runs the little programs of the book with V. */
const run = (src) => { const env = {}, val = (t) => (/^-?\d/.test(t) ? new V(Number(t)) : env[t]); for (const l of src.split('\n')) { if (/^a, b, c/.test(l)) { const x = ns(l.split('=')[1]); ['a', 'b', 'c'].forEach((k, i) => { env[k] = new V(x[i]); }); continue; } const [out, e] = l.split(' = '); let m; if ((m = e.match(/^(\w+) \*\* 2$/))) env[out] = env[m[1]].mul(env[m[1]]); else if ((m = e.match(/^max\((\w+), 0\)$/))) env[out] = env[m[1]].relu(); else { m = e.match(/^(\S+) ([*+]) (\S+)$/); env[out] = m[2] === '*' ? val(m[1]).mul(val(m[3])) : val(m[1]).add(val(m[3])); } } return env; };
const graph = (q) => { const e = run(q.show.code); e.f.back(); return [e.f.v, e.a.g, e.b.g, e.c.g]; };
const bayes = (p, a, b) => { const N = 1e9, ill = N * p * a, well = N * (1 - p) * b; return ill / (ill + well); };
export default {
  'graph-gradient': [graph, graph, graph],
  'forward-or-reverse': [
    (q) => { const [n, m] = ask(q); return [n, m]; },
    (q) => { const [n, a, b] = [...q.ask.matchAll(/R\^\{(\d+)\}/g)].map((m) => Number(m[1])); let one = 0, two = 0; const cost = (x, y, z) => x * y * z; one = cost(1, b, a) + cost(1, a, n); two = cost(b, a, n) + cost(1, b, n); return [one, two]; },
    (q) => { const [L, m] = ask(q), k = after(q, 'with k =')[0], f = (x) => (L / x + x) * m; return [L * m, f(k), Math.min(...range(L, (i) => f(i + 1)))]; },
  ],
  'autograd-bookkeeping': [
    (q) => { const L = q.show.code.split('\n'), x = ns(L[0])[0], a = ns(L[1])[0], b = ns(L.find((l) => /\* x\)\./.test(l)))[0]; const g1 = slope((t) => a * t * t, x), g2 = b; return Math.round((/zero_/.test(q.show.code) ? 0 : g1) + g2); },
    (q) => { const L = q.show.code.split('\n'), x0 = ns(L[0])[0], k = ns(L[1])[0], x = new V(x0), y = x.mul(x).mul(k), z = /y\.detach/.test(L[2]) ? x.mul(y.v) : /x\.detach/.test(L[2]) ? y.mul(x.v) : y.mul(x); z.back(); return x.g; },
    (q) => { const A = q.show.matrix, x = after(q, '`x` = (').slice(0, 3).map((t) => new V(t)), v = after(q, 'tensor([').slice(0, 2), y = A.map((w) => w.map((a, j) => x[j].mul(a)).reduce((s, t) => s.add(t))); y[0].mul(v[0]).add(y[1].mul(v[1])).back(); return x.map((t) => t.g); },
    (q) => { const L = q.show.code.split('\n'), a = new V(ns(L[0])[0]), top = ns(L[2])[0], k = ns(L[3])[0]; let b = a.mul(ns(L[1])[0]); while (b.v < top) b = b.mul(k); const m = L[4].match(/b ([+-]) (\d+)/), f = m ? b.add((m[1] === '-' ? -1 : 1) * m[2]) : b.mul(a); f.back(); return [f.v, a.g]; },
  ],
  'two-tests': [
    (q) => { const [p, se, fp] = ask(q); return bayes(p / 100, se / 100, fp / 100); },
    (q) => { const p = ask(q)[0] / 100, se = after(q, 'finds')[0] / 100, fp = after(q, 'Each flags')[0] / 100, both = after(q, 'healthy person')[0] / 100; return [bayes(p, se * se, both), bayes(p, se * se, fp * fp)]; },
  ],
  'noise-that-stays': [
    (q) => { const [n, e, t] = ask(q); const k = Math.round(e / t); return [n * k * k, Math.sqrt((e * e * n) / (2 * n))]; },
    (q) => { const [s, n] = ask(q); return [s * s + (s * s) / n, (s * s) / n, s * s]; },
    (q) => { const [p, e, d] = ask(q), z = after(q, 'z =')[0], f = (n) => (p * (1 - p)) / (n * e * e), n1 = least((n) => Math.abs(Math.log(f(n) / d)), 1, 1e8), sd = e / z; return [n1, (p * (1 - p)) / sd ** 2]; },
  ],
};
void mm; void sum;
