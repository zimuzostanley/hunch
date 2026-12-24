// Chapter 19, second pass: what a mean forbids, the best of a family of bounds, many guarantees at once, and curves pinned by a mean.
import { int, pick, sample, round } from '../kit.js';
import { Q, T, val, mul, sub, div, tidy, num, dp, nums, exact, claims, truths, proof, faulty, S, cent } from './tools.js';

const sci = (x) => (x >= 0.001 ? String(round(x, 4)) : (() => { const e = Math.floor(Math.log10(x)), m = round(x / 10 ** e, 1); return `${m === 10 ? 1 : m} \\times 10^{${m === 10 ? e + 1 : e}}`; })());

const allowed = [
  [1250, 100],
  [1500, 110, (r) => {
    const m = int(r, 1, 30), a = m + int(r, 1, 40), L = pick(r, [0, 0, int(r, 1, 10), -int(r, 1, 10)]), kind = pick(r, ['var', 'var', 'cheb']);
    if (kind === 'cheb') { const c = int(r, 2, 8), s = int(r, 1, 12), mu = int(r, 5, 60); return nums(`Chebyshev’s inequality says $P(|X - ${mu}| \\ge ${c * s}) \\le \\frac{1}{${c * c}}$ for every $X$ with mean ${mu} and standard deviation ${s}. One such $X$ reaches it exactly, with three values ${mu - c * s}, ${mu} and ${mu + c * s}. What are $P(X = ${mu})$ and $P(X = ${mu + c * s})$? Give 3 decimals if needed.`, [[`$P(X = ${mu})$`, 1 - 1 / c / c, 0.0015], [`$P(X = ${mu + c * s})$`, 1 / (2 * c * c), 0.0015]], [`Put probability $p$ at each end. The variance is $2p \\times ${c * s}^2$, which must be $${s}^2$.`, `So $2p = \\frac{1}{${c * c}}$, and each end has $\\frac{1}{${2 * c * c}}$.`, 'The tail probability is $2p$, exactly the bound. Without more facts Chebyshev cannot be improved.'], { data: { kind, mu, s, c } }); }
    return nums(`$X$ is never below ${L} and has mean ${m + L}. Markov’s inequality on $X ${L < 0 ? '+' : '-'} ${Math.abs(L)}$ gives $P(X \\ge ${a + L}) \\le \\frac{${m}}{${a}}$. One distribution reaches this bound exactly. What are its variance and its probability at ${L}? Give 3 decimals if needed.`.replace('on $X - 0$', 'on $X$'), [['Variance', m * (a - m)], [`$P(X = ${L})$`, val(sub(1, Q(m, a))), 0.0015]], [`No value may be wasted: everything sits at ${L} or exactly at ${a + L}.`, `The mean then needs probability $${T(Q(m, a))}$ at ${a + L}, and $${T(sub(1, Q(m, a)))}$ at ${L}.`, `The variance is $${a}^2 \\times ${T(Q(m, a))} \\times ${T(sub(1, Q(m, a)))} = ${m * (a - m)}$.`, 'So the bound cannot be improved unless you know more, such as a smaller variance.'], { data: { kind, m, a, L } });
  }],
  [1650, 120, (r) => {
    const w = int(r, 1, 12), lo = int(r, -3, 6), eps = tidy((w * int(r, 2, 10)) / 100), al = pick(r, [1, 2, 5, 10]), sd = tidy((w * int(r, 2, 9)) / 20), ch = (sd * sd * 100) / (al * eps * eps), ho = (w * w * Math.log(200 / al)) / (2 * eps * eps); if ([ch, ho].some((x) => Math.abs(x - Math.round(x)) < 0.03 && Math.abs(x - Math.round(x)) > 1e-9) || sd > w / 2) return null; const N = [ch, ho].map((x) => Math.ceil(x - 1e-9));
    return nums(`Independent readings lie in $[${lo}, ${lo + w}]$, with standard deviation ${sd}. You want the average within ${eps} of the true mean with probability at least ${100 - al}%. How many readings does each inequality ask for?`, [['Chebyshev', N[0], Math.max(1, N[0] / 500)], ['Hoeffding', N[1], Math.max(1, N[1] / 500)]], [`Chebyshev: $\\frac{${sd}^2}{n \\times ${eps}^2} \\le ${al / 100}$, so $n \\ge ${round(ch, 2)}$.`, `Hoeffding: $2e^{-2n \\times ${eps}^2 / ${w}^2} \\le ${al / 100}$, so $n \\ge \\frac{${w}^2 \\ln ${200 / al}}{2 \\times ${eps}^2} \\approx ${round(ho, 2)}$.`, `${N[0] < N[1] ? 'Chebyshev wins here: it uses the small standard deviation, which Hoeffding ignores.' : 'Hoeffding wins here.'} For a stricter guarantee Hoeffding always wins in the end, as the chance of failure enters through a logarithm.`], { data: { w, eps, al: al / 100, sd } });
  }],
];

