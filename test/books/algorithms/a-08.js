// Checks for the third pass, chapter 8. Trees are counted with exact whole numbers; sorts are run or done by comparing.
import assert from 'node:assert/strict';
import { ordered, read } from './a-01.js';
import { add, close, grab, ints, judgeFlaw, plain, rows, sorted, upto } from './kit.js';

const fact = (n) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return f; };
/** Fewest tests with `ways` outcomes that give at least N leaves, N a fraction a/b. */
const depth = (a, b, ways) => { let h = 0, leaves = 1n; while (leaves * b < a) { leaves *= BigInt(ways); h++; } return h; };
const recs = (s) => s.split(', ').map((x) => ({ v: Number(x[0]), l: x[1] }));

export default {
  'bound-counting': [
    (q) => { const [n, b, m] = grab(q.ask, /^(\d+) distinct .* in (\d+) blocks of (\d+)\./); assert.equal(n, b * m); const N = fact(m) ** BigInt(b); return [depth(N, 1n, 2), depth(N, 1n, 3)]; },
    (q) => { const [n, K] = read(q.ask, /for (\d+) distinct keys .* one in (\d+) of/); return [depth(fact(n), BigInt(K), 2), depth(fact(n), 1n, 2)]; },
    (q) => { const [n, h, K] = grab(q.claim, /for (\d+) distinct keys finishes within (\d+) comparisons on one in (\d+) of/), F = Number(fact(n)), X = F / K; assert.ok(2 ** h < X && Number.isInteger(X));
      const j = (s) => s.replace(/,(?=\d{3})/g, ''); return judgeFlaw({ ...q, lines: q.lines.map(j) }, [[/The (\d+) quick orders .* in (\d+) different leaves, all at depth (\d+)/, (m) => Number(m[1]) === X && Number(m[2]) === X && Number(m[3]) === h], [/Then its decision tree has height/, false, /Others may take/], [/and the (\d+) leaves are still in it/, (m) => Number(m[1]) === X], [/all \d+ orders still have a leaf/, false, /removes the leaves of slow/], [/has at most \$2/, true], [/has exactly \$2/, false, /Paths can end earlier/], [/^But \$2\^\{(\d+)\}\$ = (\d+) is less than (\d+)\./, (m) => 2 ** m[1] === Number(m[2]) && Number(m[2]) < Number(m[3]) && Number(m[3]) === X]]); }],
  'reading-counters': [
    (q) => { const C = rows(q)[0].slice(1).map(Number), all = C.flatMap((c, v) => Array(c - (C[v - 1] ?? 0)).fill(v)), [n, a, b, i] = grab(q.ask, /read (\d+) keys .* between (\d+) and (\d+), .* the (\d+)(?:st|nd|rd|th) smallest/); assert.equal(all.length, n); return [all.filter((x) => x >= a && x <= b).length, all[i - 1]]; },
    (q) => { const [C, D] = rows(q).map((x) => x.slice(1).map(Number)), [v] = grab(q.ask, /with value (\d+) are/), all = C.flatMap((c, i) => Array(c - (C[i - 1] ?? 0)).fill(i)), B = all.map((x, p) => (p + 1 > D[x] ? 'full' : x)); return [B.filter((x) => x === 'full').length, B.filter((x) => x === v).length]; }],
  'stable-counting': [
    (q) => { const A = recs(grab(q.ask, /the records (.*?) by their digit/)[0]), from1 = /1 plus the number/.test(q.ask), fwd = /from the first record to the last/.test(q.ask), step = /then raises/.test(q.ask) ? 1 : -1, C = upto(10).map((v) => (from1 ? 1 + A.filter((x) => x.v < v).length : A.filter((x) => x.v <= v).length)), B = []; for (const x of fwd ? A : [...A].reverse()) { B[C[x.v]] = x; C[x.v] += step; } assert.equal(B.length, A.length + 1); return B.slice(1).map((x) => x.l).join(' '); },
    (q) => { const [n, i, j, v] = grab(q.claim, /reads A\[(\d+)\].* If A\[(\d+)\] = A\[(\d+)\] = (\d+),/); assert.ok(i < j && j <= n && v >= 0); return ordered(q, [q.needs[2].includes(1) && q.needs[3].includes(2), 'a chain']); }],
  'radix-invariant': [
    (q) => { const A = ints(grab(q.ask, /starts with ([\d, ]+)\./)[0]), back = (x) => Number([...String(x)].reverse().join('')); return [...A].sort((x, y) => back(x) - back(y)).join(' '); },
    (q) => { const [d, i, k] = grab(q.claim, /keys of (\d+) digits .* Before pass (\d+) .* sorted by the last (\d+) digits\.$/); assert.ok(i <= d && k === i); return ordered(q, [q.needs[4].includes(1) && q.needs[4].includes(3), 'both cases'], [q.needs[3].includes(2), 'the old order']); },
    (q) => { const [x, y, z] = grab(q.claim, /keys (\d+), (\d+) and (\d+) are/), t = (k) => Math.floor(k / 10) % 10; assert.deepEqual([...[x, y, z]].sort((a, b) => a % 100 - b % 100), [z, x, y]);
      return judgeFlaw(q, [[/^After the first pass, (\d+) stands before (\d+), because (\d) < (\d)/, (m) => Number(m[1]) % 10 === Number(m[3]) && Number(m[2]) % 10 === Number(m[4]) && m[3] < m[4]], [/same digit (\d), so they keep/, (m) => t(x) === Number(m[1]) && t(y) === t(x)], [/looks at their last digits/, false, /one digit only/], [/tens digit (\d), .* than (\d)\. So it moves/, (m) => t(z) === Number(m[1]) && m[1] < m[2]], [/must have been in front of both/, false, /says nothing about the tens/], [/last two digits: (\d+), (\d+), (\d+)\.$/, (m) => [z, x, y].every((k, i) => k % 100 === Number(m[i + 1]))], [/their full values/, false, /hundreds can still/]]); }],
  'digit-width': [
    (q) => { const [n, top, b] = read(q.ask, /^(\d+) keys lie between 0 and (\d+)\. .* in base (\d+),/), p = top.toString(b <= 36 ? b : 10).length; let k = 0, x = top; while (x > 0) { x = Math.floor(x / b); k++; } if (b <= 36) assert.equal(k, p); return [k, k * n + k * b]; },
    (q) => { const len = q.show.table.head.slice(1).map(Number), cnt = rows(q)[0].slice(1).map(Number); let A = 0, B = 0; for (let i = Math.max(...len); i > 0; i--) len.forEach((l, j) => { A += cnt[j]; if (l >= i) B += cnt[j]; }); return [A, B]; },
    (q) => { const [n, w] = read(q.ask, /^(\d+) keys of (\d+) bits/); let best = [0, Infinity]; for (let r = 1; r <= w; r++) { let p = 0, left = w; while (left > 0) { left -= r; p++; } const c = p * (n + 2 ** r); if (c < best[1]) best = [r, c, p]; } return [best[0], best[2]]; },
    (q) => { const [c, k, r] = grab(q.ask, /takes (\d+) times as long.* \$n = 2\^\{(\d+)\}\$ keys .* r = (\d+) bits/), n = 2 ** k; let w = 0; while (Math.ceil((w + 1) / r) * c * (n + 2 ** r) < n * k) w++; return w; }],
  'uneven-buckets': [
    (q) => { const [n, m, A, p, B, s] = grab(q.ask, /^(\d+) independent keys go into (\d+) buckets\. .* first (\d+) buckets with probability ([\d.]+), .* other (\d+) with probability ([\d.]+)\./); assert.equal(A + B, m); close(p + s, 1); const P = upto(m).map((i) => (i < A ? p / A : s / B)); let E = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) E += 1; return E * add(P.map((x) => x * x)); },
    (q) => { const [n, , x, c] = grab(q.ask, /^(\d+) (points|keys) .* does d = ([\d.]+) go\? And at which d does bucket (\d+) begin/), ball = /solid ball/.test(q.ask), share = (d) => { let s = 0; const N = 4000; for (let i = 0; i < N; i++) { const t = ((i + 0.5) * d) / N; s += (ball ? 3 * t * t : 2 * t) * (d / N); } return s; }; let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (n * share(mid) < c) lo = mid; else hi = mid; } return [Math.floor(n * share(x)), lo]; }],
};
void plain; void sorted;
