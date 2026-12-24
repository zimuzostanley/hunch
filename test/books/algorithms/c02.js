// Checks for chapters 6 to 10 of the second pass.
import assert from 'node:assert/strict';
import { add, arr, close, grab, ints, judgeFlaw, lists, one, perm, plain, rows, runCode, sorted, upto } from './kit.js';

const once = {}; const trusted = (name, f) => (once[name] ??= f());
const bits = (n) => n.toString(2).length, ones = (n) => n.toString(2).replace(/0/g, '').length;
const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
const frac = (a, b) => Number(a) / Number(b);

// ---------- 6.
const isHeap = (a) => a.every((v, i) => i === 0 || a[(i - 1) >> 1] >= v);
/** Where the k-th largest (or smallest) can sit: by ancestors and descendants, walked on the indices. */
const anc = (i) => { let c = 0; while (i > 1) { i >>= 1; c++; } return c; };
const desc = (i, n) => { let c = 0; const q = [i]; while (q.length) { const x = q.pop(); for (const y of [2 * x, 2 * x + 1]) if (y <= n) { c++; q.push(y); } } return c; };
const places = (n, k, big) => upto(n + 1, 1).filter((i) => (big ? anc(i) <= k - 1 && desc(i, n) <= n - k : desc(i, n) <= k - 1 && anc(i) <= n - k)).length;
/** The rule above against every heap on 1..n, for n up to 8. */
const placesTrusted = () => trusted('places', () => { for (let n = 3; n <= 8; n++) { const heaps = perm(upto(n + 1, 1)).filter(isHeap); for (let k = 1; k <= Math.min(4, n); k++) for (const big of [true, false]) { const key = big ? n + 1 - k : k; assert.equal(new Set(heaps.map((h) => h.indexOf(key))).size, places(n, k, big), `heap places n=${n} k=${k} ${big}`); } } return true; });
const TH = { '': 1, 'second ': 2, 'third ': 3, 'fourth ': 4 };
const heightCount = (n, j) => upto(n + 1, 1).filter((i) => { let h = 0, x = i; while (2 * x <= n) { x *= 2; h++; } return h === j; }).length;
const linear = (q) => { const [n] = grab(q.claim, /n = (\d+) keys/); close(add(upto(60).map((j) => j / 2 ** j)), 2, 1e-9);
  return judgeFlaw(q, [
    [/^A node of height j sinks/, true], [/^A node at depth j sinks/, false, /sinks towards the leaves/],
    [/here (\d+) nodes have height (\d+)\. In general at most/, (m) => heightCount(n, Number(m[2])) === Number(m[1]) && Number(m[1]) <= Math.ceil(n / 2 ** (Number(m[2]) + 1))],
    [/here (\d+) nodes have height (\d+)\. In general exactly/, (m) => heightCount(n, Number(m[2])) === Number(m[1]), /number of nodes at depth/],
    [/^So the total is at most/, true],
    [/converges, to 2/, true], [/terms that matter, each at most 1/, false, /fall geometrically/],
    [/is different: the i-th key can climb/, true], [/obeys the same bound/, false, /climbs towards the root/],
  ], 'heap-reasoning[3]'); };

// ---------- 7.
const splitOk = (a, q) => q >= 1 && q <= a.length && a.slice(0, q - 1).every((v) => v < a[q - 1]) && a.slice(q).every((v) => v > a[q - 1]);
const cost = (a, at) => { if (a.length < 2) return 0; const x = a[at(a.length)], lo = [], hi = []; let c = 0; for (const v of a) { if (v === x) continue; c++; (v < x ? lo : hi).push(v); } return c + cost(lo, at) + cost(hi, at); };
/** Exact chance that ranks i and j are compared, by conditioning on the first pivot. */
const memo = new Map(); const meets = (n, i, j) => { const key = `${n},${i},${j}`; if (memo.has(key)) return memo.get(key); let p = 2; for (let v = 1; v < i; v++) p += meets(n - v, i - v, j - v); for (let v = j + 1; v <= n; v++) p += meets(v - 1, i, j); memo.set(key, p / n); return p / n; };
const meet = (q) => { const [n, i, j] = grab(q.claim, /on (\d+) distinct keys, the keys of rank (\d+) and rank (\d+)/), K = j - i + 1, p = meets(K + 5, 3, K + 2); close(p, 2 / K, 1e-9); close(frac(...grab(q.claim, /probability (\d+)\/(\d+)/)), p, 1e-9);
  return judgeFlaw(q, [
    [/each pair is compared at most once/, true],
    [/all of Z stays together/, true], [/A pivot from outside Z can put/, false, /smaller than all of Z or larger than all of Z/],
    [/go to different sides and are never compared/, true], [/can still meet later/, false, /different subarrays for the rest/],
    [/that pivot is compared with every key/, true],
    [/so the probability is (\d+)\/(\d+)\.$/, (m) => Math.abs(frac(m[1], m[2]) - p) < 1e-9, /only the order among/],
  ], `quicksort-reasoning[2] n=${n}`); };

