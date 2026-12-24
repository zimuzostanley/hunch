// Chapter 4. Rules are tried on random probability models; independence is settled by listing outcomes with event
// definitions written here; posteriors come from the full joint table; the door games are played out case by case.
// conditional-arguments[0] (order): the claim is checked numerically; the order of the lines is not checked by machine.
import { seeded } from '../../../site/books/kit.js';
import { assert, range, add, close, subsets, sameLetters, firstWrong, ordered, numsIn } from './tools.js';

// ---------- Random models: weights on the 8 atoms of three events A, B, C. An event is a test on an atom's index.
const models = (() => { const r = seeded(4041), out = []; for (let i = 0; i < 300; i++) { const w = range(0, 7).map(() => r() ** 2 + 0.01), t = add(w); out.push(w.map((x) => x / t)); } return out; })();
const A = (i) => Boolean(i & 1), B = (i) => Boolean(i & 2), C = (i) => Boolean(i & 4), not = (f) => (i) => !f(i), and = (f, g) => (i) => f(i) && g(i), or = (f, g) => (i) => f(i) || g(i);
const P = (m, f) => add(m.filter((_, i) => f(i))), G = (m, f, g) => P(m, and(f, g)) / P(m, g);
/** Each rule as a test on one model: true, false, or null when its premise does not apply. */
const RULE = {
  comp: (m) => close(G(m, not(A), B), 1 - G(m, A, B)),
  compWrong: (m) => close(G(m, A, not(B)), 1 - G(m, A, B)),
  ie: (m) => close(G(m, or(A, C), B), G(m, A, B) + G(m, C, B) - G(m, and(A, C), B)),
  flip: (m) => close(G(m, A, B) * P(m, B), G(m, B, A) * P(m, A)),
  chain: (m) => close(G(m, and(A, B), C), G(m, A, and(B, C)) * G(m, B, C)),
  addBare: (m) => close(P(m, A), G(m, A, B) + G(m, A, not(B))),
  total: (m) => close(P(m, A), G(m, A, B) * P(m, B) + G(m, A, not(B)) * P(m, not(B))),
  unionCond: (m) => close(G(m, A, or(B, C)), G(m, A, B) + G(m, A, C)),
  below: (m) => P(m, and(A, B)) <= G(m, A, B) + 1e-12,
  raise: (m) => G(m, A, B) >= P(m, A),
  mutual: (m) => (G(m, A, B) > P(m, A) + 1e-9 ? G(m, B, A) > P(m, B) : null),
  seesaw: (m) => (G(m, A, B) > P(m, A) + 1e-9 ? G(m, A, not(B)) < P(m, A) : null),
  swap: (m) => close(G(m, A, B), G(m, B, A)),
  self: (m) => close(G(m, A, B), G(m, and(A, B), B)),
  between: (m) => { const x = G(m, A, and(B, C)), lo = Math.min(G(m, A, B), G(m, A, C)), hi = Math.max(G(m, A, B), G(m, A, C)); return x >= lo - 1e-12 && x <= hi + 1e-12; },
};
const holds = (id) => { const res = models.map(RULE[id]).filter((x) => x !== null); assert.ok(res.length > 50, id); return res.every(Boolean); };

// ---------- Events on dice and coins, defined again from their wording.
const ROLLS = range(1, 6).flatMap((x) => range(1, 6).map((y) => [x, y])), FLIPS = range(0, 7).map((i) => range(0, 2).map((b) => ((i >> b) & 1 ? 'H' : 'T')));
const nH = (f) => f.filter((x) => x === 'H').length;
const EVENT = {
  'the first die is even': ([x]) => [2, 4, 6].includes(x), 'the second die shows 5 or 6': ([, y]) => y === 5 || y === 6, 'the sum is 7': ([x, y]) => x + y === 7, 'the sum is 6': ([x, y]) => x + y === 6, 'the two dice match': ([x, y]) => x - y === 0, 'the sum is even': ([x, y]) => [2, 4, 6, 8, 10, 12].includes(x + y), 'the first die shows 3': ([x]) => x === 3, 'the product is odd': ([x, y]) => x % 2 === 1 && y % 2 === 1, 'the first die is larger than the second': ([x, y]) => x - y > 0, 'the sum is at least 10': ([x, y]) => x + y > 9, 'the first die is at most 2': ([x]) => x < 3, 'the second die is odd': ([, y]) => [1, 3, 5].includes(y), 'the dice differ by exactly 3': ([x, y]) => x - y === 3 || y - x === 3, 'the sum is a multiple of 3': ([x, y]) => [3, 6, 9, 12].includes(x + y),
  'the first flip is heads': (f) => f[0] === 'H', 'the second flip is heads': (f) => f[1] === 'H', 'the third flip is tails': (f) => f[2] === 'T', 'the first two flips agree': (f) => f[0] === f[1], 'the last two flips agree': (f) => f[1] === f[2], 'the first and third flips agree': (f) => f[0] === f[2], 'the number of heads is even': (f) => nH(f) === 0 || nH(f) === 2, 'there are at least two heads': (f) => nH(f) > 1, 'all three flips agree': (f) => nH(f) === 0 || nH(f) === 3, 'there is exactly one head': (f) => nH(f) === 1, 'the first flip is tails': (f) => f[0] === 'T', 'there is at least one head': (f) => nH(f) > 0,
};
const event = (words) => { const f = EVENT[words[0].toLowerCase() + words.slice(1)]; assert.ok(f, words); return f; };
const share = (space, ...fs) => space.filter((o) => fs.every((f) => f(o))).length / space.length;
const indep = (space, ...fs) => close(share(space, ...fs), fs.reduce((p, f) => p * share(space, f), 1));