const recipe = [
  [1700, 130, (r) => {
    const kind = pick(r, ['poi', 'coin', 'nor', 'exp']), n = 2 * int(r, 10, 150), l = int(r, 1, 20), a = l + int(r, 1, 15), s = int(r, 1, 9), d = int(r, 1, 24), k = int(r, 2, 12), c = int(r, 1, 9);
    const [ask, v, steps] = {
      poi: () => [`$X$ is Poisson with mean ${l}, so $E[e^{tX}] = e^{${l}(e^t - 1)}$. What is the smallest Chernoff bound on $P(X \\ge ${a})$?`, Math.exp(a - l) * (l / a) ** a, [`For every $t > 0$, $P(X \\ge ${a}) \\le e^{-${a}t}e^{${l}(e^t - 1)}$.`, `The exponent $${l}(e^t - 1) - ${a}t$ is least where $${l}e^t = ${a}$, so $e^t = ${T(Q(a, l))}$.`, `Put it back: $e^{${a - l}}\\left(${T(Q(l, a))}\\right)^{${a}}$.`]],
      coin: () => { const h = n / 2 + d; if (h >= n) return null; return [`Toss a fair coin ${n} times. For one toss, scored 1 or 0, $E[e^{tX}] \\le e^{t/2 + t^2/8}$. What is the smallest bound this gives on the probability of ${h} heads or more?`, Math.exp((-2 * d * d) / n), [`$P(S \\ge ${h}) \\le e^{-${h}t}e^{${n}(t/2 + t^2/8)} = e^{-${d === 1 ? '' : d}t + ${tidy(n / 8)}t^2}$.`, `The exponent is least at $t = \\frac{4 \\times ${d}}{${n}} = ${tidy(round((4 * d) / n, 4))}$.`, `There it is $-\\frac{2 \\times ${d}^2}{${n}} = ${round((-2 * d * d) / n, 4)}$.`]]; },
      nor: () => [`$X$ is normal with mean ${c} and variance ${s * s}. What is the smallest Chernoff bound on $P(X \\ge ${c + d})$?`, Math.exp((-d * d) / 2 / s / s), [`$X - ${c}$ has $E[e^{t(X - ${c})}] = e^{${tidy((s * s) / 2)}t^2}$, so the bound is $e^{-${d}t + ${tidy((s * s) / 2)}t^2}$.`, `The exponent is least at $t = \\frac{${d}}{${s * s}}$.`, `There it is $-\\frac{${d}^2}{2 \\times ${s * s}}$.`]],
      exp: () => { const m = k / c, A = Math.ceil(m) + int(r, 1, 6); return [`$X$ is the sum of ${k} independent exponential waits with rate ${c}, so $E[e^{tX}] = \\left(\\frac{${c}}{${c} - t}\\right)^{${k}}$ for $t < ${c}$. What is the smallest Chernoff bound on $P(X \\ge ${A})$?`, Math.exp(k - c * A) * ((c * A) / k) ** k, [`Minimise $e^{-${A}t}\\left(\\frac{${c}}{${c} - t}\\right)^{${k}}$ over $0 < t < ${c}$.`, `The slope of its logarithm is $-${A} + \\frac{${k}}{${c} - t}$, which is 0 at $t = ${c} - ${T(Q(k, A))}$.`, `Put it back: $e^{${k} - ${c * A}}\\left(${T(Q(c * A, k))}\\right)^{${k}}$.`], { A }]; },
    }[kind]() ?? []; if (!ask || v < 0.005 || v > 0.97) return null; const A = kind === 'exp' ? Number(ask.match(/ge (\d+)\)\$\?$/)[1]) : 0;
    return dp(ask, v, 3, [...steps, `$\\approx ${round(v, 4)}$. Every $t$ gives a true bound, so you may pick the best one.`], { data: { kind, n, l, a, s, d, k, c, A } });
  }],
  [1750, 130, (r) => {
    const n = 100 * int(r, 1, 30), dl = int(r, 3, 15) / 100, ch = 1 / (4 * n * dl * dl), ho = Math.exp(-2 * n * dl * dl), k = int(r, 2, 5), h = Math.round((0.5 + dl) * n); if (Math.abs(h - (0.5 + dl) * n) > 1e-9 || ho > 0.6 || ho < 1e-60 || Math.abs(ch - ho) < 0.003) return null;
    return claims(r, `A fair coin is tossed ${n} times. You want to bound the probability of ${h} heads or more, a share $\\frac12 + \\delta$ with $\\delta = ${dl}$. Which statements are true?`, [
      ['cheb', (v) => `Chebyshev’s inequality bounds it by about ${v}`, round(ch, 4), [round(ch * 4, 4), round(Math.sqrt(ch), 4)], `$\\frac{\\text{variance}}{\\text{distance}^2} = \\frac{${n / 4}}{${Math.round(dl * n)}^2} \\approx ${round(ch, 4)}$`],
      ['hoef', (v) => `The bound $e^{-2\\delta^2n}$ gives about $${v}$`, sci(ho), [sci(Math.sqrt(ho)), sci(Math.min(0.99, ho ** 0.25))], `$\\delta = ${dl}$, so the exponent is $-2 \\times ${tidy(dl * dl)} \\times ${n} = ${tidy(-2 * n * dl * dl)}$.`],
      ['ctimes', (v) => `With ${k} times as many tosses and the same $\\delta$, the Chebyshev bound is divided by ${v}`, k, [k * k, tidy(round(Math.sqrt(k), 3))], 'It falls like $\\frac1n$.'],
      ['htimes', (v) => `With ${k} times as many tosses and the same $\\delta$, the bound $e^{-2\\delta^2n}$ is ${v}`, k === 2 ? 'squared' : `raised to the power ${k}`, [`divided by ${k}`, `divided by ${k * k}`], '$n$ sits in the exponent.'],
      ['exact', 'So the number of heads is certain to be close to half for large enough $n$', false, 'The chance of a miss gets tiny, never zero. And only the share settles: the count itself drifts by about $\\sqrt n$.'],
      ['fix', `If the excess is held at ${Math.round(dl * n)} heads and $n$ grows, Chebyshev’s bound and $e^{-2\\delta^2n}$ both shrink`, false, 'They grow. The spread of the count grows like $\\sqrt n$, so a fixed excess becomes ordinary.'],
    ], { data: { n, dl, k } });
  }],
  [1800, 120, (r) => {
    const M = int(r, 2, 9) * 10 ** int(r, 0, 5), eps = int(r, 1, 10) / 100, al = pick(r, [1, 2, 5, 10]), N = (m) => Math.log((200 * m) / al) / (2 * eps * eps), k = pick(r, [10, 100, 1000]), x = N(M), more = Math.log(k) / (2 * eps * eps), kind = pick(r, ['n', 'n', 'more']); if (Math.abs(x - Math.round(x)) < 0.03) return null; const [what, unit] = pick(r, [['models', 'test examples'], ['trading rules', 'past days'], ['spam filters', 'emails'], ['diagnostic rules', 'patients']]);
    if (kind === 'more') return num(`To judge ${M} ${what} on the same data, each to within ${eps} at once, you need a certain number of independent ${unit}. By about how many does Hoeffding’s bound raise it if there are ${k} times as many ${what}? Round to the nearest whole number.`, Math.round(more), [`Need $2Me^{-2n \\times ${eps}^2} \\le \\alpha$, so $n = \\frac{\\ln(2M/\\alpha)}{2 \\times ${eps}^2}$.`, `Multiplying $M$ by ${k} adds $\\frac{\\ln ${k}}{2 \\times ${eps}^2} \\approx ${round(more, 1)}$.`, `It adds the same amount whatever $M$ was. The price of choice is only a logarithm.`], { near: Math.max(1, more / 300), data: { kind, eps, k } });
    return num(`You try ${M} ${what} on the same $n$ independent ${unit}. Each error rate is an average of 0s and 1s. How large must $n$ be for Hoeffding and the union bound to promise that, with probability at least ${100 - al}%, all ${M} measured rates are within ${eps} of the true ones?`, Math.ceil(x), [`One can fail with probability at most $2e^{-2n \\times ${eps}^2}$. Any of ${M}: at most ${M} times that.`, `$${2 * M}e^{-${tidy(2 * eps * eps)}n} \\le ${al / 100}$ gives $n \\ge \\frac{\\ln ${(200 * M) / al}}{${tidy(2 * eps * eps)}} \\approx ${round(x, 1)}$.`, `One alone would need ${Math.ceil(N(1))}. The union bound costs only a logarithm.`], { near: Math.max(1, x / 500), data: { kind, M, eps, al: al / 100 } });
  }],
  [1950, 160, (r) => {
    const w = int(r, 1, 12), n = int(r, 5, 80), e = int(r, 1, 30), D = n * w * w, x = Q(2 * e * e, D); if (val(x) > 60 || val(x) < 0.05) return null; const W = w === 1 ? '' : `${w * w}`;
    return proof(`$X_1, \\dots, X_{${n}}$ are independent, each in an interval of length ${w}, and $S$ is their sum. Then $P(S - E[S] \\ge ${e}) \\le e^{-${T(x)}}$.`, [
      `Write $Y_i = X_i - E[X_i]$. For any $t > 0$, $S - E[S] \\ge ${e}$ means the same as $e^{t(Y_1 + \\dots + Y_{${n}})} \\ge e^{${e === 1 ? '' : e}t}$.`,
      `By Markov’s inequality, the probability is at most $e^{-${e === 1 ? '' : e}t}E[e^{t(Y_1 + \\dots + Y_{${n}})}]$.`,
      `By independence, that mean is the product of the ${n} means $E[e^{tY_i}]$.`,
      `Each $Y_i$ has mean 0 and range ${w}, so by Hoeffding’s lemma each factor is at most $e^{${W}t^2/8}$.`,
      `So the probability is at most $e^{-${e === 1 ? '' : e}t + ${D}t^2/8}$, for every $t > 0$.`,
      `The exponent is least at $t = ${T(Q(4 * e, D))}$, where it is $-${T(x)}$.`,
    ], ['Exponentials turn a sum into a product, Markov turns a mean into a probability, and the free $t$ is chosen last.'], { data: { w, n, e } });
  }],
  [2000, 150, (r) => {
    const e = int(r, 5, 95) / 100, m = int(r, 1, 40), s = int(r, 1, 30), k = int(r, 1, 40), n = int(r, 2, 80), d = int(r, 1, 9) / 20, c = tidy(2 * e * e), w = int(r, 1, 9);
    return faulty(r, [
      { bad: 2, claim: `The $X_i$ are independent in $[0, 1]$ with mean $\\mu$. By Chebyshev’s inequality, with probability 1 the average $\\bar X_n$ is more than ${e} from $\\mu$ only finitely often.`, lines: [`The variance of $\\bar X_n$ is at most $\\frac{1}{4n}$.`, `So $P(|\\bar X_n - \\mu| \\ge ${e}) \\le \\frac{1}{4n \\times ${e}^2}$, which tends to 0.`, 'As these bounds tend to 0, their sum over all $n$ is finite.', 'By the first Borel-Cantelli lemma, only finitely many of the events happen.'], why: 'Terms like $\\frac{1}{n}$ tend to 0, but their sum is infinite.', fix: `The claim is true. Hoeffding’s bound $2e^{-${c}n}$ has a finite sum, and that proves it.` },
      { bad: 1, claim: `$X$ has mean ${m} and standard deviation ${s}. Then $P(X \\ge ${m + k}) \\le 0$.`, lines: [`$Y = X - ${m}$ has mean 0.`, `By Markov’s inequality, $P(Y \\ge ${k}) \\le \\frac{E[Y]}{${k}}$.`, 'The right side is 0.', `So $P(X \\ge ${m + k}) \\le 0$.`], why: 'Markov’s inequality needs a variable that is never negative, and $Y$ is sometimes negative.', fix: `Use $Y^2$ instead: $P(|Y| \\ge ${k}) \\le \\frac{${s * s}}{${k * k}}$.` },
      { bad: 2, claim: `A biased coin is chosen with chance ${e} of heads. It is tossed once, and the result, 1 or 0, is written down ${n} times. The average $A$ satisfies $P(|A - ${e}| \\ge ${d}) \\le 2e^{-2 \\times ${n} \\times ${d}^2}$.`, lines: [`The ${n} numbers all lie in $[0, 1]$.`, `Each has mean ${e}, so $A$ has mean ${e}.`, `Hoeffding’s inequality applies to these ${n} numbers.`, `So $P(|A - ${e}| \\ge ${d}) \\le 2e^{-2 \\times ${n} \\times ${d}^2}$.`], why: 'The numbers are copies of one toss, so they are not independent. $A$ is 0 or 1, never close to a mean between.', fix: 'Repeating a record adds no information. The variance stays that of one toss.' },
      { bad: -1, claim: `The $X_i$ are independent, in an interval of length ${w}, with mean $\\mu$. With probability 1, $|\\bar X_n - \\mu| \\ge ${e}$ for only finitely many $n$.`, lines: [`By Hoeffding’s inequality, $P(|\\bar X_n - \\mu| \\ge ${e}) \\le 2e^{-2n \\times ${e}^2/${w}^2}$.`, 'These bounds form a geometric series with ratio below 1, so their sum is finite.', 'By the first Borel-Cantelli lemma, with probability 1 only finitely many of these events happen.'], steps: ['This is how exponential decay turns the weak law into the strong one. The $X_i$ need not share one distribution.'] },
    ], ['The average is not a binomial variable.', 'The inequality gives a lower bound, not an upper one.', 'The mean has to be known exactly first.'], { data: { e, m, s, k, n, d, w } });
  }],
];

