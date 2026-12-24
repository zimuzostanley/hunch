// Chapter 21, second pass: what standardising does, whole numbers against a smooth curve, planning with the bell, and when it fails.
import { int, pick, sample, round, choose } from '../kit.js';
import { Q, T, val, mul, sub, tidy, num, dp, nums, claims, truths, faulty, S, Phi, plural, fig } from './tools.js';

const bell = (z) => Phi(round(z, 2));
const scale = [
  [1300, 100, (r) => {
    const n = pick(r, [9, 16, 25, 36, 64, 100, 144, 225, 400, 900]), rt = Math.sqrt(n), m = int(r, 2, 60), s = int(r, 1, 15), k = pick(r, [4, 9, 16]), rk = Math.sqrt(k), z = pick(r, [-2, -1.5, -1, 0.5, 1, 1.5, 2, 2.5]), x = tidy(n * m + z * s * rt);
    return claims(r, `$X_1, X_2, \\dots$ are independent with mean ${m} and standard deviation ${s}. $S$ is the sum of ${n} of them, and $Z = \\frac{S - n\\mu}{\\sigma\\sqrt n}$ with $n = ${n}$, $\\mu = ${m}$ and $\\sigma = ${s}$. Which statements are true?`, [
      ['div', (v) => `$Z = \\frac{S - ${n * m}}{${v}}$`, s * rt, [n * s, s], `$\\sigma\\sqrt n = ${s} \\times ${rt} = ${s * rt}$`],
      ['at', (v) => `When $S = ${x}$, $Z = ${v}$`, z, [tidy(-z), tidy(round((z * rt) / 1, 2))].filter((v) => v !== z), `$\\frac{${x} - ${n * m}}{${s * rt}} = ${z}$`],
      ['avg', (v) => `When the average is ${v}, $Z = 1$`, tidy(round(m + s / rt, 4)), [tidy(m + s), tidy(round(m + s / n, 4))], `One standard deviation of the average is $\\frac{${s}}{${rt}} = ${tidy(round(s / rt, 4))}$.`],
      ['four', (v) => `With ${k} times as many terms, the standard deviation of the sum is multiplied by ${v}`, rk, [k, `$\\frac{1}{${rk}}$`], 'Variances add, so the spread of a sum grows with the root of the count.'],
      ['shape', 'If each $X_i$ is lopsided, $Z$ is lopsided too, though less so', true, 'Standardising only shifts and scales. Adding is what evens out the shape.'],
      ['indep', `$Z$ would still have variance 1 if the $X_i$ were all equal to one another`, false, `Then $S = ${n}X_1$ has standard deviation ${n * s}, not ${s * rt}.`],
    ], { data: { n, m, s, k, z, x } });
  }],
  [1450, 90],
  [1650, 140, (r) => {
    const n = pick(r, [100, 120, 144, 150, 180, 200, 240, 300, 400]), p = pick(r, [Q(1, 6), Q(1, 2), Q(1, 4), Q(1, 5), Q(1, 3)]), mu = n * val(p), v = mu * (1 - val(p)), sd = Math.sqrt(v), a = Math.round(mu - sd * (int(r, 1, 20) / 10)), b = Math.round(mu + sd * (int(r, 1, 20) / 10)), z1 = round((a - 0.5 - mu) / sd, 3), z2 = round((b + 0.5 - mu) / sd, 3), w = Phi(z2) - Phi(z1), raw = Phi((b - mu) / sd) - Phi((a - mu) / sd); if (b - a > 40) return null;
    return dp(`An event of probability $${T(p)}$ is given ${n} independent chances. Use the normal approximation with the continuity correction. What is the probability that it happens from ${a} to ${b} times, both included?`, w, 2, [`Mean ${tidy(round(mu, 3))}, variance ${tidy(round(v, 3))}, standard deviation ${round(sd, 3)}.`, `The bars run from ${a - 0.5} to ${b + 0.5}. In standard units: ${round(z1, 2)} to ${round(z2, 2)}.`, `$\\Phi(${round(z2, 2)}) - \\Phi(${round(z1, 2)}) \\approx ${round(w, 3)}$`, `Without the half steps you would get ${round(raw, 3)}: one bar too little.`], { near: 0.006, data: { n, p: val(p), a, b } });
  }],
];

