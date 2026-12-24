// Chapter 22. Limits are checked by evaluating the exact finite-n quantity at a very large n, or by quadrature over the bell.
import { assert, range, add, close, sameLetters, sameClaims, ordered } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const two = (q, a, b, tol = 1e-6) => { q.fields.forEach((f, i) => assert.ok(Math.abs(f.answer - [a, b][i]) <= tol * Math.max(1, Math.abs([a, b][i])), `${q.ask}: ${f.answer} against ${[a, b][i]}`)); return true; };
const bellMean = (f) => { let s = 0, w = 0; for (let i = -4000; i <= 4000; i++) { const z = i / 500, p = Math.exp((-z * z) / 2); s += p * f(z); w += p; } return s / w; };
const G = [(p) => p / (1 - p), (p) => Math.log(p / (1 - p)), (p) => Math.log(p), (p) => 1 / p, Math.sqrt, (p) => p * p];

export default {
  'how-it-converges': [
    null,
    // log of E|X_n|^p with log n = a million
    (q) => { const { p, it } = q.data; return sameLetters(q, it.map(([a, b, c]) => { const at = (L) => p * (Math.log(c) + a * L + b * Math.log(L)) - L; return at(1e6) < at(1e3) - 1 && at(1e9) < at(1e6) - 1; })); },
    (q) => sameLetters(q, q.data.it.map((x) => ({
      nest: () => [0.5, 0.01, 1e-5].every((u) => u > 1e40 ** -x.a), sweep: () => 1e30 ** -x.h < 1e-9, geo: () => [0.5, 0.9, 0.999].every((u) => x.m * Math.log(1e6) + 1e6 * Math.log(u) < -20),
      ind: () => { const tail = (n) => add(range(0, 19).map((i) => { const y = n * 2 ** (i / 20), z = n * 2 ** ((i + 1) / 20); return (z - y) * ((y + z) / 2) ** -x.b; })); return tail(2 ** 60) < 0.75 * tail(2 ** 59); },
      walk: () => 1e40 ** (0.5 - x.w) * Math.sqrt(2 * Math.log(Math.log(1e40))) < 0.1 }[x.t]()))),
    (q) => { const { p, a, c, e, K } = q.data, sum = (n) => add(range(1, n).map((i) => K * i ** -a)); return ordered(q, close(K, c / e ** p, 1e-6) && sum(4000) - sum(2000) < 0.75 * (sum(2000) - sum(1000)) && q.claim.includes(`< ${e}$`)); },
    (q) => { const { c, k, s, e, v, a, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) return (1e9 * k * c) / 1e9 > 0.5 && /means tend to the mean/.test(bad); if (version === 1) return bellMean((z) => (Math.abs(-s * z - s * z) >= e ? 1 : 0)) > 1e-3 && /close to \$Z\$ for large/.test(bad); if (version === 2) return add(range(1, 20000).map((n) => c / (n + c))) > 1.5 * add(range(1, 400).map((n) => c / (n + c))) && /finitely many/.test(bad); return q.bad === -1 && Math.sqrt(v / 1e6 ** (2 * a)) < 0.01; },
  ],
  'laws-and-values': [
    (q) => { const { s, a, b } = q.data, W = Math.sqrt(3), three = [[-W, 1 / 6], [0, 2 / 3], [W, 1 / 6]]; let m = 0, v = 0; three.forEach(([z, p]) => three.forEach(([w, u]) => { const X = s * (a * z + b * w); v += p * u * X * X; m += p * u * (X - s * z) ** 2; })); return close(v, s * s, 1e-9) && is(q, m); },
    (q) => { const { a, b, p, u, v, k } = q.data, n = 1e6, F = (x) => (a + (u * k) / n <= x ? p : 0) + (b + (v * k) / n <= x ? 1 - p : 0), L = (x) => (a <= x ? p : 0) + (b <= x ? 1 - p : 0), eq = (x) => close(F(x), L(x), 1e-9); return sameClaims(q, (c) => ({ Fna: F(a), Fnb: F(b), Fa: L(a), mid: F((a + b) / 2), law: [a - 1, a - 0.1, a + 0.1, b - 0.1, b + 0.1].every(eq), all: [a - 1, a, (a + b) / 2, b, b + 1].every(eq) }[c]), 1e-6); },
    (q) => { const { a, b, c, d } = q.data, vs = range(-100, 100).map((i) => { const h = i / 100, t = Math.sqrt(1 - h * h); return (c * a + d * b * h) ** 2 + (d * b * t) ** 2; }); return two(q, Math.min(...vs), Math.max(...vs)); },
    (q) => { const { k, t, al, x, y } = q.data, n = 1e7, none = (p) => Math.exp(n * Math.log1p(-p)); return is(q, [() => none(y / n / t), () => none((x * n ** (1 / al)) ** -al), () => none(Math.exp(-(Math.log(n) + x - 2))), () => Math.exp(Math.floor((x / 10) * n) * Math.log1p(-t / n))][k](), 1e-4); },
  ],
  'limits-through-functions': [
    null,
    null, (q) => { const { j, c } = q.data, a = q.fields[0].answer, v = (t) => { const h = 1e-5 * t; return (((t + h) ** a - (t - h) ** a) / (2 * h)) ** 2 * c * t ** (j / 2); }; return close(v(0.7), v(5), 1e-5 * v(5)) && close(v(2), q.fields[1].answer, 1e-5 * v(2)); },
    (q) => { const { s2, k, t, w } = q.data, g = [(h) => -h * h, (h) => 3 * t * h * h + h ** 3, (h) => -2 * Math.sin((w * h) / 2) ** 2, (h) => (h * h) / (t + h), (h) => Math.expm1(w * h) - w * h][k], N = 1e8, L = (z) => N * g(z * Math.sqrt(s2 / N)), m = bellMean(L); return two(q, m, bellMean((z) => (L(z) - m) ** 2), 2e-3); },
  ],
};
