// Chapter 1, second pass: what may be counted as equally likely, chance from a deterministic rule, coherent prices,
// proofs from the three rules, and the problem of points worked backwards and with three players.
import { int, pick, shuffle, sample, gcd, choose } from '../kit.js';
import { Q, T, val, add, mul, sub, pow, range, num, exact, truths, proof, faulty, names, S, plural, list } from './tools.js';

// ---------- Which cases are equally likely? Each maker gives [statement, true?, why, what the test needs].
const isPrime = (n) => n > 1 && range(2, n - 1).every((d) => n % d);
const CASES = {
  diceSum: (r) => { const n = pick(r, [4, 6, 8, 10, 12, 20]); return [`Two fair ${n}-sided dice: the ${2 * n - 1} possible totals`, false, `A total of 2 comes from one pair, a total of ${n + 1} from ${n} pairs.`, { t: 'dice', n, f: 'sum' }]; },
  dicePair: (r) => { const n = pick(r, [4, 6, 8, 10, 12, 20]); return [`A red and a blue fair ${n}-sided die: the ${n * n} pairs (red, blue)`, true, 'Nothing favours one ordered pair over another.', { t: 'dice', n, f: 'pair' }]; },
  diceParity: (r) => { const n = int(r, 3, 12), odd = n % 2; return [`Two fair ${n}-sided dice: an even total, an odd total`, !odd, odd ? `Of the ${n * n} pairs, ${(n * n + 1) / 2} give an even total: both odd or both even is a little commoner.` : 'Whatever the first die shows, half the faces of the second make the total even.', { t: 'dice', n, f: 'parity' }]; },
  diceMax: (r) => { const n = pick(r, [4, 6, 8, 10, 12]); return [`Two fair ${n}-sided dice: the larger of the two numbers`, false, `The larger is 1 for one pair only, and ${n} for ${2 * n - 1} pairs.`, { t: 'dice', n, f: 'max' }]; },
  diceCompare: (r) => { const n = pick(r, [4, 6, 8, 10, 12]); return [`Two fair ${n}-sided dice: first higher, both equal, second higher`, false, `Equal has probability $\\frac{1}{${n}}$, and the other two share the rest.`, { t: 'dice', n, f: 'compare' }]; },
  coinCount: (r) => { const k = int(r, 2, 6); return [`${k} fair coins: the ${k + 1} possible numbers of heads`, false, `No heads happens in one way, one head in ${k} ways.`, { t: 'coins', k, f: 'count' }]; },
  coinParity: (r) => { const k = int(r, 2, 7); return [`${k} fair coins: an even number of heads, an odd number`, true, 'Whatever the other coins show, the last coin makes the count even half the time.', { t: 'coins', k, f: 'parity' }]; },
  coinSame: (r) => { const k = int(r, 2, 4); return [`${k} fair coins: all showing the same face, not all the same`, k === 2, k === 2 ? 'HH and TT against HT and TH: two each of the four.' : `Only 2 of the ${2 ** k} sequences are all the same.`, { t: 'coins', k, f: 'same' }]; },
  dieMod: (r) => { const n = pick(r, [6, 8, 10, 12, 20]), m = pick(r, [3, 4, 5, 6]), ok = n % m === 0; return [`A fair ${n}-sided die: the ${m} possible remainders when the roll is divided by ${m}`, ok, ok ? `Each remainder comes from exactly ${n / m} faces.` : `Remainder 1 comes from ${Math.ceil(n / m)} faces, remainder 0 from ${Math.floor(n / m)}.`, { t: 'die', n, f: 'mod', m }]; },
  diePrime: (r) => { const n = pick(r, [4, 6, 8, 10, 12, 20]), k = range(1, n).filter(isPrime).length, ok = 2 * k === n; return [`A fair ${n}-sided die: a prime, not a prime`, ok, `${k} of the ${n} faces are prime (1 is not).`, { t: 'die', n, f: 'prime' }]; },
  urnColour: (r) => { const a = int(r, 2, 9), b = r() < 0.25 ? a : int(r, 2, 9); return [`One ball from a bag of ${a} red and ${b} blue: red, blue`, a === b, a === b ? 'The balls are equally likely and the colours have the same number of balls.' : `Two cases do not make halves: red has ${a} of the ${a + b} balls.`, { t: 'urn', a, b, f: 'one' }]; },
  urnPair: (r) => { const a = int(r, 2, 6), b = int(r, 2, 6); return [`Two balls at once from ${a} red and ${b} blue: two red, one of each, two blue`, false, `The ${choose(a + b, 2)} pairs of balls are equally likely: ${choose(a, 2)} are two red, ${a * b} mixed, ${choose(b, 2)} two blue.`, { t: 'urn', a, b, f: 'pair' }]; },
  card: (r) => { const [what, ok, why] = pick(r, [['its suit', true, 'Each suit has 13 cards.'], ['its rank', true, 'Each rank has 4 cards.'], ['a court card (J, Q, K), any other card', false, 'Only 12 of the 52 cards are court cards.'], ['red, black', true, 'There are 26 of each colour.'], ['an ace, a court card, a number card', false, 'There are 4 aces, 12 court cards and 36 number cards.']]); return [`One card from a shuffled pack of 52: ${what}`, ok, why, { t: 'card', f: what }]; },
  shuffleFirst: (r) => { const k = int(r, 3, 6); return [`A shuffled row of ${k} different books: which book is first`, true, `Each book leads in $(${k} - 1)!$ of the $${k}!$ orders.`, { t: 'perm', k, f: 'first' }]; },
  shuffleFixed: (r) => { const k = int(r, 3, 5); return [`A shuffled row of ${k} different books: the number left in their original places`, false, `All ${k} stay put in one order only, and exactly ${k - 1} can never happen.`, { t: 'perm', k, f: 'fixed' }]; },
};
const likely = (easy, k) => (r) => {
  const items = sample(r, easy, k).map((id) => CASES[id](r));
  return truths(r, 'Each row is an experiment and a way of sorting its results into cases. In which rows are the cases equally likely?', items, { yes: 'is equally likely', no: 'is not', data: { cases: items.map((x) => x[3]) } });
};

