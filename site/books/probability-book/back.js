// Calculations of the first version, as levels beside those that came later: skill id -> [rating, seconds, maker].
import { int, pick, choose, fact, gcd, lcm, shuffle, sample, round, frac, texMatrix } from '../kit.js';
import { Q, q, add, mul, sub, div, pow, sum, val, T, range, tidy, num, dp, nums, exact, fraction, choice, phiTable, upper, chance, split, weighted, co, par, pr, red, row, times, plural, cent, list, either, cap, names, neat, sig, fig } from './tools.js';

const winChance = (a, b, p) => sum(range(a, a + b - 1).map((k) => mul(choose(a + b - 1, k), pow(p, k), pow(sub(1, p), a + b - 1 - k))));
const LET = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'K', 'M', 'N', 'P', 'R', 'S', 'T', 'X'];
const letters = (r, sizes) => { const names = sample(r, LET, sizes.length).sort(); return [names, names.flatMap((n, i) => Array(sizes[i]).fill(n))]; };
const MODELS = {
  bin: (r) => { const n = int(r, 4, 40), p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10]), P = `$${T(p)}$`; return { say: pick(r, [`${n} seeds are planted. Each grows with probability ${P}, independently. X is the number that grow.`, `Each of ${n} servers fails with probability ${P} tonight, independently. X is the number that fail.`, `A guesser answers ${n} questions, each right with probability ${P}, independently. X is the number right.`]), name: `binomial with $n = ${n}$, $p = ${T(p)}$`, p, v: mul(n, p, sub(1, p)), form: '$np(1-p)$', d: { t: 'bin', n, p: val(p) } }; },
  geo: (r) => { const p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10, 12]), P = `$${T(p)}$`; return { say: pick(r, [`A player keeps taking shots, each scoring with probability ${P} independently, and stops at the first score. X is the number of shots taken.`, `A key works with probability ${P} on each try, independently. X is the number of tries until it works, counting that one.`]), name: `geometric with $p = ${T(p)}$`, p, v: div(sub(1, p), mul(p, p)), form: '$(1-p)/p^2$', d: { t: 'neg', k: 1, p: val(p) } }; },
  neg: (r) => { const p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10]), k = int(r, 2, 9), P = `$${T(p)}$`; return { say: pick(r, [`A sampler tests items one at a time. Each is faulty with probability ${P}, independently. It stops at faulty item number ${k}. X is the number tested.`, `A shop needs ${k} sales. Each caller buys with probability ${P}, independently. X is the number of callers up to and including the last sale needed.`, `A message has ${k} packets, sent one at a time. Each attempt gets through with probability ${P}, independently, and a lost packet is sent again. X is the total number of attempts.`]), name: `negative binomial with $r = ${k}$, $p = ${T(p)}$`, p, v: div(mul(k, sub(1, p)), mul(p, p)), form: '$r(1-p)/p^2$', d: { t: 'neg', k, p: val(p) } }; },
  hyp: (r) => { const N = int(r, 6, 24), K = int(r, 2, N - 2), n = int(r, 2, Math.min(6, N - 2)), p = Q(K, N); return { say: pick(r, [`A crate holds ${N} bulbs, ${K} of them broken. ${n} are taken out together at random. X is the number of broken ones among them.`, `${K} of the ${N} people in a club play chess. A committee of ${n} is drawn by lot. X is the number of chess players on it.`]), name: `hypergeometric with $N = ${N}$, $K = ${K}$, $n = ${n}$`, p, v: mul(n, p, sub(1, p), Q(N - n, N - 1)), form: '$np(1-p)\\frac{N-n}{N-1}$', d: { t: 'hyp', N, K, n } }; },
};
const polyArea = (c, a, b, k = 0) => sum(c.map((x, i) => mul(x, Q(1, i + k + 1), sub(pow(b, i + k + 1), pow(a, i + k + 1)))));
const shape = (r) => weighted(r, [2, 1, 4, 2, 2, 4], [
  () => { const b = int(r, 2, 6); return [`x(${b} - x)`, [0, b, -1], b]; },
  () => { const b = int(r, 2, 5); return [`${b * b} - x^2`, [b * b, 0, -1], b]; },
  () => { const b = int(r, 1, 6), k = int(r, 1, 9), p = int(r, 1, 4); return gcd(k, p) > 1 ? null : [`${p === 1 ? '' : p}x + ${k}`, [k, p], b]; },
  () => { const b = int(r, 1, 4), k = int(r, 1, 3); return [`x${k > 1 ? `^${k}` : ''}(${b} - x)`, [...Array(k).fill(0), b, -1], b]; },
  () => { const b = int(r, 1, 4), k = int(r, 1, 6); return [`x^2 + ${k === 1 ? '' : k}x`, [0, k, 1], b]; },
  () => { const b = int(r, 1, 3), k = int(r, 1, 9), p = int(r, 1, 3); return gcd(k, p) > 1 ? null : [`${p === 1 ? '' : p}x^2 + ${k}`, [k, 0, p], b]; },
]);
const stationary = (P) => { const n = P.length; return solve(range(0, n - 1).map((j) => (j === n - 1 ? Array(n).fill(1) : range(0, n - 1).map((i) => sub(P[i][j], i === j ? 1 : 0)))), range(0, n - 1).map((j) => (j === n - 1 ? 1 : 0))); };
const row10 = (r, n) => { const w = split(r, 10 + n, n).map((x) => x - 1); return w; };
const chainShow = (P) => ({ table: { head: ['from \\ to', ...P.map((_, i) => String(i + 1))], rows: P.map((row, i) => [i + 1, ...row]) } });
const chain3 = (r) => [0, 1, 2].map(() => row10(r, 3));
const DYADIC = [[1, 1, 1, 1], [1, 2, 3, 3], [1, 2, 3, 4, 4], [2, 2, 2, 3, 3], [1, 3, 3, 3, 3], [2, 2, 3, 3, 3, 3], [1, 2, 4, 4, 4, 4], [2, 2, 2, 4, 4, 4, 4], [1, 3, 3, 3, 4, 4], [2, 2, 3, 3, 3, 4, 4], [1, 2, 3, 5, 5, 5, 5], [2, 3, 3, 3, 3, 3, 3]].slice(1);
function solve(A, b) {
  const n = b.length, M = A.map((row, i) => [...row.map(q), q(b[i])]);
  for (let c = 0; c < n; c++) { const p = range(c, n - 1).find((i) => M[i][c][0]); if (p === undefined) return null; [M[c], M[p]] = [M[p], M[c]]; const k = M[c][c]; M[c] = M[c].map((x) => div(x, k)); for (let i = 0; i < n; i++) if (i !== c && M[i][c][0]) { const f = M[i][c]; M[i] = M[i].map((x, j) => sub(x, mul(f, M[c][j]))); } }
  return M.map((row) => row[n]);
}
function classesOf(out) {
  const n = out.length, reach = out.map((_, i) => { const seen = new Set([i]), todo = [i]; while (todo.length) for (const j of out[todo.pop()]) if (!seen.has(j)) { seen.add(j); todo.push(j); } return seen; });
  const cls = out.map((_, i) => range(0, n - 1).filter((j) => reach[i].has(j) && reach[j].has(i))), closed = out.map((_, i) => cls[i].length === reach[i].size);
  const period = (s) => { const d = Array(n).fill(null); d[s] = 0; const todo = [s]; let g = 0; while (todo.length) { const i = todo.pop(); for (const j of out[i]) if (cls[s].includes(j)) { if (d[j] === null) { d[j] = d[i] + 1; todo.push(j); } else g = gcd(g, d[i] + 1 - d[j]); } } return Math.abs(g); };
  return { count: new Set(cls.map(String)).size, cls, closed, period };
}

