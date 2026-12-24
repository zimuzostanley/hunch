// Checks for the third pass, chapter 7. Partitions are run, chances are counted over all cases.
import assert from 'node:assert/strict';
import { only, ordered, read } from './a-01.js';
import { add, arr, close, grab, judgeFlaw, lists, one, rows, runCode, sorted, twos, upto } from './kit.js';

/** Exact expected comparisons by averaging over the pivot. */
const E = [0, 0]; for (let n = 2; n <= 60; n++) E[n] = n - 1 + add(upto(n).map((q) => E[q] + E[n - 1 - q])) / n;
/** Two fingers, written as two scans over index lists. */
const fingers = (a) => { const b = [...a], x = b[0]; let lo = 0, hi = b.length - 1, s = 0; while (true) { while (b[hi] > x) hi--; while (b[lo] < x) lo++; if (lo >= hi) return { b, q: hi + 1, s }; const t = b[lo]; b[lo] = b[hi]; b[hi] = t; s++; lo++; hi--; } };
/** Runs one Lomuto pass and checks a statement about (A, i, j) before every step. */
const sweep = (a, ok) => { const b = [...a], x = b.at(-1), n = b.length; let i = 0; for (let j = 1; j < n; j++) { assert.ok(ok(b, i, j, x)); if (b[j - 1] <= x) { i++; [b[i - 1], b[j - 1]] = [b[j - 1], b[i - 1]]; } } assert.ok(ok(b, i, n, x)); [b[i], b[n - 1]] = [b[n - 1], b[i]]; return [b, i]; };
const zones = (b, i, j, x) => b.slice(0, i).every((y) => y <= x) && b.slice(i, j - 1).every((y) => y > x);
for (const a of [[2, 8, 7, 1, 3, 5, 6, 4], [5, 5, 5], [9, 1, 2, 3], [1, 2, 3, 9], [3, 9, 1, 9, 3, 4]]) { const [b, i] = sweep(a, zones); assert.ok(b.every((y, k) => (k <= i ? y <= b[i] : y > b[i]))); }

