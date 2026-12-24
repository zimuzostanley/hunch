// Probability from the ground up: chapters 1 to 40. Conventions, always repeated in the question where they matter:
// a geometric variable counts trials (1, 2, 3, ...), N(m, v) takes the variance, exponential and gamma take rates.
import { int, pick, nonzero, choose, fact, gcd, lcm, mod, shuffle, sample, round, frac, texMatrix, choices } from './kit.js';
import { Q, q, add, mul, sub, div, pow, sum, val, T, range, tidy, num, dp, nums, exact, fraction, choice, flawed, erf, Phi, phiTable, upper, chance, split, weighted, co, par, red, row, times, plural, cent, list, dicePred, countDice, neat, S } from './probability-book/tools.js';
import MORE from './probability-book/more.js';
import THINK from './probability-book/think.js';
import BACK from './probability-book/back.js';
import { widen } from './probability-book/wide.js';

const atLeastOne = [
  [1200, 50, (r) => {
    const s = pick(r, [6, 8, 10, 12]), m = int(r, Math.ceil(s / 2) + 1, s), k = int(r, 2, 3), w = int(r, 3, 12), g = int(r, 1, w - 1), miss = mul(pow(Q(m - 1, s), k), Q(w - g, w));
    return fraction(`You roll a fair die with faces 1 to ${s} ${times(k)}, then spin a fair wheel with ${w} equal sectors, ${g} of them green, once. What is the probability that you see at least one roll of ${m} or more, or a green sector?`, sub(1, miss), [
      'Turn it round: find the chance that nothing happens at all.', `One roll misses with probability $${T(Q(m - 1, s))}$ and the wheel with $${T(Q(w - g, w))}$.`, `All miss: $\\left(${T(Q(m - 1, s))}\\right)^{${k}} \\times ${T(Q(w - g, w))} = ${T(miss)}$`, `At least one: $1 - ${T(miss)} = ${T(sub(1, miss))}$`]);
  }],
  [1500, 75],
];
const winChance = (a, b, p) => sum(range(a, a + b - 1).map((k) => mul(choose(a + b - 1, k), pow(p, k), pow(sub(1, p), a + b - 1 - k))));
const points = [
  [1400, 70],
  [1700, 100, (r) => {
    const N = int(r, 3, 12), a = int(r, 1, 4), b = int(r, 1, 4), p = chance(r, [3, 4, 5, 6, 7]); if (a > N || b > N || val(p) === 0.5 || a + b < 3 || a + b > 6) return null; const w = winChance(a, b, p), m = a + b - 1;
    return fraction(`A match goes to the first player to win ${N} rounds. Player A wins each round with probability $${T(p)}$, independently. A has ${plural(N - a, 'win')} and B has ${plural(N - b, 'win')}. What is the probability that A wins the match?`, w, [
      `A needs ${a} more and B needs ${b} more, so imagine ${plural(m, 'more round')} played in full.`, `A wins the match exactly when A takes at least ${a} of those ${m}.`, `$\\sum_{k=${a}}^{${m}} \\binom{${m}}{k} \\left(${T(p)}\\right)^k \\left(${T(sub(1, p))}\\right)^{${m}-k} = ${T(w)}$`], { data: { a, b, p: val(p) } });
  }],
];
const dutch = [
  [1250, 45],
  [1650, 90, (r) => {
    const a = int(r, 20, 70), b = int(r, 20, 70), i = int(r, 5, Math.min(a, b) - 5), g = pick(r, [-1, 1]) * int(r, 2, 14), u = a + b - i - g; if (u <= Math.max(a, b) + 1 || u > 98 || a + b - i > 98) return null;
    return num(`Four tickets each pay £100 if their event happens: A at £${a}, B at £${b}, "A and B" at £${i}, "A or B" at £${u}. The dealer will buy or sell one of each at these prices. What is the largest profit in pounds that you can guarantee?`, Math.abs(g), [
      'Whatever happens, tickets on A and B together pay the same as tickets on "A and B" and "A or B" together.', `So the two pairs should cost the same: £${a + b} against £${u + i}.`, `Buy the cheaper pair and sell the dearer one: a sure £${Math.abs(g)}.`]);
  }],
];

const LET = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'K', 'M', 'N', 'P', 'R', 'S', 'T', 'X'];
const letters = (r, sizes) => { const names = sample(r, LET, sizes.length).sort(); return [names, names.flatMap((n, i) => Array(sizes[i]).fill(n))]; };
const arrangements = [
  [1250, 45],
  [1650, 90, (r) => {
    const k = int(r, 2, 4), rest = Array.from({ length: int(r, 2, 4) }, () => int(r, 1, 3)), m = rest.reduce((a, b) => a + b, 0); if (m < 4 || m > 7 || m + 1 < k) return null; const [names, all] = letters(r, [k, ...rest]), base = fact(m) / rest.reduce((a, s) => a * fact(s), 1), ans = base * choose(m + 1, k); if (ans > 60000) return null;
    return num(`How many strings use all of the letters ${list(all)}, with no two ${names[0]}s next to each other?`, ans, [`Set the ${k} ${names[0]}s aside. The other ${m} letters make ${base} strings.`, `They leave ${m + 1} gaps, counting both ends. Each gap can hold at most one ${names[0]}.`, `$\\binom{${m + 1}}{${k}} = ${choose(m + 1, k)}$ ways to choose the gaps, so $${base} \\times ${choose(m + 1, k)} = ${ans}$`]);
  }],
];
const starsBars = [
  [1350, 60],
  [1850, 130, (r) => {
    const n = int(r, 3, 4), cap = int(r, 4, 9), k = int(r, cap + 3, n * cap - 2), what = pick(r, ['sweets', 'coins', 'stamps', 'tokens', 'marbles', 'badges']), who = pick(r, ['children', 'boxes', 'teams', 'classes', 'shelves']); let ans = 0; const parts = []; for (let j = 0; j <= n; j++) { const l = k - j * (cap + 1); if (l < 0) break; const c = choose(n, j) * choose(l + n - 1, n - 1); ans += (j % 2 ? -1 : 1) * c; parts.push(c); }
    if (ans < 5) return null;
    return num(`In how many ways can ${k} identical ${what} be shared among ${n} different ${who} so that none gets more than ${cap}? Some may get none.`, ans, [`With no upper limit there are $\\binom{${k + n - 1}}{${n - 1}} = ${parts[0]}$ ways.`, `To break the limit in one place, give it ${cap + 1} first and share out the rest.`, `Inclusion and exclusion over how many break it: $${parts.map((p, i) => `${i ? (i % 2 ? '- ' : '+ ') : ''}${p}`).join(' ')} = ${ans}$`]);
  }],
];
const committees = [
  [1350, 60],
  [1700, 110, (r) => {
    const g = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)], n = g[0] + g[1] + g[2], k = int(r, 3, 5); if (n < k + 3) return null; const one = g.map((x) => choose(n - x, k)), two = g.map((x) => choose(x, k)), all = choose(n, k), bad = one.reduce((a, b) => a + b) - two.reduce((a, b) => a + b), ans = all - bad; if (ans <= 0) return null;
    return exact(`A bag holds ${g[0]} red, ${g[1]} blue and ${g[2]} green balls. You draw ${k} at once, at random. What is the probability that all three colours appear?`, Q(ans, all), [`There are $\\binom{${n}}{${k}} = ${all}$ equally likely draws.`, `Draws missing a colour: ${one.join(' + ')} for red, blue, green in turn.`, `Draws with one colour only were taken off twice, so put back ${two.join(' + ')}.`, `All three: $${all} - ${bad} = ${ans}$, so $${T(Q(ans, all))}$`]);
  }],
];
const incExc = [
  [1400, 60],
  [1800, 130, (r) => {
    const s = sample(r, [2, 3, 4, 5, 6, 7, 9, 10, 12, 15], 3).sort((x, y) => x - y), N = 10 * int(r, 20, 100), f = (...x) => Math.floor(N / x.reduce(lcm)), [a, b, c] = s; if (!(b % a) || !(c % a) || !(c % b)) return null;
    const s1 = f(a) + f(b) + f(c), s2 = f(a, b) + f(a, c) + f(b, c), s3 = f(a, b, c), one = r() < 0.6, ans = one ? s1 - 2 * s2 + 3 * s3 : N - s1 + s2 - s3;
    return num(`How many whole numbers from 1 to ${N} are multiples of ${one ? 'exactly one' : 'none'} of ${a}, ${b} and ${c}?`, ans, [`Singles: $${f(a)} + ${f(b)} + ${f(c)} = ${s1}$`, `Pairs, using lowest common multiples ${lcm(a, b)}, ${lcm(a, c)}, ${lcm(b, c)}: $${f(a, b)} + ${f(a, c)} + ${f(b, c)} = ${s2}$`, `All three, multiples of ${[a, b, c].reduce(lcm)}: ${s3}`, one ? `Exactly one: $S_1 - 2S_2 + 3S_3 = ${s1} - ${2 * s2} + ${3 * s3} = ${ans}$` : `None: $${N} - ${s1} + ${s2} - ${s3} = ${ans}$`]);
  }],
];

const venn = [
  [1250, 45],
  [1650, 95, (r) => {
    const v = split(r, 100, 8), [a, b, c, ab, ac, bc, abc, none] = v, A = a + ab + ac + abc, B = b + ab + bc + abc, C = c + ac + bc + abc, s1 = A + B + C, s2 = ab + ac + bc + 3 * abc, k = int(r, 1, 3), ans = [0, a + b + c, ab + ac + bc, abc][k]; if (none < 3) return null;
    return num(`In a survey, ${A}% read paper A, ${B}% paper B and ${C}% paper C. ${ab + abc}% read A and B, ${ac + abc}% read A and C, ${bc + abc}% read B and C, and ${none}% read none of them. What percentage read exactly ${['', 'one', 'two', 'three'][k]} of the papers?`, ans, [`At least one: $100 - ${none} = ${100 - none}$`, `$${100 - none} = ${s1} - ${s2} + P(\\text{all three})$, so all three is ${abc}.`, k === 3 ? `Exactly three is just that: ${abc}` : k === 2 ? `Each pair counts the triple readers too: $${s2} - 3 \\times ${abc} = ${ans}$` : `$S_1 - 2S_2 + 3S_3 = ${s1} - ${2 * s2} + ${3 * abc} = ${ans}$`], { unit: '%', data: { v, k } });
  }],
];
const bounds = [
  [1400, 55],
  [1750, 100, (r) => {
    const a = int(r, 25, 90), b = int(r, 25, 90), c = int(r, 25, 90), i = int(r, Math.max(1, a + b - 100), Math.min(a, b)); const all = r() < 0.5, u = a + b - i; if (i < 5) return null;
    const lo = all ? Math.max(0, i + c - 100) : Math.max(u, c), hi = all ? Math.min(i, c) : Math.min(100, u + c);
    return nums(`$P(A) = ${cent(a)}$, $P(B) = ${cent(b)}$, $P(A \\cap B) = ${cent(i)}$ and $P(C) = ${cent(c)}$. Nothing else is known. What are the smallest and largest possible values of $P(A ${all ? '\\cap B \\cap' : '\\cup B \\cup'} C)$?`, [['Smallest', lo / 100], ['Largest', hi / 100]], [
      all ? `Treat $D = A \\cap B$ as one event with probability ${cent(i)}.` : `Treat $D = A \\cup B$ as one event: $P(D) = ${cent(a)} + ${cent(b)} - ${cent(i)} = ${cent(u)}$.`, all ? `Smallest overlap of D and C: $\\max(0, ${cent(i)} + ${cent(c)} - 1) = ${cent(lo)}$` : `The union is smallest when one of D and C contains the other: ${cent(lo)}`, all ? `Largest: one inside the other, ${cent(hi)}` : `It is largest when they overlap as little as possible: $\\min(1, ${cent(u)} + ${cent(c)}) = ${cent(hi)}$`]);
  }],
];
const countable = [
  [1500, 60, (r) => {
    const n = int(r, 5, 40), p = int(r, 2, 40), s = int(r, 1, p - 1), S1 = n * p, S2 = choose(n, 2) * s; if (S1 > 950 || S2 >= S1 || S1 - S2 < p) return null;
    return nums(`There are ${n} events. Each has probability ${round(p / 1000, 3)}, and each pair happens together with probability ${round(s / 1000, 3)}. Using only the first two sums of inclusion and exclusion, between what two values must the probability of at least one event lie?`, [['Lower bound', (S1 - S2) / 1000], ['Upper bound', S1 / 1000]], [
      `The union bound: add the single probabilities. $${n} \\times ${round(p / 1000, 3)} = ${round(S1 / 1000, 3)}$`, `Bonferroni: take off every pair. There are $\\binom{${n}}{2} = ${choose(n, 2)}$ pairs, worth ${round(S2 / 1000, 3)}.`, `Lower bound: $${round(S1 / 1000, 3)} - ${round(S2 / 1000, 3)} = ${round((S1 - S2) / 1000, 3)}$`]);
  }],
  [1600, 110], [1700, 95, (r) => {
    const b = int(r, 2, 13), a = int(r, 1, b - 1), m = int(r, 2, 5), j = int(r, 1, m), past = int(r, 0, 5); if (gcd(a, b) > 1 || b ** m > 2500) return null; const x = Q(a, b), ans = div(mul(sub(1, x), pow(x, j - 1)), sub(1, pow(x, m))), first = past + j;
    return fraction(`On $\\Omega = \\{1, 2, 3, \\dots\\}$ let $P(\\{k\\}) = c\\left(${T(x)}\\right)^{k}$ for every $k$, where $c$ makes the total 1. What is the probability of the set $\\{${first}, ${first + m}, ${first + 2 * m}, \\dots\\}$, going up in steps of ${m}${past ? `, given that the outcome is above ${past}` : ''}?`, ans, [`Total: $c \\cdot \\dfrac{${T(x)}}{1 - ${T(x)}} = 1$, so $c = ${T(div(sub(1, x), x))}$.`, ...(past ? [`Given that it is above ${past}, the outcome less ${past} has the same law as before, so use the set $\\{${j}, ${j + m}, \\dots\\}$.`] : []), `By countable additivity the set has probability $c\\left(${T(x)}\\right)^{${j}}\\left(1 + s + s^2 + \\dots\\right)$ with $s = \\left(${T(x)}\\right)^{${m}} = ${T(pow(x, m))}$.`, `$= ${T(div(sub(1, x), x))} \\times ${T(pow(x, j))} \\times ${T(div(1, sub(1, pow(x, m))))} = ${T(ans)}$`], { data: { x: a / b, m, j } });
  }],
];

const conditionDice = [
  [1350, 60, (r) => {
    const a = pick(r, [4, 6, 8]), b = pick(r, [4, 6, 8]), [s, f, d1] = dicePred(r, a, b), [t, g, d2] = dicePred(r, a, b); if (d1[0] === d2[0]) return null; const B = countDice(a, b, g), I = countDice(a, b, (x, y) => f(x, y) && g(x, y)); if (!I || I === B || B < 3) return null;
    return fraction(`Two fair dice, one with ${a} faces and one with ${b}, are rolled. Given that ${t}, what is the probability that ${s}?`, Q(I, B), [`Of the ${a * b} equally likely pairs, ${B} have it that ${t}. That is the new universe.`, `Among those, ${I} also have it that ${s}.`, `$${T(Q(I, B))}$`], { data: { a, b, A: d1, B: d2 } });
  }],
  [1750, 110],
];
const urns = [
  [1400, 65],
  [1700, 110, (r) => {
    const a = int(r, 2, 6), b = int(r, 2, 6), c = int(r, 1, 6), d = int(r, 1, 6), n = a + b, w = [0, 1, 2].map((i) => Q(choose(a, i) * choose(b, 2 - i), choose(n, 2))), like = [0, 1, 2].map((i) => Q(c + i, c + d + 2)), tot = sum(w.map((x, i) => mul(x, like[i]))), i = int(r, 0, 2), ans = div(mul(w[i], like[i]), tot);
    return fraction(`Bag 1 holds ${a} red and ${b} white balls. Bag 2 holds ${c} red and ${d} white. Two balls are moved at random from bag 1 to bag 2, unseen. A ball drawn from bag 2 is then red. What is the probability that the two moved balls were ${['both white', 'one of each colour', 'both red'][i]}?`, ans, [
      `Moved reds 0, 1, 2 have probabilities $${w.map(T).join(', ')}$.`, `The chance of then drawing red is $${like.map(T).join(', ')}$.`, `Total: $P(\\text{red}) = ${T(tot)}$`, `$${T(mul(w[i], like[i]))} \\div ${T(tot)} = ${T(ans)}$`]);
  }],
];
const independence = [
  [1450, 55],
  [1750, 100, (r) => {
    const p = [int(r, 2, 8), int(r, 2, 8), int(r, 2, 8)], [a, b, c] = p, lo = Math.max(0, a * (b + c - 10), b * (a + c - 10), c * (a + b - 10)) * 10, hi = Math.min(a * b, a * c, b * c) * 10; const t = int(r, Math.ceil(lo / 10), Math.floor(hi / 10)) * 10, none = 1000 - 100 * (a + b + c) + 10 * (a * b + a * c + b * c) - t; if (none < 0 || none > 950 || t === a * b * c || t < lo || t > hi) return null;
    return num(`A, B and C are pairwise independent, with $P(A) = ${a / 10}$, $P(B) = ${b / 10}$ and $P(C) = ${c / 10}$. They are not mutually independent: $P(A \\cap B \\cap C) = ${t / 1000}$. What is the probability that none of them happens?`, none / 1000, [
      `The pairs do multiply: $${a * b / 100}$, $${a * c / 100}$ and $${b * c / 100}$.`, `At least one: $${round((a + b + c) / 10, 1)} - ${round((a * b + a * c + b * c) / 100, 2)} + ${t / 1000} = ${round(1 - none / 1000, 3)}$`, `None: $${round(none / 1000, 3)}$. Multiplying the three complements would be wrong here.`]);
  }],
];

const bayes = [
  [1350, 65],
  [1700, 100, (r) => {
    const odds = int(r, 5, 200), sens = int(r, 6, 19) * 5, fp = pick(r, [2, 4, 5, 8, 10, 20]), pos = int(r, 2, 3), neg = int(r, 0, 1), up = Q(sens, fp), down = Q(100 - sens, 100 - fp), o = mul(Q(1, odds), pow(up, pos), pow(down, neg)), ans = val(div(o, add(1, o))); if (ans < 0.03 || ans > 0.97) return null;
    return dp(`One person in ${odds + 1} has a condition. A test is positive for ${sens}% of those who have it and ${fp}% of those who do not, and repeat tests are independent given the truth. Someone has ${pos} positive results${neg ? ' and 1 negative' : ''}. What is the probability that they have the condition?`, ans, 2, [
      `Prior odds are $1 : ${odds}$.`, `Each positive multiplies the odds by $${sens}/${fp} = ${round(val(up), 3)}$${neg ? `, and the negative by $${100 - sens}/${100 - fp} = ${round(val(down), 4)}$` : ''}.`, `Posterior odds: ${Number(val(o).toPrecision(4))} to 1`, `Probability: odds over odds plus one, ${ans.toFixed(3)}`], { near: 0.011 });
  }],
];
const monty = [
  [1600, 90],
  [2000, 150, (r) => {
    const pp = 5 * int(r, 2, 19), dd = int(r, 5, 85), p = Q(pp, 100), d = Q(dd, 100), l1 = add(mul(sub(1, d), p), mul(d, [1, 2])), l2 = add(sub(1, d), mul(d, [1, 2])), ans = div(l2, add(l1, l2)); if (pp === 50) return null;
    return dp(`A prize is behind one of three doors at random. You pick door 1. ${dd}% of the time the host forgets where it is and opens door 2 or 3 at random. Otherwise he avoids the prize, choosing door 3 in ${pp}% of cases when both are free. He opens door 3: empty. What is the probability that the prize is behind door 2?`, val(ans), 3, [
      `Prize behind 1: he opens 3 with probability $${tidy(1 - dd / 100)} \\times ${pp / 100} + ${dd / 100} \\times 0.5 = ${tidy(val(l1))}$`, `Prize behind 2: $${tidy(1 - dd / 100)} \\times 1 + ${dd / 100} \\times 0.5 = ${tidy(val(l2))}$`, 'Prize behind 3: door 3 would not have been empty, so 0.', `The priors are equal, so $\\dfrac{${tidy(val(l2))}}{${tidy(val(l1))} + ${tidy(val(l2))}} = ${val(ans).toFixed(4)}$`], { data: { p: pp / 100, d: dd / 100 } });
  }],
];
const hiddenCoin = [
  [1550, 80, (r) => {
    const n1 = int(r, 1, 9), n2 = int(r, 1, 6), p = chance(r, [3, 4, 5]), k = int(r, 1, 3), a = mul(n1, pow([1, 2], k)), b = mul(n2, pow(p, k)), ans = div(add(mul(a, [1, 2]), mul(b, p)), add(a, b)); if (val(p) === 0.5) return null;
    return fraction(`A box has ${plural(n1, 'fair coin')} and ${n2} that land${n2 === 1 ? 's' : ''} heads with probability $${T(p)}$. You take one coin at random and toss it ${k === 1 ? 'once' : k === 2 ? 'twice' : 'three times'}, getting only heads. What is the probability that the same coin lands heads on the next toss?`, ans, [
      `Weights after the heads: fair $${n1} \\times \\frac{1}{${2 ** k}} = ${T(a)}$, biased $${n2} \\times ${T(pow(p, k))} = ${T(b)}$.`, `So the coin is fair with probability $${T(div(a, add(a, b)))}$.`, `Next head: $${T(div(a, add(a, b)))} \\times \\frac12 + ${T(div(b, add(a, b)))} \\times ${T(p)} = ${T(ans)}$`]);
  }],
];

