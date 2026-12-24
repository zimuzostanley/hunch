// Chapter 23. Chains are run: exhaustively over dice rolls, or by pushing a distribution forward for a long time.
import { assert, range, add, close, tuples, sameLetters } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const two = (q, a, b, tol = 1e-6) => { q.fields.forEach((f, i) => assert.ok(Math.abs(f.answer - [a, b][i]) <= tol * Math.max(1, Math.abs([a, b][i])), `${q.ask}: ${f.answer} against ${[a, b][i]}`)); return true; };
const push = (u, P) => P[0].map((_, j) => add(u.map((x, i) => x * P[i][j])));
const run = (u, P, n) => { let v = u; for (let i = 0; i < n; i++) v = push(v, P); return v; };

const rec = (s, { t, m, j }) => { const a = s.at(-1), b = s.at(-2); return { sum: () => add(s), max: () => Math.max(...s), min: () => Math.min(...s), mod: () => add(s) % m, count: () => s.filter((x) => x >= j).length, ind: () => a >= j, two: () => a + b, rise: () => a > b, big: () => Math.max(a, b), dis: () => new Set(s).size, since: () => s.length - 1 - s.lastIndexOf(j), diff: () => a - b, smod: () => (a + b) % m, dmod: () => (((a - b) % m) + m) % m }[t](); };
const memo = {};
/** Does the next record depend on the older ones, once the latest is known? Every sequence of rolls is listed. */
const markov = (k, x) => memo[`${k}${JSON.stringify(x)}`] ??= [3, k > 4 ? 4 : 5].every((n) => {
  const full = new Map(), short = new Map(), put = (M, key, nxt) => { if (!M.has(key)) M.set(key, new Map()); const R = M.get(key); R.set(nxt, (R.get(nxt) ?? 0) + 1); };
  for (const s of tuples(range(1, k), n + 1)) { const h = range(2, n + 1).map((i) => rec(s.slice(0, i), x)), nxt = h.pop(); put(full, h.join(), nxt); put(short, String(h.at(-1)), nxt); }
  const share = (R) => { const T = add([...R.values()]); return (v) => (R.get(v) ?? 0) / T; };
  return [...full].every(([key, R]) => { const S = short.get(key.split(',').at(-1)); return [...S.keys()].every((v) => close(share(R)(v), share(S)(v), 1e-9)); });
});
const tail = (f) => { const at = (n) => add(range(0, 19).map((i) => { const y = n * 2 ** (i / 20), z = n * 2 ** ((i + 1) / 20); return (z - y) * f((y + z) / 2); })); return at(2 ** 60) < 0.95 * at(2 ** 59); };

export default {
  'what-to-remember': [
    (q) => sameLetters(q, q.data.it.map((x) => markov(q.data.k, x))),
    (q) => { const { P, i, j, k } = q.data, w = range(0, 2).map((m) => P[i][m] * P[m][k]); return is(q, w[j] / add(w)); },
    // Start in state 1 or in state 2: the chance of B must agree at every later step.
    (q) => { const P = q.data.P.map((w) => w.map((x) => x / 10)), x = q.fields[0].answer, B = (v) => v[2] + v[3]; P[1][2] = x; P[1][0] = 1 - x - P[1][1] - P[1][3]; const s = [[1, 0, 0, 0], [0, 1, 0, 0]].map((u) => B(run(u, P, 2))); return P.every((w) => close(add(w), 1, 1e-9)) && range(1, 5).every((n) => close(B(run([1, 0, 0, 0], P, n)), B(run([0, 1, 0, 0], P, n)), 1e-9) && close(B(run([0, 0, 1, 0], P, n)), B(run([0, 0, 0, 1], P, n)), 1e-9)) && close(s[0], q.fields[1].answer, 1e-9); },
  ],
  'visits-and-returns': [
    (q) => { const { s: from } = q.data, rows = q.show.table.rows, P = [...rows.map((w) => w.slice(1).map(Number)), [0, 0, 1]]; if (!P.every((w) => close(add(w), 1, 1e-9))) return false; let u = [0, 0, 0], s = 0; u[from - 1] = 1; for (let n = 0; n < 6000; n++) { s += u[from - 1]; u = push(u, P); } return is(q, s); },
    (q) => { const { A, B } = q.data, P = [A.map((x) => x / 10), B.map((x) => x / 10), [0, 0, 1, 0], [0, 0, 0, 1]]; return is(q, run([1, 0, 0, 0], P, 4000)[2]); },
    (q) => sameLetters(q, q.data.it.map((x) => ({ walk: () => { let s = 1, p = 1; for (let n = 1; n < 40000; n++) { p *= ((2 * n - 1) / (2 * n)) * 4 * x.p * (1 - x.p); s += p; } return s > 100; }, pow: () => !tail((n) => n ** -x.a), climb: () => !tail((n) => (n + x.l) ** -x.b), fin: () => true }[x.t]()))),
    (q) => { const { a, b, c, L, M, f, u, w, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad], P = [[1 - a / 10, a / 10], [b / 10, 1 - b / 10]]; if (version === 0) return close(run([1, 0], P, 2)[0], u, 1e-9) && close(run([0, 1], P, 2)[0], w, 1e-9) && Math.abs(u - w) > 1e-6 && /independent of/.test(bad); if (version === 1) return run([0, 1, 0], [[0, 1, 0], [1 - c, 0, c], [0, 0, 1]], 9000)[2] > 0.99 && /are recurrent/.test(bad); if (version === 2) return M % L !== 0 && /multiple of/.test(bad); const m = q.claim.match(/average \$(?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))\$/); return q.bad === -1 && close(m[3] ? +m[3] : m[1] / m[2], add(range(0, 3000).map((k) => f ** k)), 1e-6); },
  ],
  'rhythm-and-forgetting': [
    (q) => { const { L } = q.data; let now = new Set([0]); const seen = new Set(); while (now.size) { const nx = new Set(); now.forEach((t) => L.forEach((l) => { if (t + l <= 900 && !seen.has(t + l)) { seen.add(t + l); nx.add(t + l); } })); now = nx; } const s = [...seen], d = range(1, 60).filter((k) => s.every((t) => t % k === 0)).at(-1); return two(q, d, range(1, 860).filter((n) => n % d === 0 && !seen.has(n)).at(-1)); },
    (q) => { const { m, e, al } = q.data, N = m + e + 1; let u = Array(N).fill(1 / N); for (let i = 0; i < 700; i++) { const v = Array(N).fill((1 - al) / N); for (let j = 1; j < N; j++) { v[0] += al * u[j]; if (j <= m) v[j] += (al * u[0]) / m; } u = v; } return is(q, u[0], 1e-6); },
    (q) => { const { x, y } = q.data, w = q.fields[0].answer, P = [[x / 100, 1 - x / 100], [w, 1 - w]]; return close(run([1, 0], P, 2)[0], y, 1e-8) && close(run([0.3, 0.7], P, 3000)[0], q.fields[1].answer, 1e-6); },
  ],
};
