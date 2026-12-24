// Chapter 22, second pass: which sense of convergence, the difference between a law and its values, and limits pushed through functions.
import { int, pick, sample, round } from '../kit.js';
import { Q, T, tidy, num, dp, nums, claims, truths, proof, faulty, weighted, S, co, plural } from './tools.js';

const LAWS = ['mean', 'mean square', 'third absolute moment', 'fourth moment'];
const how = [
  [1300, 90],
  [1500, 110, (r) => {
    const p = pick(r, [1, 2, 3, 4]), form = (a, b, c) => { const pw = a === 0 ? '' : a === 1 ? 'n' : `n^{${T(Q(Math.round(a * 60), 60))}}`, l = Math.abs(b) === 1 ? '\\ln n' : `(\\ln n)^{${Math.abs(b)}}`, k = c === 1 ? '' : c; return b < 0 ? `$\\frac{${k}${pw || (k ? '' : 1)}}{${l}}$` : `$${k}${pw}${b ? l : ''}$`; };
    const pool = [1 / 6, 1 / 5, 1 / 4, 1 / 3, 2 / 5, 1 / 2, 2 / 3, 3 / 4, 1, 3 / 2], it = sample(r, pool, 4).map((a, i) => (i < 2 ? [r() < 0.6 ? 1 / p : a, pick(r, [-2, -1, 0, 1]), int(r, 1, 9)] : [a, pick(r, [0, 0, 1, 2]), int(r, 1, 9)])), good = ([a, b]) => a * p < 1 - 1e-9 || (Math.abs(a * p - 1) < 1e-9 && b < 0), txt = it.map((x) => form(...x)), ok = it.map(good); if (new Set(txt).size < 4 || new Set(ok).size < 2) return null;
    return truths(r, `$\\omega$ is uniform on $(0, 1)$. For $n \\ge 3$, $X_n$ equals $a_n$ when $\\omega \\le \\frac1n$, and 0 otherwise. For which $a_n$ does $X_n \\to 0$ in $L^${p}$, that is, $E|X_n|^${p} \\to 0$?`, it.map(([a, b], i) => { const s = Math.round((a * p - 1) * 60), grow = `${s ? `n^{${T(Q(s, 60))}}` : ''}${b ? `(\\ln n)^{${b * p}}` : ''}`; return [txt[i], ok[i], `$E|X_n|^${p} = \\frac{a_n^${p}}{n}$ is a constant times $${grow || 1}$.`.replace(/\^1\b/g, '').replace('(\\ln n)^{1}', '\\ln n').replace('n^{1}', 'n')]; }), { head: '$a_n$', yes: 'does', no: 'does not', end: 'All four converge to 0 in probability, since $P(X_n \\ne 0) = \\frac1n$ whatever $a_n$ is. Means also count the size of the rare spike.', data: { p, it } });
  }],
  [1750, 120, (r) => {
    const h = pick(r, [0, 0, 0.5, 1, 2]), a = pick(r, [0.25, 0.5, 0.75]), b = pick(r, [0.5, 1, 1, 1.5, 2, 3]), c = int(r, 1, 30), k = int(r, 1, 9), w = pick(r, [0.4, 0.5, 0.6, 0.75, 1]), m = int(r, 1, 6), pow = (x) => (x === 1 ? 'n' : x === 0.5 ? '\\sqrt n' : `n^{${x}}`);
    const it = sample(r, [
      [`$${c}n^{${k}}$ when $U \\le n^{-${a}}$, otherwise 0`, true, `For each $U > 0$ the interval has shrunk past $U$ once $n$ is large. After that the values are all 0.`, { t: 'nest', a }],
      [`Pass 1, 2, 3, … over $(0, 1)$: pass $k$ has $k$ blocks of width $\\frac1k$, one per $n$. $X_n$ is ${h === 0 ? c : h === 1 ? `$\\frac{${c}}{k}$` : h === 2 ? `$\\frac{${c}}{k^2}$` : `$\\frac{${c}}{\\sqrt k}$`} if $U$ is in block $n$, otherwise 0`, h > 0, h > 0 ? 'Every pass hits $U$ once, but the hits themselves shrink to 0.' : `Every pass hits $U$ once, so the value ${c} keeps coming back for every outcome.`, { t: 'sweep', h }],
      [`Independent: ${c} with probability $${b === 1 ? '\\frac1n' : `n^{-${b}}`}$, otherwise 0`, b > 1, `$\\sum ${b === 1 ? '\\frac1n' : `n^{-${b}}`}$ ${b > 1 ? 'is finite, so only finitely many are not 0.' : 'is infinite and they are independent, so infinitely many are not 0.'} That is Borel-Cantelli.`, { t: 'ind', b }],
      [`$${m === 1 ? '' : `n^{${m}}`}(-1)^n U^{n}$`.replace('n^{1}', 'n'), true, 'For each $U < 1$ the power $U^n$ falls faster than any power of $n$ grows. Only $U = 1$ fails, with probability 0.', { t: 'geo', m }],
      [`$\\frac{S_n}{${pow(w)}}$, with $S_n$ the sum of $n$ independent steps of $\\pm ${k}$`, w > 0.5, w > 0.5 ? 'The walk grows only a little faster than $\\sqrt n$, so dividing by a higher power sends it to 0.' : 'The spread of $S_n$ is of order $\\sqrt n$, so these ratios never settle at 0.', { t: 'walk', w }],
    ], 4); if (new Set(it.map((x) => x[1])).size < 2) return null;
    return truths(r, '$U$ is uniform on $(0, 1)$. Which sequences $X_n$ converge to 0 almost surely?', it.map((x) => x.slice(0, 3)), { head: '$X_n$', yes: 'does', no: 'does not', end: 'Fix the outcome first, then follow it for ever. Small chances at each $n$ are not enough if the bad outcomes keep moving.', data: { it: it.map((x) => x[3]) } });
  }],
  [1900, 130, (r) => {
    const p = pick(r, [1, 2, 4]), a = pick(r, [1.5, 2, 3, 4]), c = int(r, 1, 40), e = pick(r, [0.1, 0.2, 0.5, 1, 2]), K = tidy(c / e ** p), pp = p === 1 ? '' : `^${p}`;
    return proof(`Suppose $E|X_n|${pp} \\le \\frac{${c}}{n^{${a}}}$ for every $n$. Then with probability 1, $|X_n| < ${e}$ for all large $n$.`, [
      `By Markov’s inequality${p > 1 ? ` for $|X_n|${pp}$` : ''}, $P(|X_n| \\ge ${e}) \\le \\frac{${K}}{n^{${a}}}$ for each $n$.`,
      `Because $${a} > 1$, these bounds have a finite sum over $n$.`,
      `Let $T$ count the $n$ with $|X_n| \\ge ${e}$. Its mean is the sum of those probabilities, so $E[T]$ is finite.`,
      'A count with a finite mean is infinite with probability 0, so $T$ is finite with probability 1.',
      `If $T$ is finite there is a last $n$ with $|X_n| \\ge ${e}$, and after it $|X_n| < ${e}$ always.`,
    ], ['One bound for each $n$, then add the bounds, then turn a finite expected count into a finite count.', 'If this works for every tolerance, $X_n \\to 0$ almost surely. Bounds that can be added up are what separate this from convergence in probability.'], { needs: [[], [0], [0, 1], [2], [2]], data: { p, a, c, e, K } });
  }],
  [2000, 130, (r) => {
    const c = int(r, 1, 20), k = int(r, 1, 30), s = int(r, 1, 9), e = int(r, 1, 40) / 10, v = int(r, 1, 60), a = pick(r, [1, 2, 3, 4]);
    return faulty(r, [
      { bad: 2, claim: `For $n > ${c}$, let $X_n = ${co(k)}n$ with probability $\\frac{${c}}{n}$, otherwise 0. Then $E[X_n] \\to 0$.`, lines: [`$P(X_n \\ne 0) = \\frac{${c}}{n}$, which tends to 0.`, 'So $X_n \\to 0$ in probability.', 'As $X_n \\to 0$ in probability, the means tend to the mean of the limit, which is 0.'], why: `The chance shrinks but the spike grows to match: $E[X_n] = ${co(k)}n \\cdot \\frac{${c}}{n} = ${k * c}$ for every $n$.`, fix: 'Convergence in probability ignores the size of rare values. Passing to the mean needs a bound on the tails.' },
      { bad: 2, claim: `$Z$ is normal with mean 0 and standard deviation ${s}, and $X_n = (-1)^n Z$. Then $P(|X_n - Z| \\ge ${e}) \\to 0$.`, lines: ['$-Z$ has the same distribution as $Z$, by symmetry.', 'So every $X_n$ has the distribution of $Z$, and $X_n \\to Z$ in distribution.', `So $X_n$ is close to $Z$ for large $n$, and $P(|X_n - Z| \\ge ${e}) \\to 0$.`], why: `For odd $n$, $|X_n - Z| = 2|Z|$, which is at least ${e} with the same positive probability every time.`, fix: 'Convergence in distribution compares the two histograms. It says nothing about the values on one outcome.' },
      { bad: 1, claim: `$X_1, X_2, \\dots$ are independent. $X_n = ${k}$ with probability $\\frac{${c}}{n + ${c}}$, otherwise 0. Then $X_n \\to 0$ almost surely.`, lines: [`$P(X_n \\ne 0) = \\frac{${c}}{n + ${c}} \\to 0$.`, 'So with probability 1, only finitely many $X_n$ are not 0.', 'For such an outcome $X_n = 0$ from some $n$ on, so $X_n \\to 0$.'], why: `Chances that tend to 0 are not enough. Here $\\sum \\frac{${c}}{n + ${c}}$ is infinite and the variables are independent.`, fix: `By the second Borel-Cantelli lemma, the value ${k} returns infinitely often with probability 1.` },
      { bad: -1, claim: `If $E[(X_n - X)^2] \\le \\frac{${v}}{n^{${2 * a}}}$ for all $n$, then $E|X_n - X| \\to 0$.`, lines: ['The variance of $|X_n - X|$ is not negative, so $(E|X_n - X|)^2 \\le E[(X_n - X)^2]$.', `So $E|X_n - X| \\le \\sqrt{\\frac{${v}}{n^{${2 * a}}}} = \\frac{\\sqrt{${v}}}{${a === 1 ? 'n' : `n^${a}`}}$.`, 'The right side tends to 0, so $E|X_n - X| \\to 0$.'], steps: ['Convergence in mean square always gives convergence in mean, by this one inequality.'] },
    ], ['$X_n$ cannot converge, because it is random for every $n$.', 'The limit in probability must be the same as the limit of the variances.', 'The conclusion needs $X_n$ to be normal.'], { ask: 'Find the first line that does not follow, or say the proof is sound.', data: { c, k, s, e, v, a } });
  }],
];