const cdf = [
  [1250, 45],
  [1550, 80, (r) => {
    const s = int(r, 4, 24), n = int(r, 2, 4), kind = int(r, 0, 2), say = `A number from 1 to ${s} is drawn at random ${n} times, with replacement.`;
    if (kind === 2) { const lo = int(r, 1, s - 2), hi = int(r, lo + 2, s), w = hi - lo + 1, top = w ** n - 2 * (w - 1) ** n + (w - 2) ** n; return fraction(`${say} What is the probability that the smallest is exactly ${lo} and the largest exactly ${hi}?`, Q(top, s ** n), [`All ${n} lie from ${lo} to ${hi} in $${w}^{${n}}$ of the $${s}^{${n}}$ outcomes.`, `Take off those that miss ${lo}, and those that miss ${hi}: $${w - 1}^{${n}}$ each. Those that miss both were taken off twice: add $${w - 2}^{${n}}$.`, `$${w ** n} - 2 \\times ${(w - 1) ** n} + ${(w - 2) ** n} = ${top}$, so $${T(Q(top, s ** n))}$`]); }
    const k = int(r, 2, s - 1), max = kind === 0, A = max ? k : s - k + 1, ans = sub(pow(Q(A, s), n), pow(Q(A - 1, s), n));
    return fraction(`${say} What is the probability that the ${max ? 'largest' : 'smallest'} is exactly ${k}?`, ans, [max ? `The largest is at most ${k} when every draw is, with probability $\\left(${T(Q(k, s))}\\right)^{${n}}$.` : `The smallest is at least ${k} when every draw is, with probability $\\left(${T(Q(A, s))}\\right)^{${n}}$.`, `Take off the case where it is ${max ? `at most ${k - 1}` : `at least ${k + 1}`}: $\\left(${T(Q(A - 1, s))}\\right)^{${n}}$.`, `$${T(pow(Q(A, s), n))} - ${T(pow(Q(A - 1, s), n))} = ${T(ans)}$`]);
  }],
];
const pmfOf = [
  [1400, 65, (r) => {
    const lo = -int(r, 2, 6), hi = int(r, 2, 7), c = int(r, -6, 6), sq = r() < 0.6, g = sq ? (x) => x * x + c * x : (x) => Math.abs(2 * x - c), xs = range(lo, hi), y = g(pick(r, xs)), hit = xs.filter((x) => g(x) === y); if (hit.length < 2 || (sq && !c)) return null; const w = xs.map((x) => Math.abs(x) + 1), tot = w.reduce((a, b) => a + b), ans = Q(hit.reduce((s, x) => s + Math.abs(x) + 1, 0), tot);
    const formula = sq ? `X^2 ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}X` : `|2X ${c < 0 ? '+' : '-'} ${Math.abs(c)}|`;
    return fraction(`X takes the whole-number values from ${lo} to ${hi}, with $P(X = x)$ proportional to $|x| + 1$. Let $Y = ${formula}$. What is $P(Y = ${y})$?`, ans, [`The weights $|x| + 1$ add to ${tot}.`, `Solve $Y = ${y}$: it happens at ${list(hit.map((x) => `$x = ${x}$`))}. Every one of them counts.`, `$\\frac{${hit.map((x) => Math.abs(x) + 1).join(' + ')}}{${tot}} = ${T(ans)}$`], { data: { lo, hi, c, sq, y } });
  }],
  [1650, 95, (r) => {
    const f = split(r, 10, 3), g = split(r, 10, 3), kind = pick(r, ['max', 'gap', 'prod']), h = { max: (x, y) => Math.max(x, y), gap: (x, y) => Math.abs(x - y), prod: (x, y) => x * y }[kind], n = int(r, 1, 3), xs = [n, n + 1, n + 2], v = h(pick(r, xs), pick(r, xs)); let t = 0; const got = []; xs.forEach((x, i) => xs.forEach((y, j) => { if (h(x, y) === v) { t += f[i] * g[j]; got.push(`$(${x}, ${y})$`); } })); if (got.length < 2) return null;
    return num(`X and Y are independent, with the distributions in the table. What is $P(${{ max: '\\max(X, Y)', gap: '|X - Y|', prod: 'XY' }[kind]} = ${v})$?`, t / 100, [`The pairs that give ${v} are ${list(got)}.`, 'Each pair has probability $P(X = x)P(Y = y)$. Add them.', `Total: ${cent(t)}`], { show: { table: { head: ['value', '$P(X)$', '$P(Y)$'], rows: xs.map((x, i) => [x, f[i] / 10, g[i] / 10]) } }, data: { kind, v } });
  }],
];

const MODELS = {
  bin: (r) => { const n = int(r, 4, 40), p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10]), P = `$${T(p)}$`; return { say: pick(r, [`${n} seeds are planted. Each grows with probability ${P}, independently. X is the number that grow.`, `Each of ${n} servers fails with probability ${P} tonight, independently. X is the number that fail.`, `A guesser answers ${n} questions, each right with probability ${P}, independently. X is the number right.`]), name: `binomial with $n = ${n}$, $p = ${T(p)}$`, p, v: mul(n, p, sub(1, p)), form: '$np(1-p)$', d: { t: 'bin', n, p: val(p) } }; },
  geo: (r) => { const p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10, 12]), P = `$${T(p)}$`; return { say: pick(r, [`A player keeps taking shots, each scoring with probability ${P} independently, and stops at the first score. X is the number of shots taken.`, `A key works with probability ${P} on each try, independently. X is the number of tries until it works, counting that one.`]), name: `geometric with $p = ${T(p)}$`, p, v: div(sub(1, p), mul(p, p)), form: '$(1-p)/p^2$', d: { t: 'neg', k: 1, p: val(p) } }; },
  neg: (r) => { const p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10]), k = int(r, 2, 9), P = `$${T(p)}$`; return { say: pick(r, [`A sampler tests items one at a time. Each is faulty with probability ${P}, independently. It stops at faulty item number ${k}. X is the number tested.`, `A shop needs ${k} sales. Each caller buys with probability ${P}, independently. X is the number of callers up to and including the last sale needed.`, `A message has ${k} packets, sent one at a time. Each attempt gets through with probability ${P}, independently, and a lost packet is sent again. X is the total number of attempts.`]), name: `negative binomial with $r = ${k}$, $p = ${T(p)}$`, p, v: div(mul(k, sub(1, p)), mul(p, p)), form: '$r(1-p)/p^2$', d: { t: 'neg', k, p: val(p) } }; },
  hyp: (r) => { const N = int(r, 6, 24), K = int(r, 2, N - 2), n = int(r, 2, Math.min(6, N - 2)), p = Q(K, N); return { say: pick(r, [`A crate holds ${N} bulbs, ${K} of them broken. ${n} are taken out together at random. X is the number of broken ones among them.`, `${K} of the ${N} people in a club play chess. A committee of ${n} is drawn by lot. X is the number of chess players on it.`]), name: `hypergeometric with $N = ${N}$, $K = ${K}$, $n = ${n}$`, p, v: mul(n, p, sub(1, p), Q(N - n, N - 1)), form: '$np(1-p)\\frac{N-n}{N-1}$', d: { t: 'hyp', N, K, n } }; },
};
const model = [
  [1450, 65],
  [1700, 95, (r) => {
    const k = pick(r, ['bin', 'neg', 'neg', 'hyp']), m = MODELS[k](r), d = m.d; if (k === 'bin' && d.n > 7) return null; if (k === 'neg' && d.k > 3) return null; const at = k === 'neg' ? int(r, d.k + 1, d.k + 3) : int(r, 1, 3), p = m.p, s = { bin: () => mul(choose(d.n, at), pow(p, at), pow(sub(1, p), d.n - at)), neg: () => mul(choose(at - 1, d.k - 1), pow(p, d.k), pow(sub(1, p), at - d.k)), hyp: () => Q(choose(d.K, at) * choose(d.N - d.K, d.n - at), choose(d.N, d.n)) }; if (k !== 'neg' && at > d.n) return null; const ans = s[k](); if (!ans[0] || ans[1] > 3000) return null;
    return fraction(`${m.say} What is $P(X = ${at})$?`, ans, [`X is ${m.name}.`, k === 'bin' ? `$\\binom{${d.n}}{${at}}\\left(${T(p)}\\right)^{${at}}\\left(${T(sub(1, p))}\\right)^{${d.n - at}}$` : k === 'neg' ? `The last trial must be a success, so only the first ${at - 1} can be rearranged: $\\binom{${at - 1}}{${d.k - 1}}\\left(${T(p)}\\right)^{${d.k}}\\left(${T(sub(1, p))}\\right)^{${at - d.k}}$` : `$\\binom{${d.K}}{${at}}\\binom{${d.N - d.K}}{${d.n - at}} \\div \\binom{${d.N}}{${d.n}}$`, `$= ${T(ans)}$`], { data: { ...d, at } });
  }],
];
const ratios = [
  [1500, 65],
  [1800, 100, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), n = int(r, 3, 6), k = int(r, 1, n - 1), p = Q(a, a + b), ans = mul(choose(n, k), pow(p, k), pow(sub(1, p), n - k)); if (a === b) return null; const [s, t] = pick(r, [['emails', 'calls'], ['cars', 'vans'], ['buses', 'trams'], ['robins', 'wrens']]);
    return fraction(`In an hour the numbers of ${s} and ${t} are independent Poisson counts with means ${a} and ${b}. In one hour there were ${n} in all. What is the probability that the number of ${s} among them was exactly ${k}?`, ans, [`Given the total, the exponentials cancel and each of the ${n} is one of the ${s} with probability $\\frac{${a}}{${a + b}}$, independently.`, `So this is binomial: $\\binom{${n}}{${k}}\\left(${T(p)}\\right)^{${k}}\\left(${T(sub(1, p))}\\right)^{${n - k}}$`, `$= ${T(ans)}$`]);
  }],
];
const poisson = [
  [1350, 55],
  [1700, 80, (r) => {
    const l = int(r, 4, 45) / 10, k = int(r, 1, 4), least = r() < 0.4, p = (i) => (Math.exp(-l) * l ** i) / fact(i), ans = least ? (1 - range(0, k).reduce((s, i) => s + p(i), 0)) / (1 - p(0)) : p(k) / (1 - p(0)); if (ans < 0.02) return null; const [things, where] = pick(r, [['faults on a page', 'A page'], ['calls in an hour', 'An hour'], ['knots in a plank', 'A plank'], ['goals in a match', 'A match'], ['storms in a season', 'A season']]);
    return dp(`The number of ${things} is Poisson with mean ${l}. ${where} is known to have at least one. What is the probability that it has ${least ? `more than ${k}` : `exactly ${k}`}?`, ans, 3, [`$P(X \\ge 1) = 1 - e^{-${l}} = ${(1 - p(0)).toFixed(4)}$`, least ? `$P(X \\le ${k})$ is $e^{-${l}}$ times $${range(0, k).map((i) => (i ? `\\frac{${l}^{${i}}}{${i}!}` : '1')).join(' + ')}$, so $P(X > ${k}) = ${(ans * (1 - p(0))).toFixed(4)}$.` : `$P(X = ${k}) = e^{-${l}}\\frac{${l}^{${k}}}{${k}!} = ${p(k).toFixed(4)}$`, `Divide: ${ans.toFixed(3)}`]);
  }],
];

const indicators = [
  [1500, 75],
  [1800, 110, (r) => weighted(r, [6, 2, 1, 3], [
    () => { const a = int(r, 2, 12), b = int(r, 4, 40), j = int(r, 1, Math.min(3, a)), x = Q(j * (a + b + 1), a + 1), nth = ['', 'first', 'second', 'third'][j]; return exact(`A shuffled pack has ${a} gold and ${b} plain cards. Cards are turned over one by one until the ${nth} gold card shows. What is the expected number of cards turned, counting the gold?`, x, [`The ${a} gold cards cut the plain ones into ${a + 1} stretches, and a given plain card is equally likely to be in any of them.`, `Expected plain cards before the ${nth} gold: $${j === 1 ? '' : `${j} \\times `}\\frac{${b}}{${a + 1}}$`, `Add ${j} for the gold: $${T(x)}$`], { data: { t: 'first', a, b, j } }); },
    () => { const n = int(r, 6, 120), k = pick(r, [3, 4]), x = Q(n - k + 1, fact(k)); return exact(`The numbers 1 to ${n} are written in random order. What is the expected number of places where ${k} neighbours in a row are increasing?`, x, [`There are ${n - k + 1} blocks of ${k} neighbours, overlapping or not.`, `Each block is equally likely to be in any of $${k}! = ${fact(k)}$ orders, and one of them is increasing.`, `Add: $${red(n - k + 1, fact(k))}$`], { data: { t: 'inc', n, k } }); },
    () => { const n = int(r, 5, 18), k = int(r, 2, 4), x = sum(range(n - k + 1, n).map((i) => Q(1, i))); return exact(`${n} distinct numbers arrive in random order. A record is a number larger than all before it, and the first counts. What is the expected number of records among the last ${k} to arrive?`, x, [`Number $i$ is a record when it is the largest of the first $i$, which has probability $\\frac1i$.`, `$${range(n - k + 1, n).map((i) => `\\frac{1}{${i}}`).join(' + ')} = ${T(x)}$`], { data: { t: 'rec', n, k } }, 20000); },
    () => { const n = int(r, 4, 90), b = int(r, 2, 7), x = mul(n, Q((b - 1) ** 2, b * b)); return exact(`${n} people sit in a circle. Each independently picks one of ${b} colours at random. What is the expected number of people whose colour differs from both neighbours?`, x, [`For one person, each neighbour differs with probability $\\frac{${b - 1}}{${b}}$, independently once that person's colour is fixed.`, `So $\\left(\\frac{${b - 1}}{${b}}\\right)^2 = ${T(Q((b - 1) ** 2, b * b))}$ each, and ${n} people: $${T(x)}$`], { data: { t: 'circle', n, b } }); },
  ])],
];
const tailSum = [
  [1450, 70, (r) => {
    if (r() < 0.15) { const p = chance(r, [3, 4, 5, 6, 7, 8, 9]), c = int(r, 2, 5), x = div(sub(1, pow(sub(1, p), c)), p); return fraction(`You try until you succeed, but give up after ${c} tries. Each try succeeds with probability $${T(p)}$, independently. What is the expected number of tries you make?`, x, ['Use $E[N] = \\sum_{k \\ge 1} P(N \\ge k)$. You make try $k$ when the first $k - 1$ all failed.', `$1 + ${range(1, c - 1).map((k) => `\\left(${T(sub(1, p))}\\right)${k > 1 ? `^{${k}}` : ''}`).join(' + ')} = ${T(x)}$`], { data: { p: val(p), c } }); }
    const a = int(r, 4, 60), b = int(r, 4, 60), max = r() < 0.5, low = Q((a + 1) * (3 * b - a + 1), 6 * b), x = max ? sub(Q(a + b + 2, 2), low) : low; if (a > b) return null;
    return exact(`X is equally likely to be any whole number from 1 to ${a}, and Y any from 1 to ${b}, independently. What is the expected value of the ${max ? 'larger' : 'smaller'} of the two?`, x, [`For the smaller, use $E[M] = \\sum_{k \\ge 1} P(M \\ge k)$ with $P(M \\ge k) = \\frac{${a + 1} - k}{${a}} \\cdot \\frac{${b + 1} - k}{${b}}$.`, `Put $j = ${a + 1} - k$: $\\frac{1}{${a * b}}\\sum_{j=1}^{${a}} j(j + ${b - a}) = ${T(low)}$`, ...(max ? [`Larger + smaller = X + Y, which averages $${T(Q(a + b + 2, 2))}$. So the larger averages $${T(x)}$.`] : [])], { data: { a, b, max } });
  }],
  [1700, 95],
];

const varianceOf = [
  [1250, 45, (r) => {
    const m = int(r, -6, 8), v = int(r, 1, 20), a = pick(r, [-4, -3, -2, 2, 3, 4, 5]), b = int(r, -9, 9); if (!m || !b) return null; const ans = a * a * (v + m * m) + 2 * a * b * m + b * b;
    return num(`$E[X] = ${m}$ and $\\operatorname{Var}(X) = ${v}$. What is $E\\left[(${a}X ${b < 0 ? '-' : '+'} ${Math.abs(b)})^2\\right]$?`, ans, [`For $Y = ${a}X ${b < 0 ? '-' : '+'} ${Math.abs(b)}$: mean $${a * m + b}$, variance $${par(a)}^2 \\times ${v} = ${a * a * v}$. The shift does not change the spread.`, `$E[Y^2] = \\operatorname{Var}(Y) + E[Y]^2 = ${a * a * v} + ${(a * m + b) ** 2} = ${ans}$`]);
  }],
  [1700, 95, (r) => {
    const [n, d, k, l] = pick(r, [[1, 5, 2, 1], [4, 5, 1, 2], [1, 10, 3, 1], [9, 10, 1, 3], [9, 25, 4, 3], [16, 25, 3, 4], [1, 17, 4, 1], [4, 13, 3, 2], [9, 13, 2, 3], [1, 26, 5, 1], [4, 29, 5, 2]]), s = k * l * int(r, 1, 4), m = int(r, -10, 40), lo = m - (s * k) / l, hi = m + (s * l) / k; if (!Number.isInteger(lo) || !Number.isInteger(hi)) return null;
    return nums(`X takes just two values. It takes the lower one with probability $${T(Q(n, d))}$. Its mean is ${m} and its standard deviation is ${s}. What are the two values?`, [['Lower value', lo], ['Higher value', hi]], [`Let the lower value be $${m} - u$ and the higher $${m} + w$. Balance about the mean: $${T(Q(n, d))}u = ${T(Q(d - n, d))}w$.`, `Variance: $${T(Q(n, d))}u^2 + ${T(Q(d - n, d))}w^2 = uw = ${s * s}$`, `So $u = ${s * k / l}$ and $w = ${s * l / k}$: the values are ${lo} and ${hi}.`]);
  }],
];
const moments = [
  [1550, 80],
  [1900, 110, (r) => {
    const n = int(r, 2, 12), v = int(r, 1, 6), f = v * v + int(r, 0, 30), ans = n * f + 3 * n * (n - 1) * v * v;
    return num(`$${row(n)}$ are independent with the same distribution: mean 0, variance ${v} and $E[X_i^4] = ${f}$. What is $E\\left[(${row(n, 'X', ' + ')})^4\\right]$?`, ans, ['Expand the fourth power. Any term holding some $X_i$ to the first power has mean 0.', `What survives: ${n} terms $X_i^4$, and $X_i^2X_j^2$ for each pair, with coefficient $\\binom42 = 6$.`, `Pairs: $6 \\times \\binom{${n}}{2} \\times ${v}^2 = ${3 * n * (n - 1) * v * v}$`, `$${n} \\times ${f} + ${3 * n * (n - 1) * v * v} = ${ans}$`]);
  }],
];

