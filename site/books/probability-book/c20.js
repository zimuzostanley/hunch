// Chapter 20, second pass: what precision costs, dilution and drift, and the step from "close each time" to "close for good".
import { int, pick, sample, round } from '../kit.js';
import { Q, T, val, add, mul, sub, tidy, num, dp, nums, exact, claims, truths, proof, faulty, S, plural } from './tools.js';

const price = [
  [1250, 90],
  [1450, 110, (r) => {
    const w = int(r, 1, 12), a = int(r, -5, 9), kind = pick(r, ['uni', 'exp', 'die']), n = pick(r, [12, 27, 48, 75, 108, 192, 300, 1200, 100, 400, 900]), k = pick(r, [4, 9, 25]), [say, m, v] = kind === 'uni' ? [`uniform on $(${a}, ${a + w})$`, Q(2 * a + w, 2), Q(w * w, 12)] : kind === 'exp' ? [`exponential with mean ${w}`, Q(w), Q(w * w)] : [`the score of a fair die with ${w + 3} faces`, Q(w + 4, 2), Q((w + 3) ** 2 - 1, 12)], va = mul(v, Q(1, n)), sa = round(Math.sqrt(val(va)), 4), eps = tidy(round(sa * pick(r, [2, 3, 5]), 2)); if (!(eps > sa)) return null;
    return claims(r, `$X_1, X_2, \\dots$ are independent, each ${say}. $A$ is the average of the first ${n}. Which statements are true?`, [
      ['mean', (x) => `The mean of $A$ is $${x}$`, m, [mul(m, 2), add(m, 1), mul(m, Q(1, 2))].filter((x) => val(x) !== val(m)), 'Averaging leaves the mean where it was.'],
      ['var', (x) => `The variance of $A$ is $${x}$`, va, [v, mul(v, n), mul(va, Q(1, n))], `$${T(v)} \\div ${n}$, because the variances of independent terms add.`],
      ['sd', (x) => `The standard deviation of $A$ is about ${x}`, sa, [round(Math.sqrt(val(v)) / n, 4), round(Math.sqrt(val(v)), 4)], 'Take the root of the variance.'],
      ['cheb', (x) => `Chebyshev’s inequality gives $P(|A - \\mu| \\ge ${eps}) \\le ${x}$, to 3 decimals`, round(val(va) / eps ** 2, 3), [round(sa / eps, 3), round(val(va) / eps, 3)], `$\\frac{${round(val(va), 5)}}{${eps}^2}$`],
      ['tot', (x) => `The sum of ${k * n} terms has ${x} times the standard deviation of the sum of ${n}`, Math.sqrt(k), [k, `$\\frac{1}{${Math.sqrt(k)}}$`], 'The spread of a sum grows like $\\sqrt n$, though that of an average shrinks.'],
      ['more', `The next term is likelier to fall on the side that pulls $A$ back to $\\mu$`, false, 'It is independent of the past.'],
    ], { data: { kind, a, w, n, k, eps } });
  }],
];