/** The door game played out: the host opens k of the others; knowing hosts avoid the prize, ignorant ones choose at random. Returns [P(seen), P(seen and own door), P(seen and a random other closed door wins)]. */
const seenDoors = new Map(), doors = (n, k, knows) => { const key = `${n} ${k} ${knows}`; if (!seenDoors.has(key)) seenDoors.set(key, play(n, k, knows)); return seenDoors.get(key); };
const play = (n, k, knows) => { let seen = 0, own = 0, sw = 0; const others = range(1, n - 1), sets = n <= 9 ? subsets(others, k) : null; if (!sets) return null; for (let prize = 0; prize < n; prize++) { const ok = sets.filter((s) => !s.includes(prize)), pool = knows ? ok : sets; for (const s of pool) { const p = 1 / n / pool.length; if (s.includes(prize)) continue; seen += p; if (prize === 0) own += p; else sw += p / (n - 1 - k); } } return [seen, own, sw]; };

export default {
  'conditional-rules': [(q) => sameLetters(q, q.data.ids.map(holds))],
  'independent-or-not': [
    (q) => sameLetters(q, q.show.table.rows.map(([, s]) => { const [a, b] = s.split('; '); return indep(q.data.dice ? ROLLS : FLIPS, event(a), event(b)); })),
    (q) => { const [, a, b, c] = q.ask.match(/A: (.*)\. B: (.*)\. C: (.*)\. Which/), space = q.data.dice ? ROLLS : FLIPS, f = [a, b, c].map(event), pairs = [indep(space, f[0], f[1]), indep(space, f[0], f[2]), indep(space, f[1], f[2])].filter(Boolean).length, said = q.options[q.right]; return pairs === 3 ? (indep(space, ...f) ? /^All three/.test(said) : /^Every pair/.test(said)) : pairs > 0 ? /^Some pairs/.test(said) : /^No two/.test(said); },
  ],
  'explaining-away': [
    null,
    (q) => { const d = q.data; let top = 0, bottom = 0; for (const b of [0, 1]) for (const ea of [0, 1]) for (const eb of [0, 1]) { const p = (b ? d.B : 1 - d.B) * (ea ? d.t : 1 - d.t) * (b ? (eb ? d.s : 1 - d.s) : eb ? 0 : 1); if (ea || eb) { bottom += p; if (b) top += p; } } return { v: top / bottom, abs: 1.6e-3 }; },
  ],
  'conditional-arguments': [
    (q) => { const d = q.data; return ordered(q, d.t === 'comp' ? close(numsIn(q.claim).at(-1), d.a - d.a * d.b) : d.t === 'total' ? close(d.tot, add(d.s.map((s, i) => (s / 100) * (d.rates[i] / 100)))) && close(numsIn(q.claim).at(-1), d.tot) : d.t === 'chain' ? close(d.ans, (() => { let p = 1; for (let i = 0; i < 3; i++) p *= (d.k - i) / (d.N - i); return p; })()) : d.a * d.b > 0); },
    (q) => { const d = q.data; if (d.fam === 'factory') { const piece = d.s.map((s, i) => (s * d.rates[i]) / 1e4), pD = add(piece); return firstWrong(q, (name) => ({ piece3: piece[2], pD, post3: piece[2] / pD })[name], 1e-6); } if (d.fam === 'union') return firstWrong(q, (name) => ({ overlapInd: d.A * d.B, unionInd: 1 - (1 - d.A) * (1 - d.B), neitherInd: (1 - d.A) * (1 - d.B), overlapDis: 0, unionDis: d.A + d.B })[name], 1e-6); return firstWrong(q, (name) => ({ universe: d.b, both: d.c, answer: d.c / d.b })[name]); },
  ],
  'switching-doors': [
    (q) => { const { n, k } = q.data, g = doors(n, k, true); if (!g) return (1 - 1 / n) / (n - k - 1); assert.ok(close(g[0], 1)); return g[2]; },
    null,
  ],
  'tree-backwards': [
    (q) => { const { lo, hi, out } = q.data; let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (lo * (1 - m) + hi * m < out) a = m; else b = m; } return { v: a, abs: 1e-6 }; },
    (q) => { const d = q.data, post = ([x, f0, f1]) => { const j11 = x * (1 - f1), j01 = (1 - x) * f0; return j11 / (j11 + j01); }, now = post([d.x, d.f0, d.f1]); return sameLetters(q, d.changes.map((c) => post(c) > now + 1e-12)); },
  ],
};
