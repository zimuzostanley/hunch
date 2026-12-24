// Chapter 17. Sums are formed the long way: every pair of faces, or a fine grid of splits. Families are tested by comparing the
// true distribution of the sum with the member of the family that has the same mean and variance.
// Line order in split-the-total[2] is by reading; its claim is checked by convolution.
import { assert, range, add, close, area, C, sameLetters, sameClaims, ordered, numsIn } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const two = (q, a, b, tol = 1e-3) => { assert.ok(Math.abs(q.fields[0].answer - a) < tol && Math.abs(q.fields[1].answer - b) < tol, `${q.ask}: ${a}, ${b}`); return true; };
const bin = (n, p) => range(0, n).map((k) => C(n, k) * p ** k * (1 - p) ** (n - k));
const poi = (m, top) => { const o = [Math.exp(-m)]; for (let k = 1; k <= top; k++) o.push((o[k - 1] * m) / k); return o; };
const neg = (n, p, top) => range(0, top).map((k) => (k < n ? 0 : C(k - 1, n - 1) * p ** n * (1 - p) ** (k - n)));
const conv = (a, b) => { const o = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; };
const gammaFn = (a) => { let g = 1; for (let i = 2; i < a; i++) g *= i; return g; };
const gam = (a, b) => (x) => (x > 0 ? (b ** a * x ** (a - 1) * Math.exp(-b * x)) / gammaFn(a) : 0), nor = (m, v) => (x) => Math.exp(-((x - m) ** 2) / 2 / v) / Math.sqrt(2 * Math.PI * v);
const stats = (p) => { const m = add(p.map((x, k) => k * x)); return [m, add(p.map((x, k) => (k - m) ** 2 * x))]; };
const alike = (a, b, tol = 1e-7) => range(0, Math.min(60, Math.max(a.length, b.length) - 1)).every((k) => Math.abs((a[k] ?? 0) - (b[k] ?? 0)) < tol);
const TOP = 90;
/** Does the sum of two independent members lie in the family? Compare with the member of the same mean and variance. */
const member = {
  bin: (a, p, b, q) => { const S = conv(bin(a, p), bin(b, q)), [m, v] = stats(S), t = 1 - v / m, n = m / t; return Math.abs(n - Math.round(n)) < 1e-7 && alike(S, bin(Math.round(n), t)); },
  poi: (a, b) => { const S = conv(poi(a, TOP), poi(b, TOP)).slice(0, TOP); return alike(S, poi(stats(S)[0], TOP)); },
  gam: (a, l, b, m) => { const mean = a / l + b / m, v = a / l / l + b / m / m, r = mean / v, s = (mean * mean) / v; return Math.abs(s - Math.round(s)) < 1e-7 && [0.5, 1, 1.6].every((t) => close(area((x) => gam(a, l)(x) * gam(b, m)(t * mean - x), 0, t * mean, 2000), gam(Math.round(s), r)(t * mean), 1e-5)); },
  nor: (m, v, n, w) => [-1, 0, 1.5].every((t) => { const s = m + n + t * Math.sqrt(v + w); return close(area((x) => nor(m, v)(x) * nor(n, w)(s - x), m - 9 * Math.sqrt(v), m + 9 * Math.sqrt(v), 1500), nor(m + n, v + w)(s), 1e-5); }),
};
/** closure[0] of the first pass: exactly the option marked right describes the sum. */
export const closureCheck = (q) => {
  const x = numsIn(q.ask), f = q.data.fam, near = (g, h) => g.every((t, i) => Math.abs(t - h[i]) < 1e-6), read = (o) => numsIn(o);
  const S = f === 'bin' ? conv(bin(x[0], x[1]), bin(x[2], x[3])) : f === 'poi' ? conv(poi(x[0], TOP), poi(x[1], TOP)).slice(0, 60) : f === 'neg' ? conv(neg(x[0], x[1], TOP), neg(x[2], x[3], TOP)).slice(0, TOP) : null;
  const dens = f === 'gam' ? [0.6, 1, 1.5].map((t) => t * (x[0] / x[1] + x[2] / x[3])) : [-1, 0, 1].map((t) => x[0] + x[2] + t * Math.sqrt(x[1] + x[3])), D = f === 'gam' ? dens.map((s) => area((u) => gam(x[0], x[1])(u) * gam(x[2], x[3])(s - u), 0, s, 2000)) : f === 'nor' ? dens.map((s) => area((u) => nor(x[0], x[1])(u) * nor(x[2], x[3])(s - u), x[0] - 9 * Math.sqrt(x[1]), x[0] + 9 * Math.sqrt(x[1]), 1500)) : null;
  const says = q.options.map((o) => { if (/Not a member/.test(o)) return null; const n = read(o); if (f === 'bin') return n[1] <= 1 && alike(S, bin(n[0], n[1]), 1e-6); if (f === 'poi') return alike(S, poi(n[0], 59), 1e-6); if (f === 'neg') return alike(S, neg(n[0], n[1], TOP), 1e-6); return near(D, dens.map((f === 'gam' ? gam : nor)(n[0], n[1]))); });
  const inside = f === 'poi' ? member.poi(x[0], x[1]) : f === 'neg' ? x[1] === x[3] : member[f](...x); return q.options.every((o, i) => (i === q.right) === (says[i] === null ? !inside : says[i]));
};
/** P(sum of uniforms on (0, a), (0, b), (0, c) <= s), slice by slice. */
const box = (a, b, c, s) => area((x) => area((y) => Math.min(c, Math.max(0, s - x - y)) / c, 0, b, 60), 0, a, 120) / a / b;