const FN = {
  sq: { t: 'X^2', g: (x) => x * x, up: true }, root: { t: '\\sqrt{X}', g: Math.sqrt, up: false }, cube: { t: 'X^3', g: (x) => x ** 3, up: true }, inv: { t: '\\frac{1}{X}', g: (x) => 1 / x, up: true }, ln: { t: '\\ln X', g: Math.log, up: false }, exp: { t: 'e^{-X}', g: (x) => Math.exp(-x), up: true },
};
const curved = [
  [1400, 100],
  [1750, 130, (r) => {
    const f = pick(r, ['sq', 'root', 'cube', 'inv', 'ln', 'exp']), pos = ['inv', 'ln'].includes(f), lo = pos ? int(r, 1, 4) : int(r, 0, 3), hi = lo + int(r, 2, f === 'exp' ? 4 : 12), m2 = int(r, 2 * lo + 1, 2 * hi - 1), m = m2 / 2, { t, g, up } = FN[f], p = (m - lo) / (hi - lo), chord = (1 - p) * g(lo) + p * g(hi), at = g(m), [least, most] = up ? [at, chord] : [chord, at]; if (most - least < 0.02) return null;
    return nums(`$X$ always lies between ${lo} and ${hi} and has mean ${m}. Nothing else is known. What are the least and greatest possible values of $E\\left[${t}\\right]$? Give 3 decimals if needed.`, [['Least', least, 0.0015], ['Greatest', most, 0.0015]], [`The curve bends ${up ? 'upwards, so by Jensen’s inequality the mean of the function is at least' : 'downwards, so by Jensen’s inequality the mean of the function is at most'} its value at ${m}: ${round(at, 4)}. That is reached when $X$ is always ${m}.`, `The curve lies ${up ? 'below' : 'above'} the straight line joining its ends. On that line the mean is fixed by ${m}.`, `So the other end is reached with all the weight at ${lo} and ${hi}, with probability $${T(Q(m2 - 2 * lo, 2 * (hi - lo)))}$ at ${hi}: ${round(chord, 4)}.`], { data: { f, lo, hi, m } });
  }],
];
void sample; void mul; void div; void exact; void cent;

export default [
  S('what-a-mean-forbids', 'What a mean rules out', allowed, 19),
  S('best-exponential-bound', 'The exponential recipe', recipe, '19.1'),
  S('averages-on-a-curve', 'Jensen’s inequality at work', curved, '9.3'),
];