// ---------- Polynomial densities: coefficients lowest power first, integrated exactly.
const polyArea = (c, a, b, k = 0) => sum(c.map((x, i) => mul(x, Q(1, i + k + 1), sub(pow(b, i + k + 1), pow(a, i + k + 1)))));
const shape = (r) => weighted(r, [2, 1, 4, 2, 2, 4], [
  () => { const b = int(r, 2, 6); return [`x(${b} - x)`, [0, b, -1], b]; },
  () => { const b = int(r, 2, 5); return [`${b * b} - x^2`, [b * b, 0, -1], b]; },
  () => { const b = int(r, 1, 6), k = int(r, 1, 9), p = int(r, 1, 4); return gcd(k, p) > 1 ? null : [`${p === 1 ? '' : p}x + ${k}`, [k, p], b]; },
  () => { const b = int(r, 1, 4), k = int(r, 1, 3); return [`x${k > 1 ? `^${k}` : ''}(${b} - x)`, [...Array(k).fill(0), b, -1], b]; },
  () => { const b = int(r, 1, 4), k = int(r, 1, 6); return [`x^2 + ${k === 1 ? '' : k}x`, [0, k, 1], b]; },
  () => { const b = int(r, 1, 3), k = int(r, 1, 9), p = int(r, 1, 3); return gcd(k, p) > 1 ? null : [`${p === 1 ? '' : p}x^2 + ${k}`, [k, 0, p], b]; },
]);
const density = [
  [1400, 70],
  [1650, 110, (r) => {
    const sq2 = r() < 0.35, p = int(r, 1, 6), k = int(r, 0, 12), a = int(r, 0, sq2 ? 2 : 7), b = a + int(r, 1, 4); if (gcd(p, k) > 1 || (!k && !a)) return null; const c = sq2 ? [k, 0, p] : [k, p], s = `${p === 1 ? '' : p}x${sq2 ? '^2' : ''}${k ? ` + ${k}` : ''}`, all = polyArea(c, a, b), m = div(polyArea(c, a, b, 1), all), m2 = div(polyArea(c, a, b, 2), all), v = sub(m2, mul(m, m));
    return exact(`X has density proportional to $${s}$ on $[${a}, ${b}]$, and 0 elsewhere. What is its variance?`, v, [`$\\int_{${a}}^{${b}} (${s})\\,dx = ${T(all)}$, so divide every integral by that.`, `$E[X] = ${T(m)}$`, `$E[X^2] = ${T(m2)}$`, `$${T(m2)} - \\left(${T(m)}\\right)^2 = ${T(v)}$`]);
  }],
];
const quantile = [
  [1500, 70, (r) => {
    const k = int(r, 3, 4), w = split(r, 10, k), step = pick(r, [1, 2, 4, 5]), p = pick(r, [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), cum = w.map((_, i) => 10 * w.slice(0, i + 1).reduce((a, b) => a + b)), i = cum.findIndex((c) => c >= p), before = i ? cum[i - 1] : 0, x = step * (i + (p - before) / (10 * w[i])); if (cum[i] === p || Math.abs(x * 100 - Math.round(x * 100)) > 1e-9) return null; const h = w.map((x) => round(x / 10 / step, 4));
    return num(`X has the density in the table: constant on each interval. What is its ${p === 50 ? 'median' : `${p / 100} quantile, the $x$ with $P(X \\le x) = ${p / 100}$`}?`, x, [`Areas are height times width ${step}: ${w.map((x) => x / 10).join(', ')}.`, `Up to ${i * step} the area is ${before / 100}, so ${round((p - before) / 100, 2)} more is needed from the next block.`, `Its height is ${h[i]}, so go ${round(x - i * step, 3)} further: $x = ${round(x, 3)}$`], { show: { table: { head: ['interval', 'density'], rows: h.map((y, j) => [`${j * step} to ${(j + 1) * step}`, y]) } } });
  }],
  [1700, 85, (r) => {
    const a = int(r, 1, 15), w = int(r, 2, 30), d = pick(r, [2, 4, 5, 10, 20]), t = int(r, 1, d - 1), kind = int(r, 0, 3), [n, k] = [w, int(r, 2, 3)];
    const v = [
      () => { const u = (t * t) / (d * d); return [`f(x) = ${T(Q(2, n * n))}(x - ${a})$ for $${a} \\le x \\le ${a + n}`, u, a + (n * t) / d, `$F(x) = \\left(\\frac{x - ${a}}{${n}}\\right)^2$`]; },
      () => { const u = 1 - (t * t) / (d * d); return [`f(x) = ${T(Q(2, n * n))}(${a + n} - x)$ for $${a} \\le x \\le ${a + n}`, u, a + n - (n * t) / d, `$F(x) = 1 - \\left(\\frac{${a + n} - x}{${n}}\\right)^2$`]; },
      () => { const u = 1 - (t / d) ** k; return [`f(x) = ${k * a ** k}\\,x^{-${k + 1}}$ for $x \\ge ${a}`, u, (a * d) / t, `$F(x) = 1 - \\left(\\frac{${a}}{x}\\right)^{${k}}$`]; },
      () => { const u = (t / d) ** 3; return [`f(x) = ${T(Q(3, n ** 3))}x^2$ for $0 \\le x \\le ${n}`, u, (n * t) / d, `$F(x) = \\left(\\frac{x}{${n}}\\right)^3$`]; },
    ][kind](), x = v[2]; if (Math.abs(x * 100 - Math.round(x * 100)) > 1e-9) return null;
    return num(`X has density $${v[0]}$. To simulate it you draw $U$ uniform on $(0, 1)$ and set $X = F^{-1}(U)$. If $U = ${tidy(v[1])}$, what is $X$?`, x, [`Integrate the density: ${v[3]}`, `Solve $F(x) = ${tidy(v[1])}$ for $x$ in the range allowed.`, `$x = ${tidy(x)}$`]);
  }],
];

const exponential = [
  [1400, 55],
  [1700, 85, (r) => {
    const a = int(r, 1, 14), b = int(r, 1, 14), c = int(r, 1, 14), kind = int(r, 0, 2); if (new Set([a, b, c]).size < 3) return null;
    if (kind === 0) { const x = sub(add(Q(1, a), Q(1, b)), Q(1, a + b)); return fraction(`Two machines have independent exponential lifetimes with rates ${a} and ${b} per year. Both start now. What is the expected time, in years, until both have failed?`, x, ['The longer life is the sum of both lives less the shorter one.', `The shorter one is exponential with rate $${a} + ${b}$, mean $\\frac{1}{${a + b}}$.`, `$\\frac1{${a}} + \\frac1{${b}} - \\frac1{${a + b}} = ${T(x)}$`], { data: { a, b } }); }
    if (kind === 1) { const x = mul(Q(a, a + b + c), Q(b, b + c)); return fraction(`Three alarms A, B and C go off after independent exponential times with rates ${a}, ${b} and ${c}. What is the probability that A goes first, then B, then C?`, x, [`A wins the first race with probability $\\frac{${a}}{${a + b + c}}$.`, `By memorylessness B and C start afresh, and B wins with probability $\\frac{${b}}{${b + c}}$.`, `Multiply: $${T(x)}$`], { data: { a, b, c } }); }
    const x = add(Q(1, a + b), Q(b, (a + b) * c)); return fraction(`A task ends when alarm A goes off. If alarm B goes off before A, A is replaced by a new alarm C, and the task ends when C goes off. All times are independent exponentials, with rates ${a}, ${b} and ${c} for A, B and C. What is the expected length of the task?`, x, [`The first of A and B comes at rate ${a + b}: mean $\\frac{1}{${a + b}}$.`, `B is first with probability $\\frac{${b}}{${a + b}}$, and then the wait for C adds a mean of $\\frac{1}{${c}}$.`, `$\\frac{1}{${a + b}} + \\frac{${b}}{${a + b}} \\cdot \\frac{1}{${c}} = ${T(x)}$`], { data: { a, b, c, chain: 1 } });
  }],
];
const gammaBeta = [
  [1450, 60],
  [1575, 70], [1700, 85, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), i = int(r, 0, 3), j = int(r, 0, 3); if (i + j < 2 || i + j > 4 || !j) return null; let x = Q(1); for (let k = 0; k < i; k++) x = mul(x, a + k); for (let k = 0; k < j; k++) x = mul(x, b + k); for (let k = 0; k < i + j; k++) x = div(x, a + b + k);
    return fraction(`X has the $\\text{Beta}(${a}, ${b})$ distribution. What is $E\\left[${i ? `X${i > 1 ? `^${i}` : ''}` : ''}(1 - X)${j > 1 ? `^${j}` : ''}\\right]$?`, x, [`Multiplying the density by $${i ? `x^{${i}}` : ''}(1 - x)^{${j}}$ gives the shape of $\\text{Beta}(${a + i}, ${b + j})$.`, `So the answer is $\\dfrac{B(${a + i}, ${b + j})}{B(${a}, ${b})}$ with $B(s, t) = \\dfrac{\\Gamma(s)\\Gamma(t)}{\\Gamma(s + t)}$.`, `$\\dfrac{${[...range(a, a + i - 1), ...range(b, b + j - 1)].join(' \\cdot ')}}{${range(a + b, a + b + i + j - 1).join(' \\cdot ')}} = ${T(x)}$`], {}, 20000);
  }],
];

const normal = [
  [1350, 55, (r) => {
    const m = 5 * int(r, 2, 60), s = pick(r, [2, 4, 5, 10, 12, 15, 20]), z1 = int(r, -25, 5) / 10, z2 = int(r, 6, 25) / 10, a = tidy(m + s * z1), b = tidy(m + s * z2), P = (z) => (z < 0 ? 1 - Phi(-z) : Phi(z)), ans = P(z2) - P(z1); if (!z1) return null;
    return dp(`X is normal with mean ${m} and variance ${s * s}. Using the table, what is $P(${a} < X < ${b})$?`, ans, 3, [`The standard deviation is $\\sqrt{${s * s}} = ${s}$.`, `Standardise: $z = ${z1}$ and $z = ${z2}$.`, z1 < 0 ? `$\\Phi(${z2}) - (1 - \\Phi(${-z1})) = ${Phi(z2).toFixed(4)} - ${(1 - Phi(-z1)).toFixed(4)} = ${ans.toFixed(4)}$` : `$${Phi(z2).toFixed(4)} - ${Phi(z1).toFixed(4)} = ${ans.toFixed(4)}$`], { show: phiTable(r, [z1, z2]) });
  }],
  [1650, 95, (r) => {
    const m = 5 * int(r, 4, 60), s = pick(r, [2, 4, 5, 8, 10, 20]), z1 = pick(r, [-2, -1.5, -1, -0.5, 0.5]), z2 = pick(r, [1, 1.5, 2, 2.5]), P = (z) => (z < 0 ? 1 - Phi(-z) : Phi(z));
    return nums(`A quantity is normal. ${(100 * P(z1)).toFixed(2)}% of values lie below ${m + s * z1}, and ${(100 * (1 - Phi(z2))).toFixed(2)}% lie above ${m + s * z2}. Use the table to find its mean and standard deviation.`, [['Mean', m, 0.03 * s], ['Standard deviation', s, 0.02 * s]], [`Read the table backwards: the lower point is at $z = ${z1}$ and the upper at $z = ${z2}$.`, `The ${tidy(s * (z2 - z1))} between them is ${tidy(z2 - z1)} standard deviations, so $\\sigma = ${s}$.`, `$\\mu = ${m + s * z2} - ${z2} \\times ${s} = ${m}$`], { show: phiTable(r, [z1, z2]) });
  }],
];
const normalSums = [
  [1550, 75, (r) => {
    const [a, b, h] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [4, 3, 5], [8, 6, 10], [12, 5, 13]]), m1 = int(r, 20, 90), m2 = m1 + int(r, -10, 10), z = pick(r, [-20, -15, -10, -5, 5, 10, 15, 20]) / 10, c = tidy(m1 - m2 + z * h), ans = upper(z); if (Math.abs(c) < 0.6) return null;
    const cond = c > 0 ? `X is more than ${c} above Y` : `Y is less than ${-c} above X`;
    return dp(`X and Y are independent normals. X has mean ${m1} and variance ${a * a}. Y has mean ${m2} and variance ${b * b}. Using the table, what is the probability that ${cond}?`, ans, 3, [`$X - Y$ is normal with mean ${m1 - m2}.`, `Variances add even for a difference: $${a * a} + ${b * b} = ${h * h}$, so its standard deviation is ${h}.`, `$P(X - Y > ${c}) = P\\left(Z > ${z}\\right) = ${ans.toFixed(4)}$`], { show: phiTable(r, [z]), data: { m: m1 - m2, h, c } });
  }],
  [1800, 90, (r) => {
    const [n, d, k] = pick(r, [[3, 5, 4], [4, 5, 3], [7, 25, 24], [24, 25, 7], [5, 13, 12], [12, 13, 5]]), sg = pick(r, [1, -1]), mx = 5 * int(r, 4, 40), my = 5 * int(r, 4, 40), sx = pick(r, [2, 4, 5, 10]), sy = d * int(r, 1, 3), t = pick(r, [-3, -2, -1, 1, 2, 3]), step = t * sx, e = my + (sg * n * sy * t) / d, sd = (k * sy) / d; const rho = round(n / d, 4) === n / d ? String((sg * n) / d) : frac(sg * n, d);
    return nums(`(X, Y) is bivariate normal with correlation $${rho}$. X has mean ${mx} and standard deviation ${sx}. Y has mean ${my} and standard deviation ${sy}. Given $X = ${mx + step}$, what are the mean and standard deviation of Y?`, [['Mean', e], ['Standard deviation', sd]], [`X is ${Math.abs(t)} standard deviation${Math.abs(t) > 1 ? 's' : ''} ${t > 0 ? 'above' : 'below'} its mean.`, `Y is expected to be $${rho} \\times ${t}$ of its own standard deviations from its mean: $${my} + (${tidy(e - my)}) = ${e}$.`, `The spread shrinks by $\\sqrt{1 - \\rho^2} = \\frac{${k}}{${d}}$: $\\frac{${k}}{${d}} \\times ${sy} = ${sd}$`], { data: { rho: (sg * n) / d } });
  }],
];

const jointTable = [
  [1300, 60, (r) => {
    const c = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => int(r, 1, 12))), tot = c.flat().reduce((a, b) => a + b), byRow = r() < 0.5, i = int(r, 0, 2), at = int(r, 1, 2), cell = (a, b) => (byRow ? c[a][b] : c[b][a]); if (tot % 5) return null; const le = (x) => x >= at, den = [0, 1, 2].filter(le).reduce((s, x) => s + c[0].reduce((t, _, y) => t + cell(x, y), 0), 0), top = [0, 1, 2].filter(le).reduce((s, x) => s + cell(x, i), 0); const [U, V] = byRow ? ['X', 'Y'] : ['Y', 'X'];
    return fraction(`${tot} people were asked two questions, scored X and Y from 0 to 2. The table counts them, with X down the side and Y across the top. For a person picked at random, what is $P(${V} = ${i} \\mid ${U} \\ge ${at})$?`, Q(top, den), [`Condition first: ${den} people have $${U} \\ge ${at}$.`, `Of those, ${top} have $${V} = ${i}$.`, `$${T(Q(top, den))}$. The grand total never enters.`], { show: { table: { head: ['X \\ Y', '0', '1', '2'], rows: c.map((x, j) => [j, ...x]) } }, data: { c, byRow, i, at } });
  }],
  [1600, 90, (r) => {
    const u = int(r, 1, 9), v = split(r, 20, 3), cells = [u, 10 - u].map((x) => v.map((y) => tidy((x * y) / 200))), hide = int(r, 1, 2), shown = [[cells[0][0], cells[0][1], '?'], [cells[1][0], '?', '?']]; if (u === 5) return null;
    return num(`X and Y are independent. Part of their joint table is shown, with X down the side and Y across the top; the other entries are missing. All the entries add to 1. What is $P(X = 1, Y = ${hide})$?`, cells[1][hide], [`Under independence the rows are proportional. Column 0 gives the ratio $${cells[0][0]} : ${cells[1][0]}$, so $P(X = 0) = ${u / 10}$.`, `Row 0 adds to ${u / 10}, so its last entry is ${cells[0][2]}.`, `$P(Y = ${hide}) = ${cells[0][hide]} \\div ${u / 10} = ${v[hide] / 20}$`, `$${(10 - u) / 10} \\times ${v[hide] / 20} = ${cells[1][hide]}$`], { show: { table: { head: ['X \\ Y', '0', '1', '2'], rows: shown.map((x, j) => [j, ...x]) } } });
  }],
];
const sq = (x) => Math.max(0, x) ** 2;
const joint = [
  [1600, 85, (r) => {
    const a = int(r, 1, 6), b = int(r, 1, 6), m = int(r, 1, 3), n = int(r, 1, 3), s = int(r, 2, m * a + n * b - 1); if (gcd(m, n) > 1) return null; const ans = Q(sq(s) - sq(s - m * a) - sq(s - n * b), 2 * m * n * a * b); if (val(ans) >= 1) return null; const lin = `${m === 1 ? '' : m}X + ${n === 1 ? '' : n}Y`;
    return fraction(`X is uniform on $[0, ${a}]$ and Y is uniform on $[0, ${b}]$, independently. What is $P(${lin} \\le ${s})$?`, ans, [`(X, Y) is uniform on a rectangle of area ${a * b}, so this is a ratio of areas.`, `The line cuts the axes at $${T(Q(s, m))}$ and $${T(Q(s, n))}$, giving a triangle of area $${T(Q(s * s, 2 * m * n))}$.`, s > m * a || s > n * b ? 'Take off the parts of that triangle outside the rectangle.' : 'That triangle lies inside the rectangle.', `Area ratio: $${T(mul(ans, a * b))} \\div ${a * b} = ${T(ans)}$`], { data: { a, b, m, n, s } });
  }],
  [1900, 130, (r) => {
    const i = int(r, 0, 5), j = int(r, 0, 5), c = (j + 1) * (i + j + 2), k = int(r, 1, 48), t = tidy(((j + 2) * k) / 100), kind = r() < 0.5; if (t >= 1 || i + j === 0) return null; const f = `${i ? `x${i > 1 ? `^${i}` : ''}` : ''}${j ? `y${j > 1 ? `^${j}` : ''}` : ''}`;
    if (kind) return nums(`(X, Y) has joint density $c\\,${f}$ on the triangle $0 < y < x < 1$, and 0 elsewhere. What are $c$ and $E[Y \\mid X = ${t}]$?`, [['c', c], ['Conditional mean', (t * (j + 1)) / (j + 2)]], [`Integrate over $y$ first: $\\int_0^x ${f}\\,dy = \\frac{x^{${i + j + 1}}}{${j + 1}}$`, `Then over $x$: $\\frac{1}{${j + 1} \\cdot ${i + j + 2}}$, so $c = ${c}$.`, `Given $X = x$, Y has density proportional to ${j ? `$y^{${j}}$` : 'a constant'} on $(0, x)$, with mean $\\frac{${j + 1}}{${j + 2}}x$.`, `At $x = ${t}$ that is ${tidy((t * (j + 1)) / (j + 2))}.`], { data: { i, j, t } });
    const d = int(r, 2, 16), n = int(r, 1, d - 1), x = pow(Q(n, d), i + j + 2), hi = r() < 0.5, ans = hi ? sub(1, x) : x; return fraction(`(X, Y) has joint density proportional to $${f}$ on the triangle $0 < y < x < 1$, and 0 elsewhere. What is $P(X ${hi ? '>' : '\\le'} ${T(Q(n, d))})$?`, ans, [`Integrate out $y$: the density of X is proportional to $x^{${i + j + 1}}$ on $(0, 1)$. The limit $y < x$ adds a power.`, `So $P(X \\le x) = x^{${i + j + 2}}$.`, `$${T(ans)}$`], { data: { i, j, x: n / d, hi } });
  }],
];

const covariance = [
  [1400, 65],
  [1700, 85, (r) => {
    const xs = sample(r, range(-5, 6), 3).sort((a, b) => a - b), w = split(r, 6, 3), E = (k) => Q(xs.reduce((s, x, i) => s + w[i] * x ** k, 0), 6), v = sub(E(2), mul(E(1), E(1))), c = sub(E(3), mul(E(1), E(2))), ans = mul(-1, div(c, v)); if (!ans[0]) return null;
    return exact(`X takes the values ${list(xs)} with probabilities $${w.map((x) => T(Q(x, 6))).join(', ')}$ in that order. For which number $c$ is $Y = X^2 + cX$ uncorrelated with X, even though Y is a function of X?`, ans, ['$\\operatorname{Cov}(X, X^2 + cX) = \\operatorname{Cov}(X, X^2) + c\\operatorname{Var}(X)$', `$E[X] = ${T(E(1))}$, $E[X^2] = ${T(E(2))}$, $E[X^3] = ${T(E(3))}$`, `$\\operatorname{Cov}(X, X^2) = ${T(c)}$ and $\\operatorname{Var}(X) = ${T(v)}$`, `$c = ${T(ans)}$`], { data: { xs, w } });
  }],
];
const correlation = [
  [1450, 80],
  [1950, 120, (r) => {
    const P = [[3, 5, 4], [4, 5, 3], [7, 25, 24], [24, 25, 7]], [a, x, c] = pick(r, P), [b, y, d] = pick(r, P), s = pick(r, [1, -1]), t = pick(r, [1, -1]), mid = (s * t * a * b) / (x * y), w = (c * d) / (x * y), sx = int(r, 1, 9), sz = int(r, 1, 9), sy = int(r, 1, 9);
    return nums(`X, Y and Z have standard deviations ${sx}, ${sy} and ${sz}. The correlation of X with Y is ${(s * a) / x}, and of Y with Z is ${(t * b) / y}. What are the smallest and largest possible values of $\\operatorname{Cov}(X, Z)$? Give 3 decimal places.`, [['Smallest', (mid - w) * sx * sz, 0.0015 * sx * sz], ['Largest', (mid + w) * sx * sz, 0.0015 * sx * sz]], [
      `Split each of X and Z into the part explained by Y and a part uncorrelated with Y.`, `The explained parts contribute $\\rho_{XY}\\rho_{YZ} = ${tidy(mid)}$ to the correlation.`, `The leftover parts have sizes $${c / x}$ and $${d / y}$, and can align or oppose: $\\pm ${tidy(w)}$.`, `So the correlation lies between ${tidy(mid - w)} and ${tidy(mid + w)}. Outside that, some combination would have negative variance.`, `Multiply by $${sx} \\times ${sz}$: ${round((mid - w) * sx * sz, 3)} to ${round((mid + w) * sx * sz, 3)}`]);
  }],
];