const drift = [
  [1400, 110, (r) => {
    const k = int(r, 2, 15) * 2, h = pick(r, [0, k, int(r, 0, k)]), more = 10 * int(r, 2, 50), n = k + more, g = h - k / 2, E = h + more / 2; if (Math.abs(g) < 2) return null; const side = g > 0 ? 'heads' : 'tails', ex = Math.abs(g);
    return claims(r, `A fair coin is tossed ${k} times and gives ${plural(h, 'head')}. It is then tossed ${more} more times. Given that start, which statements are true?`, [
      ['next', `The next toss is ${side === 'heads' ? 'tails' : 'heads'} with probability more than $\\frac12$`, false, 'The coin has no memory, so it is exactly $\\frac12$.'],
      ['heads', (v) => `The expected number of heads after all ${n} tosses is ${v}`, E, [n / 2, tidy((h / k) * n)], `$${h} + \\frac{${more}}{2} = ${E}$`],
      ['sur', (v) => `The number of ${side} is expected to end ${v} above half`, ex, [ex + more / 2, tidy(round((ex * k) / n, 2))], `The later tosses add ${more / 2} of each on average. The early surplus of ${ex} is not paid back.`],
      ['share', (v) => `The expected share of heads is ${v} at the end, to 4 decimals`, round(E / n, 4), [0.5, round(h / k, 4)], `$\\frac{${E}}{${n}}$: the surplus of ${ex} is diluted, from ${k} tosses to ${n}.`],
      ['typ', (v) => `The later ${more} tosses alone typically stray from ${more / 2} heads by about ${v}, one standard deviation`, round(Math.sqrt(more) / 2, 1), [round(Math.sqrt(more), 1), round(more / 4, 1)], `$\\sqrt{${more} \\times \\frac14} \\approx ${round(Math.sqrt(more) / 2, 1)}$`],
      ['zero', `As the tossing goes on for ever, heads minus tails tends to 0`, false, 'Only the share settles. The difference itself wanders off, typically by about $\\sqrt n$.'],
    ], { data: { k, h, more } });
  }],
  [1650, 110, (r) => {
    const m = int(r, 1, 12) / 100, s = int(r, 5, 40) / 10, z = pick(r, [1, 2, 3]), x = ((z * s) / m) ** 2, n = 100 * int(r, 1, 400), kind = pick(r, ['when', 'when', 'odds']), what = pick(r, ['bet on a roulette wheel', 'spin of a slot machine', 'hand of cards', 'ticket']);
    if (kind === 'when') { if (Math.abs(x - Math.round(x)) < 0.02 && Math.abs(x - Math.round(x)) > 1e-7) return null; return num(`Each £1 ${what} has mean loss £${m} and standard deviation £${s}, independently. After how many does the expected loss first reach ${z === 1 ? 'one standard deviation' : `${z} standard deviations`} of the total?`, Math.ceil(x - 1e-7), [`After $n$ the expected loss is $${m}n$, and the standard deviation is $${s}\\sqrt n$.`, `$${m}n \\ge ${z === 1 ? '' : `${z} \\times `}${s}\\sqrt n$ means $\\sqrt n \\ge ${tidy(round((z * s) / m, 3))}$.`, `$n \\ge ${tidy(round(x, 2))}$. Before that luck can hide the edge. After it the edge wins, as $n$ outgrows $\\sqrt n$.`], { near: Math.max(1, x / 1000), data: { kind, m, s, z } }); }
    return nums(`Each £1 ${what} has mean loss £${m} and standard deviation £${s}, independently. After ${n} of them, what are the expected loss and its standard deviation, in pounds?`, [['Expected loss', tidy(m * n)], ['Standard deviation', s * Math.sqrt(n), Math.max(0.05, 0.002 * s * Math.sqrt(n))]], [`The mean grows with $n$: $${m} \\times ${n} = ${tidy(m * n)}$.`, `The spread grows with $\\sqrt n$: $${s}\\sqrt{${n}} \\approx ${round(s * Math.sqrt(n), 2)}$.`, `The loss is about ${round((m * Math.sqrt(n)) / s, 2)} standard deviations from 0. That number grows like $\\sqrt n$.`], { data: { kind, m, s, n } });
  }],
];

