// Chapter 19. Bounds are compared with a search over t, or over distributions; counts are found by trying them in turn.
// Line order in best-exponential-bound[3] is by reading; its number is found by the search over t.
import { assert, range, add, close, area, C, sameLetters, ordered, bell, numsIn } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const two = (q, a, b, tol = 1e-3) => { assert.ok(Math.abs(q.fields[0].answer - a) < tol && Math.abs(q.fields[1].answer - b) < tol, `${q.ask}: ${a}, ${b}`); return true; };
/** Least value of f on (lo, hi), for f with one valley. */
const least = (f, lo, hi) => { for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) hi = b; else lo = a; } return f((lo + hi) / 2); };
const first = (ok, from = 1) => { let lo = from, hi = from; while (!ok(hi)) { lo = hi + 1; hi *= 2; } while (lo < hi) { const m = (lo + hi) >> 1; if (ok(m)) hi = m; else lo = m + 1; } return lo; };
const G = { sq: (x) => x * x, root: Math.sqrt, cube: (x) => x ** 3, inv: (x) => 1 / x, ln: Math.log, exp: (x) => Math.exp(-x) };
/** The first pass proof of a one-sided Chebyshev bound: every line is tried on the two-point variable that reaches v / (v + k^2) and on its mirror image. */
export const tailCheck = (q) => {
  const { m, v, k, s } = q.data, B = eval0(q.claim), pts = (sg) => [[sg * k, v / (v + k * k)], [(-sg * v) / k, (k * k) / (v + k * k)]], E = (f, L) => add(L.map(([y, p]) => p * f(y))), laws = [pts(1), pts(-1), [[-2 * s - k, v / ((2 * s + k) ** 2 + v)], [v / (2 * s + k), (2 * s + k) ** 2 / ((2 * s + k) ** 2 + v)]]];
  laws.forEach((L) => assert.ok(close(E((y) => y, L), 0) && close(E((y) => y * y, L), v))); assert.ok(close(B, (v + s * s) / (k + s) ** 2) && laws.every((L) => E((y) => (y >= k - 1e-12 ? 1 : 0), L) <= B + 1e-9));
  const holds = (l) => { let x = l.match(/E\[Y\^2\] = (\d+)( - (\d+))?/); if (x) return close(Number(x[1]) - Number(x[3] ?? 0), v); if (/happens exactly when|^So \$P\(X \\ge \d+\) = P/.test(l)) return laws.every((L) => L.every(([y]) => y >= k - 1e-12 === ((y + s) ** 2 >= (k + s) ** 2 - 1e-9))); if (/Equally/.test(l)) return laws.every((L) => L.every(([y]) => y + s >= 0)); x = l.match(/\(E\[Y\] \+ \d+\)\^2 = (\d+)/); if (x) return close(Number(x[1]), v + s * s); return true; };
  assert.equal(q.bad, q.lines.findIndex((l) => !holds(l))); return q.bad < 0 ? q.right === -1 : q.right >= 0;
};
const eval0 = (claim) => { const x = claim.match(/\\le (?:\\frac\{(\d+)\}\{(\d+)\}|([\d.]+))\$\.$/); return x[3] ? Number(x[3]) : x[1] / x[2]; };