const tower = [
  [1500, 70],
  [1800, 115, (r) => pick(r, [
    () => { const a = int(r, 0, 12), w = int(r, 1, 15), b = a + w, m2 = Q(a * a + a * b + b * b, 3), x = add(Q(w * w, 48), div(m2, 12)); return exact(`X is uniform on $(${a}, ${b})$. Given X, Y is uniform on $(0, X)$. What is the variance of Y?`, x, [`$E[Y \\mid X] = X/2$ and $\\operatorname{Var}(Y \\mid X) = X^2/12$.`, `Between: $\\operatorname{Var}(X/2) = \\frac14 \\cdot \\frac{${w}^2}{12} = ${T(Q(w * w, 48))}$`, `Within: $E[X^2]/12 = \\frac{1}{12} \\cdot ${T(m2)} = ${T(div(m2, 12))}$`, `Add: $${T(x)}$`], { data: { t: 'stick', a, b } }); },
    () => { const a = int(r, 1, 9), b = int(r, 1, 9), n = int(r, 2, 20), s = a + b, x = Q(n * a * b * (s + n), s * s * (s + 1)); return exact(`A coin's chance of heads is drawn from $\\text{Beta}(${a}, ${b})$. The coin is then tossed ${n} times. What is the variance of the number of heads?`, x, [`$\\operatorname{Var}(P) = ${T(Q(a * b, s * s * (s + 1)))}$ and $E[P(1 - P)] = ${T(Q(a * b, s * (s + 1)))}$`, `Within: $${n} \\times ${T(Q(a * b, s * (s + 1)))}$. Between: $${n}^2 \\times ${T(Q(a * b, s * s * (s + 1)))}$.`, `Add: $${T(x)}$. A plain binomial would miss the second part.`], { data: { t: 'beta', a, b, n } }); },
    () => { const p = chance(r), c = chance(r), w = chance(r), n = int(r, 2, 10); if (val(p) === val(c)) return null; const mean = add(mul(w, p), mul(sub(1, w), c)), inside = add(mul(w, n, p, sub(1, p)), mul(sub(1, w), n, c, sub(1, c))), between = mul(n * n, w, sub(1, w), pow(sub(p, c), 2)), x = add(inside, between); return exact(`Coin 1 lands heads with probability $${T(p)}$ and coin 2 with probability $${T(c)}$. You pick coin 1 with probability $${T(w)}$, otherwise coin 2, and toss the chosen coin ${n} times. What is the variance of the number of heads?`, x, [`Average of the two binomial variances: $${T(inside)}$`, `The conditional means are $${T(mul(n, p))}$ and $${T(mul(n, c))}$.`, `Their variance is $${T(w)} \\cdot ${T(sub(1, w))} \\cdot \\left(${T(mul(n, sub(p, c)))}\\right)^2 = ${T(between)}$.`, `Add: $${T(x)}$`], { data: { t: 'mix', p: val(p), c: val(c), w: val(w), n } }); },
  ])()],
];
const firstStep = [
  [1600, 85],
  [1950, 140, (r) => {
    const n = pick(r, [3, 4, 4, 5, 5, 6, 6]), s = Array.from({ length: n }, () => (r() < 0.5 ? 'H' : 'T')).join(''), p = chance(r, [2, 3, 4, 5, 6, 7, 8, 9, 10]), pr = (w) => [...w].reduce((a, c) => mul(a, c === 'H' ? p : sub(1, p)), Q(1)), ends = range(1, n).filter((k) => s.slice(0, k) === s.slice(n - k)), x = sum(ends.map((k) => div(1, pr(s.slice(0, k)))));
    return exact(`A coin lands heads with probability $${T(p)}$. It is tossed until the pattern ${s} appears in consecutive tosses. What is the expected number of tosses?`, x, [`Look for beginnings of ${s} that are also endings: ${list(ends.map((k) => s.slice(0, k)))}.`, `Each contributes one over its probability: ${ends.map((k) => `$${T(div(1, pr(s.slice(0, k))))}$`).join(', ')}.`, `Add: $${T(x)}$. First-step equations on how much of the pattern is matched give the same.`], { data: { s, p: val(p) } }, 40000);
  }],
];

const changeOf = [
  [1550, 75],
  [1800, 105, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), d = int(r, 1, 4), n = int(r, 1, Math.max(a, b) * d - 1), t = Q(n, d), w = a + b, slope = r() < 0.6; if (a === b && !slope) return null; if (val(t) === Math.min(a, b)) return null; const f = (x) => (val(x) > -a && val(x) < b ? (slope ? mul(2, add(x, a), Q(1, w * w)) : Q(1, w)) : Q(0)), l = f(mul(-1, t)), h = f(t), ans = mul(add(l, h), div(1, mul(2, t)));
    return exact(`X has density $f(x) = ${slope ? `${T(Q(2, w * w))}(x + ${a})` : T(Q(1, w))}$ for $-${a} < x < ${b}$, and 0 elsewhere. Let $Y = X^2$. What is the value of the density of Y at $y = ${T(mul(t, t))}$?`, ans, [`$x^2 = ${T(mul(t, t))}$ at $x = ${T(t)}$ and $x = ${T(mul(-1, t))}$.`, !l[0] || !h[0] ? `Only $x = ${T(l[0] ? mul(-1, t) : t)}$ lies in the range, so only it counts.` : 'Both lie in the range, so both count.', `Densities there: $${T(h)}$ and $${T(l)}$. The slope is $|2x| = ${T(mul(2, t))}$ at each.`, `$\\left(${T(h)} + ${T(l)}\\right) \\div ${T(mul(2, t))} = ${T(ans)}$`], { data: { a, b, slope, t: val(t) } });
  }],
];
const jacobian = [
  [1750, 95],
];
const orderStats = [
  [1550, 80],
  [1850, 105, (r) => {
    const n = int(r, 3, 12), k = int(r, 2, Math.min(5, n - 1)), mean = int(r, 1, 24), i = int(r, 0, k - 2), x = mul(mean, sum(range(i + 1, k).map((j) => Q(1, n - j + 1))));
    return exact(`${n} bulbs are switched on together. Their lifetimes are independent and exponential with mean ${mean} years. ${i ? `What is the expected time, in years, between failure number ${i} and failure number ${k}` : `What is the expected time, in years, until failure number ${k}`}?`, x, [`While $m$ bulbs are alive, the next failure is a minimum of $m$ exponentials, with mean $\\frac{${mean}}{m}$.`, 'By memorylessness the rest start afresh after each failure.', `$${mean}\\left(${range(i + 1, k).map((j) => `\\frac{1}{${n - j + 1}}`).join(' + ')}\\right) = ${T(x)}$`]);
  }],
];

const convolution = [
  [1400, 70, (r) => {
    const xs = sample(r, range(0, 6), 3).sort((a, b) => a - b), ys = sample(r, range(0, 6), 3).sort((a, b) => a - b), f = split(r, 10, 3), g = split(r, 10, 3), k = pick(r, [1, 1, 2]), s = pick(r, xs) + k * pick(r, ys), hits = []; let t = 0; xs.forEach((x, i) => ys.forEach((y, j) => { if (x + k * y === s) { hits.push(`$(${x}, ${y})$`); t += f[i] * g[j]; } })); if (hits.length < 2) return null;
    return num(`X and Y are independent, with the distributions in the table. What is $P(X + ${k === 1 ? '' : k}Y = ${s})$?`, t / 100, [`The ways to reach ${s} are $(X, Y) = $ ${list(hits)}.`, `Multiply within each pair and add: ${cent(t)}`], { show: { table: { head: ['$x$', '$P(X = x)$', '$y$', '$P(Y = y)$'], rows: xs.map((x, i) => [x, f[i] / 10, ys[i], g[i] / 10]) } }, data: { k, s } });
  }],
  [1800, 110, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), d = pick(r, [1, 2, 3, 4]), n = int(r, 1, (a + b) * d - 1), s = Q(n, d), S = val(s), cdf = r() < 0.6; if (a > b) return null; const lo = [Math.max(0, S - b), Math.min(a, S)], pos = (x) => (val(x) > 0 ? mul(x, x) : Q(0)), F = div(sub(add(pos(s), pos(sub(s, a + b))), add(pos(sub(s, a)), pos(sub(s, b)))), 2 * a * b), h = Q(Math.round((lo[1] - lo[0]) * d), d * a * b);
    if (cdf) return fraction(`X is uniform on $(0, ${a})$ and Y is uniform on $(0, ${b})$, independently. What is $P(X + Y \\le ${T(s)})$?`, F, [a === b ? `The density of the sum is a triangle on $(0, ${2 * a})$ with peak $\\frac{1}{${a}}$ at ${a}.` : `The density of the sum rises on $(0, ${a})$, is flat at $\\frac{1}{${b}}$ up to ${b}, then falls to 0 at ${a + b}.`, S <= a ? `Up to $${T(s)}$ it is a triangle: $\\frac{1}{2} \\cdot ${T(s)} \\cdot ${T(div(s, a * b))}$` : S <= b ? `The rising part has area $${T(Q(a, 2 * b))}$, and the flat part adds $\\left(${T(s)} - ${a}\\right) \\cdot \\frac{1}{${b}}$.` : `Take off the end triangle, with base $${T(sub(a + b, s))}$ and height $${T(div(sub(a + b, s), a * b))}$.`, `$${T(F)}$`], { data: { a, b, s: S, cdf: 1 } });
    return exact(`X is uniform on $(0, ${a})$ and Y is uniform on $(0, ${b})$, independently. What is the value of the density of $X + Y$ at $${T(s)}$?`, h, [`Convolve: $\\int f_X(x) f_Y(${T(s)} - x)\\,dx$, and the product is $\\frac{1}{${a * b}}$ where both are positive.`, `Both are positive for $x$ from ${tidy(lo[0])} to ${tidy(lo[1])}.`, `Overlap ${tidy(lo[1] - lo[0])}, times $\\frac{1}{${a * b}}$: $${T(h)}$`], { data: { a, b, s: S } });
  }],
];
const closure = [
  [1550, 60, (r) => {
    const none = 'Not a member of the same family', fam = pick(r, ['bin', 'gam', 'poi', 'nor', 'neg']), same = r() < 0.6, [a, b] = [int(r, 2, 12), int(r, 2, 12)], p = int(r, 1, 9), q0 = same ? p : int(r, 1, 9), [m, k] = [int(r, -9, 9), int(r, 1, 9)]; if (!same && p === q0) return null; if (a === b) return null;
    const d = { bin: () => [`X is binomial with ${a} trials and success probability ${p / 10}. Y is binomial with ${b} trials and success probability ${q0 / 10}`, (n, x) => `$\\text{Bin}(${n}, ${tidy(x)})$`, same, [a + b, p / 10], [[a + b, (p + q0) / 10 > 1 ? round((p * q0) / 100) : (p + q0) / 10], [a * b, p / 10], [a + b, tidy((a * p + b * q0) / (10 * (a + b))).toFixed(3) * 1]]],
      gam: () => [`X is gamma with shape ${a} and rate ${p}. Y is gamma with shape ${b} and rate ${q0}`, (n, x) => `$\\text{Gamma}(${n}, ${tidy(x)})$, shape then rate`, same, [a + b, p], [[a + b, p + q0], [a + b, tidy((p + q0) / 2)], [a * b, p]]],
      poi: () => [`X is Poisson with mean ${a}. Y is Poisson with mean ${b}`, (n) => `$\\text{Poisson}(${tidy(n)})$`, true, [a + b], [[a * b], [(a + b) / 2], [round(Math.sqrt(a * a + b * b), 2)]]],
      nor: () => [`X is normal with mean ${m} and variance ${a}. Y is normal with mean ${k} and variance ${b}`, (n, x) => `$N(${n}, ${tidy(x)})$, mean then variance`, true, [m + k, a + b], [[m + k, round((Math.sqrt(a) + Math.sqrt(b)) ** 2, 2)], [m + k, (a + b) / 2], [m + k, round(Math.sqrt(a + b), 2)]]],
      neg: () => [`X counts trials up to success number ${a} when each succeeds with probability ${p / 10}. Y counts trials up to success number ${b} when each succeeds with probability ${q0 / 10}`, (n, x) => `Trials up to success ${n}, probability ${tidy(x)} each`, same, [a + b, p / 10], [[a + b, (p + q0) / 20], [a * b, p / 10], [a + b, tidy((p * q0) / 100)]]] }[fam]();
    const good = d[3], bad = d[4].filter((x) => JSON.stringify(x) !== JSON.stringify(good)).map((x) => d[1](...x)), right = d[2] ? d[1](...good) : none; const wrong = d[2] ? [none, ...sample(r, bad, 2)] : [d[1](...good), ...sample(r, bad, 2)];
    return choice(r, `${d[0]}, independent of X. What is the distribution of X + Y?`, right, wrong, d[2] ? [{ bin: 'With the same success probability, the two sets of trials are just one longer set.', gam: 'With the same rate, shapes add: one wait followed by another.', poi: 'Independent Poisson counts always add to a Poisson count.', nor: 'Independent normals always add to a normal. Means add and variances add, not standard deviations.', neg: 'With the same success probability, the second wait simply continues the first.' }[fam], `So X + Y is ${right}.`] : ['This family is closed under adding only when the second parameter matches.', `Here it is ${fam === 'gam' ? `${p} and ${q0}` : `${p / 10} and ${q0 / 10}`}, so the sum has to be found by convolution and leaves the family.`], { data: { fam, same: d[2], a, b } });
  }],
  [1700, 85, (r) => {
    const v = int(r, 1, 20), w = int(r, 1, 20), lim = Math.ceil(Math.min(v, w, Math.sqrt(v * w))) - 1, c = int(r, -lim, lim), d = v + w - 2 * c, x = Q(w - c, d), m = Q(v * w - c * c, d); if (v === w || !c) return null; const [thing, unit] = pick(r, [['length', 'mm'], ['mass', 'g'], ['temperature', 'degrees'], ['voltage', 'mV']]);
    return fraction(`Two instruments give unbiased readings X and Y of the same ${thing}. Their variances are ${v} and ${w} and their covariance is ${c} (all in ${unit} squared). You report $aX + (1 - a)Y$. Which $a$ makes the variance of the report smallest?`, x, [`The variance is $${v}a^2 + ${w}(1 - a)^2 + 2 \\cdot ${par(c)}a(1 - a)$.`, `Set the derivative to 0: $${v}a - ${w}(1 - a) + ${par(c)}(1 - 2a) = 0$, so $${d}a = ${w - c}$.`, `$a = ${T(x)}$, and the variance falls to $${T(m)}$.`], { data: { v, w, c } });
  }],
];

const pgf = [
  [1450, 65],
  [1750, 100, (r) => {
    const b = int(r, 1, 15), c = int(r, 1, 11), a = b + c, k = int(r, 1, 4), sq2 = r() < 0.6, sh = int(r, 0, 3), at = k + sh, x = Q(c, a), ans = sq2 ? mul(k + 1, pow(Q(b, a), k), pow(x, 2)) : mul(x, pow(Q(b, a), k)); if (gcd(b, a) > 1) return null; if (!sq2 && !sh) return null; const top = c ** (sq2 ? 2 : 1), S = sh ? `s${sh > 1 ? `^${sh}` : ''}` : '';
    return fraction(`X has probability generating function $G(s) = \\dfrac{${top === 1 && S ? '' : top}${S}}{(${a} - ${b}s)${sq2 ? '^2' : ''}}$. What is $P(X = ${at})$?`, ans, [`$P(X = ${at})$ is the coefficient of $s^{${at}}$.`, `$\\dfrac{1}{${a} - ${b}s} = \\frac{1}{${a}}\\left(1 + ${T(Q(b, a))}s + \\left(${T(Q(b, a))}\\right)^2 s^2 + \\dots\\right)$`, ...(sq2 ? [`Squaring makes the coefficient of $s^n$ equal to $\\frac{1}{${a * a}}(n + 1)\\left(${T(Q(b, a))}\\right)^n$.`] : []), ...(sh ? [`The factor $${S}$ on top shifts everything by ${sh}, so take $n = ${k}$.`] : [`Take $n = ${k}$.`]), `$${T(ans)}$`], { data: { top, sh, a, b, sq2, at } });
  }],
];
const mgf = [
  [1550, 70, (r) => {
    const kinds = sample(r, ['nor', 'exp', 'gam', 'poi', 'two'], 2), got = kinds.map((k) => { const m = int(r, -5, 6), v = 2 * int(r, 1, 6), a = int(r, 2, 6), b = pick(r, [2, 4, 5, 10]), p = int(r, 1, 9), c = int(r, 1, 5); if (!m) return null; return { nor: [`e^{${m === 1 ? '' : m === -1 ? '-' : m}t + ${v / 2 === 1 ? '' : v / 2}t^2}`, m, v, 'normal'], exp: [`\\dfrac{${b}}{${b} - t}`, 1 / b, 1 / b / b, 'exponential'], gam: [`\\left(1 - \\frac{t}{${b}}\\right)^{-${a}}`, a / b, a / b / b, 'gamma'], poi: [`e^{${c === 1 ? '' : c}(e^t - 1)}`, c, c, 'Poisson'], two: [`(${(10 - p) / 10} + ${p / 10}e^{${c === 1 ? '' : c}t})`, (c * p) / 10, (c * c * p * (10 - p)) / 100, `${c} times a coin with probability ${p / 10}`] }[k]; }); if (got.includes(null)) return null; const m = got[0][1] + got[1][1], v = got[0][2] + got[1][2];
    return nums(`X has moment generating function $M(t) = ${got.map((g) => g[0]).join(' \\cdot ')}$ for $t$ near 0. What are the mean and variance of X?`, [['Mean', m, 0.002], ['Variance', v, 0.002]], ['The product is the function of a sum of two independent pieces, and it determines the distribution.', ...got.map((g) => `$${g[0]}$ is ${g[3]}: mean ${tidy(g[1])}, variance ${tidy(g[2])}.`), `Add: mean ${tidy(m)}, variance ${tidy(v)}.`]);
  }],
  [1800, 95],
];
const branching = [
  [1600, 85],
  [1900, 125, (r) => {
    const d = int(r, 5, 30), w = split(r, d, 3), k = int(r, 1, 3), [a, b, c] = w, m = Q(b + 2 * c, d), x = a >= c ? Q(1) : Q(a, c), ans = pow(x, k); if (a >= c && r() < 0.85) return null;
    return exact(`Each individual independently has 0, 1 or 2 children with probabilities $${T(Q(a, d))}$, $${T(Q(b, d))}$, $${T(Q(c, d))}$. A population starts with ${plural(k, 'individual')}. What is the probability that it eventually dies out?`, ans, [`The mean number of children is $${T(m)}$, ${val(m) > 1 ? 'above 1, so survival is possible' : 'not above 1, so extinction is certain'}.`, `One line dies out with the smallest root of $s = ${T(Q(a, d))} + ${T(Q(b, d))}s + ${T(Q(c, d))}s^2$ in $[0, 1]$.`, `The roots are 1 and $${T(Q(a, c))}$, so take $${T(x)}$.`, ...(k > 1 ? [`All ${k} separate lines must die out: $\\left(${T(x)}\\right)^{${k}} = ${T(ans)}$`] : [])], { data: { p: [a / d, b / d, c / d], k } });
  }],
];