// ---------- The doubling map on fractions a/b.
const orbit = (a, b, n) => { const out = [a]; for (let i = 0; i < n; i++) out.push((2 * out.at(-1)) % b); return out; };
const HT = (x, b) => (2 * x >= b ? 'H' : 'T');

// ---------- Prices that cannot be exploited. Each maker gives [statement, sure profit possible?, why, data].
const pc = (x) => `${x}p`;
const PRICES = {
  comp: (r, [A]) => { const a = 5 * int(r, 2, 17), b = r() < 0.4 ? 100 - a : 5 * int(r, 2, 17), bad = a + b !== 100; return [`${A}: ${pc(a)}. Not ${A}: ${pc(b)}.`, bad, bad ? `The pair always pays £1 but costs ${pc(a + b)}: ${a + b > 100 ? 'sell' : 'buy'} both.` : 'The two prices add to £1, as a ticket and its opposite must.', { ev: [[1, 0], [0, 1]], price: [a, b] }]; },
  inside: (r, [A, B]) => { const a = 5 * int(r, 2, 16), b = 5 * int(r, 2, 16); if (a === b) return null; const bad = a > b; return [`${A} cannot happen without ${B}. ${A}: ${pc(a)}. ${B}: ${pc(b)}.`, bad, bad ? `Sell ${A} and buy ${B}: you keep ${pc(a - b)} and never owe more than you collect.` : `The event that contains the other costs more, and any price for ${B} at or above ${pc(a)} fits.`, { ev: [[1, 0, 0], [1, 1, 0]], price: [a, b] }]; },
  either: (r, [A, B]) => { const a = 5 * int(r, 2, 9), b = 5 * int(r, 2, 9), u = r() < 0.4 ? a + b : a + b + 5 * pick(r, [-2, -1, 1, 2]); if (u <= 0 || u > 100) return null; const bad = u !== a + b; return [`${A} and ${B} cannot both happen. ${A}: ${pc(a)}. ${B}: ${pc(b)}. "${A} or ${B}": ${pc(u)}.`, bad, bad ? `Tickets on ${A} and ${B} together pay exactly what "${A} or ${B}" pays, yet cost ${pc(a + b)} against ${pc(u)}.` : 'Exclusive events add: the third price is the sum of the first two.', { ev: [[1, 0, 0], [0, 1, 0], [1, 1, 0]], price: [a, b, u] }]; },
  both: (r, [A, B]) => { const a = 5 * int(r, 6, 18), b = 5 * int(r, 6, 18), i = 5 * int(r, 1, 18); const lo = Math.max(0, a + b - 100), hi = Math.min(a, b), bad = i < lo || i > hi; return [`${A}: ${pc(a)}. ${B}: ${pc(b)}. "${A} and ${B}": ${pc(i)}.`, bad, i > hi ? `"${A} and ${B}" is contained in each event, so it cannot cost more than the cheaper one.` : i < lo ? `Sell ${A} and ${B} and buy the overlap: you take in $${a} + ${b} - ${i} = ${a + b - i}$p and can never owe more than £1 net.` : `Any overlap price from ${pc(lo)} to ${pc(hi)} is the price list of some probability.`, { ev: [[1, 1, 0, 0], [1, 0, 1, 0], [1, 0, 0, 0]], price: [a, b, i] }]; },
  three: (r) => { const a = 5 * int(r, 2, 10), b = 5 * int(r, 2, 8), c = r() < 0.4 ? 100 - a - b : 5 * int(r, 1, 10); if (c <= 0) return null; const bad = a + b + c !== 100; return [`Exactly one of three horses wins. Tickets on them: ${pc(a)}, ${pc(b)}, ${pc(c)}.`, bad, bad ? `One of each always pays £1 and costs ${a + b + c >= 100 ? `£${((a + b + c) / 100).toFixed(2)}` : pc(a + b + c)}.` : 'The three prices add to £1.', { ev: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], price: [a, b, c] }]; },
};

