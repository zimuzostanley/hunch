// Chapter 11. Densities are integrated numerically; the family links are tested by drawing samples and comparing them with the
// stated distribution. The line order of waits-that-age[3] (proof) is by reading.
import { seeded } from '../../../site/books/kit.js';
import { assert, range, add, close, C, area, bell, sameLetters, sameClaims, ordered } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(close(val(q), x, tol), `${q.ask}: ${val(q)} against ${x}`); return true; };
/** A decimal answer must round correctly. */
const near = (q, x, d) => Math.abs(q.answer - x) < 0.2 * 10 ** -d || assert.fail(`${q.ask}: ${q.answer} against ${x}`);
const fac = (n) => range(1, n).reduce((a, b) => a * b, 1);
const tail = (f, a, scale) => area(f, a, a + 45 * scale, 3000);
const expo = (l) => (t) => l * Math.exp(-l * t), gam = (k, l) => (x) => (l ** k * x ** (k - 1) * Math.exp(-l * x)) / fac(k - 1);
const beta = (a, b) => { const f = (x) => x ** (a - 1) * (1 - x) ** (b - 1), Z = area(f, 0, 1, 400); return (x) => f(x) / Z; };
const LIFE = { exp: (b) => (t) => Math.exp(-t / b), pareto: (a, n) => (t) => (a / (a + t)) ** n, gauss: (b) => (t) => Math.exp((-t * t) / b), root: (b) => (t) => Math.exp(-Math.sqrt(t / b)), line: (b) => (t) => Math.max(0, 1 - t / b), mix: (p, k) => (t) => p * Math.exp(-t) + (1 - p) * Math.exp(-t / k), cube: (a, k) => (t) => Math.exp(-((t / a) ** k)), two: (a) => (t) => (1 + t / a) * Math.exp(-t / a) };
const E = (r, l) => -Math.log(1 - r()) / l, N = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), G = (r, k, l) => add(range(1, k).map(() => E(r, l)));
const cdfOf = (f, lo, hi, n = 1500) => { const h = (hi - lo) / n, c = [0]; for (let i = 0; i < n; i++) c.push(c[i] + f(lo + (i + 0.5) * h) * h); return (x) => (x <= lo ? 0 : x >= hi ? 1 : c[Math.floor((x - lo) / h)]); };
const expCdf = (l) => (x) => 1 - Math.exp(-l * x), flat = (c) => (x) => x / c, cau = (x) => 0.5 + Math.atan(x) / Math.PI;
/** kind -> [a way to draw the variable, the stated distribution function] */
const LINK = {
  min: (l, m, u) => [(r) => Math.min(E(r, l), E(r, m)), expCdf(u)], max: (l) => [(r) => Math.max(E(r, l), E(r, l)), expCdf(l / 1.5)], frac: (l) => [(r) => { const x = E(r, l); return x / (x + E(r, l)); }, flat(1)], log: (c, u) => [(r) => -Math.log(1 - r()) / c, expCdf(u)],
  gg: (k, n, l, u) => [(r) => G(r, k, l) + G(r, n, l), cdfOf(gam(u, l), 0, (50 + 2 * u) / l)], gd: (l, m, u) => [(r) => E(r, l) + E(r, m), cdfOf(gam(2, u), 0, 40 / u)], flip: (k, n, s) => [(r) => { const x = G(r, k, 1); return 1 - x / (x + G(r, n, 1)); }, cdfOf(s ? beta(n, k) : beta(k, n), 0, 1)],
  uu: (c) => [(r) => c * (r() + r()), flat(2 * c)], cc: (n) => [(r) => add(range(1, n).map(() => Math.tan(Math.PI * (r() - 0.5)))) / n, cau], ug: (k, s) => [(r) => r() ** (1 / k), (x) => (s ? x ** k : 1 - (1 - x) ** k)], sc: (k, l, c, s) => [(r) => c * G(r, k, l), s ? cdfOf(gam(k, l / c), 0, (c * (3 * k + 40)) / l, 6000) : cdfOf(gam(k * c, l), 0, (3 * k * c + 40) / l)], inv: () => [(r) => N(r) / N(r), cau],
};
const agrees = ([draw, F], seed) => { const n = 2000, r = seeded(seed), xs = range(1, n).map(() => draw(r)).sort((a, b) => a - b); return Math.max(...xs.map((x, i) => Math.abs((i + 0.5) / n - F(x)))) < 0.052; };