const tails = [
  [1450, 65],
  [1750, 95, (r) => {
    const lo = int(r, 0, 20), hi = lo + int(r, 10, 60), m = int(r, lo + 3, hi - 3), a = int(r, lo + 1, hi - 1), up = a > m, x = up ? Q(m - lo, a - lo) : Q(m - a, hi - a); if (a === m || (up && a >= hi)) return null;
    const what = pick(r, ['exam marks', 'journey times in minutes', 'parcel weights in kg', 'battery lives in hours', 'seedling heights in mm']);
    return fraction(`A set of ${what} all lie between ${lo} and ${hi}, with mean ${m}. Nothing else is known. What is the best ${up ? 'upper' : 'lower'} bound on the fraction that are ${a} or more?`, x, up ? [`Apply Markov to the distance above ${lo}, which is never negative and has mean ${m - lo}.`, `$P(X \\ge ${a}) \\le ${red(m - lo, a - lo)}$`, `It is reached when everything sits at ${lo} or at ${a}.`] : [`Apply Markov to the distance below ${hi}, which is never negative and has mean ${hi - m}.`, `$P(X < ${a}) \\le ${red(hi - m, hi - a)}$, so at least $${T(x)}$ are ${a} or more.`, `It is approached when everything sits at ${hi} or just below ${a}.`], { data: { lo, hi, m, a } });
  }],
];
const expBounds = [
  [1650, 85],
  [1700, 120, (r) => {
    const k = int(r, 0, 2);
    if (k === 0) { const n = 10 * int(r, 2, 20), p = chance(r, [2, 3, 4, 5]), a = int(r, Math.floor(n * val(p)) + 2, Math.min(n - 1, Math.ceil(n * val(p) + 0.25 * n))), x = div(mul(a, sub(1, p)), mul(n - a, p)); return exact(`X is the number of successes in ${n} independent trials, each with probability $${T(p)}$. For which value of $e^t$ is the Chernoff bound $P(X \\ge ${a}) \\le e^{-${a}t}\\,E[e^{tX}]$ smallest?`, x, [`$E[e^{tX}] = \\left(${T(sub(1, p))} + ${T(p)}e^t\\right)^{${n}}$. Take logs and differentiate in $t$.`, `$${n} \\cdot \\dfrac{${T(p)}e^t}{${T(sub(1, p))} + ${T(p)}e^t} = ${a}$: the tilted mean must equal ${a}.`, `$e^t = \\dfrac{${a} \\cdot ${T(sub(1, p))}}{${n - a} \\cdot ${T(p)}} = ${T(x)}$`], { data: { t: 'bin', n, p: val(p), a } }); }
    if (k === 1) { const l = int(r, 2, 12), a = l + int(r, 1, 20), p = int(r, 2, 6); if (a % p === 0) return null; return fraction(`X is the sum of ${p} independent Poisson counts, each with mean ${l}. For which value of $e^t$ is the Chernoff bound $P(X \\ge ${p * l + a}) \\le e^{-${p * l + a}t}\\,E[e^{tX}]$ smallest?`, Q(p * l + a, p * l), [`X is Poisson with mean ${p * l}, so $E[e^{tX}] = e^{${p * l}(e^t - 1)}$.`, `Minimise $${p * l}(e^t - 1) - ${p * l + a}t$: set $${p * l}e^t = ${p * l + a}$.`, `$e^t = ${T(Q(p * l + a, p * l))}$`], { data: { t: 'poi', l: p * l, a: p * l + a } }); }
    const n = int(r, 2, 20), b = int(r, 1, 6), a = int(r, Math.max(2, Math.floor(n / b) + 1), Math.floor(n / b) + 12), x = sub(b, Q(n, a)); return exact(`X is the sum of ${n} independent exponential waits, each with rate ${b}. For which $t$ is the Chernoff bound $P(X \\ge ${a}) \\le e^{-${a}t}\\,E[e^{tX}]$ smallest?`, x, [`$E[e^{tX}] = \\left(\\dfrac{${b}}{${b} - t}\\right)^{${n}}$ for $t < ${b}$.`, `Minimise $-${n}\\ln(${b} - t) - ${a}t$: set $\\dfrac{${n}}{${b} - t} = ${a}$.`, `$t = ${b} - ${T(Q(n, a))} = ${T(x)}$`], { data: { t: 'gam', n, b, a } });
  }],
];
const boundProof = [
  [1750, 110, (r) => {
    const m = int(r, 2, 30), v = int(r, 2, 40), k = int(r, 2, 12), t = int(r, 1, 6), B = Q(v + t * t, (k + t) ** 2); if (val(B) >= 1 || t === v) return null;
    return flawed(r, { claim: `X has mean ${m} and variance ${v}. Then $P(X \\ge ${m + k}) \\le ${T(B)}$.`, lines: [`Let $Y = X - ${m}$. Then $E[Y] = 0$ and $E[Y^2] = ${v}$.`, `If $X \\ge ${m + k}$ then $Y + ${t} \\ge ${k + t} > 0$, so $(Y + ${t})^2 \\ge ${(k + t) ** 2}$.`, `So $P(X \\ge ${m + k}) \\le P\\left((Y + ${t})^2 \\ge ${(k + t) ** 2}\\right)$.`, `By Markov's inequality this is at most $E[(Y + ${t})^2] / ${(k + t) ** 2}$.`, `$E[(Y + ${t})^2] = ${v + t * t}$, which gives the claim.`],
      faults: [
        { at: 0, lines: [`Let $Y = X - ${m}$. Then $E[Y] = 0$ and $E[Y^2] = ${v} - ${m * m}$.`], why: 'Centring already accounts for the mean: E[Y²] is the variance itself.' },
        { at: 1, lines: [`$X \\ge ${m + k}$ happens exactly when $(Y + ${t})^2 \\ge ${(k + t) ** 2}$.`, `So $P(X \\ge ${m + k}) = P\\left((Y + ${t})^2 \\ge ${(k + t) ** 2}\\right)$.`], why: 'The square is also large when Y is very negative, so the events are not the same.' },
        { at: 3, lines: [`Equally $P(X \\ge ${m + k}) = P(Y + ${t} \\ge ${k + t})$, which by Markov's inequality is at most $E[Y + ${t}] / ${k + t}$.`, `$E[Y + ${t}] = ${t}$, so $P(X \\ge ${m + k}) \\le ${T(Q(t, k + t))}$, and this gives the claim.`], why: 'Markov needs a variable that is never negative, and this one can be negative.' },
        { at: 4, lines: [`$E[(Y + ${t})^2] = (E[Y] + ${t})^2 = ${t * t}$, which is at most ${v + t * t} and gives the claim.`], why: 'The mean of a square is not the square of the mean: the variance is missing.' },
      ], decoys: ['The argument needs X to be normal.', 'Markov’s inequality needs independent observations.', `The number ${t} cannot be chosen freely: only one value makes the bound true.`, 'Taking off the mean changes the variance.'], steps: [`The number ${t} is free: each choice gives a valid bound, some tighter than others.`, `At the end: $(${v} + ${t}^2) / (${k} + ${t})^2 = ${T(B)}$`], data: { t: 'bound', m, v, k, s: t } });
  }],
];

const sampleSize = [
  [1450, 60],
  [1550, 65],
];
const longRun = [
  [1750, 90],
];

const clt = [
  [1500, 80],
  [1800, 105, (r) => {
    const p = int(r, 25, 75), [z, pc] = pick(r, [[1.28, 10], [1.645, 5], [1.96, 2.5], [2.326, 1]]), c = p + pick(r, [-1, 1]) * int(r, 2, 10), gap = Math.abs(p - c) / 100; const x = (z / gap) ** 2 * (p / 100) * (1 - p / 100), n = Math.ceil(x); if (Math.abs(x - Math.round(x)) < 0.02 || n < 20) return null;
    return num(`In truth ${p}% of voters back a plan. A poll asks $n$ of them at random. Using the normal approximation with no continuity correction, how large must $n$ be for the chance that the poll shows ${p > c ? 'less' : 'more'} than ${c}% support to be at most ${pc}%? Use $P(Z > ${z}) = ${pc / 100}$.`, n, [`The sample proportion has standard deviation $\\sqrt{${p / 100} \\times ${tidy(1 - p / 100)}/n}$.`, `${c}% must lie at least ${z} of these from ${p}%: $${tidy(gap)}\\sqrt{n} \\ge ${z}\\sqrt{${tidy((p / 100) * (1 - p / 100))}}$`, `$n \\ge ${x.toFixed(1)}$, so ${n}.`], { near: Math.max(1, Math.ceil(n / 300)), data: { p, c, z } });
  }],
];
const berry = [
  [1700, 95],
];

const MODES = (p, a, l1, l2) => (!p ? 'None of the three' : `In probability${a ? ', almost surely' : ''}${l2 ? ' and in $L^2$' : l1 ? ' and in $L^1$ but not in $L^2$' : ', but not in $L^1$'}${a ? '' : ', and not almost surely'}`);
const modes = [
  [1700, 85, (r) => {
    const d = int(r, 1, 7), a = Q(int(r, 0, 2 * d), d), b = Q(int(r, 1, 3 * d), d), c = int(r, 1, 9), pa = val(b) > 1, l1 = val(a) < val(b), l2 = 2 * val(a) < val(b), pw = (x) => (x[0] === 0 ? '1' : `n^{${T(x)}}`);
    const wrong = [[1, 1], [1, 0]].flatMap(([p]) => [0, 1].flatMap((s) => [[0, 0], [1, 0], [1, 1]].map(([u, v]) => MODES(p, s, u, v))));
    return choice(r, `$X_1, X_2, \\dots$ are independent. $X_n$ equals $${c === 1 && a[0] ? '' : c}${a[0] || c === 1 ? (a[0] ? pw(a) : '') : ''}$ with probability $n^{-${T(b)}}$, and 0 otherwise. In which senses does $X_n \\to 0$?`, MODES(1, pa, l1, l2), wrong, [`$P(X_n \\ne 0) = n^{-${T(b)}} \\to 0$, so it converges in probability.`, `$\\sum n^{-${T(b)}}$ ${pa ? 'converges, so by the first Borel-Cantelli lemma only finitely many are nonzero: almost sure convergence.' : 'diverges and the variables are independent, so by the second Borel-Cantelli lemma infinitely many are nonzero: not almost surely.'}`, `$E|X_n| = ${c === 1 ? '' : c}n^{${T(sub(a, b))}}$ ${l1 ? 'tends to 0' : 'does not tend to 0'}.`, `$E[X_n^2] = ${c === 1 ? '' : c * c}n^{${T(sub(mul(2, a), b))}}$ ${l2 ? 'tends to 0' : 'does not tend to 0'}.`], { data: { a: val(a), b: val(b) } });
  }],
  [1950, 120, (r) => {
    const c = pick(r, [1, 2, 3, 4, 5]), d = pick(r, [1, 2, 4, 5]), m = int(r, 4, 7), b = int(r, 3, 12), a = int(r, 1, b - 1), j = Math.floor((a * 2 ** m) / b), n = 2 ** m + j, h = Q(d, c); if (gcd(a, b) > 1 || gcd(c, d) > 1 || (a * 2 ** m) % b === 0 || !Number.isInteger((c / d) * 100)) return null;
    return nums(`Write each $n \\ge 1$ as $n = 2^m + j$ with $0 \\le j < 2^m$. On $[0, 1)$ with length as probability, let $X_n = 2^{${val(h) === 1 ? 'm' : `${T(h)}m`}}$ on $\\left[\\frac{j}{2^m}, \\frac{j+1}{2^m}\\right)$ and 0 elsewhere. Which $n$ from ${2 ** m} to ${2 ** (m + 1) - 1} has $X_n \\ne 0$ at $\\omega = ${T(Q(a, b))}$? And for $p > 0$, $E|X_n|^p \\to 0$ exactly when $p$ is below what value?`, [['n', n], ['Critical p', c / d]], [`Here $m = ${m}$, and $j$ is $${T(Q(a, b))} \\times ${2 ** m}$ rounded down: ${j}. So $n = ${2 ** m} + ${j} = ${n}$.`, `$E|X_n|^p = 2^{${val(h) === 1 ? '' : `${T(h)}`}pm} \\cdot 2^{-m}$, which tends to 0 exactly when $${val(h) === 1 ? '' : T(h)}p < 1$.`, `Critical value: ${c / d}`, 'Each block of $n$ hits every $\\omega$ once, so $X_n \\to 0$ in probability but at no single $\\omega$.'], { data: { a, b, m, h: val(h) } });
  }],
];
const delta = [
  [1600, 75],
  [1800, 90, (r) => {
    const m = int(r, 1, 9), s = int(r, 1, 6), a = int(r, 2, 9), b = int(r, 1, 9), kind = int(r, 0, 2);
    const [say, mean, v, how] = [[`Y_n = ${a}Z_n + ${co(b)}\\bar X_n^{\\,2}`, b * m * m, a * a, `$\\bar X_n^2 \\to ${m * m}$, so the second term becomes the constant ${b * m * m}.`], [`Y_n = \\bar X_n Z_n - ${b}`, -b, m * m, `$\\bar X_n \\to ${m}$, so $Y_n$ behaves like $${co(m)}Z - ${b}$.`], [`Y_n = \\dfrac{S_n Z_n}{\\bar X_n} + ${b}`, b, (s * s) / (m * m), `$S_n \\to ${s}$ and $\\bar X_n \\to ${m}$, so $Y_n$ behaves like $${s === m ? "" : T(Q(s, m))}Z + ${b}$.`]][kind]; if (Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6) return null;
    return nums(`$X_1, X_2, \\dots$ are independent with the same distribution, mean ${m} and standard deviation ${s}. $\\bar X_n$ and $S_n$ are the sample mean and sample standard deviation, and $Z_n = \\sqrt n(\\bar X_n - ${m})/S_n$. $${say}$ has a normal limit. What are its mean and variance?`, [['Mean', mean], ['Variance', v]], ['By the central limit theorem and Slutsky, $Z_n \\to N(0, 1)$ in distribution. Putting $S_n$ for $\\sigma$ makes no difference.', how, 'Slutsky allows this because those limits are constants.', `Mean ${mean}, variance ${tidy(v)}`], { data: { m, s, a, b, kind } });
  }],
];

// ---------- Chains. Rows of P add to 1; a distribution is a row vector.
/** Solve A x = b exactly. */
function solve(A, b) {
  const n = b.length, M = A.map((row, i) => [...row.map(q), q(b[i])]);
  for (let c = 0; c < n; c++) { const p = range(c, n - 1).find((i) => M[i][c][0]); if (p === undefined) return null; [M[c], M[p]] = [M[p], M[c]]; const k = M[c][c]; M[c] = M[c].map((x) => div(x, k)); for (let i = 0; i < n; i++) if (i !== c && M[i][c][0]) { const f = M[i][c]; M[i] = M[i].map((x, j) => sub(x, mul(f, M[c][j]))); } }
  return M.map((row) => row[n]);
}
const stationary = (P) => { const n = P.length; return solve(range(0, n - 1).map((j) => (j === n - 1 ? Array(n).fill(1) : range(0, n - 1).map((i) => sub(P[i][j], i === j ? 1 : 0)))), range(0, n - 1).map((j) => (j === n - 1 ? 1 : 0))); };
const row10 = (r, n) => { const w = split(r, 10 + n, n).map((x) => x - 1); return w; };
const chainShow = (P) => ({ table: { head: ['from \\ to', ...P.map((_, i) => String(i + 1))], rows: P.map((row, i) => [i + 1, ...row]) } });
const chain3 = (r) => [0, 1, 2].map(() => row10(r, 3));

const steps = [
  [1400, 75],
  [1700, 100, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), l = tidy(1 - (a + b) / 10), n = int(r, 3, 6), s = int(r, 0, 1), pi = b / (a + b), ans = s ? pi - pi * l ** n : pi + (1 - pi) * l ** n; if (Math.abs(l) < 0.15 || Math.abs(l) > 0.85) return null; const [x, y] = pick(r, [['dry', 'wet'], ['clear', 'foggy'], ['calm', 'busy'], ['warm', 'cold']]);
    return dp(`A system is ${x} or ${y} each day. After a ${x} day the next is ${y} with probability ${a / 10}. After a ${y} day the next is ${x} with probability ${b / 10}. Today is ${s ? y : x}. What is the probability that it is ${x} ${n} days from now?`, ans, 3, [
      `The long-run share of ${x} days is $\\frac{${b / 10}}{${a / 10} + ${b / 10}} = ${T(Q(b, a + b))}$.`, `Each step multiplies the distance from that by $1 - ${a / 10} - ${b / 10} = ${l}$.`, `Now the distance is $${s ? '-' : ''}${T(s ? Q(b, a + b) : Q(a, a + b))}$, so after ${n} steps: $${T(Q(b, a + b))} ${s ? '-' : '+'} ${T(s ? Q(b, a + b) : Q(a, a + b))} \\times (${l})^{${n}} = ${ans.toFixed(4)}$`], { data: { a: a / 10, b: b / 10, n, s } });
  }],
];
/** Reachability, closed classes and periods of a small directed graph given as lists of targets. */
function classesOf(out) {
  const n = out.length, reach = out.map((_, i) => { const seen = new Set([i]), todo = [i]; while (todo.length) for (const j of out[todo.pop()]) if (!seen.has(j)) { seen.add(j); todo.push(j); } return seen; });
  const cls = out.map((_, i) => range(0, n - 1).filter((j) => reach[i].has(j) && reach[j].has(i))), closed = out.map((_, i) => cls[i].length === reach[i].size);
  const period = (s) => { const d = Array(n).fill(null); d[s] = 0; const todo = [s]; let g = 0; while (todo.length) { const i = todo.pop(); for (const j of out[i]) if (cls[s].includes(j)) { if (d[j] === null) { d[j] = d[i] + 1; todo.push(j); } else g = gcd(g, d[i] + 1 - d[j]); } } return Math.abs(g); };
  return { count: new Set(cls.map(String)).size, cls, closed, period };
}
const structure = [
  [1550, 80],
  [1800, 90, (r) => {
    const n = 7, out = range(0, n - 1).map((i) => [(i + 1) % n]); const len = int(r, 4, 7); out.length = len; out[len - 1] = [0]; for (let k = int(r, 1, 2); k > 0; k--) { const i = int(r, 0, len - 1), j = int(r, 0, len - 1); if (!out[i].includes(j)) out[i].push(j); } const c = classesOf(out), d = c.period(0); if (c.count !== 1) return null; if (d === 1 && r() < 0.88) return null; const name = shuffle(r, range(1, len)), s = int(r, 0, len - 1), T0 = Array(len).fill(false); T0[s] = true; const seen = []; let cur = T0; for (let t = 1; t <= 14; t++) { const nx = Array(len).fill(false); cur.forEach((x, i) => x && out[i].forEach((j) => { nx[j] = true; })); cur = nx; if (cur[s]) seen.push(t); }
    const rows = range(0, len - 1).map((i) => [name[i], out[i].map((j) => name[j]).sort((a, b) => a - b).join(', ')]).sort((a, b) => a[0] - b[0]);
    return num(`A Markov chain on states 1 to ${len} can move as the table shows, each listed move having positive probability. What is the period of state ${name[s]}?`, d, [`From state ${name[s]} the chain can be back after these numbers of steps: ${seen.slice(0, 5).join(', ')} and so on.`, `The period is the greatest common divisor of all return times, not the shortest one.`, `Here that is ${d}${d === 1 ? ', so the state is aperiodic' : ''}. All states in one class share it.`], { show: { table: { head: ['from', 'can go to'], rows } } });
  }],
];
const stationaryQ = [
  [1550, 95, (r) => {
    const n = 4, up = range(0, 2).map(() => int(r, 1, 6)), dn = range(0, 2).map(() => int(r, 1, 6)), P = range(0, 3).map((i) => { const u = i < 3 ? up[i] : 0, d = i ? dn[i - 1] : 0; return u + d > 10 ? null : range(0, 3).map((j) => (j === i + 1 ? u : j === i - 1 ? d : j === i ? 10 - u - d : 0)); }); if (P.includes(null)) return null; const w = [Q(1)]; for (let i = 0; i < 3; i++) w.push(mul(w[i], Q(up[i], dn[i]))); const tot = sum(w), i = int(r, 0, 3), ret = r() < 0.5, pi = div(w[i], tot), ans = ret ? div(1, pi) : pi; if (tot[0] > 400) return null;
    return exact(`The table gives the one-step probabilities of a Markov chain. ${ret ? `Starting in state ${i + 1}, what is the expected number of steps until it first returns to state ${i + 1}?` : `In the long run, what fraction of the time does it spend in state ${i + 1}?`}`, ans, [`It only moves between neighbours, so in the long run crossings balance: $\\pi_1 \\cdot ${up[0] / 10} = \\pi_2 \\cdot ${dn[0] / 10}$, and so on.`, `So $\\pi$ is proportional to $${w.map(T).join(', ')}$, which adds to $${T(tot)}$.`, `$\\pi_{${i + 1}} = ${T(pi)}$`, ...(ret ? [`The mean return time is $1/\\pi_{${i + 1}} = ${T(ans)}$.`] : [])], { show: chainShow(P.map((row) => row.map((x) => x / 10))), data: { i, ret } });
  }],
  [1700, 120], [1800, 130],
];
const mixing = [
  [1650, 85, (r) => {
    const n = int(r, 4, 6), t = range(1, n), w = t.map(() => int(r, 1, 12)), i = int(r, 0, n - 1), st = int(r, 1, n - 1), j = (i + st) % n, W = w.reduce((a, b) => a + b), ans = mul(Q(1, n - 1), w[j] >= w[i] ? 1 : Q(w[j], w[i])), stay = r() < 0.6, tot = sub(1, sum(t.map((_, k) => (k === i ? 0 : mul(Q(1, n - 1), Math.min(1, w[k] / w[i]) === 1 ? 1 : Q(w[k], w[i])))))); const x = stay ? tot : ans; if (!x[0]) return null;
    return fraction(`A Metropolis chain targets a distribution proportional to the weights ${list(w)} on states 1 to ${n}. From any state it proposes one of the other ${n - 1} states with equal chance, and stays put if the proposal is refused. What is the probability of ${stay ? `staying at state ${i + 1}` : `moving from state ${i + 1} to state ${j + 1}`} in one step?`, x, ['A move from weight $w$ to weight $v$ is accepted with probability $\\min(1, v/w)$.', stay ? `From weight ${w[i]} the acceptance chances are $${w.flatMap((v, k) => (k === i ? [] : [v >= w[i] ? '1' : T(Q(v, w[i]))])).join(', ')}$.` : `Here that is $\\min\\left(1, \\frac{${w[j]}}{${w[i]}}\\right)$, and the proposal itself has probability $\\frac{1}{${n - 1}}$.`, stay ? `$1 - \\frac{1}{${n - 1}} \\times (\\text{their sum}) = ${T(x)}$. The total weight ${W} is never needed.` : `$${T(x)}$. The total weight ${W} is never needed.`]);
  }],
  [1900, 120],
];