// ---------- The problem of points, by Pascal's backward method.
const share = (needs, ps) => { const memo = new Map(); const f = (n) => { const k = n.join(); if (memo.has(k)) return memo.get(k); const done = n.indexOf(0); const v = done >= 0 ? n.map((_, i) => Q(i === done ? 1 : 0)) : n.map((_, who) => add(...n.map((_x, j) => mul(ps[j], f(n.map((x, i) => (i === j ? x - 1 : x)))[who])))); memo.set(k, v); return v; }; return f(needs); };

// ---------- Two readings of a probability. [statement, repeatable?, why]
const pr = (r) => `0.${int(r, 1, 9)}`;
const READINGS = [
  (r) => { const n = pick(r, [4, 6, 8, 12, 20]); return [`A fair ${n}-sided die shows ${int(r, 1, n)} with probability $\\frac{1}{${n}}$.`, true, 'Roll it again and again and count.']; },
  (r) => [`About ${int(r, 2, 30) / 10}% of the chips from this production line are faulty.`, true, 'The line makes chip after chip under the same conditions.'],
  (r) => [`This roulette wheel stops on ${pick(r, ['red', 'black', 'zero', 'an odd number'])} with probability ${pr(r)}${int(r, 1, 9)}.`, true, 'Spins can be repeated and counted.'],
  (r) => [`An atom of this isotope decays within ${int(r, 2, 48)} hours with probability ${pr(r)}.`, true, 'There are vast numbers of identical atoms to count.'],
  (r) => [`A letter posted first class arrives the next day with probability ${pr(r)}.`, true, 'Many letters are posted, and the fraction arriving can be counted.'],
  (r) => [`A machine fills a bag under ${int(r, 1, 9) * 100} g with probability 0.0${int(r, 1, 9)}.`, true, 'The machine fills bag after bag: weigh them and count.'],
  (r) => [`The ${pick(r, ['millionth', 'billionth', 'trillionth'])} decimal digit of $\\pi$ is ${int(r, 0, 9)} with probability $\\frac{1}{10}$.`, false, 'The digit is fixed. The number describes what you know, not a run of trials.'],
  (r) => [`It rained in Rome on the day Caesar was killed with probability ${pr(r)}.`, false, 'That day happened once. Nothing can be repeated.'],
  (r) => [`Given this evidence, the accused is guilty with probability ${pr(r)}${int(r, 1, 9)}.`, false, 'One person either did it or did not: this is a degree of belief.'],
  (r) => [`The wreck lies in search square ${int(r, 2, 40)} with probability ${pr(r)}.`, false, 'The wreck is in one fixed place. The number weighs the evidence.'],
  (r) => [`This painting is a forgery with probability ${pr(r)}.`, false, 'It is or it is not: only your information is uncertain.'],
  (r) => [`This patient, who has just tested positive, has the disease with probability ${pr(r)}${int(r, 1, 9)}.`, false, 'One patient, one fact: a belief given the evidence, though long-run rates feed into it.'],
  // Twins of the ones above: the same subject, read the other way.
  (r) => [`A patient picked at random from all who test positive has the disease with probability ${pr(r)}${int(r, 1, 9)}.`, true, 'Pick again and again, and count how many of the positive ones are ill.'],
  (r) => [`A painting that reaches this auction house is a forgery with probability ${pr(r)}.`, true, 'Painting after painting comes in, and the forgeries among them can be counted.'],
  (r) => [`It rains in Rome on a day in March with probability ${pr(r)}.`, true, 'There are 31 such days every year to count.'],
  (r) => [`A digit picked at random from the first ${int(r, 2, 9)} million decimals of $\\pi$ is ${int(r, 0, 9)} with probability about $\\frac{1}{10}$.`, true, 'The digits are fixed, but the picking can be repeated.'],
  (r) => { const n = pick(r, [4, 6, 8, 12, 20]); return [`The ${n}-sided die that was rolled a minute ago, still under its cup, shows ${int(r, 1, n)} with probability $\\frac{1}{${n}}$.`, false, 'This roll is over. The number says what you know about it.']; },
  (r) => [`The letter you posted on Monday has arrived by now with probability ${pr(r)}.`, false, 'That one letter is there or it is not. Rates for other letters feed your belief about it.'],
  (r) => [`The bag in your hand weighs under ${int(r, 1, 9) * 100} g with probability 0.0${int(r, 1, 9)}.`, false, 'It is one bag with one weight, and you have not weighed it yet.'],
  (r) => [`The roulette spin of 1 March 1950 at noon came up red with probability ${pr(r)}${int(r, 1, 9)}.`, false, 'One spin of the past: only your information is uncertain.'],
];

