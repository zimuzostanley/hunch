// Chapter 8. Expected counts are found by listing every outcome when that is possible (all placements, all orders of a few
// numbers) and by simulation otherwise; means come straight from the definition.
// average-of-function[1] (order): the value is recomputed through the distribution of g(X); the line order is by reading.
import { assert, range, add, C, close, tuples, perms, sameClaims, firstWrong, ordered, simulate } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-9) => { assert.ok(close(val(q), x, tol), `${q.ask}: ${val(q)} against ${x}`); return true; };
const mean = (xs) => add(xs) / xs.length;
const deal = (r, n) => { const a = range(1, n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** One number, from simulation, as the harness wants it for a value or a fraction. */
const sim = (q, r, f, n = 500) => { const s = simulate(r, f, n); assert.ok(Math.abs(val(q) - s.v) <= s.abs, `${q.ask}: ${val(q)} against ${s.v} ± ${s.abs}`); return true; };
const G = { 'X^2': (x) => x * x, '|X|': Math.abs, '(X - 1)^2': (x) => x * x - 2 * x + 1, '\\max(X, 0)': (x) => (x > 0 ? x : 0), 'X^2 - X': (x) => x * (x - 1), '|X - 2|': (x) => (x > 2 ? x - 2 : 2 - x), '2^X': (x) => 2 ** x, 'X^3': (x) => x * x * x };
const pairs = (xs) => xs.flatMap((x, i) => xs.filter((_, j) => j !== i).map((y) => [x, y]));

export default {
  'balance-point': [
    (q) => { const { xs, w, tot, goal } = q.data, all = [...xs, q.answer]; return close(add(all.map((x, i) => (x - goal) * w[i])) / tot, 0) || assert.fail(q.ask); },
    (q) => { const { xs, w, tot, c, d, k, i, j } = q.data, bag = xs.flatMap((x, a) => Array(w[a]).fill(x)), m = mean(bag), moved = [...bag]; for (let t = 0; t < k; t++) moved[moved.indexOf(xs[i])] = xs[j]; assert.equal(bag.length, tot); return sameClaims(q, (n) => ({ mean: m, lin: mean(bag.map((x) => c * x - d)), dev: mean(bag.map((x) => x - m)), above: bag.filter((x) => x > m + 1e-9).length / tot, move: mean(moved) - m, member: xs.some((x) => close(x, m)) })[n]); },
  ],
  'sums-not-products': [
    (q) => { const { xs, a, b, first } = q.data, P = pairs(xs), E = (f, S = P) => mean(S.map(f)); return sameClaims(q, (n) => ({ Y: E(([, y]) => y), sum: E(([x, y]) => a * x + b * y), prod: E(([x, y]) => x * y), sq: E(([x]) => x * x), given: E(([, y]) => y, P.filter(([x]) => x === first)), less: E(([x, y]) => (x < y ? 1 : 0)) })[n]); },
    (q) => { const P = pairs(q.data.xs), E = (f) => mean(P.map(f)); return firstWrong(q, (n) => ({ total: E(([x, y]) => (x + y) ** 2), sq: E(([x]) => x * x), prod: E(([x, y]) => x * y), two: E(([x, y]) => x + y) })[n]); },
  ],
  'expected-counts': [
    // Exact: walk along the flips keeping the last few, adding the chance that the pattern has just been completed.
    (q) => { const { n, sym, p } = q.data, k = sym.length; let d = new Map([['', 1]]), e = 0; for (let t = 0; t < n; t++) { const f = new Map(); for (const [s, x] of d) for (const [c, pc] of [['H', p], ['T', 1 - p]]) { const u = (s + c).slice(-k); if (u === sym) e += x * pc; f.set(u, (f.get(u) ?? 0) + x * pc); } d = f; } return is(q, e); },
    (q, r) => { const d = q.data; if (d.kind === 'empty' || d.kind === 'single') return is(q, mean(tuples(range(1, d.b), d.k).map((t) => range(1, d.b).filter((s) => t.filter((x) => x === s).length === (d.kind === 'empty' ? 0 : 1)).length)));
      if (d.kind === 'pairs') return sim(q, r, (u) => { const c = Array(d.d).fill(0); for (let i = 0; i < d.k; i++) c[Math.floor(u() * d.d)]++; return add(c.map((x) => (x * (x - 1)) / 2)); });
      if (d.kind === 'table') return sim(q, r, (u) => { const a = deal(u, 2 * d.k); return a.filter((x, i) => Math.ceil(x / 2) === Math.ceil(a[(i + 1) % a.length] / 2)).length; });
      if (d.kind === 'line') return sim(q, r, (u) => { const a = deal(u, d.g + d.b); return a.filter((x, i) => i && (x <= d.g) !== (a[i - 1] <= d.g)).length; });
      return sim(q, r, (u) => deal(u, d.N).filter((x, i) => x === i + 1 && x <= d.k).length); },
    (q, r) => { const d = q.data, small = (n, f) => { const P = perms(range(1, n)); return mean(P.map(f)); };
      if (d.kind === 'peaks') { const h = (d.w - 1) / 2; return sim(q, r, (u) => { const a = deal(u, d.n); return a.filter((x, i) => i >= h && i + h < d.n && range(1, h).every((t) => a[i - t] < x && a[i + t] < x)).length; }); }
      if (d.kind === 'runs') { let e = 1, s = [d.p, 1 - d.p]; for (let i = 1; i < d.n; i++) e += s[0] * (1 - d.p) + s[1] * d.p; return is(q, e); }
      if (d.kind === 'records') return sim(q, r, (u) => { let top = 0, c = 0; for (let i = 1; i <= d.m + d.k; i++) { const x = u(); if (x > top) { top = x; if (i > d.m) c++; } } return c; }, 1500);
      if (d.kind === 'compare') return sim(q, r, (u) => { let lo = 1, hi = d.N; for (;;) { const p = lo + Math.floor(u() * (hi - lo + 1)); if (p === d.i || p === d.j) return 1; if (p > d.i && p < d.j) return 0; if (p < d.i) lo = p + 1; else hi = p - 1; } });
      if (d.kind === 'gap') return sim(q, r, (u) => { const a = deal(u, d.n); return a.filter((x, i) => i + d.g < d.n && x > a[i + d.g]).length; });
      const inv = (a) => add(a.map((x, i) => a.slice(i + 1).filter((y) => y < x).length)); return d.k < 7 ? is(q, small(d.k, inv)) : sim(q, r, (u) => inv(deal(u, d.k))); },
  ],
  'average-of-function': [
    (q) => { const { xs, w, tot, say } = q.data, by = new Map(); xs.forEach((x, i) => { const y = G[say](x); by.set(y, (by.get(y) ?? 0) + w[i]); }); return is(q, add([...by].map(([y, m]) => y * m)) / tot); },
    (q) => { const { a, b, c, d } = q.data, by = new Map(), n = a + b + 1; for (let x = -a; x <= b; x++) { const y = c * x * x + d; by.set(y, (by.get(y) ?? 0) + 1 / n); } const e = add([...by].map(([y, m]) => y * m)), said = q.claim.match(/P\(X = x\) = (?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))\$/); return ordered(q, close(e, said[3] ? Number(said[3]) : said[1] / said[2])); },
  ],
  'mean-by-layers': [
    null,
    (q) => { const { tail, tot } = q.data; return is(q, add(tail.map((t, i) => ((i + 1) ** 2 * (t - (tail[i + 1] ?? 0))) / tot))); },
    (q) => { const { q: f, c, rate, capd } = q.data; let e = 0; for (let k = 1; k < 700; k++) e += f ** (k - 1) * (1 - f) * (capd ? Math.min(k, c) : Math.max(k - c, 0)); return is(q, e * rate); },
  ],
  'doubling-games': [
    null,
    null,
    (q) => { const { w, b, m, e } = q.data; let u = 0; for (let n = 1; n < 1500; n++) u += (1 - 1 / w) ** (n - 1) * (1 / w) * (Math.log(m) + n * Math.log(b)); assert.ok(close(Math.exp(u), e, 1e-7)); return q.answer === (/dfrac1p/.test(q.ask) ? w : e); },
  ],
};
