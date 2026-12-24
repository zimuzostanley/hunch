// Chapter 5: whose dice, sums against products, a uniform shuffle proved, harmonic growth, guessing and checking.
import { L, NAMES, S, arrange, big, dec, fixed, flawed, int, num, nums, pick, range, round, shuffle, some, sum, table, up } from './a-kit.js';

const frac = (x) => (Number.isInteger(x) ? `${x}` : `${round(x, 2)}`);
/** A program's cost for each input (row) and each outcome of its coins (column). */
const coins = (r) => { const k = pick(r, [2, 3, 4]), m = int(r, 3, 4), rows = range(1, m).map(() => range(1, k).map(() => int(r, 2, 40))), mean = rows.map((a) => sum(a) / k), cols = range(0, k - 1).map((j) => Math.max(...rows.map((a) => a[j])));
  if (mean.some((x) => !Number.isInteger(x)) || new Set(mean).size < m || new Set(cols).size < k || Math.min(...cols) <= Math.max(...mean)) return null;
  const top = mean.indexOf(Math.max(...mean)), best = cols.indexOf(Math.min(...cols));
  return nums(`The table gives the running time of a program for ${m} possible inputs and each outcome of its one random choice. All ${k} outcomes are equally likely. What is the worst-case expected running time? And which worst case could you guarantee by always taking the same outcome, the best one for that purpose?`, [['Random choice', mean[top]], ['Fixed choice', cols[best]]],
    [`Fix an input and average over the random choice. That gives ${mean.join(', ')} for the ${m} rows.`, `The worst of those averages is ${mean[top]}, for input ${top + 1}. No input can do better against you than that.`, `With a fixed outcome the program is deterministic, and the input can be chosen against it: the worst entries of the columns are ${cols.join(', ')}. The smallest is ${cols[best]}.`, 'The average is over the program’s own choice, never over the inputs. So it holds for every input, also for one chosen by an enemy who knows the program.'], table(['input', ...range(1, k).map((j) => `choice ${j}`)], rows.map((a, i) => [i + 1, ...a]))); };
const mixing = (r) => { const p = int(r, 1, 9) / 10, d = int(r, 1, 9) * 10, q = Math.round((d * p) / (1 - p) * 10) / 10; if (!Number.isInteger(q) || q < 1 || q > 200) return null; const base = int(r, 2, 80), a2 = base + int(r, 1, 60), a1 = a2 + d, b1 = base, b2 = 0; void b2;
  // p·a1 + (1−p)·b1 = p·a2 + (1−p)·b2 → p(a1 − a2) = (1 − p)(b2 − b1)
  const B2 = b1 + q; if (a1 <= b1 || B2 <= a2) return null; const V = p * a1 + (1 - p) * b1; if (Math.abs(V * 10 - Math.round(V * 10)) > 1e-9) return null;
  return nums(`Every input is of kind 1 or kind 2, and you can’t tell which before you start. Program A takes ${a1} seconds on kind 1 and ${a2} on kind 2. Program B takes ${b1} on kind 1 and ${B2} on kind 2. You run A with probability p, otherwise B. Which p, in percent, makes the worst-case expected time smallest, and what is that time?`, [['p in %', Math.round(p * 100)], ['Expected time', round(V, 4)]],
    [`On kind 1 you expect $${a1}p + ${b1}(1 - p)$, which rises with p. On kind 2 you expect $${a2}p + ${B2}(1 - p)$, which falls.`, `The worse of the two is smallest where they are equal: $${a1 - b1}p + ${b1} = ${B2} - ${B2 - a2}p$, so $p = ${B2 - b1}/${a1 - b1 + B2 - a2} = ${frac(p)}$.`, `The expected time is then ${frac(V)} on either kind. Always A risks ${a1}, always B risks ${B2}.`, 'Your coin is flipped after the enemy has chosen the input. That is why mixing two programs can promise more than either.'], { data: { a1, a2, b1, b2: B2 } }); };

const hand = (r) => { const m = int(r, 3, 5), v = up(some(r, m, 1, 19)), t = sum(v); if (t % m) return null; const pr = v.flatMap((x, i) => v.filter((_, j) => j !== i).map((y) => x * y)), E = sum(pr) / pr.length; return Math.abs(E * 100 - Math.round(E * 100)) > 1e-9 ? null : { m, v, t, mu: t / m, pr, E }; };
const product = (r) => { const h = hand(r); if (!h) return null; const { m, v, t, mu, pr, E } = h, back = r() < 0.4;
  return nums(`Cards with the numbers ${v.join(', ')} are shuffled. You draw one, ${back ? 'put it back, shuffle' : 'keep it'}, and draw another. X is the first number and Y the second. What are E[X + Y] and E[XY]?`, [['E[X + Y]', 2 * mu], ['E[XY]', back ? mu * mu : E]],
    [`Each card is equally likely to be first, and equally likely to be second. So E[X] = E[Y] = ${t}/${m} = ${mu}, and the sum has expectation ${2 * mu}.`, back ? `With the card back in the pack, the two draws are independent. Then E[XY] = E[X] · E[Y] = ${mu * mu}.` : `The draws are not independent, so the product must be averaged over the ${pr.length} ordered pairs: ${big(sum(pr))}/${pr.length} = ${frac(E)}. That isn't ${mu} · ${mu} = ${mu * mu}.`, 'Sums may always be split. Products only when the variables are independent.'], { data: { v, back } }); };
