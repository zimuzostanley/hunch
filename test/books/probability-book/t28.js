// Chapter 28. Games are played out over all paths, or their chances are carried forward round by round.
import { assert, range, add, close, solve, tuples, sameClaims, sameLetters, ordered } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const two = (q, a, b, tol) => close(q.fields[0].answer, a, tol) && close(q.fields[1].answer, b, tol);
const N = 9, PATHS = tuples([1, -1], N), sums = (p) => p.reduce((s, x) => [...s, s.at(-1) + x], [0]);
const at = (i) => (i < 0 ? N : Math.min(i, N));
/** The leaving time of each rule on one path of N rounds. */
const TIME = {
  first: (s, p, a) => at(s.indexOf(a)),
  after: (s, p, a, k) => (s.indexOf(a) < 0 ? N : at(s.indexOf(a) + k)),
  run: (s, p, a, k) => at(s.findIndex((_, i) => i >= k + 1 && p.slice(i - k - 1, i).every((x) => x < 0))),
  drop: (s, p, a) => at(s.findIndex((x, i) => x === Math.max(...s.slice(0, i + 1)) - a)),
  wins: (s, p, a, k) => at(s.findIndex((_, i) => p.slice(0, i).filter((x) => x > 0).length === k + 1)),
  even: (s, p, a, k) => at(s.flatMap((x, i) => (i && x === 0 ? [i] : []))[k - 1] ?? -1),
  peak: (s) => s.indexOf(Math.max(...s)),
  before: (s, p, a) => (s.indexOf(-a) < 0 ? N : s.indexOf(-a) - 1),
  last: (s) => s.lastIndexOf(0),
  prewin: (s, p, a, k) => { const i = s.findIndex((_, j) => p.slice(0, j).filter((x) => x > 0).length === k); return i < 0 ? N : i - 1; },
  final: (s) => s.indexOf(s[N]),
  fixed: (s, p, a, k) => N - 2 * k, sure: (s, p, a) => at(s.findIndex((x, i) => x + N - i < a)), trough: (s) => s.indexOf(Math.min(...s)),
  streak: (s, p, a, k) => at(p.findIndex((_, i) => i + k < N && p.slice(i, i + k + 1).every((x) => x < 0))),
};
const known = {};
const follows = (id, a, k) => (known[[id, a, k]] ??= (() => { const seen = new Map(); return PATHS.every((p) => { const t = TIME[id](sums(p), p, a, k); return range(0, N).every((n) => { const key = `${n}:${p.slice(0, n)}`, v = t === n; if (!seen.has(key)) seen.set(key, v); return seen.get(key) === v; }); }); })());