export default {
  'waits-that-age': [
    (q) => { const { kind, m, s, t, h, k } = q.data; if (kind === 'on') return near(q, tail(expo(1 / m), s + t, m) / tail(expo(1 / m), s, m), 3); if (kind === 'half') return Math.abs(0.5 ** (q.answer / h) - k) < 1e-7; return close(tail(expo(1 / q.answer), t, q.answer), 0.5, 1e-6); },
    (q) => { const { m, s, k, c } = q.data, f = expo(1 / m), S = (x) => tail(f, x, m), e2 = tail((t) => t * t * f(t), 0, m), e1 = tail((t) => t * f(t), 0, m); return sameClaims(q, (n) => ({ sd: Math.sqrt(e2 - e1 * e1), given: tail((t) => t * f(t), s, m) / S(s), second: e2, half: close(S(m), 0.5, 1e-3), pow: close(S(k * s) / S(s) ** k, 1, 1e-4), lin: close(S(k * s) / (S(s) / k), 1, 1e-4), scale: 1 / (c * e1), short: S(s) - S(2 * s) < 1 - S(s) })[n], 1e-4); },
    // Better used than new: the chance of a further t grows with age, at every age and t tried.
    (q) => sameLetters(q, q.data.cases.map(([kind, ...p]) => { const g = LIFE[kind](...p), top = { line: p[0] / 2.2, cube: p[0], gauss: Math.sqrt(p[0]) }[kind] ?? 6; const signs = [0.1, 0.3, 0.6].flatMap((s) => [0.1, 0.4, 0.8].map((t) => g((s + t) * top) / g(s * top) - g(t * top))); assert.ok(signs.every((x) => x > 1e-9) || signs.every((x) => x < -1e-9) || signs.every((x) => Math.abs(x) < 1e-9), kind); return signs[0] > 1e-9; })),
    (q) => { const d = q.data; if (q.kind === 'num') { let p = 1; const n = 20000, h = d.t / n; for (let i = 0; i < n; i++) p *= 1 - h * (d.a + d.b * (d.s + (i + 0.5) * h)); return near(q, p, 3); } const g = (t) => d.n ** (-t / d.c); return ordered(q, close(g(d.c), 1 / d.n) && close(g(1.3) * g(2.4), g(3.7))); },
  ],
  'gap-you-land-in': [
    // Lay out 1000 gaps in the stated shares and average over the moments of the whole stretch.
    null,
    (q) => { const { kind, m, s, w, xs } = q.data; if (kind === 'sd') { const S = q.answer, g = S < m ? [[m - S, 0.5], [m + S, 0.5]] : [[m - m * m / (m * 2), 0], [0, (S * S) / (S * S + m * m)], [m + (S * S) / m, (m * m) / (S * S + m * m)]]; const L = add(g.map(([x, p]) => x * p)); assert.ok(close(L, m)); return close(add(g.map(([x, p]) => (p * x * x) / 2)) / L, w, 1e-9) || assert.fail(q.ask); } const people = xs.flatMap((x) => Array(x).fill(x)); return is(q, add(people) / people.length - add(xs) / xs.length); },
  ],
  'longer-races': [
    null,
    // Mean = area under the chance that fewer than k have failed.
    (q) => { const { n, k, m } = q.data; return is(q, m * area((t) => { const p = 1 - Math.exp(-t); return add(range(0, k - 1).map((j) => C(n, j) * p ** j * (1 - p) ** (n - j))); }, 0, 40, 3000), 1e-5); },
    (q) => { const { k, a, b } = q.data, la = 1 / a, lb = 1 / b, S = 20 * Math.max(a, b), I = (f) => area(f, 0, S, 3000), first = I((t) => la * Math.exp(-(la + lb) * t)), free = I((t) => Math.exp(-(la + lb) * t)); if (k === 'first') return is(q, first, 1e-5); if (k === 'time') return is(q, free + first * a + (1 - first) * b, 1e-5); return is(q, first * I((t) => la * Math.exp(-la * t) * (1 - Math.exp(-lb * t))) + (1 - first) * I((t) => lb * Math.exp(-lb * t) * (1 - Math.exp(-la * t))), 1e-5); },
  ],
  'stacked-waits': [
    (q) => { const { k, l, c, j } = q.data, f = gam(k, l), hi = (k + 45) / l, M = (g) => area((x) => g(x) * f(x), 0, hi, 600), m = M((x) => x), v = M((x) => (x - m) ** 2); let lo = 0, up = (2 * k) / l; for (let i = 0; i < 60; i++) { const x = lo + (up - lo) / 3, y = up - (up - lo) / 3; if (f(x) < f(y)) lo = x; else up = y; } const top = lo; return sameClaims(q, (n) => ({ mean: m, var: v, mode: top, cv: Math.sqrt(v) / m < 1, add: area((x) => x * gam(k + j, l)(x), 0, (k + j + 45) / l, 600) - m, tc: k / (c * m), old: false })[n], 1e-3); },
    (q) => { const { k, n, b, m, g } = q.data, f = (x) => x ** n * Math.exp(-b * x), I = (h) => area((x) => h(x) * f(x), 0, (n + 50) / b, 1200), Z = I(() => 1), mu = I((x) => x) / Z; return is(q, k === 'const' ? 1 / Z : k === 'int' ? m * Z : k === 'mean' ? g * mu : (g * g * I((x) => (x - mu) ** 2)) / Z, 1e-5); },
    (q) => { const { k, l, t, late } = q.data, p = tail(gam(k, l), t / 60, (1 + k / 20) / l); return near(q, late ? p : 1 - p, 3); },
  ],
  'belief-in-a-share': [
    (q) => { const [a, b] = q.fields.map((f) => f.answer), f = beta(a, b), m = area((x) => x * f(x), 0, 1, 400); return (close(m, q.data.m, 1e-6) && close(area((x) => (x - m) ** 2 * f(x), 0, 1, 400), q.data.v, 1e-5)) || assert.fail(q.ask); },
    // Posterior means from prior times likelihood, integrated.
    (q) => { const { k, a, b, n, pm, x, y, h } = q.data, mean = (s, f) => { const w = (p) => p ** (a - 1 + s) * (1 - p) ** (b - 1 + f); return area((p) => p * w(p), 0, 1, 600) / area(w, 0, 1, 600); }; if (k === 'heads') return close(mean(q.answer, n - q.answer), pm, 1e-6) || assert.fail(q.ask); if (k === 'run') return mean(q.answer, 0) >= x / y - 1e-6 && mean(q.answer - 1, 0) < x / y - 1e-6; const w = val(q), old = mean(0, 0); return close(w * old + ((1 - w) * h) / n, mean(h, n - h), 1e-6) && (Math.abs(old - h / n) > 1e-9 || close(w, (a + b) / (a + b + n))); },
    (q) => { const { k, n, j, t, N, first, x } = q.data; if (k === 'below') { const f = first ? beta(1, N - 1) : beta(N - 1, 1); return is(q, area(f, 0, x, 400), 1e-5); } const f = beta(j, n - j), I = (g) => area((u) => g(u) * f(u), 0, 1, 600), m = I((u) => u); return is(q, k === 'mean' ? t * m : k === 'var' ? t * t * I((u) => (u - m) ** 2) : I((u) => u * u), 1e-5); },
  ],
  'too-heavy-to-average': [
    (q) => { const { k, d, deg, x, y } = q.data, f = (u) => d / (Math.PI * (d * d + u * u)), P = (a, b) => area(f, a, b, 2000); if (k === 'back') return Math.abs(2 * P(0, q.answer) - deg / 90) < 1e-4; return near(q, k === 'band' ? P(x, y) : k === 'within' ? 2 * P(0, x) : 1 - 2 * P(0, x), 3); },
    (q) => { const { a, b, d } = q.data, M = 1e6, half = (c) => area((s) => { const x = Math.exp(s); return (d * x * x) / (Math.PI * (d * d + x * x)); }, -12, Math.log(c * M), 4000); return near(q, half(b) - half(a), 3); },
    // The integral up to e^T settles down, or keeps growing.
    (q) => sameLetters(q, q.data.cases.map(([p, k, lo]) => { const I = (T) => area((s) => Math.exp(s * (k - p + 1)), Math.log(lo), T, 400); return I(80) - I(40) < 1e-3; })),
  ],
  'family-links': [
    (q) => sameLetters(q, q.data.cases.map(([kind, ...p], i) => agrees(LINK[kind](...p), 11 + i))),
  ],
};