const productFlaw = (r) => { const h = hand(r); if (!h) return null; const { m, v, t, mu, pr, E } = h, less = round((t - mu) / m, 2);
  return flawed(r, `From cards with the numbers ${v.join(', ')} you draw two at random, without putting the first back. X is the first number and Y the second. Then E[X + Y] = ${2 * mu} and E[XY] = ${frac(E)}.`, [
    [`Each of the ${m} cards is equally likely to be first, so E[X] = ${t}/${m} = ${mu}.`],
    [`Each card is also equally likely to be second, so E[Y] = ${mu}.`, `When Y is drawn one card is missing, so E[Y] = (${t} − ${mu})/${m} = ${frac(less)}.`, 'Before anything is drawn, every card is equally likely to end up second. Which card is missing averages out.'],
    [`X and Y depend on each other, but a sum of expectations does not mind: E[X + Y] = ${2 * mu}.`, `X and Y depend on each other, so E[X + Y] is not equal to E[X] + E[Y] = ${2 * mu}.`, 'Linearity holds for all random variables, dependent or not.'],
    [`The product is averaged over all ${pr.length} ordered pairs of different cards: E[XY] = ${big(sum(pr))}/${pr.length} = ${frac(E)}.`, `The product of the expectations gives E[XY] = ${mu} · ${mu} = ${mu * mu}.`, 'That rule needs independence, and here the first card can’t come up again.'],
  ], ['An expectation has to be a value that can really occur.', 'The two draws must be made at the same moment for a joint average to exist.'], { data: { v }, moral: 'Splitting a sum is free. Splitting a product has to be earned with independence.' }); };

const prod = (n, k) => { const f = range(0, k - 1).map((i) => n - i); return k < 5 ? f.join(' \\cdot ') : `${n} \\cdot ${n - 1} \\cdots ${n - k + 1}`; };
const shuffleOrder = (r) => { const n = int(r, 5, 60), k = int(r, 2, n - 1);
  return arrange(r, `A shuffle of ${n} items does, for i = 1, 2, …: swap place i with a place chosen uniformly from i to ${n}. After step ${k}, places 1 to ${k} hold any given row of ${k} different items with probability $\\frac{1}{${prod(n, k)}}$.`, [
    ['Before step 1 the front is empty. It agrees with the empty row for certain.', []],
    [`Suppose that before step i each row of i − 1 items stands in front with the same probability $q$, and fix a row $x_1, \\ldots, x_i$.`, []],
    [`If $x_1, \\ldots, x_{i-1}$ stand in front, then $x_i$ is still somewhere in places i to ${n}.`, [1]],
    [`Step i chooses each of those ${n + 1} − i places with the same probability, whatever happened before. So it finds $x_i$ with probability $\\frac{1}{${n + 1} - i}$.`, [2]],
    [`Multiply: after step i the row $x_1, \\ldots, x_i$ stands in front with probability $q \\cdot \\frac{1}{${n + 1} - i}$, the same for every row.`, [3]],
    [`So every step brings one more factor, from $\\frac{1}{${n}}$ on. After step ${k} their product is the claim.`, [0, 4]],
  ], ['The invariant speaks about every possible front at once. That is what “uniform” means.', 'Given that the front is right so far, the next item cannot have been used up, so it lies in the window.', 'The two probabilities may be multiplied since the new choice doesn’t depend on the old ones.'], { data: { n, k } }); };
