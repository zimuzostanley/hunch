// Checks for the added proofs of a-more.js. The numbers in each claim are read from the text and worked out or simulated here,
// and every line of a proof must be used, in the end, by its last line.
import assert from 'node:assert/strict';
import { ordered, read } from './a-01.js';
import { H, add, close, perm, runCode, upto } from './kit.js';

const c = (q, re) => read(q.claim, re), ok = assert.ok, eq = assert.equal;
const used = (q) => { const seen = new Set([q.lines.length - 1]); for (let i = q.lines.length - 1; i >= 0; i--) if (seen.has(i)) for (const j of q.needs[i]) seen.add(j); eq(seen.size, q.lines.length, `a line is never used: ${q.claim}`); };
const swapAll = (n, low, high) => { const out = {}; const go = (i, a) => { if (i > n) { out[a.join('')] = (out[a.join('')] ?? 0) + 1; return; } for (let j = low(i); j <= high(i); j++) { const b = [...a]; [b[i - 1], b[j - 1]] = [b[j - 1], b[i - 1]]; go(i + 1, b); } }; go(1, upto(n + 1, 1)); return Object.values(out); };
const heights = (n) => { const h = Array(n + 2).fill(0); for (let i = n; i >= 1; i--) h[i] = 2 * i > n ? 0 : 1 + Math.max(h[2 * i], 2 * i + 1 <= n ? h[2 * i + 1] : 0); return add(h); };
const coin = (n) => upto(n).map((i) => (i * 7919 + 13) % 10007);
const fibs = [0, 1]; while (fibs.length < 40) fibs.push(fibs.at(-1) + fibs.at(-2));
const parts = (b) => (b === 1 ? 1n : (2n ** BigInt(b / 2) + 1n) * parts(b / 2) + 1n);
const lg = Math.log2;

