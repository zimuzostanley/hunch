// Checks for chapter 43: every choice is tried, every game is played out, every program shown is run.
import assert from 'node:assert/strict';
import { add, arr, grab, graphOf, ints, judgeFlaw, marked, once, perm, plain, rows, runCode, sorted, twos, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/(\d)(?:,|\{,\})(?=\d{3}(\D|$))/g, '$1');
const code = (q) => plain(q.show.code);
const subsets = (a) => upto(2 ** a.length).map((m) => a.filter((_, i) => (m >> i) & 1));
const tail = (a, i) => a.slice(i);
const wait = (f) => { let n = 1; while (!f(n)) n++; return n; };
const factorial = (n) => { let x = 1; while (n > 1) x *= n--; return x; };

// ---------- Limits: what each way costs, and whether it is right, written down once more.
const lg = Math.log2, FAMILY = [
  [/^Given n = (\d+) positive numbers, find the longest/, (n) => [[/two ends only/, n], [/running sum/, n * n / 2], [/added up anew/, n ** 3 / 6], [/halve the range of ends/, n * lg(n)], [/smallest first/, Infinity]]],
  [/^Given n = (\d+) numbers, positive and negative/, (n) => [[/two ends only/, Infinity], [/running sum/, n * n / 2], [/added up anew/, n ** 3 / 6], [/hash table/, n]]],
  [/^Given n = (\d+) positive whole numbers.* S = (\d+)\?/, (n, z) => [[/every selection/, 2 ** n], [/both halves/, n * 2 ** (n / 2)], [/each sum up to S/, n * z], [/largest number down/, Infinity]]],
  [/n = (\d+) towns/, (n) => [[/every order/, factorial(n)], [/set visited/, n * n * 2 ** n], [/nearest new town/, Infinity], [/spanning tree/, Infinity]]],
  [/n = (\d+) numbers\. Mixed with (\d+) questions .* come (\d+) changes/, (n, k, u) => [[/Add up the stretch/, n * k], [/after each change/, n * u], [/Fenwick/, 2 * (k + u) * lg(n) + n], [/once at the start/, Infinity]]],
  [/^Given n = (\d+) meetings/, (n) => [[/ends first/, n * lg(n)], [/shortest/, Infinity], [/every selection/, 2 ** n], [/best chain/, n * n / 2], [/starts first/, Infinity]]],
  [/pattern of (\d+) letters occur in a text of (\d+) letters/, (m, n) => [[/every shift/, n * m], [/prefix function/, n + m], [/number of each letter/, Infinity], [/endings of the text/, n * lg(n) ** 2]]],
];

// ---------- Games by win and loss only. A position is lost if no move leads to a lost one.
const nimWin = (last) => { const memo = new Map(); const win = (H) => { const k = sorted(H.filter(Boolean)).join(); if (!k) return !last; if (memo.has(k)) return memo.get(k); const v = H.some((h, i) => upto(h).some((x) => !win(H.map((y, j) => (j === i ? x : y))))); memo.set(k, v); return v; }; return win; };
const lastWins = nimWin(true), lastLoses = nimWin(false);
const theorem = () => once('nim', () => { for (let a = 0; a < 8; a++) for (let b = a; b < 8; b++) for (let c = b; c < 8; c++) for (let d = c; d < 8; d++) assert.equal(lastWins([a, b, c, d]), (a ^ b ^ c ^ d) !== 0); });
const movesOf = (H) => H.flatMap((h, i) => upto(h).map((x) => H.map((y, j) => (j === i ? x : y))));
const nimLost = (H) => { theorem(); if (H.length < 4 && Math.max(...H) < 32) return !lastWins(H); return H.reduce((a, b) => a ^ b, 0) === 0; };
/** The value of a position: the one heap that, put beside it, makes the whole lost. win(position, heap). */
const valueBy = (win) => { const k = upto(20).filter((h) => !win(h)); assert.equal(k.length, 1, `values ${k}`); return k[0]; };
const besideHeap = (next) => { const memo = new Map(); const win = (p, h) => { const k = `${p}/${h}`; if (memo.has(k)) return memo.get(k); const v = next(p).some((x) => !win(x, h)) || upto(h).some((x) => !win(p, x)); memo.set(k, v); return v; }; return win; };
const cache = {};
const redGame = (rule) => (cache[rule] ??= (() => {
  const T = /different sizes/.test(rule) ? null : ints(rule.split(' from the heap')[0]), parts = (n) => { const out = []; if (!T) { for (let a = 1; a < n - a; a++) out.push([a, n - a]); } else for (const t of T) for (let a = 0; n - t >= 0 && a <= n - t - a; a++) out.push([a, n - t - a]); return out; };
  const memo = new Map(), clean = (R) => sorted(R.filter(Boolean)), win = (R, h) => { const k = `${clean(R).join()}/${h}`; if (memo.has(k)) return memo.get(k); const v = clean(R).some((n, i, L) => parts(n).some((p) => !win([...L.filter((_, j) => j !== i), ...p], h))) || upto(h).some((x) => !win(R, x)); memo.set(k, v); return v; };
  return { parts, win };
})());