export default {
  'split-the-total': [
    (q) => { const { a, b, s, t, mirror } = q.data, n = Array(a + b + 2).fill(0); for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) n[x + y]++; const big = Math.max(...n); return sameClaims(q, (k) => ({ s: n[s] / a / b, modes: n.filter((x) => x === big).length, peak: big / a / b, mirror: n[t] === n[mirror], near: n[t] === n[t + 1], mean: add(n.map((x, i) => x * i)) / a / b })[k]); },
    (q) => { const { x, s } = q.data, [a, b] = q.fields.map((f) => f.answer), S = conv(x, [1 - a - b, a, b]); return S.every((v, i) => close(v, s[i])) && [1 - a - b, a, b].every((v) => v > 0); },
    (q) => { const { l, m } = q.data, S = conv(poi(l, 60), poi(m, 60)).slice(0, 60); return ordered(q, alike(S, poi(l + m, 59)) && q.claim.includes(`mean ${l + m}.`)); },
  ],
  'slide-and-overlap': [
    null,
    (q) => { const { kind, a, b, s } = q.data, e = (l) => (x) => (x >= 0 ? l * Math.exp(-l * x) : 0); return is(q, kind === 'ue' ? area((x) => e(a)(s - x) / b, 0, Math.min(b, s), 2000) : area((x) => e(a)(x) * e(kind === 'ee' ? b : a)(s - x), 0, s, 2000), 1e-5); },
    (q) => { const { a, b, l, m, p, q: t, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad], f = (s) => Math.max(0, Math.min(a, s) - Math.max(0, s - b)) / a / b; if (version === 0) return !close(f(0.1 * a), f((a + b) / 2)) && /equally many ways/.test(bad); if (version === 1) return ((l * m) / (m - l)) * (Math.exp(l) - Math.exp(m)) < 0 && /every real/.test(bad); if (version === 2) return !member.bin(1, p, 1, t) && /always binomial/.test(bad); return q.bad === -1 && [0, 0.5, 1].every((w) => close(f(a + w * (b - a)), 1 / b)); },
    (q) => { const { kind, L, u, a, b, c, s } = q.data; if (kind === 'mix') return is(q, box(a, b, c, s), 4e-3); if (kind === 'cdf') return is(q, box(1, 1, 1, u), 2e-3); const tent = (t) => Math.max(0, 1 - Math.abs(t - 1)); return is(q, area((x) => tent(u - x), 0, 1, 4000) / L, 1e-5); },
  ],
  'stay-in-the-family': [
    (q) => { const { names, a, b, p, q: t, l, m, mu, v } = q.data, geo = (n) => neg(n, p, TOP); return sameLetters(q, names.map((k) => ({ bin: () => member.bin(a, p, b, p), binq: () => member.bin(a, p, b, t), poi: () => member.poi(a, b), gam: () => close(gam(2, l)(1 / l), gam(1, l / 2)(1 / l), 1e-3), gamma: () => member.gam(a, l, b, l), gammaq: () => member.gam(a, l, b, m), nor: () => member.nor(mu, v, a, b), uni: () => close(0.1 * a, Math.min(a, b)), geo: () => conv(geo(1), geo(1))[1] > 0, poi2: () => { const o = Array(TOP).fill(0); poi(a, 40).forEach((x, i) => { if (2 * i < TOP) o[2 * i] = x; }); return alike(o, poi(2 * a, TOP)); } })[k]())); },
    (q) => { const { kind, m, n, k, s, p, a, b } = q.data, X = kind === 'bin' ? bin(m, p) : poi(a, 40), Y = kind === 'bin' ? bin(n, p) : poi(b, 40), w = range(0, s).map((i) => (X[i] ?? 0) * (Y[s - i] ?? 0)), t = add(w); if (kind === 'mean') return two(q, ...stats(w.map((x) => x / t))); return is(q, w[k] / t, 1e-7); },
    (q) => { const { a, b, p, q: t } = q.data, [m, v] = stats(conv(bin(a, p), bin(b, t))); assert.ok(!member.bin(a, p, b, t)); return is(q, m / (1 - v / m), 1e-6); },
  ],
  'errors-that-add': [
    // Spread of a sum of independent fair signs of the given sizes, counted by convolving.
    (q) => { const { n, mu, s, k } = q.data, sd = (N) => s * 2 * Math.sqrt(stats(range(1, Math.ceil(Math.log2(N)) + 0).length > 8 ? bin(200, 0.5) : bin(Math.min(N, 200), 0.5))[1] * (N > 200 || Math.ceil(Math.log2(N)) > 8 ? N / 200 : 1)); return sameClaims(q, (t) => ({ sd: sd(n), avg: sd(n) / n, mean: n * mu, more: sd(k * n) / sd(n), moreavg: sd(k * n) / (k * n) / (sd(n) / n), indep: false, rel: sd(n) / (n * mu) < s / mu })[t], 2e-4); },
    null,
  ],
};