const CLAIMS = {
  power: (q) => { const [x, n, x2, n2] = c(q, /power\((\d+), (\d+)\) returns (\d+) to the power (\d+)\./); eq(x, x2); eq(n, n2); for (const m of [0, 1, 6, 7, 13]) eq(runCode(q.show.code.replace(/n div 2/g, 'floor(n / 2)').replace('n is even', 'n mod 2 == 0').replace(/ mod /g, ' % '), {}, `power(3, ${m})`), 3 ** m); },
  hanoi: (q) => { const [n, a, b, d, e] = c(q, /^(\d+) discs .* lie on peg (\w), .* brought to peg (\w), with the help of peg (\w), in \$2\^\{(\d+)\}-1\$ moves/); eq(n, e); eq(new Set([a, b, d]).size, 3); const move = (k) => (k ? 2 * move(k - 1) + 1 : 0); for (const k of [0, 1, 5, 9]) eq(move(k), 2 ** k - 1); ok(q.lines[2].includes(`to ${d} first`) && q.lines[3].includes(`Now ${b} is empty`) && q.lines[4].includes(`from ${d}`)); },
  insideOut: (q) => { const [n, m] = c(q, /^(\d+) items .* from 1 to i\. .*\{(\d+)!\}/); eq(n, m); const w = swapAll(5, () => 1, (i) => i); eq(w.length, 120); ok(w.every((x) => x === 1)); },
  unfair: (q) => { const [n] = c(q, /^(\d+) items .* from all \d+\. /); ok(n > 3); const w = swapAll(4, () => 1, () => 4); eq(add(w), 256); ok(new Set(w).size > 1); eq(Number(BigInt(n) ** BigInt(n) % BigInt(n - 1)), 1); },
  climbUp: (q) => { const [i, x, j, k] = c(q, /^A\[1\.\.(\d+)\] is a max-heap\. The key (\d+) is put into slot (\d+) .* At the end A\[1\.\.(\d+)\]/); eq(i + 1, j); eq(j, k); const A = [undefined]; for (const v of [...coin(40), x]) { A.push(v); let s = A.length - 1; while (s > 1 && A[s >> 1] < A[s]) { [A[s], A[s >> 1]] = [A[s >> 1], A[s]]; s >>= 1; } ok(A.every((y, t) => t < 2 || A[t >> 1] >= y)); } },
  fewSwaps: (q) => { const [n, k, s, u, total] = c(q, /on (\d+) = \$2\^\{(\d+)\}-1\$ keys makes at most (\d+) swaps\. If a swap costs (\d+) units, that is less than (\d+) /); eq(n, 2 ** k - 1); if (n < 40000) eq(s, heights(n)); eq(s, n - k); ok(s * u < total); eq(total, u * n); },
  deepLarge: (q) => { const [n, k, top] = c(q, /holds (\d+) different keys\. The (\d+)\w\w largest of them is in one of the slots 1 to (\d+)\./); ok(top <= n); eq(top, upto(k).reduce((t) => 2 * t + 1, 0)); },
  leafMin: (q) => { const [n, m] = c(q, /holds (\d+) different keys\. .* at least (\d+) comparisons/); eq(upto(n + 1, 1).filter((i) => 2 * i > n).length - 1, m); },
  lastSwap: (q) => { const [p, e, e2, p2, e1] = c(q, /loop on A\[(\d+)\.\.(\d+)\] is over\. The pivot x is in A\[(\d+)\], A\[(\d+)\.\.i\] has only keys ≤ x, and A\[i \+ 1\.\.(\d+)\]/); eq(e, e2); eq(p, p2); eq(e1, e - 1); },
  sortsAll: (q) => { const [n] = c(q, /list of (\d+) keys/); ok(n > 1); const f = (a) => (a.length < 2 ? a : [...f(a.slice(1).filter((x) => x <= a[0])), a[0], ...f(a.slice(1).filter((x) => x > a[0]))]); assert.deepEqual(f(coin(60)), coin(60).sort((x, y) => x - y)); },
  rightPlace: (q) => { const [v, s, v2, w] = c(q, /C\[(\d+)\] = (\d+)\. Then every key (\d+) lands to the left of every key (\d+)\./); eq(v, v2); ok(v < w && s > 0); },
  makeStable: (q) => { const [n, i, j] = c(q, /list of (\d+) by .* if A\[(\d+)\] = A\[(\d+)\] = \d+, then A\[\d+\] comes first/); ok(i < j && j <= n); },
  topDigit: (q) => { const [d, x, y] = c(q, /keys of (\d+) digits, .* passes\. (\d+) and (\d+) are two/); const [t, p, r] = read(q.lines[0], /digit (\d+) from the right: (\d) and (\d)\./); const X = String(x), Y = String(y); eq(X.length, d); eq(Y.length, d); eq(X.slice(0, d - t), Y.slice(0, d - t)); eq(Number(X[d - t]), p); eq(Number(Y[d - t]), r); ok(p < r); eq(/leftmost/.test(q.lines[2]), t === d); },
  cPasses: (q) => { const [n, m, k, v] = c(q, /^(\d+) whole numbers from 0 to \$(\d+)\^\{(\d+)\}-1\$ can be sorted in (\d+) steps/); eq(n, m); let digits = 0, z = BigInt(n) ** BigInt(k) - 1n; while (z) { digits++; z /= BigInt(n); } eq(digits * (n + n), v); },
  losers: (q) => { const [n, m] = c(q, /of (\d+) different keys .* at least (\d+) comparisons/); eq(m, n - 1); eq(/smallest of/.test(q.claim), /Call the larger key/.test(q.lines[0])); },
  pairsFirst: (q) => { const [n, v] = c(q, /of (\d+) different keys can be found with (\d+) /); eq(n % 2, 0); const a = coin(n); let k = 0; const lo = [], hi = []; for (let i = 0; i < n; i += 2) { k++; const s = a[i] < a[i + 1]; lo.push(a[i + (s ? 0 : 1)]); hi.push(a[i + (s ? 1 : 0)]); } const scan = (l, f) => l.reduce((x, y) => { k++; return f(x, y) ? x : y; }, l[0]); k -= 2; scan(lo, (x, y) => x < y); scan(hi, (x, y) => x > y); eq(k, v); },
  turned: (q) => { const [n] = c(q, /list of (\d+) boxes/); let cur = 1, prev = 'NIL'; const next = {}; for (let i = 1; i <= n; i++) next[i] = i < n ? i + 1 : 'NIL'; let rounds = 0; while (cur !== 'NIL') { const nxt = next[cur]; next[cur] = prev; prev = cur; cur = nxt; rounds++; } eq(rounds, n); eq(read(q.lines[4], /After (\d+) rounds/)[0], n); let k = n; while (prev !== 'NIL') { eq(prev, k--); prev = next[prev]; } eq(k, 0); ok(/nxt = cur\.next\n +cur\.next = prev\n +prev = cur\n +cur = nxt/.test(q.show.code)); },
  runners: (q) => { const [a, k, most] = c(q, /has (\d+) boxes and then leads into a circle of (\d+) boxes\..* at most (\d+) rounds/); const step = (x) => (x + 1 < a + k ? x + 1 : a); let s = 0, f = 0, t = 0; do { s = step(s); f = step(step(f)); t++; } while (s !== f); ok(t <= most); eq(most, a + k - 1); },
  coprimeSteps: (q) => { const [m, s, m2] = c(q, /has (\d+) slots\. .* steps of (\d+) from .* first (\d+) probes/); eq(m, m2); eq(new Set(upto(m).map((i) => (i * s) % m)).size, m); },
  halfReached: (q) => { const [m, h, k, k2] = c(q, /has (\d+) slots, .* the slots (\d+) \+ i² .* first (\d+) probes hit (\d+) different/); eq(k, k2); const at = upto(m).map((i) => (h + i * i) % m); eq(new Set(at.slice(0, k)).size, k); eq(new Set(at).size, k); ok(upto(m, 2).every((d) => m % d)); },
  squareTable: (q) => { const [n, m] = c(q, /^(\d+) fixed keys\. .* to (\d+)² slots/); eq(n, m); const [a, b] = read(q.lines[2], /at most (\d+)\/(\d+) pairs/); close(a / b, (n * (n - 1)) / 2 / n ** 2); ok(a / b < 0.5); },
  twoTries: (q) => { const [n, one, all] = c(q, /for (\d+) keys .* costs (\d+) steps\. On average fewer than (\d+) steps/); ok(one % n === 0); eq(all, 2 * one); },
  nextRight: (q) => { const [x, y, x2, y2] = c(q, /The key (\d+) has a right child\. .* is (\d+)\. .* between (\d+) and (\d+)\./); ok(x < y); eq(x, x2); eq(y, y2); },
  noLeftChild: (q) => { const [z, y, y2] = c(q, /node with key (\d+) has two .* is (\d+)\. Then (\d+) has no left/); ok(z < y); eq(y, y2); },
  samePairs: (q) => { const [n, a, b] = c(q, /numbers 1 to (\d+) .* the pair (\d+) and (\d+) alike/); ok(a < b && b <= n); for (const p of perm([1, 2, 3, 4, 5]).filter((_, i) => i % 7 === 0)) { const tree = new Set(), quick = new Set(), key = (x, y) => (x < y ? `${x}${y}` : `${y}${x}`); let t = null; for (const k of p) { if (!t) { t = { k }; continue; } let x = t; for (;;) { tree.add(key(k, x.k)); const s = k < x.k ? 'l' : 'r'; if (!x[s]) { x[s] = { k }; break; } x = x[s]; } } const qs = (l) => { if (l.length < 2) return; for (const y of l.slice(1)) quick.add(key(l[0], y)); qs(l.filter((y) => y < l[0])); qs(l.filter((y) => y > l[0])); }; qs(p); assert.deepEqual([...tree].sort(), [...quick].sort()); } },
  depthSum: (q) => { const [n, D, D2] = c(q, /^(\d+) different keys .* add up to (\d+)\. .* exactly (\d+) times/); eq(D, D2); ok(D >= add(upto(n + 1, 1).map((i) => Math.floor(lg(i) + 1e-12))) && D <= (n * (n - 1)) / 2); },
  averageDepth: (q) => { const [n, i, a, b] = c(q, /keys 1 to (\d+) .* depth of the key (\d+) is H\((\d+)\) \+ H\((\d+)\) - 2\./); close(H(1, a) + H(1, b) - 2, add(upto(n + 1, 1).filter((j) => j !== i).map((j) => 1 / (Math.abs(i - j) + 1)))); },
  highTail: (q) => { const [k, k2, t, v] = c(q, /at most (\d+)n³ on average\. .* lg (\d+) \+ (\d+) with a probability of at most 1\/(\d+)\./); eq(k, k2); eq(v, 2 ** t); },
  twiceAsLong: (q) => { const [b] = c(q, /black-height (\d+)\./); eq(read(q.lines[3], /at most (\d+) steps/)[0], 2 * b); },
  heightFor: (q) => { const [n, k] = c(q, /with (\d+) keys has height at most (\d+)\./); ok(2 ** (k / 2) - 1 <= n && 2 ** ((k + 1) / 2) - 1 > n); },
  fillOrder: (q) => { const [n, i, j] = c(q, /chain of (\d+) matrices, .* When m\[(\d+), (\d+)\] is computed/); ok(j <= n); const len = Math.max(...upto(j, i).flatMap((k) => [k - i + 1, j - k])); eq(read(q.lines[2], /at most (\d+) matrices/)[0], len); eq(read(q.lines[3], /chain of (\d+)\./)[0], len + 1); },
  manyWays: (q) => { const [e, n] = c(q, /at least \$2\^\{(\d+)\}\$ ways .* of (\d+) matrices/); eq(e, n - 2); const P = [0, 1, 1]; for (let m = 3; m < 40; m++) { P.push(add(upto(m, 1).map((k) => P[k] * P[m - k]))); ok(P[m] >= 2 ** (m - 2)); } },
  staysAhead: (q) => { const [m, who, m2] = c(q, /ends up with (\d+) activities\. (\w+) has another plan .* at most (\d+) activities/); eq(m, m2); ok(q.lines[0].includes(who)); },
  enoughRooms: (q) => { const [d, d2, d3] = c(q, /more than (\d+) activities .* there are (\d+)\. .* exactly (\d+) rooms/); eq(d, d2); eq(d, d3); },
  noOnlyChild: (q) => { const [f] = c(q, /at least (\d+) times/); eq(read(q.lines[3], /by (\d+) bits/)[0], f); },
  rarerDeeper: (q) => { const [x, f, y, g, x2, y2] = c(q, /uses (\w) (\d+) times and (\w) (\d+) times\. .*, (\w) never has more bits than (\w)\./); ok(f > g); eq(x, x2); eq(y, y2); eq(read(q.lines[3], /e \* (\d+) bits/)[0], f - g); },
  mostKeys: (q) => { const [t, h, b, e] = c(q, /degree (\d+) and height (\d+) has at most \$(\d+)\^\{(\d+)\}-1\$ keys/); const B = BigInt(2 * t); let nodes = 1n, k = 0n; for (let i = 0; i <= h; i++) { k += nodes * (B - 1n); nodes *= B; } eq(k, BigInt(b) ** BigInt(e) - 1n); },
  gapsLeft: (q) => { const [n, m] = c(q, /holds (\d+) different keys\. .* exactly (\d+) places/); eq(m, n + 1); },
  splitCount: (q) => { const [t, n, m] = c(q, /t = (\d+) starts .* node\. (\d+) keys are inserted\. .* at most (\d+) splits/); let nodes = 0; while (1 + nodes * (t - 1) <= n) nodes++; eq(nodes - 1, m); },
  levelLeaves: (q) => { const [n] = c(q, /, and (\d+) keys are inserted/); eq(read(q.lines[4], /after (\d+) insertions/)[0], n); },
  innerDelete: (q) => { const [t, k, t2, a] = c(q, /t = (\d+)\. The key (\d+) stands in an inner node .* at least (\d+) keys\. (\d+) is the largest key/); eq(t, t2); ok(a < k); },
  sinkTogether: (q) => { const [n] = c(q, /After (\d+) deletions/); eq(read(q.lines[4], /After (\d+) deletions/)[0], n); },
  joinCount: (q) => { const [n, m] = c(q, /^(\d+) members .* at most (\d+) joins/); eq(m, n - 1); },
  badOrder: (q) => { const [n, j, v] = c(q, /^(\d+) members .* Then (\d+) joins can cost (\d+) messages/); let k = 1, cost = 0, joins = 0; while (k < n) { cost += k; k++; joins++; } eq(joins, j); eq(cost, v); },
  fewHigh: (q) => { const [n, m, k] = c(q, /^(\d+) members .* at most (\d+) of them ever reach rank (\d+)\./); eq(Math.floor(n / 2 ** k), m); },
  shortWalk: (q) => { const [n, e] = c(q, /^(\d+) members .* at most (\d+) steps/); ok(2 ** e <= n && 2 ** (e + 1) > n); },
  payFour: (q) => { const [k, k2] = c(q, /makes (\d+) cuts and costs (\d+) units/); eq(k, k2); const change = k + 2 * (1 - (k - 1)); eq(k + change, 4); eq(read(q.lines[3], /= (-?\d+)\.$/)[0], change); },
  neverBelow: (q) => { const [m, a, v] = c(q, /each of (\d+) calls, .* is at most (\d+)\. .* cost at most (\d+)\./); eq(m * a, v); },
  rootsLeft: (q) => { const [n, k] = c(q, /and (\d+) nodes are left\. Then there are at most (\d+) trees/); let d = 0; while (fibs[d + 2] <= n) d++; eq(d, k); },
  powerTrees: (q) => { const [d, e, v] = c(q, /has (\d+) children\. .* \$2\^\{(\d+)\}=(\d+)\$ nodes/); eq(d, e); let t = 1; for (let i = 0; i < d; i++) t += t; eq(t, v); },
  twoCalls: (q) => { const [t] = c(q, /T\(2\) = (\d+)/), [k] = c(q, /\\sqrt u\)\+(\d+)\$/), [b, v] = c(q, /with (\d+) bits, T\(u\) = (\d+)\./); const T = (m) => (m === 1 ? t : 2 * T(m / 2) + k); eq(T(b), v); },
  nextOneCall: (q) => { const [b] = c(q, /with (\d+) bits/); eq(2 ** (read(q.lines[4], /at most (\d+) levels/)[0] - 1), b); },
  insertOne: (q) => { const [x, h] = c(q, /, (\w) is inserted into cluster (\d+),/); ok(q.lines[0].includes(`new number ${h}, and ${x} goes`)); },
  newMin: (q) => { const [x, h, h2] = c(q, /This key, (\d+), is deleted, .* is cluster (\d+)\. .* key of cluster (\d+) goes/); eq(h, h2); ok(x >= 0); },
  lazyParts: (q) => { const [b, n, v] = c(q, /with (\d+) bits .* Then (\d+) insertions make at most (\d+) such/); let e = 0; for (let m = b; m > 1; m /= 2) e++; eq(2 * e * n, v); },
  roomAbove: (q) => { const [b, w, k, b2] = c(q, /with (\d+) bits and (\d+) words in each part, fewer than \$(\d+)\\cdot 2\^\{(\d+)\}\$/); eq(b, b2); ok(parts(b) * BigInt(w) < BigInt(k) * 2n ** BigInt(b)); eq(k, 2 * w); ok(parts(b) <= 2n * 2n ** BigInt(b) - 3n); },
};
/** Puts these checks in front of the ones a level has: a proof from a-more.js carries its name. */
export const mixed = (tests, names) => Object.fromEntries(Object.entries(tests).map(([id, fs]) => [id, names[id] ? fs.map((f, i) => (names[id][i] ? (q) => { const p = q.data?.proof; if (!p) return f(q); ok(CLAIMS[p], `no check for the proof ${p}`); CLAIMS[p](q); used(q); return ordered(q, [q.needs.every((n, k) => n.every((j) => j < k)), 'needs point back']); } : f)) : fs]));
