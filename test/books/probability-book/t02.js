// Chapter 2. Counts are rebuilt by recurrences (Pascal's rule, one rank at a time, one person at a time) or by listing,
// never by the closed formula the book uses. The digit-number arguments are checked by listing every number.
// counting-proofs[0] (order): the identity is checked on its numbers; the order of the lines is not checked by machine.
import { assert, range, add, perms, sameLetters, firstWrong, ordered, numsIn } from './tools.js';

/** Binomial coefficients by Pascal's rule alone. */
const tri = [[1]]; for (let n = 1; n <= 80; n++) tri.push(range(0, n).map((k) => (tri[n - 1][k - 1] ?? 0) + (tri[n - 1][k] ?? 0)));
const B = (n, k) => tri[n]?.[k] ?? 0;
/** Multisets of size k from n kinds: the last kind is used or it is not. */
const multi = (n, k) => { const f = range(0, n).map(() => Array(k + 1).fill(0)); for (let i = 0; i <= n; i++) f[i][0] = 1; for (let i = 1; i <= n; i++) for (let j = 1; j <= k; j++) f[i][j] = f[i - 1][j] + f[i][j - 1]; return f[n][k]; };
const falling = (n, k) => { let p = 1; for (let i = 0; i < k; i++) p *= n - i; return p; };
/** The value of one of the four formulas, read from its TeX. */
const formula = (s) => { let m; if ((m = s.match(/^\$(\d+)\^\{(\d+)\}\$$/))) return Number(m[1]) ** Number(m[2]); if ((m = s.match(/dfrac\{(\d+)!\}\{(\d+)!\}/))) return falling(Number(m[1]), Number(m[1]) - Number(m[2])); if ((m = s.match(/dbinom\{(\d+)\}\{(\d+)\}/))) return B(Number(m[1]), Number(m[2])); return assert.fail(s); };
/** Every number with `len` different digits and no leading zero that ends in a digit of E. */
const numbers = (len, E) => { const out = []; for (let x = 10 ** (len - 1); x < 10 ** len; x++) { const d = String(x).split('').map(Number); if (new Set(d).size === len && E.includes(d[len - 1])) out.push(d); } return out; };
/** If every value of `by` leaves the same number of choices for `what`, that number; otherwise NaN. */
const constant = (list, by, what, all) => { const n = all.map((v) => new Set(list.filter((d) => by(d) === v).map(what)).size); return n.every((x) => x === n[0]) ? n[0] : NaN; };
/** Hands with a given pattern of repeats, dealing with one rank at a time: this rank takes one of the parts still needed, or none. */
const handsOf = (pat, r, s) => { const go = (left, ranks) => { if (!left.length) return 1; if (!ranks) return 0; let t = go(left, ranks - 1); for (const m of new Set(left)) { const i = left.indexOf(m); t += B(s, m) * go([...left.slice(0, i), ...left.slice(i + 1)], ranks - 1); } return t; }; return go(pat, r); };
const PATTERN = [[/exactly one pair, the other two/, [2, 1, 1]], [/exactly one pair, the other three/, [2, 1, 1, 1]], [/one pair and one other card/, [2, 1]], [/two pairs and a fifth/, [2, 2, 1]], [/^two pairs$/, [2, 2]], [/three of one rank, the other two/, [3, 1, 1]], [/three of one rank and two of another/, [3, 2]], [/three of one rank and one other card/, [3, 1]], [/three cards of one rank/, [3]], [/four of one rank and one other/, [4, 1]], [/four cards of one rank/, [4]], [/three different ranks/, [1, 1, 1]], [/four different ranks/, [1, 1, 1, 1]], [/five different ranks/, [1, 1, 1, 1, 1]]];
const kind = (words, r, s) => (/in one suit/.test(words) ? s * B(r, 5) : handsOf(PATTERN.find(([re]) => re.test(words))[1], r, s));
/** Arrangements of n in which the first m all avoid their own place: drop the last condition, then remove those that break it. */
const avoid = (n, m) => (m === 0 ? falling(n, n) : avoid(n, m - 1) - avoid(n - 1, m - 1));
for (const [n, m] of [[5, 2], [6, 4], [7, 7], [4, 4]]) assert.equal(avoid(n, m), perms(range(0, n - 1)).filter((p) => range(0, m - 1).every((i) => p[i] !== i)).length);

