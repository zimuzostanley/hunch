// Chapter 1. Equally likely cases are counted by listing every result; the doubling map is run on exact fractions;
// price lists are tested by searching for a probability that produces them and, when there is none, for a trade that wins
// in every case; the problem of points is played out round by round.
// three-rules[0] (order): the claim is checked on numbers, the order of the lines is not checked by machine.
import { assert, range, add, C, perms, tuples, subsets, sameLetters, firstWrong, ordered, numsIn } from './tools.js';

const equalSplit = (groups) => { const n = Object.values(groups); return n.every((x) => x === n[0]); };
const tally = (results, f) => { const g = {}; for (const x of results) { const k = String(f(x)); g[k] = (g[k] ?? 0) + 1; } return g; };
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const PACK = range(0, 51).map((i) => ({ suit: i % 4, rank: Math.floor(i / 4) + 1 }));   // ranks 1 (ace) to 13; 11, 12, 13 are the court cards
function likely(d) {
  if (d.t === 'dice') { const all = tuples(range(1, d.n), 2), f = { sum: ([a, b]) => a + b, pair: (x) => x, parity: ([a, b]) => (a + b) % 2, max: ([a, b]) => Math.max(a, b), compare: ([a, b]) => Math.sign(a - b) }[d.f], t = tally(all, f); if (d.f === 'sum') assert.equal(Object.keys(t).length, 2 * d.n - 1); return equalSplit(t); }
  if (d.t === 'coins') { const all = tuples([0, 1], d.k), heads = (x) => add(x), t = tally(all, { count: heads, parity: (x) => heads(x) % 2, same: (x) => heads(x) % d.k === 0 }[d.f]); return equalSplit(t); }
  if (d.t === 'die') return equalSplit(tally(range(1, d.n), d.f === 'mod' ? (x) => x % d.m : isPrime));
  if (d.t === 'urn') { const balls = [...Array(d.a).fill('r'), ...Array(d.b).fill('b')]; return d.f === 'one' ? equalSplit(tally(balls, (x) => x)) : (() => { const t = tally(subsets(range(0, balls.length - 1), 2), (s) => s.map((i) => balls[i]).sort().join('')); return Object.keys(t).length === 3 && equalSplit(t); })(); }
  if (d.t === 'card') { const f = /suit/.test(d.f) ? (c) => c.suit : /its rank/.test(d.f) ? (c) => c.rank : /red, black/.test(d.f) ? (c) => c.suit % 2 : /an ace/.test(d.f) ? (c) => (c.rank === 1 ? 'a' : c.rank > 10 ? 'c' : 'n') : (c) => c.rank > 10; return equalSplit(tally(PACK, f)); }
  if (d.t === 'perm') { const all = perms(range(0, d.k - 1)), t = tally(all, d.f === 'first' ? (p) => p[0] : (p) => p.filter((x, i) => x === i).length); return (d.f === 'first' ? Object.keys(t).length === d.k : true) && equalSplit(d.f === 'first' ? t : { ...t, [d.k - 1]: 0 }); }
  return assert.fail(`unknown case ${JSON.stringify(d)}`);
}
/** Is there a probability on the atoms giving these ticket prices (in pence)? Searched in whole pence. */
function coherent({ ev, price }) {
  const n = ev[0].length, fits = (p) => ev.every((e, i) => add(e.map((x, j) => x * p[j])) === price[i]);
  const go = (p, left) => (p.length === n - 1 ? fits([...p, left]) : range(0, left / 5).some((k) => go([...p, 5 * k], left - 5 * k)));
  return go([], 100);
}
/** The best profit that is certain, trading at most one of each ticket either way. */
const sure = ({ ev, price }) => { let best = 0; for (const t of tuples([-1, 0, 1], ev.length)) best = Math.max(best, Math.min(...range(0, ev[0].length - 1).map((atom) => add(t.map((x, i) => x * (100 * ev[i][atom] - price[i])))))); return best; };
/** A race to given needs, each round going to player j with chance ps[j]: the chance that `who` gets there first. */
const race = (needs, ps, who) => (needs.includes(0) ? Number(needs.indexOf(0) === who) : add(ps.map((p, j) => p * race(needs.map((x, i) => (i === j ? x - 1 : x)), ps, who))));
const orbitOf = (a, b, n) => { let x = BigInt(a); const out = []; for (let i = 0; i < n; i++) { out.push(2n * x >= BigInt(b)); x = (2n * x) % BigInt(b); } return out; };

// The reading of each statement, from its subject. This repeats the book's judgement: there is nothing to compute.
const repeatable = (s) => /die shows|production line|roulette wheel|isotope|posted first class|fills a bag|picked at random|that reaches|a day in March/.test(s);
/** Every sequence of n flips is listed, and its weight added to the events it belongs to. */
const flips = (n, p = 0.5) => tuples(['H', 'T'], n).map((s) => [s.join(''), s.reduce((w, c) => w * (c === 'H' ? p : 1 - p), 1)]);
const weigh = (all, f) => all.reduce((t, [s, w]) => t + (f(s) ? w : 0), 0), ups = (s) => s.split('H').length - 1;