// ---------- 8.
/** Ways to interleave runs of the given lengths, counted one key at a time. */
const weave = (runs) => { const seen = new Map(), go = (left) => { if (left.every((x) => x === 0)) return 1; const key = left.join(); if (seen.has(key)) return seen.get(key); let t = 0; left.forEach((x, i) => { if (x) t += go(left.map((y, k) => (k === i ? y - 1 : y))); }); seen.set(key, t); return t; }; return go(runs); };
const runsProof = (q) => { const [N, runsText, way, H] = grab(q.claim, /^(\d+) distinct keys arrive as sorted runs of lengths ([\d, ]+)\. .*tests with (two|three) outcomes needs at least (\d+) tests/), runs = ints(runsText), w = way === 'two' ? 2 : 3, M = weave(runs); assert.equal(add(runs), N); let h = 0; while (w ** h < M) h++; assert.equal(H, h, q.claim);
  return judgeFlaw(q, [
    [/^The order inside each run is known.* = (\d+)\$ possibilities/, (m) => Number(m[1]) === M], [/^Any of the .* = (\d+)\$ orders/, (m) => Number(m[1]) === M && fact(N) === M, /Orders that contradict a run cannot occur/],
    [/must have at least (\d+) leaves/, (m) => Number(m[1]) === M], [/needs at most (\d+) leaves and could/, false, /cannot end at the same leaf/],
    [/has at most \$(\d)\^h\$ leaves/, (m) => Number(m[1]) === w], [/has at most \$(\d)h\$ leaves/, false, /can multiply by/],
    [/the height is at least (\d+)\.$/, (m) => Number(m[1]) === h], [/a height of (\d+) is the least that will do/, (m) => Number(m[1]) === h, /leaves are too few/],
    [/holds for every algorithm of this kind/, true],
  ], 'sort-limits[1]'); };

// ---------- 9.
const momProof = (q) => { const [g, sn, sd, c, d] = grab(q.claim, /groups of (\d+), .*T\(\\tfrac\{(\d+)\}\{(\d+)\}n\) \+ (\d+)n\$, and so \$T\(n\) \\le (\d+)n/), keep = 1 - (g + 1) / 2 / (2 * g), rho = 1 / g + keep, eq = (a, b) => Math.abs(a - b) < 1e-9;
  close(frac(sn, sd), keep, 1e-9); close(c / (1 - rho), d, 1e-9);
  // The bound itself, on the recurrence with whole sizes.
  const T = new Map(), t = (n) => { if (n < 1) return 0; if (!T.has(n)) T.set(n, t(Math.floor(n / g)) + t(Math.floor(keep * n)) + c * n); return T.get(n); }; for (const n of [1000, 99999, 1234567]) assert.ok(t(n) <= d * n, 'bound');
  assert.ok(t(1234567) > 0.8 * d * 1234567, 'the constant is not slack');
  return judgeFlaw(q, [
    [/^Half of the .*\\tfrac\{(\d+)\}\{(\d+)\}n\$ elements in all/, (m) => eq(frac(m[1], m[2]), 1 - keep)], [/^All of the/, false, /only half of the group medians/],
    [/^So at most \$n - \\tfrac\{(\d+)\}\{(\d+)\}n = \\tfrac\{(\d+)\}\{(\d+)\}n\$ elements are smaller/, (m) => eq(1 - frac(m[1], m[2]), frac(m[3], m[4])) && eq(frac(m[3], m[4]), keep)], [/^So the recursive call on one side has at most \$\\tfrac/, false, /certain to be discarded/],
    [/^Guess .* = \\tfrac\{(\d+)\}\{(\d+)\}dn \+ (\d+)n\$\.$/, (m) => eq(frac(m[1], m[2]), rho), /common denominator/],
    [/^This is at most dn (when|for every) .*d \\ge (\d+)\$/, (m) => eq(Number(m[2]), c / (1 - rho)), /has to fit into the slack/],
    [/It is linear because the two recursive sizes add up to less than n/, true], [/Groups of 3 would do as well/, false, /add up to exactly n/],
  ], 'selection-reasoning[1]'); };

// ---------- 10. Build the tree as it would be stored and count the empty fields.
const nils = (n, kind, k) => { let seed = n * 7919 + kind; const rnd = (m) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % m; };
  const kids = upto(n).map(() => []), cap = kind === 0 ? 2 : kind === 3 ? k : n; for (let v = 1; v < n; v++) { let p = rnd(v); while (kids[p].length >= cap) p = (p + 1) % v; kids[p].push(v); }
  let nil = 0;
  for (let v = 0; v < n; v++) {
    if (kind === 0) nil += 2 - kids[v].length + (v === 0 ? 1 : 0);
    else if (kind === 3) nil += k - kids[v].length;
    else { nil += kids[v].length ? 0 : 1; const sibs = v === 0 ? [0] : kids[kids.findIndex((x) => x.includes(v))]; nil += sibs.at(-1) === v ? 1 : 0; if (kind === 2) nil += v === 0 ? 1 : 0; }
  }
  return nil; };