const BACK = {
  'at-least-one': [
    [1450, 75, (r) => {
    const b = int(r, 5, 60), a = int(r, 1, Math.max(1, Math.floor(b / 3))), t = pick(r, [50, 60, 70, 75, 80, 90, 95, 99]), p = Q(a, b), x = Math.log(1 - t / 100) / Math.log(1 - a / b), n = Math.floor(x) + 1; if (gcd(a, b) > 1 || Math.abs(x - Math.round(x)) < 0.01 || n > 60 || n < 3) return null;
    return num(`Each independent try succeeds with probability $${T(p)}$. What is the smallest number of tries for which the chance of at least one success is above ${cent(t)}?`, n, [
      `No success in $n$ tries has probability $\\left(${T(sub(1, p))}\\right)^n$.`, `We need that below ${cent(100 - t)}.`, `$n > \\dfrac{\\ln ${cent(100 - t)}}{\\ln(${T(sub(1, p))})} \\approx ${x.toFixed(2)}$, so $n = ${n}$`]);
  }],
  ],
  'fair-shares': [
    [1350, 70, (r) => {
    const N = int(r, 3, 9), a = int(r, 1, 4), b = int(r, 1, 4); if (a === b || a > N || b > N) return null; const m = a + b - 1, w = winChance(a, b, [1, 2]), pot = 2 ** m * int(r, 2, 40); if (pot > 2000) return null;
    return num(`Two equal players play rounds until one has won ${N}. Play stops with the first on ${plural(N - a, 'win')} and the second on ${plural(N - b, 'win')}. The pot is £${pot}. What is the first player's fair share, in pounds?`, pot * val(w), [
      `The first needs ${a} more, the second ${b} more, so ${plural(m, 'more round')} always settle it.`, `Play all ${m} regardless: the first wins the pot when they take at least ${a} of them.`, `That happens in ${val(mul(w, 2 ** m))} of the ${2 ** m} equally likely sequences.`, `Share: $${T(w)} \\times ${pot} = ${pot * val(w)}$`], { data: { a, b } });
  }],
  ],
  'dutch-book': [
    [1200, 45, (r) => {
    const k = int(r, 3, 5), S = pick(r, [10, 20, 50, 100]), gap = pick(r, [-1, 1]) * int(r, 1, Math.max(2, S / 10)), cut = split(r, S + gap, k); if (new Set(cut).size < 2) return null;
    return num(`Exactly one of ${k} outcomes will happen. A bookmaker prices a ticket on each, paying £${S} if that outcome happens, at ${list(cut.map((c) => `£${c}`))}. He will buy or sell at these prices. Trading one ticket of each kind, what profit in pounds can you lock in?`, Math.abs(gap), [
      `One full set always pays exactly £${S}.`, `The prices add to £${S + gap}.`, gap > 0 ? `Sell a full set: take £${S + gap} and pay out £${S}, a sure £${gap}.` : `Buy a full set: pay £${S + gap} and collect £${S}, a sure £${-gap}.`]);
  }],
  ],
  'stars-bars': [
    [1300, 60, (r) => {
    const n = int(r, 3, 5), low = Array.from({ length: n }, () => (r() < 0.5 ? 0 : int(r, 1, 4))), k = int(r, 8, 20), left = k - low.reduce((a, b) => a + b, 0); if (left < 3 || !low.some(Boolean) || !low.includes(0)) return null; const ans = choose(left + n - 1, n - 1);
    return num(`How many whole-number solutions does $${range(1, n).map((i) => `x_{${i}}`).join(' + ')} = ${k}$ have with ${list(low.map((l, i) => `$x_{${i + 1}} \\ge ${l}$`))}?`, ans, [`Hand out the minimums first. That uses ${k - left} and leaves ${left}.`, `Share ${left} freely among ${n}: ${left} stars and ${n - 1} bars.`, `$\\binom{${left + n - 1}}{${n - 1}} = ${ans}$`]);
  }],
  ],
  'committees': [
    [1300, 60, (r) => {
    const a = int(r, 4, 12), b = int(r, 4, 12), k = int(r, 4, 6), lo = int(r, 1, 2), least = int(r, 1, 2), hi = k - least; if (lo >= hi || hi - lo > 3) return null; const ways = range(lo, hi).filter((i) => i <= a && k - i <= b), ans = ways.reduce((s, i) => s + choose(a, i) * choose(b, k - i), 0), [x, y] = pick(r, [['doctor', 'nurse'], ['pianist', 'singer'], ['teacher', 'parent'], ['pilot', 'engineer']]);
    return num(`A team of ${k} is chosen from ${a} ${x}s and ${b} ${y}s. It must have at least ${plural(lo, x)} and at least ${plural(least, y)}. How many teams are possible?`, ans, [`Split by the number of ${x}s, from ${lo} to ${hi}.`, ways.map((i) => `$\\binom{${a}}{${i}}\\binom{${b}}{${k - i}} = ${choose(a, i) * choose(b, k - i)}$`).join(', '), `Total: ${ans}`]);
  }],
  ],
  'inclusion-exclusion': [
    [1350, 60, (r) => {
    const g = int(r, 2, 5), a = g * int(r, 2, 6), b = g * int(r, 2, 7), N = 20 * int(r, 15, 100), l = lcm(a, b); if (a >= b || !(b % a)) return null; const A = Math.floor(N / a), B = Math.floor(N / b), C = Math.floor(N / l);
    return num(`How many whole numbers from 1 to ${N} are multiples of ${a} or of ${b} (or both)?`, A + B - C, [`Multiples of ${a}: ${A}. Multiples of ${b}: ${B}.`, `Both means a multiple of the lowest common multiple, ${l}, not of ${a * b}: ${C}.`, `$${A} + ${B} - ${C} = ${A + B - C}$`]);
  }],
  ],
  'event-algebra': [
    [1200, 45, (r) => {
    const [x, y, z, w] = split(r, 100, 4), [ev, ans, how] = pick(r, [['exactly one of A and B happens', x + z, `$P(A \\cup B) - P(A \\cap B)$`], ['A happens but B does not', x, '$P(A) - P(A \\cap B)$'], ['at least one of A and B fails to happen', 100 - y, '$1 - P(A \\cap B)$'], ['B happens or A does not (or both)', 100 - x, '$1 - P(A \\cap B^c)$']]);
    return num(`$P(A) = ${cent(x + y)}$, $P(B) = ${cent(y + z)}$ and $P(\\text{neither}) = ${cent(w)}$. What is the probability that ${ev}?`, ans / 100, [`$P(A \\cup B) = 1 - ${cent(w)} = ${cent(100 - w)}$`, `$P(A \\cap B) = ${cent(x + y)} + ${cent(y + z)} - ${cent(100 - w)} = ${cent(y)}$`, `The event is ${how} $= ${cent(ans)}$`], { data: { atoms: [x, y, z, w] } });
  }],
  ],
  'probability-bounds': [
    [1350, 55, (r) => {
    const a = int(r, 8, 95), b = int(r, 8, 95); if (a === b) return null; const lo = Math.max(0, a + b - 100), hi = Math.min(a, b), or = r() < 0.4;
    return nums(`All you know is $P(A) = ${cent(a)}$ and $P(B) = ${cent(b)}$. What are the smallest and largest values that $P(A ${or ? '\\cup' : '\\cap'} B)$ could take?`, or ? [['Smallest', Math.max(a, b) / 100], ['Largest', Math.min(100, a + b) / 100]] : [['Smallest', lo / 100], ['Largest', hi / 100]], [
      `$P(A \\cap B) = P(A) + P(B) - P(A \\cup B)$, and the union is at most 1.`, `So the overlap is at least $${cent(a)} + ${cent(b)} - 1$ or 0, whichever is larger: ${cent(lo)}.`, `It is at most the smaller event, ${cent(hi)}, when one sits inside the other.`, ...(or ? [`The union is ${cent(a + b)} less the overlap: from ${cent(a + b - hi)} to ${cent(a + b - lo)}.`] : [])]);
  }],
  ],
  'conditioning': [
    [1700, 110, (r) => {
    const p = chance(r, [2, 3, 4, 5, 6, 7, 8]), k = int(r, 2, 15), m = Q(1, k), both = mul(p, p, sub(1, pow(sub(1, m), 2))), seen = sub(1, pow(sub(1, mul(p, m)), 2)), ans = div(both, seen), [w, x] = pick(r, [['red', 'chipped'], ['gold', 'scratched'], ['white', 'cracked'], ['silver', 'dented'], ['blue', 'marked'], ['large', 'striped'], ['wooden', 'split'], ['round', 'spotted']]);
    return fraction(`Two counters are made independently. Each is ${w} with probability $${T(p)}$ and, separately, ${x} with probability $${T(m)}$. You learn only that at least one of them is both ${w} and ${x}. What is the probability that both are ${w}?`, ans, [
      `One counter is ${w} and ${x} with probability $${T(mul(p, m))}$. At least one of two: $1 - \\left(${T(sub(1, mul(p, m)))}\\right)^2 = ${T(seen)}$`, `Both ${w} with at least one ${x}: $${T(mul(p, p))} \\times \\left(1 - \\left(${T(sub(1, m))}\\right)^2\\right) = ${T(both)}$`, `Divide: $${T(ans)}$`], { data: { p: val(p), m: 1 / k } });
  }],
  ],
  'total-probability': [
    [1350, 65, (r) => {
    const a = int(r, 1, 7), b = int(r, 1, 7), c = int(r, 1, 7), d = int(r, 1, 7), p = Q(a, a + b), ans = add(mul(p, Q(c + 1, c + d + 1)), mul(sub(1, p), Q(c, c + d + 1)));
    return fraction(`Bag 1 holds ${a} red and ${b} white ball${b === 1 ? '' : 's'}. Bag 2 holds ${c} red and ${d} white. A ball is moved at random from bag 1 to bag 2, unseen. Then a ball is drawn from bag 2. What is the probability that it is red?`, ans, [`A red ball was moved with probability $${T(p)}$. Then bag 2 is ${c + 1} red out of ${c + d + 1}.`, `Otherwise bag 2 is ${c} red out of ${c + d + 1}.`, `$${T(p)} \\times \\frac{${c + 1}}{${c + d + 1}} + ${T(sub(1, p))} \\times \\frac{${c}}{${c + d + 1}} = ${T(ans)}$`]);
  }],
  ],
  'independence': [
    [1400, 55, (r) => {
    const a = pick(r, [10, 20, 25, 30, 40, 50, 60, 70, 75, 80]), b = int(r, 5, 95), kind = int(r, 0, 2), u = a * 100 + b * 100 - a * b; if (a === b) return null; const given = [`$P(A \\cup B) = ${round(u / 1e4, 4)}$`, `the probability that A happens and B does not is ${round((a * (100 - b)) / 1e4, 4)}`, `the probability that exactly one of them happens is ${round((a * (100 - b) + b * (100 - a)) / 1e4, 4)}`][kind]; if (kind === 2 && a === 50) return null;
    return num(`A and B are independent. $P(A) = ${cent(a)}$, and ${given}. What is $P(B)$?`, b / 100, [`Write $x = P(B)$. Independence gives $P(A \\cap B) = ${cent(a)}x$.`, [`$${cent(a)} + x - ${cent(a)}x = ${round(u / 1e4, 4)}$, so $${cent(100 - a)}x = ${round(u / 1e4 - a / 100, 4)}$`, `$${cent(a)}(1 - x) = ${round((a * (100 - b)) / 1e4, 4)}$`, `$${cent(a)}(1 - x) + ${cent(100 - a)}x = ${round((a * (100 - b) + b * (100 - a)) / 1e4, 4)}$`][kind], `$x = ${cent(b)}$`], { data: { a, kind } });
  }],
  ],
  'bayes': [
    [1300, 65, (r) => {
    const w = split(r, 20, 3).map((x) => x * 5), d = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)], i = int(r, 0, 2), tot = w.reduce((s, x, j) => s + x * d[j], 0); if (new Set(d).size < 2) return null; const ans = Q(w[i] * d[i], tot), n = ['A', 'B', 'C'];
    return fraction(`Machines A, B and C make ${w[0]}%, ${w[1]}% and ${w[2]}% of a factory's parts. ${d[0]}%, ${d[1]}% and ${d[2]}% of what they make, in that order, is faulty. A part picked at random is faulty. What is the probability that machine ${n[i]} made it?`, ans, [
      `Picture 10000 parts. Faulty ones: ${w.map((x, j) => `${x * d[j]} from ${n[j]}`).join(', ')}.`, `That is ${tot} faulty parts in all.`, `From ${n[i]}: $\\frac{${w[i] * d[i]}}{${tot}} = ${T(ans)}$`]);
  }],
  ],
  'monty-hall': [
    [1550, 90, (r) => {
    const w = split(r, int(r, 8, 24), 3), [a, b, c] = w; if (a === b && b === c) return null; const two = r() < 0.5, ans = two ? Q(2 * b, 2 * b + a) : Q(a, 2 * b + a);
    return fraction(`A prize is behind door 1, 2 or 3, with chances in the ratio ${a} : ${b} : ${c}. You pick door 1. The host knows where it is and always opens another door with no prize, tossing a fair coin if he has a choice. He opens door 3. What is the probability that the prize is behind door ${two ? 2 : 1}?`, ans, [
      'If the prize is behind 1, he opens 3 with probability a half. If behind 2, he must open 3. If behind 3, he never does.', `Weights after seeing door 3: $${a} \\times \\frac{1}{2} = ${T(Q(a, 2))}$ for door 1 and ${b} for door 2.`, `$${T(two ? Q(b) : Q(a, 2))} \\div \\left(${b} + ${T(Q(a, 2))}\\right) = ${T(ans)}$`]);
  }],
  ],
  'reading-cdf': [
    [1200, 45, (r) => {
    const xs = sample(r, range(-3, 9), 5).sort((a, b) => a - b), w = split(r, 20, 5).map((x) => x * 5), F = w.map((_, i) => w.slice(0, i + 1).reduce((a, b) => a + b)), i = int(r, 0, 2), j = int(r, i + 1, 4), lo = r() < 0.5, hi = r() < 0.5, ans = w.reduce((s, x, k) => s + ((lo ? k >= i : k > i) && (hi ? k <= j : k < j) ? x : 0), 0); if (!ans) return null;
    return num(`X takes only the values in the table, which gives its cumulative distribution function. What is $P(${xs[i]} ${lo ? '\\le' : '<'} X ${hi ? '\\le' : '<'} ${xs[j]})$?`, ans / 100, [`The jumps of $F$ are the point masses: ${xs.map((x, k) => `$P(X = ${x}) = ${cent(w[k])}$`).join(', ')}.`, `Keep the values from ${xs[i]} to ${xs[j]}, ${lo ? 'including' : 'leaving out'} ${xs[i]} and ${hi ? 'including' : 'leaving out'} ${xs[j]}.`, `Total: ${cent(ans)}`], { show: { table: { head: ['$x$', '$F(x)$'], rows: xs.map((x, k) => [x, cent(F[k])]) } } });
  }],
  ],
  'which-model': [
    [1400, 65, (r) => { const m = MODELS[pick(r, ['bin', 'bin', 'neg', 'neg', 'hyp', 'hyp', 'hyp', 'geo'])](r); return exact(`${m.say} What is the variance of X?`, m.v, [`X is ${m.name}.`, `Its variance is ${m.form}.`, `$${T(m.v)}$`], { data: m.d }); }],
  ],
  'discrete-links': [
    [1450, 65, (r) => {
    const n = int(r, 5, 20), k = int(r, 1, n - 1), c = int(r, 2, 6), up = r() < 0.5, ratio = up ? Q(c) : Q(1, c), ans = div(mul(ratio, k), add(n - k + 1, mul(ratio, k)));
    return fraction(`X is binomial with $n = ${n}$ trials. It is ${c} times as likely to be ${up ? k : k - 1} as to be ${up ? k - 1 : k}. What is the success probability $p$?`, ans, [`$\\dfrac{P(X = ${k})}{P(X = ${k - 1})} = \\dfrac{${n - k + 1}}{${k}} \\cdot \\dfrac{p}{1 - p}$, because most of the factorials cancel.`, `Set it to $${T(ratio)}$: $\\dfrac{p}{1-p} = ${T(div(mul(ratio, k), n - k + 1))}$`, `$p = ${T(ans)}$`], { data: { n, k, ratio: val(ratio) } });
  }],
  ],
  'poisson-counts': [
    [1300, 55, (r) => {
    const per = pick(r, [150, 200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000, 1500, 2000]), lam = int(r, 2, 9), k = int(r, 1, 3), n = per * lam, c = sum(range(0, k).map((i) => Q(lam ** i, fact(i)))), [thing, bad] = pick(r, [['chips', 'fails'], ['letters', 'goes astray'], ['bottles', 'leaks'], ['screws', 'is bent'], ['tickets', 'is misprinted']]);
    return exact(`One in ${per} ${thing} ${bad}, independently. In a batch of ${n}, use the Poisson approximation: the probability of at most ${k} is $c\\,e^{-${lam}}$. What is $c$?`, c, [`$\\lambda = ${n} \\times \\frac{1}{${per}} = ${lam}$`, `$c = ${range(0, k).map((i) => (i ? `\\frac{${lam}^{${i}}}{${i}!}` : '1')).join(' + ')}$`, `$= ${T(c)}$`], { data: { lam, k } });
  }],
  ],
  'indicators': [
    [1450, 75, (r) => weighted(r, [6, 1, 4, 6], [
    () => { const a = int(r, 3, 40), b = int(r, 3, 40), x = add(1, Q(2 * a * b, a + b)); return exact(`${a} red and ${b} black cards are shuffled and laid in a row. A run is a longest stretch of one colour, so RRBR has 3 runs. What is the expected number of runs?`, x, [`Runs = 1 + the number of neighbours that differ. There are ${a + b - 1} neighbouring pairs.`, `Any given pair differs with probability $\\frac{2 \\cdot ${a} \\cdot ${b}}{${a + b} \\cdot ${a + b - 1}}$.`, `The pairs are not independent, but means still add: $1 + \\frac{${2 * a * b}}{${a + b}} = ${T(x)}$`], { data: { t: 'runs', a, b } }); },
    () => { const n = int(r, 3, 6), m = int(r, 2, 8), x = mul(m, pow(Q(m - 1, m), n)); return exact(`${n} parcels are each sent to one of ${m} depots at random, independently. What is the expected number of depots that get none?`, x, [`One depot is missed by all ${n} with probability $\\left(${T(Q(m - 1, m))}\\right)^{${n}}$.`, `Add over ${m} depots: $${m} \\times ${T(pow(Q(m - 1, m), n))} = ${T(x)}$`], { data: { t: 'empty', n, m } }); },
    () => { const n = int(r, 8, 60), k = int(r, 2, 6), x = Q(k * (n - k), n); return exact(`${k} of the ${n} seats in a row are chosen at random to be painted. What is the expected number of painted seats whose right-hand neighbour exists and is not painted?`, x, [`Each of the ${n - 1} neighbouring pairs is (painted, not painted) with probability $\\frac{${k}}{${n}} \\cdot \\frac{${n - k}}{${n - 1}}$.`, `Add them: $\\frac{${k} \\cdot ${n - k}}{${n}} = ${T(x)}$`], { data: { t: 'seats', n, k } }); },
    () => { const c = int(r, 4, 40), k = int(r, 2, 2 * c - 1), x = mul(c, Q(choose(k, 2) * 2, 2 * c * (2 * c - 1))); return exact(`${2 * c} socks make ${c} different pairs. ${k} socks are pulled out at random. What is the expected number of complete pairs among them?`, x, [`A given pair is out with probability $\\frac{${k}}{${2 * c}} \\cdot \\frac{${k - 1}}{${2 * c - 1}}$.`, `There are ${c} pairs, so multiply: $${T(x)}$`], { data: { t: 'socks', c, k } }); },
  ])],
  ],
  'waiting-sums': [
    [1650, 95, (r) => {
    const n = int(r, 4, 20), i = int(r, 0, n - 2), j = int(r, i + 2, Math.min(n, i + 4)), dud = pick(r, [null, [1, 3], [1, 4], [1, 5], [1, 2], [2, 5]]), scale = dud ? div(1, sub(1, dud)) : Q(1), x = mul(n, scale, sum(range(n - j + 1, n - i).map((k) => Q(1, k))));
    return exact(`A set has ${n} different cards. Each pack ${dud ? `is empty with probability $${T(dud)}$, and otherwise holds one card, equally likely to be any of them` : 'holds one card, equally likely to be any of them'}. You have ${i === 1 ? '1 card' : `${i || 'no'}${i ? ' different' : ''} cards`} already. What is the expected number of further packs until you have ${j} different ones?`, x, [
      `With $m$ held, a pack is new with probability $${dud ? `${T(sub(1, dud))} \\times ` : ''}\\frac{${n} - m}{${n}}$, so the wait is geometric.`, `Add the mean waits for $m = ${i}$ to ${j - 1}.`, `$${dud ? `${T(scale)} \\times ` : ''}${n}\\left(${range(n - j + 1, n - i).reverse().map((k) => `\\frac{1}{${k}}`).join(' + ')}\\right) = ${T(x)}$`], { data: { n, i, j, ok: 1 / val(scale) } });
  }],
  ],
  'higher-moments': [
    [1500, 80, (r) => {
    const xs = sample(r, range(-3, 5), 3).sort((a, b) => a - b), w = split(r, 10, 3), M = [1, 2, 3].map((k) => tidy(xs.reduce((s, x, i) => s + (w[i] * x ** k) / 10, 0))), ans = tidy(M[2] - 3 * M[0] * M[1] + 2 * M[0] ** 3); if (!M[0] || Math.abs(ans) < 0.01) return null;
    return num(`$E[X] = ${M[0]}$, $E[X^2] = ${M[1]}$ and $E[X^3] = ${M[2]}$. What is the third central moment $E[(X - \\mu)^3]$, whose sign gives the direction of the skew? Give 2 decimal places.`, ans, [`Expand: $E[X^3] - 3\\mu E[X^2] + 3\\mu^2 E[X] - \\mu^3 = E[X^3] - 3\\mu E[X^2] + 2\\mu^3$.`, `$${M[2]} - ${par(tidy(3 * M[0] * M[1]))} + ${par(tidy(2 * M[0] ** 3))} = ${ans}$`, ans > 0 ? 'Positive, so the longer tail is on the right.' : 'Negative, so the longer tail is on the left.'], { near: 0.011 });
  }],
  ],
  'densities': [
    [1350, 70, (r) => {
    const f = shape(r); if (!f) return null; const [s, c, b] = f, den = pick(r, [2, 3, 4, 5]), t = Q(int(r, 1, b * den - 1), den), all = polyArea(c, 0, b), low = polyArea(c, 0, t), up = r() < 0.5, ans = up ? div(sub(all, low), all) : div(low, all);
    return fraction(`X has density $f(x) = c\\,(${s})$ for $0 \\le x \\le ${b}$, and 0 elsewhere. What is $P(X ${up ? '>' : '\\le'} ${T(t)})$?`, ans, [`$\\int_0^{${b}} (${s})\\,dx = ${T(all)}$, so $c = ${T(div(1, all))}$.`, `$\\int_0^{${T(t)}} (${s})\\,dx = ${T(low)}$`, up ? `$P(X \\le ${T(t)}) = ${T(div(low, all))}$, and the rest is $${T(ans)}$.` : `Multiply by $c$: $${T(ans)}$`]);
  }],
  ],
  'exponentials': [
    [1350, 55, (r) => {
    const s = int(r, 2, 9) / 10, j = int(r, 1, 3), i = int(r, 1, 4), u = int(r, 2, 12), old = int(r, 3, 60), given = tidy(s ** j); if (i === j) return null; const [what, unit] = pick(r, [['A component has an exponential lifetime', 'hours'], ['The wait for a call is exponential', 'minutes'], ['The gap between faults is exponential', 'days'], ['The wait for the next customer is exponential', 'minutes']]);
    return dp(`${what}. The probability that it lasts longer than ${j * u} ${unit} is ${given}. It has already lasted ${old} ${unit}. What is the probability that it lasts at least ${i * u} ${unit} more?`, s ** i, 3, ['The exponential has no memory: the time already gone does not matter.', `$P(T > t) = e^{-\\lambda t}$, so $e^{-${j * u}\\lambda} = ${given}$${j > 1 ? ` and $e^{-${u}\\lambda} = ${s}$` : ''}.`, `$P(T > ${i * u}) = ${i === 1 ? '' : `${s}^{${i}} = `}${tidy(s ** i)}$`]);
  }],
  ],
  'gamma-beta': [
    [1400, 60, (r) => {
    if (r() < 0.5) { const a = int(r, 1, 40), b = pick(r, [0.5, 1, 2, 4, 5, 10, 0.2, 0.25]); return nums(`X has a gamma distribution with mean ${tidy(a / b)} and variance ${tidy(a / b / b)}. What are its shape $\\alpha$ and rate $\\beta$?`, [['Shape α', a], ['Rate β', b]], ['The mean is $\\alpha/\\beta$ and the variance $\\alpha/\\beta^2$.', `Mean over variance gives $\\beta = ${b}$.`, `$\\alpha = ${tidy(a / b)} \\times ${b} = ${a}$`]); }
    const a = int(r, 1, 24), b = int(r, 1, 24), n = a + b, m = Q(a, n), v = Q(a * b, n * n * (n + 1)); return nums(`X has a beta distribution with mean $${T(m)}$ and variance $${T(v)}$. What are its parameters $\\alpha$ and $\\beta$?`, [['α', a], ['β', b]], ['With $m = \\alpha/(\\alpha + \\beta)$, the variance is $m(1 - m)/(\\alpha + \\beta + 1)$.', `$${T(mul(m, sub(1, m)))} \\div ${T(v)} = ${n + 1}$, so $\\alpha + \\beta = ${n}$.`, `$\\alpha = ${T(m)} \\times ${n} = ${a}$ and $\\beta = ${b}$`]);
  }],
  ],
  'correlation': [
    [1400, 80, (r) => {
    const n = 5, p = shuffle(r, range(1, n)), a = int(r, 1, 20), b = pick(r, [1, 2, 3, 5, 10]), c = int(r, 1, 20), e = pick(r, [1, 2, 3, 5, 10]), d2 = p.reduce((s, y, i) => s + (y - i - 1) ** 2, 0), ans = tidy(1 - (6 * d2) / (n * (n * n - 1))), rows = shuffle(r, p.map((y, i) => [a + b * (i + 1), c + e * y]));
    return num('What is the sample correlation of the five pairs in the table?', ans, [`Means: ${a + 3 * b} and ${c + 3 * e}.`, `Measure x in steps of ${b} and y in steps of ${e} from the mean. Correlation ignores scale and shift, so both columns become -2 to 2.`, `Each then has squares adding to 10, and the products add to ${tidy(10 * ans)}.`, `$r = ${tidy(10 * ans)} \\div 10 = ${ans}$`], { show: { table: { head: ['x', 'y'], rows } } });
  }],
  ],
  'total-variance': [
    [1450, 70, (r) => {
    const m = int(r, 2, 12), v = int(r, 1, 16), k = pick(r, ['pois', 'dice', 'given']), n = int(r, 2, 12), s = pick(r, [6, 8, 10, 12]), [say, en, vn] = { pois: [`The number of claims in a week is Poisson with mean ${n}`, Q(n), Q(n)], dice: [`The number of claims in a week is equally likely to be anything from 1 to ${s}`, Q(s + 1, 2), Q(s * s - 1, 12)], given: [`The number of claims in a week has mean ${n} and variance ${v + 1}`, Q(n), Q(v + 1)] }[k], V = add(mul(en, v), mul(m * m, vn)); if (Math.abs(val(V) * 100 - Math.round(val(V) * 100)) > 1e-9) return null;
    return nums(`${say}. Each claim has mean ${m} and variance ${v}, and claims are independent of each other and of their number. What are the mean and variance of the week's total?`, [['Mean', val(en) * m], ['Variance', val(V)]], [`Given $N$ claims the total has mean $${m}N$ and variance $${co(v)}N$.`, `Mean: $${m} \\times ${tidy(val(en))} = ${tidy(m * val(en))}$`, `Variance: average of the variances plus variance of the averages, $${co(v)}E[N] + ${m * m}\\operatorname{Var}(N)$.`, `$${tidy(v * val(en))} + ${tidy(m * m * val(vn))} = ${tidy(val(V))}$`], { data: { en: val(en), vn: val(vn), m, v } });
  }],
  ],
  'first-step': [
    [1550, 85, (r) => {
    const w = split(r, 10, 3), t = [int(r, 1, 9), int(r, 2, 9), int(r, 2, 9)], x = Q(w[0] * t[0] + w[1] * t[1] + w[2] * t[2], w[0]);
    return exact(`A mouse in a maze picks door A, B or C with probabilities ${w.map((x) => x / 10).join(', ')}, the same every time. A leads out after ${plural(t[0], 'minute')}. B and C bring it back to the start after ${t[1]} and ${t[2]} minutes. What is the expected time, in minutes, until it gets out?`, x, ['Condition on the first door. Let $m$ be the expected time.', `$m = ${w[0] / 10} \\times ${t[0]} + ${w[1] / 10}(${t[1]} + m) + ${w[2] / 10}(${t[2]} + m)$`, `$${w[0] / 10}m = ${tidy((w[0] * t[0] + w[1] * t[1] + w[2] * t[2]) / 10)}$`, `$m = ${T(x)}$`]);
  }],
  ],
  'change-of-variable': [
    [1500, 75, (r) => {
    const n = int(r, 1, 6), d = int(r, 2, 12), t = Q(int(r, 1, d - 1), d), kind = pick(r, [0, 0, 1, 2, 2, 2, 2]), m = int(r, 2, 5), a = int(r, 2, 12), b = int(r, 1, 30); if (kind === 0 && n === m) return null;
    const [g, y, ans, how] = [[`X^${m}`, pow(t, m), mul(Q(n, m), pow(t, n - m)), `$|g'(x)| = ${T(mul(m, pow(t, m - 1)))}$`], ['1/X', div(1, t), mul(n, pow(t, n + 1)), `$|g'(x)| = 1/x^2 = ${T(pow(t, -2))}$`], [`${b} - ${a}X`, sub(b, mul(a, t)), mul(Q(n, a), pow(t, n - 1)), `$|g'(x)| = ${a}$. The slope is negative, but a density is not.`]][kind];
    return exact(`X has density $f(x) = ${n === 1 ? '1' : `${n}x${n > 2 ? `^{${n - 1}}` : ''}`}$ on $(0, 1)$. Let $Y = ${g}$. What is the value of the density of Y at $y = ${T(y)}$?`, ans, [`$y = ${T(y)}$ comes from $x = ${T(t)}$ alone, where $f(x) = ${T(mul(n, pow(t, n - 1)))}$.`, `Stretching the axis thins the density: divide by the slope. ${how}`, `$f_Y(${T(y)}) = ${T(ans)}$`], { data: { n, x: val(t), kind, m, a } });
  }],
  ],
  'jacobian': [
    [1700, 95, (r) => {
    const [a, b, c, d] = [int(r, 1, 4), int(r, -4, 4), int(r, -4, 4), int(r, 1, 4)], det = a * d - b * c, k = pick(r, [3, 4, 5]), x = Q(int(r, 1, k - 1), k), y = Q(int(r, 1, k - 1), k), prod = r() < 0.5; if (Math.abs(det) < 2 || !b || !c) return null; const f = prod ? mul(4, x, y) : add(x, y), ans = div(f, Math.abs(det)), term = (p, q) => `${p === 1 ? '' : p}X ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}Y`, u = add(mul(a, x), mul(b, y)), v = add(mul(c, x), mul(d, y));
    return exact(`(X, Y) has joint density $${prod ? '4xy' : 'x + y'}$ on the unit square. Let $U = ${term(a, b)}$ and $V = ${c === 1 ? '' : c === -1 ? '-' : c}X + ${d === 1 ? '' : d}Y$. What is the joint density of (U, V) at $\\left(${T(u)}, ${T(v)}\\right)$?`, ans, [`Solve back: that point comes from $x = ${T(x)}$, $y = ${T(y)}$.`, `The density there is $${T(f)}$.`, `The map multiplies areas by $|${a} \\cdot ${d} - (${b})(${c})| = ${Math.abs(det)}$, so densities are divided by it.`, `$${T(ans)}$`], { data: { a, b, c, d, prod, x: val(x), y: val(y) } });
  }],
  ],
  'order-statistics': [
    [1500, 80, (r) => {
    const n = int(r, 3, 8), k = int(r, 2, Math.min(5, n - 1)), L = pick(r, [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60]), d = pick(r, [2, 3, 4, 5, 6]), p = Q(int(r, 1, d - 1), d), t = mul(p, L), ans = sum(range(k, n).map((j) => mul(choose(n, j), pow(p, j), pow(sub(1, p), n - j)))); if (t[1] > 5) return null; const nth = ['', '', 'second', 'third', 'fourth', 'fifth'][k];
    return fraction(`${n} buses each arrive at an independent uniform time between 0 and ${L} minutes. What is the probability that the ${nth} to arrive has come by time $${T(t)}$?`, ans, [`The ${nth} has come exactly when at least ${k} of the ${n} have.`, `Each has come with probability $${T(p)}$, independently, so the count is binomial.`, `$\\sum_{j=${k}}^{${n}} \\binom{${n}}{j}\\left(${T(p)}\\right)^j\\left(${T(sub(1, p))}\\right)^{${n}-j} = ${T(ans)}$`], { data: { n, k, p: val(p) } });
  }],
  ],
  'pgf': [
    [1400, 65, (r) => {
    const parts = sample(r, ['bin', 'poi', 'geo'], 2), got = parts.map((k) => { const c = int(r, 2, 20), p = chance(r, [2, 4, 5, 8, 10, 20]), l = int(r, 1, 20), o = sub(1, p); return { bin: [`\\left(${T(o)} + ${T(p)}s\\right)^{${c}}`, mul(c, p), mul(c, p, o)], poi: [`e^{${l === 1 ? '' : l}(s - 1)}`, Q(l), Q(l)], geo: [`\\dfrac{${p[0]}}{${p[1]} - ${p[1] - p[0] === 1 ? '' : p[1] - p[0]}s}`, div(o, p), div(o, mul(p, p))] }[k]; }), m = add(got[0][1], got[1][1]), v = add(got[0][2], got[1][2]); if ([m, v].some((x) => Math.abs(val(x) * 100 - Math.round(val(x) * 100)) > 1e-9)) return null;
    return nums(`X has probability generating function $G(s) = ${got.map((g) => g[0]).join(' \\cdot ')}$. What are the mean and variance of X?`, [['Mean', val(m)], ['Variance', val(v)]], ['A product of generating functions belongs to a sum of independent variables.', ...parts.map((k, i) => `$${got[i][0]}$ is ${{ bin: 'binomial', poi: 'Poisson', geo: 'geometric, counting failures' }[k]}: mean $${T(got[i][1])}$, variance $${T(got[i][2])}$.`), `Add: mean ${tidy(val(m))}, variance ${tidy(val(v))}. The same comes from $G'(1)$ and $G''(1)$.`]);
  }],
  ],
  'mgf': [
    [1750, 95, (r) => {
    const kind = int(r, 0, 2);
    if (kind === 0) { const m = int(r, -7, 7), v = 2 * int(r, 1, 12), n = pick(r, [3, 4]), x = n === 3 ? m ** 3 + 3 * m * v : m ** 4 + 6 * m * m * v + 3 * v * v; if (!m) return null; return num(`$M(t) = e^{${m === 1 ? '' : m === -1 ? '-' : m}t + ${v / 2 === 1 ? '' : v / 2}t^2}$ is the moment generating function of X. What is $E[X^${n}]$?`, x, [`X is normal with mean ${m} and variance ${v}. Write $X = ${m} + Y$ with Y centred.`, `$E[Y^2] = ${v}$, $E[Y^3] = 0$, $E[Y^4] = 3 \\times ${v}^2 = ${3 * v * v}$`, n === 3 ? `$(${m})^3 + 3(${m})(${v}) = ${x}$` : `$(${m})^4 + 6(${m})^2(${v}) + ${3 * v * v} = ${x}$`], { data: { nor: [m, v], n } }); }
    if (kind === 1) { const a = int(r, 1, 9), b = int(r, 2, 9), n = pick(r, [2, 3, 4]), x = Q(range(0, n - 1).reduce((s, i) => s * (a + i), 1), b ** n); return exact(`$M(t) = \\left(\\dfrac{${b}}{${b} - t}\\right)^{${a}}$ for $t < ${b}$ is the moment generating function of X. What is $E[X^${n}]$?`, x, [`Expand $\\left(1 - \\frac{t}{${b}}\\right)^{-${a}}$. The coefficient of $t^{${n}}$ is $\\binom{${a + n - 1}}{${n}}\\frac{1}{${b}^{${n}}}$.`, `$E[X^{${n}}]$ is ${n}! times that coefficient.`, `$${T(x)}$`], { data: { gam: [a, b], n } }); }
    const xs = sample(r, [-3, -2, -1, 1, 2, 3], 2).sort((a, b) => a - b), w = split(r, 10, 3), n = pick(r, [3, 4]), x = (w[1] * xs[0] ** n + w[2] * xs[1] ** n) / 10, e = (k) => `e^{${k === 1 ? '' : k === -1 ? '-' : k}t}`; return num(`$M(t) = ${w[0] / 10} + ${w[1] / 10}${e(xs[0])} + ${w[2] / 10}${e(xs[1])}$ is the moment generating function of X. What is $E[X^${n}]$?`, x, [`Read off the distribution: X is 0, ${xs[0]} or ${xs[1]} with probabilities ${w.map((y) => y / 10).join(', ')}.`, `Differentiating ${n} times at 0 gives $${w[1] / 10}(${xs[0]})^{${n}} + ${w[2] / 10}(${xs[1]})^{${n}} = ${tidy(x)}$`], { data: { pts: [[0, w[0]], [xs[0], w[1]], [xs[1], w[2]]], n } });
  }],
  ],
  'branching': [
    [1550, 85, (r) => {
    const kids = pick(r, [[0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 3], [0, 2, 3], [0, 1, 3], [0, 2, 3], [0, 1, 4], [0, 2, 4]]), d = int(r, 4, kids[2] === 2 ? 20 : kids[2] === 3 ? 14 : 9), w = split(r, d, 3), g = (s) => sum(kids.map((k, i) => mul(Q(w[i], d), pow(s, k)))), one = Q(w[0], d), two = g(one), only = r() < 0.5, k = !only && d < 9 ? int(r, 1, 3) : 1, ans = only ? sub(two, one) : pow(two, k), poly3 = kids.map((n, i) => `${T(Q(w[i], d))}${n ? `s${n > 1 ? `^${n}` : ''}` : ''}`).join(' + ');
    return fraction(`Each individual independently has ${kids[0]}, ${kids[1]} or ${kids[2]} children with probabilities $${w.map((x) => T(Q(x, d))).join(', ')}$. A population starts with ${plural(k, 'individual')} in generation 0. What is the probability that generation 2 is empty${only ? ' but generation 1 is not' : ''}?`, ans, [`$G(s) = ${poly3}$. One line is gone by generation 1 with probability $G(0) = ${T(one)}$.`, `Gone by generation 2: every child's line is gone one generation later, $G(G(0)) = G\\left(${T(one)}\\right) = ${T(two)}$.`, ...(k > 1 ? [`${k === 2 ? 'Two' : 'Three'} separate lines: ${k === 2 ? 'square' : 'cube'} it, $${T(ans)}$.`] : []), ...(only ? [`Take off the chance of being gone already: $${T(two)} - ${T(one)} = ${T(ans)}$`] : [])], { data: { kids, p: w.map((x) => x / d), k, only } }, 40000);
  }],
  ],
  'markov-chebyshev': [
    [1400, 65, (r) => {
    const m = int(r, 2, 40), s = int(r, 1, 12), a = m + int(r, 1, 40), mk = Q(m, a), ch = Q(s * s, (a - m) ** 2), ans = val(mk) < val(ch) ? mk : ch; if (Math.abs(val(mk) - val(ch)) < 0.02) return null; const what = pick(r, ['the number of visitors in an hour', 'the number of faults in a cable', 'a waiting time in minutes', 'a daily rainfall in mm', 'the size of a queue']);
    return fraction(`X, ${what}, is never negative. It has mean ${m} and standard deviation ${s}. You may use Markov's inequality on X, or Chebyshev's on its distance from the mean. What is the smaller of the two bounds on $P(X \\ge ${a})$?`, ans, [`Markov: $${red(m, a)}$`, `$X \\ge ${a}$ puts X at least ${a - m} from its mean. Chebyshev: $\\frac{${s}^2}{${a - m}^2} = ${T(ch)}$${val(ch) >= 1 ? ', which says nothing' : ''}.`, `The smaller is $${T(ans)}$.`]);
  }],
  ],
  'chernoff-hoeffding': [
    [1600, 85, (r) => {
    const lo = int(r, -5, 5), w = int(r, 1, 10), eps = (w * int(r, 2, 12)) / 100, al = pick(r, [1, 2, 5, 10]), x = (w * w * Math.log(200 / al)) / (2 * eps * eps); if (Math.abs(x - Math.round(x)) < 0.05) return null; const n = Math.ceil(x);
    return num(`Independent readings each lie in $[${lo}, ${lo + w}]$. Using Hoeffding's inequality for the average, how many readings guarantee that it is within ${tidy(eps)} of the true mean with probability at least ${cent(100 - al)}?`, n, [`$P(|\\bar X - \\mu| \\ge \\varepsilon) \\le 2e^{-2n\\varepsilon^2/(b-a)^2}$ with $b - a = ${w}$ and $\\varepsilon = ${tidy(eps)}$.`, `Need $2e^{-${tidy((2 * eps * eps) / w / w)}n} \\le ${cent(al)}$, so $n \\ge \\dfrac{\\ln ${200 / al}}{${tidy((2 * eps * eps) / w / w)}} \\approx ${x.toFixed(1)}$.`, `Round up: ${n}`], { near: Math.max(1, Math.round(n / 500)), data: { w, eps, al: al / 100 } });
  }],
  ],
  'lln-rate': [
    [1400, 60, (r) => {
    const poll = r() < 0.12, sd = int(r, 1, 35), eps = poll ? int(r, 1, 9) / 100 : pick(r, [0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3]), al = pick(r, [1, 2, 4, 5, 10, 20]), v = poll ? 0.25 : sd * sd, x = tidy(v / (eps * eps * (al / 100))), n = Math.ceil(x - 1e-7); if (n < 10) return null;
    return num(poll ? `A poll will estimate an unknown proportion. Using Chebyshev's inequality and the worst case, how many independent answers guarantee an estimate within ${eps} of the truth with probability at least ${cent(100 - al)}? Give the smallest such number.` : `Independent readings have standard deviation ${sd}. Using Chebyshev's inequality, what is the smallest number of readings that guarantees an average within ${eps} of the true mean with probability at least ${cent(100 - al)}?`, n, [`The average has variance $\\sigma^2/n$${poll ? ', and $\\sigma^2 = p(1-p)$ is at most $\\frac14$' : ` with $\\sigma^2 = ${v}$`}.`, `Chebyshev: $\\dfrac{${v}}{n \\times ${tidy(eps * eps)}} \\le ${cent(al)}$`, `$n \\ge ${round(x, 2)}$, so ${n}.`], { data: { v, eps, al: al / 100 } });
  }],
    [1500, 65, (r) => {
    const k = int(r, 10, 60), h = int(r, 0, k), p = pick(r, [0.5, 0.5, 0.2, 0.25, 0.4, 0.6, 0.75, 0.8]), n = k * pick(r, [2, 4, 5, 10, 20]), eps = pick(r, [0.01, 0.02, 0.05]), gap = Math.abs(h - k * p), ask = r() < 0.5; if (gap < 3 || Math.abs(gap / eps - Math.round(gap / eps)) > 1e-6) return null;
    if (ask) return dp(`A coin lands heads with probability ${p}. The first ${k} tosses give ${h} heads. What is the expected proportion of heads after ${n} tosses in all, given that start?`, (h + (n - k) * p) / n, 3, ['The coin has no memory, so the other tosses behave as usual.', `Expected heads: $${h} + ${n - k} \\times ${p} = ${tidy(h + (n - k) * p)}$`, `Divide by ${n}: ${((h + (n - k) * p) / n).toFixed(4)}. The odd start is diluted, not paid back.`], { data: { k, h, p, n } });
    const N = Math.round(gap / eps); if (N <= k) return null; return num(`A coin lands heads with probability ${p}. The first ${k} tosses give ${h} heads. After how many tosses in all does the expected proportion of heads, given that start, first come within ${eps} of ${p}? Exactly ${eps} away counts.`, N, [`After $n$ tosses the expected number of heads is $${p}n ${h > k * p ? '+' : '-'} ${tidy(gap)}$. The surplus of the start never changes.`, `The expected proportion is off by $${tidy(gap)}/n$.`, `$${tidy(gap)}/n \\le ${eps}$ from $n = ${N}$. The surplus is diluted, not paid back.`], { data: { k, h, p, eps } });
  }],
  ],
  'long-run-growth': [
    [1700, 90, (r) => {
    const g = pick(r, [0.8, 0.85, 0.9, 0.95, 1.05, 1.1, 1.2, 0.75, 0.98, 1.02]), k = pick(r, [1.25, 1.6, 2, 2.5, 4, 0.5]), u = tidy(g * k), d = tidy(g / k), S = 100 * int(r, 1, 30), n = pick(r, [2, 3, 4, 10]); if (u === d || Math.abs(u * 1000 - Math.round(u * 1000)) > 1e-6 || Math.abs(d * 1000 - Math.round(d * 1000)) > 1e-6) return null;
    const mean = tidy((u + d) / 2);
    return nums(`Each year an investment of £${S} is multiplied by ${Math.max(u, d)} or by ${Math.min(u, d)}, each with probability 0.5, independently. By what factor does its expected value grow each year? And what is the limit of $(W_n/${S})^{1/n}$, where $W_n$ is its value after $n$ years?`, [['Factor for the mean', mean, 0.002], ['Long-run limit', g, 0.002]], [`Mean factor: $(${u} + ${d})/2 = ${mean}$. Years are independent, so means multiply.`, 'The logs of the yearly factors are independent with the same distribution, so the law of large numbers applies to their average.', `$(W_n/${S})^{1/n} \\to e^{E[\\ln F]} = \\sqrt{${u} \\times ${d}} = ${g}$, almost surely.`, `Compare ${mean} and ${g}: a few lucky paths carry the mean, and a typical path follows the limit.`], { data: { u, d } });
  }],
  ],
  'clt': [
    [1450, 80, (r) => {
    if (r() < 0.5) { const n = pick(r, [16, 25, 36, 49, 64, 81, 100, 144, 225, 400]), m = int(r, 2, 60), s = int(r, 1, 15), z = pick(r, [-20, -15, -10, -5, 5, 8, 10, 12, 15, 18, 20]) / 10, c = tidy(n * m + z * s * Math.sqrt(n)); return dp(`${n} independent weights each have mean ${m} and standard deviation ${s}, in kg. Using the central limit theorem and the table, what is the probability that their total is over ${c} kg?`, upper(z), 3, [`Total: mean $${n} \\times ${m} = ${n * m}$, standard deviation $${s}\\sqrt{${n}} = ${s * Math.sqrt(n)}$.`, `$z = (${c} - ${n * m}) / ${s * Math.sqrt(n)} = ${z}$`, `$P(Z > ${z}) = ${upper(z).toFixed(4)}$. Weights are continuous, so there is no continuity correction.`], { show: phiTable(r, [z]) }); }
    const [n, p] = pick(r, [[100, 0.5], [100, 0.2], [100, 0.8], [100, 0.1], [100, 0.9], [400, 0.5], [400, 0.2], [400, 0.8], [400, 0.1], [225, 0.2], [225, 0.8], [900, 0.5], [900, 0.2], [900, 0.1], [64, 0.5], [144, 0.5], [600, 0.4], [600, 0.6], [150, 0.4], [150, 0.6], [225, 0.1], [256, 0.5], [400, 0.9]]), sd = Math.sqrt(n * p * (1 - p)), k = Math.round(n * p + sd * (int(r, -16, 16) / 10)), least = r() < 0.5, cut = least ? k - 0.5 : k + 0.5, z = round((cut - n * p) / sd, 2), P = least ? upper(z) : 1 - upper(z); if (Math.abs(z) < 0.05) return null;
    return dp(`A trial succeeds with probability ${p}. It is repeated ${n} times, independently. Using the normal approximation with the continuity correction and the table, what is the probability of ${least ? 'at least' : 'at most'} ${k} successes?`, P, 3, [`Mean ${round(n * p, 2)}, standard deviation $\\sqrt{${round(n * p * (1 - p), 2)}} = ${round(sd, 2)}$.`, `${least ? 'At least' : 'At most'} ${k} is a block of whole numbers whose edge is at ${cut}.`, `$z = (${cut} - ${round(n * p, 2)}) / ${round(sd, 2)} \\approx ${z}$`, `Probability ${P.toFixed(4)}`], { show: phiTable(r, [z]), near: 0.0025 });
  }],
  ],
  'berry-esseen': [
    [1650, 95, (r) => {
    const [a, b, k, l] = pick(r, [[1, 5, 1, 2], [1, 10, 1, 3], [9, 25, 3, 4], [1, 17, 1, 4], [4, 13, 2, 3], [1, 26, 1, 5], [4, 29, 2, 5], [16, 25, 4, 3], [4, 5, 2, 1], [9, 10, 3, 1]]), w = int(r, 5, 400), n = w * w, ratio = Q(a * a + (b - a) ** 2, k * l * b), ans = (0.4748 * val(ratio)) / w;
    return dp(`$${row(n)}$ are independent, each 1 with probability $${T(Q(a, b))}$ and otherwise 0. The Berry-Esseen bound on the error of the normal approximation is $0.4748\\,\\rho / (\\sigma^3\\sqrt{n})$ with $\\rho = E|X - \\mu|^3$. What is it here?`, ans, 4, [`$\\rho = pq^3 + qp^3 = pq(p^2 + q^2)$ and $\\sigma^3 = (pq)^{3/2}$, so $\\rho/\\sigma^3 = (p^2 + q^2)/\\sqrt{pq}$.`, `$\\sqrt{pq} = ${T(Q(k * l, b))}$ and $p^2 + q^2 = ${T(Q(a * a + (b - a) ** 2, b * b))}$, giving $${T(ratio)}$.`, `$0.4748 \\times ${T(ratio)} \\div ${w} = ${ans.toFixed(4)}$`], { near: 0.0003, data: { p: a / b, n } });
  }],
  ],
  'delta-slutsky': [
    [1550, 75, (r) => {
    const th = int(r, 2, 25), s2 = int(r, 1, 60), k = pick(r, [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 4]), pr = chance(r, [3, 4, 5]), n = pick(r, [2, 3]);
    if (k === 4) { const x = div(pr, pow(sub(1, pr), 3)), y = div(1, mul(pr, sub(1, pr))), o = r() < 0.5; return exact(`$\\hat p$ is the proportion of successes in $n$ independent trials with success probability $${T(pr)}$. What is the limiting variance of $\\sqrt n\\left(g(\\hat p) - g(p)\\right)$ when $g(x) = ${o ? 'x/(1 - x)' : '\\ln\\left(x/(1 - x)\\right)'}$?`, o ? x : y, [`$\\sqrt n(\\hat p - p)$ has limiting variance $p(1 - p) = ${T(mul(pr, sub(1, pr)))}$.`, `$g'(p) = ${o ? '1/(1 - p)^2' : '1/(p(1 - p))'} = ${T(o ? pow(sub(1, pr), -2) : y)}$`, `Multiply by the square of the slope: $${T(o ? x : y)}$`], { data: { p: val(pr), o } }); }
    const [g, d] = [['\\ln x', Q(1, th)], [`x^${n}`, Q(n * th ** (n - 1))], ['1/x', Q(-1, th * th)], ['\\sqrt{x}', null]][k], v = k === 3 ? Q(s2, 4 * th) : mul(d, d, s2);
    return exact(`$\\sqrt n(T_n - ${th})$ converges in distribution to $N(0, ${s2})$, where ${s2} is the variance. What is the variance of the limit of $\\sqrt n\\left(g(T_n) - g(${th})\\right)$ for $g(x) = ${g}$?`, v, [`Near ${th}, $g$ is nearly a straight line with slope $g'(${th})$, and that is all that survives in the limit.`, `$g'(${th})^2 = ${k === 3 ? T(Q(1, 4 * th)) : T(mul(d, d))}$`, `$${s2} \\times ${k === 3 ? T(Q(1, 4 * th)) : T(mul(d, d))} = ${T(v)}$`], { data: { k, th, s2, n } });
  }],
  ],
  'chain-steps': [
    [1350, 75, (r) => {
    const P = chain3(r), i = int(r, 0, 2), j = int(r, 0, 2), ans = [0, 1, 2].reduce((s, k) => s + P[i][k] * P[k][j], 0); if (!ans || P.some((row) => row.filter(Boolean).length < 2)) return null;
    return num(`The table gives the one-step probabilities of a Markov chain. It is in state ${i + 1} now. What is the probability that it is in state ${j + 1} two steps from now?`, ans / 100, [`Add over the state in between: $\\sum_k P_{${i + 1}k}P_{k${j + 1}}$`, `$${[0, 1, 2].map((k) => `${P[i][k] / 10} \\times ${P[k][j] / 10}`).join(' + ')} = ${ans / 100}$`], { show: chainShow(P.map((row) => row.map((x) => x / 10))) });
  }],
  ],
  'chain-structure': [
    [1500, 80, (r) => {
    const n = 6, out = range(0, n - 1).map((i) => sample(r, range(0, n - 1), pick(r, [1, 1, 2, 2])).sort((a, b) => a - b)), c = classesOf(out), rec = c.closed.filter(Boolean).length, cl = new Set(c.cls.filter((_, i) => c.closed[i]).map(String)).size; if (c.count < 2 || c.count > 5) return null;
    const groups = [...new Set(c.cls.map((x) => x.map((i) => i + 1).join(', ')))];
    return nums('A Markov chain on states 1 to 6 can move as the table shows, each listed move having positive probability. How many communicating classes does it have? How many states are recurrent?', [['Classes', c.count], ['Recurrent states', rec]], [`Two states share a class when each can reach the other. The classes: ${groups.map((x) => `{${x}}`).join(', ')}.`, `A finite class is recurrent exactly when no move leaves it. ${cl === 1 ? 'One class is' : `${cl} classes are`} closed.`, `Recurrent states: ${list(c.closed.flatMap((x, i) => (x ? [i + 1] : [])))}, so ${rec}.`], { show: { table: { head: ['from', 'can go to'], rows: out.map((o, i) => [i + 1, o.map((j) => j + 1).join(', ')]) } } });
  }],
  ],
  'stationary': [
    [1750, 130, (r) => {
    const P = chain3(r).map((row) => row.map((x) => Q(x, 10))); if (P.flat().some((x) => !x[0])) return null; const pi = stationary(P); if (!pi) return null; const i = int(r, 0, 2), d = pi.map((x) => x[1]).reduce(lcm); if (d > 250) return null; const w = pi.map((x) => val(mul(x, d)));
    return fraction(`The table gives the one-step probabilities of a Markov chain. What is the stationary probability of state ${i + 1}?`, pi[i], ['Solve $\\pi P = \\pi$ with the entries of $\\pi$ adding to 1. One of the three balance equations is redundant.', `Balance at state 1: $${T(sub(1, P[0][0]))}\\pi_1 = ${T(P[1][0])}\\pi_2 + ${T(P[2][0])}\\pi_3$. Balance at state 2: $${T(sub(1, P[1][1]))}\\pi_2 = ${T(P[0][1])}\\pi_1 + ${T(P[2][1])}\\pi_3$.`, `These give $\\pi_1 : \\pi_2 : \\pi_3 = ${w.join(' : ')}$.`, `$\\pi_{${i + 1}} = ${T(pi[i])}$`], { show: chainShow(P.map((row) => row.map(val))), data: { i } });
  }],
  ],
  'mixing': [
    [1850, 120, (r) => {
    const a = int(r, 1, 30), b = int(r, 1, 30), l = tidy(1 - (a + b) / 100), pi1 = b / (a + b), eps = pick(r, [0.1, 0.05, 0.02, 0.01, 0.001]), D = Math.max(pi1, 1 - pi1), x = Math.log(eps / D) / Math.log(l), n = Math.ceil(x); if (Math.abs(x - Math.round(x)) < 0.03 || n < 3 || n > 150) return null;
    return num(`A two-state chain has $P(1 \\to 2) = ${a / 100}$ and $P(2 \\to 1) = ${b / 100}$. How many steps does it take until, from either start, the probability of being in state 1 is within ${eps} of its stationary value?`, n, [`Stationary: $\\pi_1 = ${T(Q(b, a + b))}$. The distance from it is multiplied by $1 - ${a / 100} - ${b / 100} = ${l}$ each step.`, `The worse start is ${D === pi1 ? 'state 2' : 'state 1'}, at distance ${round(D, 4)}.`, `Need $${round(D, 4)} \\times ${l}^n \\le ${eps}$: $n \\ge ${x.toFixed(2)}$, so ${n}.`], { data: { a: a / 100, b: b / 100, eps } });
  }],
  ],
  'poisson-process': [
    [1450, 75, (r) => {
    const l = int(r, 1, 9), a = int(r, 1, 6), b = int(r, 1, 6), i = int(r, 0, 3), j = int(r, 1, 4), [m1, m2] = [l * a, l * b], c = mul(Q(m1 ** i, fact(i)), Q(m2 ** j, fact(j)));
    if (m1 > 15 || m2 > 15 || c[0] > 4000) return null; return exact(`Calls arrive as a Poisson process at ${l} an hour. The probability of exactly ${i} in the first ${a === 1 ? 'hour' : `${a} hours`} and exactly ${j} in the following ${b === 1 ? 'hour' : `${b} hours`} is $c\\,e^{-m}$, with $m$ a whole number. What is $c$?`, c, [`Counts in separate intervals are independent, with means ${m1} and ${m2}.`, `$e^{-${m1}}\\frac{${m1}^{${i}}}{${i}!} \\cdot e^{-${m2}}\\frac{${m2}^{${j}}}{${j}!}$`, `$c = ${T(c)}$, with $m = ${m1 + m2}$.`]);
  }],
  ],
  'reflection': [
    [1500, 80, (r) => {
    const n = int(r, 6, 13), side = pick(r, [1, -1]), L = int(r, -4, 6), st = L - side * int(r, 1, 4), en = L - side * int(r, 1, 4), im = 2 * L - en, c = (d) => ((n + d) % 2 || Math.abs(d) > n ? 0 : choose(n, (n + d) / 2)), touch = c(im - st), all = c(en - st), miss = r() < 0.5; if (touch < 5 || touch === all) return null; const ans = miss ? all - touch : touch;
    return num(`A path starts at height ${st} and takes ${n} steps, each $+1$ or $-1$, ending at height ${en}. How many such paths ${miss ? 'never reach' : 'reach'} height ${L}${miss ? '' : ' at some point'}?`, ans, [`Reflect in height ${L} everything after the path first reaches it. The end moves from ${en} to $2 \\cdot ${par(L)} - ${par(en)} = ${im}$.`, `Every path from ${st} to ${im} must cross ${L}, so paths that reach it match these one to one: $\\binom{${n}}{${(n + Math.abs(im - st)) / 2}} = ${touch}$.`, ...(miss ? [`All paths from ${st} to ${en}: $\\binom{${n}}{${(n + Math.abs(en - st)) / 2}} = ${all}$. So $${all} - ${touch} = ${ans}$ never reach it.`] : [])], { data: { n, L, st, en, miss } });
  }],
    [1750, 110, (r) => {
    const n = int(r, 5, 14), a = int(r, 1, 5), st = int(r, -9, 9), up = r() < 0.5, kind = int(r, 0, 2); if (a > n) return null; const c = (s) => ((n + s) % 2 || Math.abs(s) > n ? 0 : choose(n, (n + s) / 2)), over = range(a + 1, n).reduce((s, j) => s + c(j), 0), hit = c(a) + 2 * over, cnt = [c(a) + c(a + 1), hit, 2 ** n - hit][kind], x = Q(cnt, 2 ** n), L = up ? st + a : st - a; if (val(x) >= 1) return null; const beyond = up ? 'above' : 'below';
    return fraction(`A symmetric walk starts at ${st} and takes ${n} steps of $+1$ or $-1$. What is the probability that ${kind === 0 ? `the ${up ? 'highest' : 'lowest'} level it visits is exactly ${L}` : kind === 1 ? `it visits level ${L} at some time` : `it never visits level ${L}`}?`, x, [`Measure from the start: level ${L} is ${a} away. By reflection, $P(\\text{visit}) = P(\\text{end at it}) + 2P(\\text{end ${beyond} it})$.`, ...(kind === 0 ? [`Subtract the same for the next level. What is left is the chance of ending at ${L} or one step ${beyond} it, and only one of these has the right parity.`, `$\\binom{${n}}{${Math.ceil((n + a) / 2)}} / 2^{${n}} = ${T(x)}$`] : [`Of $2^{${n}} = ${2 ** n}$ paths, ${c(a)} end at ${L} and ${over} end ${beyond} it.`, `$P(\\text{visit}) = (${c(a)} + 2 \\times ${over}) / ${2 ** n} = ${T(Q(hit, 2 ** n))}$`, ...(kind === 2 ? [`Never: $${T(x)}$`] : [])])], { data: { n, a, kind } }, 20000);
  }],
    [1900, 90, (r) => {
    const b = int(r, 1, 30), a = b + int(r, 1, 30), strict = r() < 0.5, x = strict ? Q(a - b, a + b) : Q(a - b + 1, a + 1), [A, B] = pick(r, [['Ash', 'Birch'], ['Red', 'Blue'], ['North', 'South']]);
    return fraction(`${A} wins an election with ${a} votes to ${b} for ${B}. The votes are counted in random order. What is the probability that ${A} is ${strict ? `strictly ahead all the way, from the first vote` : `never behind at any point of the count (ties allowed)`}?`, x, strict ? [`The first vote must be for ${A}. Of the counts that start so, reflect each bad one up to its first tie.`, `The bad counts split equally between those starting with either side: $P(\\text{bad}) = 2 \\cdot \\frac{${b}}{${a + b}}$.`, `$1 - \\frac{${2 * b}}{${a + b}} = \\frac{${a} - ${b}}{${a} + ${b}} = ${T(x)}$`] : [`Reflect each bad count up to the moment ${A} first falls one behind. Bad counts then match all orders of ${a + 1} and ${b - 1} votes.`, `$P(\\text{bad}) = \\binom{${a + b}}{${b - 1}} \\div \\binom{${a + b}}{${b}} = \\frac{${b}}{${a + 1}}$`, `$1 - \\frac{${b}}{${a + 1}} = ${T(x)}$`], { data: { a, b, strict } });
  }],
  ],
  'gamblers-ruin': [
    [1600, 95, (r) => {
    const p = chance(r, [3, 4, 5, 6, 7, 8, 9]), N = int(r, 3, 6), i = int(r, 1, N - 1), b = pick(r, [1, 2, 5, 10]), k = div(sub(1, p), p), win = div(sub(1, pow(k, i)), sub(1, pow(k, N))), lose = r() < 0.4, ans = lose ? sub(1, win) : win; if (val(p) === 0.5) return null;
    return fraction(`You have £${i * b} and bet £${b} at a time, winning each bet with probability $${T(p)}$, independently. You stop at £${N * b} or at £0. What is the probability that you ${lose ? 'end with nothing' : `reach £${N * b}`}?`, ans, [`${b > 1 ? `Count in bets: from ${i}, with ends 0 and ${N}. ` : ''}The ratio $q/p = ${T(k)}$ makes $\\left(${T(k)}\\right)^{\\text{bets held}}$ fair on average.`, `So $P(\\text{reach the top}) = \\dfrac{1 - (q/p)^{${i}}}{1 - (q/p)^{${N}}} = ${T(win)}$`, ...(lose ? [`Otherwise you end with nothing: $${T(ans)}$`] : [])], { data: { p: val(p), N, i, lose } });
  }],
    [1850, 120, (r) => {
    const p = r() < 0.35 ? [1, 2] : chance(r, [3, 4, 5, 6, 7]), N = int(r, 3, 15), i = int(r, 1, N - 1), k = div(sub(1, p), p), fair = val(p) === 0.5; if (!fair && N > (p[1] < 6 ? 6 : 5)) return null; const w = fair ? Q(i, N) : div(sub(1, pow(k, i)), sub(1, pow(k, N))), lazy = pick(r, [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [2, 3], [3, 4], [3, 5], [1, 6]]), base = fair ? Q(i * (N - i)) : div(sub(mul(N, w), i), sub(mul(2, p), 1)), ans = div(base, sub(1, lazy));
    return exact(`A walker on 0 to ${N} starts at ${i} and stops at either end. Each minute ${lazy[0] ? `it stays put with probability $${T(lazy)}$; otherwise it steps` : 'it steps'} up with probability $${T(p)}$ and down with probability $${T(sub(1, p))}$. What is the expected time in minutes until it stops?`, ans, [fair ? `For the fair walk the expected number of steps is $i(N - i) = ${i} \\times ${N - i} = ${T(base)}$.` : `It ends at ${N} with probability $${T(w)}$, so its mean final place is $${T(mul(N, w))}$.`, ...(fair ? [] : [`Each step drifts by $p - q = ${T(sub(mul(2, p), 1))}$ on average, so the mean number of steps is $\\left(${T(mul(N, w))} - ${i}\\right) \\div \\left(${T(sub(mul(2, p), 1))}\\right) = ${T(base)}$.`]), ...(lazy[0] ? [`Each step takes $1/(1 - ${T(lazy)}) = ${T(div(1, sub(1, lazy)))}$ minutes on average: $${T(ans)}$`] : [`$${T(ans)}$ minutes`])], { data: { p: val(p), N, i, lazy: val(lazy) } }, 20000);
  }],
  ],
  'generators': [
    [1750, 110, (r) => {
    const up = range(0, 2).map(() => int(r, 1, 6)), dn = range(0, 2).map(() => int(r, 1, 8)), w = [Q(1)]; for (let i = 0; i < 3; i++) w.push(mul(w[i], Q(up[i], dn[i]))); const tot = sum(w), i = int(r, 0, 3), ans = div(w[i], tot), what = pick(r, ['lifts in use', 'machines broken', 'lines busy', 'boats out']);
    return fraction(`The number of ${what}, from 0 to 3, changes one at a time. From 0, 1, 2 it rises at rates ${up.join(', ')} per hour. From 1, 2, 3 it falls at rates ${dn.join(', ')} per hour. In the long run, for what fraction of the time is it ${i}?`, ans, ['In the long run each neighbouring pair is crossed equally often both ways.', `$\\pi_1 = \\frac{${up[0]}}{${dn[0]}}\\pi_0$, $\\pi_2 = \\frac{${up[1]}}{${dn[1]}}\\pi_1$, $\\pi_3 = \\frac{${up[2]}}{${dn[2]}}\\pi_2$: proportional to $${w.map(T).join(', ')}$.`, `These add to $${T(tot)}$, so the answer is $${T(ans)}$.`], { data: { up, dn, i } });
  }],
  ],
  'queues': [
    [1500, 75, (r) => {
    const m = int(r, 3, 30), l = int(r, 1, m - 1), k = int(r, 1, 3), kind = int(r, 0, 3), rho = Q(l, m), [ask, ans, how] = [
      ['the average number of customers in the shop, counting the one being served', Q(l, m - l), '$L = \\dfrac{\\rho}{1 - \\rho}$'], ['the average time a customer spends waiting before being served, in minutes', Q(60 * l, m * (m - l)), '$W_q = \\dfrac{\\rho}{\\mu - \\lambda}$ hours, times 60'], [`the fraction of the time that there are more than ${k} customers in the shop`, pow(rho, k + 1), `$P(N \\ge ${k + 1}) = \\rho^{${k + 1}}$`], ['the average time a customer spends in the shop, in minutes', Q(60, m - l), '$W = \\dfrac{1}{\\mu - \\lambda}$ hours, times 60']][kind];
    return exact(`Customers reach a one-person counter as a Poisson process at ${l} an hour. Service times are independent and exponential, at rate ${m} an hour. In the long run, what is ${ask}?`, ans, [`This is an M/M/1 queue with $\\rho = \\frac{${l}}{${m}}${gcd(l, m) > 1 ? ` = ${T(rho)}` : ''}$.`, how, `$= ${T(ans)}$`], { data: { l, m, kind, k } });
  }],
  ],
  'compensators': [
    [1550, 75, (r) => {
    const k = int(r, 0, 2);
    if (k === 0) { const p = chance(r, [3, 4, 5, 6, 7, 8]), a = int(r, 1, 6), b = int(r, 1, 6), m = sub(mul(p, a), mul(sub(1, p), b)), v = mul(p, sub(1, p), (a + b) ** 2), sq2 = r() < 0.5; if (sq2 && m[0]) { return exact(`Each independent step is $+${a}$ with probability $${T(p)}$ and $-${b}$ otherwise. $S_n$ is their sum and $\\mu$ is the mean step. For which constant $c$ is $(S_n - n\\mu)^2 - cn$ a martingale?`, v, [`$S_n - n\\mu$ has independent steps of mean 0. Squaring adds the step's variance each time.`, `$c$ is the variance of one step: $pq(${a} + ${b})^2 = ${T(v)}$`], { data: { t: 'var', p: val(p), a, b } }); } return m[0] ? exact(`Each independent step is $+${a}$ with probability $${T(p)}$ and $-${b}$ otherwise. $S_n$ is their sum. For which constant $c$ is $S_n - cn$ a martingale?`, m, ['Given the past, the next step must average to 0 after taking off $c$.', `$c = ${T(p)} \\times ${a} - ${T(sub(1, p))} \\times ${b} = ${T(m)}$`], { data: { t: 'mean', p: val(p), a, b } }) : null; }
    if (k === 1) { const p = chance(r, [3, 4, 5, 6, 7, 8, 9]), a = int(r, 1, 3), b = int(r, 1, 3), z = pick(r, [2, 3, [1, 2], [1, 3], [3, 2]]), c = add(mul(p, pow(z, a)), mul(sub(1, p), pow(z, -b))); return exact(`Each independent step is $+${a}$ with probability $${T(p)}$ and $-${b}$ otherwise. $S_n$ is their sum. For which constant $c$ is $\\left(${T(q(z))}\\right)^{S_n} / c^{\\,n}$ a martingale?`, c, ['Given the past, one more step multiplies the top by a factor whose mean must equal $c$.', `$c = ${T(p)}\\left(${T(q(z))}\\right)^{${a}} + ${T(sub(1, p))}\\left(${T(q(z))}\\right)^{-${b}} = ${T(c)}$`], { data: { t: 'exp', p: val(p), a, b, z: val(z) } }); }
    const a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 1, 5), n = int(r, 5, 60); return fraction(`An urn holds ${a} red and ${b} blue balls. Each turn a ball is drawn at random and put back with ${c} more of its colour. What is the expected fraction of red balls after ${n} turns?`, Q(a, a + b), [`If the fraction is $x$ with $N$ balls, it next averages $x\\frac{xN + ${c}}{N + ${c}} + (1 - x)\\frac{xN}{N + ${c}} = x$.`, `So the fraction is a martingale and its mean never moves from $${T(Q(a, a + b))}$, whatever the numbers ${c} and ${n} are.`], { data: { t: 'urn', a, b, c } });
  }],
  ],
  'optional-stopping': [
    [1700, 100, (r) => {
    const a = int(r, 1, 14), b = int(r, 1, 14), kind = int(r, 0, 2), up = Q(b, a + b);
    if (kind === 0) { const A = int(r, 1, 9) * 5, B = int(r, 1, 9) * 5, x = Q(A, A + B), h = int(r, 1, 9); return fraction(`A fair game moves your money up or down by £1 a round. You plan to stop when you are £${A * h} down or £${B * h} up. What is the probability that you stop when up?`, x, ['Your winnings are a martingale, bounded until you stop, so their mean at the stopping time is still 0.', `$p \\cdot ${B * h} - (1 - p) \\cdot ${A * h} = 0$`, `$p = ${T(x)}$`]); }
    if (kind === 1) { const s = int(r, 1, 5), x = Q(a * b); return num(`Independent steps are $+${s}$ or $-${s}$ with equal chance. The sum starts at 0 and stops on reaching ${b * s} or $-${a * s}$. What is the expected number of steps?`, a * b, [`$S_n^2 - ${s * s}n$ is a martingale, so $E[S_T^2] = ${s * s}E[T]$.`, `It stops at the top with probability $${T(Q(a, a + b))}$, so $E[S_T^2] = ${T(Q(a, a + b))} \\cdot ${(b * s) ** 2} + ${T(up)} \\cdot ${(a * s) ** 2} = ${a * b * s * s}$.`, `$E[T] = ${a * b * s * s} \\div ${s * s} = ${a * b}$`], { data: { a, b } }); }
    const p = chance(r, [3, 4, 5, 6, 7]), k = div(sub(1, p), p); if (a > 4 || b > 4) return null; const x = div(sub(1, pow(k, a)), sub(1, pow(k, a + b))); return fraction(`Independent steps are $+1$ with probability $${T(p)}$ and $-1$ otherwise. The sum starts at 0 and stops on reaching ${b} or $-${a}$. What is the probability that it stops at ${b}?`, x, [`$\\left(${T(k)}\\right)^{S_n}$ is a martingale, because $${T(k)} = q/p$.`, `Its mean at the stopping time is still 1: $x\\left(${T(k)}\\right)^{${b}} + (1 - x)\\left(${T(k)}\\right)^{-${a}} = 1$`, `$x = ${T(x)}$`]);
  }],
  ],
  'brownian': [
    [1750, 95, (r) => {
    const rt = int(r, 1, 6), sg = int(r, 1, 4), z = pick(r, [0.5, 0.8, 1, 1.2, 1.5, 1.8, 2, 2.5, 0.6, 1.4]), T0 = rt * rt, a = tidy(z * rt * sg), ans = 2 * upper(z), miss = r() < 0.5; const what = pick(r, ['A price', 'A voltage', 'A water level', 'A temperature']);
    return dp(`${what} moves from its start as $${sg === 1 ? '' : sg}W(t)$, where W is a standard Brownian motion and $t$ is in hours. Using the table, what is the probability that it ${miss ? 'never rises' : 'at some moment rises'} ${a} above its start during the first ${T0 === 1 ? 'hour' : `${T0} hours`}?`, miss ? 1 - ans : ans, 3, [`Reflection: once it has touched ${a}, it is equally likely to end above or below. So $P(\\max \\ge ${a}) = 2P(${sg === 1 ? '' : sg}W(${T0}) > ${a})$.`, `The end value has standard deviation $${sg} \\times \\sqrt{${T0}} = ${sg * rt}$, so $z = ${z}$.`, `$2 \\times ${upper(z).toFixed(4)} = ${ans.toFixed(4)}$${miss ? `, and never is ${(1 - ans).toFixed(4)}` : ''}`], { show: phiTable(r, [z]), data: { sg, T0, a, miss } });
  }],
  ],
  'bridge-ito': [
    [1900, 120, (r) => {
    const n = int(r, 3, 4), t = int(r, 1, 4), kind = int(r, 0, 1);
    if (kind === 0) { const c = int(r, 1, 12), k = int(r, 1, 5), x = n === 3 ? c ** 3 + 3 * c * k * k * t : c ** 4 + 6 * c * c * k * k * t + 3 * (k * k * t) ** 2; return num(`W is a standard Brownian motion with $W(0) = 0$, and $X(t) = ${c} + ${k === 1 ? '' : k}W(t)$. What is $E[X(${t})^${n}]$?`, x, [`By Itô's formula $d(X^${n})$ has drift $\\frac12 \\cdot ${n * (n - 1)}X${n === 3 ? '' : '^2'} \\cdot ${k * k}\\,dt$, and the $dW$ part has mean 0.`, n === 3 ? `So $E[X^3]$ grows at rate $${3 * k * k}E[X] = ${3 * k * k * c}$.` : `So $E[X^4]$ grows at rate $${6 * k * k}E[X^2] = ${6 * k * k}(${c * c} + ${co(k * k)}t)$.`, n === 3 ? `$${c ** 3} + ${3 * k * k * c} \\times ${t} = ${x}$` : `$${c ** 4} + ${6 * k * k * c * c} \\times ${t} + ${3 * k ** 4} \\times ${t}^2 = ${x}$`], { data: { c, k, t, n } }); }
    const mu = int(r, -12, 12), sg = 2 * int(r, 1, 10), p = pick(r, [2, 3, -1]), g = (p * mu) / 100 + (0.5 * p * (p - 1) * sg * sg) / 1e4; if (Math.abs(g) < 1e-9 || !mu) return null; return num(`A price follows $dS = ${mu / 100}\\,S\\,dt + ${sg / 100}\\,S\\,dW$. Then $E[S(t)^{${p}}] = S(0)^{${p}}e^{gt}$. What is $g$? Give it exactly, as a decimal.`, g, [`Itô: $d(S^{${p}}) = ${co(p)}S^{${p - 1}}\\,dS + \\frac12 \\cdot ${par(p)}${p < 0 ? '' : ' \\cdot '}${par(p - 1)}S^{${p - 2}}(dS)^2$, with $(dS)^2 = ${tidy((sg * sg) / 1e4)}S^2\\,dt$.`, `The $dt$ part is $\\left(${p} \\times ${par(mu / 100)} + ${(p * (p - 1)) / 2} \\times ${tidy((sg * sg) / 1e4)}\\right)S^{${p}}$.`, `$g = ${tidy(g)}$`], { data: { mu: mu / 100, sg: sg / 100, p }, near: 1e-6 });
  }],
  ],
  'likelihood': [
    [1450, 85, (r) => {
    const n = int(r, 4, 6), k = int(r, 0, 4), xs = Array.from({ length: n }, () => int(r, 1, 12)), S = xs.reduce((a, b) => a + b), a = int(r, 2, 4);
    const [say, ans, how] = [
      [`come from a geometric distribution on 1, 2, 3, ... with success probability $\\theta$`, Q(n, S), `$\\ell = ${n}\\ln\\theta + ${S - n}\\ln(1 - \\theta)$`],
      [`come from the density $\\theta e^{-\\theta x}$ for $x > 0$`, Q(n, S), `$\\ell = ${n}\\ln\\theta - ${S}\\theta$`],
      [`come from the density $\\frac{\\theta^{${a}}}{${fact(a - 1)}}x^{${a - 1}}e^{-\\theta x}$ for $x > 0$`, Q(n * a, S), `$\\ell = ${n * a}\\ln\\theta - ${S}\\theta + \\text{constant}$`],
      [`come from a normal distribution with mean 0 and variance $\\theta$`, Q(xs.reduce((s, x) => s + x * x, 0), n), `$\\ell = -\\frac{${n}}{2}\\ln\\theta - \\frac{${xs.reduce((s, x) => s + x * x, 0)}}{2\\theta} + \\text{constant}$`],
      [`count trials up to success number ${a}, each trial succeeding with probability $\\theta$`, Q(n * a, xs.reduce((s, x) => s + x + a - 1, 0)), `$\\ell = ${n * a}\\ln\\theta + ${S + n * (a - 1) - n * a}\\ln(1 - \\theta) + \\text{constant}$`]][k], shown = k === 4 ? xs.map((x) => x + a - 1) : xs; if (S === n) return null;
    return exact(`The independent observations ${list(shown)} ${say}. What is the maximum likelihood estimate of $\\theta$?`, ans, [`Log-likelihood: ${how}`, 'Set the derivative to 0.', `$\\hat\\theta = ${T(ans)}$`], { data: { k, a, xs: shown } });
  }],
  ],
  'fisher': [
    [1650, 85, (r) => {
    const n = int(r, 2, 60), k = int(r, 0, 3), p = chance(r, [3, 4, 5, 6, 8, 10]), l = int(r, 2, 9), v = int(r, 1, 9), [say, x, how] = [
      [`independent Bernoulli trials with success probability $p$, when $p = ${T(p)}$`, div(mul(p, sub(1, p)), n), `$I(p) = \\frac{1}{p(1-p)} = ${T(div(1, mul(p, sub(1, p))))}$`],
      [`independent Poisson counts with mean $\\lambda$, when $\\lambda = ${l}$`, Q(l, n), `$I(\\lambda) = 1/\\lambda = \\frac{1}{${l}}$`],
      [`independent exponential times with rate $\\lambda$, when $\\lambda = ${l}$`, Q(l * l, n), `$I(\\lambda) = 1/\\lambda^2 = \\frac{1}{${l * l}}$`],
      [`independent geometric counts on 1, 2, 3, ... with success probability $p$, when $p = ${T(p)}$`, div(mul(p, p, sub(1, p)), n), `$I(p) = \\frac{1}{p^2(1-p)} = ${T(div(1, mul(p, p, sub(1, p))))}$`]][k];
    return fraction(`You see ${n} ${say}. What is the smallest variance that any unbiased estimator of ${k === 0 || k === 3 ? '$p$' : '$\\lambda$'} could have, according to the Cramér-Rao bound?`, x, [`Information in one observation: ${how}`, `${n} independent observations carry ${n} times as much.`, `Bound: $\\frac{1}{${n}I} = ${T(x)}$`], { data: { k, n, p: val(p), l } });
  }],
  ],
  'conjugate': [
    [1450, 75, (r) => {
    const a = int(r, 1, 8), b = int(r, 1, 8), n = int(r, 4, 20), h = int(r, 0, n), A = a + h, B = b + n - h, kind = int(r, 0, 2); if (A < 2 || B < 2) return null; const [q1, x, how] = [['the posterior mean of $p$', Q(A, A + B), `$\\frac{${A}}{${A + B}}$`], ['the value of $p$ at which the posterior density is greatest', Q(A - 1, A + B - 2), `Mode: $\\frac{${A} - 1}{${A} + ${B} - 2}$`], ['the probability that the next two trials both succeed', Q(A * (A + 1), (A + B) * (A + B + 1)), `$E[p^2] = \\frac{${A} \\cdot ${A + 1}}{${A + B} \\cdot ${A + B + 1}}$, which is not the square of the posterior mean.`]][kind];
    return fraction(`Your prior for a success probability $p$ is $\\text{Beta}(${a}, ${b})$. You then see ${h} successes in ${n} independent trials. What is ${q1}?`, x, [`Successes add to the first parameter and failures to the second: $\\text{Beta}(${A}, ${B})$.`, how, `$${T(x)}$`], { data: { a, b, h, n, kind } });
  }],
  ],
  'intervals': [
    [1700, 95, (r) => {
    const l0 = pick(r, [90, 95, 99]), l1 = pick(r, [90, 95, 99]), z = { 90: 1.645, 95: 1.96, 99: 2.576 }, c = int(r, 10, 200), h = pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), k = pick(r, [1, 2, 3, 4, 0.5]), n0 = pick(r, [20, 25, 40, 50, 80, 100, 120, 200]), n1 = n0 * k * k, w = (h * z[l1]) / z[l0] / k; if (!Number.isInteger(n1) || (l0 === l1 && k === 1)) return null;
    return dp(`From ${n0} readings with known spread, a ${l0}% confidence interval for a mean ran from ${c - h} to ${c + h}. How wide, from end to end, will a ${l1}% interval from ${n1} new readings be? Use z-values 1.645, 1.96 and 2.576 for 90%, 95% and 99%.`, 2 * w, 2, [`The first margin is ${h}, which is ${z[l0]} standard errors: one is ${round(h / z[l0], 4)}.`, `The standard error goes as $1/\\sqrt n$. ${k === 1 ? 'The sample size is unchanged.' : `${tidy(k * k)} times the readings divides it by ${k}.`}`, `Width: $2 \\times ${z[l1]} \\times ${round(h / z[l0] / k, 4)} = ${(2 * w).toFixed(3)}$`], { near: Math.max(0.015, 0.003 * w), data: { l0, l1, h, n0, n1 } });
  }],
  ],
  'testing': [
    [1550, 85, (r) => {
    const n = pick(r, [16, 25, 36, 64, 100]), s = int(r, 1, 20), rt = Math.sqrt(n), z = pick(r, [-25, -21, -18, -15, -12, -8, 8, 12, 15, 18, 21, 25]) / 10, m0 = int(r, 20, 200), x = tidy(m0 + (z * s) / rt), two = r() < 0.6, up = r() < 0.5; if (!Number.isInteger(tidy(x * 1000))) return null; const p = two ? 2 * upper(Math.abs(z)) : upper(up ? z : -z);
    return dp(`A process should average ${m0}, with known standard deviation ${s}. ${n} independent readings average ${x}. Using the table, what is the p-value for testing whether the mean is ${m0}, against the alternative that it is ${two ? 'different from' : up ? 'greater than' : 'less than'} ${m0}?`, p, 3, [`Standard error $${s}/\\sqrt{${n}} = ${round(s / rt, 4)}$, so $z = (${x} - ${m0}) / ${round(s / rt, 4)} = ${z}$.`, two ? `"Different" counts both tails: $2 \\times ${upper(Math.abs(z)).toFixed(4)}$` : `Only the ${up ? 'upper' : 'lower'} tail counts: $P(Z ${up ? '>' : '<'} ${z})$`, `$p = ${p.toFixed(4)}$`], { show: phiTable(r, [z]), data: { z, two, up } });
  }],
  ],
  'entropy': [
    [1450, 75, (r) => {
    const d = shuffle(r, pick(r, DYADIC)), k = int(r, 2, 40), H = sum(d.map((x) => Q(x, 2 ** x))), names = LET.slice(0, d.length), cost = r() < 0.7;
    return num(cost ? `A source emits independent letters with the probabilities in the table. What is the smallest average number of bits, over all lossless codes, needed for a message of ${k * 8} letters?` : `A source emits letters with the probabilities in the table. What is its entropy in bits?`, cost ? k * 8 * val(H) : val(H), [`Surprise is $\\log_2(1/p)$: ${d.join(', ')} bits in order.`, `Average: $${d.map((x) => `\\frac{${x}}{${2 ** x}}`).join(' + ')} = ${tidy(val(H))}$`, ...(cost ? [`Independent letters add: $${k * 8} \\times ${tidy(val(H))} = ${tidy(k * 8 * val(H))}$. A Huffman code reaches this because every probability is a power of a half.`] : [])], { show: { table: { head: ['letter', 'probability'], rows: d.map((x, i) => [names[i], `$${T(Q(1, 2 ** x))}$`]) } }, data: { d, n: cost ? k * 8 : 1 } });
  }],
  ],
  'divergence': [
    [1650, 95, (r) => {
    const n = int(r, 4, 5), D = n === 4 ? [[1, 2, 3, 3], [1, 2, 3, 3], [2, 2, 2, 2]] : [[1, 2, 3, 4, 4], [2, 2, 2, 3, 3], [1, 3, 3, 3, 3]], a = shuffle(r, pick(r, D)), b = shuffle(r, pick(r, D)), rev = r() < 0.4, [p, s] = rev ? [b, a] : [a, b], kind = int(r, 0, 1), KL = sum(p.map((x, i) => Q(s[i] - x, 2 ** x))), CE = sum(p.map((x, i) => Q(s[i], 2 ** x))); if (!KL[0]) return null; const names = LET.slice(0, n), col = (d) => d.map((x) => `$${T(Q(1, 2 ** x))}$`), [cp, cs] = [col(a), col(b)], P1 = rev ? 'Q' : 'P', Q1 = rev ? 'P' : 'Q';
    return dp(kind ? `Letters truly follow ${P1}, but you use a code built to be optimal for ${Q1}. What is the average number of bits per letter?` : `What is $D(${P1} \\,\\|\\, ${Q1})$ in bits, the average under ${P1} of $\\log_2(${P1}/${Q1})$?`, val(kind ? CE : KL), 2, kind ? [`The code spends $\\log_2(1/${Q1})$ bits on each letter: ${s.join(', ')}.`, `Average under ${P1}, not ${Q1}: $${p.map((x, i) => `${T(Q(1, 2 ** x))} \\times ${s[i]}`).join(' + ')} = ${tidy(val(CE))}$`, `That is the entropy of ${P1} plus the divergence $D(${P1} \\,\\|\\, ${Q1}) = ${tidy(val(KL))}$.`] : [`$\\log_2(${P1}/${Q1})$ is ${p.map((x, i) => s[i] - x).join(', ')} in order.`, `Weight by ${P1}: $${p.map((x, i) => `${T(Q(1, 2 ** x))}(${s[i] - x})`).join(' + ')}$`, `$= ${tidy(val(KL))}$. The other order of P and Q usually gives something else.`], { show: { table: { head: ['letter', 'P', 'Q'], rows: names.map((x, i) => [x, cp[i], cs[i]]) } }, data: { p, s, kind } });
  }],
  ],
  'monte-carlo': [
    [1500, 80, (r) => {
    const kind = int(r, 0, 1), L = int(r, 1, 6), c = int(r, 1, 5), n = pick(r, [100, 400, 900, 2500, 10000]);
    if (kind === 0) { const p = pick(r, [0.1, 0.2, 0.5, 0.8, 0.9, 0.36, 0.64]), A = int(r, 2, 40), se = (A * Math.sqrt(p * (1 - p))) / Math.sqrt(n), d = se < 0.1 ? 5 : 4; return sig(`A shape sits inside a box of area ${A}. Of ${n} independent uniform points in the box, ${n * p} land in the shape. What is the estimated standard error of the resulting estimate of the shape's area?`, se, [`Estimate: $${A} \\times ${p} = ${tidy(A * p)}$. The hits are binomial.`, `The hit fraction has standard error $\\sqrt{${p} \\times ${tidy(1 - p)}/${n}} = ${tidy(Math.sqrt((p * (1 - p)) / n)).toFixed(5)}$.`, `Scale by ${A}: ${se.toFixed(d + 1)}`]); }
    const k = int(r, 1, 3), v = sub(Q(c * c * L ** (2 * k), 2 * k + 1), pow(Q(c * L ** k, k + 1), 2)), se = L * Math.sqrt(val(v) / n); return sig(`$\\int_0^{${L}} ${c === 1 ? '' : c}x${k > 1 ? `^${k}` : ''}\\,dx$ is estimated as ${L === 1 ? '' : `${L} times `}the average of the integrand at ${n} independent uniform points of $(0, ${L})$. What is the exact standard deviation of this estimate?`, se, [`For $f(U)$: $E[f^2] - E[f]^2 = ${T(Q(c * c * L ** (2 * k), 2 * k + 1))} - \\left(${T(Q(c * L ** k, k + 1))}\\right)^2 = ${T(v)}$`, `Averaging divides the standard deviation by $\\sqrt{${n}} = ${Math.sqrt(n)}$${L === 1 ? '' : `, and the length multiplies it by ${L}`}.`, `$${L === 1 ? '' : `${L} \\times `}\\sqrt{${T(v)}}/${Math.sqrt(n)} \\approx ${fig(se, 4)}$`], { data: { L, c, k, n } });
  }],
  ],
  'sampling-methods': [
    [1650, 95, (r) => {
    const kind = int(r, 0, 1);
    if (kind === 0) { const f0 = shape(r); if (!f0) return null; const [s, c, b] = f0, all = polyArea(c, 0, b), f = (x) => c.reduce((t, a, i) => t + a * x ** i, 0), xk = s.match(/^x(?:\^(\d))?\(/), kk = xk ? Number(xk[1] ?? 1) : 0, peak = xk ? Q(kk ** kk * b ** (kk + 1), (kk + 1) ** (kk + 1)) : s.startsWith(`${b * b} -`) ? Q(b * b) : Q(f(b)), acc = div(all, mul(peak, b)), k = int(r, 1, 9) * 10, x = div(k, acc); return exact(`To sample from the density proportional to $${s}$ on $[0, ${b}]$, you propose X uniform on $[0, ${b}]$ and accept it with probability $f(X)/\\max f$, where $f$ is that formula. What is the expected number of proposals needed for ${k} accepted samples?`, x, [`The largest value of $f$ on the interval is $${T(peak)}$ and its area is $${T(all)}$.`, `A proposal is accepted with probability area over box: $${T(all)} \\div \\left(${b} \\times ${T(peak)}\\right) = ${T(acc)}$`, `Expected proposals: $${k} \\div ${T(acc)} = ${T(x)}$`], { data: { c, b, k } }); }
    const n = 3, p = split(r, 10, 3), s = split(r, 10, 3), xs = sample(r, range(1, 9), 3).sort((a, b) => a - b), seen = [0, 1, 2].map(() => int(r, 0, 5)), N = seen.reduce((a, b) => a + b), x = val(div(sum(seen.map((m, i) => Q(m * p[i] * xs[i], s[i]))), N || 1)), self = r() < 0.5, y = val(div(sum(seen.map((m, i) => Q(m * p[i] * xs[i], s[i]))), N ? sum(seen.map((m, i) => Q(m * p[i], s[i]))) : 1)); if (N < 4 || seen.filter(Boolean).length < 2 || Math.abs(x - y) < 0.05) return null;
    return dp(`You want the mean of X under P, but the sample came from Q. The table shows how often each value was drawn. Using importance weights P/Q${self ? ', divided by their total so that they add to 1' : ' and dividing by the number of draws'}, what is the estimate?`, self ? y : x, 2, [`Weights $P/Q$: $${p.map((a, i) => T(Q(a, s[i]))).join(', ')}$`, `Weighted total of the values: $${T(sum(seen.map((m, i) => Q(m * p[i] * xs[i], s[i]))))}$`, self ? `Divide by the total weight $${T(sum(seen.map((m, i) => Q(m * p[i], s[i]))))}$: ${y.toFixed(3)}` : `Divide by the ${N} draws: ${x.toFixed(3)}`], { show: { table: { head: ['value', 'P', 'Q', 'times drawn'], rows: xs.map((x, i) => [x, p[i] / 10, s[i] / 10, seen[i]]) } }, data: { self } });
  }],
    [1850, 125, (r) => {
    const a = int(r, -7, 9), b = int(r, 1, 8), c = int(r, -7, 7); if (!c || !a) return null; const v1 = add(Q(b * b, 12), Q(4 * c * c, 45), Q(b * c, 6)), v2 = Q(c * c, 180), ratio = div(v1, mul(2, v2)), f = `${a} ${'+'} ${b === 1 ? '' : b}u ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}u^2`;
    return exact(`To estimate $E[f(U)]$ for $f(u) = ${f}$ with U uniform on $(0, 1)$, you can average $2m$ independent values $f(U_i)$, or $m$ pairs $\\frac12\\left(f(U_i) + f(1 - U_i)\\right)$. Both use $2m$ evaluations. How many times smaller is the variance of the second estimate?`, ratio, [`Plain: $\\operatorname{Var} f(U) = \\frac{${b * b}}{12} + \\left(${T(Q(b * c, 6))}\\right) + \\frac{4 \\cdot ${c * c}}{45} = ${T(v1)}$, divided by $2m$.`, `In a pair the linear part cancels. What is left varies as $${c === 1 ? '' : c === -1 ? '-' : c}\\left(U - \\frac12\\right)^2$, with variance $\\frac{${c * c}}{180}$, divided by $m$.`, `Ratio: $\\dfrac{${T(v1)}}{2} \\div ${T(v2)} = ${T(ratio)}$`], { data: { a, b, c } });
  }],
  ],
  'mixed-laws': [
    [1600, 85, (r) => {
    const b = int(r, 2, 8), at = int(r, 1, b - 1), low = int(r, 0, 4), jump = int(r, 1, 6), top = 10 - low - jump, kind = int(r, 0, 2); if (top < 1) return null; // F: low/10 atom at 0, then linear to b with an atom at `at`
    const slope = Q(top, 10 * b), ans = kind === 0 ? add(mul(slope, Q(at)), Q(jump, 10)) : kind === 1 ? add(mul(slope, Q(b * b, 2)), Q(jump * at, 10)) : null; const c = int(r, 1, b); const [ask, x, how] = [[`P(${at - 1 < 0 ? 0 : at - 1} < X \\le ${at})`, add(slope, Q(jump, 10)), `The smooth part gives $${T(slope)}$ over that interval, and the jump at ${at} is included.`], ['E[X]', ans, `Atom: $${at} \\times ${jump / 10}$${low ? '. The atom at 0 adds nothing' : ''}. Smooth part: density $${T(slope)}$ on $(0, ${b})$, giving $${T(mul(slope, Q(b * b, 2)))}$.`], [`P(X < ${c})`, add(Q(low, 10), mul(slope, c), c > at ? Q(jump, 10) : Q(0)), `${low ? `The atom at 0 gives ${low / 10}, t` : 'T'}he smooth part $${T(mul(slope, c))}$, and the atom at ${at} ${c > at ? `gives ${jump / 10}` : 'is not below ' + c}.`]][kind];
    return exact(`X has cumulative distribution function $F(x) = ${low ? `${low / 10} + ` : ''}${T(slope)}x$ for $0 \\le x < ${at}$, $F(x) = ${(low + jump) / 10} + ${T(slope)}x$ for $${at} \\le x \\le ${b}$, 0 before 0 and 1 after ${b}. What is $${ask}$?`, x, [`$F$ jumps by ${low ? `${low / 10} at 0 and by ` : ''}${jump / 10} at ${at}. Everywhere else it climbs with slope $${T(slope)}$.`, how, `$${T(x)}$`], { data: { low, jump, at, b, kind, c } });
  }],
  ],
  'lebesgue-integral': [
    [1750, 105, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 6), c = int(r, 1, 6), kind = int(r, 0, 3), k = int(r, 1, 4), p = int(r, 1, 3);
    const [f, lim, inner, how, name] = [
      [`\\int_0^1 \\left(${co(a)}x${k > 1 ? `^${k}` : ''} + ${b * c === 1 ? '' : b * c}n\\,\\mathbf 1_{(0, 1/(${c === 1 ? '' : c}n))}(x)\\right)dx`, add(Q(a, k + 1), b), Q(a, k + 1), `The bump has height $${b * c === 1 ? '' : b * c}n$ and width $1/(${c === 1 ? '' : c}n)$: area ${b} for every $n$. It escapes to 0 and is not lost from the integral.`, `no integrable function lies above all of them, so dominated convergence does not apply`],
      [`\\int_0^1 ${a}(n + 1)x^n(1 + ${b === 1 ? '' : b}x^{${k}})\\,dx`, Q(a * (1 + b)), Q(0), `$(n + 1)x^n$ has area 1 and piles up at $x = 1$, where the other factor is $${1 + b}$.`, 'the pointwise limit is 0 for $x < 1$, and no integrable function dominates'],
      [`\\int_0^${b === 1 ? '1' : `{${b}}`} \\frac{${a}nx^{${k}}}{${c} + nx}\\,dx`, Q(a * b ** k, k), null, `$\\frac{nx}{${c} + nx} \\to 1$ for $x > 0$ and never passes 1, so the integrand is at most $${a}x^{${k - 1}}$.`, 'dominated convergence applies, and the limit is $\\int ' + `${a}x^{${k - 1}}\\,dx$`],
      [`\\int_0^{${b}} ${a}x^{${p}}\\left(1 - \\tfrac{x}{${b * 1}}\\right)^{n}\\,n^{${p + 1}}\\,dx`, Q(a * fact(p) * b ** (p + 1)), Q(0), `Put $x = ${b}u/n$: the integral becomes $${a} \\cdot ${b}^{${p + 1}}\\int_0^n u^{${p}}(1 - u/n)^n\\,du$, dominated by $u^{${p}}e^{-u}$.`, `dominated convergence applies after the substitution, and the limit is $${a} \\cdot ${b}^{${p + 1}} \\cdot ${p}!$`]][kind];
    return exact(`What is the limit as $n \\to \\infty$ of $${f}$?`, lim, [how, `Here ${name}.`, inner && !(inner[0] === 0 && kind === 3) ? `Limit: $${T(lim)}$, while the integral of the pointwise limit is $${T(inner)}$.` : `Limit: $${T(lim)}$`], { data: { kind, a, b, c, k, p } });
  }],
  ],
  'given-sigma-algebra': [
    [1550, 85, (r) => {
    const n = pick(r, [6, 8, 9, 10, 12]), m = int(r, 2, 3), at = int(r, 1, n), c = int(r, -4, 4), [say, cell] = pick(r, [[`the remainder when $\\omega$ is divided by ${m}`, (w) => w % m], [`whether $\\omega$ is at most ${Math.floor(n / m)}`, (w) => w <= Math.floor(n / m)], [`$|\\omega - ${m + 1}|$`, (w) => Math.abs(w - m - 1)], [`the larger of $\\omega$ and ${Math.ceil(n / 2)}`, (w) => Math.max(w, Math.ceil(n / 2))]]), f = (w) => w * w + c * w, mine = range(1, n).filter((w) => cell(w) === cell(at)), wt = r() < 0.5 ? (w) => w : () => 1, x = Q(mine.reduce((s, w) => s + wt(w) * f(w), 0), mine.reduce((s, w) => s + wt(w), 0)); if (mine.length < 2 || mine.length === n || !c) return null;
    return exact(`$\\omega$ is drawn from 1 to ${n}, ${wt(2) === 1 ? 'all equally likely' : 'with probability proportional to $\\omega$'}. Let $\\mathcal G$ be the σ-algebra that knows only ${say}, and let $X = \\omega^2 ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}\\omega$. What is $E[X \\mid \\mathcal G]$ at $\\omega = ${at}$?`, x, [`$\\mathcal G$ cannot tell apart ${list(mine)}.`, `X there is ${mine.map(f).join(', ')}.`, `$E[X \\mid \\mathcal G]$ is constant on that set, equal to the average of X over it${wt(2) === 1 ? '' : `, weighted by ${mine.join(', ')}`}: $${T(x)}$`], { data: { n, at, c, mine, prop: wt(2) !== 1 } });
  }],
  ],
  'doob': [
    [1650, 85, (r) => {
    const n = int(r, 3, 12), k = int(r, 1, n - 1), kind = int(r, 0, 2), s = int(r, 1, 40), m = int(r, 1, 9), v = int(r, 1, 9);
    if (kind === 0) return exact(`$${row(n)}$ are independent with the same distribution, and their sum is $S$. What is $E[${row(k, 'X', ' + ')} \\mid S]$ when $S = ${s}$?`, Q(k * s, n), [`By symmetry every $E[X_i \\mid S]$ is the same.`, `They add to $E[S \\mid S] = S$, so each is $S/${n}$.`, `$\\frac{${k}}{${n}} \\times ${s} = ${T(Q(k * s, n))}$. No distribution was needed.`], { data: { n, k, s } });
    if (kind === 1 && (s - k * m) ** 2 > 7 * k * v) return null;
    if (kind === 1) return num(`$${row(n)}$ are independent, each with mean ${m} and variance ${v}, and S is their sum. After seeing $${row(k)}$, ${k > 1 ? 'which add to' : 'which is'} ${s}, what is $E[S^2 \\mid ${row(k)}]$?`, (s + (n - k) * m) ** 2 + (n - k) * v, ['What has been seen is a constant now. The rest is independent of it, so it keeps its ordinary mean and variance.', `Conditional mean of S: $${s} + ${n - k} \\times ${m} = ${s + (n - k) * m}$. Conditional variance: $${n - k} \\times ${v} = ${(n - k) * v}$.`, `$${s + (n - k) * m}^2 + ${(n - k) * v} = ${(s + (n - k) * m) ** 2 + (n - k) * v}$`], { data: { n, k, s, m, v } });
    const p = chance(r, [3, 4, 5]), need = int(r, 1, 3), left = n - k; if (left < need || left > 5) return null; const x = sum(range(need, left).map((i) => mul(choose(left, i), pow(p, i), pow(sub(1, p), left - i)))); const had = int(r, 0, k); return fraction(`A coin with heads probability $${T(p)}$ is tossed ${n} times. Let $M_k = P(\\text{at least } ${had + need} \\text{ heads in all} \\mid \\text{first } k \\text{ tosses})$. What is $M_{${k}}$ if the first ${k} toss${k === 1 ? '' : 'es'} gave ${plural(had, 'head')}?`, x, [`$M_k$ is a martingale: the best forecast given what is known so far.`, `${left} toss${left === 1 ? ' remains' : 'es remain'} and at least ${plural(need, 'head')} ${need === 1 ? 'is' : 'are'} needed.`, `$${T(x)}$`], { data: { p: val(p), left, need } });
  }],
  ],
  'covariance-matrices': [
    [1800, 110, (r) => {
    const [p, s, h] = pick(r, [[1, 2, 5], [2, 1, 5], [1, 1, 2], [1, 3, 10], [3, 1, 10], [2, 3, 13], [3, 2, 13], [1, 4, 17], [4, 1, 17], [2, 5, 29], [5, 2, 29], [3, 4, 25], [4, 3, 25]]), l1 = h * int(r, 1, 8), l2 = h * int(r, 0, 7); if (l1 <= l2) return null; const g = pick(r, [1, -1]), A = (l1 * p * p + l2 * s * s) / h, B = (g * (l1 - l2) * p * s) / h, D = (l1 * s * s + l2 * p * p) / h; const share = r() < 0.5; if (![A, B, D].every(Number.isInteger)) return null;
    return share ? exact(`X and Y have covariance matrix $${texMatrix([[A, B], [B, D]])}$. The first principal component is the unit combination $aX + bY$ with the largest variance. What fraction of the total variance does it carry?`, Q(l1, l1 + l2), [`The variances along the principal directions are the eigenvalues: $\\lambda^2 - ${A + D}\\lambda + ${A * D - B * B} = 0$.`, `$\\lambda = ${l1}$ and ${l2}, along $(${p}, ${g * s})$ and $(${-g * s}, ${p})$.`, `$\\frac{${l1}}{${l1 + l2}} = ${T(Q(l1, l1 + l2))}$`], { data: { A, B, D } }) : nums(`X and Y have covariance matrix $${texMatrix([[A, B], [B, D]])}$. Among all combinations $aX + bY$ with $a^2 + b^2 = 1$, what are the largest and smallest variances?`, [['Largest', l1], ['Smallest', l2]], [`The variance is $${A}a^2 + ${2 * B}ab + ${D}b^2$. Over unit vectors its extremes are the eigenvalues.`, `$\\lambda^2 - ${A + D}\\lambda + ${A * D - B * B} = 0$`, `$\\lambda = ${l1}$ and ${l2}, along $(${p}, ${g * s})$ and $(${-g * s}, ${p})$.`], { data: { A, B, D } });
  }],
  ],
};
export default Object.fromEntries(Object.entries(BACK).map(([id, levels]) => [id, levels.map(([rating, secs, make]) => [rating, secs, neat(make)])]));