export default {
  'one-or-the-family': [
    (q) => { const { n, items } = q.data, all = flips(n), P = (f) => weigh(all, f); return sameLetters(q, items.map(([t, a, b]) => (t === 'lessWord' ? P((s) => s === a) < P((s) => s === b) - 1e-12 : t === 'lessCount' ? P((s) => ups(s) === a) < P((s) => ups(s) === b) - 1e-12 : t === 'half' ? P((s) => ups(s) === a) > P((s) => ups(s) !== a) : t === 'next' ? P((s) => s.startsWith(`${a}T`)) > P((s) => s.startsWith(`${a}H`)) + 1e-12 : P((s) => s === a) < P((s) => ups(s) === b) - 1e-12))); },
    (q) => { const { a, b, n, k, s } = q.data, all = flips(n, a / (a + b)), P = (f) => weigh(all, f), top = P((x) => x === 'H'.repeat(n)); return k ? P((x) => ups(x) === k) / top : top / P((x) => x === s); },
  ],
  interpretations: [(q) => sameLetters(q, q.show.table.rows.map((row) => repeatable(row[1]))), null],
  'equally-likely': [(q) => sameLetters(q, q.data.cases.map(likely)), (q) => sameLetters(q, q.data.cases.map(likely))],
  'three-rules': [
    (q) => { const { t, c, d } = q.data, last = numsIn(q.lines.at(-1)).at(-1); return ordered(q, t === 'mono' ? last === c : t === 'comp' ? Math.abs(last - (1 - c)) < 1e-9 : Math.abs(last - (c - d)) < 1e-9); },
    (q) => { const { s, n, g } = q.data, all = s ** n <= 3000 ? tuples(range(1, s), n) : null, p = g / s;
      // by listing every run of n results when that is small enough, else by multiplying out the n trials one at a time
      const count = (f) => (all ? all.filter(f).length / all.length : null), hits = (x) => x.filter((v) => v <= g).length;
      const dist = range(1, n).reduce((v) => { const w = Array(v.length + 1).fill(0); v.forEach((x, k) => { w[k] += x * (1 - p); w[k + 1] += x * p; }); return w; }, [1]);
      const truth = { miss1: 1 - p, hit1: p, missAll: count((x) => hits(x) === 0) ?? dist[0], hitAll: count((x) => hits(x) === n) ?? dist[n], atLeast: count((x) => hits(x) > 0) ?? 1 - dist[0] };
      assert.ok(Math.abs(truth.atLeast - (1 - dist[0])) < 1e-9); return firstWrong(q, (name) => truth[name]); },
  ],
  'doubling-map': [
    (q) => { const { a, b, n } = q.data; assert.ok(q.ask.includes(`\\frac{${a}}{${b}}`)); return q.answer === orbitOf(a, b, n).map((h) => (h ? 'H' : 'T')).join(''); },
    (q) => { const { a, B } = q.data; assert.ok(q.ask.includes(`\\frac{${a}}{${B}}`)); const o = orbitOf(a, B, 5040 + 10).slice(10); return add(o.map(Number)) / o.length; },   // 5040 is a multiple of every period up to 10
    (q) => { const [lo, hi] = numsIn(q.ask.replace(/\$[^$]*\$/g, '')); let n = 0;
      // try many starting points across the interval, ends included, and see how long they all agree
      const starts = range(0, 400).map((i) => BigInt(Math.round(lo * 1000)) * 400n + BigInt(i) * BigInt(Math.round((hi - lo) * 1000))), den = 400000n; let xs = starts;
      for (;; n++) { const letters = new Set(xs.map((x) => 2n * x >= den)); if (letters.size > 1) break; xs = xs.map((x) => (2n * x) % den); if (n > 30) assert.fail('never splits'); }
      return n; },
  ],
  'coherent-prices': [(q) => { for (const l of q.data.lists) assert.equal(coherent(l), sure(l) === 0, JSON.stringify(l)); return sameLetters(q, q.data.lists.map((l) => !coherent(l))); }],
  'points-backwards': [
    (q) => { const [pot, a, shareOf] = numsIn(q.ask), b = range(1, 7).filter((k) => Math.abs(pot * race([a, k], [0.5, 0.5], 0) - shareOf) < 1e-6); assert.equal(b.length, 1); return b[0]; },
    (q) => { const { needs, ps, who } = q.data, pot = numsIn(q.ask.split('takes £')[1])[0]; assert.ok(q.ask.includes(`need ${needs.join(', ')} wins`)); return pot * race(needs, ps, who); },
  ],
  // Replaces the first-pass check, which only added the prices up: now every trade of at most one of each ticket is tried.
  'dutch-book': [
    (q) => { const [k, S, ...cost] = numsIn(q.ask); assert.equal(cost.length, k); let best = 0; for (const t of tuples([-1, 0, 1], k)) best = Math.max(best, Math.min(...range(0, k - 1).map((won) => add(t.map((x, i) => x * ((i === won ? S : 0) - cost[i])))))); return best; },
    (q) => { const [, a, b, i, u] = numsIn(q.ask); return sure({ ev: [[1, 1, 0, 0], [1, 0, 1, 0], [1, 0, 0, 0], [1, 1, 1, 0]], price: [a, b, i, u] }); },
  ],
};
