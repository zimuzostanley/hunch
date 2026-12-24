// Checks for the third pass, chapter 9. Searches are run on real lists, expectations come from the recurrence, lower bounds from a game.
import assert from 'node:assert/strict';
import { ordered, read } from './a-01.js';
import { add, grab, ints, judgeFlaw, rows, sorted, upto } from './kit.js';

/** Fewest further comparisons in the worst case for smallest and largest, by playing the game out: n untouched, w only smaller, l only larger. */
const memo = new Map();
const game = (n, w, l) => { if (!n && w <= 1 && l <= 1) return 0; const key = `${n},${w},${l}`; if (memo.has(key)) return memo.get(key); memo.set(key, 1e9); const T = [];
  if (n >= 2) T.push(game(n - 2, w + 1, l + 1)); if (w >= 2) T.push(game(n, w - 1, l)); if (l >= 2) T.push(game(n, w, l - 1));
  if (n && w) T.push(Math.max(game(n - 1, w, l), game(n - 1, w, l + 1))); if (n && l) T.push(Math.max(game(n - 1, w, l), game(n - 1, w + 1, l)));
  const v = 1 + Math.min(...T); memo.set(key, v); return v; };
/** Chance that ranks a and b meet when rank i is wanted, by following the window. */
const meet = (n, a, b, i) => { const m = new Map(); const go = (lo, hi) => { if (lo > a || hi < b) return 0; const k = lo * 1000 + hi; if (m.has(k)) return m.get(k); let s = 0; for (let p = lo; p <= hi; p++) s += p === a || p === b ? 1 : p === i ? 0 : p < i ? go(p + 1, hi) : go(lo, p - 1); s /= hi - lo + 1; m.set(k, s); return s; }; return go(1, n); };

