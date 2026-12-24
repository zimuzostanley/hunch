// Checks for the third pass, chapter 5. Averages are taken over all outcomes.
import assert from 'node:assert/strict';
import { ordered, only, read } from './a-01.js';
import { H, add, close, grab, ints, judgeFlaw, plain, rows, upto } from './kit.js';

const mean = (a) => add(a) / a.length;
const drawTwo = (v, back) => v.flatMap((x, i) => v.flatMap((y, j) => (i === j && !back ? [] : [[x, y]])));
const cards = (s) => ints(grab(s, /numbers ([\d, ]+?) (?:are|you)/)[0]);
/** The chance that a fair shuffle puts one given row in front, worked out over all runs for a small size. */
const front = (n, k) => { let hit = 0, all = 0; const go = (a, i) => { if (i === k) { all++; if (a.slice(0, k).every((x, j) => x === j)) hit++; return; } for (let j = i; j < n; j++) { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; go(b, i + 1); } }; go(upto(n).reverse(), 0); return hit / all; };
for (const [n, k] of [[4, 2], [5, 3], [6, 2]]) close(front(n, k), upto(k).reduce((p, i) => p / (n - i), 1));
const claimed = (s, n, k) => { const f = ints(s.replace(/\\cdots/g, '')); assert.equal(f[0], n); assert.equal(f.at(-1), n - k + 1); assert.ok(f.length === k || (f.length === 3 && k > 4)); f.slice(0, 2).forEach((x, i) => assert.equal(x, n - i)); };

export default {
  'whose-dice': [
    (q) => { const t = rows(q).map((a) => a.slice(1)); return [Math.max(...t.map(mean)), Math.min(...t[0].map((_, j) => Math.max(...t.map((a) => a[j]))))]; },
    (q) => { const [a1, a2, b1, b2] = grab(q.ask, /A takes (\d+) seconds on kind 1 and (\d+) on kind 2\. Program B takes (\d+) on kind 1 and (\d+)/); let best = [0, Infinity]; for (let p = 0; p <= 1000; p++) { const v = Math.max(a1 * p + b1 * (1000 - p), a2 * p + b2 * (1000 - p)) / 1000; if (v < best[1] - 1e-12) best = [p / 10, v]; } return best; }],
  'sums-not-products': [
    (q) => { const p = drawTwo(cards(q.ask), /put it back/.test(q.ask)); return [mean(p.map(([x, y]) => x + y)), mean(p.map(([x, y]) => x * y))]; },
    (q) => { const p = drawTwo(cards(q.claim), false), X = mean(p.map((c) => c[0])), Y = mean(p.map((c) => c[1])), P = mean(p.map(([x, y]) => x * y)); const [s, e] = grab(q.claim, /E\[X \+ Y\] = ([\d.]+) and E\[XY\] = ([\d.]+?)\.$/); close(s, X + Y); close(e, P);
      const eq = (re, v) => [re, (m) => Math.abs(Number(m[1]) - v) < 1e-9]; return judgeFlaw(q, [eq(/equally likely to be first.* = ([\d.]+)\.$/, X), eq(/equally likely to be second, so E\[Y\] = ([\d.]+)\.$/, Y), [...eq(/one card is missing.* = ([\d.]+)\.$/, Y), /every card is equally likely to end up second/], eq(/does not mind: E\[X \+ Y\] = ([\d.]+)\.$/, X + Y), [/is not equal to E\[X\] \+ E\[Y\]/, false, /Linearity holds for all/], eq(/averaged over all .* = ([\d.]+)\.$/, P), [...eq(/product of the expectations.* = ([\d.]+)\.$/, P), /needs independence/]]); }],
  'uniform-shuffle': [
    (q) => { const [n, k, s] = grab(q.claim, /shuffle of (\d+) items .* After step (\d+), .*\\frac\{1\}\{(.*)\}\$\.$/); claimed(String(s).replace(/\\cdot /g, ''), n, k); return ordered(q, [q.needs[5].includes(0) && q.needs[5].includes(4), 'both the start and the step']); },
    (q) => { const [n, k, s] = grab(q.claim, /shuffle of (\d+) items .* after step (\d+) is \$\\frac\{1\}\{(.*)\}\$\.$/); claimed(String(s).replace(/\\cdot /g, ''), n, k);
      return judgeFlaw(q, [[/^Before step 1/, true], [/is in one of the places i to/, true], [/any of the \d+ places with equal/, false, /only be in the window/], [/frac\{1\}\{(\d+) - i\}/, (m) => Number(m[1]) === n + 1, /The place i itself counts/], [/never touch the front/, true], [/swap an item out/, false, /is final/], [/^Multiply/, true], [/^Add the chances/, false, /multiplied/]]); }],
  'record-counts': [
    (q) => { const [N, a] = read(q.ask, /^(\d+) .* after the first (\d+) /); return H(a + 1, N); },
    (q) => { const [n, d] = read(q.ask, /After (\d+) numbers .* risen by ([\d.]+)\./); let s = 0, i = n; while (s < d) s += 1 / ++i; close(i, q.answer, 0.005); return q.answer; }],
  'guess-and-check': [
    (q) => { const sure = (s) => /Repeat until one is|random pivot in every call|keep the best so far|also compare the files|guess again if|hash table/.test(s), lone = /Which one is a Las Vegas/.test(q.ask); return only(q, (o) => sure(rows(q).find((x) => x[0] === o)[1]) === lone); },
    (q) => { const [g, p, m, c, k] = grab(q.ask, /takes (\d+) ms .* probability (\d+)\/(\d+), .* takes (\d+) ms\. .* more than (\d+) rounds/); let left = 1, t = 0; const at = []; for (let i = 0; i < 4000; i++) { t += left * (g + c); at.push(left); left *= 1 - p / m; } return [t, at[k]]; },
    (q) => { const [a, b, n, s] = read(q.ask, /more than (\d+)\/(\d+) of the items\..* bring (\d+) items down to at most (\d+)/); let k = 0, x = n; while (x > s + 1e-9) { x = (x * a) / b; k++; } let ok = 0; const M = b * 1000; for (let i = 0; i < M; i++) { const u = (i + 0.5) / M; if (Math.max(u, 1 - u) <= a / b) ok++; } return [k, (k * M) / ok]; }],
};
void plain;