// ---------- Endings
const pieces = (w) => { const m = new Map(); for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= w.length; j++) m.set(w.slice(i, j), (m.get(w.slice(i, j)) ?? 0) + 1); return m; };
const before = (u, v) => { for (let i = 0; ; i++) { if (i === u.length) return i < v.length; if (i === v.length) return false; if (u[i] !== v[i]) return u.charCodeAt(i) < v.charCodeAt(i); } };
/** Endings in order: the place of each is the number of smaller ones. */
const inOrder = (w) => { const E = upto(w.length).map((i) => w.slice(i)), out = []; E.forEach((e, i) => { out[E.filter((x) => before(x, e)).length] = i + 1; }); return out; };
const headRanks = (w, k) => { const K = upto(w.length).map((i) => w.slice(i, i + k)); return K.map((x) => new Set(K.filter((y) => before(y, x))).size + 1); };
let known; const wordsWith = (two) => { if (!known) { known = new Map(); for (const n of [8, 9]) for (let x = 0; x < 3 ** n; x++) { const w = x.toString(3).padStart(n, '0'), k = headRanks(w, 2).join(' '); if (!known.has(k)) known.set(k, new Set()); known.get(k).add(headRanks(w, 4).join(' ')); } } return known.get(two); };
const lowBit = (i) => { let p = 1; while (i % (2 * p) === 0) p *= 2; return p; };
const cellSum = (a, i) => add(upto(i + 1, i - lowBit(i) + 1).map((k) => a[k] ?? 0));