export default {
  'what-a-mean-forbids': [
    // Try to build a distribution with the stated share and the stated mean from masses at a few points.
    null,
    (q) => { const { kind, m, a, L, mu, s, c } = q.data, [x, y] = q.fields.map((f) => f.answer); if (kind === 'cheb') { const L3 = [[mu - c * s, y], [mu, x], [mu + c * s, y]]; return close(add(L3.map((z) => z[1])), 1, 1e-6) && close(add(L3.map(([u, p]) => p * (u - mu) ** 2)), s * s, 1e-6) && close(2 * y, 1 / c / c, 1e-6); } const pts = [[L, y], [a + L, 1 - y]], mean = add(pts.map(([u, p]) => u * p)); return close(mean, m + L, 1e-6) && close(1 - y, m / a, 1e-6) && close(add(pts.map(([u, p]) => p * (u - mean) ** 2)), x, 1e-4); },
    (q) => { const { w, eps, al, sd } = q.data; return two(q, first((n) => (sd * sd) / (n * eps * eps) <= al * (1 + 1e-9)), first((n) => 2 * Math.exp((-2 * n * eps * eps) / w / w) <= al)); },
  ],
  'best-exponential-bound': [
    (q) => { const { kind, n, l, a, s, d, k, c, A } = q.data; const f = { poi: () => { const v = least((t) => l * (Math.exp(t) - 1) - a * t, 0, 6), true1 = 1 - add(range(0, a - 1).map((j) => Math.exp(-l) * l ** j / range(1, Math.max(1, j)).reduce((x, y) => x * y, 1))); assert.ok(Math.exp(v) >= true1); return v; }, coin: () => least((t) => n * (t / 2 + (t * t) / 8) - (n / 2 + d) * t, 0, 8), nor: () => least((t) => Math.log(area((x) => bell(x, 0, s * s) * Math.exp(t * x), -14 * s, 14 * s + (3 * d), 800)) - d * t, 0, (3 * d) / s / s), exp: () => least((t) => k * Math.log(c / (c - t)) - A * t, 0, c - 1e-9) }[kind](); return is(q, Math.exp(f), 1e-6); },
    (q) => {
      const { n, dl, k } = q.data, cheb = (N) => N / 4 / (dl * N) ** 2, hoef = (N) => least((t) => N * (t / 2 + (t * t) / 8) - (0.5 + dl) * N * t, 0, 4), num1 = (s) => { const z = numsIn(s); return /10\^/.test(s) ? Number(s.match(/^\$?([\d.]+)/)?.[1] ?? s.match(/([\d.]+) \\times/)[1]) * 10 ** Number(s.match(/10\^\{(-?\d+)\}/)[1]) : z.at(-1); };
      return sameLetters(q, q.data.claims.map(([name, v]) => { if (name === 'cheb') return Math.abs(v - cheb(n)) < 1e-4; if (name === 'hoef') { const x = num1(String(v)), h = Math.exp(hoef(n)); return Math.abs(x - h) < 0.06 * h + 5e-5 * (h > 0.001); } if (name === 'ctimes') return close(v, cheb(n) / cheb(k * n), 2e-4); if (name === 'htimes') { const p = hoef(k * n) / hoef(n); return /squared/.test(v) ? close(p, 2, 1e-6) : /power/.test(v) ? close(p, Number(v.match(/\d+/)[0]), 1e-6) : Math.abs(hoef(n) - hoef(k * n) - Math.log(Number(v.match(/\d+/)[0]))) < 0.01; } return name === 'exact' ? 0.5 ** Math.min(n, 1000) === 0 : cheb(n) < 0; }));
    },
    (q) => { const { kind, M, eps, al, k } = q.data, need = (m, a) => first((n) => m * 2 * Math.exp(-2 * n * eps * eps) <= a); if (kind === 'n') return is(q, need(M, al)); return Math.abs(need(1000 * k, 1e-3) - need(1000, 1e-3) - q.answer) <= 1.6; },
    (q) => { const { w, n, e } = q.data, v = least((t) => (n * w * w * t * t) / 8 - e * t, 0, (9 * e) / (n * w * w)), claim = q.claim.match(/e\^\{-(.*)\}\$\.$/)[1], x = claim.match(/frac\{(\d+)\}\{(\d+)\}/), said = x ? x[1] / x[2] : Number(claim); // Hoeffding's lemma, tried on two-point variables with range w
      const lemma = [0.1, 0.35, 0.5, 0.8].every((p) => [0.1, 1, 2].every((t) => p * Math.exp(t * (1 - p) * w) + (1 - p) * Math.exp(-t * p * w) <= Math.exp((t * t * w * w) / 8) * (1 + 1e-12))); return ordered(q, lemma && close(-v, said, 1e-6)); },
    (q) => { const { e, m, s, k, n, d, w, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad], S = (f, N) => add(range(1, N).map(f)); if (version === 0) return S((i) => 1 / (4 * i * e * e), 20000) - S((i) => 1 / (4 * i * e * e), 2000) > 0.5 && /sum over all \$n\$ is finite/.test(bad); if (version === 1) return s > 0 && m + k > m && /By Markov/.test(bad); if (version === 2) return Math.abs(1 - e) >= 0 && close(n * n * e * (1 - e) / n / n, e * (1 - e)) && 2 * d * d * n > 0 && /Hoeffding’s inequality applies/.test(bad); const c = (2 * e * e) / w / w, f = (N) => (2 * Math.exp(-c)) * (1 - Math.exp(-c * N)) / (1 - Math.exp(-c)); return q.bad === -1 && c > 0 && Number.isFinite(f(1e9)) && close(S((i) => 2 * Math.exp(-c * i), 50), f(50), 1e-6 * f(50) + 1e-9); },
  ],
  'averages-on-a-curve': [
    null,
    // Every three-point distribution on a grid with the right mean gives a value between the two answers, and both are reached.
    (q) => { const { f, lo, hi, m } = q.data, g = G[f], pts = range(0, 24).map((i) => lo + ((hi - lo) * i) / 24), out = [g(m)]; pts.forEach((a) => pts.forEach((b) => { if (a < m && b > m) { const p = (m - a) / (b - a); out.push((1 - p) * g(a) + p * g(b)); } })); return two(q, Math.min(...out), Math.max(...out)); },
  ],
};
