// Chapter 5. Posteriors are recomputed by counting people in a large imagined population (natural frequencies) or
// from the joint table, never from the odds shortcut the book's steps use.
// bayes-derivations[0] (order): the claim is checked numerically; the order of the lines is not checked by machine.
import { assert, range, add, close, sameLetters, firstWrong, ordered, numsIn } from './tools.js';

/** P(has it | results) by counting: of `pop` people, a share `prior` has it; res is a string of + and -. */
const count = (prior, s, f, res) => { let ill = prior * 1e9, well = (1 - prior) * 1e9; for (const x of res) { ill *= x === '+' ? s : 1 - s; well *= x === '+' ? f : 1 - f; } return ill / (ill + well); };
const pct = (s) => Number(s.replace('%', '')) / 100;

export default {
  'bayes-names': [(q) => { const { p, s, f, want } = q.data, P = p / 100, ev = P * (s / 100) + (1 - P) * (f / 100), all = [P, s / 100, ev, count(P, s / 100, f / 100, '+')]; assert.ok(Math.abs(pct(q.options[q.right]) - all[want]) < 6e-4, q.ask); const roles = ['prior', 'likelihood', 'evidence', 'posterior']; assert.ok(q.ask.includes(`which number is the ${roles[want]}`)); const m = numsIn(q.ask.split('With "')[0]).map((x) => x / 100); return m.length === 4 && m.every((x, i) => Math.abs(x - all[i]) < 6e-4); }],
  'base-rates': [
    null,
    (q) => { const rows = q.show.table.rows.map(([, k, s, f]) => count(1 / Number(k.replace('1 in ', '')), pct(s), pct(f), '+')), order = range(0, 3).sort((a, b) => rows[a] - rows[b]).map((i) => 'ABCD'[i]).join(''); assert.equal(order, q.answer, JSON.stringify(q.show)); return true; },
  ],
  'odds-updating': [
    (q) => { const { s, f, k, res } = q.data; return count(1 / k, s / 100, f / 100, res.join('')); },
    null,
    (q) => { const { s, f, k, goal } = q.data; let n = 0; while (count(1 / k, s / 100, f / 100, '+'.repeat(n)) <= goal) n++; return n; },
  ],
  'evidence-process': [
    (q) => { const { n, g } = q.data; let first = 0, both = 0; for (const x of g) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && i < x) { first++; if (j < x) both++; } return both / first; },
    (q) => { const d = q.data; if (d.fam === 'court') { const chance = (d.N - 1) / d.M, post = 1 / (1 + chance); return firstWrong(q, (name) => ({ chance, matches: chance + 1, post, pMatchInnocent: 1 / d.M, pInnocentGivenMatch: 1 - post, repeatFactor: 1 })[name], 1e-6); } const post = count(1 / d.k, d.s / 100, d.f / 100, '+'), ev = d.s / 100 / d.k + (d.f / 100) * (1 - 1 / d.k); return firstWrong(q, (name) => ({ priorOdds: 1 / (d.k - 1), bf: d.s / d.f, post, wrongGivenPositive: 1 - post, evidence: ev })[name], 1e-6); },
  ],
  'bayes-derivations': [(q) => { const d = q.data, last = numsIn(q.claim).at(-1); return ordered(q, d.t === 'bayes' ? Math.abs(last - count(d.p, d.s, d.f, '+')) < 6e-4 : d.t === 'odds' ? close(last, (() => { const p = count(1 / d.k, d.s / 100, d.f / 100, '+'); return p / (1 - p); })(), 1e-9) : close(d.after, (d.b[0] * d.b[1]) / (d.k - 1)) && close(last, d.after)); }],
  'posterior-curve': [(q) => { const [x1, y1] = q.show.plot.points[0], bf = y1 / (1 - y1) / (x1 / (1 - x1)), x2 = q.data.x2; assert.ok(x2 > q.show.plot.x[1]); for (const [x, y] of q.show.plot.curves[0]) assert.ok(Math.abs(y - (q.data.bf * x) / (q.data.bf * x + 1 - x)) < 1e-4); return { v: (bf * x2) / (bf * x2 + 1 - x2), abs: 0.01 }; }],
};