const shuffleFlaw = (r) => { const n = int(r, 4, 60), k = int(r, 2, n - 1);
  return flawed(r, `A shuffle of ${n} items does, for i = 1 to ${n}: swap place i with a place chosen uniformly from i to ${n}. Fix a row $x_1, \\ldots, x_{${n}}$. The chance that places 1 to ${k} hold $x_1, \\ldots, x_{${k}}$ after step ${k} is $\\frac{1}{${prod(n, k)}}$.`, [
    [`Before step 1, $x_1$ is in one of the ${n} places. Step 1 chooses each with the same chance, so it finds $x_1$ with probability $\\frac{1}{${n}}$.`],
    [`Once $x_1, \\ldots, x_{i-1}$ stand in front, $x_i$ is in one of the places i to ${n}.`, `Once $x_1, \\ldots, x_{i-1}$ stand in front, $x_i$ is in any of the ${n} places with equal probability.`, 'The front places are taken by other items, so the next one can only be in the window behind them.'],
    [`Step i then finds it with probability $\\frac{1}{${n + 1} - i}$.`, `Step i then finds it with probability $\\frac{1}{${n} - i}$.`, `From i to ${n} there are ${n} − i + 1 places. The place i itself counts.`],
    ['Later steps never touch the front again.', 'Later steps may still swap an item out of the front, but on average that evens out.', 'Step i only swaps places from i on. What stands before place i is final.'],
    [`Multiply the chances for i = 1 to ${k}: $\\frac{1}{${prod(n, k)}}$.`, `Add the chances for i = 1 to ${k}: that is the probability that all of them happen.`, 'All the steps have to succeed. For that, conditional probabilities are multiplied.'],
  ], ['A uniform shuffle must let every step choose among all the places.', 'The probability depends on which row was fixed at the start.'], { data: { n, k } }); };

const H = (n) => { let s = 0; for (let i = n; i > 0; i--) s += 1 / i; return s; };
const lastPart = (r) => { const a = int(r, 1, 9), b = int(r, a + 1, 20), N = b * int(r, 40, 900) * 100, from = (N / b) * a; const v = Math.log(b / a), what = pick(r, [['candidates are interviewed in random order, and each one better than all before is hired', 'hires', 'interviews'], ['numbers arrive in random order, and a program notes each one that is larger than all before', 'notes', 'numbers'], ['days of random weather are recorded (all orders equally likely, no ties), and each day hotter than all before is a record', 'records', 'days']]);
  return dec(`${big(N)} ${what[0]}. How many ${what[1]} do you expect after the first ${big(from)} ${what[2]}?`, H(N) - H(from), [`Number i sets a record with probability 1/i, so you expect $\\frac{1}{${from + 1}} + \\cdots + \\frac{1}{${N}} = H_{${N}} - H_{${from}}$.`, `For large n, $H_n \\approx \\ln n + 0.577$. The constant cancels: $\\ln ${N} - \\ln ${from} = \\ln \\frac{${N}}{${from}} = ${round(v, 3)}$.`, 'Only the ratio counts. Between n and 2n there are always about 0.69 records, however large n is.'], 2, { data: { N, from } }); };
const howMany = (r) => { const d = int(r, 4, 60) / 10, n = int(r, 2, 90) * 100, t = Math.exp(d) * n;
  return num(`You read numbers in uniformly random order and count how often the largest so far changes. After ${big(n)} numbers you decide to go on until the expected count has risen by ${d}. To about how many numbers must you go? An answer within 1% counts.`, Math.round(t), [`The expected count after n numbers is $H_n \\approx \\ln n + 0.577$.`, `It rises by ${d} when $\\ln N - \\ln ${n} = ${d}$, so $N = ${n} \\cdot e^{${d}}$.`, `$e^{${d}} \\approx ${round(Math.exp(d), 3)}$, so N is about ${big(t)}.`, 'A fixed gain needs a fixed factor, not a fixed number of extra steps. That is what logarithmic growth feels like from the inside.'], { near: t * 0.011, data: { d, n } }); };

const VEGAS = [(r) => `Pick a random place in the list and test whether the item there is above average. Repeat until one is.`, (r) => `Sort by quicksort with a random pivot in every call.`, (r) => `Shuffle the ${int(r, 20, 900)} candidates, then interview them and keep the best so far.`, (r) => `Compare random fingerprints of two files. If they agree, also compare the files byte by byte.`, (r) => `Guess which value fills more than half of the list, count it, and guess again if the count is too small.`, (r) => `Look up a name in a hash table whose hash function was drawn at random.`];
const MONTE = [(r) => `Compare random ${pick(r, [16, 32, 64])}-bit fingerprints of two files. Report “equal” if they agree.`, (r) => `Read ${int(r, 5, 99)} random items and report the one seen most often as the majority.`, (r) => `Sort by quicksort with random pivots, but stop after ${int(r, 5, 90)}n steps and hand over the list as it is.`, (r) => `Test ${int(r, 5, 60)} random bases. If none proves that the number is composite, report “prime”.`, (r) => `Ask ${int(r, 2, 90) * 100} random voters and report the winner among them.`, (r) => `Look at ${int(r, 10, 99)} random places. If the value isn’t there, report that it isn’t in the list.`];
const vegas = (r) => { const lone = r() < 0.5, one = pick(r, lone ? VEGAS : MONTE)(r), rest = shuffle(r, lone ? MONTE : VEGAS).slice(0, 3).map((f) => f(r)), all = shuffle(r, [one, ...rest]);
  return fixed(`Three of these programs are ${lone ? 'Monte Carlo' : 'Las Vegas'} algorithms. Which one is ${lone ? 'a Las Vegas' : 'a Monte Carlo'} algorithm?`, NAMES, all.indexOf(one), ['Ask of each: can the answer it reports be wrong?', lone ? 'The chosen one either checks its answer or uses chance only for speed. Its result is always right, and only the time varies.' : 'The chosen one stops after a fixed amount of work and reports what looks right. Its result can be wrong.', lone ? 'The other three stop on schedule, with some chance of a wrong answer.' : 'In the other three, chance only decides how long it takes. The result is always right.'], table(['', 'program'], all.map((s, i) => [NAMES[i], s]))); };