// ---------- One exact sequence against a whole family of sequences.
const word = (r, n) => range(1, n).map(() => (r() < 0.5 ? 'H' : 'T')).join(''), heads = (s) => [...s].filter((c) => c === 'H').length;
const SAYS = [
  (r, n) => { const a = r() < 0.6 ? (r() < 0.5 ? 'H' : 'T').repeat(n) : 'HT'.repeat(n).slice(0, n), b = word(r, n); if (a === b) return null; return [`The sequence ${a} is less likely than ${b}.`, false, 'Each exact sequence has the same probability.', ['lessWord', a, b]]; },
  (r, n) => { const k = int(r, 1, n - 1), a = r() < 0.5 ? n : 0; return [`Getting ${a ? 'only heads' : 'no heads'} is less likely than getting exactly ${k} head${k > 1 ? 's' : ''}.`, true, `One sequence against ${choose(n, k)}.`, ['lessCount', a, k]]; },
  (r, n) => { if (n % 2) return null; return [`Getting exactly ${n / 2} heads is more likely than getting some other number.`, n === 2 ? null : false, `Only ${choose(n, n / 2)} of the ${2 ** n} sequences have ${n / 2} heads.`, ['half', n / 2]]; },
  (r, n) => { const k = int(r, 1, n - 1), j = int(r, 1, n - 1); if (k === j) return null; return [`Exactly ${k} head${k > 1 ? 's are' : ' is'} more likely than exactly ${j}.`, choose(n, k) > choose(n, j), `${choose(n, k)} sequences against ${choose(n, j)}.`, ['lessCount', j, k]]; },
  (r, n) => { const k = int(r, 2, n - 1), a = 'H'.repeat(k); return [`After ${a} at the start, the next flip is more likely to be T.`, false, 'The coin does not know what came before.', ['next', a]]; },
  (r, n) => { const b = word(r, n), k = heads(b); if (k === 0 || k === n) return null; return [`The sequence ${b} is less likely than exactly ${k} head${k > 1 ? 's' : ''}.`, true, `It is one of the ${choose(n, k)} sequences with ${k} head${k > 1 ? 's' : ''}.`, ['wordInCount', b, k]]; },
];