const law = [
  [1450, 80, (r) => {
    const s = int(r, 1, 60), g = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]]), sg = pick(r, [1, 1, -1]), rho = Q(sg * g[0], g[2]), D = Q(2 * s * s * (g[2] - sg * g[0]), g[2]);
    return num(`$Z$ and $W$ are independent normals with mean 0 and standard deviation ${s}. Let $X = ${T(rho)}Z + ${T(Q(g[1], g[2]))}W$, which has exactly the distribution of $Z$. What is $E[(X - Z)^2]$?`, D[0] / D[1], [`$X - Z = \\left(${T(rho)} - 1\\right)Z + ${T(Q(g[1], g[2]))}W$`, `The cross term has mean 0, so $E[(X - Z)^2] = ${s * s}\\left(${T(Q((g[2] - sg * g[0]) ** 2, g[2] ** 2))} + ${T(Q(g[1] ** 2, g[2] ** 2))}\\right) = ${T(D)}$.`, `For comparison, two independent copies give ${2 * s * s}. Having the same distribution does not make values close.`], { near: 0.0015 * Math.max(1, D[0] / D[1] / 100), data: { s, a: (sg * g[0]) / g[2], b: g[1] / g[2] } });
  }],
  [1600, 110, (r) => {
    const a = int(r, -9, 9), b = a + int(r, 2, 9), p = int(r, 1, 19) / 20, u = pick(r, [1, -1]), v = pick(r, [1, -1]), k = int(r, 1, 9), sg = (x) => (x > 0 ? '+' : '-'), Fa = u > 0 ? 0 : p, Fb = v > 0 ? p : 1, o = tidy(1 - p);
    return claims(r, `$X_n$ is $${a} ${sg(u)} \\frac{${k}}{n}$ with probability ${p}, and $${b} ${sg(v)} \\frac{${k}}{n}$ with probability ${o}. $X$ is ${a} with probability ${p} and ${b} with probability ${o}. $F_n$ and $F$ are their distribution functions. Which statements are true?`, [
      ['Fna', (x) => `$F_n(${a}) \\to ${x}$`, Fa, [Fa ? 0 : p], `The lower value of $X_n$ is always ${u > 0 ? 'above' : 'below'} ${a}, so $F_n(${a}) = ${Fa}$ for large $n$.`],
      ['Fnb', (x) => `$F_n(${b}) \\to ${x}$`, Fb, [Fb === 1 ? p : 1], `The upper value of $X_n$ is always ${v > 0 ? 'above' : 'below'} ${b}, so $F_n(${b}) = ${Fb}$ for large $n$.`],
      ['Fa', (x) => `$F(${a}) = ${x}$`, p, [0], `$F(${a}) = P(X \\le ${a}) = ${p}$, with the jump included.`],
      ['mid', (x) => `$F_n(${tidy((a + b) / 2)}) \\to ${x}$`, p, [o, 1].filter((x) => x !== p), `Between the two values the distribution function is flat at ${p}.`],
      ['law', '$X_n \\to X$ in distribution', true, `$F_n(x) \\to F(x)$ wherever $F$ is continuous, that is, everywhere except perhaps at ${a} and ${b}. Those two points don’t count.`],
      ['all', '$F_n(x) \\to F(x)$ at every $x$', u < 0 && v < 0, u < 0 && v < 0 ? 'Both values come up from below, so even the jump points agree.' : `It fails at ${u > 0 ? a : b}, where $X_n$ is still just above the jump.`],
    ], { data: { a, b, p, u, v, k } });
  }],
  [1700, 100, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), c = pick(r, [1, 1, 2, 3, 4]), d = pick(r, [1, -1, 2, -2, 3]), s = a * c, t = b * Math.abs(d);
    return nums(`$X_n \\to N(0, ${a * a})$ and $Y_n \\to N(0, ${b * b})$ in distribution, where the second number is the variance. Nothing is known about how $X_n$ and $Y_n$ depend on each other. If $${co(c)}X_n ${d < 0 ? '-' : '+'} ${co(Math.abs(d))}Y_n$ has a normal limit in distribution, and the pairs are jointly normal, between which values can its variance lie?`, [['Least', (s - t) ** 2], ['Greatest', (s + t) ** 2]], [`The two parts have standard deviations ${s} and ${t}. The variance of the sum is $${s * s} + ${t * t} + 2\\rho \\cdot ${s} \\cdot ${t}$, with the sign of $\\rho$ free.`, `$\\rho = -1$ gives $(${s} - ${t})^2 = ${(s - t) ** 2}$ and $\\rho = 1$ gives $(${s} + ${t})^2 = ${(s + t) ** 2}$.`, `Independence would give ${s * s + t * t}, but that has to be known. If $Y_n$ tended to a constant, the question would not arise: that is what Slutsky’s theorem uses.`], { data: { a, b, c, d } });
  }],
  [1900, 120, (r) => {
    const k = int(r, 0, 3), t = int(r, 1, 30), al = pick(r, [0.5, 1, 1.5, 2, 3, 4]), nth = al === 1 ? 'n' : al === 0.5 ? 'n^{2}' : `n^{1/${al}}`, x = tidy(int(r, 10, 200) / 50), y = tidy(int(r, 1, 30) * t / 10);
    const [ask, v, st] = [
      [`$M_n$ is the largest of $n$ independent uniform numbers on $(0, ${t})$. What does $P(n(${t} - M_n) > ${y})$ tend to?`, Math.exp(-y / t), [`$n(${t} - M_n) > ${y}$ means that all $n$ numbers are below $${t} - \\frac{${y}}{n}$.`, `The probability is $\\left(1 - \\frac{${tidy(y / t)}}{n}\\right)^n \\to e^{-${tidy(y / t)}}$.`]],
      [`$P(X_i > x) = x^{-${al}}$ for $x \\ge 1$, independently. $M_n$ is the largest of $X_1, \\dots, X_n$. What does $P\\left(M_n \\le ${x}\\,${nth}\\right)$ tend to?`, Math.exp(-(x ** -al)), [`One value exceeds $${x}\\,${nth}$ with probability $\\frac{${x}^{-${al}}}{n} \\approx \\frac{${round(x ** -al, 4)}}{n}$.`, `None of the $n$ does with probability $\\left(1 - \\frac{${round(x ** -al, 4)}}{n}\\right)^n \\to e^{-${round(x ** -al, 4)}}$.`]],
      [`$X_1, X_2, \\dots$ are independent exponentials with rate 1, and $M_n$ is the largest of the first $n$. What does $P(M_n - \\ln n \\le ${tidy(x - 2)})$ tend to?`, Math.exp(-Math.exp(2 - x)), [`One value exceeds $\\ln n ${x < 2 ? '-' : '+'} ${tidy(Math.abs(x - 2))}$ with probability $\\frac{e^{${tidy(2 - x)}}}{n} \\approx \\frac{${round(Math.exp(2 - x), 4)}}{n}$.`, `None of the $n$ does with probability $\\left(1 - \\frac{${round(Math.exp(2 - x), 4)}}{n}\\right)^n \\to e^{-${round(Math.exp(2 - x), 4)}}$.`]],
      [`$K_n$ counts the trials up to the first success, when each trial succeeds with probability $\\frac{${t}}{n}$. What does $P(K_n > ${tidy(x / 10)}n)$ tend to?`, Math.exp((-t * x) / 10), [`$K_n > ${tidy(x / 10)}n$ means that about $${tidy(x / 10)}n$ trials in a row fail.`, `The probability is about $\\left(1 - \\frac{${t}}{n}\\right)^{${tidy(x / 10)}n} \\to e^{-${tidy((t * x) / 10)}}$.`]],
    ][k]; if (v < 0.02 || v > 0.98) return null;
    return dp(ask, v, 3, [...st, `That is about ${round(v, 4)}. The variables never settle, but their distribution does, and the limit need not be normal.`], { data: { k, t, al, x, y } });
  }],
];