const pw = (m, b) => { const x = m ? `n + ${m}` : 'n'; return `\\frac{1}{${b === 0.5 ? `\\sqrt{${x}}` : b === 1 ? x : m ? `(${x})^{${b}}` : `n^{${b}}`}}`; };
const settle = [
  [1600, 110, (r) => {
    const make = () => { const k = pick(r, ['pow', 'pow', 'pow', 'geo', 'rep', 'log']), b = pick(r, [0.5, 0.8, 0.9, 1, 1, 1.1, 1.2, 1.5, 2, 3]), h = int(r, 0, 9), q = int(r, 1, 9) / 10, m = int(r, 1, 9); if (k === 'geo') return [`$${q}^n$`, true, `A geometric series: the sum is $${T(Q(Math.round(q * 10), 10 - Math.round(q * 10)))}$.`, { k, q }]; if (k === 'log') return [`$\\frac{1}{n + ${m}}$`, false, 'It behaves like $\\frac1n$, whose sum is infinite.', { k: 'shift', m }]; if (k === 'rep') return [`$\\frac{1}{n(n + ${m})}$`, true, 'It is smaller than $\\frac{1}{n^2}$, whose sum is finite.', { k, m }]; return [`$${pw(h, b)}$`, b > 1, b > 1 ? `The sum of $${pw(h, b)}$ is finite, as the power is above 1.` : `The sum of $${pw(h, b)}$ is infinite, as the power is not above 1.`, { k, b, h }]; };
    const it = [make(), make(), make(), make()]; if (new Set(it.map((x) => x[0])).size < 4 || new Set(it.map((x) => x[1])).size < 2) return null;
    return truths(r, 'An alarm sounds falsely on night $n$ with probability $p_n$, independently of other nights. For which $p_n$ is it certain, with probability 1, that after some night it never sounds falsely again?', it.map((x) => x.slice(0, 3)), { head: 'Chance on night n', yes: 'does', no: 'does not', end: 'Every one of these tends to 0. What decides is whether the sum is finite (Borel-Cantelli).', data: { it: it.map((x) => x[3]) } });
  }],
  [1700, 120, (r) => {
    const a = pick(r, [0.5, 0.8, 1, 1.2, 1.5, 2, 3]), c = int(r, 1, 19) / 10, L = int(r, 1, 6), g = int(r, 1, 9), it = sample(r, [
      [`$P(X > x) = ${a === 1 ? '\\frac1x' : `x^{-${a}}`}$ for $x \\ge 1$`, a > 1, `The area under the tail, $\\int_1^\\infty x^{-${a}}\\,dx$, is ${a > 1 ? 'finite, so the mean exists' : 'infinite, so there is no finite mean'}.`, { k: 'tail', a }],
      [`$X = U^{-${c}}$, with $U$ uniform on $(0, 1)$`, c < 1, `$E[X] = \\int_0^1 u^{-${c}}\\,du$ is ${c < 1 ? `$${T(Q(10, 10 - Math.round(c * 10)))}$` : 'infinite'}.`, { k: 'u', c }], ['$X$ is standard Cauchy', false, 'The average of $n$ Cauchy values has the same distribution as one of them.', { k: 'cauchy' }],
      [`$X = e^{${g === 1 ? '' : g}E}$, with $E$ exponential of rate ${L}`, g < L, `$E[X] = \\int ${L}e^{(${g} - ${L})x}\\,dx$ over $x > 0$, which is ${g < L ? 'finite' : 'infinite'}.`, { k: 'exp', g, L }], [`$X = \\sqrt{|C|}$, with $C$ standard Cauchy`, true, 'The root tames the tail: $\\sqrt x \\cdot \\frac{1}{1 + x^2}$ has a finite integral.', { k: 'root' }],
      [`$X = ${2 ** 1}^N$, with $N$ the tosses until a first head, at chance $${T(Q(g, 10))}$`, g > 5, `$E[X] = \\sum 2^n(${tidy(1 - g / 10)})^{n-1} \\times ${g / 10}$, which is ${g > 5 ? 'finite' : 'infinite'}.`, { k: 'pete', p: g / 10 }], [`$X$ is Poisson with mean ${100 * L}`, true, `The mean is ${100 * L}.`, { k: 'poi', l: L }],
    ], 4); if (new Set(it.map((x) => x[1])).size < 2) return null;
    return truths(r, 'You average independent copies of $X$ for ever. In which cases does the average settle on a finite number, with probability 1?', it.map((x) => x.slice(0, 3)), { head: 'Variable', yes: 'settles', no: 'does not', end: 'The strong law needs a finite mean, and nothing else.', data: { it: it.map((x) => x[3]) } });
  }],
  [1800, 130, (r) => {
    const n = int(r, 2, 40), kind = pick(r, ['three', 'given', 'given']), c = int(r, 1, 4), p = pick(r, [Q(1, 2), Q(1, 3), Q(1, 4), Q(2, 5), Q(1, 5), Q(1, 10)]), v = kind === 'three' ? mul(2 * c * c, mul(p, Q(1, 1))) : Q(int(r, 1, 9)), K = kind === 'three' ? mul(2 * c ** 4, p) : Q(val(v) ** 2 + int(r, 1, 40)), S4 = add(mul(n, K), mul(3 * n * (n - 1), mul(v, v))); if (kind === 'three' && val(p) > 0.5) return null;
    const pre = kind === 'three' ? `Each step is $${c}$ or $-${c}$, with probability $${T(p)}$ each${val(p) === 0.5 ? '' : ', and otherwise 0'}. Steps are independent.` : `$Y_1, Y_2, \\dots$ are independent copies of a variable with mean 0, mean square ${T(v)} and mean fourth power ${T(K)}.`;
    return exact(`${pre} What is the mean of the fourth power of the sum of ${n} of them?`, S4, [`Expand the fourth power. A product with some factor on its own, like $Y_1^3Y_2$, has mean 0.`, `Left are ${n} terms $Y_i^4$, each with mean $${T(K)}$, and terms $Y_i^2Y_j^2$.`, `Each pair $\\{i, j\\}$ appears in $\\binom42 = 6$ ways: $3 \\times ${n} \\times ${n - 1} = ${3 * n * (n - 1)}$ terms, each with mean $${T(v)}^2$.`.replace(/\$\\frac(.*?)\^2\$/, '$\\left(\\frac$1\\right)^2$'), `$${n} \\times ${T(K)} + ${3 * n * (n - 1)} \\times ${T(mul(v, v))} = ${T(S4)}$`, 'It grows only like $n^2$, so the fourth moment of the average falls like $\\frac{1}{n^2}$. That has a finite sum.'], { data: { kind, n, c, p: val(p), v: val(v), K: val(K) } }, 1e9);
  }],
  [1950, 160, (r) => {
    const m = int(r, -20, 40), v = int(r, 1, 12), K = v * v + int(r, 1, 60), C = K + 3 * v * v; if (!m) return null; const M = m < 0 ? `+ ${-m}` : `- ${m}`;
    return proof(`The $X_i$ are independent copies of $X$, with mean ${m}, $E[(X ${M})^2] = ${v}$ and $E[(X ${M})^4] = ${K}$. Then with probability 1 the average $\\bar X_n$ tends to ${m}.`, [
      `Put $Y_i = X_i ${M}$. Expanding, $E[(Y_1 + \\dots + Y_n)^4] = ${K}n + ${3 * v * v === 1 ? '' : 3 * v * v}n(n - 1) \\le ${C}n^2$.`,
      `Divide by $n^4$: $E[(\\bar X_n ${M})^4] \\le \\frac{${C}}{n^2}$.`,
      `By Markov’s inequality, $P(|\\bar X_n ${M}| \\ge \\varepsilon) \\le \\frac{${C}}{\\varepsilon^4n^2}$ for each $\\varepsilon > 0$.`,
      'For fixed $\\varepsilon$ the sum over $n$ is finite. By Borel-Cantelli, with probability 1 only finitely many misses of size $\\varepsilon$ occur.',
      'Do this for $\\varepsilon = 1, \\frac12, \\frac13, \\dots$. Countably many exceptions of probability 0 still have probability 0 together.',
      `Outside them, for every $k$ the average is in the end within $\\frac1k$ of ${m}, which is what the limit means.`,
    ], ['The variance alone would give $\\frac1n$, whose sum is infinite. The fourth moment buys the extra power.'], { data: { m, v, K } });
  }],
  [2050, 160, (r) => {
    const e = int(r, 1, 30) / 100, m = int(r, 1, 400), v = int(r, 1, 40), p = int(r, 50, 950) / 1000, c = int(r, 1, 300) / 10;
    return faulty(r, [
      { bad: 2, claim: `The $X_i$ are independent with mean ${m} and variance ${v}. Then with probability 1 the average is in the end within ${e} of ${m} for good.`, lines: [`By Chebyshev’s inequality, $P(|\\bar X_n - ${m}| \\ge ${e}) \\le \\frac{${v}}{n \\times ${e}^2}$.`, 'So this probability tends to 0.', `So, with probability 1, there is a last $n$ at which the average is ${e} or more away.`, `After that $n$ it stays within ${e} of ${m}.`], why: 'Rare misses can still go on for ever. Independent events of probability $\\frac1n$ do.', fix: 'The claim is true if the $X_i$ share a distribution, but it needs the strong law. Small chances at each $n$ are not enough.' },
      { bad: 2, claim: `A coin with chance ${p} of heads is tossed for ever. $S_n$ is the number of heads. Then with probability 1, $S_n - ${p}n$ tends to 0.`, lines: [`By the strong law, $\\frac{S_n}{n}$ tends to ${p} with probability 1.`, `So $\\frac{S_n - ${p}n}{n}$ tends to 0.`, `Multiply by $n$: $S_n - ${p}n$ tends to 0.`], why: 'Multiplying by $n$, which grows without limit, can undo the convergence.', fix: `$S_n - ${p}n$ has standard deviation $\\sqrt{${tidy(p * (1 - p))}n}$, which grows. Only its share of $n$ shrinks.` },
      { bad: 1, claim: `The $X_i$ are independent with density $\\frac{1}{\\pi(1 + (x - ${c})^2)}$. Then their average tends to ${c}.`, lines: [`The density is symmetric about ${c}.`, `So $E[X_i] = ${c}$.`, `By the strong law the average tends to ${c}, with probability 1.`], why: `The integral of $|x|$ times this density is infinite, so there is no mean.`, fix: `The average of any number of them has this same density. The median ${c} is the thing to estimate.` },
      { bad: -1, claim: `$P(\\bar X_n \\to ${m}) = 1$ if, for each $\\varepsilon > 0$, with probability 1 only finitely many $n$ have $|\\bar X_n - ${m}| \\ge \\varepsilon$.`, lines: ['For $k = 1, 2, 3, \\dots$ let $B_k$ be the event that misses of size $\\frac1k$ go on for ever. Each $P(B_k) = 0$.', 'The union of all $B_k$ has probability at most $0 + 0 + \\dots = 0$.', `Outside it, for each $k$ the average is in the end within $\\frac1k$ of ${m}.`, `Any $\\varepsilon > 0$ exceeds some $\\frac1k$, so the average tends to ${m}.`], steps: ['Using only $\\frac1k$ matters: a union over every real $\\varepsilon$ would be uncountable, and its probability is not controlled.'] },
    ], ['The terms would have to be bounded.', 'The variance of an average does not shrink.', 'The strong law speaks only of coin tosses.'], { data: { e, m, v, p, c } });
  }],
];
void dp; void sub;

export default [
  S('price-of-precision', 'What precision costs', price),
  S('dilution-and-drift', 'Luck, streaks and the edge', drift, '20.2'),
  S('close-for-good', 'From weak to strong', settle, '20.1'),
];
