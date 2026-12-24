// Levels that ask for a judgement instead of a number: foundations and the pictures that were missing, from every part of the book.
// Keyed by skill, then by the position of the level in its skill. The level's rating and time stand in the skill itself.
import { int, pick, sample, shuffle, round, choose } from '../kit.js';
import { Q, T, val, range, tidy, truths, claims, changes, either, ranking, oneTrue, faulty, proof, Phi, list, plural } from './tools.js';

const tot = (xs) => xs.reduce((a, b) => a + b, 0), gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), plus = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
/** Options with different texts, without those in `not`. */
const uniq = (xs, not = []) => [...new Map(xs.map((x) => [x[0], x])).values()].filter((x) => !not.some((y) => y[0] === x[0]));

export default {
  // ---------- Chapter 1
  interpretations: { 1: (r) => {
    const p = int(r, 5, 95) / 100, e = pick(r, [0.01, 0.02, 0.05]), n = pick(r, [500, 1000, 2000, 4000, 5000, 8000, 10000, 20000]), v = (p * (1 - p)) / n, b = round(v / (e * e), 4), sv = Number(v.toPrecision(3)), wv = tidy(p * (1 - p)), wb = round(wv / (e * e), 1), [what, times] = pick(r, [['A pin lands point up', 'throws'], ['A seed sprouts', 'seeds'], ['A bent coin shows heads', 'flips'], ['A bolt is faulty', 'bolts']]); const tie = (x) => Math.abs(x - Math.floor(x) - 0.5) < 0.02; if (b >= 0.5 || b < 0.001 || Math.abs(b * e * e - v) > 1e-8 * n || tie((v / (e * e)) * 1e4) || tie(v / 10 ** (Math.floor(Math.log10(v)) - 2))) return null;
    const start = `${what} with probability ${p}, each time independently. `, A = `In ${n} ${times} the share has mean ${p} and variance $\\frac{${p} \\cdot ${tidy(1 - p)}}{${n}} \\approx ${sv.toFixed(10).replace(/0+$/, '')}$.`, B = `By Chebyshev, the share is off by ${e} or more with probability at most about ${b}.`, C = `This bound goes to 0 when the number of ${times} grows.`;
    return faulty(r, [
      { bad: -1, claim: `${start}Then in a long run the share is probably close to ${p}.`, lines: [A, B, C], says: [['var', sv], ['bound', b], ['limit', 0]] },
      { bad: 2, claim: `${start}Then in ${n} ${times} the share is surely less than ${e} away from ${p}.`, lines: [A, B, `So in ${n} ${times} a larger error than this can’t occur.`], says: [['var', sv], ['bound', b], ['miss', 0]], why: 'A small probability is left, and with bad luck this is what happens.' },
      { bad: 2, claim: `${start}Then the long-run share explains what the word “probability” means.`, lines: [A, B, `So “probability ${p}” means only that the share tends to ${p}, and no other idea of probability is needed.`], says: [['var', sv], ['bound', b], ['other', 0]], why: 'The line above speaks of a probability itself, so this goes round in a circle.' },
      { bad: 0, claim: `${start}Then Chebyshev says nothing about the share in ${n} ${times}.`, lines: [`In ${n} ${times} the share has mean ${p} and variance $${p} \\cdot ${tidy(1 - p)} = ${wv}$.`, `By Chebyshev, the share is off by ${e} or more with probability at most about ${wb}.`, 'This is more than 1, so it says nothing.'], says: [['var', wv], ['bound', wb], null], why: 'This is the spread of a single trial, not of an average over many.' },
    ], ['A probability may only be used for something that happens once.', 'Chebyshev’s inequality only holds for a bell curve.'], { data: { p, n, e } });
  } },
  // ---------- Chapter 2
  'counting-proofs': { 2: (r) => {
    const n = int(r, 4, 18), c = int(r, 2, 30), [who, team, head, badge] = pick(r, [['people', 'team', 'captain', 'colours for the captain’s shirt'], ['singers', 'choir', 'leader', 'songs for the leader to sing'], ['sailors', 'crew', 'skipper', 'caps for the skipper'], ['actors', 'cast', 'star', 'costumes for the star']]), V = c * n * 2 ** (n - 1);
    return proof(`$\\displaystyle\\sum_{k=1}^{${n}} ${c}k\\binom{${n}}{k} = ${c} \\cdot ${n} \\cdot 2^{${n - 1}} = ${V}$. Think of ${n} ${who}, a ${team} of any size with one ${head}, and ${c} ${badge}.`, [
      `Count, in two ways, the choices of a ${team}, of a ${head} in it, and of one of the ${c} ${badge.split(' ')[0]}.`,
      `Size first: there are $\\binom{${n}}{k}$ groups of size $k$, with $k$ possible ${head === 'skipper' ? 'skippers' : `${head}s`} and ${c} ${badge.split(' ')[0]} each. Add this over all $k$.`,
      `Or choose the ${head} first, in ${n} ways, and one of the ${c} ${badge.split(' ')[0]}.`,
      `Then each of the other ${n - 1} ${who} is in or out. This gives $2^{${n - 1}}$ groups.`,
      `Both ways count the same choices, so the sum is $${c} \\cdot ${n} \\cdot 2^{${n - 1}} = ${V}$.`,
    ], ['“In or out” for each person is also why a whole row of Pascal’s triangle adds up to a power of 2.', 'Choosing the special person first makes the sum disappear.'], { needs: [[], [0], [0], [2], [1, 3]], data: { n, c } });
  } },
  // ---------- Chapter 3
  'countable-additivity': { 1: (r) => {
    const make = [
      () => { const n = int(r, 2, 90); return [`On a space of ${n} results, all results can have the same probability.`, true, `Each has $\\frac{1}{${n}}$, and these add up to 1.`, ['equal', n]]; },
      () => { const n = int(r, 1, 9); return [`On $\\{${n}, ${n + 1}, ${n + 2}, \\dots\\}$, without end, all results can have the same probability.`, false, 'If it is 0, the sum is 0. If it is larger, the sum has no limit. It never is 1.', ['equal', 1e6]]; },
      () => { const n = int(r, 2, 9); return [`On $\\{1, 2, 3, \\dots\\}$, all results can have positive probability, each ${n} times as likely as the next.`, true, 'The probabilities shrink fast enough to add up to 1.', ['geometric', n]]; },
      () => { const n = int(r, 2, 60); return [`On the interval from 0 to ${n}, every single point can have positive probability.`, false, 'At most 10 points can have a tenth or more, at most 100 a hundredth or more, and so on. That is a list, and the points don’t fit in a list.', ['everyPoint', n]]; },
      () => { const n = int(r, 2, 60); return [`A point is uniform on the interval from 0 to ${n}. Each point has probability 0, and still some point comes.`, true, 'Adding up works only for a list of events. The points of an interval can’t be listed.', ['pointZero', n]]; },
      () => { const n = int(r, 2, 6), w = ['', '', 'a coin', 'a spinner with three sectors', 'a spinner with four sectors', 'a spinner with five sectors', 'a die'][n]; return [`The endless records of ${w} can be written in one numbered list.`, false, 'For any such list, change the first entry of the first record, the second of the second, and so on. The new record isn’t in it.', ['list', 'records', n]]; },
      () => { const n = int(r, 2, 5); return [`All rows of ${n} whole numbers can be written in one numbered list.`, true, 'Go by the sum of the sizes: for each sum there are only finitely many rows.', ['list', 'rows', n]]; },
      () => { const n = int(r, 1, 9); return [`The number of tries until success number ${n} has a space of results that can be listed.`, true, 'It is a whole number, or “never”.', ['list', 'count', n]]; },
      // Here the numbers decide.
      () => { const [a, b] = pick(r, [[1, 2], [2, 3], [1, 1], [1, 1], [1, 3], [3, 2], [2, 1], [3, 1], [4, 3], [5, 4], [3, 4]]), s = b === 1 ? a : `${a}/${b}`; return [`On $\\{1, 2, 3, \\dots\\}$, the probability of each $k$ can be proportional to $\\frac{1}{${s === 1 ? 'k' : `k^{${s}}`}}$.`, a > b, a > b ? 'These numbers have a finite sum, since the power is more than 1.' : 'These numbers have no finite sum, since the power is not more than 1. No factor makes it 1.', ['power', a / b]]; },
      () => { const a = int(r, 1, 9), b = int(r, 2, 9); return a === b || a % b === 0 && b === 1 ? null : [`On $\\{1, 2, 3, \\dots\\}$, the probability of each $k$ can be proportional to $\\left(\\frac{${a}}{${b}}\\right)^k$.`, a < b, a < b ? 'Each is a fixed fraction of the one before, so the sum is finite.' : 'These numbers grow, so they have no finite sum.', ['ratio', a / b]]; },
      () => { const n = int(r, 3, 30), m = n + pick(r, [-2, -1, 0, 1, 2]); return m < 2 ? null : [`There can be ${m} disjoint events with probability $\\frac{1}{${n}}$ each.`, m <= n, `Together they would have $\\frac{${m}}{${n}}${m <= n ? '' : ' > 1'}$.`, ['apart', m, n]]; },
      () => { const n = int(r, 3, 30), m = n + pick(r, [-2, -1, -1, 0, 1]); return m < 2 ? null : [`In every space, at most ${m} results have a probability of more than $\\frac{1}{${n}}$.`, m >= n - 1, `With ${n} of them the sum would be above 1. ${n - 1} are possible.`, ['most', m, n]]; },
    ], items = sample(r, make, 4).map((f) => f()); if (items.includes(null)) return null;
    return truths(r, 'A space of results may be finite, endless like the whole numbers, or as large as an interval. Which statements are true?', items, { head: 'Statement', yes: 'is true', no: 'is false', end: 'Probabilities add up over a list, even an endless one, but not over an interval. There, lengths and areas take over.', data: { items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 4
  independence: { 0: (r) => {
    const p = int(r, 5, 95) / 100, q = int(r, 5, 95) / 100, f = (x) => round(x, 4); if (p === q) return null;
    return claims(r, `$A$ and $B$ are independent, with $P(A) = ${p}$ and $P(B) = ${q}$. Which statements are true?`, [
      ['or', (v) => `At least one of them happens with probability $${v}$.`, f(p + q - p * q), [f(Math.min(p + q, 1)), f(p * q)], 'Add both and take off the part counted twice, which is the product.'],
      ['only', (v) => `$A$ happens without $B$ with probability $${v}$.`, f(p * (1 - q)), [p, f(Math.abs(p - q))], 'If $A$ and $B$ are independent, so are $A$ and “not $B$”.'],
      ['given', (v) => `If $B$ did not happen, $A$ has probability $${v}$.`, p, [f(p * (1 - q)), f(1 - q)], 'What $B$ did makes no difference to $A$.'],
      ['neither', (v) => `Neither happens with probability $${v}$.`, f((1 - p) * (1 - q)), [f(1 - p * q), f(Math.max(0, 1 - p - q))], 'The complements are independent as well, so multiply.'],
      ['apart', '$A$ and $B$ can never happen together.', false, 'Then $A$ would rule $B$ out, the strongest kind of dependence. Independent events overlap in the product.'],
      ['same', '$A$ and “$A$ and $B$” are independent too.', false, 'If the second one happens, the first one must have happened.'],
    ], { data: { p, q } });
  } },
  // ---------- Chapter 5
  'monty-hall': { 0: (r) => {
    const [a, b, c] = range(1, 3).map(() => int(r, 1, 12)), S = a + b + c; if (a === 2 * b || a === 2 * c) return null;
    return claims(r, `A prize is behind door 1, 2 or 3, with chances in the ratio ${a} : ${b} : ${c}. You pick door 1. The host knows where it is and opens another door with no prize. If he has a choice, he tosses a fair coin. Now he opens door 3. Which statements are true?`, [
      ['two', (v) => `The prize is behind door 2 with probability $${v}$.`, Q(2 * b, 2 * b + a), [Q(2, 3), Q(b, a + b)], 'If the prize is behind door 2, he must open door 3. If it is behind door 1, he does so only half of the time.'],
      ['open', (v) => `After your pick, and before he moved, the chance that he would open door 3 was $${v}$.`, Q(a + 2 * b, 2 * S), [Q(1, 2), Q(a + b, S)], 'Add half of the chance of door 1 and all of the chance of door 2.'],
      ['stay', 'Your chance with door 1 is the same as before he opened a door.', b === c, 'It stays the same only if doors 2 and 3 were equally good, so that he opens each just as often.'],
      ['switch', 'It is better to change to door 2 than to stay.', 2 * b > a, `Compare the weights: ${b} for door 2, and half of ${a} for door 1.`],
      ['other', (v) => `If he had opened door 2, the prize would be behind door 3 with probability $${v}$.`, Q(2 * c, 2 * c + a), [Q(c, a + c), Q(2, 3)], 'Now doors 2 and 3 change parts.'],
      ['habit', 'If he always opened door 2 when he had the choice, the prize would now be behind door 2 for sure.', true, 'With this habit he opens door 3 only when he must.'],
    ], { data: { a, b, c } });
  } },
  // ---------- Chapter 7
  'which-model': { 0: (r) => {
    const f = () => pick(r, ['1/2', '1/3', '1/4', '2/3', '2/5', '1/6', '3/5']), make = {
      fixed: [() => { const n = int(r, 4, 40), p = f(); return [`${n} seeds sprout with probability ${p} each, independently: the number that sprout`, 'A fixed number of independent trials with one probability: binomial.', ['trials', n]]; }, () => { const n = int(r, 4, 40), k = int(r, 1, 6); return [`${n} throws of a die: the number of ${['', 'ones', 'twos', 'threes', 'fours', 'fives', 'sixes'][k]}`, 'A fixed number of independent trials with one probability: binomial.', ['trials', n]]; }],
      first: [() => { const p = f(); return [`a key that works with probability ${p} on each try, independently: the tries until it works`, 'Trials until the first success: geometric.', ['until', 1]]; }, () => { const k = int(r, 6, 20); return [`a fair die with ${k} faces: the throws until the first ${int(r, 1, k)}`, 'Trials until the first success: geometric.', ['until', 1]]; }],
      later: [() => { const k = int(r, 2, 9), p = f(); return [`calls that reach a buyer with probability ${p} each, independently: the calls until buyer number ${k}`, 'Trials until a later success: negative binomial.', ['until', k]]; }, () => { const k = int(r, 2, 9); return [`flips of a coin until head number ${k}: the number of flips`, 'Trials until a later success: negative binomial.', ['until', k]]; }],
      pool: [() => { const N = int(r, 12, 40), m = int(r, 3, N - 5), n = int(r, 3, 8); return [`${n} of ${N} people are drawn by lot, and ${m} of the ${N} play chess: the chess players drawn`, 'Nobody is drawn twice, so the draws depend on each other: hypergeometric.', ['pool', N, m, n]]; }],
      rate: [() => { const l = int(r, 2, 40); return [`calls come independently at a steady ${l} an hour: the calls in the next hour`, 'Rare events at a steady rate, with no upper limit: Poisson.', ['rate', l]]; }, () => { const l = int(r, 2, 40); return [`raindrops hit a roof independently, ${l} a second on average: the hits in one second`, 'Rare events at a steady rate, with no upper limit: Poisson.', ['rate', l]]; }],
      none: [() => { const n = int(r, 4, 20); return [`${n} throws of a die: the number of different faces seen`, 'Each throw counts or not, depending on the throws before it.', ['other', n]]; }, () => { const n = int(r, 5, 30), g = f(), p = g === '1/2' ? '2/3' : g; return [`${n} days, each like the day before with probability ${p}: the number of wet days`, 'The days are linked: each depends on the one before.', ['other', n]]; }, () => { const n = int(r, 3, 12); return [`${n} coins, each bent in its own way: the number of heads`, 'The trials are independent, but each has another probability.', ['other', n]]; }],
    }, [name, right] = pick(r, [['binomial', 'fixed'], ['geometric', 'first'], ['negative binomial, but not geometric', 'later'], ['hypergeometric', 'pool'], ['Poisson', 'rate']]), rest = Object.keys(make).filter((k) => k !== right), k = right === 'pool' ? 1 : int(r, 1, 2);
    const items = shuffle(r, [...sample(r, make[right], k), ...sample(r, rest, 4 - k).map((x) => pick(r, make[x]))]).map((g) => g()), is = { trials: 'binomial', pool: 'hypergeometric', rate: 'Poisson' }, of = (c) => (c[0] === 'until' ? (c[1] === 1 ? 'geometric' : 'negative binomial, but not geometric') : is[c[0]]);
    return truths(r, `Which of these numbers have a distribution that is ${name}?`, items.map(([t, why, c]) => [t, of(c) === name, why]), { head: 'Number', yes: 'does', no: 'does not', end: 'Ask what is fixed in advance: the number of trials, the number of successes, or only a rate.', data: { name, items: items.map((x) => ['is', name, ...x[2]]) } });
  } },
  'pinned-trial': { 0: (r) => {
    const n = int(r, 4, 10), k = int(r, 2, n - 1), [a, d] = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]]), W = choose(n - 1, k - 1), all = choose(n, k), one = Q(a ** k * (d - a) ** (n - k), d ** n), part = Q(a ** k, d ** k), [what, thing] = pick(r, [['Each seed germinates', 'seed'], ['Each call reaches a buyer', 'call'], ['Each shot hits', 'shot'], ['Each launch leaves on time', 'launch'], ['Each egg hatches', 'egg']]); if (one[1] > 2e6) return null;
    const claim = (x) => `${what} with probability $\\frac{${a}}{${d}}$, independently. Success number ${k} comes at exactly ${thing} number ${n} with probability $${T(x)}$.`, A = `The last success stands at place ${n}. The other ${k - 1} can lie anywhere before it, in $\\binom{${n - 1}}{${k - 1}} = ${W}$ ways.`, B = `Each of these orders has probability $\\left(\\frac{${a}}{${d}}\\right)^{${k}}\\left(\\frac{${d - a}}{${d}}\\right)^{${n - k}} = ${T(one)}$.`, C = (w, x) => `So the probability is $${w} \\cdot ${T(x)} = ${T(mul(Q(w), x))}$.`, says = (w, x) => [['ways', w], ['one', val(x)], ['all', w * val(x)]];
    return faulty(r, [
      { bad: -1, claim: claim(mul(Q(W), one)), lines: [A, B, C(W, one)], says: says(W, one) },
      { bad: 0, claim: claim(mul(Q(all), one)), lines: [`The ${k} successes can lie anywhere among the ${n} places, in $\\binom{${n}}{${k}} = ${all}$ ways.`, B, C(all, one)], says: says(all, one), why: 'The last place is taken: the count ends with a success.' },
      { bad: 1, claim: claim(mul(Q(W), part)), lines: [A, `Each of these orders has ${k} successes, so its probability is $\\left(\\frac{${a}}{${d}}\\right)^{${k}} = ${T(part)}$.`, C(W, part)], says: says(W, part), why: 'The failures must happen too, and each of them has its own factor.' },
    ].filter((v) => v.bad < 1 || W * val(part) <= 1), ['The tries are not independent.', 'The first try can’t be a success.', 'The orders overlap, so their probabilities can’t simply be added up.', 'After a success the next one is less likely, so the factors change.'], { data: { n, k, a, d } });
  } },
  // ---------- Chapter 8
  'doubling-games': { 0: (r) => {
    const s = int(r, 1, 20), M = int(r, 4, 14), cap = s * 2 ** M, k = int(r, 2, 5), h = pick(r, [0.6, 0.7, 0.55, 0.65]), l = pick(r, [0.4, 0.3, 0.45, 0.35]);
    return changes(r, `A fair coin is flipped until the first head. If that is flip $n$, the prize is £$${s === 1 ? '' : `${s} \\times `}2^n$, but never more than £${cap}.`, 'the expected prize', [
      ['the limit is twice as high', 1, `This adds one more step of the doubling, worth £${s}.`, { cap: 2 * cap }],
      [`heads come with probability ${h}`, -1, 'The game ends sooner, and the prizes are smaller.', { h }],
      [`heads come with probability ${l}`, 1, 'The game lasts longer, and the prizes are larger.', { h: l }],
      ['a prize over the limit is not paid at all', -1, 'Then the longest games bring nothing.', { over: 0 }],
      [`the prize is £$${s === 1 ? '' : `${s} \\times `}2^{n-1}$, with the same limit`, -1, 'All prizes are halved, apart from those at the limit.', { s: s / 2 }],
      [`the prize is £$${s === 1 ? '' : `${s} \\times `}${k + 1}^n$, with the same limit`, 1, 'The prizes rise faster to the same limit.', { g: k + 1 }],
      ['a new fair coin is used for every flip', 0, 'All that counts is that each flip is fair and independent.', { coins: 2 }],
      ['tails end the game instead of heads', 0, 'With a fair coin the two sides have the same part.', { h: 0.5, side: 1 }],
    ], { h: 0.5, s, g: 2, cap, over: 1 }, { end: `Here each of the first ${M} flips is worth £${s} on average, and all the rest together one more £${s}.` });
  } },
  'mean-by-layers': { 0: (r) => {
    const m = int(r, 3, 5), t = [...sample(r, range(3, 97), m - 1)].sort((a, b) => b - a).map((x) => x / 100), E = tidy(1 + tot(t)), what = pick(r, ['number of children in a household', 'number of visits a repair takes', 'number of flights a parcel takes', 'number of times a film is seen']);
    return proof(`The ${what} is $X$, from 1 to ${m}, with ${list(t.map((x, i) => `$P(X \\ge ${i + 2}) = ${x}$`))}. Then $E[X] = ${E}$.`, [
      `For each $k$ from 1 to ${m}, let $I_k$ be 1 if $X \\ge k$, and 0 if not.`,
      `Exactly $X$ of these are 1, so $X = I_1 + \\dots + I_{${m}}$.`,
      `Take means. They add up, although the $I_k$ depend on each other: $E[X] = E[I_1] + \\dots + E[I_{${m}}]$.`,
      `The mean of $I_k$ is $P(X \\ge k)$, so $E[X] = 1 + ${t.join(' + ')} = ${E}$.`,
    ], ['Each $I_k$ is one layer of the bars, and the layers are easier to add than the columns.', 'For a count that starts at 1 or 0, the mean is the sum of the tail probabilities.'], { data: { t } });
  } },
  // ---------- Chapter 9
  'standard-units': { 0: (r) => {
    const items = sample(r, ['maths', 'history', 'art', 'physics', 'music', 'Latin', 'biology'], 4).map((w) => { const m = int(r, 30, 70), s = int(r, 3, 16), x = m + int(r, -12, 26), z = (x - m) / s; return [`${w}: ${x} marks, where the mean is ${m} and the standard deviation ${s}`, Math.exp(z), [x, m, s], `$\\frac{${x} - ${m}}{${s}} \\approx ${round(z, 2)}$`]; });
    const raw = items.map((x) => x[2][0] - x[2][1]), ord = (v) => v.map((_, i) => i).sort((a, b) => v[b] - v[a]).join(''); if (ord(raw) === ord(items.map((x) => x[1]))) return null;
    return ranking(r, 'One pupil took four tests. Put the results in order, from the best to the worst compared with the others who took the same test. Use standard units.', items, { gap: 1.12, head: 'Test', steps: ['Count how many standard deviations each mark lies above the mean of its own test.'], end: 'The marks alone, or their distances from the mean, would give another order.' });
  } },
  // ---------- Chapter 10
  densities: { 0: (r) => {
    const w = range(1, 3).map(() => int(r, 1, 6)), h1 = int(r, 2, 30), h2 = int(r, 2, 30), left = 100 - w[0] * h1 - w[1] * h2, h3 = left / w[2]; if (left < 2 || !Number.isInteger(h3) || new Set([h1, h2, h3]).size < 3) return null;
    const h = [h1, h2, h3].map((x) => x / 10), a = w.map((x, i) => tidy((x * h[i]) / 10)), at = [0, w[0], w[0] + w[1], w[0] + w[1] + w[2]].map((x) => x / 10), name = (i) => `between ${at[i]} and ${at[i + 1]}`, P = (i, v) => [`$X$ lies ${name(i)} with probability ${v}.`, ['P', at[i], at[i + 1], v]], trues = [0, 1, 2].map((i) => P(i, a[i])), falses = [];
    for (const i of [0, 1, 2]) { if (h[i] < 1 && h[i] !== a[i]) falses.push(P(i, h[i])); const s = tidy(h[i] / tot(h)), t = round(s, 2); if (Math.abs(t - a[i]) > 0.02) falses.push(P(i, t)); for (const j of [0, 1, 2]) if (i !== j && a[i] !== a[j]) (a[i] > a[j] ? trues : falses).push([`$X$ is more likely to lie ${name(i)} than ${name(j)}.`, ['more', at[i], at[i + 1], at[j], at[j + 1]]]); }
    if (Math.max(...h) > 1) falses.push(['This can’t be a density, since it is more than 1 in places.', ['no']]); const odd = (x) => x[1][0] === 'more' && Math.sign(h[at.indexOf(x[1][1])] - h[at.indexOf(x[1][3])]) !== (trues.includes(x) ? 1 : -1);
    const good = trues.filter((x) => x[1][0] === 'P' || odd(x)), top = Math.max(...h);
    return oneTrue(r, `The picture shows the density of $X$. It is ${h[0]} ${name(0)}, then ${h[1]} up to ${at[2]}, and ${h[2]} up to ${at[3]}. Which statement is true?`, good, uniq(falses, trues), [
      'Probabilities are areas under the density, not heights.', `The three areas are ${w.map((x, i) => `$${x / 10} \\cdot ${h[i]} = ${a[i]}$`).join(', ')}.`, 'A density may be more than 1, as long as the whole area is 1.',
    ], { show: { plot: { x: [0, at[3]], y: [0, tidy(top * 1.15)], curves: [[[at[0], 0], [at[0], h[0]], [at[1], h[0]], [at[1], h[1]], [at[2], h[1]], [at[2], h[2]], [at[3], h[2]], [at[3], 0]]] } } });
  } },
  'uniform-variables': { 0: (r) => {
    const L = int(r, 8, 40), c = int(r, 1, L - 4), d = int(r, c + 1, L - 1), [what, unit] = pick(r, [['The wait for a bus', 'minutes'], ['The length of an offcut', 'cm'], ['The time to load a page', 'seconds'], ['The age of a coin', 'years']]), claim = (x) => `${what} is uniform between 0 and ${L} ${unit}. If it is more than ${c}, it is also more than ${d} with probability $${T(x)}$.`, B = (x) => `The part above ${d} has length $${L} - ${d} = ${x}$.`, C = (x, y) => `So the probability is $${T(Q(x, y))}$.`.replace(/\$$/, '$');
    if (2 * d === L + c) return null;
    return faulty(r, [
      { bad: -1, claim: claim(Q(L - d, L - c)), lines: [`Given that it is more than ${c}, it is uniform between ${c} and ${L}, a length of ${L - c}.`, B(L - d), C(L - d, L - c)], says: [['room', L - c], ['part', L - d], ['p', (L - d) / (L - c)]] },
      { bad: 0, claim: claim(Q(L - d, L)), lines: [`It is uniform between 0 and ${L}, a length of ${L}, also when it is known to be more than ${c}.`, B(L - d), C(L - d, L)], says: [['room', L], ['part', L - d], ['p', (L - d) / L]], why: 'The part from 0 is ruled out now, so the rest must be scaled up.' },
      { bad: 0, claim: claim(Q(L - (d - c), L)), lines: [`What has passed doesn’t matter. From ${c} on it starts afresh, uniform on a length of ${L}.`, `It must go on for more than $${d} - ${c} = ${d - c}$, which leaves a length of ${L - d + c}.`, C(L - d + c, L)], says: [['room', L], ['part', L - d + c], ['p', (L - d + c) / L]], why: 'Only the exponential forgets. Here the end stays where it was.' },
      { bad: 1, claim: claim(Q(d - c, L - c)), lines: [`Given that it is more than ${c}, it is uniform between ${c} and ${L}, a length of ${L - c}.`, `The part asked for has length $${d} - ${c} = ${d - c}$.`, C(d - c, L - c)], says: [['room', L - c], ['part', d - c], ['p', (d - c) / (L - c)]], why: 'This is the stretch where the value is too small, the wrong side.' },
    ], ['Lengths can’t be used, as single points have probability 0.', 'A condition turns the uniform into another shape.'], { data: { L, c, d } });
  } },
  // ---------- Chapter 11
  exponentials: { 0: (r) => {
    const m = int(r, 3, 60), s = int(r, 1, m - 1), t = int(r, 1, 2 * m), [what, it] = pick(r, [['The wait for a call', 'the call'], ['The wait for a taxi', 'the taxi'], ['The time until a bulb fails', 'the failure'], ['The wait for the next customer', 'the customer']]), P = (x) => `e^{-${T(x)}}`, claim = (x) => `${what} is exponential with mean ${m} minutes. ${plural(s, 'minute')} ${s === 1 ? 'has' : 'have'} passed without it. Then it takes more than ${t} more with probability $${x}$.`, A = `A fresh wait lasts more than ${plural(t, 'minute')} with probability $${P(Q(t, m))}$.`, E = Math.exp(-t / m);
    return faulty(r, [
      { bad: -1, claim: claim(P(Q(t, m))), lines: [A, `The exponential has no memory: the time still to come has mean ${m}, like a fresh wait.`, `So the probability is $${P(Q(t, m))}$.`], says: [['fresh', E], ['rest', m], ['p', E]] },
      { bad: 1, claim: claim(P(Q(t, m - s))), lines: [A, `${plural(s, 'minute')} of the wait ${s === 1 ? 'is' : 'are'} over, so the time still to come has mean $${m} - ${s} = ${m - s}$.`, `So the probability is $${P(Q(t, m - s))}$.`], says: [['fresh', E], ['rest', m - s], ['p', Math.exp(-t / (m - s))]], why: `Nothing brings ${it} closer: waiting so far earns no credit.` },
      { bad: 1, claim: claim(P(Q(s + t, m))), lines: [A, `In all it must last more than $${s} + ${t} = ${s + t}$, so the probability now is $${P(Q(s + t, m))}$.`, `This is less than $${P(Q(t, m))}$, so ${it} is overdue.`], says: [['fresh', E], ['p', Math.exp(-(s + t) / m)], null], why: 'The part that is over is known, so its probability must be divided out.' },
      { bad: 0, claim: claim(`1 - ${P(Q(t, m))}`), lines: [`A fresh wait lasts more than ${plural(t, 'minute')} with probability $1 - ${P(Q(t, m))}$.`, `The exponential has no memory: the time still to come has mean ${m}, like a fresh wait.`, `So the probability is $1 - ${P(Q(t, m))}$.`], says: [['fresh', 1 - E], ['rest', m], ['p', 1 - E]], why: 'This is the chance of an earlier end. The tail is the other part.' },
    ], ['A wait can’t have a mean, since it might never end.', 'The rate would have to be known, and the mean is not enough.', 'After such a long wait the time still to come is shorter on average than a wait that has just begun, so its mean has to be made smaller first.'], { data: { m, s, t } });
  } },
  'gamma-beta': { 1: (r) => {
    const v = [...range(2, 9).map((x) => x / 10), 1, ...range(3, 24).map((x) => x / 2), ...range(13, 20)], a = pick(r, v), b = pick(r, v), look = ([p, q]) => [p / (p + q), Math.sqrt((p * q) / ((p + q) ** 2 * (p + q + 1)))], [m, s] = look([a, b]), other = [[b, a], [0.5, 0.5], [1, 1], [0.5, 4], [4, 0.5], [2 * a, 2 * b], [a + 6, b + 6], ...range(1, 6).map(() => [pick(r, v), pick(r, v)])].filter((x) => { const [n, t] = look(x); return Math.abs(n - m) > 0.12 || Math.max(s / t, t / s) > 1.4; }), name = ([p, q]) => [`$\\text{Beta}(${p}, ${q})$`, [p, q]];
    const f = (x) => x ** (a - 1) * (1 - x) ** (b - 1), xs = range(1, 99).map((i) => i / 100), all = tot(xs.map(f)) / 100, ys = xs.map((x) => f(x) / all), top = Math.min(6, 1.1 * Math.max(...ys)), end = (c) => (c < 1 ? 'shoots up' : c === 1 ? 'ends at a height that is not 0' : 'goes down to 0');
    return oneTrue(r, 'The picture shows the density of a beta distribution. Which one is it?', [name([a, b])], uniq(other.map(name), [name([a, b])]), [
      'Near 0 the curve goes like $x^{a - 1}$, near 1 like $(1 - x)^{b - 1}$. A parameter below 1 makes it shoot up there, 1 leaves an open end, and more than 1 brings it down to 0.', `Here $a = ${a}$, so it ${end(a)} on the left. And $b = ${b}$, so it ${end(b)} on the right.`, `The mean is $\\frac{a}{a + b} = \\frac{${a}}{${a + b}} \\approx ${round(m, 2)}$. The larger $a + b$, the narrower the hill.`,
    ], { data: { a, b }, show: { plot: { x: [0, 1], y: [0, round(Math.max(top, 1.5), 2)], curves: [xs.map((x, i) => [x, round(ys[i], 3)]).filter((p) => p[1] <= Math.max(top, 1.5))] } } });
  } },
  // ---------- Chapter 12
  'bell-geometry': { 3: (r) => {
    const v = int(r, 11, 999) / 10, d = tidy(2 * v), what = pick(r, ['The error of a scale', 'The change of a price', 'The drift of a clock']);
    return proof(`${what} has density $f(x) = \\frac{1}{\\sqrt{${tidy(2 * v)}\\pi}}\\,e^{-x^2/${d}}$. The number ${v} in it is its variance.`, [
      'The curve is the same on both sides of 0, so the mean is 0, and the variance is $\\int x^2 f(x)\\,dx$.',
      `The slope of the curve is $f'(x) = -\\frac{x}{${v}}f(x)$, so $x^2 f(x) = -${v}\\,x f'(x)$.`,
      `Integrate this by parts: $\\int x^2 f(x)\\,dx = \\left[-${v}\\,x f(x)\\right] + ${v}\\int f(x)\\,dx$.`,
      'The bracket is 0 at both ends, since $f$ dies out much faster than $x$ grows.',
      `The whole area under $f$ is 1, so the variance is $${v} \\cdot 1 = ${v}$.`,
    ], ['The bell’s own slope contains the factor $x$. That is what makes the integral easy.', 'So the two numbers in the formula of the normal density really are its mean and its variance.'], { needs: [[], [], [1], [2], [0, 3]], data: { v } });
  } },
  // ---------- Chapter 14
  'correlation-of-data': { 0: (r) => {
    const n = 4, xs = range(1, n).map(() => int(r, 0, 9)), ys = range(1, n).map(() => int(r, 0, 9)), R = (x, y) => { const a = tot(x) / x.length, b = tot(y) / y.length, s = (u, p, w, q) => tot(u.map((t, i) => (t - p) * (w[i] - q))); return s(x, a, y, b) / Math.sqrt(s(x, a, x, a) * s(y, b, y, b)); }, now = R(xs, ys); if (!(Math.abs(now) > 0.25) || Math.abs(now) > 0.95 || new Set(xs.map((x, i) => `${x},${ys[i]}`)).size < n) return null;
    const k = int(r, 2, 9), c = int(r, 1, 20), far = (x, y) => { const g = R([...xs, x], [...ys, y]) - now; return Math.abs(g) > 0.15 && [`the point $(${x}, ${y})$ is added`, Math.sign(g), g > 0 ? 'Far out, it pulls the cloud towards a rising line.' : 'Far out, it pulls the cloud towards a falling line.', { xs: [...xs, x], ys: [...ys, y] }]; }, big = int(r, 15, 30), mx = tot(xs) / n, my = tot(ys) / n;
    return changes(r, `The data are ${list(xs.map((x, i) => `$(${x}, ${ys[i]})$`))}. Their correlation is $r = ${round(now, 2)}$.`, '$r$', [
      [`all $x$ are multiplied by ${k}`, 0, 'Standard units hide the scale.', { xs: xs.map((x) => k * x) }], [`${c} is added to all $y$`, 0, 'Only distances from the mean count.', { ys: ys.map((y) => y + c) }],
      [`all $y$ are multiplied by $-${k}$`, -Math.sign(now), 'This turns the cloud upside down, so $r$ changes its sign.', { ys: ys.map((y) => -k * y) }], ['$x$ and $y$ change places', 0, 'The formula treats both alike.', { xs: ys, ys: xs }],
      ['each point is written down twice', 0, 'The cloud keeps its shape. There is just more ink.', { xs: [...xs, ...xs], ys: [...ys, ...ys] }], Number.isInteger(mx) && Number.isInteger(my) && [`the point $(${mx}, ${my})$ is added, the middle of the cloud`, 0, 'It lies at the mean of both, so it adds nothing to any of the sums.', { xs: [...xs, mx], ys: [...ys, my] }],
      far(big, big), far(big, -big), far(big, 0),
    ].filter(Boolean).map((x) => x), { xs, ys }, { end: 'The correlation has no unit. It only sees the shape of the cloud, and one far point can change that.' });
  } },
  // ---------- Chapter 15
  'seeing-and-doing': { 0: (r) => {
    const [easy, hard, did] = pick(r, [['small stones', 'large stones', 'cleared'], ['light burns', 'deep burns', 'healed'], ['mild cases', 'severe cases', 'cured'], ['short routes', 'long routes', 'on time']]), n = range(1, 4).map(() => int(r, 2, 20) * 10), k = [0.65, 0.2, 0.6, 0.2].map((b, i) => Math.round(n[i] * (b + int(r, 0, 30) / 100))), rate = k.map((x, i) => x / n[i]), all = [(k[0] + k[1]) / (n[0] + n[1]), (k[2] + k[3]) / (n[2] + n[3])], share = [n[1] / (n[0] + n[1]), n[3] / (n[2] + n[3])], sg = (x) => Math.sign(x), pc = (x) => `${round(100 * x, 1)}%`; if ([rate[0] - rate[2], rate[1] - rate[3], all[0] - all[1]].some((x) => Math.abs(x) < 0.01) || Math.abs(share[0] - share[1]) < 0.15) return null;
    const same = sg(rate[0] - rate[2]) === sg(rate[1] - rate[3]), flip = same && sg(rate[0] - rate[2]) !== sg(all[0] - all[1]), G = tidy(round((100 * (rate[0] * (n[0] + n[2]) + rate[1] * (n[1] + n[3]))) / tot(n), 0));
    const items = sample(r, [
      either(r, 'A', 'B', `did better on ${easy} than`, sg(rate[0] - rate[2]), `The rates are ${pc(rate[0])} for A and ${pc(rate[2])} for B.`, ['rate', 0]), either(r, 'A', 'B', `did better on ${hard} than`, sg(rate[1] - rate[3]), `The rates are ${pc(rate[1])} for A and ${pc(rate[3])} for B.`, ['rate', 1]),
      either(r, 'A', 'B', 'did better on all taken together than', sg(all[0] - all[1]), `The rates are ${pc(all[0])} for A and ${pc(all[1])} for B.`, ['total']), either(r, 'A', 'B', `had a larger share of ${hard} than`, sg(share[0] - share[1]), `The shares are ${pc(share[0])} for A and ${pc(share[1])} for B.`, ['hard']),
      ['The better one in the total is also the better one in both groups.', same && !flip, same ? (flip ? 'The groups turn the comparison round. The total mixes easy and hard work in unequal shares.' : 'Here the groups and the total agree.') : 'Each of the two is better in one of the groups.', ['agree']],
    ], 4);
    return truths(r, `A dealt with ${n[0]} ${easy} (${k[0]} ${did}) and ${n[1]} ${hard} (${k[1]} ${did}). B dealt with ${n[2]} ${easy} (${k[2]} ${did}) and ${n[3]} ${hard} (${k[3]} ${did}). Which statements are true?`, items, { head: 'Statement', yes: 'is true', no: 'is false', end: `To compare fairly, give both the same mix. On this whole mix A would reach about ${G}%.`, data: { n, k, items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 21
  clt: { 0: (r) => {
    const n = int(r, 10, 100) * 4, sd = Math.sqrt(n) / 2, k = Math.round(n / 2 + (int(r, -14, 14) / 10) * sd), kind = pick(r, ['ge', 'gt', 'le', 'lt', 'eq']), mid = 2 * k === n, R = (x) => [`The area to the right of ${x}`, ['right', x]], L = (x) => [`The area to the left of ${x}`, ['left', x]], M = (x, y) => [`The area between ${x} and ${y}`, ['mid', x, y]];
    if (mid) return null;
    const [say, right, wrong, why] = { ge: [`at least ${k}`, R(k - 0.5), [R(k), R(k + 0.5), R(k - 1), L(k - 0.5), L(k + 0.5)], `The bar of ${k} belongs to it, and it starts at ${k - 0.5}.`], gt: [`more than ${k}`, R(k + 0.5), [R(k), R(k - 0.5), R(k + 1), L(k + 0.5), L(k - 0.5)], `The bar of ${k} is left out, and it ends at ${k + 0.5}.`], le: [`at most ${k}`, L(k + 0.5), [L(k), L(k - 0.5), L(k + 1), R(k + 0.5), R(k - 0.5)], `The bar of ${k} belongs to it, and it ends at ${k + 0.5}.`], lt: [`fewer than ${k}`, L(k - 0.5), [L(k), L(k + 0.5), L(k - 1), R(k - 0.5), R(k + 0.5)], `The bar of ${k} is left out, and it starts at ${k - 0.5}.`], eq: [`exactly ${k}`, M(k - 0.5, k + 0.5), [M(k, k + 1), M(k - 1, k + 1), M(k - 1, k), R(k), L(k)], `The bar of ${k} goes from ${k - 0.5} to ${k + 0.5}.`] }[kind];
    return oneTrue(r, `A fair coin is flipped ${n} times. A normal curve with the same mean and standard deviation, ${n / 2} and ${round(sd, 2)}, stands in for the bars of the binomial. Which area comes closest to the probability of ${say} heads?`, [right], wrong, ['Each whole number has a bar of width 1, with the number in its middle.', why, `This half step matters because one bar is not negligible against a standard deviation of ${round(sd, 2)}.`], { data: { n, k, kind } });
  } },
  // ---------- Chapter 22
  'how-it-converges': { 0: (r) => {
    const p = int(r, 1, 4), k = int(r, 2, 10), c = int(r, 1, 60), a = int(r, 1, 3), K = c * k ** p, pw = (x) => (p === 1 ? x : `${x}^${p}`), den = a === 1 ? 'n' : `n^${a}`; if (K > 99999) return null;
    return proof(`$E${pw('|X_n - X|')} = \\frac{${c}}{${den}}$ for all $n$. Then $P(|X_n - X| \\ge \\frac{1}{${k}}) \\to 0$.`, [
      p === 1 ? `Put $Y = |X_n - X|$. It is never negative.` : `Put $Y = |X_n - X|^${p}$. It is never negative, and $|X_n - X| \\ge \\frac{1}{${k}}$ says the same as $Y \\ge \\frac{1}{${k ** p}}$.`,
      `Markov’s inequality for $Y$ gives $P\\left(Y \\ge \\frac{1}{${k ** p}}\\right) \\le ${k ** p}\\,E[Y]$.`,
      `Put in the mean: the bound is $\\frac{${k ** p} \\cdot ${c}}{${den}} = \\frac{${K}}{${den}}$.`,
      'This tends to 0 when $n$ grows, and the probability is squeezed between it and 0.',
    ], [`Nothing is special about $\\frac{1}{${k}}$. The same works for every distance, so $X_n \\to X$ in probability.`, 'A small mean leaves little room for large values. That is all Markov says.'], { data: { p, k, c, a } });
  } },
  // ---------- Chapter 24
  stationary: { 1: (r) => {
    const row = () => { const a = int(r, 1, 8), b = int(r, 1, 9 - a); return [a, b, 10 - a - b]; }, M = [row(), row(), row()], cut = (i, j, k) => (10 - M[j][j]) * (10 - M[k][k]) - M[j][k] * M[k][j], raw = [cut(0, 1, 2), cut(1, 0, 2), cut(2, 0, 1)], g = raw.reduce(gcd), w = raw.map((x) => x / g), S = tot(w), mixed = pick(r, [[1, 0, 2], [0, 2, 1], [2, 1, 0]]).map((i) => w[i]), k = int(r, 2, 9), col = (v) => `\\begin{pmatrix}${v.join(' \\\\ ')}\\end{pmatrix}`; if (new Set(w).size < 3 || S > 99) return null; const back = M.map((q) => tot(q.map((x, j) => x * w[j])));
    if (back.every((x, i) => x === 10 * w[i])) return null;
    return claims(r, `A chain moves by $P = \\begin{pmatrix}${M.map((q) => q.map((x) => x / 10).join(' & ')).join(' \\\\ ')}\\end{pmatrix}$, with the present state in the rows. Which statements are true?`, [
      ['left', `$vP = v$ for the row $v = (${w.join(', ')})$.`, true, 'Row times matrix moves the weights one step along the chain, and these come out unchanged.'], ['mixed', `$vP = v$ for the row $v = (${mixed.join(', ')})$.`, false, 'One step along the chain changes these weights.'],
      ['column', `$Pu = u$ for the column $u = ${col(w)}$.`, false, 'Matrix times column takes an average over the next step. That is another question, and here the answer is not $u$.'], ['ones', `$Pu = u$ for the column $u = ${col([1, 1, 1])}$.`, true, 'Each row of $P$ adds up to 1.'],
      ['share', (v) => `In the long run, state 1 has a share of $${v}$.`, Q(w[0], S), [Q(1, 3), Q(M[0][0], 10)], `The row that $P$ keeps is $(${w.join(', ')})$ times any number. Divide it by its sum ${S}.`], ['scaled', `If $vP = v$, then the row $${k}v$ is kept as well.`, true, 'The equation fixes only the ratios. The sum 1 must be asked for separately.'],
    ], { data: { M, w, mixed } });
  } },
  // ---------- Chapter 25
  'uneven-rates': { 0: (r) => {
    const t1 = int(r, 1, 6), t2 = t1 + int(r, 1, 6), [a, b, c] = range(1, 3).map(() => int(r, 0, 10) * 2), [what, one] = pick(r, [['Calls', 'call'], ['Customers', 'customer'], ['Taxis', 'taxi'], ['Orders', 'order']]), A = ((a + b) / 2) * t1, B = ((b + c) / 2) * (t2 - t1); if (new Set([a, b, c]).size < 3 || a + b === 0 || b + c === 0 || A === B) return null;
    const N = (u, w, v) => [`Between hour ${u} and hour ${w}, ${v} are expected.`, ['N', u, w, v]], none = (u, w, v) => [`No ${one} comes between hour ${u} and hour ${w} with probability $e^{-${v}}$.`, ['none', u, w, v]], more = (x, y, yes) => [`More are expected ${x ? `in the first ${plural(t1, 'hour')}` : `from hour ${t1} to hour ${t2}`} than ${y ? `in the first ${plural(t1, 'hour')}` : `from hour ${t1} to hour ${t2}`}.`, ['more', ...(x ? [0, t1, t1, t2] : [t1, t2, 0, t1])]]; void more;
    const trues = [N(0, t1, A), N(t1, t2, B), N(0, t2, A + B), none(0, t1, A), none(t1, t2, B), A > B ? more(1, 0) : more(0, 1)], bad = [N(0, t1, a * t1), N(0, t1, b * t1), N(0, t1, Math.abs(b - a)), N(t1, t2, b * (t2 - t1)), N(t1, t2, c * (t2 - t1)), N(0, t2, tidy(((a + c) / 2) * t2)), N(0, t2, c * t2), none(0, t1, b), none(0, t1, a), none(t1, t2, c), A > B ? more(0, 1) : more(1, 0)].filter((x) => x[1][0] === 'more' || x[1][3] > 0);
    return oneTrue(r, `${what} arrive as a Poisson process whose rate changes. The picture shows the rate per hour against time: ${a} at the start, ${b} after ${plural(t1, 'hour')}, ${c} after ${plural(t2, 'hour')}, with straight lines between. Which statement is true?`, trues, uniq(bad, trues), [
      'The expected number is the area under the rate, not a height.', `The first part has area $\\frac{${a} + ${b}}{2} \\cdot ${t1} = ${A}$, the second $\\frac{${b} + ${c}}{2} \\cdot ${t2 - t1} = ${B}$.`, 'The count is Poisson with this area as its mean, so an empty stretch has probability $e^{-\\text{area}}$.',
    ], { show: { plot: { x: [0, t2], y: [0, Math.max(a, b, c) + 2], curves: [[[0, a], [t1, b], [t2, c]]], points: [[0, a, ''], [t1, b, ''], [t2, c, '']] } } });
  } },
  // ---------- Chapter 32
  'built-to-detect': { 0: (r) => {
    const n = int(r, 9, 90), s = int(r, 4, 30), al = pick(r, [0.05, 0.05, 0.1, 0.025]), Z = { 0.05: 1.645, 0.1: 1.282, 0.025: 1.96 }[al], d = int(r, 1, 20), m = int(r, 20, 200), pow = 1 - Phi(Z - (d * Math.sqrt(n)) / s), k = int(r, 2, 4), c = int(r, 5, 50); if (pow < 0.2 || pow > 0.85) return null;
    return changes(r, `${n} independent readings with standard deviation ${s} are used to test whether the mean is ${m} against a larger one, at level ${al}. In truth it is ${m + d}.`, 'the power of the test', [
      [`${k * n} readings are taken`, 1, 'The average becomes more precise, so the truth stands out more.', { n: k * n }], [`the readings have standard deviation ${s + int(r, 1, 9)}`, -1, 'More noise hides the difference.', { s: s + 1 }],
      [`the level is ${al / 10}`, -1, 'A stricter rule gives fewer false alarms and misses more.', { al: al / 10 }], [`the true mean is ${m + d + int(r, 1, 9)}`, 1, 'A larger difference is easier to see.', { d: d + 1 }],
      ['the test is made two-sided, at the same level', -1, 'Half of the level is spent on the other side, so the bar on this side is higher.', { two: true }], [`${c} is added to every reading, to the mean tested and to the true mean`, 0, 'Only the difference matters.', { m: m + c }],
      ['all is measured in a unit half as large', 0, 'Difference and spread are both doubled.', { s: 2 * s, d: 2 * d }], [`the true mean is ${m + d}, but ${m + 2 * d} was hoped for`, 0, 'Hopes don’t change the readings.', { hope: 1 }],
    ], { n, s, d, al, m }, { end: 'Power depends on the difference in units of the standard error, and on how strict the level is.' });
  } },
  // ---------- Chapter 35
  'sampling-methods': { 1: (r) => {
    const cut = () => { const a = int(r, 1, 8), b = int(r, 1, 9 - a); return [a, b, 10 - a - b]; }, p = cut(), q = cut(), xs = sample(r, range(1, 12), 3).sort((a, b) => a - b), m = range(1, 3).map(() => int(r, 1, 9)), N = tot(m), sum = (w) => m.reduce((t, k, i) => plus(t, mul(Q(k * xs[i]), w[i])), Q(0)), W = p.map((x, i) => Q(x, q[i])), U = p.map((x, i) => Q(q[i], x)), plain = Q(tot(m.map((k, i) => k * xs[i])), N), S = sum(W), V = sum(U), three = xs.reduce((t, x, i) => plus(t, mul(Q(x), W[i])), Q(0)); if (p.some((x, i) => x === q[i]) || S[1] > 999 || V[1] > 999) return null;
    const row = (v) => list(v.map((x) => String(x))), est = (s, k) => Q(s[0], s[1] * k), claim = (x) => `Under $P$, $X$ is ${row(xs)} with probabilities ${row(p.map((x) => x / 10))}. A sample of ${N} was drawn from $Q$ instead, with probabilities ${row(q.map((x) => x / 10))}. It has these values ${row(m)} times. The importance sampling estimate of $E_P[X]$ is about ${round(val(x), 3)}.`, A = (w) => `The weights of the three values are $${w.map(T).join('$, $')}$.`, B = (s) => `Each draw adds its weight times its value. Together this is $${T(s)}$.`, C = (s, k) => `Divide by ${k === N ? `the ${N} draws` : 'the 3 values'}: about ${round(val(est(s, k)), 3)}.`, says = (w, s, k) => [['weight', val(w[0])], ['total', val(s)], ['estimate', round(val(est(s, k)), 3)]];
    return faulty(r, [
      { bad: -1, claim: claim(est(S, N)), lines: [A(W), B(S), C(S, N)], says: says(W, S, N) },
      { bad: 0, claim: claim(est(V, N)), lines: [A(U), B(V), C(V, N)], says: says(U, V, N), why: 'Upside down: a value that is drawn too rarely must count for more.' },
      { bad: 1, claim: claim(est(three, N)), lines: [A(W), `Each value adds its weight times itself. Together this is $${T(three)}$.`, C(three, N)], says: says(W, three, N), why: 'A value counts as often as it was drawn.' },
      { bad: 2, claim: claim(est(S, 3)), lines: [A(W), B(S), C(S, 3)], says: says(W, S, 3), why: 'The average is taken over the whole sample, not over the possible values.' },
    ].filter((v) => v.bad !== 2 || N !== 3), ['A sample from another distribution can’t tell anything about this one.', `The plain average ${round(val(plain), 2)} is already right, whatever the distribution was.`], { data: { p, q, xs, m } });
  } },
  // ---------- Chapter 40
  'key-integrals': { 1: (r) => {
    const c = int(r, 1, 9), d = int(r, 0, 12), b = int(r, 1, 6), pw = r() < 0.6, k = int(r, 2, 6), top = c * b * b + d, inner = `${c === 1 ? '' : c}x^2${d ? ` + ${d}` : ''}`, body = pw ? `u^{${k}}` : 'e^{-u}', f = pw ? k : 'exp', I = (coef, lo, hi) => [`$${coef[1] === 1 ? (coef[0] === 1 ? '' : coef[0]) : T(coef)}\\displaystyle\\int_{${lo}}^{${hi}} ${body}\\,du$`, [val(coef), lo, hi, f]], h = Q(1, 2 * c);
    const right = I(h, d, top), far = (c * b) ** 2 + d, wrong = uniq([I(h, 0, b), ...(r() < 0.4 ? [I(Q(2 * c), d, top)] : []), ...(r() < 0.4 ? [I(Q(1), d, top)] : []), I(Q(1, 2), d, top), I(Q(1, c), d, top), ...(pw && (d / top) ** (k + 1) < 1e-5 ? [] : [I(h, 0, top)]), I(h, d, b), ...(pw && c > 1 && far < 400 ? [I(h, d, far)] : []), ...(pw && c > 1 ? [I(Q(1, 4 * c), d, top)] : [])].filter((x) => x[1][1] < x[1][2]), [right]); if (top > 99) return null;
    return oneTrue(r, `Put $u = ${inner}$ into $\\displaystyle\\int_0^{${b}} ${pw ? `x\\left(${inner}\\right)^{${k}}` : `x\\,e^{-(${inner})}`}\\,dx$. What does it become?`, [right], wrong, [
      `$du = ${2 * c}x\\,dx$, so $x\\,dx = \\frac{1}{${2 * c}}\\,du$. The factor $x$ is just what is needed.`, `The limits change too. For $x = 0$, $u = ${d}$, and for $x = ${b}$, $u = ${top}$.`, 'Three things are replaced: the function, the small step and the limits.',
    ], { data: { c, d, b, f } });
  }, 2: (r) => {
    const b = int(r, 1, 5), m = int(r, 1, 24), n = int(r, 2, 6), B = Q(m * b ** (n + 1), n + 1), R = Q(b ** (n + 2), (n + 1) * (n + 2)), claim = (x) => `$\\displaystyle\\int_0^{${b}} (x + ${m})(${b} - x)^{${n}}\\,dx = ${T(x)}$`, A = `Take $f = x + ${m}$ and $g' = (${b} - x)^{${n}}$. Then $f' = 1$ and $g = -\\frac{(${b} - x)^{${n + 1}}}{${n + 1}}$.`, F = `The boundary part $fg$ is 0 at ${b}. At 0 it is $-${T(B)}$, so $\\left[fg\\right] = ${T(B)}$.`, half = Q(b ** (n + 2), n + 1), G = (x) => `Minus the integral of $f'g$ is $\\int_0^{${b}} \\frac{(${b} - x)^{${n + 1}}}{${n + 1}}\\,dx = ${T(x)}$.`, D = (x, y) => `Together $${T(x)} + ${T(y)} = ${T(plus(x, y))}$.`, wrongG = Q(b ** n);
    return faulty(r, [
      { bad: -1, claim: claim(plus(B, R)), lines: [A, F, G(R), D(B, R)], says: [['g0', -(b ** (n + 1)) / (n + 1)], ['edge', val(B)], ['rest', val(R)], ['all', val(B) + val(R)]] },
      { bad: 1, claim: claim(R), lines: [A, `The boundary part $\\left[fg\\right]$ is 0, since $${b} - x$ is 0 at ${b}.`, G(R), `Together this is $${T(R)}$.`], says: [['g0', -(b ** (n + 1)) / (n + 1)], ['edge', 0], ['rest', val(R)], ['all', val(R)]], why: 'There are two ends, and only one of them gives nothing.' },
      { bad: 2, claim: claim(plus(B, half)), lines: [A, F, G(half), D(B, half)], says: [['g0', -(b ** (n + 1)) / (n + 1)], ['edge', val(B)], ['rest', val(half)], ['all', val(B) + val(half)]], why: `Integrating the power once more brings another factor, 1 over ${n + 2}.` },
      { bad: 0, claim: claim(plus(Q(m * n * b ** (n - 1)), wrongG)), lines: [`Take $f = x + ${m}$ and $g' = (${b} - x)^{${n}}$. Then $f' = 1$ and $g = -${n}(${b} - x)^{${n - 1}}$.`, `The boundary part is $\\left[fg\\right] = ${m * n * b ** (n - 1)}$.`, `Minus the integral of $f'g$ is $\\int_0^{${b}} ${n}(${b} - x)^{${n - 1}}\\,dx = ${b ** n}$.`, D(Q(m * n * b ** (n - 1)), wrongG)], says: [['g0', -n * b ** (n - 1)], ['edge', m * n * b ** (n - 1)], ['rest', b ** n], ['all', m * n * b ** (n - 1) + b ** n]], why: 'This is the slope of the power. What is needed has the power as its slope.' },
    ], ['A product may only be integrated if both factors are powers of the same base.', 'The two factors must be taken the other way round, or the rule fails.'], { data: { b, m, n } });
  } },
};