const plan = [
  [1550, 110, (r) => {
    const nA = 100 * int(r, 5, 80), nB = r() < 0.6 ? nA : 100 * int(r, 5, 80), a = int(r, 40, 300) / 1000, b = tidy(a + (int(r, 4, 40) * pick(r, [1, 1, -1])) / 1000), se = Math.sqrt((a * (1 - a)) / nA + (b * (1 - b)) / nB), z = (b - a) / se; if (Math.abs(z) > 5 || b < 0.02) return null; const [what, act] = pick(r, [['page', 'buy'], ['leaflet', 'reply'], ['email', 'click'], ['advert', 'sign up']]);
    return dp(`Of ${nA} people shown ${what} A, a share ${a} ${act}. Of ${nB} shown ${what} B, a share ${b} ${act}. How many standard errors is B’s share above A’s? Count below as negative, and use the two observed shares for the variances.`, z, 2, [`Each share is an average of 0s and 1s, with variance $\\frac{p(1 - p)}{n}$.`, `For the difference the variances add: $\\frac{${a} \\times ${tidy(1 - a)}}{${nA}} + \\frac{${b} \\times ${tidy(1 - b)}}{${nB}}$, so the standard error is about ${fig(se, 6)}.`, `$z = \\frac{${tidy(b - a)}}{${fig(se, 6)}} \\approx ${round(z, 2)}$. ${Math.abs(z) > 1.96 ? 'Luck alone gives a gap this large less than 5% of the time.' : 'Luck alone gives a gap this large more than 5% of the time.'}`], { near: 0.011, data: { nA, nB, a, b } });
  }],
  [1700, 120, (r) => {
    const m = int(r, 20, 90), s = int(r, 5, 25), [z, pc] = pick(r, [[1.28, 10], [1.645, 5], [1.96, 2.5], [2.326, 1]]), L = m * int(r, 5, 60) + int(r, 0, m), x = ((-z * s + Math.sqrt(z * z * s * s + 4 * m * L)) / (2 * m)) ** 2, n = Math.floor(x); if (x - n < 0.02 || x - n > 0.98) return null; const [load, thing, unit] = pick(r, [['A lift', 'people', 'kg'], ['A ferry deck', 'crates', 'kg'], ['A day of a clinic', 'visits', 'minutes'], ['A disk', 'files', 'MB'], ['A shelf', 'boxes', 'kg']]);
    return num(`${load} has room for ${L} ${unit}. Independent ${thing} average ${m} ${unit} each, with standard deviation ${s}. Using the central limit theorem, what is the largest number for which the chance of going over is at most ${pc}%? Use $P(Z > ${z}) = ${tidy(pc / 100)}$.`, n, [`For $n$ of them the total has mean $${m}n$ and standard deviation $${s}\\sqrt n$.`, `You need $${m}n + ${z} \\times ${s}\\sqrt n \\le ${L}$, a quadratic in $\\sqrt n$.`, `$\\sqrt n \\le ${round(Math.sqrt(x), 3)}$, so $n \\le ${round(x, 2)}$.`, `By averages alone you would allow ${Math.floor(L / m)}, and go over about half the time when it is nearly full.`], { data: { m, s, z, L } });
  }],
  [1800, 120, (r) => {
    const f = pick(r, ['exp', 'bern', 'bern', 'poi']), n = int(r, 5, 400), p = Q(int(r, 1, 19), 20), l = int(r, 1, 40), ask = pick(r, ['skew', 'need']), g = f === 'exp' ? 2 : f === 'poi' ? 1 / Math.sqrt(l) : (1 - 2 * val(p)) / Math.sqrt(val(p) * (1 - val(p))), t = int(r, 4, 40) / 100; if (Math.abs(g) < 0.05) return null; const say = f === 'exp' ? 'exponential, with skewness 2' : f === 'poi' ? `Poisson with mean ${l}, with skewness $\\frac{1}{\\sqrt{${l}}}$` : `1 with probability ${val(p)} and otherwise 0, with skewness $\\frac{1 - 2p}{\\sqrt{p(1 - p)}} \\approx ${round(g, 4)}$`;
    const why = ['Third central moments of independent terms add, like variances.', `So the sum has third central moment $n\\gamma\\sigma^3$. Divide by $(\\sigma\\sqrt n)^3$: its skewness is $\\frac{\\gamma}{\\sqrt n}$.`];
    if (ask === 'need') { const x = (g / t) ** 2; if (Math.abs(x - Math.round(x)) < 0.02 && Math.abs(x - Math.round(x)) > 1e-9) return null; return num(`Skewness is $\\gamma = \\frac{E[(X - \\mu)^3]}{\\sigma^3}$, and a normal has 0. Independent terms are each ${say}. How many must you add before the sum has skewness of size at most ${t}?`, Math.ceil(x - 1e-9), [...why, `$\\frac{${round(Math.abs(g), 4)}}{\\sqrt n} \\le ${t}$ gives $n \\ge ${round(x, 2)}$.`], { near: Math.max(0, x / 2000), data: { f, n, p: val(p), l, t, ask } }); }
    return dp(`Skewness is $\\gamma = \\frac{E[(X - \\mu)^3]}{\\sigma^3}$, and a normal has 0. ${n} independent terms are each ${say}. What is the skewness of their sum?`, g / Math.sqrt(n), 3, [...why, `$\\frac{${round(g, 4)}}{\\sqrt{${n}}} \\approx ${round(g / Math.sqrt(n), 4)}$. The bell appears as this drains away.`], { data: { f, n, p: val(p), l, ask } });
  }],
];

