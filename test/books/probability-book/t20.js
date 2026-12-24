// Chapter 20. Convergence of sums and integrals is judged by growth between two far-off cut-offs; moments of sums are found by convolving.
// Line order in close-for-good[3] is by reading; its moment formula is checked by convolution.
import { assert, range, add, close, area, C, sameLetters, sameClaims, ordered } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const first = (ok) => { let hi = 1; while (!ok(hi)) hi *= 2; let lo = hi / 2; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (ok(m)) hi = m; else lo = m; } return hi; };
/** Law of a sum of independent steps, each a list [value, chance]. */
const walk = (steps, n) => { let L = new Map([[0, 1]]); for (let i = 0; i < n; i++) { const M = new Map(); L.forEach((p, x) => steps.forEach(([y, w]) => M.set(x + y, (M.get(x + y) ?? 0) + p * w))); L = M; } return [...L]; };
const mean = (L, f = (x) => x) => add(L.map(([x, p]) => p * f(x)));
/** Does the integral of f over (1, infinity) stay bounded? On x = e^s, compare the last two stretches. */
const finite = (f) => { const g = (a, b) => area((s) => f(Math.exp(s)) * Math.exp(s), a, b, 400), x = g(100, 200), y = g(200, 300); return y < 0.9 * x || x < 1e-9; };

export default {
  'price-of-precision': [
    null,
    (q) => {
      const { kind, a, w, n, k, eps } = q.data, pts = kind === 'uni' ? range(0, 3999).map((i) => [a + ((i + 0.5) * w) / 4000, 1 / 4000]) : kind === 'die' ? range(1, w + 3).map((x) => [x, 1 / (w + 3)]) : range(0, 59999).map((i) => { const x = ((i + 0.5) * w) / 1000; return [x, Math.exp(-x / w) / 1000]; }), m = mean(pts), v = mean(pts, (x) => (x - m) ** 2) / n;
      return sameLetters(q, q.data.claims.map(([name, x]) => { if (name === 'more') return false; if (name === 'tot') return typeof x === 'number' && close(x, Math.sqrt((v * n * k * n) / (v * n * n))); const y = Array.isArray(x) ? x[0] / x[1] : x; return name === 'mean' ? close(y, m, 1e-4) : name === 'var' ? Math.abs(y / v - 1) < 1e-3 : name === 'sd' ? close(y, Math.sqrt(v), 1.5e-4) : Math.abs(y - v / eps ** 2) < 7e-4; }));
    },
  ],
  'dilution-and-drift': [
    (q) => { const { k, h, more } = q.data, n = k + more, L = range(0, more).map((j) => [j, 0]); let l = -more * Math.LN2; L.forEach((x, j) => { x[1] = Math.exp(l); l += Math.log((more - j) / (j + 1) || 1e-300); }); const later = mean(L), sd = Math.sqrt(mean(L, (x) => (x - later) ** 2)), E = h + later; return sameClaims(q, (t) => ({ next: 0.5 > 0.5, heads: E, sur: Math.abs(E - n / 2), share: Math.round((E / n) * 1e4) / 1e4, typ: Math.round(sd * 10) / 10, zero: sd < 0.1 })[t], 1e-6); },
    (q) => { const { kind, m, s, z, n } = q.data; if (kind === 'when') return is(q, first((N) => m * N * (1 + 1e-10) >= z * s * Math.sqrt(N)), 1e-9); const [a, b] = q.fields.map((f) => f.answer); return close(a / n, m, 1e-9) && close((b * b) / n, s * s, 1e-5 * s * s); },
  ],
  'close-for-good': [
    (q) => sameLetters(q, q.data.it.map((x) => finite({ pow: (n) => (n + x.h) ** -x.b, geo: (n) => x.q ** Math.min(n, 1e5), shift: (n) => 1 / (n + x.m), rep: (n) => 1 / n / (n + x.m) }[x.k]))),
    // The mean of |X| is the integral of its tail.
    (q) => sameLetters(q, q.data.it.map((x) => finite({ tail: (t) => t ** -x.a, u: (t) => t ** (-1 / x.c), cauchy: (t) => (2 / Math.PI) * Math.atan(1 / t), exp: (t) => t ** (-x.L / x.g), root: (t) => (2 / Math.PI) * Math.atan(1 / t / t), pete: (t) => (1 - x.p) ** Math.floor(Math.log2(t) + 1e-9), poi: (t) => (t > 1e4 * x.l ? 0 : 1) }[x.k]))),
    (q) => { const { kind, n, c, p, v, K } = q.data; if (kind === 'three') return is(q, mean(walk([[c, p], [-c, p], [0, 1 - 2 * p]], n), (x) => x ** 4), 1e-7); const a2 = K / v, w = v / a2 / 2, a = Math.sqrt(a2); return is(q, mean(walk([[1, w], [-1, w], [0, 1 - 2 * w]], n), (x) => (a * x) ** 4), 1e-7); },
    (q) => { const { m, v, K } = q.data, w = (v * v) / K / 2, a = Math.sqrt(K / v), n = 9, S = mean(walk([[1, w], [-1, w], [0, 1 - 2 * w]], n), (x) => (a * x) ** 4); return ordered(q, close(S, K * n + 3 * v * v * n * (n - 1), 1e-6 * S) && S <= (K + 3 * v * v) * n * n && q.claim.includes(`tends to ${m}.`)); },
    (q) => { const { p, c, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) return !finite((n) => 1 / n) && /last \$n\$/.test(bad); if (version === 1) return p * (1 - p) > 0 && /Multiply by \$n\$/.test(bad); if (version === 2) return !finite((t) => (2 / Math.PI) * Math.atan(1 / t)) && bad.includes(`= ${c}`); return q.bad === -1 && range(1, 100).every((k) => 1 / (k + 1) < 1 / k); },
  ],
};
void C;