export default {
  'heap-reasoning': [
    (q) => { const A = arr(q.ask), [i] = grab(q.ask, /Heap-Delete\(A, (\d+)\)/), a = A.slice(0, -1); assert.ok(isHeap(A), 'not a heap'); a[i - 1] = A.at(-1); let at = i - 1;
      while (at > 0 && a[(at - 1) >> 1] < a[at]) { const p = (at - 1) >> 1; [a[p], a[at]] = [a[at], a[p]]; at = p; }
      for (;;) { const cs = [2 * at + 1, 2 * at + 2].filter((c) => c < a.length), big = cs.sort((x, y) => a[y] - a[x])[0]; if (big === undefined || a[big] <= a[at]) break; [a[big], a[at]] = [a[at], a[big]]; at = big; }
      assert.ok(isHeap(a), 'not repaired'); assert.deepEqual(q.show.graph.nodes.map((x) => Number(x.label ?? x.id)), A); return at < i - 1 ? 0 : at > i - 1 ? 1 : 2; },
    (q) => { placesTrusted(); const [n, th, side] = grab(q.ask, /holds (\d+) distinct keys .* could the (second |third |fourth |)(largest|smallest) key be/); return places(n, TH[th], side === 'largest'); },
    (q) => { const [n] = grab(q.ask, /make on (\d+) keys/); return [n - ones(n), add(upto(n + 1, 1).map((i) => bits(i) - 1))]; },
    linear],
  'quicksort-reasoning': [
    (q) => { const wrong = lists(q.ask).filter((a) => a.length).map((a, i) => { const A = one(a), got = runCode(q.show.code, { A, p: 1, r: a.length }); return splitOk(A.slice(1), got) ? -1 : i; }).filter((i) => i >= 0); assert.equal(wrong.length, 1, q.ask); return wrong[0]; },
    (q) => { const at = /the last key/.test(q.ask) ? (m) => m - 1 : /the first key/.test(q.ask) ? () => 0 : /the middle key/.test(q.ask) ? (m) => Math.ceil(m / 2) - 1 : null, costs = lists(q.ask).map((a) => cost(a, at)), top = Math.max(...costs); assert.equal(costs.filter((c) => c === top).length, 1, q.ask); assert.equal(top, 21); return costs.indexOf(top); },
    meet],
  'sort-limits': [
    (q) => (/whole number from 0 to/.test(q.ask) ? 0 : /whole number below/.test(q.ask) ? 1 : /uniformly from/.test(q.ask) ? 2 : 3),
    runsProof,
    (q) => { const [e, w, list] = grab(q.ask, /n = 2\^\{(\d+)\}\$ keys of (\d+) bits .* Of r = ([\d, ]+), which/), rs = ints(list), total = (x) => { let passes = 0; for (let done = 0; done < w; done += x) passes++; return [passes * (2 ** e + 2 ** x), passes]; }, best = rs.reduce((a, b) => (total(b)[0] < total(a)[0] ? b : a)); assert.equal(rs.filter((x) => total(x)[0] === total(best)[0]).length, 1); return [best, total(best)[1]]; }],
  'selection-reasoning': [
    (q) => { const groups = rows(q).map((x) => x.slice(1).map(Number)), med = (a) => sorted(a)[Math.ceil(a.length / 2) - 1], meds = groups.map(med), pivot = med(meds), all = groups.flat(); assert.equal(new Set(all).size, all.length, 'keys repeat');
      return [pivot, add(groups.map((x) => (med(x) <= pivot ? x.filter((v) => v <= med(x)).length : 0))), all.filter((v) => v <= pivot).length]; },
    momProof],
  'structure-reasoning': [
    (q) => (/read by position/.test(q.ask) ? 0 : /in the order they arrived/.test(q.ask) ? 1 : /most recent/.test(q.ask) ? 2 : /unlinked/.test(q.ask) ? 3 : -1),
    (q) => { const [n] = grab(q.ask, /with (\d+) nodes/), kind = /binary tree/.test(q.ask) ? 0 : /parent pointer as well/.test(q.ask) ? 2 : /left-child, right-sibling/.test(q.ask) ? 1 : 3, k = kind === 3 ? grab(q.ask, /array of (\d+) child pointers/)[0] : 0; return nils(n, kind, k); },
    (q) => { const [m, s, said] = grab(q.ask, /Q\[1\.\.(\d+)\] with head = tail = (\d+) at first\. .* After (.*), what did/), ops = said.split(', '), puts = ops.filter((o) => o !== 'D').map((o) => Number(o.slice(2)));
      const body = `(() => { const out = []; ${ops.map((o) => (o === 'D' ? 'out.push(Dequeue());' : `Enqueue(${o.slice(2)});`)).join(' ')} const rest = []; for (let t = 0; t < ${m}; t++) rest.push(Dequeue()); return [out, rest]; })()`;
      const [out, rest] = runCode(q.show.code.replace(/ mod /g, ' % '), { Q: Array(m + 1).fill(0), head: s, tail: s, EMPTY: 0 }, body), got = new Set([...out, ...rest]); assert.equal(new Set(puts).size, puts.length);
      return [out.at(-1), puts.filter((v) => !got.has(v)).length]; }],
};
export { plain };
