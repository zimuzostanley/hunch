// Chapter 10. Areas are integrated numerically, densities are measured as slopes, and random procedures are run over a fine grid.
// Line order in mean-by-integral[1] and inverse-transform[1] is by reading; their claims are checked.
import { assert, range, add, close, area, sameLetters, sameClaims, ordered, solve } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(close(val(q), x, tol), `${q.ask}: ${val(q)} against ${x}`); return true; };
/** Midpoints of n equal steps of (0, 1). */
const grid = (n) => range(0, n - 1).map((i) => (i + 0.5) / n), mean = (xs) => add(xs) / xs.length;
const END = { inf: Infinity, '-inf': -Infinity };
const SHAPE = { pow: (n) => (x) => x ** n, drop: (k) => (x) => k - x, inv: (n) => (x) => x ** -n, exp: (k) => (x) => Math.exp(-k * x) };
/** Area of |g| over the part of [a, b] with e^-T < |x| < e^T, in the variable log |x|. */
const reach = (g, a, b, T) => add([1, -1].map((s) => { const [lo, hi] = s > 0 ? [Math.max(a, 0), b] : [Math.max(-b, 0), -a]; if (hi <= lo) return 0; const l = Math.max(-T, Math.log(lo)), h = Math.min(T, Math.log(hi)); return h > l ? area((t) => Math.abs(g(s * Math.exp(t))) * Math.exp(t), l, h, 4000) : 0; }));
const CDF = {
  pareto: ({ k, n }) => (x) => 1 - (k / (x + k)) ** n, hill: ({ k }) => (x) => (x * x) / (x * x + k), quad: ({ k, b }) => (x) => (x * x + k * x) / (b * b + k * b), root: ({ b }) => (x) => Math.sqrt(x) / b,
  gap: ({ a, w1, g, w2, t }) => (x) => (x < a + w1 ? ((x - a) / w1) * t : x < a + w1 + g ? t : t + ((x - a - w1 - g) / w2) * (1 - t)),
};
const slope = (F, x, h = 1e-4) => (F(x + h) - F(x - h)) / (2 * h);
const rt = (x, n) => Math.sign(x) * Math.abs(x) ** (1 / n);
const TARGET = { power: ({ b, n }) => (x) => (x / b) ** n, expo: ({ a, b }) => (x) => 1 - Math.exp(-b * (x - a)), flat: ({ a, b }) => (x) => (x - a) / b, pareto: ({ b, n }) => (x) => 1 - (b / x) ** n, fall: ({ b, n }) => (x) => 1 - (1 - x / b) ** n };
const FORMULA = {
  power: ({ b, n }) => ({ x: (u) => b * rt(u, n), pow: (u) => b * u ** n, F: (u) => (u / b) ** n, in: (u) => rt(b * u, n), pow1: (u) => b * (1 - u) ** n }),
  expo: ({ a, b }) => ({ x: (u) => a - Math.log(1 - u) / b, scale: (u) => a - b * Math.log(1 - u), F: (u) => 1 - Math.exp(-b * (u - a)), f: (u) => a + b * Math.exp(-b * u), in: (u) => a - Math.log(1 - u / b) }),
  flat: ({ a, b }) => ({ x: (u) => a + b * u, F: (u) => (u - a) / b, end: (u) => a + (a + b) * u, none: (u) => (a + b) * u, swap: (u) => b + a * u }),
  pareto: ({ b, n }) => ({ x: (u) => b / rt(1 - u, n), up: (u) => b * rt(1 - u, n), F: (u) => 1 - (b / u) ** n, pow: (u) => b / (1 - u) ** n, in: (u) => b / (1 - rt(u, n)) }),
  fall: ({ b, n }) => ({ x: (u) => b * (1 - rt(1 - u, n)), up: (u) => b * rt(u, n), pow: (u) => b * (1 - (1 - u) ** n), flip: (u) => b * rt(1 - u, n), in: (u) => 1 - b * rt(1 - u, n) }),
};
const G2000 = grid(2000);

