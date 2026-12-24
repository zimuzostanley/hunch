// Levels that ask for a judgement instead of a number: chapters 1 to 12.
// Keyed by skill, then by the position of the level in its skill. The level's rating and time stand in the skill itself.
import { int, pick, sample, shuffle, round, choose, fact, gcd } from '../kit.js';
import { Q, T, val, range, tidy, truths, changes, either, ranking, oneTrue, faulty, plural, list, weighted, pr } from './tools.js';

const hund = (r, a, b) => int(r, a, b) / 100, sgn = (x) => (Math.abs(x) < 1e-9 ? 0 : Math.sign(x));
/** Chance that a player who needs a more wins gets them before the other gets b. */
const race = (a, b) => (a === 0 ? 1 : b === 0 ? 0 : (race(a - 1, b) + race(a, b - 1)) / 2);
const many = (word) => { const n = {}; for (const c of word) n[c] = (n[c] ?? 0) + 1; return Object.values(n).reduce((x, k) => x / fact(k), fact(word.length)); };

export default {
  // ---------- Chapter 1
  'at-least-one': { 1: (r) => {
    const items = range(1, 4).map(() => { const k = pick(r, [6, 8, 10, 12, 20, 36, 52, 100]), n = Math.max(1, Math.round(k * (0.25 + r() * 1.6))); return [`${plural(n, 'try').replace('trys', 'tries')} with chance $\\frac{1}{${k}}$ each`, 1 - (1 - 1 / k) ** n, [k, n], `$1 - \\left(1 - \\frac{1}{${k}}\\right)^{${n}} \\approx ${round(1 - (1 - 1 / k) ** n, 3)}$`]; });
    return ranking(r, 'In each case the tries are independent. Put the cases in order, from the largest chance of at least one success to the smallest.', items, { gap: 1.012, steps: ['The number of tries over the number of sides gives a first idea. With $n$ tries at $\\frac{1}{k}$, the chance is near $1 - e^{-n/k}$.'], end: 'When two ratios are equal, the case with fewer sides wins. De Méré lost money by thinking that they were the same.' });
  } },
  'fair-shares': { 0: (r) => {
    const items = range(1, 4).map(() => { const a = int(r, 1, 5), b = int(r, 1, 6), N = Math.max(a, b) + int(r, 1, 5); return [`first to ${N} wins, the score is ${N - a} to ${N - b}`, race(a, b), [N, N - a, N - b], `the first player still needs ${a}, the second ${b}: share ${round(race(a, b), 3)}.`]; });
    return ranking(r, 'Four games of two equal players were cut short. Put them in order, from the largest fair share of the pot for the first player to the smallest.', items, { gap: 1.06, head: 'Game', steps: ['Only the rounds still needed count, not those already won.'], end: 'A share is the chance of winning from here. The past enters only through the score.' });
  } },
  'dutch-book': { 0: (r) => {
    const pay = pick(r, [20, 50, 100]), items = range(1, 4).map(() => { const k = int(r, 2, 4), exact = r() < 0.7, total = pay + pick(r, [-9, -6, -4, -2, 0, 2, 5, 8]), cut = sample(r, range(1, total - 1), k - 1).sort((a, b) => a - b), p = [...cut, total].map((c, i) => c - (i ? cut[i - 1] : 0)); return [`${exact ? 'exactly' : 'at most'} one of ${k} outcomes happens; tickets cost £${list(p).replace(/, | and /g, (m) => `${m}£`)}`, exact && total < pay, exact ? `You pay £${total} and get £${pay} back, whatever happens.` : `You pay £${total}, and if none of them happens you get nothing.`, ['sure', exact, p, pay]]; });
    return truths(r, `A ticket on an outcome pays £${pay} if it happens. In which rows does buying one ticket on every outcome give a sure profit?`, items, { yes: 'does', no: 'does not', end: 'Prices are safe from such a trick only if they behave like probabilities: over all outcomes they add up to the full payment.', data: { items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 2
  arrangements: { 0: (r) => {
    const items = range(1, 4).map(() => { const n = int(r, 4, 8), k = int(r, 2, Math.min(5, n)), L = sample(r, [...'ABCDEFGHKLMNPRST'], k), w = [...L, ...range(1, n - k).map(() => pick(r, L))].sort().join(''); return [w.split('').join(' '), many(w), w, `${n} letters, ${many(w)} strings.`]; });
    return ranking(r, 'From each row of letters you make strings that use all of them. Put the rows in order, from the most different strings to the fewest.', items, { gap: 1.01, head: 'Letters', steps: ['Start from all orders of the letters, and divide by the orders of each group of equal letters.'], end: 'Equal letters cost more than one letter less: a group of $k$ divides by $k!$.' });
  } },
  'stars-bars': { 0: (r) => {
    const n = int(r, 3, 7), k = int(r, 2, 5); if (n === k) return null;
    const other = () => pick(r, [[n, k], [n, k], [k - 1, n + 1], [n + 1, k], [n - 1, k], [n, k + 1], [k, n], [k - 1, n]].filter(([, y]) => y > 1)), [w, all] = [(x, y) => choose(x + y - 1, y - 1), choose(n + k - 1, k - 1)], same = (x, y, why) => [w(x, y) === all, `${why} There are $\\binom{${x + y - 1}}{${y - 1}} = ${w(x, y)}$, against ${all}.`], [a, b] = other(), [c, d] = other(), [e, f] = other(), [g, h] = other(), up = pick(r, [n, n + k, n + k, n + k + 1]), top = pick(r, [[n, k - 1], [n, k], [n - 1, k], [n - 1, k - 1]].filter(([, y]) => y > 1));
    const items = sample(r, [
      [`ways to share ${a} equal coins among ${b} children, where some may get none`, ...same(a, b, 'The coins are the stars.'), ['share', 0, a, b]],
      [`ways to share ${n} different coins among ${k} children, where some may get none`, false, `Each coin chooses for itself: $${k}^{${n}}$.`, ['words']],
      [`ways to share ${up} equal coins among ${k} children, where each gets at least one`, up === n + k, `First everybody gets one. That leaves ${up < k ? 'too few' : up - k} to share freely.`, ['share', 1, up, k]],
      [`results of throwing ${c} equal dice with ${d} faces, when only the numbers of each face are written down`, ...same(c, d, 'A result says how many dice show each face.'), ['share', 0, c, d]],
      [`strings of ${n} letters from an alphabet of ${k}`, false, `Order counts here: $${k}^{${n}}$.`, ['words']],
      [`ways to choose ${e} scoops from ${f} flavours, with repeats, when order plays no part`, ...same(e, f, 'A choice says how many scoops of each flavour.'), ['share', 0, e, f]],
      ...(top ? [[`solutions of $${top[1] === 2 ? 'x_1' : 'x_1 + \\dots'} + x_{${top[1]}} \\le ${top[0]}$ in whole numbers from 0 up`, ...same(top[0], top[1] + 1, `The unused rest is one more unknown, so it is like ${top[1] + 1} children.`), ['upto', ...top]]] : []),
      [`rows made of ${g} stars and ${plural(h - 1, 'bar')}`, ...same(g, h, 'The bars cut the stars into groups.'), ['rows', g, h]],
    ], 4);
    return truths(r, `Which of these numbers are equal to $\\binom{${n + k - 1}}{${k - 1}}$?`, items, { head: 'The number of', yes: 'is', no: 'is not', end: 'Stars and bars counts how often each type is taken. It needs equal things and different receivers.', data: { n, k, items: items.map((x) => x[3]) } });
  } },
  committees: { 0: (r) => {
    const P = int(r, 3, 14), S = int(r, 4, 14), t = int(r, 3, Math.min(5, S, P)), all = choose(P + S, t), no = choose(S, t), other = choose(P, t), K = choose(P + S - 1, t - 1), row = all * fact(t), A = pick(r, ['pianists', 'doctors', 'painters', 'pilots']), B = pick(r, ['singers', 'nurses', 'dancers', 'sailors']);
    const L1 = `There are $\\binom{${P + S}}{${t}} = ${all}$ teams in all.`, L2 = `$\\binom{${S}}{${t}} = ${no}$ of them have none of the ${A}.`, claim = (x) => `From ${P} ${A} and ${S} ${B}, one can choose ${x} different teams of ${t} with at least one of the ${A}.`; if (other === no) return null;
    return faulty(r, [
      { bad: -1, claim: claim(all - no), lines: [L1, L2, `All others have at least one: $${all} - ${no} = ${all - no}$.`], says: [['all', all], ['none', no], ['some', all - no]] },
      { bad: 2, claim: claim(P * K), lines: [`One of the ${A} can be chosen in ${P} ways.`, `The other ${t - 1} members can be chosen from the ${P + S - 1} people left in $\\binom{${P + S - 1}}{${t - 1}} = ${K}$ ways.`, `Together this gives $${P} \\cdot ${K} = ${P * K}$ teams.`], says: [['first', P], ['rest', K], ['some', P * K]], why: `A team with several of the ${A} comes up once for each of them.` },
      { bad: 1, claim: claim(all - other), lines: [L1, `The teams to leave out are those with none of the ${B}: $\\binom{${P}}{${t}} = ${other}$.`, `What is left is $${all} - ${other} = ${all - other}$.`], says: [['all', all], ['none', other], ['some', all - other]], why: `Teams of ${A} only are allowed. The opposite of “at least one” is “none of the ${A}”.` },
      { bad: 0, claim: claim(row - no), lines: [`The ${P + S} people give $${range(0, t - 1).map((i) => P + S - i).join(' \\cdot ')} = ${row}$ teams.`, L2, `All others have at least one: $${row} - ${no} = ${row - no}$.`], says: [['all', row], ['none', no], ['some', row - no]], why: 'This counts each team once for every order in which its members can be named.' },
    ], [`Some teams have more ${B} than ${A}.`, 'The members of a team must be chosen one after the other.', 'A team without any of them has been left out twice.', `The number of ${B} plays no part in the answer.`], { sound: 0.25, data: { P, S, t } });
  } },
  'inclusion-exclusion': { 0: (r) => {
    const g = int(r, 2, 6), a = g * int(r, 2, 6), b = g * int(r, 2, 7), N = int(r, 300, 3000), l = (a * b) / gcd(a, b), f = (x) => Math.floor(N / x); if (a % b === 0 || b % a === 0 || f(a * b) === f(l) || N % a === 0) return null;
    const claim = (x) => `${x} of the numbers from 1 to ${N} are multiples of ${a} or of ${b}.`, A = `$${N} \\div ${a}$, rounded down, gives ${f(a)} multiples of ${a}.`, B = `$${N} \\div ${b}$, rounded down, gives ${f(b)} multiples of ${b}.`, C = `A number is counted twice if it is a multiple of ${l}. There are ${f(l)} of these.`, end = (x, y, z) => `So there are $${x} + ${y} - ${z} = ${x + y - z}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(f(a) + f(b) - f(l)), lines: [A, B, C, end(f(a), f(b), f(l))], says: [['a', f(a)], ['b', f(b)], ['both', f(l)], ['any', f(a) + f(b) - f(l)]] },
      { bad: 2, claim: claim(f(a) + f(b) - f(a * b)), lines: [A, B, `A number is counted twice if it is a multiple of $${a} \\cdot ${b} = ${a * b}$. There are ${f(a * b)} of these.`, end(f(a), f(b), f(a * b))], says: [['a', f(a)], ['b', f(b)], ['both', f(a * b)], ['any', f(a) + f(b) - f(a * b)]], why: `${a} and ${b} share a factor, so smaller numbers are already multiples of both.`, fix: `The first one is ${l}.` },
      { bad: 0, claim: claim(f(a) + 1 + f(b) - f(l)), lines: [`$${N} \\div ${a}$, rounded up, gives ${f(a) + 1} multiples of ${a}.`, B, C, end(f(a) + 1, f(b), f(l))], says: [['a', f(a) + 1], ['b', f(b)], ['both', f(l)], ['any', f(a) + 1 + f(b) - f(l)]], why: 'The last multiple would be beyond the end of the range.' },
      { bad: 3, claim: claim(f(a) + f(b) - 2 * f(l)), lines: [A, B, C, `So there are $${f(a)} + ${f(b)} - 2 \\cdot ${f(l)} = ${f(a) + f(b) - 2 * f(l)}$.`], says: [['a', f(a)], ['b', f(b)], ['both', f(l)], ['any', f(a) + f(b) - 2 * f(l)]], why: 'A number that was counted twice has to stay in the count once.' },
    ], ['0 should have been counted too.', `Every multiple of ${a} is also one of ${b}.`, 'The two lists have no number in common.', 'The larger of the two numbers should be used first.'], { sound: 0.22, data: { a, b, N } });
  } },
  birthday: { 1: (r) => {
    const items = range(1, 4).map(() => { const N = pick(r, [50, 100, 365, 1000, 5000, 10000, 50000, 100000, 1000000]), x = 0.03 + r() * r() * 2.4, n = Math.max(3, Math.round(Math.sqrt(2 * x * N))), y = (n * (n - 1)) / 2 / N; return [`${n} items, ${N} labels`, 1 - Math.exp(-y), [n, N], `${(n * (n - 1)) / 2} pairs, so about ${round(y, 2)} matching pairs are expected.`]; });
    return ranking(r, 'Each item gets one of the labels at random, independently. Put the cases in order, from the most likely to have two items with the same label to the least likely.', items, { gap: 1.12, steps: ['Count pairs, not items: each pair matches with chance 1 over the number of labels.'], end: 'A hundred times as many labels allow only ten times as many items.' });
  } },
  // ---------- Chapter 3
  'event-algebra': { 0: (r) => {
    const ab = hund(r, 0, 30), a = hund(r, 1, 40), b = hund(r, 1, 40), no = round(1 - a - b - ab, 2), A = round(a + ab, 2), B = round(b + ab, 2), one = round(a + b, 2); if (no < 0.02 || a === b) return null; const g = pick(r, [one, round(A + B, 2), round(1 - no, 2)]);
    const items = sample(r, [
      ['$A$ and $B$ can happen together.', ab > 0, `$P(A \\cup B) = 1 - ${no} = ${round(1 - no, 2)}$, and $P(A) + P(B) = ${round(A + B, 2)}$. ${ab ? 'The difference is the overlap.' : 'Nothing is counted twice.'}`, ['meet']],
      either(r, '$A$ without $B$', '$B$ without $A$', 'is more likely than', sgn(a - b), 'Both lose the same overlap, so the larger event stays the larger one.', ['only']),
      either(r, 'exactly one of the two happening', 'both of them happening', 'is more likely than', sgn(one - ab), `${one} against ${ab}.`, ['one']),
      [`Exactly one of the two happens with probability ${g}.`, Math.abs(g - one) < 1e-9, `The overlap ${ab} must be taken away twice from ${round(A + B, 2)}.`, ['oneIs', g]],
      ['If $A$ does not happen, $B$ is certain.', no === 0, `With probability ${no} neither happens.`, ['sure']],
      either(r, 'not $A$', 'not $B$', 'is more likely than', sgn(B - A), 'The less likely event has the more likely opposite.', ['not']),
    ], 4);
    return truths(r, `$P(A) = ${A}$, $P(B) = ${B}$, and with probability ${no} neither happens. Which statements are true?`, items, { end: 'Three numbers fix all four pieces of the picture: only A, only B, both, neither.', data: { A, B, no, items: items.map((x) => x[3]) } });
  } },
  'probability-bounds': { 0: (r) => {
    const items = range(1, 4).map(() => { const a = hund(r, 10, 95), b = hund(r, 10, 95), and = r() < 0.5, lo = and ? Math.max(0, a + b - 1) : Math.max(a, b), hi = and ? Math.min(a, b) : Math.min(1, a + b), x = round(lo + (hi - lo) * pick(r, [-0.25, -0.12, 0.2, 0.5, 0.8, 1.12, 1.25]), 2), ok = x >= lo - 1e-9 && x <= hi + 1e-9; if (x < 0.01 || x > 0.99 || Math.abs(x - lo) < 0.015 || Math.abs(x - hi) < 0.015) return null;
      return [`$P(A) = ${a}$, $P(B) = ${b}$, $P(A ${and ? '\\cap' : '\\cup'} B) = ${x}$`, ok, and ? `The overlap must lie between ${round(lo, 2)} and ${round(hi, 2)}.` : `The union must lie between ${round(lo, 2)} and ${round(hi, 2)}.`, ['can', a, b, and, x]]; });
    if (items.some((x) => !x)) return null;
    return truths(r, 'In which rows are there really events with these probabilities?', items, { head: 'Probabilities', yes: 'is possible', no: 'is impossible', end: 'An overlap is at most the smaller event, and at least what does not fit side by side into 1.', data: { items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 4
  conditioning: { 1: (r) => {
    const p = Q(1, int(r, 2, 6)), c = Q(1, int(r, 2, 9)), d = Q(1, int(r, 10, 40)), P = val(p), g = (x) => (P * (2 - x)) / (2 - P * x);
    const items = sample(r, [['You learn nothing.', P * P, ['none'], `$${pr(p)}^{2}$, about ${round(P * P, 3)}`], ['At least one of them is red.', P / (2 - P), ['some', 1], `about ${round(P / (2 - P), 3)}. One red counter leaves open which one it is.`], ['At least one of them is red and chipped.', g(val(c)), ['some', val(c)], `about ${round(g(val(c)), 3)}. Two red counters have two chances to show a chipped red one.`], ['At least one of them is red and signed.', g(val(d)), ['some', val(d)], `about ${round(g(val(d)), 3)}. The rarer the detail, the more it points at one counter.`], ['The first of them is red.', P, ['first'], `$${T(p)}$, about ${round(P, 3)}. Only the second is open.`]], 4);
    return ranking(r, `Two counters are made independently. Each is red with probability $${T(p)}$, and separately chipped with probability $${T(c)}$ and signed with probability $${T(d)}$. Put these pieces of news in order, by how likely they make it that both are red, most likely first.`, items, { gap: 1.01, head: 'News', end: 'Ask in how many ways each pair could have produced the news.', data: { p: P } });
  } },
  'total-probability': { 0: (r) => {
    const [a, b, c, d] = range(1, 4).map(() => int(r, 1, 9)), s1 = a / (a + b), s2 = c / (c + d), k = int(r, 1, 4), s = sgn(s1 - s2); if (!s || a + b < 3) return null;
    return changes(r, `Bag 1 holds ${a} red and ${b} white balls, bag 2 holds ${c} red and ${d} white. One ball is moved at random from bag 1 to bag 2, unseen. Then a ball is drawn from bag 2.`, 'the probability that it is red', [
      [`Put ${k} more red into bag 1 first.`, 1, 'The moved ball is red more often.', { a: a + k }],
      ['Double both numbers in bag 1.', 0, 'The moved ball is red with the same probability.', { a: 2 * a, b: 2 * b }],
      ['Double both numbers in bag 2.', -s, `The moved ball has less weight, and bag 1 is the ${s > 0 ? 'redder' : 'whiter'} one.`, { c: 2 * c, d: 2 * d }],
      ['Move two balls instead of one.', s, `More comes from bag 1, which is the ${s > 0 ? 'redder' : 'whiter'} one.`, { move: 2 }],
      ['Move no ball at all.', -s, `Nothing comes from bag 1, which is the ${s > 0 ? 'redder' : 'whiter'} one.`, { move: 0 }],
      [`Put ${k} more white into bag 2 first.`, -1, 'More white to draw from.', { d: d + k }],
    ], { a, b, c, d, move: 1 }, { end: 'An unseen ball counts as a mixture: a fraction of a red one and a fraction of a white one.' });
  } },
  'explaining-away': { 0: (r) => {
    const m = int(r, 5, 40), n = int(r, 5, 40), m2 = int(r, 2, m - 1), n2 = int(r, 2, n - 1);
    return changes(r, `On a morning there is a flat battery with probability $\\frac{1}{${m}}$ and, independently, a damp starter with probability $\\frac{1}{${n}}$. The car fails to start if there is either, and only then. It has failed.`, 'the probability of a flat battery', [
      [`Flat batteries happen with probability $\\frac{1}{${m2}}$.`, 1, 'This cause has become more common.', { a: 1 / m2 }],
      [`Damp starters happen with probability $\\frac{1}{${n2}}$.`, -1, 'The rival cause explains the failure more often.', { b: 1 / n2 }],
      ['You find that the starter is damp.', -1, `The failure is explained. The battery is back at $\\frac{1}{${m}}$.`, { know: 'damp' }],
      ['You find that the starter is dry.', 1, 'No other cause is left, so the battery is flat for certain.', { know: 'dry' }],
      ['You find the radio broken, which has nothing to do with either.', 0, 'It is independent of both causes.', { radio: 1 }],
      [`Damp starters happen with probability $\\frac{1}{${n + 5}}$.`, 1, 'The rival cause has become rarer.', { b: 1 / (n + 5) }],
    ], { a: 1 / m, b: 1 / n, know: '', radio: 0 }, { end: 'The causes are independent beforehand. Once the effect is seen they compete.' });
  } },
  'switching-doors': { 1: (r) => {
    const items = range(1, 4).map(() => { const n = int(r, 3, 12), k = int(r, 1, n - 2), knows = r() < 0.5, p = knows ? (n - 1) / n / (n - k - 1) : 1 / (n - k); return [`${n} boxes; the host opens ${k}${knows ? ', and knows where the prize is' : ' at random, and they happen to be empty'}`, p, [n, k, knows], knows ? `$\\frac{${n - 1}}{${n}}$ is spread over ${n - k - 1}: about ${round(p, 3)}.` : `all ${n - k} closed boxes are alike: about ${round(p, 3)}.`]; });
    return ranking(r, 'You choose one of the boxes. A host then opens some of the others, all empty, and you switch to one that is still closed. Put the games in order, from the best chance of winning to the worst.', items, { gap: 1.04, head: 'Game', steps: ['A host who knows can always do this, so your own box learns nothing and the rest share what it lacks. A lucky host is evidence for your box too.'], end: 'What was seen is the same. How it came about makes the difference.' });
  } },
  // ---------- Chapter 5
  bayes: { 0: (r) => {
    const [x, y] = [int(r, 10, 60), int(r, 10, 60)], S = [x, y, 100 - x - y], F = range(1, 3).map(() => int(r, 1, 12)); if (S[2] < 5) return null; const m = S.map((s, i) => s * F[i]), avg = (m[0] + m[1] + m[2]) / 100, N = 'ABC', [i, j, k] = shuffle(r, [0, 1, 2]); if (new Set(m).size < 3 || F.some((f) => Math.abs(f - avg) < 0.05)) return null;
    const items = shuffle(r, [
      either(r, N[i], N[j], 'is a likelier source of a faulty part than', sgn(m[i] - m[j]), `Compare $${S[i]} \\cdot ${F[i]} = ${m[i]}$ with $${S[j]} \\cdot ${F[j]} = ${m[j]}$.`, ['src', i, j]),
      either(r, N[i], N[k], 'is a likelier source of a sound part than', sgn(S[i] * (100 - F[i]) - S[k] * (100 - F[k])), 'Few parts are faulty, so sound parts come nearly in the shares of all parts.', ['good', i, k]),
      [`A faulty part speaks for ${N[k]}: it raises the probability of ${N[k]}.`, F[k] > avg, `The rate ${F[k]}% is ${F[k] > avg ? 'above' : 'below'} the overall rate, ${round(avg, 1)}%.`, ['raise', k]],
      [`${N[j]} makes more than half of the faulty parts.`, 2 * m[j] > m[0] + m[1] + m[2], `$${m[j]}$ out of $${m[0] + m[1] + m[2]}$.`, ['half', j]],
    ]);
    return truths(r, `Machines A, B and C make ${S[0]}%, ${S[1]}% and ${S[2]}% of the parts. Of what they make, ${F[0]}%, ${F[1]}% and ${F[2]}% is faulty. Which statements are true?`, items, { end: 'For the most likely source compare share times rate. For the direction of the evidence compare the rate with the overall one.', data: { S, F, items: items.map((z) => z[3]) } });
  } },
  'base-rates': { 0: (r) => {
    const n = int(r, 10, 400), s = int(r, 55, 95), f = int(r, 2, 20), k = int(r, 2, 9), n2 = Math.max(2, Math.round(n / k));
    return changes(r, `One person in ${n} has a condition. A test is positive for ${s}% of those who have it and for ${f}% of the others. Someone tests positive.`, 'the probability that this person has it', [
      [`The person is from a group where one in ${n2} has it.`, 1, 'There are more true positives to every false one.', { b: 1 / n2 }],
      [`The person is from a group where one in ${n * k} has it.`, -1, 'False positives become the larger part.', { b: 1 / (n * k) }],
      [`The test is positive for ${s + 3}% of those who have it.`, 1, 'There are more true positives.', { s: (s + 3) / 100 }],
      [`The test is positive for ${f + 2}% of the others.`, -1, 'There are more false positives.', { f: (f + 2) / 100 }],
      [`${k} times as many people are tested.`, 0, 'True and false positives grow together.', { tested: k }],
      ['A second test, independent given the condition, is positive too.', 1, 'Each positive result multiplies the odds again.', { times: 2 }],
      ['The test is positive half as often, in both groups.', 0, 'The ratio of the two rates is what counts.', { s: s / 200, f: f / 200 }],
    ], { b: 1 / n, s: s / 100, f: f / 100, tested: 1, times: 1 }, { end: 'The odds afterwards are the odds before times the ratio of the two rates.' });
  } },
  'odds-updating': { 1: (r) => {
    const items = range(1, 4).map(() => { const s = int(r, 50, 97), f = int(r, 2, 45), yes = r() < 0.55, t = yes ? s : 100 - s, u = yes ? f : 100 - f; return [`${yes ? 'positive' : 'negative'} on a test that is positive for ${s}% with it and ${f}% without`, t / u, [s, f, yes], `the odds are multiplied by $\\frac{${t}}{${u}} \\approx ${round(t / u, 2)}$.`]; });
    if (new Set(items.map((x) => x[2][2])).size < 2) return null;
    return ranking(r, 'Four results speak about whether a patient has a disease. Put them in order, from the one that speaks most for the disease to the one that speaks most against it.', items, { gap: 1.12, head: 'Result', steps: ['The weight of a result is how likely it is with the disease, over how likely it is without.'], end: 'The rate of the disease plays no part in the weight of evidence. It only sets where you start.' });
  } },
  // ---------- Chapter 6
  'reading-cdf': { 0: (r) => {
    const xs = sample(r, range(-3, 9), 5).sort((a, b) => a - b), cut = sample(r, range(1, 19), 4).sort((a, b) => a - b), F = [...cut, 20].map((c) => c / 20), m = F.map((c, i) => c - (i ? F[i - 1] : 0)), top = Math.max(...m); if (m.filter((x) => x > top - 0.04).length > 1) return null;
    const line = [[xs[0] - 1.5, 0]]; xs.forEach((x, i) => { line.push([x, i ? F[i - 1] : 0], [x, F[i]]); }); line.push([xs[4] + 1.5, 1]);
    const gap = xs.slice(0, 4).flatMap((x, i) => range(x + 1, xs[i + 1] - 1).map((y) => y)), best = xs[m.indexOf(top)], say = [], put = (t, ok, code) => say.push([t, code, ok]);
    xs.forEach((x) => put(`The most likely value of $X$ is $${x}$.`, x === best, ['mode', x])); xs.slice(0, 4).forEach((x, i) => { if (F[i] !== 0.5) put(`$X$ is above $${x}$ more often than not.`, F[i] < 0.5, ['above', x]); }); gap.forEach((y) => put(`$X$ takes the value $${y}$ with positive probability.`, false, ['has', y])); xs.slice(1, 4).forEach((x) => put(`$X$ takes the value $${x}$ with positive probability.`, true, ['has', x]));
    return oneTrue(r, 'The curve is the distribution function $F(x) = P(X \\le x)$. Which statement is true?', say.filter((x) => x[2]).map(([t, c]) => [t, c]), say.filter((x) => !x[2]).map(([t, c]) => [t, c]), [`The curve jumps at ${list(xs)}. The size of a jump is the probability of that value.`, `The largest jump is at ${best}, so this is the most likely value.`, 'Where the curve is flat there is no probability, however high it lies.', 'The height at $x$ is everything up to $x$, not the probability of $x$.'], { show: { plot: { x: [xs[0] - 1.5, xs[4] + 1.5], y: [0, 1.05], curves: [line] } }, data: {} });
  } },
  // ---------- Chapter 7
  'discrete-links': { 0: (r) => {
    const kinds = [
      () => { const m = int(r, 15, 95) / 10, k = Math.max(0, Math.round(m) + int(r, -3, 2)); return Math.abs(m - k - 1) < 0.05 ? null : either(r, `${k + 1}`, `${k}`, `is more likely than`, sgn(m - k - 1), `For a Poisson count with mean ${m} the next term is the last one times $\\frac{${m}}{${k + 1}}$.`, ['poisson', m, k]); },
      () => { const n = int(r, 6, 30), b = int(r, 3, 6), a = int(r, 1, b - 1), k = Math.round((n * a) / b) + int(r, -2, 1), R = ((n - k) * a) / (k + 1) / (b - a); return k < 0 || k >= n || gcd(a, b) > 1 || Math.abs(R - 1) < 0.01 ? null : either(r, `${k + 1}`, `${k}`, 'is more likely than', sgn(R - 1), `For ${n} trials with chance $\\frac{${a}}{${b}}$ the next term is the last one times $\\frac{${n - k}}{${k + 1}} \\cdot \\frac{${a}}{${b - a}}$.`, ['binomial', n, a / b, k]); },
      () => { const b = int(r, 3, 12), k = int(r, 1, 9); return either(r, `${k + 1}`, `${k}`, 'is more likely than', -1, 'The first success is always most likely at the first try, then ever less.', ['first', 1 / b, k]); },
    ], names = { poisson: (c) => `Poisson count, mean ${c[1]}`, binomial: (c) => `binomial, ${c[1]} trials, chance ${T(Q(Math.round(c[2] * 60), 60)).replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')}`, first: (c) => `try number of the first success, chance 1/${Math.round(1 / c[1])}` };
    const items = range(1, 4).map(() => pick(r, kinds)()); if (items.some((x) => !x)) return null; const on = items.map(([t, ok, why, code]) => [`${names[code.more[0]](code.more)}: ${t}`, ok, why, code]);
    return truths(r, 'Each row names a law and compares two neighbouring values. Which rows are true?', on, { end: 'Neighbours are compared by their ratio. The terms grow while it is above 1.', data: { items: on.map((x) => x[3]) } });
  } },
  'poisson-counts': { 0: (r) => {
    const ps = sample(r, [0.002, 0.005, 0.01, 0.02, 0.04, 0.08, 0.15, 0.3], 4), items = ps.map((p) => { const m = int(r, 3, 9), n = Math.round(m / p); return [`${n} trials with chance ${p}`, 1 / p, [n, p], `chance ${p}, mean ${round(n * p, 1)}.`]; });
    return ranking(r, 'Each binomial count is replaced by a Poisson count with the same mean. Put the cases in order, from the best approximation to the worst.', items, { steps: [`The binomial variance is $np(1 - p)$, the Poisson variance is $np$. They differ by the factor $1 - p$.`], end: 'It is the rareness of each success that makes a count Poisson, not the number of trials by itself.' });
  } },
  'finite-pool': { 0: (r) => {
    const items = range(1, 4).map(() => { const N = pick(r, [20, 50, 80, 100, 200, 500, 1000, 5000]), n = Math.max(2, Math.round(N * pick(r, [0.01, 0.03, 0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9]))); return [`${n} drawn from ${N}`, (N - n) / (N - 1), [N, n], `$\\frac{${N} - ${n}}{${N} - 1} \\approx ${round((N - n) / (N - 1), 3)}$`]; });
    return ranking(r, 'Marked items are counted in a sample that is drawn without putting anything back. Compare the variance with that of drawing with putting back. Put the cases in order, from the one where it makes least difference to the one where it makes most.', items, { gap: 1.06, steps: ['Without putting back, the variance is multiplied by (pool − sample) over (pool − 1).'], end: 'It is the part of the pool you have drawn that counts. A large sample from a huge pool behaves like independent draws.' });
  } },
  // ---------- Chapter 8
  indicators: { 0: (r) => {
    const items = sample(r, [
      () => { const n = int(r, 2, 6); return [`${n} people draw their ${n} names from a hat; count those who get their own`, 1, ['own', n], `each does with chance $\\frac{1}{${n}}$: expected 1.`]; },
      () => { const n = int(r, 3, 24), k = pick(r, [4, 6, 8, 10]); return [`${n} throws of a ${k}-sided die; count the ones`, n / k, ['ones', n, k], `$\\frac{${n}}{${k}}$`]; },
      () => { const n = int(r, 3, 24); return [`${n} coin flips; count the places with heads and then tails`, (n - 1) / 4, ['ht', n], `${n - 1} places with chance $\\frac{1}{4}$ each.`]; },
      () => { const n = int(r, 3, 5), d = int(r, 3, 7); return [`${n} people choose one of ${d} seats at random; count the pairs with the same seat`, choose(n, 2) / d, ['pairs', n, d], `${choose(n, 2)} pairs with chance $\\frac{1}{${d}}$ each.`]; },
      () => { const n = int(r, 3, 5), d = int(r, 3, 7); return [`${n} people choose one of ${d} seats at random; count the seats nobody chose`, d * (1 - 1 / d) ** n, ['empty', n, d], `${d} seats, each free with chance $\\left(\\frac{${d - 1}}{${d}}\\right)^{${n}}$: about ${round(d * (1 - 1 / d) ** n, 2)}.`]; },
      () => { const n = int(r, 3, 6); return [`a shuffled row of ${n} numbered cards; count neighbours where the left one is lower`, (n - 1) / 2, ['ups', n], `${n - 1} neighbours with chance $\\frac{1}{2}$ each.`]; },
    ], 4).map((f) => f());
    return ranking(r, 'Put the counts in order, from the largest expected value to the smallest.', items, { gap: 1.08, head: 'Count', steps: ['Give every place, person or pair an indicator, and add up their probabilities.'], end: 'Many of these indicators depend on each other. For the expected value that makes no difference.' });
  } },
  'waiting-sums': { 1: (r) => {
    const m = int(r, 5, 12), have = int(r, 1, m - 3);
    return changes(r, `A set has ${m} different cards. Each pack holds one card, equally likely to be any of them. You already have ${have} different ${have === 1 ? 'card' : 'cards'}.`, 'the expected number of further packs you need for the whole set', [
      [`You already have ${have + 1} different cards.`, -1, 'One wait less.', { have: have + 1 }],
      ['A friend will give you the last missing card.', -1, `You save the longest wait of all, ${m} packs on average.`, { stop: 1 }],
      ['The set has one more card, which you don’t have.', 1, 'Every wait gets longer, and there is one more of them.', { m: m + 1 }],
      ['You also have three spare copies of a card you own.', 0, 'Copies do not help.', { spare: 3 }],
      ['The last 5 packs gave you nothing new.', 0, 'Packs have no memory.', { bad: 5 }],
      ['Each pack holds two cards, drawn independently.', -1, 'Fewer packs bring the same number of cards.', { per: 2 }],
      ['One of the cards you lack is only half as common as each of the others.', 1, 'The rare card holds everything up.', { rare: 0.5 }],
    ], { m, have, stop: 0, spare: 0, bad: 0, per: 1, rare: 1 }, { end: 'The wait for the next new card is the number of cards over the number still missing. The last few take most of the time.' });
  } },
  'doubling-games': { 1: (r) => {
    const items = range(1, 4).map(() => { const b = int(r, 3, 9), a = int(r, 1, b - 1), g = int(r, 2, 6), c = int(r, 2, 40), how = weighted(r, [6, 1, 1], [() => 'grow', () => 'cap', () => 'square']), qn = Q(b - a, b), x = (g * (b - a)) / b, t = T(Q(a, b)); if (gcd(a, b) > 1) return null;
      return how === 'grow' ? [`chance $${t}$, prize £$${c} \\cdot ${g}^n$`, x < 1, `Each further try multiplies the prize by ${g} and its chance by $${T(qn)}$, together $${T(Q(g * (b - a), b))}$.`, ['grow', a / b, c, g]] : how === 'cap' ? [`chance $${t}$, prize £$${c} \\cdot ${g}^n$, but never over £${10 ** int(r, 3, 6)}`, true, 'A prize with a ceiling has a mean below the ceiling.', ['cap', a / b]] : [`chance $${t}$, prize £$${c} \\cdot n^{${g}}$`, true, 'The chances fall like powers of a number below 1, and that beats every fixed power of $n$.', ['square', a / b, c, g]]; });
    if (items.some((x) => !x)) return null;
    return truths(r, 'Independent tries go on until the first success, at try $n$. Then a prize is paid. In which games is the expected prize finite?', items, { head: 'Success at each try, and prize', yes: 'is finite', no: 'is infinite', end: 'It is a contest between the growth of the prize and the decay of the chance.', data: { items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 9
  'higher-moments': { 0: (r) => {
    const items = sample(r, [
      () => { const lo = int(r, -9, 9), hi = lo + int(r, 2, 20), b = int(r, 3, 9), a = int(r, 1, b - 1); return 2 * a === b || gcd(a, b) > 1 ? null : [`${lo} with probability $\\frac{${a}}{${b}}$, otherwise ${hi}`, 2 * a > b, 2 * a > b ? 'The rare value is the high one.' : 'The rare value is the low one.', ['two', lo, hi, a / b]]; },
      () => { const n = int(r, 4, 20), p = pick(r, [0.1, 0.2, 0.3, 0.7, 0.8, 0.9]); return [`successes in ${n} trials with chance ${p}`, p < 0.5, p < 0.5 ? 'There is more room above the mean than below.' : 'There is more room below the mean than above.', ['bin', n, p]]; },
      () => { const m = int(r, 1, 9); return [`a Poisson count with mean ${m}`, true, 'It cannot go below 0, but it can go far up.', ['poi', m]]; },
      () => { const m = int(r, 2, 40); return [`an exponential time with mean ${m}`, true, 'It has one long tail, upwards.', ['exp', m, 1]]; },
      () => { const m = int(r, 2, 40), c = m * int(r, 2, 5); return [`${c} minus an exponential time with mean ${m}`, false, 'The long tail now points down.', ['exp', m, -1]]; },
      () => { const a = int(r, -9, 9), b = a + int(r, 2, 30); return [`a uniform number between ${a} and ${b}`, false, 'It is symmetric, so the third moment is 0.', ['uni', a, b]]; },
    ], 4).map((f) => f()); if (items.some((x) => !x)) return null;
    return truths(r, 'For which of these variables is the third central moment $E[(X - \\mu)^3]$ positive?', items, { head: 'Variable', yes: 'is positive', no: 'is not', end: 'Cubes keep the sign and favour what is far away. The sign shows on which side the long tail lies.', data: { items: items.map((x) => x[3]) } });
  } },
  'standard-units': { 1: (r) => {
    const n1 = int(r, 10, 60), n2 = int(r, 10, 60), m1 = int(r, 20, 60), g = int(r, 3, 20), s1 = int(r, 2, 10), s2 = int(r, 2, 10), c = int(r, 2, 15), k = int(r, 2, 5);
    return changes(r, `A group of ${n1} marks has mean ${m1} and standard deviation ${s1}. A group of ${n2} has mean ${m1 + g} and standard deviation ${s2}. All the marks are put together.`, 'the standard deviation of all of them together', [
      [`Every mark goes up by ${c}.`, 0, 'All distances stay the same.', { m1: m1 + c, m2: m1 + g + c }],
      [`Every mark of the second group goes up by ${c}.`, 1, 'The groups move apart.', { m2: m1 + g + c }],
      [`Every mark of the first group goes up by ${Math.max(1, Math.floor(g / 2))}.`, -1, 'The groups move closer.', { m1: m1 + Math.max(1, Math.floor(g / 2)) }],
      [`Both groups are ${k} times as large, with the same means and standard deviations.`, 0, 'Only the shares count.', { n1: n1 * k, n2: n2 * k }],
      [`The first group has standard deviation ${s1 + k}.`, 1, 'The spread inside the groups is part of the whole.', { s1: s1 + k }],
      [`The second group has standard deviation ${s2 - 1}.`, -1, 'The spread inside the groups is part of the whole.', { s2: s2 - 1 }],
      [`Every mark is multiplied by ${k}.`, 1, 'All distances grow.', { m1: m1 * k, m2: (m1 + g) * k, s1: s1 * k, s2: s2 * k }],
    ], { n1, n2, m1, m2: m1 + g, s1, s2 }, { end: 'The whole variance is the average spread inside the groups plus the spread between their means.' });
  } },
  'root-n': { 1: (r) => {
    const n = int(r, 4, 60), a = int(r, 5, 90), b = int(r, 1, 20), k = int(r, 2, 6);
    return changes(r, `Each of ${n} readings has its own independent error of variance ${a}, plus one error of variance ${b} that all of them share, from a badly set zero.`, 'the standard deviation of their average', [
      [`Take ${n * k} readings.`, -1, 'The private errors average out further. The shared one stays.', { n: n * k }],
      ['Set the zero anew before each reading, with a fresh error of the same variance.', -1, 'Now this error is private too, and it averages out.', { fresh: 1 }],
      [`The shared error has variance ${b + k}.`, 1, 'It goes into the average in full.', { b: b + k }],
      [`The shared error has mean ${k} instead of 0.`, 0, 'The average is off by more, but it does not spread more.', { shift: k }],
      [`Each private error has variance ${a + k}.`, 1, `A little more is left, $\\frac{1}{${n}}$ of the increase.`, { a: a + k }],
      ['Leave out the first two readings.', 1, 'Fewer private errors to average.', { n: n - 2 }],
      ['Average only every second reading.', 1, 'Fewer private errors to average.', { n: Math.floor(n / 2) }],
    ], { n, a, b, fresh: 0, shift: 0 }, { end: 'Averaging removes only what differs from reading to reading.' });
  } },
  // ---------- Chapter 10
  'jumps-and-ramps': { 1: (r) => {
    const w = range(1, 4).map(() => int(r, 1, 6)), cut = sample(r, range(1, 19), 3).sort((a, b) => a - b), F = [0, ...cut, 20].map((c) => c / 20), x0 = int(r, -4, 6), xs = [x0]; w.forEach((d) => xs.push(xs.at(-1) + d)); const m = w.map((_, i) => F[i + 1] - F[i]), h = m.map((x, i) => x / w[i]), top = Math.max(...h), i = h.indexOf(top); if (h.filter((x) => x > 0.72 * top).length > 1 || (m[i] === Math.max(...m) && r() < 0.6)) return null;
    const say = (j) => [`It is highest between $${xs[j]}$ and $${xs[j + 1]}$.`, j];
    return oneTrue(r, 'The curve is the distribution function of $X$. Where is the density of $X$ highest?', [say(i)], [0, 1, 2, 3].filter((j) => j !== i).map(say), ['The density is the slope of this curve.', `Rise over width, from left to right: ${m.map((x, j) => `${round(x, 2)} over ${w[j]}`).join(', ')}.`, `The steepest piece is the one between ${xs[i]} and ${xs[i + 1]}.`, 'The height of the curve is the probability so far. A long gentle climb can hold more probability than a short steep one, at a lower density.'], { show: { plot: { x: [xs[0] - 1, xs[4] + 1], y: [0, 1.05], curves: [[[xs[0] - 1, 0], ...xs.map((x, j) => [x, F[j]]), [xs[4] + 1, 1]]] } }, data: { xs, F } });
  } },
  // ---------- Chapter 11
  'gamma-beta': { 0: (r) => {
    const items = range(1, 4).map(() => { const n = pick(r, [2, 3, 5, 8, 12, 20, 40, 80, 150]), a = Math.max(1, Math.round(n * pick(r, [0.05, 0.15, 0.3, 0.5, 0.7, 0.9]))), b = Math.max(1, n - a), t = a + b; return [`$\\text{Beta}(${a}, ${b})$`, Math.sqrt((a * b) / t / t / (t + 1)), [a, b], `mean ${round(a / t, 2)}, total ${t}, standard deviation about ${round(Math.sqrt((a * b) / t / t / (t + 1)), 3)}.`]; });
    return ranking(r, 'Four beliefs about a share are beta distributions. Put them in order, from the widest (largest standard deviation) to the narrowest.', items, { gap: 1.12, head: 'Belief', steps: ['With mean $m$ and total $n = \\alpha + \\beta$, the variance is $\\frac{m(1 - m)}{n + 1}$.'], end: 'The two numbers act like counts already seen. The total sets the width, and a mean near 0 or 1 narrows it further.' });
  } },
  'gap-you-land-in': { 0: (r) => {
    const items = sample(r, [
      () => { const d = int(r, 6, 30); return [`one every ${d} minutes exactly`, d / 2, ['each', d], `half a gap, ${d / 2} minutes.`]; },
      () => { const a = int(r, 2, 14), b = a + int(r, 6, 30); return [`gaps of ${a} or ${b} minutes, equally often`, (a * a + b * b) / (a + b) / 2, ['two', a, b], `you land in the long gaps more often: about ${round((a * a + b * b) / (a + b) / 2, 1)} minutes.`]; },
      () => { const m = int(r, 4, 20); return [`random gaps, exponential with mean ${m} minutes`, m, ['exp', m], `without memory, the wait is a whole mean gap, ${m} minutes.`]; },
      () => { const m = int(r, 6, 30); return [`random gaps, uniform between 0 and ${m} minutes`, m / 3, ['uni', m], `mean square over twice the mean: ${round(m / 3, 1)} minutes.`]; },
    ], 4).map((f) => f());
    return ranking(r, 'Four bus lines. You turn up at a random moment. Put them in order, from the longest mean wait to the shortest.', items, { gap: 1.06, head: 'Line', steps: ['The mean wait is the mean square of the gaps, divided by twice their mean.'], end: 'Regular gaps halve the wait. The more the gaps vary, the more surely you arrive in a long one.' });
  } },
  'longer-races': { 0: (r) => {
    const R = range(1, 3).map(() => int(r, 1, 12)), N = ['Ann', 'Ben', 'Cal'], P = ([i, j, k]) => (R[i] / (R[0] + R[1] + R[2])) * (R[j] / (R[j] + R[k])), all = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], [u, v] = sample(r, all, 2), [i, j, k] = shuffle(r, [0, 1, 2]), say = (o) => o.map((x) => N[x]).join(', '); if (new Set(R).size < 3 || Math.abs(P(u) - P(v)) < 1e-4) return null; const first = R[i] / (R[0] + R[1] + R[2]);
    const items = sample(r, [
      either(r, `the order ${say(u)}`, `the order ${say(v)}`, 'is more likely than', sgn(P(u) - P(v)), `About ${round(P(u), 3)} and ${round(P(v), 3)}.`, ['order', u, v]),
      either(r, `${N[i]} finishing before ${N[j]}`, `${N[j]} finishing before ${N[i]}`, 'is more likely than', sgn(R[i] - R[j]), `The higher rate wins more often: ${R[i]} against ${R[j]}.`, ['duel', i, j]),
      [`If ${N[k]} drops out, ${N[i]} beats ${N[j]} just as often as before.`, true, 'The duel of the two depends only on their own rates.', ['alone', i, j, k]],
      [`${N[i]} finishes first more often than not.`, first > 0.5, `The chance is $\\frac{${R[i]}}{${R[0] + R[1] + R[2]}}$.`, ['half', i]],
      [`Knowing how long the first one took tells you who it was, better than a guess.`, false, 'Which one ends first is independent of when that happens.', ['when', i]],
    ], 4); if (first === 0.5) return null;
    return truths(r, `Three independent exponential times have rates ${R[0]} (Ann), ${R[1]} (Ben) and ${R[2]} (Cal). Which statements are true?`, items, { end: 'In a race of exponentials each one wins in proportion to its rate, and after each finish the race starts afresh.', data: { R, items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 12
  'normal-cut-offs': { 0: (r) => {
    const items = range(1, 4).map(() => { const s = int(r, 2, 40), z = pick(r, [0.4, 0.5, 0.8, 1, 1.2, 1.5, 1.8, 2, 2.4, 2.5, 3]), m = int(r, 3, 60) * 10, up = r() < 0.5, x = tidy(m + (up ? 1 : -1) * z * s); return [`${x}, from a normal with mean ${m} and standard deviation ${s}`, 1 / z, [x, m, s], `$|${x} - ${m}| = ${tidy(Math.abs(x - m))}$, which is ${z} standard deviations.`]; });
    return ranking(r, 'Put the readings in order, from the most ordinary to the most unusual, by the probability of being at least as far from the mean.', items, { gap: 1.1, head: 'Reading', steps: ['Count how many standard deviations each lies from its mean.'], end: 'Neither the size of the reading nor its distance in units says anything by itself.' });
  } },
  'thin-tails': { 1: (r) => {
    const items = range(1, 4).map(() => { const s = int(r, 2, 20), t = r() < 0.3 ? s : int(r, 2, 20), m = int(r, 10, 90), n = int(r, 10, 90), a = int(r, 5, 95); if ((s === t && m === n) || a === 50) return null; const one = s !== t ? s > t : m > n; return [`${a}% with mean ${m} and deviation ${s}; ${100 - a}% with mean ${n} and deviation ${t}`, one, s !== t ? `Far out the larger standard deviation wins. The first group has ${s}, the second ${t}.` : `The spreads are equal, so far out the larger mean wins. The first group has ${m}, the second ${n}.`, ['wins', a, m, s, n, t]]; });
    if (items.some((x) => !x)) return null;
    return truths(r, 'In each row a population has two normal groups. In which rows do nearly all the very highest values, beyond every fixed level in the end, come from the group named first?', items, { head: 'Shares, means, standard deviations', yes: 'does', no: 'does not', end: 'In a normal tail the square of the distance sits in the exponent. A larger spread beats any head start in the mean, and any mean beats any share.', data: { items: items.map((x) => x[3]) } });
  } },
};
