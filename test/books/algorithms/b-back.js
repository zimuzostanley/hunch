// Checks for the first-pass levels that were put back. Each works from the question alone, by brute force or simulation where it can.
import assert from 'node:assert/strict';
import { add, grab, ints, plain, rows, upto } from './b-kit.js';
import back from '../../../site/books/algorithms/b-back.js';

const area = (f, a, b, N = 40000) => { const h = (b - a) / N; let s = 0; for (let i = 0; i < N; i++) s += f(a + (i + 0.5) * h) * h; return s; };
const big = (x) => (x === '∞' ? Infinity : Number(plain(x)));
/** Shortest distances with at most m edges, by trying every next stop. */
const within = (W, m) => { const go = (i, j, left) => { if (i === j) return 0; if (!left) return Infinity; let best = Infinity; for (let k = 0; k < W.length; k++) if (k !== i && W[i][k] < Infinity) best = Math.min(best, W[i][k] + go(k, j, left - 1)); return best; }; return W.map((_, i) => W.map((__, j) => go(i, j, m))); };

const check = {
  'min-plus': [(q) => { const W = rows(q).map((x) => x.slice(1).map(big)), [i, j] = grab(q.ask, /entry \((\d), (\d)\)/), A = within(W, 2), B = within(W, 4); return [A[i - 1][j - 1], add(A.flatMap((x, a) => x.map((y, b) => (y !== B[a][b] ? 1 : 0))))]; }],
  // Counts the operations by carrying the recursion out.
  strassen: [(q) => { const [n, , plus, m, , c] = grab(q.ask, /Two (\d+) × (\d+) matrices.*products and (\d+) additions.*size (\d+) × (\d+) are.*multiplication (\d+)\./), run = (h) => { if (h === m) { let mult = 0, plusses = 0; for (let i = 0; i < h * h; i++) { mult += h; plusses += h - 1; } return [mult, plusses]; } let a = 0, b = plus * (h / 2) ** 2; for (let i = 0; i < 7; i++) { const [x, y] = run(h / 2); a += x; b += y; } return [a, b]; }, [x, y] = run(n); return [x, x * c + y]; }],
  'prime-tests': [(q) => { const [n, a] = grab(q.ask, /n = (\d+) with a = (\d+)/), slow = (e) => { let x = 1; for (let i = 0; i < e; i++) x = (x * a) % n; return x; }, es = []; let e = n - 1; for (;;) { es.unshift(e); if (e % 2) break; e /= 2; } return es.map(slow).join(' '); }],
  'digit-columns': [(q) => { const [t, f] = grab(q.ask, /target t = (\d+) .*with (\d+) more bits/), b = t.toString(2); return [b.length, parseInt(b + '0'.repeat(f), 2) / t]; }],
  'work-span': [(q) => { const [w, z, p] = grab(q.ask, /work (\d+) and span (\d+)\..*on (\d+) processors/); return [w / p + (z * (p - 1)) / p, w > z * p ? w / p : z, w / z]; },
    (q) => { const t = ints(grab(q.ask, /take ([\d, ]+) minutes/)[0]), [p] = grab(q.ask, /on (\d) processors/), T = Object.fromEntries(rows(q).map(([v, d], i) => [v, [t[i], d === 'nothing' ? [] : d.split(', ')]])), end = (v) => T[v][0] + Math.max(0, ...T[v][1].map(end)), W = add(t), z = Math.max(...Object.keys(T).map(end)); let m = 1; while (m < z || m * p < W) m++; return [W, z, m]; }],
  // Starts from every pair of centres on a fine grid, runs to the end, and collects where it stops.
  'k-means': [(q) => { const xs = ints(grab(q.ask, /points ([\d, ]+) until/)[0]), ends = new Set(), mean = (g) => add(g) / g.length, J = (g) => add(g.map((x) => (x - mean(g)) ** 2)); for (let cut = 1; cut < 6; cut++) { let i = cut; for (let n = 0; n < 50; n++) { const c = (mean(xs.slice(0, i)) + mean(xs.slice(i))) / 2, k = xs.filter((x) => x < c).length; if (k === i) { ends.add(i); break; } i = k; } }
    let best = Infinity; for (let m = 1; m < 63; m++) best = Math.min(best, J(xs.filter((_, i) => m >> i & 1)) + J(xs.filter((_, i) => !(m >> i & 1)))); return [ends.size, best]; }],
  'gradient-descent': [(q) => { const [a, sg, c, t0, eta, k] = grab(q.ask, /= (\d*)\(\\theta ([+-]) (\d+)\)\^2\$ from \$\\theta_0 = (-?\d+)\$ with step size \$\\eta = ([\d.]+)\$\..*\\theta_\{(\d+)\}/), f = (x) => (a || 1) * (sg === '+' ? x + c : x - c) ** 2; let t = t0; for (let i = 0; i < k; i++) t -= eta * ((f(t + 1e-3) - f(t - 1e-3)) / 2e-3); return t; },
    (q) => { const [a, b] = grab(q.ask, /\((\d*)x\^2 \+ (\d+)y\^2\)/), [z] = grab(q.ask, /factor of (\d+)\?/), l = a || 1, worst = (e) => Math.max(Math.abs(1 - l * e), Math.abs(1 - b * e)); let lo = 0, hi = 3; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (worst(m) < 1) lo = m; else hi = m; } let x = 0, y = hi; for (let i = 0; i < 200; i++) { const u = x + (y - x) / 3, v = y - (y - x) / 3; if (worst(u) < worst(v)) y = v; else x = u; }
      let k = 0, e = 1; while (e > 1 / z) { e *= worst(x); k++; } return [lo, x, k]; }],
  'trap-by-area': [(q) => { const [m, n] = grab(q.ask, /sum_\{k=(\d+)\}\^\{(\d+)\}/), f = /sqrt/.test(q.ask) ? Math.sqrt : (x) => 1 / x, A = area(f, m - 1, n), B = area(f, m, n + 1), S = add(upto(n + 1, m).map(f)), [lo, hi] = [Math.min(A, B), Math.max(A, B)]; assert.ok(lo < S && S < hi); assert.equal(grab(q.ask, /over (\d+) units/)[0], n - m + 1); return [lo, hi]; }],
  'far-from-average': [(q) => { const [n, t, mid] = grab(q.ask, /tossed (\d+) times.*heads is (\d+) or more away from (\d+)/); assert.equal(2 * mid, n); return add(upto(n).map(() => 0.25)) / t ** 2; }],
  // The chance that j bins are filled so far, ball by ball.
  'add-averages': [(q) => { const [k, n] = grab(q.ask, /^(\d+) balls.* into (\d+) bins/); let P = [1]; for (let i = 0; i < k; i++) { const N = Array(P.length + 1).fill(0); P.forEach((p, j) => { N[j] += (p * j) / n; N[j + 1] += (p * (n - j)) / n; }); P = N; } return add(P.map((p, j) => p * (n - j))); },
    (q) => { const [k, n] = grab(q.ask, /^(\d) numbers.* from 1 to (\d+)\./); let P = [1, ...Array(n).fill(0)]; // The largest so far, one draw at a time.
      for (let i = 0; i < k; i++) { let below = 0; P = P.map((p, m) => { const now = m ? p * (m / n) + below / n : 0; below += p; return now; }); } return add(P.map((p, m) => p * m)); }],
  'all-the-orders': [(q) => { const [w, n] = grab(q.ask, /many (\w+) digits does (\d+)! have/); let f = 1n; for (let i = 2; i <= n; i++) f *= BigInt(i); return f.toString(w === 'binary' ? 2 : 10).length; }],
};
export default check;
/** Finds the check of a level that was put back by its maker, since it sits among the other levels of its skill. */
export const returned = new Map(back.slice(2).flatMap((k) => k.rungs.map(([, , make], i) => [make, check[k.id][i]])));