export default {
  'pivot-rules': [
    (q) => { const a = arr(q.ask), n = a.length, p = sorted([a[0], a[Math.floor((1 + n) / 2) - 1], a[n - 1]])[1], i = sorted(a).indexOf(p); return [p, Math.max(i, n - 1 - i)]; },
    (q) => { const rule = grab(q.ask, /pivot is (the [^.]*?)\. For which/)[0], at = /second key/.test(rule) ? (m) => Math.min(2, m) : /first key/.test(rule) ? () => 1 : /last key/.test(rule) ? (m) => m : (m) => Math.floor((1 + m) / 2); const run = (l) => { let c = 0; const S = [l]; while (S.length) { const k = S.pop(); if (k.length < 2) continue; const p = k[at(k.length) - 1]; c += k.length - 1; S.push(k.filter((x) => x < p), k.filter((x) => x > p)); } return c; }; const n = lists(rows(q)[0][1])[0].length; return only(q, (o) => run(lists(rows(q).find((x) => x[0] === o)[1])[0]) === add(upto(n))); },
    (q) => { const [n, s, l] = grab(q.ask, /has (\d+) distinct .* at least (\d+) keys are smaller .* rank is from \d+ to (\d+)\./); let good = 0, all = 0; for (let m = 1; m <= n; m++) { const w = (m - 1) * (n - m); all += w; if (m - 1 >= s && n - m >= s) good += w; } assert.equal(l, n - s); return good / all; }],
  'sweep-invariant': [
    (q) => { const [p, e, j, j2] = grab(q.claim, /Partition\(A, (\d+), (\d+)\) .* looks at A\[(\d+)\].* holds with (\d+) in place/); assert.ok(p < j && j < e); assert.equal(j2, j + 1); return ordered(q, [q.needs[4].includes(3) && q.needs[3].includes(2) && q.needs[2].includes(1), 'a chain']); },
    (q) => { const [p, e] = grab(q.claim, /Partition\(A, (\d+), (\d+)\)/); return judgeFlaw(q, [[/^At the start i = (\d+) and j = (\d+)\./, (m) => Number(m[1]) === p - 1 && Number(m[2]) === p], [/first small key/, false, /Nothing is known/], [/only j moves on/, true], [/exchanged with A\[i \+ 1\]/, false, /stay where it is/], [/moves one place to the right/, true], [/loses one key/, false, /No key is lost/], [/^When j = (\d+)/, (m) => Number(m[1]) === e], [/^Exchanging A\[i \+ 1\]/, true], [/^Exchanging A\[i\]/, false, /land behind the large ones/]]); }],
  'two-fingers': [
    (q) => { const [n, k] = grab(q.ask, /All (\d+) keys .* equal to (\d+)\./), a = Array(n).fill(k), f = fingers(a); return [f.s, f.q, sweep(a, zones)[1]]; },
    (q) => { const a = arr(q.ask), f = fingers(a); assert.ok(Math.max(...f.b.slice(0, f.q)) <= a[0] && Math.min(...f.b.slice(f.q)) >= a[0]); return [f.s, f.q, f.b.indexOf(a[0]) + 1]; }],
  'depth-and-stack': [
    (q) => { const [a, b, n] = read(q.ask, /ratio (\d+) to (\d+)\. .* For (\d+) keys/), go = (w) => { let x = n, k = 0; while (x > 1) { x *= w / (a + b); k++; } return k; }; return [go(a), go(b)]; },
    (q) => { const [m] = read(q.ask, /gets (\d+) sorted/); /* most active calls in Q for n keys, by trying every size of the smaller part */ const best = (n) => { let k = 1, need = 2; while (need * 2 + 1 <= n) { need = need * 2 + 1; k++; } return k; }; const slow = [0, 0]; for (let n = 2; n <= 60; n++) { let b = 1; for (let s = 0; 2 * s < n; s++) { b = Math.max(b, 1 + (slow[s] ?? 0), slow[n - 1 - s]); } slow[n] = b; assert.equal(b, best(n)); } return [m - 1, 1, best(m)]; }],
  'three-zones': [
    (q) => { const a = arr(q.ask), code = q.show.code.replace('lt = 1, i = 1, gt = n', 'lt = 1\ni = 1\ngt = n').replace('        lt = lt + 1, i = i + 1', '        lt = lt + 1\n        i = i + 1').replace('else: i = i + 1', 'else:\n        i = i + 1'); void code; void runCode; const A = one(a), x = A[1]; let lt = 1, i = 1, gt = a.length, s = 0; for (;;) { if (i > gt) break; const y = A[i]; if (y < x) { A[i] = A[lt]; A[lt] = y; lt++; i++; s++; } else if (y > x) { A[i] = A[gt]; A[gt] = y; gt--; s++; } else i++; } assert.deepEqual(A.slice(1).map((y) => Math.sign(y - x)), sorted(a.map((y) => Math.sign(y - x)))); return [s, lt, gt]; },
    (q) => { const [d, c, o] = grab(q.ask, /values 1 to (\d+), each (\d+) times\. .* list ([\d, ]+) that/), ord = o.split(', ').map(Number); let S = [upto(d * c).map((i) => 1 + (i % d))], t = 0; while (S.length) { const l = S.pop(); if (!l.length) continue; const p = ord.find((v) => l.includes(v)); t += l.length; S.push(l.filter((y) => y < p), l.filter((y) => y > p)); } return t; }],
  'expected-total': [(q) => { const [n, k] = grab(q.ask, /sorts (\d+) distinct .* rank (\d+)\./), pairs = (m) => add(twos(upto(m)).map(([i, j]) => 2 / (j - i + 1))); close(E[n], pairs(n)); return n - 1 + pairs(k - 1) + pairs(n - k); }],
};
