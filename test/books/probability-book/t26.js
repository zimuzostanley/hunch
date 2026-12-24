// Chapter 26. Walks are followed step by step, with the chance of every position.
import { assert, range, add, close, sameClaims } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
/** Position chances after n steps, as a map; stop(x) freezes a walker that gets there. */
const step = (M, p, stop = () => false) => { const N = new Map(), put = (k, v) => N.set(k, (N.get(k) ?? 0) + v); M.forEach((v, k) => { if (stop(k)) put(k, v); else { put(k + 1, v * p); put(k - 1, v * (1 - p)); } }); return N; };
const walk = (n, p, start = 0) => { let M = new Map([[start, 1]]); for (let i = 0; i < n; i++) M = step(M, p); return M; };
/** Solve h(i) = p h(i+1) + q h(i-1), h(0) = 0, h(N) = 1, by shooting from the left. */
const reach = (p, i, N) => { const h = [0, 1]; for (let k = 1; k < N; k++) h.push((h[k] - (1 - p) * h[k - 1]) / p); return h[i] / h[N]; };

export default {
  'where-the-walk-is': [
    (q) => { const { n, p, odd, c, up } = q.data, M = walk(n, p), m = add([...M].map(([k, w]) => k * w)), v = add([...M].map(([k, w]) => (k - m) ** 2 * w)), M4 = walk(4 * n, p), m4 = add([...M4].map(([k, w]) => k * w)), v4 = add([...M4].map(([k, w]) => (k - m4) ** 2 * w)), later = add([...walk(n - Math.min(up, n), p, Math.min(up, n))].map(([k, w]) => k * w)); return sameClaims(q, (x) => ({ mean: m, var: v, odd: (M.get(odd) ?? 0) > 0, far: v4 / v, less: add([...M].map(([k, w]) => (c * (k - m)) ** 2 * w)) / v, drop: close(later - m, up, 1e-6) }[x]), 1e-5 * n); },
    (q) => { const { n, m, k, j } = q.data, at = (p) => ((walk(m, p).get(j) ?? 0) * (walk(n - m, p, j).get(k) ?? 0)) / walk(n, p).get(k); assert.ok(close(at(0.5), at(0.8), 1e-9)); return is(q, at(0.3)); },
    (q) => { const { p, z } = q.data, ok = (n) => n * (2 * p - 1) >= z * Math.sqrt(4 * n * p * (1 - p)) * (1 - 1e-10); return ok(q.answer) && !ok(q.answer - 1); },
  ],
  'coming-home': [
    null,
    (q) => { const { n, b, back } = q.data; let M = new Map([[0, 1]]), hit = 0; for (let i = 1; i <= n; i++) { M = step(M, 0.5); hit = M.get(b) ?? 0; if (i < n) M.delete(b); } assert.ok(back === (b === 0)); return is(q, hit); },
    (q) => { const { k, m, p, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) { const ret = (n) => { let c = 1; for (let i = 1; i <= n; i++) c *= (2 * i - 1) / (2 * i); return c; }; return Math.abs(ret(4000) / ret(1000) - 0.5) < 0.01 && /has a finite mean/.test(bad); } if (version === 1) return /to lose it also reaches/.test(bad) && q.claim && close(1 - reach(0.5, m * 10, m * 10 + k), k / (k + m * 10), 1e-9) && q.data && true; if (version === 2) return /all three are at 0 together/.test(bad); return q.bad === -1 && p > 0.5; },
  ],
  'stakes-and-edges': [
    null,
    (q) => { const { L, i } = q.data; let u = 1, win = 0; const legs = L.map((l) => Array(l + 1).fill(0)); for (let t = 0; t < 9000 && (u > 1e-13 || legs.some((x) => x.some((y) => y > 1e-13))); t++) { let c = 0; const nx = L.map((l) => Array(l + 1).fill(0)); L.forEach((l, j) => { nx[j][1] += u / L.length; for (let k = 1; k < l; k++) { const x = legs[j][k] / 2; if (k === 1) c += x; else nx[j][k - 1] += x; nx[j][k + 1] += x; } if (j === i) win += nx[j][l]; nx[j][l] = 0; }); u = c; L.forEach((_, j) => { legs[j] = nx[j]; }); } return is(q, win, 1e-6); },
    (q) => { const { n, d, k } = q.data; let lo = 0.0001, hi = 0.9999; for (let i = 0; i < 80; i++) { const p = (lo + hi) / 2; if (reach(p, 3, 6) < n / d) lo = p; else hi = p; } return is(q, reach(lo, 3 * k, 6 * k), 1e-6); },
  ],
};
void range;