const G = [['\\frac{p}{1 - p}', '\\frac{1}{(1 - p)^2}', (p) => (1 - p) ** -2, (p) => p / (1 - p), 'odds'], ['\\ln\\frac{p}{1 - p}', '\\frac{1}{p(1 - p)}', (p) => 1 / (p * (1 - p)), (p) => Math.log(p / (1 - p)), 'log-odds'], ['\\ln p', '\\frac1p', (p) => 1 / p, (p) => Math.log(p), 'log of the chance'], ['\\frac1p', '-\\frac{1}{p^2}', (p) => p ** -2, (p) => 1 / p, 'mean number of trials to a success'], ['\\sqrt p', '\\frac{1}{2\\sqrt p}', (p) => 0.5 / Math.sqrt(p), (p) => Math.sqrt(p), 'square root of the chance'], ['p^2', '2p', (p) => 2 * p, (p) => p * p, 'chance of two successes in a row']];
const through = [
  [1650, 130],
  [1750, 120], [1850, 110, (r) => {
    const j = pick(r, [-6, -4, -3, -2, -1, 1, 2, 3, 5, 6, 7, 8]), c = int(r, 1, 200), a = 1 - j / 4, th = j === 2 ? '\\theta' : `\\theta^{${j / 2}}`;
    return nums(`For every $\\theta > 0$, $\\sqrt n(T_n - \\theta)$ tends in distribution to a normal with mean 0 and variance $${c === 1 ? '' : c}${th}$. For which power $a \\ne 0$ does $\\sqrt n(T_n^a - \\theta^a)$ have a limiting variance that is the same for every $\\theta$? And what is that variance?`, [['a', a], ['Variance', a * a * c, 0.0011]], [`$x^a$ has slope $a\\theta^{a - 1}$ at $\\theta$, so the limiting variance is $a^2\\theta^{2a - 2} \\cdot ${c === 1 ? '' : c}${th}$.`, `$\\theta$ cancels when $2a - 2 ${j < 0 ? '-' : '+'} ${Math.abs(j / 2)} = 0$, so $a = ${a}$.`, `What is left is $${a}^2 \\times ${c} = ${tidy(a * a * c)}$.`.replace(/\$(-[\d.]+)\^2/, '$($1)^2'), 'The curve is chosen steep where the noise is small and shallow where it is large. This is called stabilising the variance.'], { data: { j, c } });
  }],
  [2000, 140, (r) => {
    const s2 = int(r, 1, 30), k = int(r, 0, 4), t = k === 3 ? pick(r, [1, 2, 4, 5, 10]) : int(r, 1, 9), w = int(r, 2, 6);
    const [g, d2] = [[`x(${2 * t} - x)`, -2], [`x^3 - ${3 * t * t}x`, 6 * t], [`\\cos(${w}(x - ${t}))`, -w * w], [`x + \\frac{${t * t}}{x}`, 2 / t], [`e^{${w}(x - ${t})} - ${w}x`, w * w]][k], c = (d2 * s2) / 2;
    return nums(`$\\sqrt n(T_n - ${t})$ tends in distribution to a normal with mean 0 and variance ${s2}. Let $g(x) = ${g}$, for which $g'(${t}) = 0$. What are the mean and variance of the limit of $n\\left(g(T_n) - g(${t})\\right)$?`, [['Mean', c, Math.max(0.001, Math.abs(c) / 1e4)], ['Variance', 2 * c * c, Math.max(0.001, (c * c) / 1e4)]], [`The slope is 0 at ${t}, so the next Taylor term decides: $g(T_n) - g(${t}) \\approx \\frac12 g''(${t})(T_n - ${t})^2$, with $g''(${t}) = ${tidy(d2)}$.`, `$n(T_n - ${t})^2$ tends to $${co(s2)}Z^2$ with $Z$ standard normal. So the limit is $${tidy(c)}Z^2$.`.replace('$1Z', '$Z').replace('$-1Z', '$-Z'), '$E[Z^2] = 1$ and $\\mathrm{Var}(Z^2) = E[Z^4] - 1 = 2$.', `Mean ${tidy(c)}, variance $2 \\times ${tidy(c * c)} = ${tidy(2 * c * c)}$. At a flat point the error is smaller, of order $\\frac1n$, and lies all on one side.`], { data: { s2, k, t, w } });
  }],
];
void weighted; void plural; void LAWS;

export default [
  S('how-it-converges', 'In which sense does it converge?', how, 22),
  S('laws-and-values', 'Same distribution, different values', law, '22.1'),
  S('limits-through-functions', 'Limits pushed through functions', through, '22.2'),
];
