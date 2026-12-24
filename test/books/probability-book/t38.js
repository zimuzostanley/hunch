// Chapter 38. Conditional means by brute force on small spaces; null conditions as real thin slices.
import { assert, range, add, area, C, bell, ordered } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const letters = (flags) => flags.map((t, i) => (t ? 'ABCDE'[i] : '')).join('');

export default {
  'best-allowed-guess': [
    (q) => { const { lo, hi, p, c, d } = q.data, err = (g) => area((x) => (c * x ** p + d - g) ** 2, lo, hi, 400), g = frac(q), h = 1e-3 * (1 + Math.abs(g)); return err(g) < err(g + h) && err(g) < err(g - h) && ok(g, area((x) => c * x ** p + d, lo, hi, 400) / (hi - lo), 1e-6 * (1 + g)); },
    (q) => { const { known, G, w, Y, cols } = q.data; return q.answer === letters(cols.map((f) => (known ? G.every((g) => g.every((i) => g.every((j) => Math.abs(f[i - 1] - f[j - 1]) < 1e-9))) : G.every((g) => Math.abs(add(g.map((i) => w[i - 1] * (f[i - 1] - Y[i - 1])))) < 1e-7)))); },
    null,
    (q) => { const { kind, a, b } = q.data; return ordered(q, kind !== 0 || (a > b && q.claim.includes(`below ${a - b}.`))); }, null,
  ],
  'conditions-with-care': [
    (q) => { const { kind, p, q: u, g, E, Y } = q.data, one = (w) => w.map((x) => x / 20); if (kind === 0) return ok(frac(q) * add(g.map((i) => one(p)[i - 1])), add(g.map((i) => one(u)[i - 1]))); if (kind === 1) return ok(frac(q), add(E.map((i) => one(u)[i - 1]))); return ok(frac(q), add(Y.map((y, i) => y * one(u)[i]))); },
    (q) => { const { kind, a, b, n, s, mu, c, d, x, m, v, L, ask } = q.data;
      if (kind === 0) { const lg = [0]; for (let i = 1; i <= n; i++) lg.push(lg[i - 1] + Math.log(i)); const w = range(0, n).map((k) => Math.exp(k * Math.log(a) - lg[k] + (n - k) * Math.log(b) - lg[n - k])), t = add(w), M = add(w.map((y, k) => (y * k) / t)); void C; return ok(q.fields[0].answer, M) && ok(q.fields[1].answer, add(w.map((y, k) => (y * (k - M) ** 2) / t))); }
      if (kind === 1) { const f = (y) => bell((y - mu) / Math.sqrt(a)) * bell((s - y - mu) / Math.sqrt(b)), mid = frac(q), z = 9 * Math.min(Math.sqrt(a), Math.sqrt(b)), t = area(f, mid - z, mid + z, 2000); return ok(area((y) => y * f(y), mid - z, mid + z, 2000) / t, mid, 1e-5); }
      if (kind === 2) return ok(q.answer, add([1, -1].map((e) => { const u = m + e * Math.sqrt(v); return (c * x * u + d * u * u + a * x * x) / 2; })), 1e-7);
      const mean = (f) => area(f, 0, L, 400) / L, y1 = (z) => area((y) => y, 0, z, 4) / z, y2 = (z) => area((y) => y * y, 0, z, 20) / z, M = mean((z) => (z ? y1(z) : 0)); return ok(frac(q), [() => mean((z) => (z ? y1(z) ** 2 : 0)) - M * M, () => mean((z) => (z ? y2(z) - y1(z) ** 2 : 0)), () => mean((z) => (z ? y2(z) : 0)) - M * M][ask](), 2e-3 * L * L); },
    (q) => { const { kind, a, s, t } = q.data, [A, B] = q.fields.map((f) => f.answer), h = 1e-3;
      if (kind === 2) { const z = (t * Math.PI) / 180, sliver = (u) => 2 * h * Math.cos(u), band = () => 2 * h, share = (f) => area(f, 0, z, 400) / area(f, 0, Math.PI / 2, 400); return ok(A, share(sliver)) && ok(B, share(band)); }
      const room = kind ? [(x) => Math.PI * (h * x) ** 2, () => Math.PI * h * h] : [(x) => 2 * h * x, () => 2 * h], of = (f) => (s ? area(f, 0, s, 400) / area(f, 0, a, 400) : area((x) => x * f(x), 0, a, 400) / area(f, 0, a, 400)); return ok(A, of(room[0]), 1e-4 * a) && ok(B, of(room[1]), 1e-4 * a); },
    (q) => { const { version } = q.data; return q.bad === [-1, 1, 1, 1, 1, 2][version] && (q.bad < 0 || [null, /play the same role/, /averaging test too/, /stay independent/, /also have the same mean over/, /adds nothing/][version].test(q.lines[q.bad])); },
  ],
};
