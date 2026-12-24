// Chapter 36. Families are closed by brute force; laws with a lump are integrated on a fine grid.
import { assert, range, add, tuples, ordered, plain } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const letters = (flags) => flags.map((t, i) => (t ? 'ABCDE'[i] : '')).join('');
const bits = (s) => s.reduce((m, x) => m | (1 << (x - 1)), 0);
/** The smallest family of bit sets with complements and unions. */
const closure = (sets, full) => { const f = new Set([0, full, ...sets]); for (let grew = true; grew;) { grew = false; for (const x of [...f]) for (const y of [...f]) for (const z of [full & ~x, x | y]) if (!f.has(z)) { f.add(z); grew = true; } } return f; };

const heads = (w) => w.split('H').length - 1;
const coin = { 'the number of heads': heads, 'whether the first is heads': (w) => w[0], 'whether the last is heads': (w) => w.slice(-1), 'the first two results': (w) => w.slice(0, 2), 'whether all are the same': (w) => /^(H+|T+)$/.test(w), 'how often the result changes from one toss to the next': (w) => w.replace(/(.)\1*/g, '$1').length, 'whether the number of heads is even': (w) => heads(w) % 2, 'the number of heads minus the number of tails': (w) => heads(w) - (w.length - heads(w)), 'whether there is a head at all': (w) => /H/.test(w), 'whether the first and last agree': (w) => w[0] === w.slice(-1), 'the number of heads in the first two tosses': (w) => heads(w.slice(0, 2)), 'when the first head comes, if ever': (w) => w.search('H') };
const dice = { 'the sum': (x, y) => x + y, 'the first number': (x) => x, 'the first number minus the second': (x, y) => x - y, 'the larger number': (x, y) => (x > y ? x : y), 'the smaller number': (x, y) => (x > y ? y : x), 'the product': (x, y) => x * y, 'whether the two are equal': (x, y) => x === y, 'whether the sum is even': (x, y) => (x + y) % 2, 'how far apart the numbers are': (x, y) => Math.abs(x - y), 'whether the product is even': (x, y) => (x * y) % 2, 'both numbers, but not which die showed which': (x, y) => [x, y].sort().join(), 'whether there is a 1': (x, y) => [x, y].includes(1) };

/** P(X <= t) or P(X < t) for a lump w at c and the rest uniform on (0, L). */
const below = (t, open, { w, c, L }) => (open ? t > c : t >= c) * w + (1 - w) * Math.min(1, Math.max(0, t / L));

const TRUE = [/^P\(U = [\d.]+\) = 0$/, /^U is irrational with/, /^If P\(A_n\) = 1 for n/, /^If P\(X = Y\) = 1, then/, /^With probability 1, some digit/, /finitely|is rolled \d+ times/, /^The first \d+ decimals/, /^There are \d+ events with/];
/** Rows where the numbers decide; null for the others. */
const numeric = (t) => {
  const n = (t.match(/\d+(\.\d+)?/g) ?? []).map(Number); if (/decimals of U are all \d with/.test(t)) return 10 ** -n[0] / 10 ** -n.at(-1) === 1 || Math.abs(n[0] - n.at(-1)) < 1e-9;
  if (/surely all happen/.test(t)) return add(range(1, n[0]).map(() => 1 - n[1])) <= 1 - n[2] + 1e-9; if (/^P\([\d.]+ < U < /.test(t)) return Math.abs(n[1] - n[0] - n[2]) < 1e-9 && Math.abs(n[4] - n[3] - n[5]) < 1e-9; return null;
};
const FALSE = [/^U = [\d.]+ is impossible/, /for all x at once/, /for every x, then P\(X = Y\)/, /holds for every result/, /not in the sample space/, /can change the mean/, /every infinite set/];

export default {
  'what-you-can-tell': [
    (q) => { const { n, fams } = q.data, full = 2 ** n - 1; return q.answer === letters(fams.map((f) => { const s = f.map(bits); return s.includes(full) && closure(s, full).size === new Set(s).size; })); },
    (q) => { const { coin: c, n, a, b, x, y } = q.data, F = c ? coin : dice, all = c ? tuples(['H', 'T'], n).map((w) => [w.join('')]) : range(1, a).flatMap((i) => range(1, b).map((j) => [i, j])); const count = (...k) => new Set(all.map((w) => k.map((f) => F[f](...w)).join('|'))).size; return q.ask.includes(`only this: ${x}.`) && q.answer === letters(y.map((f) => count(x, f) === count(x))); },
    (q) => { const { n, A, B, kind } = q.data, full = 2 ** n - 1, fa = closure(A.map(bits), full), fb = closure(B.map(bits), full), both = [...fa].filter((s) => fb.has(s)); return q.answer === [closure([...A, ...B].map(bits), full).size, both.length, new Set([...fa, ...fb]).size][kind]; },
    (q) => { const { version } = q.data; return q.bad === [-1, 2, 2, 2, 1][version] && (q.bad < 0 || [null, /sum of zeros/, /tend to the length of the empty/, /so is their union/, /leaves no length/][version].test(q.lines[q.bad])); },
  ],
  'sizes-and-limits': [
    null,
    (q) => q.answer === letters(q.show.table.rows.map((row) => { const t = plain(row[1]).replace(/\$/g, '').trim(), sum = numeric(t); if (sum !== null) return sum; const yes = TRUE.some((e) => e.test(t)), no = FALSE.some((e) => e.test(t)); assert.ok(yes !== no, t); return yes; })),
    (q) => { const { w, L, kind, t } = q.data, F = (s) => w + ((1 - w) * s) / L, m = 4000, sum = (f) => (add(range(0, m - 1).map((i) => f(((i + 0.5) * L) / m))) * L) / m; const x = [() => w * w, () => sum((s) => (1 - F(s)) ** 2), () => sum((s) => 1 - F(s) ** 2), () => w / F(t)][kind](); return ok(frac(q), x, 1e-5 * L + 1e-9); },
    (q) => ordered(q, q.lines.length === (/square root|sqrt/.test(q.claim) ? 4 : 5)),
  ],
};