const process = [
  [1500, 75],
  [1650, 110], [1800, 105, (r) => {
    const n = int(r, 3, 6), k = int(r, 1, n - 1), d = int(r, 2, 10), s = Q(int(r, 1, d - 1), d), H = pick(r, [6, 8, 10, 12, 14, 18, 20, 24, 27, 30, 36, 40, 45, 60]), at = mul(s, H), kind = int(r, 0, 1); if (at[1] > 1) return null; const mins = plural(at[0], 'minute').replace(/^1 /, '');
    const ans = kind ? sum(range(k, n).map((i) => mul(choose(n, i), pow(s, i), pow(sub(1, s), n - i)))) : mul(choose(n, k), pow(s, k), pow(sub(1, s), n - k));
    return fraction(`Events follow a Poisson process whose rate is constant but unknown. Exactly ${n} happened in the first ${H} minutes. What is the probability that ${kind ? `event number ${k} came in the first ${mins}` : `exactly ${k} of them came in the first ${mins}`}?`, ans, [`Given the count, the ${n} times are independent and uniform over the ${H} minutes. The rate drops out.`, `Each falls in the first ${mins} with probability $${T(s)}$.`, kind ? `Event ${k} is in by then when at least ${k} of the ${n} are: $${T(ans)}$` : `$\\binom{${n}}{${k}}\\left(${T(s)}\\right)^{${k}}\\left(${T(sub(1, s))}\\right)^{${n - k}} = ${T(ans)}$`]);
  }],
];
const thinning = [
  [1600, 85],
  [1850, 115, (r) => {
    const a = int(r, 1, 6), b = int(r, 1, 6), t1 = int(r, 0, 4), t2 = t1 + int(r, 1, 4), m = a * (t2 - t1) + (b * (t2 * t2 - t1 * t1)) / 2, v = int(r, 1, 6), s = int(r, 1, 5);
    return nums(`Orders arrive as a Poisson process whose rate at time $t$ hours is $${a} + ${b === 1 ? '' : b}t$. Each order has a value with mean ${v} and standard deviation ${s}, independent of everything else. What are the mean and variance of the total value of orders between $t = ${t1}$ and $t = ${t2}$?`, [['Mean', m * v], ['Variance', m * (v * v + s * s)]], [`The number of orders is Poisson with mean $\\int_{${t1}}^{${t2}} (${a} + ${b === 1 ? '' : b}t)\\,dt = ${m}$.`, `Mean total: $${m} \\times ${v} = ${m * v}$`, `For a Poisson number of terms the variance is that mean times $E[V^2] = ${v}^2 + ${s}^2 = ${v * v + s * s}$.`, `$${m} \\times ${v * v + s * s} = ${m * (v * v + s * s)}$`], { data: { a, b, t1, t2, v, s } });
  }],
];

const reflection = [
  [1550, 80],
  [1800, 110],
  [1950, 90],
];
const ruin = [
  [1650, 95],
  [1900, 120],
];

const jumpRates = [
  [1600, 90, (r) => {
    const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 0 : int(r, 0, 6)))), G = R.map((row, i) => row.map((x, j) => (i === j ? -row.reduce((a, b) => a + b) : x))); if (G.some((_, i) => !G[i][i])) return null; const i = int(r, 0, 2), [j, k] = [0, 1, 2].filter((x) => x !== i), kind = int(r, 0, 1), t = r() < 0.5 ? j : k; if (!R[i][t]) return null;
    // Expected time to reach t from i.
    const o = 3 - i - t, D = sub(mul(-G[i][i], -G[o][o]), R[i][o] * R[o][i]); if (!D[0] || !R[i][o]) return null; const hit = div(add(-G[o][o], R[i][o]), D), ans = hit;
    return exact(`The table is the generator of a continuous-time Markov chain, with rates per hour. It is in state ${i + 1}. What is the expected time in hours until it first reaches state ${t + 1}?`, ans, [`From state ${i + 1} it leaves after a mean of $\\frac{1}{${-G[i][i]}}$, going to state ${o + 1} with probability $\\frac{${R[i][o]}}{${-G[i][i]}}$. From state ${o + 1} the same with $\\frac{1}{${-G[o][o]}}$ and $\\frac{${R[o][i]}}{${-G[o][o]}}$.`, `With $h$ and $k$ the two expected times: $${-G[i][i]}h = 1 + ${R[i][o]}k$ and $${-G[o][o]}k = 1${R[o][i] ? ` + ${R[o][i]}h` : ''}$.`, `$h = ${T(ans)}$`], { show: { table: { head: ['from \\ to', '1', '2', '3'], rows: G.map((row, x) => [x + 1, ...row]) } }, data: { i, t } });
  }],
  [1800, 110],
];
const queue = [
  [1550, 75],
  [1850, 110, (r) => {
    const l = int(r, 1, 15), m = int(r, 1, 15), K = int(r, 2, 4), w = range(0, K).map((i) => pow(Q(l, m), i)), tot = sum(w), full = div(w[K], tot), kind = int(r, 0, 1), L = div(sum(w.map((x, i) => mul(i, x))), tot), ans = kind ? L : mul(l, sub(1, full)); if (l === m && kind) return null;
    return exact(`Customers reach a one-person counter as a Poisson process at ${l} an hour, but leave at once if ${K} people are already there. Service is exponential at rate ${m} an hour. In the long run, what is ${kind ? 'the average number of people there' : 'the average number of customers served per hour'}?`, ans, [`The number present has long-run weights $${w.map(T).join(', ')}$ for 0 to ${K}, adding to $${T(tot)}$.`, kind ? `Average the counts with those weights: $${T(ans)}$` : `It is full with probability $${T(full)}$, and those arrivals are lost.`, ...(kind ? [] : [`$${l} \\times \\left(1 - ${T(full)}\\right) = ${T(ans)}$`])], { data: { l, m, K, kind } });
  }],
];

const compensator = [
  [1600, 75],
];
const stopping = [
  [1750, 100],
  [1950, 130, (r) => {
    const a = int(r, 1, 9), b = int(r, 2, 9), n = int(r, 5, 40), s = int(r, 1, 6);
    return flawed(r, { claim: `$S_n$ is a sum of independent fair steps of $\\pm ${s}$, and T is the first time it reaches ${b * s} or $-${a * s}$. Then $E[T] = ${a * b}$.`, lines: [`$E[S_{n+1}^2 \\mid \\text{past}] = S_n^2 + ${s * s}$, so $S_n^2 - ${co(s * s)}n$ is a martingale.`, `$\\min(T, n)$ is bounded, so $E[S_{\\min(T, n)}^2] = ${co(s * s)}E[\\min(T, n)]$ for every $n$.`, `The left side is bounded for all $n$, so $E[T]$ is finite. Let $n$ grow: $E[S_T^2] = ${co(s * s)}E[T]$.`, `In the same way $E[S_T] = 0$, so $P(S_T = ${b * s}) = ${T(Q(a, a + b))}$.`, `So $E[S_T^2] = ${a * b * s * s}$ and $E[T] = ${a * b}$.`],
      faults: [
        { at: 0, lines: [`$E[S_{n+1}^2 \\mid \\text{past}] = S_n^2$, because the steps have mean 0, so $S_n^2$ is a martingale. Also $S_n^2 - ${co(s * s)}n$ is one.`], why: 'Squaring a fair walk adds the variance of a step each time, so the square alone drifts upwards.' },
        { at: 2, lines: [`Any martingale has the same mean at any finite random time, bounded or not, so $E[S_T^2] = ${co(s * s)}E[T]$.`], why: 'Optional stopping fails for some finite stopping times. A bound or a limit argument is needed.' },
        { at: 3, lines: [`The two ends are equally likely because the steps are fair, so $P(S_T = ${b * s}) = \\frac12$.`, `So $E[S_T^2] = ${T(Q((a * a + b * b) * s * s, 2))}$, and dividing by ${s * s} gives $E[T]$.`], why: 'Fair steps do not make unequal distances equally likely: the nearer end is hit more often.' },
      ].filter((f) => f.at !== 3 || a !== b), decoys: ['A squared walk can never be turned into a martingale.', 'T is not a stopping time, because it depends on the future.', 'Martingale arguments need the steps to be normal.', 'T could be infinite with positive probability.'], steps: [`At the end: $${T(Q(a, a + b))} \\cdot ${(b * s) ** 2} + ${T(Q(b, a + b))} \\cdot ${(a * s) ** 2} = ${a * b * s * s}$`], data: { t: 'stop', a, b, s } });
  }],
];

const brownian = [
  [1600, 80, (r) => {
    const s = int(r, 1, 12), t = s + int(r, 1, 12), u = t + int(r, 1, 9), a = int(r, 1, 5), b = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), c = pick(r, [-2, -1, 0, 0, 1, 2]), term = (k, x) => (k ? `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}W(${x})` : ''), v = a * a * s + b * b * t + c * c * u + 2 * a * b * s + 2 * a * c * s + 2 * b * c * t;
    return num(`W is a standard Brownian motion with $W(0) = 0$. What is the variance of $${a === 1 ? '' : a}W(${s}) ${term(b, t)} ${term(c, u)}$?`, v, [`$\\operatorname{Cov}(W(s), W(t)) = \\min(s, t)$. Or split into independent increments.`, c ? `Weights on the increments over $[0, ${s}]$, $[${s}, ${t}]$, $[${t}, ${u}]$: $${a + b + c}, ${b + c}, ${c}$.` : `Weights on the increments over $[0, ${s}]$ and $[${s}, ${t}]$: $${a + b}$ and $${b}$.`, `$${(a + b + c) ** 2} \\times ${s} + ${(b + c) ** 2} \\times ${t - s}${c ? ` + ${c * c} \\times ${u - t}` : ''} = ${v}$`]);
  }],
  [1800, 95],
];
const bridgeIto = [
  [1700, 90, (r) => {
    const s = int(r, 1, 16), t = s + int(r, 1, 16), w = int(r, -20, 20); if (!w) return null; const m = Q(s * w, t), V = Q(s * (t - s), t); if (!Number.isInteger(val(m) * 100) || !Number.isInteger(tidy(val(V) * 100))) return null;
    return nums(`W is a standard Brownian motion with $W(0) = 0$. You learn that $W(${t}) = ${w}$. What are the mean and variance of $W(${s})$ now?`, [['Mean', val(m)], ['Variance', val(V)]], ['The best straight-line guess joins the two known points.', `Mean: $\\frac{${s}}{${t}} \\times ${w} = ${tidy(val(m))}$`, `Variance: $s(t - s)/t = \\frac{${s} \\times ${t - s}}{${t}} = ${tidy(val(V))}$. It is 0 at both ends and does not depend on ${w}.`]);
  }],
  [1950, 120],
];

const likelihood = [
  [1500, 85],
  [1800, 105, (r) => {
    const n = int(r, 2, 16), th = int(r, 2, 24), c = pick(r, ['mle', 'mom', 'fix', 'min']), sq = th * th;
    const [say, mse, how] = { mle: ['$M$, the largest observation', Q(2 * sq, (n + 1) * (n + 2)), [`$E[M] = \\frac{${n}}{${n + 1}}\\theta$, so the bias is $-\\frac{\\theta}{${n + 1}}$.`, `$\\operatorname{Var}(M) = \\frac{${n}\\theta^2}{${(n + 1) ** 2} \\cdot ${n + 2}}$`]], mom: ['$2\\bar X$, twice the average', Q(sq, 3 * n), ['$E[2\\bar X] = \\theta$, so there is no bias.', `$\\operatorname{Var}(2\\bar X) = \\frac{4}{${n}} \\cdot \\frac{\\theta^2}{12}$`]], fix: [`$\\frac{${n + 1}}{${n}}M$, where $M$ is the largest observation`, Q(sq, n * (n + 2)), [`$E[M] = \\frac{${n}}{${n + 1}}\\theta$, so the factor removes the bias.`, `$\\operatorname{Var}(M) = \\frac{${n}\\theta^2}{${(n + 1) ** 2} \\cdot ${n + 2}}$, scaled by $\\left(\\frac{${n + 1}}{${n}}\\right)^2$`]], min: [`$${n + 1}m$, where $m$ is the smallest observation`, Q(n * sq, n + 2), [`$E[m] = \\frac{\\theta}{${n + 1}}$, so there is no bias.`, `$\\operatorname{Var}(m) = \\frac{${n}\\theta^2}{${(n + 1) ** 2} \\cdot ${n + 2}}$, scaled by $${n + 1}^2$`]] }[c];
    return exact(`$${row(n)}$ are independent and uniform on $(0, \\theta)$. Someone estimates $\\theta$ by ${say}. If in truth $\\theta = ${th}$, what is the mean squared error of this estimator?`, mse, ['Mean squared error is variance plus bias squared.', ...how, `With $\\theta = ${th}$: $${T(mse)}$`], { data: { n, th, c } });
  }],
];
const fisher = [
  [1700, 85],
];
const conjugate = [
  [1500, 75],
  [1750, 95, (r) => {
    if (r() < 0.5) { const s2 = pick(r, [1, 2, 4, 5, 8, 9, 10, 16, 20, 25]), t2 = pick(r, [1, 2, 4, 5, 8, 9, 10, 16, 20, 25]), n = int(r, 2, 12), m = int(r, 0, 20), x = m + int(r, -10, 15), pr = add(Q(1, t2), Q(n, s2)), mean = div(add(Q(m, t2), Q(n * x, s2)), pr), v = div(1, pr); if (x === m || [mean, v].some((y) => Math.abs(val(y) * 1000 - Math.round(val(y) * 1000)) > 1e-7)) return null; return nums(`Your prior for an unknown mean $\\mu$ is normal with mean ${m} and variance ${t2}. You take ${n} independent readings, each normal with mean $\\mu$ and variance ${s2}, and they average ${x}. What are the posterior mean and variance of $\\mu$?`, [['Mean', val(mean)], ['Variance', val(v)]], ['Precisions, one over variance, add.', `Prior $${T(Q(1, t2))}$, data $\\frac{${n}}{${s2}}$, together $${T(pr)}$, so the variance is ${tidy(val(v))}.`, `The mean is the average weighted by precision: $\\left(${T(Q(m, t2))} + ${T(Q(n * x, s2))}\\right) \\div ${T(pr)} = ${tidy(val(mean))}$`]); }
    const a = int(r, 1, 9), b = int(r, 1, 6), n = int(r, 2, 8), xs = Array.from({ length: n }, () => int(r, 0, 9)), S = xs.reduce((x, y) => x + y), A = a + S, B = b + n, k = int(r, 0, 1), x = k ? pow(Q(B, B + 1), 1) : Q(A, B); const v = add(Q(A, B), Q(A, B * B));
    return exact(`Your prior for the mean $\\lambda$ of a Poisson count is gamma with shape ${a} and rate ${b}. You then see the counts ${list(xs)}. What is the ${k ? 'variance of the next count, given all this' : 'posterior mean of $\\lambda$'}?`, k ? v : x, [`Counts add to the shape, and the number of counts adds to the rate: shape ${A}, rate ${B}.`, k ? `Next count: average Poisson variance $E[\\lambda] = ${T(Q(A, B))}$ plus the variance of its mean, $\\operatorname{Var}(\\lambda) = ${T(Q(A, B * B))}$.` : `Mean: $\\frac{${A}}{${B}}$`, `$${T(k ? v : x)}$`], { data: { A, B, k } });
  }],
];

const intervals = [
  [1450, 80, (r) => {
    const n = pick(r, [16, 25, 36, 64, 81, 100, 144, 400]), s = int(r, 2, 30), z = pick(r, [[1.645, 90], [1.96, 95], [2.576, 99]]), m = int(r, 20, 200), w = (z[0] * s) / Math.sqrt(n), prop = r() < 0.3;
    if (prop) { const N = pick(r, [100, 400, 900, 1600, 2500]), p = pick(r, [0.1, 0.2, 0.5, 0.8, 0.9]), e = z[0] * Math.sqrt((p * (1 - p)) / N); return nums(`In a random sample of ${N} people, ${N * p} said yes. Using the normal approximation with the standard error estimated from the sample, give a ${z[1]}% confidence interval for the true proportion, to 3 decimal places. The ${z[1]}% point is $z = ${z[0]}$.`, [['Lower end', p - e, 0.0015], ['Upper end', p + e, 0.0015]], [`$\\hat p = ${p}$, standard error $\\sqrt{${p} \\times ${tidy(1 - p)} / ${N}} = ${round(Math.sqrt((p * (1 - p)) / N), 5)}$`, `Margin: $${z[0]} \\times ${round(Math.sqrt((p * (1 - p)) / N), 5)} = ${round(e, 4)}$`, `From ${(p - e).toFixed(3)} to ${(p + e).toFixed(3)}`]); }
    return nums(`${n} independent readings with known standard deviation ${s} have an average of ${m}. Give a ${z[1]}% confidence interval for the true mean, to 2 decimal places. The ${z[1]}% point is $z = ${z[0]}$.`, [['Lower end', m - w, 0.015], ['Upper end', m + w, 0.015]], [`Standard error: $${s}/\\sqrt{${n}} = ${round(s / Math.sqrt(n), 4)}$`, `Margin: $${z[0]} \\times ${round(s / Math.sqrt(n), 4)} = ${round(w, 3)}$`, `From ${(m - w).toFixed(2)} to ${(m + w).toFixed(2)}. The method covers the truth ${z[1]}% of the time; this one interval either does or does not.`]);
  }],
  [1750, 95],
];
const testing = [
  [1600, 85],
  [1900, 120, (r) => {
    const s = int(r, 2, 20), d = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), [za, al] = pick(r, [[1.645, 0.05], [2.326, 0.01], [1.282, 0.1]]), [zb, pw] = pick(r, [[0.842, 0.8], [1.282, 0.9], [1.645, 0.95]]), x = (((za + zb) * s) / d) ** 2, n = Math.ceil(x), m0 = int(r, 10, 150), tw = r() < 0.3 ? 2 : 1, N = Math.ceil(tw * x); if (n < 4 || N > 3000 || Math.abs(tw * x - Math.round(tw * x)) < 0.05) return null;
    return num(tw === 1 ? `Readings have standard deviation ${s}. You will test whether the mean is ${m0} against a larger mean, at significance level ${al} (one-sided). How many readings do you need to have probability ${pw} of rejecting when the true mean is ${m0 + d}? Use $P(Z > ${za}) = ${al}$ and $P(Z > ${zb}) = ${tidy(1 - pw)}$.` : `Two groups of $n$ people each will be compared on a score with standard deviation ${s}. A one-sided test of equal means at level ${al} should have probability ${pw} of rejecting when the second mean is ${d} higher. How large must $n$ be? Use $P(Z > ${za}) = ${al}$ and $P(Z > ${zb}) = ${tidy(1 - pw)}$.`, N, [`Reject when the ${tw === 1 ? 'average' : 'difference of averages'} is ${za} standard errors above the value being tested. That line must sit ${zb} below the true value.`, `So ${d} must be at least $${tidy(za + zb)}$ standard errors, and one is $${tw === 1 ? `${s}/\\sqrt n` : `${s}\\sqrt{2/n}`}$.`, `$n \\ge ${tw === 1 ? '' : '2'}\\left(\\frac{${tidy(za + zb)} \\times ${s}}{${d}}\\right)^2 = ${(tw * x).toFixed(1)}$, so ${N}.`], { near: Math.max(1, Math.ceil(N / 300)), data: { s, d, za, zb, tw } });
  }],
];