export default {
  'sampling-table': [
    (q) => { const { n, k, ord, rep } = q.data, want = ord ? (rep ? n ** k : falling(n, k)) : rep ? multi(n, k) : B(n, k); assert.ok(q.ask.includes(String(n)) && q.ask.includes(String(k)));
      if (n ** k <= 4000) { const seen = new Set(); const go = (t) => { if (t.length === k) { if (rep || new Set(t).size === k) seen.add((ord ? t : [...t].sort((a, b) => a - b)).join()); return; } for (let x = 0; x < n; x++) go([...t, x]); }; go([]); assert.equal(seen.size, want); }
      assert.equal(q.options.filter((o) => formula(o) === want).length, 1, q.ask); return formula(q.options[q.right]) === want; },
    (q) => { const { len, E } = q.data, all = numbers(len, E), last = (d) => d[len - 1], first = (d) => d[0];
      const truth = { last: new Set(all.map(last)).size, firstAfterLast: constant(all, last, first, E), first: new Set(numbers(len, range(0, 9)).map(first)).size, lastAfterFirst: constant(all, first, last, range(1, 9)), end0: all.filter((d) => last(d) === 0).length, endOther: all.filter((d) => last(d) !== 0).length, total: all.length };
      return firstWrong(q, (name) => truth[name]); },
  ],
  'counting-proofs': [
    (q) => { const d = q.data; return ordered(q, d.t === 'pascal' ? B(d.n, d.k) === B(d.n - 1, d.k - 1) + B(d.n - 1, d.k) : d.t === 'hockey' ? add(range(d.r, d.n).map((i) => B(i, d.r))) === B(d.n + 1, d.r + 1) : d.t === 'vandermonde' ? add(range(0, d.k).map((j) => B(d.m, j) * B(d.n, d.k - j))) === B(d.m + d.n, d.k) : B(d.n, d.k) === B(d.n, d.n - d.k)); },
    (q) => { const d = q.data; return d.t === 'hockey' ? add(range(d.a, d.n).map((i) => B(i, d.r))) : add(range(d.lo, d.hi).map((j) => B(d.m, j) * B(d.n, d.k - j))); },
    null, (q) => { const { a, b, k } = q.data, truth = { all: B(a + b, k), none: B(b, k), pickOne: a, fill: B(a + b - 1, k - 1), atLeast: add(range(1, k).map((i) => B(a, i) * B(b, k - i))) }; return firstWrong(q, (name) => truth[name]); },
  ],
  birthday: [
    (q) => { const { D, n, share } = q.data; assert.ok(q.ask.startsWith(`${n} people`) && q.ask.includes(`all ${D} `));
      // add people one at a time, keeping the chance that j different labels are in use
      let v = [1]; for (let i = 0; i < n; i++) { const w = Array(v.length + 1).fill(0); v.forEach((p, j) => { w[j] += (p * j) / D; w[j + 1] += (p * (D - j)) / D; }); v = w; } return share ? 1 - v[n] : v[n]; },
    null,
    (q) => { const { m, s } = q.data, at = (b) => 2 ** (2 * m) / (2 * 2 ** b), exactish = (b) => -Math.expm1((-(2 ** m) * (2 ** m - 1)) / (2 * 2 ** b)); assert.ok(at(q.answer) <= 2 ** -s && at(q.answer - 1) > 2 ** -s); assert.ok(exactish(q.answer) <= 2 ** -s && exactish(q.answer - 1) > 2 ** -s); return true; },
  ],
  'card-hands': [
    (q) => { const { s, r, h, pat } = q.data; assert.ok(q.ask.includes(`${r} ranks in each of ${s} suits`) && q.ask.includes(`${h}-card`)); return pat === 'flush' ? s * B(r, h) : handsOf(pat, r, s); },
    (q) => { const [r, s] = numsIn(q.ask), counts = q.show.table.rows.map((row) => kind(row[1], r, s)), order = range(0, 3).sort((i, j) => counts[i] - counts[j]); assert.equal(new Set(counts).size, 4); return q.answer === order.map((i) => 'ABCD'[i]).join(''); },
  ],
  derangements: [(q) => { const { n, m, ask } = q.data, v = avoid(n, m), all = falling(n, n); assert.ok(q.ask.startsWith(`${n} `)); return ask === 'none' ? v : ask === 'some' ? all - v : ask === 'chanceSome' ? 1 - v / all : v / all; }],
};