export default {
  extremes: [
    (q) => { const [n] = grab(q.ask, /largest of (\d+) numbers\./); let c = 0; const A = upto(n).map((i) => (i * 7919) % 10007), less = (x, y) => { c++; return x < y; }; let lo, hi, i; if (/one single number/.test(q.ask)) { lo = hi = A[0]; i = 1; } else { [lo, hi] = less(A[0], A[1]) ? [A[0], A[1]] : [A[1], A[0]]; i = 2; } for (; i < n; i += 2) { const [s, b] = less(A[i], A[i + 1]) ? [A[i], A[i + 1]] : [A[i + 1], A[i]]; if (less(s, lo)) lo = s; if (less(hi, b)) hi = b; } assert.equal(lo, Math.min(...A)); assert.equal(hi, Math.max(...A)); return [upto(n, 1).length * 2, c]; },
    (q) => { const A = ints(grab(q.ask, /goes on: ([\d, ]+)\./)[0]), beaten = []; let L = A.map((x) => ({ x, by: [] })); while (L.length > 1) L = upto(L.length / 2).map((i) => { const [s, b] = [L[2 * i], L[2 * i + 1]].sort((p, t) => p.x - t.x); s.by.push(b.x); return s; }); void beaten; assert.ok(L[0].by.includes(sorted(A)[1])); return L[0].by.join(' '); },
    (q) => { const [a, n, m] = grab(q.claim, /finds the (\w+) of (\d+) distinct numbers makes at least (\d+) /); assert.equal(m, n - 1); const b = a === 'largest' ? 'smaller' : 'larger'; return judgeFlaw(q, [[/exactly one of the two is the (\w+) one/, (x) => x[1] === b], [/can beat both of its/, false, /^Only one of two/], [/adds at most one/, true], [/adds exactly one/, false, /beaten before/], [/y was never beaten/, true], [/never compared with x/, false, /chain of other/], [/^All answers stay the same/, true], [/^So all (\d+) other numbers must be beaten, and/, (x) => Number(x[1]) === n - 1], [/must be beaten by x,/, false, /beaten by somebody/]]); },
    (q) => { const [N, w, l] = grab(q.ask, /So far, (\d+) of them .* at all, (\d+) ha\w+ always been the smaller one, (\d+) always/); return [N + w, game(N, w, l)]; }],
  'rank-shift': [
    (q) => { const [p, e, i, at] = grab(q.ask, /Select\(A, (\d+), (\d+), (\d+)\) is .* at index (\d+)\./), idx = upto(e + 1, p), goal = idx[i - 1], keep = goal < at ? idx.filter((x) => x < at) : idx.filter((x) => x > at); return [keep[0], keep.at(-1), keep.indexOf(goal) + 1]; },
    (q) => { const [n, t, Q] = grab(q.ask, /Select\(A, 1, (\d+), (\d+)\) runs\. .* at indexes (.*?) of A/); let w = upto(n + 1, 1); for (const x of ints(Q)) { assert.ok(w.includes(x)); w = w.filter((y) => (t < x ? y < x : y > x)); } return [w.length, w.indexOf(t) + 1]; },
    (q) => { const alt = /in turn/.test(q.ask), n = alt ? grab(q.ask, /searches (\d+) keys/)[0] : grab(q.ask, /keys 1 to (\d+) in/)[0], [i] = grab(q.ask, /for the (\d+)(?:st|nd|rd|th) smallest/); let w = upto(n + 1, 1), k = 0, c = 0; while (w.length > 1) { const p = alt && k % 2 === 0 ? w[0] : w.at(-1); k++; c += w.length - 1; if (p === i) break; w = w.filter((x) => (i < p ? x < p : x > p)); } return [k, c]; },
    (q) => { const [i, p, e, at, p2, e2, j] = grab(q.claim, /^The (\d+)\w+ smallest key of A\[(\d+)\.\.(\d+)\] .* index (\d+)\. Then the call Select\(A, (\d+), (\d+), (\d+)\)/), idx = upto(e + 1, p), goal = idx[i - 1]; assert.ok(goal > at); assert.deepEqual([p2, e2], [at + 1, e]); assert.equal(upto(e2 + 1, p2).indexOf(goal) + 1, j); return ordered(q, [q.needs[3].includes(2) && q.needs[4].includes(3), 'rank, then induction']); }],
  'one-side-linear': [
    (q) => { const [a, c] = grab(q.ask, /at least (\d+)% of the keys are smaller .* costs (\d*)m\./), good = upto(1000).filter((x) => x >= 10 * a && 999 - x >= 10 * a - 1).length / 10; let T = 0, n = 1; for (let k = 0; k < 3000; k++) { T += ((c || 1) * n * 100) / (100 - 2 * a); n *= 1 - a / 100; } return [Math.round(good), T]; },
    (q) => { const [i, n, a, b] = grab(q.ask, /rank (\d+) among (\d+) distinct keys\. .* ranks (\d+) and (\d+) are/); return meet(n, a, b, i); },
    (q) => { const [n] = read(q.ask, /of (\d+) distinct keys/); const E = [0, 0]; let S = 0; for (let m = 2; m <= n; m++) { E[m] = m - 1 + S / m; S += E[m]; } return [E[n], n - 1]; }],
  'selection-tools': [
    (q) => { const t = q.ask; return /later any percentile/.test(t) ? 1 : /can’t be stored/.test(t) ? 2 : /opponent/.test(t) ? 3 : 0; },
    (q) => { const [k, t, l] = grab(q.ask, /^Find the (\d+) numbers closest to (\d+) in the list ([\d, ]+), by/), A = ints(l); let best = null; const go = (i, S) => { if (S.length === k) { const c = add(S.map((x) => Math.abs(x - t))); if (!best || c < best[0]) best = [c, S]; return; } if (i < A.length) { go(i + 1, [...S, A[i]]); go(i + 1, S); } }; go(0, []); return best[1].join(' '); },
    (q) => { const [n, g, c] = read(q.ask, /^(\d+) numbers are to be divided into (\d+) equal groups, .* costs (\d+)m steps/); let parts = [n], B = 0; while (parts.length < g) { B += add(parts.map((x) => c * x)); parts = parts.flatMap((x) => [x / 2, x / 2]); } return [upto(g - 1).reduce((s) => s + c * n, 0), B]; },
    (q) => { const x = q.show.table.head.slice(1).map(Number), w = rows(q)[0].slice(1).map(Number); const c = upto(42).map((p) => add(x.map((y, i) => w[i] * Math.abs(p - y)))), m = Math.min(...c); assert.equal(c.filter((v) => v === m).length, 1); return [c.indexOf(m), m]; },
    (q) => { const [n, m, k, i, j] = grab(q.ask, /^X\[1\.\.(\d+)\] and Y\[1\.\.(\d+)\] .* of rank (\d+) among .* shows X\[(\d+)\] < Y\[(\d+)\]/), all = upto(n + 1, 1); assert.equal(n, m);
      // The largest rank X[a] can have, and the smallest rank of Y[b], by placing the other list as badly as X[i] < Y[j] allows.
      for (const a of all) assert.ok(a <= k && a + n >= k, 'ruled out before the comparison'); return [all.filter((a) => a + (a <= i ? all.filter((b) => b < j).length : n) < k).length, all.filter((b) => b + (b >= j ? all.filter((a) => a <= i).length : 0) > k).length]; }],
};