const DYADIC = [[1, 1, 1, 1], [1, 2, 3, 3], [1, 2, 3, 4, 4], [2, 2, 2, 3, 3], [1, 3, 3, 3, 3], [2, 2, 3, 3, 3, 3], [1, 2, 4, 4, 4, 4], [2, 2, 2, 4, 4, 4, 4], [1, 3, 3, 3, 4, 4], [2, 2, 3, 3, 3, 4, 4], [1, 2, 3, 5, 5, 5, 5], [2, 3, 3, 3, 3, 3, 3]].slice(1);
const entropy = [
  [1500, 75],
  [1700, 105, (r) => {
    const n = int(r, 4, 6), w = split(r, 20, n), names = LET.slice(0, n); let heap = [...w], ans = 0; const joins = []; while (heap.length > 1) { heap.sort((a, b) => a - b); const [a, b, ...rest] = heap; joins.push(`${a * 5} + ${b * 5} = ${(a + b) * 5}`); ans += a + b; heap = [...rest, a + b]; }
    return num('Letters occur with the percentages in the table. What is the average number of bits per letter of a Huffman code for them?', ans / 20, ['Join the two smallest again and again, until one group is left.', `In percentages: ${joins.join('; ')}.`, `Each join costs one bit for everything in it, so the average is the sum of the joined weights: ${ans * 5}%, which is ${ans / 20}.`], { show: { table: { head: ['letter', '%'], rows: w.map((x, i) => [names[i], x * 5]) } } });
  }],
];
const divergence = [
  [1700, 95],
  [1850, 110, (r) => {
    const n = pick(r, [2, 4, 8]), lg = Math.log2(n), kind = int(r, 0, 2), h = (x) => (x <= 0 || x >= 1 ? 0 : -x * Math.log2(x) - (1 - x) * Math.log2(1 - x));
    if (kind === 0) { const e = int(r, 1, 49) / 100, m = int(r, 1, 9), x = m * (1 - h(e)); return dp(`A fair bit is sent through a channel that flips it with probability ${e}. ${m === 1 ? 'What is' : `This is done for ${m} independent fair bits, with independent flips. What is`} the mutual information, in bits, between what is sent and what arrives?`, x, 3, ['What arrives is also fair, so its entropy is 1 bit.', `Given what was sent, the only doubt is the flip: $h(${e}) = -${e}\\log_2 ${e} - ${tidy(1 - e)}\\log_2 ${tidy(1 - e)} = ${h(e).toFixed(4)}$`, `$1 - ${h(e).toFixed(4)} = ${(1 - h(e)).toFixed(4)}$${m > 1 ? `, times ${m}: ${x.toFixed(4)}` : ''}`], { data: { e, m } }); }
    if (kind === 1) { const e = pick(r, [10, 20, 25, 30, 40, 50, 60, 75, 80]) / 100, m = int(r, 1, 9), x = m * lg * (1 - e); return num(`Each symbol sent is one of ${n}, all equally likely. The channel delivers it intact, or, with probability ${e}, loses it, and the receiver can see that it was lost. For ${m === 1 ? 'one symbol' : `${m} independent symbols`}, what is the mutual information, in bits, between what is sent and what is received?`, x, [`Before, the doubt is $\\log_2 ${n} = ${lg}$ bits a symbol.`, `After, it is 0 if delivered and still ${lg} if lost: on average $${e} \\times ${lg} = ${tidy(e * lg)}$.`, `$${m > 1 ? `${m} \\times ` : ''}(${lg} - ${tidy(e * lg)}) = ${tidy(x)}$`], { data: { er: e, n, m } }); }
    const j = (() => { const c = split(r, 20, 4); return [[c[0] / 20, c[1] / 20], [c[2] / 20, c[3] / 20]]; })(), side = j.map((row) => tidy(row[0] + row[1])), col = [0, 1].map((c) => tidy(j[0][c] + j[1][c])), H = (xs) => -xs.filter((x) => x > 0).reduce((s, x) => s + x * Math.log2(x), 0), x = H(side) + H(col) - H(j.flat()); if (x < 0.01) return null; const s = shuffle(r, ['rain', 'delay', 'alarm', 'fault', 'traffic', 'fog', 'strike', 'power cut']).slice(0, 2); return dp(`The table gives the joint probabilities of two yes-or-no events, ${s[0]} (down the side) and ${s[1]} (across the top). What is their mutual information in bits?`, x, 3, [`Margins: ${s[0]} ${side.join(', ')} and ${s[1]} ${col.join(', ')}.`, `$H(\\text{side}) \\approx ${H(side).toFixed(4)}$, $H(\\text{top}) \\approx ${H(col).toFixed(4)}$, joint $\\approx ${H(j.flat()).toFixed(4)}$`, `Side + top - joint: ${x.toFixed(4)}`], { show: { table: { head: ['', 'yes', 'no'], rows: j.map((row, i) => [['yes', 'no'][i], ...row]) } } });
  }],
];