export default {
  'density-reading': [
    (q) => { const { cuts, h, mid, i, m1, m2, far } = q.data, f = (x) => { const k = cuts.findIndex((c, j) => j < 3 && x >= c && x < cuts[j + 1]); return k < 0 ? 0 : h[k]; }, over = (a, b) => add(range(0, 2).map((k) => { const l = Math.max(a, cuts[k]), u = Math.min(b, cuts[k + 1]); return u > l ? area(f, l + 1e-12, u - 1e-9 * (u - l), 20) : 0; })); assert.ok(close(over(cuts[0], cuts[3]), 1, 1e-6)); const e = (cuts[3] - cuts[0]) / 500; return sameClaims(q, (n) => ({ point: () => 0, piece: () => over(cuts[i], mid), ratio: () => over(m1 - e / 9, m1 + e / 9) / over(m2 - e / 9, m2 + e / 9), open: () => true, tail: () => over(far, cuts[3]) })[n](), 1e-5); },
    // Same sign throughout, and an area that settles down as the limits are pushed out.
    (q) => sameLetters(q, q.data.cases.map(([kind, k, a0, b0]) => { const g = SHAPE[kind](k), a = END[a0] ?? a0, b = END[b0] ?? b0, xs = grid(99).map((u) => (Number.isFinite(a) ? (Number.isFinite(b) ? a + (b - a) * u : a + u * 20) : 40 * u - 20)), signs = new Set(xs.map((x) => Math.sign(g(x))).filter(Boolean)); if (signs.size > 1) return false; const A = reach(g, a, b, 30), B = reach(g, a, b, 60); return Number.isFinite(B) && Math.abs(B - A) < 1e-3 * A + 1e-4; })),
    (q) => { const { k, s, n, b, y0 } = q.data, F = (y) => ((y - s) / k / b) ** (n + 1); return is(q, slope(F, y0, k * 1e-4), 1e-5); },
  ],
  'jumps-and-ramps': [
    (q) => { const { a, b, m, j1, j2, n, lo, hi } = q.data, F = (x) => (x < a ? 0 : x >= b ? 1 : (j1 + m * (x - a)) / n), L = (x) => F(x - 1e-10), nums = q.ask.match(/\\frac\{(\d*)x(?: ([-+]) (\d+))?\}\{(\d+)\}/); assert.ok(close(((Number(nums[1] || 1)) * a + (nums[3] ? Number(nums[3]) * (nums[2] === '-' ? -1 : 1) : 0)) / Number(nums[4]), F(a)) && close(L(b) + j2 / n, 1, 1e-8)); return sameClaims(q, (x) => ({ pa: F(a) - L(a), pb: F(b) - L(b), half: F(hi) - F(lo), closed: L(b) - L(a), inner: L(b) - F(a), nojump: true, dens: false })[x], 1e-7); },
    null,
    (q) => { const { L, d, m, p, given } = q.data, pay = grid(20000).map((u) => Math.min(m, Math.max(0, u * L - d))), M = p * mean(pay); return is(q, given ? M / (p * mean(pay.map((x) => (x > 0 ? 1 : 0)))) : M, 3e-4); },
  ],
  'uniform-variables': [
    null,
    (q) => { const { a, b, c, t, e } = q.data, X = grid(3000).map((u) => a + (b - a) * u), m = mean(X), up = X.filter((x) => x > c), flat = (f) => { const Y = X.map(f), lo = Math.min(...Y), hi = Math.max(...Y); return Math.abs(Y.filter((y) => y < (lo + hi) / 2).length / Y.length - 0.5) < 1e-3; }; return sameClaims(q, (n) => ({ var: mean(X.map((x) => (x - m) ** 2)), later: up.filter((x) => x > c + t).length / up.length, cond: mean(up), sq: mean(X.map((x) => x * x)), scale: flat((x) => (e + 1) * x - e), square: flat((x) => x * x) })[n], 2e-3); },
    (q) => { const { kind, n, u, R, s } = q.data, sd = (w) => Math.sqrt(area((x) => (x * x) / w, -w / 2, w / 2, 10)); if (kind === 'sum') return is(q, Math.sqrt(n * sd(u) ** 2)); let b = 0; while (sd(R / 2 ** b) > s) b++; return b; },
  ],
  'mean-by-integral': [
    (q) => { const { n, b, k } = q.data, raw = area((x) => x ** n, 0, b, 200), I = (g, to = b) => area((x) => (g(x) * x ** n) / raw, 0, to, 400), m = I((x) => x); let lo = 0, hi = b; for (let i = 0; i < 40; i++) { const x = (lo + hi) / 2; if (I(() => 1, x) < 0.5) lo = x; else hi = x; } return sameClaims(q, (x) => ({ mean: m, second: I((y) => y * y), var: I((y) => (y - m) ** 2), low: I(() => 1, b / k), med: m < lo, medhi: I(() => 1, m) < 0.5 })[x], 1e-6); },
    (q) => { const { m, v, c, total } = q.data, s = Math.sqrt(v), w = s * Math.sqrt(3); return ordered(q, close(((m - s - c) ** 2 + (m + s - c) ** 2) / 2, total) && close(area((x) => (x - c) ** 2 / (2 * w), m - w, m + w, 20), total)); },
    (q) => { const { kind, n, b, s, b2, p } = q.data, Tl = (x) => (x < 0 ? 1 : x >= b ? 0 : (1 - x / b) ** n), f = (x) => (n / b) * (1 - x / b) ** (n - 1), E = (g, lo = 0) => area((x) => g(x) * f(x), lo, b, 400); if (kind === 'mean') return is(q, E((x) => x - s, s) / Tl(s)); if (kind === 'var') { const m = E((x) => x); return is(q, E((x) => (x - m) ** 2)); } return is(q, p * E((x) => x) + (1 - p) * area((x) => x / b2, 0, b2, 10)); },
  ],
  'inverse-transform': [
    (q) => { const d = q.data, F = TARGET[d.kind](d), forms = FORMULA[d.kind](d), fits = (g) => { const X = G2000.map(g); return [0.2, 0.5, 0.8].every((p) => { let x = forms.x(p); return Math.abs(X.filter((y) => y <= x).length / 2000 - F(x)) < 2e-3; }) && Math.abs(F(forms.x(0.3)) - 0.3) < 1e-9; }; q.options.forEach((o, i) => assert.equal(fits(forms[d.keys[o]]), i === q.right, `${q.ask} ${o}`)); return true; },
    (q) => { const { way, b, n } = q.data; const ok = [0.1, 0.4, 0.75, 0.9].every((p) => (way ? Math.abs(G2000.filter((u) => b * rt(u, n) <= p * b).length / 2000 - area((x) => (n * x ** (n - 1)) / b ** n, 0, p * b, 200)) < 2e-3 : close(area((x) => (n * x ** (n - 1)) / b ** n, 0, b * p ** (1 / n), 200), p, 1e-5))); return ordered(q, ok); },
    (q) => { const d = q.data, I = (g) => area(g, 0, 1, 600); return is(q, d.kind === 'mix' ? I((u) => u ** d.a * (1 - u) ** d.c) : d.kind === 'max' ? I((u) => 1 - (u ** (1 / d.a)) ** d.n) : d.kind === 'min' ? add(range(1, d.n).map((k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (d.n - k + i)) / i; return c * (1 / d.k) ** k * (1 - 1 / d.k) ** (d.n - k); })) : d.kind === 'sq' ? (d.e - d.g) / d.d : area((u) => Math.min(1, u + d.gap) - Math.max(0, u - d.gap), 0, 1, 4000), d.kind === 'max' || d.kind === 'gap' ? 2e-3 : 1e-5); },
  ],
  'named-at-random': [
    // Run the stated procedure over a fine grid and measure the chords it draws.
    (q) => { const { way, R, L, e, far } = q.data, n = 20000; if (e) { const cut = grid(n).filter((u) => (way === 'radius' ? u * R : Math.sqrt(u) * R) < e).length / n; return Math.abs(val(q) - (far ? 1 - cut : cut)) < 2e-4 || assert.fail(q.ask); } const long = grid(n).filter((u) => { if (way === 'ends') return 2 * R * Math.sin(Math.PI * u) > L; const s = way === 'radius' ? u * R : Math.sqrt(u) * R; return 2 * Math.sqrt(R * R - s * s) > L; }).length / n; return is(q, long, 3e-4); },
    (q) => { const d = q.data, n = 20000, G = grid(n), share = (f) => G.filter(f).length / n; const x = d.kind === 'shape' ? share((u) => u * d.b <= d.s) - share((u) => (u * d.b ** d.n) ** (1 / d.n) <= d.s) : share((u) => d.D / (d.D / d.b + u * (d.D / d.a - d.D / d.b)) <= d.m) - share((u) => d.a + u * (d.b - d.a) <= d.m); return Math.abs(val(q) - x) < 2e-4 || assert.fail(`${q.ask} ${x}`); },
    // Mean crossings of a straight piece at a given angle, averaged over angles; a hoop is a polygon with many sides.
    (q) => { const { kind, parts, d, D, l, n, x } = q.data; const one = (len) => mean(grid(400).map((t) => (len * Math.abs(Math.sin(Math.PI * t))) / d)); if (kind === 'pi') return { v: (2 * l * n) / (x * d), tol: 1e-9 }; const v = kind === 'ring' ? 720 * one(D * Math.sin(Math.PI / 720)) : add(parts.map(one)); return kind === 'ring' ? is(q, v, 1e-4) : Math.abs(q.answer - v) < 1e-3 || assert.fail(q.ask); },
  ],
};
