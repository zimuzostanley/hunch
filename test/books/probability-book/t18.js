// Chapter 18. Probabilities are found from the distributions themselves, never from a transform; transforms are tested by
// numerical derivatives and integrals. Line order in spinning-average[3] is by reading; its limit is checked numerically.
import { assert, range, add, close, area, C, sameLetters, sameClaims, ordered, bell } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const conv = (a, b) => { const o = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; };
/** Claims whose value is a formula: the formula is compared as text with the one found here. */
const sameWords = (q, truth) => sameLetters(q, q.data.claims.map(([name, v]) => { const t = truth(name); return typeof t === 'boolean' ? t : String(Array.isArray(v) ? v[0] / v[1] : v) === String(t); }));
const TOP = 150, bin = (n, p) => range(0, n).map((k) => C(n, k) * p ** k * (1 - p) ** (n - k)), poi = (m) => { const o = [Math.exp(-m)]; for (let k = 1; k <= TOP; k++) o.push((o[k - 1] * m) / k); return o; }, geo = (p) => range(0, TOP).map((k) => p * (1 - p) ** k);
const law = { bin: (o) => bin(o.n, o.p), poi: (o) => poi(o.l), geo: (o) => geo(o.p) };
const table = (ks, w) => { const o = Array(Math.max(...ks) + 1).fill(0); ks.forEach((k, i) => { o[k] += w[i]; }); return o; };
/** Law of a sum of N copies of X, by conditioning on N. */
const compound = (N, X, upto) => { let pw = [1], out = Array(upto + 1).fill(0); N.forEach((p) => { range(0, upto).forEach((k) => { out[k] += p * (pw[k] ?? 0); }); pw = conv(pw, X).slice(0, upto + 1); }); return out; };
const h = 1e-3, d1 = (f) => (f(h) - f(-h)) / 2 / h, d2 = (f) => (f(h) - 2 * f(0) + f(-h)) / h / h;
const toFn = (x) => (Array.isArray(x) ? (t) => add(x.map(([w, a]) => w * Math.exp(a * t))) : 'lin' in x ? (t) => 1 + x.lin * t : 'cos' in x ? (t) => Math.cos(x.cos * t) : 'rate' in x ? (t) => x.rate / (x.rate - t) : 'l' in x ? (t) => Math.exp(x.l * (Math.exp(x.a * t) - 1)) : (t) => Math.exp(x.m * t + x.v * t * t));
/** Extinction by a given generation, from the smallest fixed point reached by iterating. */
const gone = (w, n) => { let s = 0; for (let i = 0; i < n; i++) s = w.reduce((t, p, k) => t + p * s ** k, 0); return s; };

