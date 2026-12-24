// Chapter 24. Every chain is written out as a matrix or a move list and run.
import { assert, range, add, close, perms, sameLetters } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const push = (u, P) => P[0].map((_, j) => add(u.map((x, i) => x * P[i][j])));
/** Long-run shares: half-lazy steps, so that a period does no harm. */
const longRun = (P, n = 6000) => { let u = P.map(() => 1 / P.length); for (let i = 0; i < n; i++) { const v = push(u, P); u = u.map((x, j) => (x + v[j]) / 2); } return u; };
const ringLike = (n, f) => range(0, n - 1).map((i) => f(i).filter((j) => j >= 0 && j < n));
const board = (n, ok) => range(0, n * n - 1).map((a) => range(0, n * n - 1).filter((b) => a !== b && ok(Math.abs((a % n) - (b % n)), Math.abs(Math.floor(a / n) - Math.floor(b / n)))));
const cards = (c, moves) => { const all = perms(range(1, c)), at = new Map(all.map((p, i) => [p.join(), i])); return all.map((p) => moves(p).map((x) => at.get(x.join()))); };
const swap = (p, i, j) => { const x = [...p]; [x[i], x[j]] = [x[j], x[i]]; return x; };
const memo = {};
/** Some power has only positive entries: every state reaches every state in exactly n steps, for one large n. */
const settles = (x) => memo[JSON.stringify(x)] ??= (() => {
  const c = range(0, (x.c ?? 1) - 1), G = { ring: () => ringLike(x.n, (i) => [(i + 1) % x.n, (i + x.n - 1) % x.n]), clock: () => ringLike(x.n, (i) => [(i + 1) % x.n, ...(x.p < 1 ? [i] : [])]), line: () => ringLike(x.n, (i) => [i - 1, i + 1]), ehr: () => ringLike(x.n + 1, (i) => [i - 1, i + 1]), swap: () => cards(x.c, (p) => c.flatMap((i) => c.filter((j) => j > i).map((j) => swap(p, i, j)))), lazy: () => cards(x.c, (p) => c.flatMap((i) => c.map((j) => swap(p, i, j)))), cut: () => cards(x.c, (p) => c.slice(1).map((i) => [...p.slice(i), ...p.slice(0, i)])), top: () => cards(x.c, (p) => c.map((i) => { const y = p.slice(1); y.splice(i, 0, p[0]); return y; })), king: () => board(x.n, (a, b) => a <= 1 && b <= 1), bishop: () => board(x.n, (a, b) => a === b), groups: () => range(0, x.u + x.v - 1).map((i) => (i < x.u ? range(0, x.u - 1) : range(x.u, x.u + x.v - 1))) }[x.t]();
  return [0, G.length - 1].every((s) => { let now = new Set([s]); for (let n = 0; n < 160; n++) { const nx = new Set(); now.forEach((i) => G[i].forEach((j) => nx.add(j))); now = nx; } return now.size === G.length; });
})();
const metro = (w) => { const n = w.length, P = w.map((a, i) => w.map((b, j) => (i === j ? 0 : Math.min(1, b / a) / (n - 1)))); P.forEach((row, i) => { row[i] = 1 - add(row); }); return P; };

export default {
  'flows-in-balance': [
    null,
    (q) => { const { P, hide } = q.data, R = [...P.map((w) => w.map((x) => x / 10)), [0, 0, 0]]; hide.forEach((h, k) => { R[2][h] = q.fields[k].answer; }); const j = [0, 1, 2].find((x) => !hide.includes(x)); R[2][j] = 1 - add(R[2]); return Number(q.show.table.rows[2][j + 1]).toFixed(6) === R[2][j].toFixed(6) && longRun(R).every((x) => close(x, 1 / 3, 1e-7)); },
    (q) => { const { P, h } = q.data, x = val(q), R = [...P.map((w) => w.map((v) => v / 10)), [x, 1 - h / 10 - x, h / 10]], pi = longRun(R); return x > 0 && x < 1 - h / 10 && [[0, 1], [1, 2], [0, 2]].every(([i, j]) => close(pi[i] * R[i][j], pi[j] * R[j][i], 1e-7)); },
    null,
  ],
  'settling-or-not': [
    (q) => sameLetters(q, q.data.it.map(settles)),
    (q) => { const { d, del } = q.data, b = (n) => { let x = d; for (let i = 0; i < n; i++) x -= x / d; return x; }; return b(q.answer) <= del && b(q.answer - 1) > del; },
    (q) => { const { n, m, p, c, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) return !settles({ t: 'ring', n }) && /distribution after \$k\$ steps tends/.test(bad); if (version === 1) return m > 2 && p > 0 && /for all \$i\$ and \$j\$/.test(bad); if (version === 2) return /one stationary distribution/.test(bad); let s = 0; range(1, 200 * c).forEach((k) => { s += k % c === 0; }); return q.bad === -1 && close(s / (200 * c), 1 / c, 1e-9); },
  ],
  'chains-on-purpose': [
    null,
    (q) => { const P = metro(q.data.w), pi = longRun(P); return is(q, 1 - add(pi.map((x, i) => x * P[i][i])), 1e-5); },
    (q) => { const { w, i } = q.data, P = metro(w), J = P.map((row, a) => row.map((x, b) => (a === b ? 0 : x / (1 - row[a])))); return is(q, longRun(J)[i], 1e-5); },
  ],
};