export default [
  S('one-or-the-family', 'One sequence or a whole family', [
    [1150, 60, (r) => {
      const n = int(r, 5, 12), items = sample(r, SAYS, 4).map((f) => f(r, n)); if (items.some((x) => !x)) return null;
      return truths(r, `A fair coin is flipped ${n} times. Which statements are true?`, items, { head: 'Statement', yes: 'is true', no: 'is false', end: 'A mixed sequence looks more likely because we take it for its whole family.', data: { n, items: items.map((x) => x[3]) } });
    }],
    [1500, 90, (r) => {
      const a = int(r, 2, 7), b = int(r, 1, a - 1), n = int(r, 4, 10), k = int(r, 1, n - 1), c = a + b, one = Q(b ** (n - k), a ** (n - k)), x = mul(choose(n, k), one), family = r() < 0.6; if (gcd(a, b) > 1) return null;
      let s = word(r, n); while (heads(s) !== k) s = word(r, n);
      if (family) return exact(`A bent coin shows heads with probability $\\frac{${a}}{${c}}$. It is flipped ${n} times. How many times as likely as ${n} heads is exactly ${k} head${k > 1 ? 's' : ''}?`, x, [`Take one exact sequence with ${k} head${k > 1 ? 's' : ''}. Each of its ${n - k} tails costs a factor $\\frac{${b}}{${a}}$ against ${n} heads: $${T(one)}$`, `There are $\\binom{${n}}{${k}} = ${choose(n, k)}$ such sequences.`, `$${choose(n, k)} \\cdot ${T(one)} = ${T(x)}$`, 'All heads is the most likely single sequence. But a family can win by its size.'], { data: { a, b, n, k } }, 9999);
      return exact(`A bent coin shows heads with probability $\\frac{${a}}{${c}}$. It is flipped ${n} times. How many times as likely as the exact sequence ${s} is ${n} heads in a row?`, Q(a ** (n - k), b ** (n - k)), [`The two sequences differ in ${n - k} place${n - k > 1 ? 's' : ''}, where the first has T.`, `At each of these, H is $${T(Q(a, b))}$ times as likely as T.`, `$${b === 1 ? a : `\\left(\\frac{${a}}{${b}}\\right)`}^{${n - k}} = ${T(Q(a ** (n - k), b ** (n - k)))}$`, 'So with a bent coin the least mixed sequence is the most likely one, although you will hardly ever see it.'], { data: { a, b, n, s } }, 9999);
    }],
  ], '7.1'),
  S('interpretations', 'Frequency or degree of belief?', [
    [1100, 50, (r) => truths(r, 'Which of these probabilities can be read as the long-run frequency of something repeatable, rather than only as a degree of belief?', sample(r, READINGS, 4).map((f) => f(r)), { yes: 'is a frequency', no: 'is a belief about one fixed fact' })], [1300, 100],
  ]),
  S('equally-likely', 'Which cases are equally likely?', [
    [1200, 60, likely(['diceSum', 'dicePair', 'coinCount', 'diceMax', 'urnColour', 'card', 'shuffleFirst', 'urnPair', 'coinParity'], 4)],
    [1550, 90, likely(['diceParity', 'coinParity', 'coinSame', 'dieMod', 'diePrime', 'diceCompare', 'shuffleFixed', 'card', 'urnColour'], 5)],
  ]),
  S('three-rules', 'Arguing from the three rules', [
    [1350, 70, (r) => {
      const [E, F] = names(r, 2), c = int(r, 11, 89) / 100;
      return pick(r, [
        () => proof(`If every outcome of $${E}$ is in $${F}$ and $P(${F}) = ${c}$, then $P(${E}) \\le ${c}$.`, [`Split $${F}$ into two pieces: $${E}$, and the part of $${F}$ outside $${E}$.`, 'The pieces share no outcome, so by Rule 2 their probabilities add up to the probability of the whole.', `That is $P(${F}) = P(${E}) + P(${F} \\text{ outside } ${E})$, and by Rule 1 the last term is at least 0.`, `Dropping it can only make the right side smaller: $P(${E}) \\le P(${F}) = ${c}$.`], ['Rule 2 needs disjoint pieces, so the proof must first cut the larger event into disjoint pieces.', 'Only then can the probabilities be added, and only after that can a term be dropped using Rule 1.'], { data: { t: 'mono', c } }),
        () => proof(`If $P(${E}) = ${c}$ then $P(\\text{not } ${E}) = ${(1 - c).toFixed(2)}$.`, [`No outcome is both in $${E}$ and outside it, so $${E}$ and "not $${E}$" are disjoint.`, 'Rule 2 therefore lets their probabilities be added to give the probability of "one or the other".', `"$${E}$ or not $${E}$" holds for every outcome there is, and by Rule 1 the whole sample space has probability 1.`, `So $${c} + P(\\text{not } ${E}) = 1$, which gives $${(1 - c).toFixed(2)}$.`], ['Disjoint first, because Rule 2 needs it. Then name the union, then use that it is everything.', 'The complement rule is not a new rule: it is Rules 1 and 2 used once each.'], { needs: [[], [0], [], [1, 2]], data: { t: 'comp', c } }),
        () => { const d = int(r, 5, Math.round(c * 100) - 3) / 100; if (!(d > 0.04)) return null; return proof(`If $P(${E}) = ${c}$, $P(${F}) = ${d}$ and every outcome of $${F}$ is in $${E}$, then $P(${E} \\text{ but not } ${F}) = ${(c - d).toFixed(2)}$.`, [`Every outcome of $${E}$ is either in $${F}$ or in "$${E}$ but not $${F}$", and never in both.`, `So these two disjoint events have union exactly $${E}$.`, `By Rule 2, $P(${E}) = P(${F}) + P(${E} \\text{ but not } ${F})$.`, `Putting in the numbers, $${c} = ${d} + P(${E} \\text{ but not } ${F})$, so the last term is $${(c - d).toFixed(2)}$.`], ['Cut the larger event into two disjoint pieces, add by Rule 2, then solve.', 'Subtracting probabilities is only safe when one event sits inside the other.'], { data: { t: 'diff', c, d } }); },
      ])();
    }],
    [1700, 100, (r) => {
      const s = int(r, 5, 30), n = int(r, 2, 5), g = int(r, 1, Math.max(1, Math.floor((s - 1) / n))), p = Q(g, s), miss = pow(sub(1, p), n), right = sub(1, miss); if (n * g >= s || miss[1] > 20000) return null;
      const [head, hit, each, hits, misses] = pick(r, [
        [`${plural(n, 'spin')} of a fair wheel with ${s} equal sectors, ${g} of them red`, 'red', 'spin', 'lands on red', 'misses red'],
        [`${plural(n, 'draw')}, each from a freshly shuffled bag of ${s} tickets of which ${g} win`, 'win', 'draw', 'wins', 'loses'],
        [`${plural(n, 'roll')} of a fair ${s}-sided die, where a hit is one of the top ${g === 1 ? 'face' : `${g} faces`}`, 'hit', 'roll', 'is a hit', 'is a miss'],
      ]), ev = `\\text{at least one ${hit}}`, q = T(sub(1, p)), all = pow(p, n);
      return faulty(r, [
        { bad: -1, claim: `In ${head}, $P(${ev}) = ${T(right)}$.`, lines: [`"At least one ${hit}" and "no ${hit} at all" are disjoint and together cover everything.`, `One ${each} ${misses} with probability $${q}$.`, `The ${each}s do not affect each other, so every one of the ${n} ${misses} with probability $\\left(${q}\\right)^{${n}} = ${T(miss)}$.`, `By the complement rule the answer is $1 - ${T(miss)} = ${T(right)}$.`], steps: ['The complement turns many cases into one, and the probabilities multiply because the trials are independent.'], says: [null, ['miss1', val(sub(1, p))], ['missAll', val(miss)], ['atLeast', val(right)]] },
        { bad: 1, claim: `In ${head}, $P(${ev}) = ${T(Q(n * g, s))}$.`, lines: [`Each single ${each} ${hits} with probability $${T(p)}$.`, `"At least one ${hit}" means "the first ${each} ${hits}, or the second does, ...", so by Rule 2 its probability is the sum of these.`, `The sum is $${n} \\times ${T(p)} = ${T(Q(n * g, s))}$.`], why: `Rule 2 adds only events that cannot happen together, and two ${each}s can both be a ${hit}.`, fix: `The true value is $1 - \\left(${q}\\right)^{${n}} = ${T(right)}$, a little less: the sum counts the overlaps more than once.`, says: [['hit1', val(p)], ['atLeast', (n * g) / s], null] },
        { bad: 0, claim: `In ${head}, $P(${ev}) = ${T(sub(1, all))}$.`, lines: [`The opposite of "at least one ${hit}" is "every ${each} ${hits}".`, `Every ${each} ${hits} with probability $\\left(${T(p)}\\right)^{${n}} = ${T(all)}$.`, `By the complement rule the answer is $1 - ${T(all)} = ${T(sub(1, all))}$.`], why: `The opposite of "at least one" is "none", not "all": a run with exactly one ${hit} is in neither of the two events named.`, says: [['atLeast', 1 - val(all)], ['hitAll', val(all)], null] },
        { bad: 2, claim: `In ${head}, $P(${ev}) = ${T(p)}$.`, lines: [`"At least one ${hit}" and "no ${hit} at all" are disjoint and together cover everything.`, `One ${each} ${misses} with probability $${q}$.`, `Each ${each} has that same chance, so the chance that every one of the ${n} ${misses} is also $${q}$.`, `By the complement rule the answer is $1 - ${q} = ${T(p)}$.`], why: `"No ${hit} at all" means the first ${each} ${misses} and the second ${misses} and so on: the probabilities multiply, and the product shrinks.`, says: [null, ['miss1', val(sub(1, p))], ['missAll', val(sub(1, p))], ['atLeast', val(p)]] },
      ], ['Rule 1 is broken, because a probability above 1 appears.', `One ${each} is likelier to be a ${hit} than another.`, 'The complement rule needs the two events to be independent.', `"At least one ${hit}" and "no ${hit} at all" can happen together.`], { data: { s, n, g } });
    }],
  ]),
  S('doubling-map', 'Chance from a deterministic rule', [
    [1250, 75, (r) => {
      const b = int(r, 3, 80), a = int(r, 1, b - 1), n = int(r, 5, 7); if (gcd(a, b) > 1 || (b & (b - 1)) === 0) return null; const o = orbit(a, b, n - 1), s = o.map((x) => HT(x, b)).join('');
      return { kind: 'text', ask: `The doubling map sends $x$ to $2x$ with the whole-number part dropped. Start at $x_0 = \\frac{${a}}{${b}}$. For $n = 0, 1, \\dots, ${n - 1}$ write H if $x_n \\ge \\frac12$ and T otherwise.`, answer: s, hint: `${n} letters, like ${'HTTHTHH'.slice(0, n)}`, steps: [`Only the numerator moves: double it and subtract ${b} whenever it reaches ${b}.`, `Numerators: $${o.join(', ')}$`, `H whenever the numerator is at least $${b}/2$: ${s}`, 'These letters are the binary digits of $x_0$ (H for 1): doubling shifts the digits one place to the left.'], data: { a, b, n } };
    }],
    [1500, 100, (r) => {
      const b = pick(r, [3, 5, 7, 9, 11, 15, 17, 21, 31, 33, 51, 63, 73, 85, 93, 127, 255, 341]), j = int(r, 0, 3), a = int(r, 1, b * 2 ** j - 1); if (gcd(a, b * 2 ** j) > 1) return null; const B = b * 2 ** j, o = orbit(a, B, j + 40), start = j, per = range(1, 40).find((p) => o[start + p] === o[start]), cyc = o.slice(start, start + per), heads = cyc.filter((x) => 2 * x >= B).length; if (per > 10 || (2 * heads === per && r() < 0.75)) return null;
      return exact(`Start the doubling map $x \\mapsto 2x \\bmod 1$ at $x_0 = \\frac{${a}}{${B}}$ and record H whenever $x_n \\ge \\frac12$. What fraction of the record is H in the long run?`, Q(heads, per), [`Follow the numerator over ${B}: $${o.slice(0, start + per + 1).join(' \\to ')}$.`, j ? `After ${plural(j, 'step')} it enters a loop of length ${per}; the start does not affect a long-run fraction.` : `It returns to where it began after ${per} steps, so the record repeats with period ${per}.`, `In one loop, ${heads} of the ${per} values ${heads === 1 ? 'is' : 'are'} at least $\\frac12$: the fraction is $${T(Q(heads, per))}$.`, 'A fair-coin record needs a typical start. A fraction has repeating binary digits, so its record repeats, and need not be half H.'], { data: { a, B } });
    }],
    [1600, 150, (r) => {
      const lo = int(r, 1, 998), w = pick(r, [1, 2, 5, 10, 20, 40]); if (lo + w > 999) return null; let a = lo, b = lo + w, n = 0, seen = '';
      // Thousandths. The letter is certain while the whole interval is below 1/2, or from 1/2 up to but not reaching 1.
      while (n < 14 && (b < 500 || (a >= 500 && b < 1000))) { const h = a >= 500; seen += h ? 'H' : 'T'; a = 2 * a - (h ? 1000 : 0); b = 2 * b - (h ? 1000 : 0); n++; }
      if (n < 3 || n > 10 || ((n === 8 || n === 7 || n === 3) && r() < 0.4)) return null;
      return num(`A measurement says only that $x_0$ lies between ${(lo / 1000).toFixed(3)} and ${((lo + w) / 1000).toFixed(3)}. Under $x \\mapsto 2x \\bmod 1$, record H when $x_n \\ge \\frac12$, T otherwise. For how many values $n = 0, 1, 2, \\dots$ is the letter certain before the first one that is not?`, n, ['Double both ends of the interval at each step, dropping the same whole number from both. The letter is certain while the interval lies on one side of $\\frac12$ and has not wrapped past 1.', `Letters fixed so far: ${seen}.`, `At step ${n} the interval is from ${(a / 1000).toFixed(3)} to ${(b / 1000).toFixed(3)}, which ${a >= 500 ? 'reaches past 1' : 'straddles $\\frac12$'}.`, `Its width has grown from ${w / 1000} to ${(w * 2 ** n) / 1000}: each step doubles what you do not know. That is how a fixed rule turns a small ignorance into a coin flip.`], { data: { lo, w } });
    }],
  ], '1.2'),
  S('coherent-prices', 'Prices that cannot be beaten', [
    [1550, 100, (r) => {
      const ev = names(r, 2), items = sample(r, Object.keys(PRICES), 4).map((id) => PRICES[id](r, ev)); if (items.some((x) => !x)) return null;
      return truths(r, 'Each ticket pays £1 if its event happens, and the dealer buys or sells at the listed price. Which price lists let you lock in a sure profit?', items, { head: 'Price list', yes: 'can be beaten', no: 'cannot', end: 'Prices are safe exactly when some assignment of probabilities produces them: coherence is the three rules.', data: { lists: items.map((x) => x[3]) } });
    }],
  ]),
  S('points-backwards', 'The problem of points, pushed further', [
    [1600, 100, (r) => {
      const a = int(r, 1, 4), b = int(r, 1, 5), m = a + b - 1, w = share([a, b], [Q(1, 2), Q(1, 2)])[0], pot = 2 ** m * int(r, 1, 60); if (a === b || pot > 8000) return null;
      return num(`Two equal players play rounds for a pot of £${pot}. When play is cut short, the first player still needs ${plural(a, 'win')}, and the fair share for that player is £${pot * val(w)}. How many wins does the second player still need?`, b, [`The share is $\\frac{${pot * val(w)}}{${pot}} = ${T(w)}$ of the pot, so that is the first player's chance of winning.`, `If the second needs $b$, then $${a} + b - 1$ rounds settle it, and the first wins when taking at least ${a} of them.`, ...(a === 1 ? [`Needing one win, the first loses only if the second takes every round: $1 - \\frac{1}{2^b} = ${T(w)}$.`] : [`Try values of $b$: with $b = ${b}$ there are ${2 ** m} futures, and ${val(mul(w, 2 ** m))} of them ${val(mul(w, 2 ** m)) === 1 ? 'has' : 'have'} at least ${a} wins for the first.`]), `So $b = ${b}$. The share rises with every extra win the opponent needs, so no other value fits.`], { data: { a, pot } });
    }],
    [1900, 240, (r) => {
      const needs = shuffle(r, pick(r, [[1, 2, 2], [1, 2, 2], [1, 1, 3], [1, 2, 3], [1, 2, 3], [2, 2, 2], [1, 3, 3], [1, 1, 4]])), ps = shuffle(r, pick(r, [[Q(1, 3), Q(1, 3), Q(1, 3)], [Q(1, 2), Q(1, 4), Q(1, 4)], [Q(1, 2), Q(1, 3), Q(1, 6)], [Q(2, 5), Q(2, 5), Q(1, 5)]])), who = int(r, 0, 2), w = share(needs, ps)[who], pot = w[1] * int(r, 1, 12); if (pot > 6000 || pot < 20 || needs.filter((x, i) => i !== who && x === 1).length === 2 || (needs.join() === '2,2,2' && ps[0][1] === 3 && ps[1][1] === 3)) return null;
      const name = ['A', 'B', 'C'], fair = ps.every((p) => p[1] === 3), after = range(0, 2).map((j) => needs.map((x, i) => (i === j ? x - 1 : x))), value = (n) => (n.includes(0) ? Q(n.indexOf(0) === who ? 1 : 0) : share(n, ps)[who]), next = after.map(value), deep = after.findIndex((n) => !n.includes(0)), under = deep < 0 ? [] : range(0, 2).map((j) => value(after[deep].map((x, i) => (i === j ? x - 1 : x))));
      return num(`Three players A, B, C play rounds; each round is won by ${fair ? 'one of them, each with probability $\\frac13$' : `A, B, C with probabilities $${ps.map(T).join(', ')}$`}. The first to reach a target takes £${pot}. Play stops when A, B, C still need ${needs.join(', ')} wins. What is ${name[who]}'s fair share in pounds?`, pot * val(w), ['Work backwards as Pascal did: the value of a position is the average of the values one round later, weighted by who wins the round.', `After the next round, ${name[who]}'s chance is $${next.map(T).join(', ')}$ according as A, B or C wins it. A player who needs 0 has won.`, ...(deep < 0 ? [] : [`Each of those is found the same way. If ${name[deep]} wins the round, the needs become ${after[deep].join(', ')}, worth $${under.map((x, j) => `${T(ps[j])} \\times ${T(x)}`).join(' + ')} = ${T(next[deep])}$.`]), `So ${name[who]}'s chance now is $${next.map((x, j) => `${T(ps[j])} \\times ${T(x)}`).join(' + ')} = ${T(w)}$.`, `Share: $${T(w)} \\times ${pot} = ${pot * val(w)}$. Counting equally likely futures needs phantom rounds; the backward average does not.`], { data: { needs, ps: ps.map(val), who } });
    }],
  ], 1),
];