export default {
  'prune-search': [
    (q) => { const A = ints(grab(q.ask, /decides (.*) in this order/)[0]), [T] = grab(q.ask, /above (\d+)/), n = A.length; let all = 0, few = 0; for (let i = 0; i <= n; i++) for (const m of upto(2 ** i)) { const at = (j) => add(A.slice(0, j).filter((_, k) => (m >> k) & 1)), open = (j) => at(j) <= T && at(j) + add(tail(A, j)) >= T; all++; if (upto(i).every(open)) few++; } return [all - few, few]; },
    (q) => { const R = rows(q), n = R.length, C = R.map((x) => x[1]).filter((x) => x !== '?').map(Number), shut = R.map((x) => Number(x[2])); let level = [C], placed = 0; for (let i = C.length; i < n; i++) { level = level.flatMap((P) => upto(n + 1, 1).filter((c) => c !== shut[i] && P.every((d, j) => c !== d && c - d !== i - j && d - c !== i - j)).map((c) => [...P, c])); placed += level.length; } return [placed, level.length]; },
    (q) => { const A = ints(grab(q.ask, /decides (.*) in this order/)[0]), [T] = grab(q.ask, /with sum (\d+)/), n = A.length, good = subsets(upto(n)).filter((S) => add(S.map((i) => A[i])) === T);
      const never = (f) => () => good.every((S) => upto(n + 1).every((i) => { const had = S.filter((k) => k < i).map((k) => A[k]); return !f(add(had), tail(A, i), had.length); }));
      return marked(q, [[/sum is above (-?\d+)$/, never((x) => x > T)], [/all numbers left is below/, never((x, L) => x + add(L) < T)], [/positive numbers left is below/, never((x, L) => Math.max(...subsets(L).map(add)) + x < T)], [/negative numbers left is above/, never((x, L) => Math.min(...subsets(L).map(add)) + x > T)], [/sum is below 0/, never((x) => x < 0)], [/more than half/, never((x, L, k) => 2 * k > n)], [/sum is more than (\d+)/, (m) => never((x) => x > Number(m[1]))()], [/next number alone/, never((x, L) => L.length && L[0] > T)], [/is odd, and all/, never((x, L) => Math.abs(T - x) % 2 === 1 && L.every((y) => Math.abs(y) % 2 === 0))], [/sum is (\d+)$/, (m) => never((x) => x === Number(m[1]))()]]); },
    (q) => { const [W] = grab(q.ask, /weight (\d+)/), I = rows(q).map((x) => x.slice(1).map(Number)), rest = (i, room) => Math.max(...subsets(tail(I, i)).filter((S) => add(S.map((x) => x[1])) <= room).map((S) => { const left = room - add(S.map((x) => x[1])); return add(S.map((x) => x[0])) + Math.max(0, ...tail(I, i).filter((x) => !S.includes(x)).map((x) => x[0] * Math.min(1, left / x[1]))); })); let best = 0, calls = 0; const todo = [[0, 0, 0]];
      while (todo.length) { const [i, v, w] = todo.pop(); calls++; best = Math.max(best, v); if (i === I.length || v + rest(i, W - w) <= best + 1e-9) continue; todo.push([i + 1, v, w]); if (w + I[i][1] <= W) todo.push([i + 1, v + I[i][0], w + I[i][1]]); }
      assert.equal(best, Math.max(...subsets(I).filter((S) => add(S.map((x) => x[1])) <= W).map((S) => add(S.map((x) => x[0]))))); return [best, calls]; },
  ],
  'subsets-as-bits': [
    (q) => { const x = new Function(`let A, B, x; ${code(q).split('\n').join(';')}; return x;`)(); return upto(8).filter((i) => Math.floor(x / 2 ** i) % 2).join(' '); },
    (q) => { const [m] = grab(code(q), /m = (\d+)/), [k] = grab(q.ask, /after (\d+) rounds/), L = upto(m + 1).filter((x) => (x | m) === m).reverse(); return [L[k], L.length]; },
    (q) => { const f = code(q).split('\n').slice(0, 4).flatMap((l) => ints(l.split(' = ')[1])), [M] = grab(q.ask, /is f\[(\d+)\]/); assert.equal(f.length, 16); const g = [...f]; for (const b of [0, 1]) for (let m = 0; m < 16; m++) if (Math.floor(m / 2 ** b) % 2) g[m] += g[m - 2 ** b]; return [g[M], add(f.filter((_, x) => (x | M) === M))]; },
  ],
  'mask-tables': [
    (q) => { const C = rows(q).map((x) => x.slice(1).map(Number)), M = ints(grab(q.ask, /D\(\{(.*?)\}\)/)[0].replace(/job /g, '')).map((x) => x - 1), best = (J) => Math.min(...perm(J).map((p) => add(p.map((j, i) => C[i][j])))); assert.equal(M.length, 3); return [best(M), best([0, 1, 2, 3])]; },
    (q) => { const V = q.show.table.head.slice(1), D = Object.fromEntries(rows(q).map((x) => [x[0], Object.fromEntries(V.map((v, i) => [v, Number(x[i + 1])]))])), [X] = grab(q.ask, /ends in (\w)\?/), W = perm(V.slice(1)).map((p) => ['A', ...p]), len = (p) => add(p.slice(1).map((v, i) => D[p[i]][v])); return [Math.min(...W.filter((p) => p[4] === X).map(len)), Math.min(...W.map((p) => len([...p, 'A'])))]; },
    (q) => { const { V, E } = graphOf(q), ok = perm(V).filter((p) => E.every(([a, b]) => p.indexOf(a) < p.indexOf(b))), S = new Set(ok.flatMap((p) => upto(7).map((k) => p.slice(0, k).sort().join('')))); return [S.size, ok.length]; },
  ],
  'moving-window': [
    (q) => { const A = arr(q.ask), [S] = grab(q.ask, /at most (\d+)/), run = (c) => runCode(c, { A: [undefined, ...A], n: A.length }), T = twos(upto(A.length + 1)).filter(([i, j]) => add(A.slice(i, j)) <= S).map(([i, j]) => j - i); assert.equal(run(code(q)), Math.max(...T)); return [Math.max(...T), run(code(q).replace('return best', 'return left'))]; },
    (q) => { const [w] = grab(q.ask, /letters of (\w+), one/), P = twos(upto(w.length + 1)).map(([i, j]) => new Set(w.slice(i, j)).size); return [P.filter((x) => x <= 2).length, P.filter((x) => x === 2).length]; },
    (q) => { const A = ints(grab(q.ask, /Read (.*?) from the left/)[0]), [w] = grab(q.ask, /last (\d+) entries/), [i] = grab(q.ask, /number (\d+) is read/), L = []; for (let k = 0; k < i; k++) { while (L.length && A[L.at(-1)] > A[k]) L.pop(); L.push(k); if (L[0] <= k - w) L.shift(); assert.equal(A[L[0]], Math.min(...A.slice(Math.max(0, k - w + 1), k + 1))); } return L.map((k) => A[k]).join(' '); },
    (q) => { const A = arr(q.ask), [S] = grab(q.ask, /at most (\d+)/), T = twos(upto(A.length + 1)).filter(([i, j]) => add(A.slice(i, j)) <= S).map(([i, j]) => j - i); return [runCode(code(q), { A: [undefined, ...A], n: A.length }), Math.max(...T)]; },
  ],
  'answer-by-search': [
    (q) => { const A = ints(grab(q.ask, /row (.*?) is cut/)[0]), [k] = grab(q.ask, /at most (\d+) groups/), cuts = upto(2 ** (A.length - 1)).map((m) => { const G = [[]]; A.forEach((x, i) => { G.at(-1).push(x); if ((m >> i) & 1) G.push([]); }); return [G.length, Math.max(...G.map(add))]; }), best = Math.min(...cuts.filter((c) => c[0] <= k).map((c) => c[1])); const [L] = grab(q.ask, /no sum may be above (\d+)\?/); return [best, Math.min(...cuts.filter((c) => c[1] <= L).map((c) => c[0]))]; },
    (q) => { const X = ints(grab(q.ask, /stand at (.*?) on a line/)[0]), [c] = grab(q.ask, /Put up (\d+) posts/), S = subsets(X).filter((s) => s.length > 1).map((s) => [s.length, Math.min(...s.slice(1).map((x, i) => x - s[i]))]), d = Math.max(...S.filter((s) => s[0] === c).map((s) => s[1])); const [D] = grab(q.ask, /must be at least (\d+)\?/); return [d, Math.max(1, ...S.filter((s) => s[1] >= D).map((s) => s[0]))]; },
    (q) => { const [a, b, w] = grab(q.ask, /from (.*?) and one from (.*?), and form the (\w+)/), [k] = grab(q.ask, /number (\d+) when/), all = sorted(ints(a).flatMap((x) => ints(b).map((y) => (w === 'sum' ? x + y : x * y)))); return [all[k - 1], all.filter((x) => x <= all[k - 1]).length]; },
    (q) => { const [a, b] = grab(q.ask, /coins of (\d+) and (\d+)/), pay = [true]; for (let x = 1; x < 600; x++) pay[x] = Boolean(pay[x - a] || pay[x - b]); const run = (good) => { const f = new Function('good', `let lo, hi, m; ${code(q).replace('return lo', '').replace('floor', 'Math.floor').replace('while lo < hi:', 'while (lo < hi) {').replace('if good(m):', 'if (good(m)) {').replace('else:', '} else {')}\n}} return lo;`); return f(good); }; return [run((m) => pay[m]), run((m) => pay.slice(m).every(Boolean))]; },
  ],
  'what-limits-tell': [
    (q) => { const s = big(q.ask), [T] = grab(s, /at most (\d+) steps/), [a] = grab(s, /\$(\d+)n\^2\$ steps/); return [wait((n) => (n + 1) * 2 ** (n + 1) > T), wait((n) => factorial(n + 1) > T), wait((n) => a * (n + 1) ** 2 > T)]; },
    (q) => { const s = big(q.ask), f = FAMILY.filter(([re]) => re.test(s)); assert.equal(f.length, 1); const W = f[0][1](...s.match(f[0][0]).slice(1).map(Number)); return marked(q, W.map(([re, c]) => { assert.ok(c < 0.6e8 || c > 1.7e8, `too close: ${c}`); return [re, c <= 1e8]; })); },
  ],
  'two-halves': [
    (q) => { const A = ints(grab(q.ask, /numbers (.*?) may be/)[0]), [T] = grab(q.ask, /at most (\d+)/), S = subsets(A).map(add).filter((x) => x <= T); return [S.length, Math.max(...S)]; },
    (q) => { const s = big(q.ask); if (q.kind === 'num') { const [S] = grab(s, /sum of (\d+), a table/); return wait((n) => n > 1 && n * S < n * 2 ** Math.ceil(n / 2)); } const [b] = grab(s, /cell of (\d+) byte/), [M] = grab(s, /With (\d+) million/); return [wait((n) => (n + 1) * 2 ** (n + 1) * b > M * 1e6), wait((n) => 2 * 2 ** Math.ceil((n + 1) / 2) * b > M * 1e6)]; },
  ],
  'changing-sums': [
    (q) => { const F = []; rows(q).forEach(([i, x, j, y]) => { F[i] = Number(x); F[j] = Number(y); }); const n = F.length - 1, a = []; for (let i = 1; i <= n; i++) { a[i] = 0; a[i] = F[i] - cellSum(a, i); assert.ok(a[i] >= 0); } const [l, e] = grab(q.ask, /entries (\d+) to (\d+)\?/), [i] = grab(q.ask, /what is entry (\d+)\?/); return [add(a.slice(l, e + 1)), a[i]]; },
    (q) => { const e = Array(17).fill(0); rows(q).forEach(([x, l, h]) => { for (let i = Number(l); i <= Number(h); i++) e[i] += Number(x); }); const [c, p] = grab(q.ask, /cell (\d+), and what is entry (\d+)/); return [e[c] - e[c - lowBit(c)], e[p]]; },
    (q) => { const a = ints(code(q)), [c, j] = grab(q.ask, /cell (\d+) after (\d+) numbers/), inv = (L) => twos(L).filter(([x, y]) => x > y).length; return [a.slice(0, j).filter((v) => v <= c && v > c - lowBit(c)).length, inv(a), inv([...a.slice(1), a[0]])]; },
    (q) => { const [x, p, y, r, k] = grab(q.ask, /Now (\d+) is added at place (\d+), and then (\d+) at place (\d+).*for k = (\d+)\?/), F = Array(17).fill(0), go = new Function('F', 'i', 'x', 'low', `${code(q).replace('while i <= 16:', 'while (i <= 16) {')}\n}`); go(F, p, x, lowBit); go(F, r, y, lowBit); const read = (n) => { let t = 0; while (n) { t += F[n]; n -= lowBit(n); } return t; }; return [read(k), upto(17, 1).filter((n) => read(n) !== (n >= p ? x : 0) + (n >= r ? y : 0)).length]; },
  ],
  'tree-of-ranges': [
    (q) => { const [n] = grab(q.ask, /tree over (\d+) entries/), [l, e] = grab(q.ask, /for the entries (\d+) to (\d+)\./), under = (i) => { let a = i, b = i; while (a < n) { a *= 2; b = 2 * b + 1; } return [a - n, b - n]; }, inside = (i) => { const [a, b] = under(i); return l <= a && b <= e; }; return upto(2 * n, 1).filter((i) => inside(i) && (i === 1 || !inside(Math.floor(i / 2)))).join(' '); },
    (q) => { const A = ints(grab(q.ask, /entries are (.*?)\. The search/)[0]), [l, x] = grab(q.ask, /from place (\d+) on that is at least (\d+)/), at = upto(9, l).find((i) => A[i - 1] >= x); let looked = 0; const todo = [[1, 8]]; for (;;) { const [a, b] = todo.pop(); looked++; if (b < l || A.slice(a - 1, b).every((v) => v < x)) continue; if (a === b) { assert.equal(a, at); break; } const m = Math.floor((a + b) / 2); todo.push([m + 1, b], [a, m]); } return [at, looked]; },
    (q) => { const L = rows(q).map(([, n, m]) => upto(2 ** Number(n)).map((v) => v.toString(2).padStart(Number(n), '0')).filter((s) => run(s) === Number(m))); let lo = 99, hi = 0; const ends = (P) => { const s = new Map(); P.forEach((w) => s.set(`${w.match(/^1*/)[0].length},${w.match(/1*$/)[0].length}`, w)); return [...s.values()]; }; for (const a of ends(L[0])) for (const b of ends(L[1])) for (const c of ends(L[2])) { const v = run(a + b + c); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; },
  ],
  'root-blocks': [
    (q) => { const s = big(q.ask), [n, B] = grab(s, /array of (\d+) entries.*blocks of (\d+)\./), [l, e] = grab(s, /entries (\d+) to (\d+), whole/); let whole = 0, one = 0; for (let b = 0; b < n; b += B) { const inside = upto(b + B, b).filter((i) => i >= l && i <= e).length; if (inside === B) whole++; else one += inside; } return [whole, one]; },
    (q) => { const s = big(q.ask), [n, a, k] = grab(s, /array of (\d+) entries.*about (\d+)B steps.* (\d+) steps for each/); let best = 1; for (let B = 1; B <= 6000; B++) if (a * B + (k * n) / B < a * best + (k * n) / best - 1e-9) best = B; return [best, a * best + (k * n) / best]; },
    (q) => { const Q = rows(q).map((x) => x.slice(1).map(Number)), [B] = grab(q.ask, /1 to (\d+), \d+ to/), cost = (L) => add(L.slice(1).map(([a, b], i) => Math.abs(a - L[i][0]) + Math.abs(b - L[i][1]))), by = perm(Q).filter((p) => p.slice(1).every(([a, b], i) => { const u = Math.floor((p[i][0] - 1) / B), v = Math.floor((a - 1) / B); return u < v || (u === v && p[i][1] <= b); })); assert.ok(new Set(by.map(cost)).size === 1); return [cost(Q), cost(by[0])]; },
  ],
  'sorted-endings': [
    (q) => inOrder(grab(q.ask, /ending of (\w+) is/)[0]).join(' '),
    (q) => { const [w, p] = grab(q.ask, /endings of (\w+) as.*begins with (\w+)\?/), E = upto(w.length).map((i) => w.slice(i)), hit = E.filter((e) => e.startsWith(p)); return [E.filter((e) => !e.startsWith(p) && hit.some((h) => before(e, h))).length, hit.length, pieces(w).size]; },
    (q) => { const S = wordsWith(rows(q).map((x) => x[1]).join(' ')); assert.equal(S.size, 1, `not settled: ${[...S]}`); return [...S][0]; },
    (q) => { const [w] = grab(q.ask, /pieces of (\w+):/), P = [...pieces(w)].filter((x) => x[1] > 1).map((x) => x[0]); return [Math.max(...P.map((x) => x.length)), P.length]; },
  ],
  'heaps-to-take': [
    (q) => { const H = ints(grab(q.ask, /heaps are (.*?)\. Write/)[0]); let x = 0; for (let b = 1; b < 64; b *= 2) if (H.filter((h) => Math.floor(h / b) % 2).length % 2) x += b; return [x, movesOf(H).filter(nimLost).length]; },
    (q) => { const H = ints(grab(q.ask, /heaps are (.*?)\. Exactly/)[0]), W = movesOf(H).filter((K) => K.reduce((a, b) => a ^ b, 0) === 0); theorem(); assert.equal(W.length, 1); const i = H.findIndex((h, j) => h !== W[0][j]); return [H[i], H[i] - W[0][i]]; },
    (q) => { const H = ints(grab(q.claim, /heaps are (.*?)\. The player/)[0]), X = H.reduce((a, b) => a ^ b, 0), top = 2 ** Math.floor(Math.log2(X));
      return judgeFlaw(q, [[/four sizes is (\d+)/, (m) => Number(m[1]) === X, /One column is wrong/], [/form of (\d+) is worth (\d+)\. The heap (\d+) has/, (m) => Number(m[1]) === X && Number(m[2]) === top && H.includes(Number(m[3])) && Math.floor(m[3] / top) % 2 === 1, /has a 0 at that place/], [/^(\d+) XOR (\d+) is (\d+), less than (\d+)\. So one takes (\d+)/, (m) => { const [h, x, y, h2, t] = m.slice(1).map(Number); assert.ok(x === X && h === h2 && H.includes(h) && y === (h ^ x) && y < h); return nimLost(H.map((v, i) => (i === H.indexOf(h) ? h - t : v))); }, /must be left/], [/so afterwards it isn't 0|so afterwards it isn’t 0/, true], [/keeps it at 0/, false, /at least one column/], [/the other player has nothing/, true], [/one has nothing left/, false, /position one leaves/]]); },
    (q) => { const H = ints(grab(q.ask, /The heaps are (.*?)\. There/)[0]), [h] = grab(q.ask, /in the heap of (\d+)\./), M = movesOf(H); return [lastWins, lastLoses].map((win) => { const W = M.filter((K) => !win(K)); assert.equal(W.length, 1); const i = H.findIndex((x, j) => x !== W[0][j]); assert.equal(H[i], h); return W[0][i]; }); },
  ],
  'value-of-a-game': [
    (q) => { const T = ints(grab(q.ask, /may take (.*?) things/)[0]), [n] = grab(q.ask, /heap of (\d+)\?/), win = besideHeap((p) => T.filter((t) => t <= p).map((t) => p - t)); return [valueBy((h) => win(n, h)), upto(n + 1).filter((i) => !win(i, 0)).length]; },
    (q) => { const { E } = graphOf(q), [X, Y] = grab(q.ask, /lies on (\w), another on (\w)\./), next = (v) => E.filter((e) => e[0] === v).map((e) => e[1]), one = besideHeap(next), pair = besideHeap((p) => [...next(p[0]).map((v) => v + p[1]), ...next(p[1]).map((v) => p[0] + v)]); return [valueBy((h) => one(X, h)), valueBy((h) => one(Y, h)), [...next(X).map((v) => v + Y), ...next(Y).map((v) => X + v)].filter((p) => !pair(p, 0)).length]; },
    (q) => { const [[, a, rule], [, b], [, k]] = rows(q), n = Number(a), m = Number(b), h = Number(k), G = redGame(rule); return [valueBy((x) => G.win([n], x)), G.parts(n).filter((p) => !G.win([...p, m], h)).length + G.parts(m).filter((p) => !G.win([n, ...p], h)).length + upto(h).filter((x) => !G.win([n, m], x)).length]; },
    (q) => { const T = ints(grab(q.ask, /may take (.*?) things/)[0]), [N] = grab(big(q.ask), /heap of (\d+)\?$/), M = Math.max(N, 4000), g = new Uint8Array(M + 1); for (let i = 0; i <= M; i++) { let seen = 0; for (const t of T) if (t <= i) seen |= 1 << g[i - t]; let v = 0; while ((seen >> v) & 1) v++; g[i] = v; } return [wait((p) => upto(3000, 200).every((i) => g[i] === g[i + p])), g[N]]; },
  ],
};
/** The longest run of ones. */
function run(s) { return Math.max(...s.split('0').map((x) => x.length)); }