const naive = [
  [1650, 100],
];
const learning = [
  [1600, 80, (r) => {
    const kind = int(r, 0, 1), k = int(r, 2, 12);
    if (kind === 0) { const p = Q(int(r, 1, 19), 20), c = int(r, 1, 3), od = mul(div(p, sub(1, p)), pow(k, c)), x = div(od, add(od, 1)); return fraction(`A logistic model gives an event probability ${val(p)}. Raising one feature by 1 multiplies the odds by ${k}. What probability does the model give when that feature is raised by ${c}${c === 1 ? '' : ' in all'}?`, x, [`Odds now: $${T(div(p, sub(1, p)))}$. The log-odds are a straight line in the features, so odds multiply.`, `New odds: $${T(div(p, sub(1, p)))} \\times ${k}${c > 1 ? `^{${c}}` : ''} = ${T(od)}$`, `Probability is odds over odds plus 1: $${T(x)}$`]); }
    const xs = range(1, int(r, 3, 4)).map(() => int(r, -3, 4)), n = xs.length, s2 = int(r, 1, 5), t2 = int(r, 1, 6), ys = xs.map((x) => 2 * x + int(r, -2, 3)), sxy = xs.reduce((s, x, i) => s + x * ys[i], 0), sxx = xs.reduce((s, x) => s + x * x, 0), w = div(sxy, add(sxx, Q(s2, t2))); if (!sxy || sxx < 2) return null;
    return exact(`In the model $y = wx + \\text{noise}$, the noise is normal with mean 0 and variance ${s2}, and the prior on $w$ is normal with mean 0 and variance ${t2}. The data (x, y) are ${xs.map((x, i) => `(${x}, ${ys[i]})`).join(', ')}. What is the MAP estimate of $w$, the peak of its posterior?`, w, [`Maximising the posterior is minimising $\\sum (y - wx)^2 + \\lambda w^2$ with $\\lambda = \\sigma^2/\\tau^2 = ${T(Q(s2, t2))}$: ridge regression.`, `$w = \\dfrac{\\sum xy}{\\sum x^2 + \\lambda}$ with $\\sum xy = ${sxy}$ and $\\sum x^2 = ${sxx}$.`, `$w = ${T(w)}$, pulled towards 0 from the least squares value $${T(Q(sxy, sxx))}$.`], { data: { xs, ys, s2, t2 } });
  }],
  [1900, 130, (r) => {
    const n = int(r, 2, 6), h1 = int(r, 0, n), h2 = int(r, 0, n), a = pick(r, [[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [7, 10], [9, 10]]), b = pick(r, [[1, 3], [1, 4], [1, 5], [2, 5], [1, 2]]); if (h1 === h2 || val(a) <= val(b)) return null; const resp = (h) => { const u = mul(pow(a, h), pow(sub(1, a), n - h)), v = mul(pow(b, h), pow(sub(1, b), n - h)); return div(u, add(u, v)); }, g1 = resp(h1), g2 = resp(h2), x = val(div(add(mul(g1, h1), mul(g2, h2)), mul(n, add(g1, g2))));
    return dp(`Coins A and B have unknown heads probabilities, guessed as $${T(a)}$ for A and $${T(b)}$ for B. Twice, one of them was picked with equal chance and tossed ${n} times, giving ${plural(h1, 'head')} and then ${h2}. After one step of the EM algorithm, what is the new estimate for coin A?`, x, 3, [`E step: how likely is each session to be coin A? $${val(g1).toFixed(6)}$ and $${val(g2).toFixed(6)}$, by Bayes.`, `M step: share out the heads and tosses with those weights.`, `$\\dfrac{${val(g1).toFixed(6)} \\times ${h1} + ${val(g2).toFixed(6)} \\times ${h2}}{${n}(${val(g1).toFixed(6)} + ${val(g2).toFixed(6)})} = ${x.toFixed(4)}$`], { near: 0.003, data: { n, h1, h2, a: val(a), b: val(b) } });
  }],
];

const monte = [
  [1550, 80],
];
const sampling = [
  [1700, 95, (r) => {
    const f0 = shape(r); if (!f0) return null; const [s, c, b] = f0, all = polyArea(c, 0, b), f = (x) => c.reduce((t, a, i) => t + a * x ** i, 0), xk = s.match(/^x(?:\^(\d))?\(/), kk = xk ? Number(xk[1] ?? 1) : 0, peak = xk ? Q(kk ** kk * b ** (kk + 1), (kk + 1) ** (kk + 1)) : s.startsWith(`${b * b} -`) ? Q(b * b) : Q(f(b)), acc = div(all, mul(peak, b)), k = int(r, 1, 30) * 10, x = div(k, acc); return exact(`To sample from the density proportional to $${s}$ on $[0, ${b}]$, you propose X uniform on $[0, ${b}]$ and accept it with probability $f(X)/\\max f$, where $f$ is that formula. What is the expected number of proposals needed for ${k} accepted samples?`, x, [`The largest value of $f$ on the interval is $${T(peak)}$ and its area is $${T(all)}$.`, `A proposal is accepted with probability area over box: $${T(all)} \\div \\left(${b} \\times ${T(peak)}\\right) = ${T(acc)}$`, `Expected proposals: $${k} \\div ${T(acc)} = ${T(x)}$`], { data: { c, b, k } });
  }],
  [1800, 130], [1900, 125],
];

const sigma = [
  [1550, 70, (r) => {
    const n = int(r, 6, 10), k = int(r, 2, 3), sets = range(1, k).map(() => sample(r, range(1, n), int(r, 2, n - 2)).sort((a, b) => a - b)), key = range(1, n).map((x) => sets.map((s) => (s.includes(x) ? 1 : 0)).join('')), atoms = [...new Set(key)].map((c) => range(1, n).filter((x) => key[x - 1] === c)), m = atoms.length; if (new Set(sets.map(String)).size < k || m < 3) return null; const [ask, ans] = r() < 0.6 ? ['How many events does the smallest σ-algebra on Ω containing them have?', 2 ** m] : ['A function that is measurable for the smallest σ-algebra containing them can take at most how many different values?', m];
    return num(`$\\Omega = \\{1, \\dots, ${n}\\}$. Take the events ${list(sets.map((s) => `{${s.join(', ')}}`))}. ${ask}`, ans, [`Complements and intersections cut $\\Omega$ into pieces that cannot be split: ${atoms.map((a) => `{${a.join(', ')}}`).join(', ')}.`, `That is ${m} pieces.`, ans === m ? `A measurable function must be constant on each piece, so at most ${m} values.` : `Every event is a union of pieces, each in or out: $2^{${m}} = ${ans}$`], { data: { sets, n } });
  }],
];
const mixedLaw = [
  [1650, 85],
];
const nullSets = [
  [1400, 50, (r) => { const p = int(r, 1, 3), a = int(r, 1, 9), e = int(r, 1, 6), c = int(r, 1, 12), x = Q(c * e ** (p + 1), p + 1), xp = `${c === 1 ? '' : c}x${p > 1 ? `^${p}` : ''}`; return exact(`Let $f(x) = ${a}$ at every rational $x$ in $[0, ${e}]$ and $f(x) = ${xp}$ at every irrational $x$ there. What is the Lebesgue integral of $f$ over $[0, ${e}]$?`, x, ['The rationals are countable, so they have measure 0 and cannot affect the integral.', `So $f$ equals $${xp}$ almost everywhere.`, `$\\int_0^{${e}} ${xp}\\,dx = ${T(x)}$. The Riemann integral does not exist.`], { data: { c, p, e } }); }],
  [1850, 105, (r) => weighted(r, [1, 4], [
    () => { const d = int(r, 3, 12), k = int(r, 1, d - 1), m = int(r, 2, 6), x = pow(Q(d - k, d), m), y = r() < 0.5; if (gcd(d, k) > 1 || d ** m > 5000) return null; return exact(`Start with $[0, 1]$. At each stage, from every interval that is left, remove open pieces totalling $${T(Q(k, d))}$ of its length. What is the Lebesgue measure of what ${y ? `is left after ${m} stages` : `has been removed after ${m} stages`}?`, y ? x : sub(1, x), [`Each stage keeps $${T(Q(d - k, d))}$ of the length.`, `After ${m} stages $\\left(${T(Q(d - k, d))}\\right)^{${m}} = ${T(x)}$ is left.`, ...(y ? [] : [`Removed: $${T(sub(1, x))}$`]), 'In the limit the measure left is 0, although uncountably many points can remain.'], { data: { keep: (d - k) / d, m, y } }); },
    () => { const w = Q(int(r, 1, 9), int(r, 3, 27)), c = Q(int(r, 1, 9), int(r, 1, 9)), tot = div(mul(c, w), sub(1, mul(2, w))); if (val(w) >= 0.45 || val(tot) >= 1 || val(tot) <= 0) return null; const left = sub(1, tot), cs = val(c) === 1 ? '' : `${T(c)}`; return exact(`Start with $[0, 1]$. At stage $n = 1, 2, 3, \\dots$, remove from the middle of each of the $2^{n-1}$ intervals left an open interval of length $${cs}\\left(${T(w)}\\right)^n$. What is the Lebesgue measure of what remains after all the stages?`, left, [`Stage $n$ removes $2^{n-1} \\cdot ${cs}\\left(${T(w)}\\right)^n$ in all, and the pieces are disjoint.`, `By countable additivity the total is a geometric series with first term $${T(mul(c, w))}$ and ratio $${T(mul(2, w))}$: $${T(tot)}$.`, `Left: $${T(left)}$. The set has positive measure and yet contains no interval.`], { data: { w: val(w), c: val(c) } }); },
  ])],
];

const lebesgue = [
  [1550, 80, (r) => {
    const kind = pick(r, [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2]);
    if (kind === 0) { const n = int(r, 3, 9), c = int(r, 1, 6), k = int(r, 1, 3), tot = range(0, n - 1).reduce((s, i) => s + i ** k, 0), x = Q(c * tot, n), co = c === 1 ? '' : c; return exact(`Let $s(x) = ${co}\\lfloor ${n}x \\rfloor${k > 1 ? `^${k}` : ''}$ on $[0, 1)$, where $\\lfloor\\ \\rfloor$ rounds down. What is its Lebesgue integral over $[0, 1)$?`, x, [`$s$ is simple: it takes the value $${c === 1 ? '' : `${c} \\cdot `}j${k > 1 ? `^${k}` : ''}$ on a set of measure $\\frac{1}{${n}}$, for $j = 0$ to ${n - 1}.`, 'Add value times measure.', `$\\frac{${c}}{${n}} \\times ${tot} = ${T(x)}$`], { data: { n, c, k } }); }
    if (kind === 1) { const c = int(r, 2, 9), b = int(r, 1, 6), top = b * c, x = Q((top * (top - 1)) / 2, c); return exact(`Let $s(x) = \\lfloor ${c}x \\rfloor$ on $[0, ${b}]$, where $\\lfloor\\ \\rfloor$ rounds down. What is $\\sum_{j \\ge 1} m\\{x : s(x) \\ge j\\}$, with $m$ for Lebesgue measure?`, x, [`$s(x) \\ge j$ exactly when $x \\ge j/${c}$, a set of measure $${b} - j/${c}$.`, `Add for $j = 1$ to ${top}: $${T(x)}$. Slicing horizontally like this gives the integral of $s$.`], { data: { c, b } }); }
    const a = nonzero(r, -5, 6), b = nonzero(r, -5, 6), p = int(r, 0, 5), u = int(r, 0, 8), P = p + int(r, 2, 7), U = u + int(r, 2, 7), over = Math.min(P, U) - Math.max(p, u); if (over < 1 || a === b || (P - p === over && U - u === over)) return null; const x = a * a * (P - p) + b * b * (U - u) + 2 * a * b * over, co = (k, first) => `${k < 0 ? '-' : first ? '' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}`;
    return num(`Let $s = ${co(a, 1)}\\mathbf 1_{[${p}, ${P})} ${co(b)}\\mathbf 1_{[${u}, ${U})}$, where $\\mathbf 1_A$ is 1 on $A$ and 0 elsewhere. What is the Lebesgue integral of $s^2$ over the whole line?`, x, [`On the overlap, of length ${over}, $s = ${a + b}$, so $s^2 = ${(a + b) ** 2}$.`, `Elsewhere $s^2 = ${a * a}$ on length ${P - p - over} and $s^2 = ${b * b}$ on length ${U - u - over}.`, `$${(a + b) ** 2} \\times ${over} + ${a * a} \\times ${P - p - over} + ${b * b} \\times ${U - u - over} = ${x}$`], { data: { a, b, p, P, u, U } });
  }],
  [1800, 105],
];
const swapProof = [
  [2050, 130, (r) => {
    const a = int(r, 2, 14), b = int(r, 1, 12), k = int(r, 1, 3), X = k === 1 ? 'x' : `x^${k}`;
    return flawed(r, { claim: `Let $f_n(x) = ${b === 1 ? '' : b}e^{-${a}x}\\cos(${X}/n)$ for $x > 0$. As $n$ grows, $\\int f_n$ tends to $${T(Q(b, a))}$`, lines: [`Each $f_n$ is continuous, so it is measurable.`, `For each fixed $x$, $${X}/n \\to 0$, so $f_n(x) \\to ${b === 1 ? '' : b}e^{-${a}x}$.`, `$|f_n(x)| \\le ${b === 1 ? '' : b}e^{-${a}x}$ for all $n$ and $x$, and this bound has a finite integral.`, `By dominated convergence $\\lim \\int f_n = \\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}\\,dx$.`, `That integral is $${T(Q(b, a))}$.`],
      faults: [
        { at: 1, lines: [`$${X}/n \\to 0$ uniformly in $x$, so $f_n \\to ${b === 1 ? '' : b}e^{-${a}x}$ pointwise.`], clash: 1, why: 'The convergence is only pointwise: some x always make the argument large.' },
        { at: 2, lines: [`$|f_n(x)| \\le ${b}$ for all $n$ and $x$, and this constant bound is integrable on $(0, \\infty)$.`], why: 'A positive constant has an infinite integral over a half-line, so it cannot dominate.' },
        { at: 2, lines: [`$f_n(x)$ increases with $n$ for every $x$, since $\\cos(${X}/n)$ increases to 1.`, `By monotone convergence $\\lim \\int f_n = \\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}\\,dx$.`], why: 'The sequence is not monotone: the cosine still swings while its argument is large.' },
        { at: 3, lines: [`Pointwise convergence on its own gives $\\lim \\int f_n = \\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}\\,dx$, whether or not there is a bound.`], clash: 1, why: 'Pointwise convergence alone is not enough for the swap: mass can escape.' },
      ], decoys: ['The limit function is not measurable, although each $f_n$ is, so its integral has no meaning.', 'The integral of the limit is infinite, so there is no number to converge to.', 'Each f must be non-negative for its integral to exist.', 'A dominating function must itself be a member of the sequence.'], steps: [`$|\\cos| \\le 1$ gives the bound, and $\\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}dx = ${T(Q(b, a))}$.`], data: { t: 'dct', a, b, k } });
  }],
];

const partition = [
  [1600, 85],
  [1850, 110, (r) => {
    const w = split(r, 10, 3), m = [int(r, -5, 9), int(r, -5, 9), int(r, -5, 9)], s = [int(r, 1, 6), int(r, 1, 6), int(r, 1, 6)], E = (f) => [0, 1, 2].reduce((t, i) => t + w[i] * f(i), 0) / 10, mean = E((i) => m[i]), between = E((i) => m[i] ** 2) - mean ** 2, within = E((i) => s[i] ** 2), kind = int(r, 0, 2); if (new Set(m).size < 3) return null;
    const [ask, x, how] = [['the smallest possible value of $E[(X - Z)^2]$ over all $\\mathcal G$-measurable $Z$', within, 'The best Z is $E[X \\mid \\mathcal G]$, and what is left over is the average variance inside the cells.'], ['$\\operatorname{Var}(E[X \\mid \\mathcal G])$', between, 'This is the variance of the cell means alone.'], ['$\\operatorname{Var}(X)$', within + between, 'By Pythagoras the two parts are orthogonal, so they add.']][kind];
    return num(`$\\mathcal G$ is generated by a partition into three cells. The table gives each cell's probability and the mean and standard deviation of X within it. What is ${ask}?`, x, [how, `Between: mean of X is ${tidy(mean)}, and the cell means vary about it by ${tidy(between)}.`, `Within: $${[0, 1, 2].map((i) => `${w[i] / 10} \\times ${s[i] ** 2}`).join(' + ')} = ${tidy(within)}$`, `Answer: ${tidy(x)}`], { show: { table: { head: ['probability', 'mean of X', 'sd of X'], rows: [0, 1, 2].map((i) => [w[i] / 10, m[i], s[i]]) } }, data: { kind } });
  }],
];
const doob = [
  [1700, 85],
  [2050, 120, (r) => {
    const k = int(r, 0, 3), l = int(r, 0, 3), ratio = r() < 0.5, c = int(r, 1, 9), extra = int(r, 0, 9), pw = k + l + (ratio ? 1 : 0), m1 = Q(pw + 1, pw + 2), x = add(mul(c, m1), extra), f = (n, v) => (n === 0 ? '1' : `${n + 1}${v}${n > 1 ? `^${n}` : ''}`); if (k + l === 0) return null;
    return exact(`X and Y are independent, with densities $${f(k, 'x')}$ and $${f(l, 'y')}$ on $(0, 1)$. Condition on the event $X = Y$, understood as the limit of $${ratio ? '|Y/X - 1| < \\varepsilon' : '|Y - X| < \\varepsilon'}$ as $\\varepsilon \\to 0$. What is the conditional mean of $${c === 1 ? '' : c}X${extra ? ` + ${extra}` : ''}$?`, x, [`Given $X = x$, Y must fall in a window of width about $${ratio ? '2\\varepsilon x' : '2\\varepsilon'}$ around $x$, where its density is $${f(l, 'x')}$.`, `So X gets density proportional to $x^{${k}} \\cdot x^{${l}}${ratio ? ' \\cdot x' : ''}$ on $(0, 1)$, with mean $${T(m1)}$.`, `$${T(x)}$. The other natural limit gives a different answer: an event of probability 0 has no conditional law of its own.`], { data: { k, l, ratio, c, extra } });
  }],
];

const sums = [
  [1500, 75, (r) => {
    const d = int(r, 2, 8), x = Q(int(r, 1, d - 1), d), a = int(r, 0, 7), b = int(r, 1, 7), m = int(r, 1, 3), y = val(x) > 0.8 ? null : sub(add(div(a, sub(1, x)), div(mul(b, x), pow(sub(1, x), 2))), sum(range(0, m - 1).map((k) => mul(a + b * k, pow(x, k))))); if (!y) return null;
    return exact(`What is $\\displaystyle\\sum_{k=${m}}^{\\infty} ${a ? `(${a} + ` : ''}${b === 1 ? '' : b}k${a ? ')' : ''}\\left(${T(x)}\\right)^k$?`, y, [`From $k = 0$: $\\sum r^k = \\frac{1}{1 - r}$ and $\\sum k r^k = \\frac{r}{(1 - r)^2}$, here $${T(div(1, sub(1, x)))}$ and $${T(div(x, pow(sub(1, x), 2)))}$.`, `So the full sum is $${T(add(div(a, sub(1, x)), div(mul(b, x), pow(sub(1, x), 2))))}$.`, `Take off the terms before $k = ${m}$: $${T(sum(range(0, m - 1).map((k) => mul(a + b * k, pow(x, k)))))}$. That leaves $${T(y)}$.`], { data: { x: val(x), a, b, m } });
  }],
  [1750, 95],
];

const integrals = [
  [1550, 80, (r) => {
    const a = int(r, 1, 8), k = int(r, 0, 5), n = int(r, 2, 7), kind = pick(r, [0, 0, 0, 0, 1, 2, 2]), b = int(r, 1, 6);
    if (kind === 0) { const c = int(r, 1, 5), m = int(r, 0, 3), x = add(Q(b * fact(k + 1), a ** (k + 2)), Q(c * fact(m), a ** (m + 1))); if (m === k + 1) return null; const t = (co, p) => `${co === 1 && p ? '' : co}${p ? `x${p > 1 ? `^${p}` : ''}` : ''}`; return exact(`What is $\\displaystyle\\int_0^{\\infty} (${t(b, k + 1)} + ${t(c, m)})e^{-${a === 1 ? '' : a}x}\\,dx$?`, x, [`By parts, or from the gamma density: $\\int_0^\\infty x^p e^{-ax}\\,dx = \\dfrac{p!}{a^{p+1}}$`, `Pieces: $${T(Q(b * fact(k + 1), a ** (k + 2)))}$ and $${T(Q(c * fact(m), a ** (m + 1)))}$`, `$${T(x)}$`], { data: { b, p: k + 1, c, m, a } }); }
    if (kind === 1) { const p = Q(int(r, 5, 60), pick(r, [2, 3, 4, 5, 6, 7])); if (val(p) - 1 <= 0 || p[1] === 1) return null; const th = sub(p, 1); return exact(`X has density $c\\,x^{-${T(p)}}$ for $x > 1$. The moments $E[X^s]$ are finite only for $s$ below some limit. What is that limit?`, th, [`$E[X^s] = c\\int_1^\\infty x^{s - ${T(p)}}\\,dx$`, 'A power integrates to a finite value at infinity only when its exponent is below $-1$.', `$s - ${T(p)} < -1$, so $s < ${T(th)}$.`], { data: { p: val(p) } }); }
    const h = int(r, 1, 12), m = int(r, -9, 9), v = pick(r, [[1, 2], [1, 1], [2, 1], [1, 8], [9, 2], [1, 18], [8, 1], [3, 2], [5, 2], [3, 1], [4, 1], [5, 1]]); if (!m) return null; const al = div(1, mul(2, v)); const bb = mul(2, al, m), x = v; return exact(`X has density proportional to $e^{-${T(al)}x^2 ${bb[0] < 0 ? '-' : '+'} ${T(Q(Math.abs(bb[0]), bb[1]))}x}$ on the whole line. What is $E[X^2]$?`, add(v, m * m), [`Complete the square: the exponent is $-${T(al)}(x ${m < 0 ? '+' : '-'} ${Math.abs(m)})^2$ plus a constant.`, `That is a normal with mean ${m} and variance $\\frac{1}{2 \\cdot ${T(al)}} = ${T(v)}$.`, `$E[X^2] = ${T(v)} + (${m})^2 = ${T(add(v, m * m))}$`], { data: { al: val(al), bb: val(bb) } });
  }], [1650, 80], [1800, 130],
];
const forms = [
  [1700, 90, (r) => {
    const v = [int(r, 1, 12), int(r, 1, 12), int(r, 1, 12)], a = nonzero(r, -4, 5), b = nonzero(r, -4, 5), det = v[0] * v[1] - a * a, rest = v[2] * v[0] - b * b; if (det <= 0 || rest <= 0) return null; const disc = det * rest, rt = Math.sqrt(disc); if (!Number.isInteger(rt)) return null; const lo = Q(a * b - rt, v[0]), hi = Q(a * b + rt, v[0]); if ([lo, hi].some((x) => Math.abs(val(x) * 1000 - Math.round(val(x) * 1000)) > 1e-7)) return null;
    return nums(`$${texMatrix([[v[0], a, b], [a, v[1], 'c'], [b, 'c', v[2]]])}$ is to be a covariance matrix. What are the smallest and largest values of $c$ that allow it?`, [['Smallest', val(lo)], ['Largest', val(hi)]], ['It must be positive semidefinite: no combination may have negative variance.', `Take out the first variable. What is left has variances $${v[1]} - \\frac{${a * a}}{${v[0]}} = ${T(Q(det, v[0]))}$ and $${v[2]} - \\frac{${b * b}}{${v[0]}} = ${T(Q(rest, v[0]))}$, and covariance $c - ${val(Q(a * b, v[0])) < 0 ? `\\left(${T(Q(a * b, v[0]))}\\right)` : T(Q(a * b, v[0]))}$.`, `So $\\left(c ${a * b < 0 ? '+' : '-'} ${T(Q(Math.abs(a * b), v[0]))}\\right)^2 \\le ${T(mul(Q(det, v[0]), Q(rest, v[0])))}$, which gives ${tidy(val(lo))} to ${tidy(val(hi))}.`], { data: { v, a, b } });
  }],
  [1850, 110],
];

// ---------- The chapters.
// The lesson that shows the idea behind each skill. A name here wins over one written beside the skill itself.
const LESSONS = {
  '1': 'fair-shares', '1.1': 'at-least-one', '1.3': 'equally-likely', '1.4': 'interpretations dutch-book coherent-prices', '2': 'stars-bars', '2.3': 'committees', '2.4': 'arrangements card-hands', '2.5': 'sampling-table', '2.6': 'counting-proofs',
  '3': 'inclusion-exclusion event-algebra probability-bounds', '3.2': 'countable-additivity', '3.3': 'event-language', '3.4': 'three-rules axiom-consequences', '4': 'conditioning', '4.8': 'conditional-arguments', '4.1': 'monty-hall', '4.2': 'independence', '4.3': 'total-probability conditional-rules tree-backwards', '4.6': 'explaining-away',
  '5': 'bayes', '5.2': 'hidden-coin bayes-derivations evidence-process', '5.3': 'bayes-names', '6.1': 'function-of-rv', '6.2': 'reading-cdf', '6.3': 'indicator-algebra', '6.4': 'two-envelopes', '6.5': 'cdf-or-not', '7': 'poisson-counts discrete-links', '7.3': 'which-model hear-the-story', '7.4': 'pinned-trial', '7.5': 'mean-variance-clues', '7.6': 'peak-value',
  '8.1': 'indicators', '8.2': 'mean-by-integral', '8.7': 'waiting-sums', '8.4': 'average-of-function', '9': 'variance', '9.2': 'price-of-precision', '9.4': 'spread-rules standard-units', '9.5': 'higher-moments skew-and-tails', '10': 'densities', '10.2': 'quantiles percentile-ranks', '10.4': 'uniform-variables', '11': 'exponentials', '11.6': 'waits-that-age', '11.4': 'gamma-beta belief-in-a-share', '11.5': 'stacked-waits family-links',
  '12': 'normal-combinations', '12.6': 'normal-table', '12.3': 'sums-of-bells', '12.4': 'bell-geometry', '12.5': 'round-hill', '13': 'mixed-pairs', '13.1': 'joint-tables', '13.3': 'joint-densities', '14': 'covariance', '14.1': 'correlation correlation-of-data', '14.3': 'covariance-rules covariance-matrix', '14.4': 'zero-but-dependent',
  '15': 'total-variance random-parameters', '15.4': 'known-and-unknown', '15.3': 'first-step', '16': 'change-of-variable', '16.1': 'order-statistics', '16.3': 'moved-probability', '16.4': 'multiplied-noise', '16.5': 'jacobian', '16.6': 'sorted-samples', '17': 'convolution', '17.2': 'closure stay-in-the-family', '18': 'branching', '18.3': 'pgf coat-rack', '18.4': 'mgf fingerprints',
  '19': 'markov-chebyshev tail-proof', '19.1': 'chernoff-hoeffding', '19.3': 'chebyshev-sharp what-a-mean-forbids', '20': 'lln-rate', '28.1': 'long-run-growth', '21.2': 'berry-esseen', '21.5': 'planning-with-the-bell', '21.3': 'clt', '22.2': 'delta-slutsky', '22.3': 'limits-through-functions', '22.4': 'modes how-it-converges', '23': 'chain-steps', '23.1': 'chain-structure', '23.3': 'what-to-remember', '23.4': 'visits-and-returns',
  '24': 'mixing', '24.3': 'stationary', '24.5': 'flows-in-balance', '25': 'thinning', '25.3': 'poisson-process', '25.4': 'mix-and-split', '26': 'reflection', '26.2': 'gamblers-ruin', '26.5': 'stakes-and-edges', '26.3': 'where-the-walk-is', '27': 'queues', '27.3': 'generators rates-and-stays', '27.4': 'near-full-load', '28': 'optional-stopping', '28.2': 'where-it-settles', '28.6': 'compensators', '28.7': 'when-to-stop', '28.5': 'beat-a-fair-game', '29.5': 'bridge-ito', '29.6': 'touching-a-level', '29.8': 'the-extra-term', '29.3': 'brownian',
  '30': 'likelihood', '30.6': 'best-explanation', '30.10': 'fisher', '30.4': 'information-kept', '31.3': 'worth-of-a-prior', '31.4': 'conjugate updating-a-belief', '32': 'what-coverage-promises', '32.1': 'testing', '32.6': 'built-to-detect', '32.3': 'evidence-against-chance', '32.4': 'intervals', '33': 'entropy', '33.3': 'divergence', '33.4': 'surprise-in-bits', '34': 'naive-bayes', '34.2': 'ml-estimation', '34.3': 'honest-probabilities', '34.7': 'hidden-groups',
  '35': 'monte-carlo', '35.1': 'spending-draws', '35.3': 'sampling-methods', '36': 'measure-zero', '36.1': 'sigma-algebras', '36.3': 'mixed-laws', '36.6': 'sizes-and-limits', '37': 'lebesgue-integral', '37.7': 'limit-swap', '38': 'doob', '38.1': 'given-sigma-algebra best-allowed-guess', '38.4': 'conditions-with-care', '39.1': 'sum-identities', '39.4': 'bending-sums', '39.11': 'count-it-twice',
  '40': 'key-integrals', '40.2': 'covariance-matrices', '40.9': 'calculus-at-work', '40.13': 'matrices-at-work',
};
const LESSON_OF = Object.fromEntries(Object.entries(LESSONS).flatMap(([lesson, ids]) => ids.split(' ').map((id) => [id, lesson])));
/** Names the lesson, and fills in the levels that have no maker of their own from the think files. */
const tied = (s) => ({ ...s, lesson: LESSON_OF[s.id] ?? s.lesson, rungs: [...s.rungs.map(([rating, secs, make], k) => [rating, secs, widen(`${s.id}#${k}`, make ?? neat(THINK[s.id][k]))]), ...(BACK[s.id] ?? [])].sort((a, b) => a[0] - b[0]) });
const C = (n, title, ...skills) => ({ n, title, skills: [...skills, ...(MORE[n] ?? [])].map(tied) });
export default {
  id: 'probability-book', name: 'Probability', chapters: [
    C(1, 'What Probability Really Is', S('at-least-one', 'At least one', atLeastOne), S('fair-shares', 'Problem of points', points), S('dutch-book', 'Sure profits', dutch)),
    C(2, 'Counting and Combinatorics', S('arrangements', 'Arrangements', arrangements), S('stars-bars', 'Stars and bars', starsBars), S('committees', 'Choosing groups', committees), S('inclusion-exclusion', 'Inclusion and exclusion', incExc)),
    C(3, 'Sample Spaces, Events, and the Axioms', S('event-algebra', 'Event algebra', venn), S('probability-bounds', 'How far apart events can be', bounds), S('countable-additivity', 'Union bounds and infinite unions', countable)),
    C(4, 'Conditional Probability and Independence', S('conditioning', 'Shrinking the universe', conditionDice), S('total-probability', 'Total probability', urns), S('independence', 'Independence', independence)),
    C(5, 'Bayes’ Theorem', S('bayes', 'Bayes’ rule', bayes), S('monty-hall', 'Biased and forgetful hosts', monty), S('hidden-coin', 'Predicting after evidence', hiddenCoin)),
    C(6, 'Random Variables', S('reading-cdf', 'Distribution functions and extremes', cdf), S('function-of-rv', 'The distribution of a function', pmfOf)),
    C(7, 'Discrete Distributions', S('which-model', 'Naming the model', model), S('discrete-links', 'Ratios and conditioning', ratios), S('poisson-counts', 'Poisson counts', poisson)),
    C(8, 'Expectation', S('indicators', 'Indicators', indicators), S('waiting-sums', 'Tail sums and collecting', tailSum)),
    C(9, 'Variance and Moments', S('variance', 'Variance', varianceOf), S('higher-moments', 'Third and fourth moments', moments)),
    C(10, 'Continuous Random Variables', S('densities', 'Working with a density', density), S('quantiles', 'Quantiles and inverse sampling', quantile)),
    C(11, 'The Major Continuous Distributions', S('exponentials', 'Exponential races', exponential), S('gamma-beta', 'Gamma and beta', gammaBeta)),
    C(12, 'The Normal Distribution', S('normal-table', 'Normal probabilities', normal), S('normal-combinations', 'Combining and conditioning normals', normalSums)),
    C(13, 'Joint Distributions', S('joint-tables', 'Joint tables', jointTable), S('joint-densities', 'Joint densities', joint)),
    C(14, 'Covariance and Correlation', S('covariance', 'Covariance', covariance), S('correlation', 'Correlation', correlation)),
    C(15, 'Conditional Expectation', S('total-variance', 'Random sums and total variance', tower), S('first-step', 'First-step analysis', firstStep)),
    C(16, 'Transformations of Random Variables', S('change-of-variable', 'Change of variable', changeOf), S('jacobian', 'Two variables at once', jacobian), S('order-statistics', 'Order statistics', orderStats)),
    C(17, 'Sums and Convolutions', S('convolution', 'Convolution', convolution), S('closure', 'Families closed under adding', closure)),
    C(18, 'Generating Functions', S('pgf', 'Probability generating functions', pgf), S('mgf', 'Moment generating functions', mgf), S('branching', 'Branching and extinction', branching)),
    C(19, 'Inequalities and Concentration', S('markov-chebyshev', 'Markov and Chebyshev', tails), S('chernoff-hoeffding', 'Exponential bounds', expBounds), S('tail-proof', 'Proving a tail bound', boundProof)),
    C(20, 'The Laws of Large Numbers', S('lln-rate', 'How averages settle', sampleSize), S('long-run-growth', 'Typical against average growth', longRun)),
    C(21, 'The Central Limit Theorem', S('clt', 'Normal approximation', clt), S('berry-esseen', 'How good is it?', berry)),
    C(22, 'Modes of Convergence', S('modes', 'Which kind of convergence?', modes), S('delta-slutsky', 'Delta method and Slutsky', delta)),
    C(23, 'Markov Chains', S('chain-steps', 'Several steps ahead', steps), S('chain-structure', 'Classes and periods', structure)),
    C(24, 'Markov Chains: Steady States and Mixing', S('stationary', 'Stationary distributions', stationaryQ), S('mixing', 'Metropolis and mixing', mixing)),
    C(25, 'Poisson Processes', S('poisson-process', 'Counts and arrival times', process), S('thinning', 'Merging, thinning, totals', thinning)),
    C(26, 'Random Walks', S('reflection', 'Reflection and ballots', reflection), S('gamblers-ruin', 'Gambler’s ruin', ruin)),
    C(27, 'Continuous-Time Markov Chains and Queues', S('generators', 'Generators', jumpRates), S('queues', 'Queues', queue)),
    C(28, 'Martingales', S('compensators', 'Making a martingale', compensator), S('optional-stopping', 'Optional stopping', stopping)),
    C(29, 'Brownian Motion', S('brownian', 'Brownian motion', brownian), S('bridge-ito', 'Bridges and Itô’s formula', bridgeIto)),
    C(30, 'Statistical Estimation', S('likelihood', 'Estimators and their error', likelihood), S('fisher', 'The Cramér-Rao bound', fisher)),
    C(31, 'Bayesian Inference', S('conjugate', 'Conjugate priors', conjugate)),
    C(32, 'Confidence Intervals and Hypothesis Testing', S('intervals', 'Confidence intervals', intervals), S('testing', 'Tests and power', testing)),
    C(33, 'Information Theory', S('entropy', 'Entropy and codes', entropy), S('divergence', 'Divergence and mutual information', divergence)),
    C(34, 'Probability in Machine Learning', S('naive-bayes', 'Naive Bayes', naive), S('ml-estimation', 'Odds, ridge and EM', learning)),
    C(35, 'Monte Carlo Methods', S('monte-carlo', 'Monte Carlo error', monte), S('sampling-methods', 'Rejection, weights, antithetics', sampling)),
    C(36, 'Measure-Theoretic Probability', S('sigma-algebras', 'σ-algebras', sigma), S('mixed-laws', 'Mixed distributions', mixedLaw), S('measure-zero', 'Lebesgue measure', nullSets)),
    C(37, 'The Lebesgue Integral', S('lebesgue-integral', 'Integrals and limits', lebesgue), S('limit-swap', 'Swapping limit and integral', swapProof)),
    C(38, 'Conditional Expectation, Rigorously', S('given-sigma-algebra', 'Given a σ-algebra', partition), S('doob', 'Symmetry, Doob, null events', doob)),
    C(39, 'Appendix: Sets, Sums, and Combinatorial Identities', S('sum-identities', 'Sums and identities', sums)),
    C(40, 'Appendix: Calculus and Linear Algebra', S('key-integrals', 'Integrals to know', integrals), S('covariance-matrices', 'Covariance matrices', forms)),
  ],
};