export default {
  'coat-rack': [
    (q) => { const { w, D, ks, two } = q.data, X = table(ks, w.map((x) => x / D)), S = conv(X, X); return sameClaims(q, (k) => ({ zero: X[0], flip: add(X.map((p, i) => (i % 2 ? -p : p))), even: add(X.filter((_, i) => i % 2 === 0)), mean: add(X.map((p, i) => i * p)), pair: S[two], deg: conv(S, X).length - 1 })[k], 1e-9); },
    null,
    (q) => { const S = q.data.kinds.map((k, i) => law[k](q.data.it[i])).reduce(conv); return is(q, add(S.filter((_, i) => i % 2 === (q.data.odd ? 1 : 0))), 1e-6); },
    (q) => { const { kind, w, one } = q.data; return is(q, compound(law[kind](q.data), w, 1)[one ? 1 : 0], 1e-6); },
  ],
  fingerprints: [
    // A real moment generating function is 1 at 0 and has a convex logarithm.
    (q) => sameLetters(q, q.data.f.map((x) => { const f = toFn(x); return Math.abs(f(0) - 1) < 1e-9 && [-0.05, 0, 0.05].every((t) => d2((u) => Math.log(f(t + u))) > -1e-6); })),
    (q) => { const { kind, a, b, at } = q.data; return is(q, law[kind](q.data)[(at - b) / a], 1e-7); },
    (q) => { const { kind, a, b, w, c, X } = q.data, e = (k) => (x) => (x >= 0 ? k * Math.exp(-k * x) : 0), tail = (f, x) => 1 - area(f, 0, x, 4000); if (kind === 'atom') return is(q, 1 - w - (1 - w) * area(e(a), 0, X, 4000), 1e-5); if (kind === 'mix') return is(q, tail((x) => w * e(a)(x) + (1 - w) * e(b)(x), X), 1e-5); if (kind === 'shift') return is(q, 1 - area(e(a), 0, X - c, 4000), 1e-5); return is(q, tail((s) => area((x) => a * a * Math.exp(-a * x - a * (s - x)), 0, s, 60), X), 1e-4); },
    (q) => {
      const { l, c, n, v, m, a, b, w, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad];
      if (version === 0) { const term = (k, t) => m * k + (v / 2) * k * k + k * Math.log(t) - add(range(1, k).map(Math.log)); return term(4000, 1e-3) > term(2000, 1e-3) && term(4000, 1e-3) > 0 && /series converge/.test(bad); }
      if (version === 1) { const t = 0.2 * l / (c + 1), true1 = area((x) => l * Math.exp(-l * x + t * (c + 1) * x), 0, 60 / l, 20000), said = (l / (l - t)) * (l / (l - c * t)); return !close(true1, said, 1e-3) && close(true1, l / (l - (c + 1) * t), 1e-3 * true1) && /So \$E\[e/.test(bad); }
      if (version === 2) return n > 1 && close(((c * n) * 1) / n, c) && /So the average has/.test(bad);
      const sd = Math.sqrt(w), g = (t) => area((x) => bell(x, m, w) * Math.exp(t * (a * x + b)), m - 12 * sd, m + 12 * sd, 6000), k = (t) => Math.log(g(t)); return q.bad === -1 && close((k(0.01) - k(-0.01)) / 0.02, a * m + b, 1e-3 * (a * m + b)) && close((k(0.01) + k(-0.01)) / 1e-4, a * a * w, 1e-2 * a * a * w);
    },
  ],
  'spinning-average': [
    (q) => { const { vals, w, t } = q.data; return [Math.cos, Math.sin].every((f, i) => close(q.fields[i].answer, add(vals.map((x, j) => w[j] * f(t * x))), 1e-9)); },
    // Every claim is tried on a lopsided three-point variable and on a normal, both with the stated mean and variance.
    (q) => {
      const { m, s2, a, b, n } = q.data, s = Math.sqrt(s2), pts = [[m - s / 2, 0.8], [m + 2 * s, 0.2]], mul = ([u, v], [x, y]) => [u * x - v * y, u * y + v * x], phi = (t, sc = 1, sh = 0) => [Math.cos, Math.sin].map((f) => add(pts.map(([x, p]) => p * f(t * (sc * x + sh))))), same = (x, y) => close(x[0], y[0], 1e-9) && close(x[1], y[1], 1e-9), T = [0.3, 0.7, 1.9], turn = (t) => [Math.cos(b * t), Math.sin(b * t)], sum = (t) => range(1, n).reduce((o) => mul(o, phi(t)), [1, 0]);
      assert.ok(close(add(pts.map(([x, p]) => x * p)), m) && close(add(pts.map(([x, p]) => (x - m) ** 2 * p)), s2));
      const E2 = add(pts.map(([x, p]) => x * x * p)), im = (c) => (c === 1 ? 'i' : c === -1 ? '-i' : `${c}i`), pw = (t, k) => range(1, k).reduce((o) => mul(o, phi(t)), [1, 0]);
      const aff = { good: T.every((t) => same(phi(t, a, b), mul(turn(t), phi(a * t)))), bad: T.every((t) => same(phi(t, a, b), mul(turn(t), pw(t, a)))) }; assert.ok(aff.good && !aff.bad && T.every((t) => same(sum(t), pw(t, n))) && !T.every((t) => same(sum(t), phi(n * t))));
      return sameWords(q, (k) => ({ d1: im(m), d2: String(Math.round(-E2)), size: 1, real: T.every((t) => Math.abs(phi(t)[1]) < 1e-9), aff: `e^{${b === 1 ? '' : b}it}\\varphi(${a}t)`, copies: `\\varphi(t)^{${n}}`, conj: T.every((t) => same(phi(-t), [phi(t)[0], -phi(t)[1]])), zero: Math.abs(Math.cos(Math.PI / 2)) > 1e-9 })[k]);
    },
    // The density of the sum of Cauchy variables is rebuilt from the characteristic function by the inversion integral.
    (q) => { const { kind, c, d, n, a, b, x, out } = q.data, s = kind === 'avg' ? (n * c) / n : kind === 'sum' ? n * c : a * c + b * d, f = (y) => area((t) => Math.cos(t * y) * Math.exp(-t), 0, 40, 1200) / Math.PI, p = 2 * area(f, 0, x / s, 60); return is(q, out ? 1 - p : p, 1e-3); },
    (q) => { const { m, v } = q.data, s = Math.sqrt(v), n = 4000, t = 1.3, ph = (u) => [0.8 * Math.cos(-u / 2) + 0.2 * Math.cos(2 * u), 0.8 * Math.sin(-u / 2) + 0.2 * Math.sin(2 * u)], [x, y] = ph(t / Math.sqrt(n)), R = Math.hypot(x, y) ** n, A = Math.atan2(y, x) * n; return ordered(q, close(R * Math.cos(A), Math.exp(-t * t / 2), 1e-2) && close(0.8 * (m - s / 2) + 0.2 * (m + 2 * s), m) && q.claim.includes(`mean ${m} and variance ${v}`)); },
  ],
  'lines-that-die': [
    (q) => { const { w, k, g } = q.data, m = w[1] + 2 * w[2], d = Math.abs(m - 1) < 1e-9 ? 1 : gone(w, 20000); return sameClaims(q, (x) => ({ mean: (() => { let Z = [0, 1]; range(1, g).forEach(() => { Z = compound(Z, w, 2 ** g); }); return add(Z.map((p, i) => p * i)); })(), sure: d > 0.999999, ever: d, start: d ** k, two: gone(w, 2) })[x], 1e-6); },
    (q) => { const { kind, p, a, c, t } = q.data, w = kind === 'geo' ? range(0, 150).map((k) => p * (1 - p) ** k) : [a, 1 - a - c, c], d = gone(w, 700); let k = 1; while (1 - d ** k < t) k++; return q.answer === k; },
  ],
};