const limits = [
  [1600, 110, (r) => {
    const a = pick(r, [0.8, 1, 1.5, 1.8, 2.2, 2.5, 3, 4]), c = int(r, 1, 14) / 20, p = int(r, 1, 99) / 100, L = int(r, 1, 9), g = int(r, 1, 9), it = sample(r, [
      [`$P(X > x) = ${a === 1 ? '\\frac1x' : `x^{-${a}}`}$ for $x \\ge 1$`, a > 2, `$E[X^2]$ is ${a > 2 ? 'finite' : 'infinite'}: that needs a power above 2.`, { k: 'tail', a }],
      [`$X = U^{-${c}}$, with $U$ uniform on $(0, 1)$`, c < 0.5, `$E[X^2] = \\int_0^1 u^{-${tidy(2 * c)}}\\,du$ is ${c < 0.5 ? 'finite' : 'infinite'}.`, { k: 'u', c }],
      [`$X$ is 1 with probability ${p}, otherwise 0`, true, 'Any variable with a bounded range has a finite variance, however lopsided.', { k: 'bern', p }],
      [`$X = e^{${g === 1 ? '' : g}E}$, with $E$ exponential of rate ${L}`, 2 * g < L, `$E[X^2] = E[e^{${2 * g}E}]$ is finite only if the rate is above ${2 * g}.`, { k: 'exp', g, L }],
      [`$X = e^{Y}$, with $Y$ normal of variance ${L}`, true, `$E[X^2] = E[e^{2Y}]$ is finite for every normal $Y$. The sums do become normal, though slowly.`, { k: 'log', L }],
      ['$X$ is standard Cauchy', false, 'It has no variance. The average of $n$ of them is Cauchy again.', { k: 'cauchy' }],
      [`$X$ is Poisson with mean ${p}`, true, `The variance is ${p}.`, { k: 'poi', l: p }],
    ], 4); if (new Set(it.map((x) => x[1])).size < 2) return null;
    return truths(r, 'Independent copies of $X$ are added. For which $X$ does the sum, after subtracting its mean and dividing by its standard deviation, tend to a standard normal?', it.map((x) => x.slice(0, 3)), { head: 'Variable', yes: 'does', no: 'does not', end: 'All it takes is a finite variance above 0. The shape of $X$ only sets the speed.', data: { it: it.map((x) => x[3]) } });
  }],
  [1950, 150, (r) => {
    const n = 100 * int(r, 4, 90), k = int(r, 2, 9), sd = Math.sqrt(n) / 2, m = int(r, 15, 90), s = int(r, 5, 40), N = 25 * int(r, 2, 40), a = int(r, 105, 199) / 100, l = int(r, 1, 400); if (k > sd / 2) return null;
    return faulty(r, [
      { bad: 2, claim: `Toss a fair coin ${n} times. The number of heads is almost certainly within ${k} of ${n / 2}.`, lines: ['By the law of large numbers, the share of heads is close to $\\frac12$ after many tosses.', `${n} tosses are many, so the share is very probably close to $\\frac12$.`, `So the number of heads is very probably within ${k} of ${n / 2}.`], why: `Close shares are not close counts. The count has standard deviation $\\frac{\\sqrt{${n}}}{2} \\approx ${round(sd, 1)}$.`, fix: `Being within ${k} has probability of only about ${round(2 * Phi((k + 0.5) / sd) - 1, 2)}.` },
      { bad: 1, claim: `${N} independent incomes have mean ${m} and standard deviation ${s}, in thousands of pounds. Then about 95% of the incomes lie within ${round((1.96 * s) / Math.sqrt(N), 2)} of ${m}.`, lines: [`${N} is large, so the central limit theorem applies.`, 'So the incomes themselves are roughly normal, with standard deviation $\\frac{\\sigma}{\\sqrt n}$.', `$\\frac{\\sigma}{\\sqrt n} = \\frac{${s}}{\\sqrt{${N}}} \\approx ${round(s / Math.sqrt(N), 2)}$, and 95% of a normal lies within 1.96 of these.`], why: 'The theorem describes the average, not the single values. A bigger sample does not change how incomes are spread.', fix: `The interval holds the average with probability about 95%. Single incomes still have standard deviation ${s}.` },
      { bad: 2, claim: `$P(X > x) = x^{-${a}}$ for $x \\ge 1$. Then sums of independent copies of $X$, standardised, tend to a normal.`, lines: ['The copies are independent and share one distribution.', `The mean is finite: it is $1 + \\int_1^\\infty x^{-${a}}\\,dx$.`, 'So the central limit theorem applies, as the mean exists.'], why: `The theorem also needs a finite variance, and here $E[X^2]$ is infinite because ${a} is not above 2.`, fix: 'The law of large numbers holds, as the mean exists. The limit shape is not a bell: single huge terms still show.' },
      { bad: -1, claim: `If $S_n$ is Poisson with mean $${l === 1 ? '' : l}n$, then $P(S_n \\le ${l === 1 ? '' : l}n)$ tends to $\\frac12$.`, lines: [`$S_n$ has the distribution of a sum of $n$ independent Poisson variables with mean ${l}.`, `Each of these has variance ${l}, which is finite and above 0.`, `By the central limit theorem $\\frac{S_n - ${l === 1 ? '' : l}n}{\\sqrt{${l === 1 ? '' : l}n}}$ tends in distribution to a standard normal.`, `So $P(S_n \\le ${l === 1 ? '' : l}n)$ tends to $\\Phi(0) = \\frac12$.`], steps: ['Writing one variable as a sum of many independent pieces is what lets the theorem in.'] },
    ], ['The theorem needs the terms to be normal already.', 'It holds only for sums of whole numbers.', 'The number of terms is too small for any limit.'], { data: { n, k, m, s, N, a, l } });
  }],
];
void mul; void sub; void choose; void plural; void bell;

export default [
  S('standard-units-and-edges', 'Sums, edges and half steps', scale, '21.1'),
  S('planning-with-the-bell', 'Planning with the bell', plan, '21.2'),
  S('when-bells-appear', 'When does the bell appear?', limits, 21),
];