const rounds = (r) => { const m = int(r, 2, 12), g = int(r, 1, 30), c = int(r, 1, 60), miss = int(r, 2, 4), p = int(r, 1, m), w = pick(r, ['a password part', 'a witness', 'a free slot', 'a good pivot', 'a sample that passes']); if (p >= m) return null; const E = ((g + c) * m) / p; if (Math.abs(E * 100 - Math.round(E * 100)) > 1e-9) return null;
  return nums(`A program looks for ${w} by guessing. A guess takes ${g} ms and is good with probability ${p}/${m}, independently of the others. Checking it takes ${c} ms. The program repeats until the check succeeds. What is its expected time in ms, and what is the probability that it needs more than ${miss} rounds?`, [['Expected ms', E], [`More than ${miss} rounds`, (1 - p / m) ** miss, 0.006]],
    [`With success probability ${p}/${m} per round, the wait is ${frac(m / p)} rounds on average.`, `Every round costs ${g} + ${c} = ${g + c} ms, so the expected time is ${frac(E)} ms.`, `More than ${miss} rounds are needed when the first ${miss} all fail: $(${m - p}/${m})^${miss} = ${round((1 - p / m) ** miss, 4)}$.`, 'The result is never wrong. Long waits are possible, but their probability falls by a constant factor with every round.'], { data: { m, p, g, c, miss } }); };
const splits = (r) => { const [a, b] = pick(r, [[3, 4], [2, 3], [9, 10], [3, 5], [4, 5], [5, 6], [7, 10]]), n = int(r, 2, 900) * pick(r, [10, 100, 1000]), s = pick(r, [1, 1, 10, 20, 50]); if (n <= 3 * s) return null; const e = Math.log(n / s) / Math.log(b / a), k = Math.ceil(e); if (Math.abs(e - Math.round(e)) < 1e-6) return null; const good = 2 * a - b, E = (k * b) / good; if (Math.abs(E * 100 - Math.round(E * 100)) > 1e-9) return null;
  return nums(`A split at a random pivot is good if neither part holds more than ${a}/${b} of the items. Treat ranks as continuous. How many good splits in a row bring ${big(n)} items down to at most ${s} ${s === 1 ? 'item' : 'items'} for certain, and how many splits do you expect to make until you have had that many good ones?`, [['Good splits', k], ['Expected splits', E]],
    [`Each good split leaves at most ${a}/${b}. You need $${big(n).replace(/,/g, '{,}')} \\cdot (${a}/${b})^k \\le ${s}$, so $k \\ge ${round(e, 2)}$, which makes ${k}.`, `The split is good when the pivot’s rank lies between ${b - a}/${b} and ${a}/${b} of the way: probability ${good}/${b}.`, `So each good split takes ${b}/${good} tries on average, and ${k} of them take ${k} · ${b}/${good} = ${frac(E)}, by linearity.`, 'Bad splits cost time but do no harm. So the depth stays logarithmic on average, for any definition of “good” with a constant.'], { data: { a, b, n, s } }); };

export default [
  [5, 'Probability and randomised algorithms',
    S('whose-dice', 'Random inputs or random choices', '5.2',
      [1350, 80, coins],
      [1850, 130, mixing]),
    S('sums-not-products', 'Sums split, products may not', '5.3',
      [1300, 80, product],
      [1550, 90, productFlaw]),
    S('uniform-shuffle', 'Why the shuffle is fair', '5.4',
      [1600, 100, shuffleOrder],
      [1750, 100, shuffleFlaw]),
    S('record-counts', 'How slowly records come', '5',
      [1400, 60, lastPart],
      [1650, 75, howMany]),
    S('guess-and-check', 'Las Vegas and Monte Carlo', '5.6',
      [1200, 60, vegas],
      [1450, 80, rounds],
      [1700, 100, splits]),
  ],
];
void L; void NAMES;