export default {
  'beat-a-fair-game': [
    (q) => { const { s, m, k } = q.data, ps = tuples([1, -1], k), E = (f) => add(ps.map((p) => f(s + add(p)))) / ps.length, one = (f) => (f(s + 1) + f(s - 1)) / 2; return sameClaims(q, (x) => ({ later: E((y) => y), square: E((y) => y * y), abs: one(Math.abs), best: one((y) => Math.max(y, m)), pow: one((y) => 2 ** (y - s)), back: false }[x])); },
    (q) => { const { p, x, y, n, after } = q.data, w = p[0] / p[1]; let st = [[x, 1, 0, 0], [y, 0, 0, 0]]; for (let i = 0; i < n; i++) { const nx = [[x, 0, 0, 0], [y, 0, 0, 0]]; st.forEach(([c, m0, m1, m2]) => [[1, w], [-1, 1 - w]].forEach(([g, pr]) => { const to = nx[(g > 0) === (after === 'win') ? 1 : 0], d = c * g; to[1] += pr * m0; to[2] += pr * (m1 + d * m0); to[3] += pr * (m2 + 2 * d * m1 + d * d * m0); })); st = nx; } const E = st[0][2] + st[1][2], V = st[0][3] + st[1][3] - E * E; return w === 0.5 ? two(q, E, V, 1e-6 * Math.max(1, V)) : is(q, E); },
    (q) => { const { p, s, k } = q.data; let alive = 1, stake = s, lost = 0, E = 0; for (let i = 0; i < k; i++) { E += alive * p * (stake - lost); lost += stake; stake *= 2; alive *= 1 - p; } return two(q, alive, E - alive * lost, 1e-6 * Math.max(1, lost)); },
    (q) => { const { version } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; return [/at such a time is its starting value/, /just before the first loss/, /so its limit is/][version]?.test(t) ?? q.bad === -1; },
  ],
  'when-to-stop': [
    (q) => sameLetters(q, q.data.picks.map(([id, a, k]) => follows(id, a, k))),
    (q) => { const { d, k, m, less } = q.data, hi = range(k, d), lo = range(1, k - 1), E = [0]; for (let j = 1; j <= m; j++) E.push((add(lo) + add(hi.map((x) => (less ? 0 : x))) + hi.length * E[j - 1]) / (d - lo.length)); return is(q, E[m]); },
    (q) => { const { w, p } = q.data, P = p[0] / p[1], L = w.length, go = (i, c) => { const t = w.slice(0, i) + c; for (let j = Math.min(L, t.length); j > 0; j--) if (t.endsWith(w.slice(0, j))) return j; return 0; }, A = range(0, L - 1).map((i) => range(0, L - 1).map((j) => (i === j ? 1 : 0) - (go(i, 'H') === j ? P : 0) - (go(i, 'T') === j ? 1 - P : 0))); return is(q, solve(A, Array(L).fill(1))[0], 1e-6); },
  ],
  'where-it-settles': [
    (q) => { const { a, b, n, k } = q.data; let P = [1]; for (let i = 0; i < n; i++) { const nx = Array(i + 2).fill(0); P.forEach((x, j) => { const red = (a + j) / (a + b + i); nx[j + 1] += x * red; nx[j] += x * (1 - red); }); P = nx; } return is(q, P[k]); },
    (q) => { const { G, h, t, al } = q.data, u = 2 * G, d = 2 * (1 - G), n = 12, W = tuples([u, d], n).map((x) => x.reduce((a, b) => a * b, 1)); return sameClaims(q, (x) => ({ value: u ** h * d ** t, mean: add(W) / W.length, ever: 1 / al, limit: Math.log(u) + Math.log(d) < 0, stay: false, rival: G * u + (1 - G) * d }[x])); },
    (q) => { const { k, a, b, wrong, post, m } = q.data, p = 1 / (k + 1), n = a + b; if (post) { const hit = (u) => { let M = new Map([[0, 1]]), h = 0; for (let i = 0; i < 4000 && M.size; i++) { const nx = new Map(); M.forEach((w, x) => [[1, u], [-1, 1 - u]].forEach(([s, c]) => { if (x + s === a) h += w * c; else if (x + s > -b && w * c > 1e-18) nx.set(x + s, (nx.get(x + s) ?? 0) + w * c); })); M = nx; } return h; }, y = m * hit(1 - p), z = hit(p); return is(q, y / (y + z), 1e-5); } const A = range(1, n - 1).map((i) => range(1, n - 1).map((j) => (i === j ? 1 : j === i + 1 ? -p : j === i - 1 ? -(1 - p) : 0))), rhs = range(1, n - 1).map((i) => (wrong ? (i === n - 1 ? p : 0) : 1)); return is(q, solve(A, rhs)[b - 1], 1e-5); },
    null, (q) => { const { a, b, n } = q.data; let best = 0, M = new Map([[a, 1]]); for (let i = 0; i < Math.min(n, 60); i++) { const nx = new Map(); M.forEach((w, x) => { if (x <= 0) return; const s = Math.min(x, b - x); [x + s, x - s].forEach((y) => { if (y >= b) best += w / 2; else nx.set(y, (nx.get(y) ?? 0) + w / 2); }); }); M = nx; } return ordered(q, best <= a / b + 1e-9 && q.claim.includes(`reaches ${b} or more within ${n} rounds`)); },
  ],
};
