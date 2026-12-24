// Chapter 18, second pass: reading a distribution off its transform, telling one from its fingerprint, spinning averages, family lines.
import { int, pick, sample, shuffle, round } from '../kit.js';
import { Q, T, val, add, mul, sub, pow, sum, tidy, num, dp, nums, exact, claims, truths, proof, faulty, S, chance, split, plural, range, list, inUnit } from './tools.js';

const poly = (w, D, ks, z = 's') => ks.map((k, i) => `${T(Q(w[i], D))}${k ? `${z}${k > 1 ? `^{${k}}` : ''}` : ''}`).join(' + ');
const coef = (c) => (c === 1 ? '' : c === -1 ? '-' : tidy(c));
const et = (c) => `e^{${coef(c)}t}`;

const racks = [
  [1300, 100, (r) => {
    const n = int(r, 3, 4), D = pick(r, [8, 10, 12, 20]), w = split(r, D, n), ks = sample(r, range(0, 7), n).sort((a, b) => a - b), at = (s) => sum(ks.map((k, i) => mul(Q(w[i], D), pow(Q(s), k)))), zero = ks[0] === 0 ? Q(w[0], D) : Q(0), even = sum(ks.map((k, i) => (k % 2 ? Q(0) : Q(w[i], D)))), mean = sum(ks.map((k, i) => Q(w[i] * k, D))), i = int(r, 0, n - 2), j = i + 1, two = ks[i] + ks[j], pair = sum(ks.flatMap((a, u) => ks.map((b, v) => (a + b === two ? Q(w[u] * w[v], D * D) : Q(0))))), top = ks.at(-1);
    return claims(r, `$X$ has probability generating function $G(s) = ${poly(w, D, ks)}$. Which statements are true?`, [
      ['zero', (v) => `$P(X = 0) = ${v}$`, zero, [Q(w[0], D), Q(1), Q(w[1], D)], `$P(X = 0) = G(0) = ${T(zero)}$, the term without $s$.`],
      ['flip', (v) => `$G(-1) = ${v}$`, at(-1), [Q(1), Q(-1), even], `Odd powers change sign, so $G(-1)$ is $P(\\text{even}) - P(\\text{odd})$.`],
      ['even', (v) => `$X$ is even with probability $${v}$`, even, inUnit([Q(1, 2), sub(1, even), at(-1)]), 'Add the coefficients of the even powers. This is $\\frac{1 + G(-1)}{2}$.'],
      ['mean', (v) => `The mean of $X$ is $${v}$`, mean, [Q(sum(ks.map((k) => Q(k)))[0], n), at(2), sum([mean, Q(1)])], 'The mean is $G\'(1)$: each power times its coefficient.'],
      ['pair', (v) => `Two independent copies of $X$ add to ${two} with probability $${v}$`, pair, [Q(w[i] * w[j], D * D), Q(w[i] + w[j], D)], `It is the coefficient of $s^{${two}}$ in $G(s)^2$, and every way of making ${two} counts, in either order.`],
      ['deg', (v) => `$G(s)^3$ has degree ${v}`, 3 * top, [top + 3, top ** 3], `Exponents add: three copies reach at most $3 \\times ${top}$.`],
    ], { data: { w, D, ks, two } });
  }],
  [1500, 120],
  [1700, 120, (r) => {
    const kinds = sample(r, ['bin', 'poi', 'geo'], 2), it = kinds.map((k) => { const n = int(r, 2, 9), p = int(r, 2, 18) / 20, l = int(r, 1, 30) / 20; return { bin: { t: `the number of heads in ${n} tosses of a coin with chance ${p} of heads`, g: `(${tidy(1 - p)} - ${p})^{${n}}`, v: (1 - 2 * p) ** n, n, p }, poi: { t: `a Poisson count with mean ${l}`, g: `e^{-${tidy(2 * l)}}`, v: Math.exp(-2 * l), l }, geo: { t: `the number of failures before the first success, at success chance ${p}`, g: `\\frac{${p}}{1 + ${tidy(1 - p)}}`, v: p / (2 - p), p } }[k]; }), G = it.reduce((a, b) => a * b.v, 1), odd = r() < 0.5, v = (1 + (odd ? -G : G)) / 2; if (Math.abs(G) < 0.02) return null;
    return dp(`$N$ is ${it.map((x) => x.t).join(', plus, independently, ')}. What is the probability that $N$ is ${odd ? 'odd' : 'even'}?`, v, 3, ['Put $s = -1$ into $G(s) = E[s^N]$. Even values count $+1$ and odd ones $-1$, so $G(-1) = P(\\text{even}) - P(\\text{odd})$.', `$G(-1) = ${it.map((x) => x.g).join(' \\times ')} \\approx ${round(G, 4)}$.`, `The two probabilities add to 1, so $P(\\text{${odd ? 'odd' : 'even'}}) = \\frac{1 ${odd ? '-' : '+'} G(-1)}{2} \\approx ${round(v, 4)}$.`, 'One value of the function has done an endless sum.'], { data: { kinds, it: it.map(({ n, p, l }) => ({ n, p, l })), odd } });
  }],
  [1850, 140, (r) => {
    const w = split(r, 10, 3).map((x) => x / 10), l = int(r, 2, 40) / 10, p = int(r, 1, 6) / 10, n = int(r, 3, 12), kind = pick(r, ['poi', 'geo', 'bin']), one = r() < 0.4, z = w[0], [who, buys] = pick(r, [['Customers', 'coffees'], ['Visitors', 'tickets'], ['Swimmers', 'towels'], ['Guests', 'desserts']]);
    const [say, G, dG, f] = { poi: [`is Poisson with mean ${l}`, Math.exp(l * (z - 1)), l * Math.exp(l * (z - 1)), `e^{${l}(s - 1)}`], geo: [`is $k$ with probability $${p}(${tidy(1 - p)})^k$ for $k = 0, 1, 2, \\dots$`, p / (1 - (1 - p) * z), (p * (1 - p)) / (1 - (1 - p) * z) ** 2, `\\frac{${p}}{1 - ${tidy(1 - p)}s}`], bin: [`is binomial with ${n} trials and success probability ${p}`, (1 - p + p * z) ** n, n * p * (1 - p + p * z) ** (n - 1), `(${tidy(1 - p)} + ${p}s)^{${n}}`] }[kind], v = one ? dG * w[1] : G; if (v < 0.01) return null;
    return dp(`The number of ${who.toLowerCase()} in an hour ${say}. Each independently buys 0, 1 or 2 ${buys}, with probabilities ${w.join(', ')} in that order. What is the probability that ${one ? `exactly one ${buys.replace(/s$/, '')} is` : `no ${buys} are`} sold?`, v, 3, [`The count of ${who.toLowerCase()} has $G(s) = ${f}$. One of them has $H(s) = ${w[0]} + ${w[1]}s + ${w[2]}s^2$.`, `Given $n$ of them, the total has $H(s)^n$. Average over $n$: the total has $G(H(s))$.`, one ? `The coefficient of $s$ is the slope at 0: $G'(H(0))H'(0) = G'(${w[0]}) \\times ${w[1]} \\approx ${round(v, 4)}$.` : `Put $s = 0$: $G(H(0)) = G(${w[0]}) \\approx ${round(v, 4)}$.`, 'A random number of random pieces means one function inside the other.'], { data: { kind, w, l, p, n, one } });
  }],
];

const prints = [
  [1500, 110, (r) => {
    const p = () => int(r, 1, 9) / 10, make = [
      () => { const w = p(), a = int(r, 1, 6), b = -int(r, 1, 6); return [`$${w}${et(a)} + ${tidy(1 - w)}${et(b)}$`, true, `The value ${a} with probability ${w}, otherwise ${b}.`, [[w, a], [1 - w, b]]]; },
      () => { const w = p(), v = int(r, 1, 9) / 10, a = int(r, 1, 6); if (Math.abs(w + v - 1) < 1e-9) return null; return [`$${w} + ${v}${et(a)}$`, false, `At $t = 0$ it is ${tidy(w + v)}, but $E[e^0]$ is always 1.`, [[w, 0], [v, a]]]; },
      () => { const w = 1 + p(), a = int(r, 1, 4), b = a + int(r, 1, 3); return [`$${tidy(w)}${et(a)} - ${tidy(w - 1)}${et(b)}$`, false, 'It is 1 at $t = 0$, but one weight is negative, and a probability cannot be.', [[w, a], [1 - w, b]]]; },
      () => { const m = int(r, -5, 6), v = int(r, 1, 6); if (!m) return null; return [`$e^{${coef(m)}t + ${coef(v)}t^2}$`, true, `Normal with mean ${m} and variance ${2 * v}.`, { m, v }]; },
      () => { const m = int(r, -5, 6), v = int(r, 1, 6); if (!m) return null; return [`$e^{${coef(m)}t - ${coef(v)}t^2}$`, false, `The variance would be ${-2 * v}.`, { m, v: -v }]; },
      () => { const c = int(r, 2, 9); return [`$1 + ${c}t$`, false, `The mean would be ${c} and the mean square 0, so the variance would be ${-c * c}.`, { lin: c }]; },
      () => { const c = int(r, 1, 9); return [`$\\cos(${coef(c)}t)$`, false, `The mean square would be the second derivative at 0, which is ${-c * c}.`, { cos: c }]; },
      () => { const c = int(r, 2, 12); return [`$\\frac{${c}}{${c} - t}$ for $t < ${c}$`, true, `Exponential with rate ${c}.`, { rate: c }]; },
      () => { const l = int(r, 1, 9), a = int(r, 1, 4); return [`$e^{${coef(l)}(${et(a)} - 1)}$`, true, `${a === 1 ? 'A' : `${a} times a`} Poisson count with mean ${l}.`, { l, a }]; },
    ].map((f) => f());
    if (make.some((x) => !x)) return null; const it = sample(r, make, 4); return truths(r, 'Which of these could be $E[e^{tX}]$ for some random variable $X$, for all $t$ near 0?', it.map((x) => x.slice(0, 3)), { head: 'Function of t', yes: 'could be', no: 'could not', data: { f: it.map((x) => x[3]) } });
  }],
  [1600, 110, (r) => {
    const kind = pick(r, ['bin', 'poi', 'geo']), b = int(r, -5, 9), a = int(r, 1, 5), n = int(r, 2, 7), p = int(r, 1, 9) / 10, l = int(r, 1, 6), k = int(r, 0, kind === 'bin' ? n : 6), at = a * k + b, q = tidy(1 - p); if (!b || (a === 1 && b < 0)) return null;
    const C = (N, K) => { let o = 1; for (let i = 0; i < K; i++) o = (o * (N - i)) / (i + 1); return o; }, [f, v, w] = { bin: [`(${q} + ${p}${et(a)})^{${n}}`, C(n, k) * p ** k * (1 - p) ** (n - k), `binomial, ${n} trials, chance ${p}`], poi: [`e^{${coef(l)}(${et(a)} - 1)}`, (Math.exp(-l) * l ** k) / C(k, k) / range(1, Math.max(1, k)).reduce((x, y) => x * y, 1), `Poisson with mean ${l}`], geo: [`\\frac{${p}}{1 - ${q}${et(a)}}`, p * (1 - p) ** k, `the number of failures before a success, chance ${p}`] }[kind]; if (v < 0.005) return null;
    return dp(`$X$ has moment generating function $M(t) = ${et(b)}${kind === 'geo' ? ' \\cdot ' : ''}${f}$ for $t$ near 0. What is $P(X = ${at})$?`, v, 3, [`$E[e^{t(aN + b)}] = e^{bt}M_N(at)$: a shift comes out as a factor, and a scale goes inside.`, `So $X = ${a === 1 ? '' : a}N ${b < 0 ? '-' : '+'} ${Math.abs(b)}$, where $N$ is ${w}.`, `$X = ${at}$ means $N = ${k}$, with probability about ${round(v, 4)}.`, 'The function is finite near 0, so no other distribution can share it.'], { data: { kind, a, b, n, p, l, at } });
  }],
  [1800, 120, (r) => {
    const kind = pick(r, ['atom', 'mix', 'sum', 'shift']), a = int(r, 1, 9), b = int(r, 1, 9), w = int(r, 1, 9) / 10, u = tidy(1 - w), x = int(r, 1, 30) / 20, c = int(r, 1, 4), M = (k) => `\\frac{${k}}{${k} - t}`, E = (k, y) => (y > 0 ? Math.exp(-k * y) : 1); if (kind === 'mix' && a === b) return null; const X = kind === 'shift' ? tidy(x + c) : x;
    const [f, v, says] = { atom: [`${w} + ${u} \\cdot ${M(a)}`, (1 - w) * E(a, x), [`A weighted average of 1 and $${M(a)}$: with probability ${w} the value is 0, otherwise it is exponential with rate ${a}.`, `$${u} \\times e^{-${tidy(a * x)}}$`]], mix: [`${w} \\cdot ${M(a)} + ${u} \\cdot ${M(b)}`, w * E(a, x) + (1 - w) * E(b, x), [`A weighted average: with probability ${w} a wait at rate ${a}, otherwise one at rate ${b}. It is not a sum of waits.`, `$${w}e^{-${tidy(a * x)}} + ${u}e^{-${tidy(b * x)}}$`]], sum: [`\\left(${M(a)}\\right)^2`, E(a, x) * (1 + a * x), [`A product: the sum of two independent waits, each at rate ${a}.`, `It exceeds ${x} if at most one arrival comes by then: $e^{-${tidy(a * x)}}(1 + ${tidy(a * x)})$`]], shift: [`${et(c)} \\cdot ${M(a)}`, E(a, x), [`The factor $${et(c)}$ is a shift: a fixed ${c}, then a wait at rate ${a}.`, `The wait must exceed $${X} - ${c} = ${x}$: $e^{-${tidy(a * x)}}$`]] }[kind]; if (v < 0.005) return null;
    return dp(`$X$ has moment generating function $${f}$ for $t$ near 0. What is $P(X > ${X})$?`, v, 3, ['Adding with weights means a choice between cases. Multiplying means adding independent pieces.', says[0], `${says[1]}, about ${round(v, 4)}.`], { data: { kind, a, b, w, x, c, X } });
  }],
  [1900, 130, (r) => {
    const l = int(r, 1, 30), c = int(r, 1, 9), n = int(r, 2, 60), v = int(r, 1, 60) / 10, m = int(r, 1, 30), a = int(r, 2, 6), b = int(r, 1, 20), w = int(r, 1, 9), ln = v === 1 ? '' : v;
    return faulty(r, [
      { bad: 2, claim: `$\\ln X$ is normal with mean ${m} and variance ${v}. $Y > 0$ has the same moments: $E[Y^n] = E[X^n]$ for every $n = 1, 2, 3, \\dots$ Then $Y$ has the same distribution as $X$.`, lines: ['The moments $E[X^n]$ are all finite.', 'So the series $\\sum E[X^n]\\frac{t^n}{n!}$ and $\\sum E[Y^n]\\frac{t^n}{n!}$ agree term by term.', 'For small $t > 0$ these series converge, to $E[e^{tX}]$ and $E[e^{tY}]$.', 'Two variables with equal moment generating functions near 0 have the same distribution.'], why: 'Here $E[X^n]$ grows faster than $n!$, so the series diverges for every $t > 0$.', fix: `$E[X^n] = e^{${m}n + ${tidy(v / 2)}n^2}$. Other distributions do share these moments.` },
      { bad: 1, claim: `$X$ is exponential with rate ${l} and $Y = ${coef(c)}X$. Then $E[e^{t(X + Y)}] = \\frac{${l}}{${l} - t} \\cdot \\frac{${l}}{${l} - ${coef(c)}t}$ for small $t$.`, lines: ['$e^{t(X + Y)} = e^{tX}e^{tY}$ for every outcome.', 'So $E[e^{t(X + Y)}] = E[e^{tX}]E[e^{tY}]$.', `$E[e^{tX}] = \\frac{${l}}{${l} - t}$, and $E[e^{tY}] = \\frac{${l}}{${l} - ${coef(c)}t}$.`], why: 'The mean of a product splits only for independent factors. Here $Y$ is fixed by $X$.', fix: `$X + Y = ${c + 1}X$, so the right answer is $\\frac{${l}}{${l} - ${c + 1}t}$.` },
      { bad: 2, claim: `$X_1, \\dots, X_{${n}}$ are independent, each with characteristic function $e^{-${coef(c)}|t|}$. Then their average has characteristic function $e^{-${tidy(round(c / n, 4))}|t|}$.`, lines: [`The sum has characteristic function $(e^{-${coef(c)}|t|})^{${n}} = e^{-${c * n}|t|}$.`, `Dividing a variable by ${n} replaces $t$ by $\\frac{t}{${n}}$.`, `So the average has $e^{-${tidy(round(c / n, 4))}|t|}$.`, 'It is more tightly packed than one observation.'], why: `Replacing $t$ in $e^{-${c * n}|t|}$ gives $e^{-${coef(c)}|t|}$ again.`, fix: 'The average is spread exactly like a single one. Averaging Cauchy values gains nothing.', says: [] },
      { bad: -1, claim: `$X$ is normal with mean ${m} and variance ${w}. Then $${a}X + ${b}$ is normal with mean ${a * m + b} and variance ${a * a * w}.`, lines: [`$E[e^{tX}] = e^{${coef(m)}t + ${tidy(w / 2)}t^2}$.`.replace('+ 1t', '+ t'), `$E[e^{t(${a}X + ${b})}] = e^{${coef(b)}t}E[e^{${a}tX}]$, as the shift does not depend on $X$.`, `This is $e^{${coef(b)}t}e^{${a * m}t + ${tidy((a * a * w) / 2)}t^2} = e^{${a * m + b}t + ${tidy((a * a * w) / 2)}t^2}$.`, `It is the function of a normal with mean ${a * m + b} and variance ${a * a * w}, and it is finite near 0, so no other distribution has it.`], steps: ['The last line needs the function to be finite near 0. Here it is finite everywhere.'] },
    ], ['The exponents have been added wrongly.', 'This holds only for discrete variables.', 'The limit has not been shown to exist.'], { data: { l, c, n, v, m, a, b, w } });
  }],
];
void num;

const spins = [
  [1500, 110, (r) => {
    const n = 4, w = split(r, 20, n), from = int(r, -2, 1), ks = range(from, from + 3), half = r() < 0.75, mult = int(r, 1, 2), vals = ks.map((k) => k * mult), t = half ? '\\frac{\\pi}{2}' : '\\pi', turn = half ? 1 : 2, m4 = (x) => ((x % 4) + 4) % 4, re = sum(vals.map((k, i) => mul([1, 0, -1, 0][m4(k * turn)], Q(w[i], 20)))), im = sum(vals.map((k, i) => mul([0, 1, 0, -1][m4(k * turn)], Q(w[i], 20))));
    if (!val(re) && !val(im)) return null;
    return nums(`$X$ takes the values ${vals.join(', ')} with probabilities ${w.map((x) => x / 20).join(', ')}. What are the real and imaginary parts of $\\varphi(${t})$, where $\\varphi(t) = E[e^{itX}]$?`, [['Real part', val(re)], ['Imaginary part', val(im)]], [`Each value $x$ becomes an arrow of length 1, turned by $${t} \\times x$, that is by ${half ? 'a quarter turn' : 'half a turn'} for each unit.`, `The arrows point to ${vals.map((k) => ['1', 'i', '-1', '-i'][m4(k * turn)]).map((x) => `$${x}$`).join(', ')}.`, `Average them with the probabilities: $${tidy(val(re))}$ and $${tidy(val(im))}$.`, 'An average of arrows of length 1 can never be longer than 1. That is why this transform always exists.'], { data: { vals, w: w.map((x) => x / 20), t: half ? Math.PI / 2 : Math.PI } });
  }],
  [1700, 120, (r) => {
    const m = int(r, -4, 5), s2 = int(r, 1, 9), a = int(r, 2, 5), b = int(r, 1, 6), n = int(r, 2, 6); if (!m) return null; const E2 = s2 + m * m;
    return claims(r, `$X$ is any random variable with mean ${m} and variance ${s2}, and $\\varphi(t) = E[e^{itX}]$. Which statements must be true?`, [
      ['d1', (v) => `$\\varphi'(0) = ${v}$`, `${coef(m)}i`, [`${m}`, `${coef(-m)}i`], `The slope at 0 is $iE[X]$.`],
      ['d2', (v) => `$\\varphi''(0) = ${v}$`, `${-E2}`, [`${-s2}`, `${E2}`, `${s2}`], `It is $i^2E[X^2] = -(${s2} + ${m * m})$.`],
      ['size', (v) => `$|\\varphi(t)| \\le ${v}$ for every real $t$`, 1, [Q(1, 2)], 'An average of arrows of length 1 is at most 1 long, and exactly 1 at $t = 0$.'],
      ['real', '$\\varphi(t)$ is real for every $t$', false, `That needs $X$ and $-X$ to be alike, but the mean is ${m}, not 0.`],
      ['aff', (v) => `$${a}X + ${b}$ has characteristic function $${v}$`, `e^{${coef(b)}it}\\varphi(${a}t)`, [`e^{${coef(b)}it}\\varphi(t)^{${a}}`, `${a}\\varphi(t) + ${b}`], 'The shift comes out as a turning factor. The scale goes inside.'],
      ['copies', (v) => `The sum of ${n} independent copies of $X$ has characteristic function $${v}$`, `\\varphi(t)^{${n}}`, [`\\varphi(${n}t)`, `${n}\\varphi(t)`], `Independent pieces multiply. $\\varphi(${n}t)$ belongs to $${n}X$, one draw scaled up.`],
      ['conj', '$\\varphi(-t)$ is the complex conjugate of $\\varphi(t)$', true, 'Turning every arrow the other way mirrors the average.'],
      ['zero', '$\\varphi(t)$ is never 0', false, 'A fair choice between two values already gives 0 somewhere: opposite arrows cancel.'],
    ], { data: { m, s2, a, b, n } });
  }],
  [1750, 120, (r) => {
    const kind = pick(r, ['avg', 'sum', 'mix']), c = int(r, 1, 5), n = int(r, 2, 30), d = int(r, 1, 5), a = int(r, 1, 6), b = int(r, 1, 6), S0 = { avg: c, sum: n * c, mix: a * c + b * d }[kind], x = Math.max(1, round(S0 * pick(r, [0.25, 0.5, 1, 1.5, 2, 3, 5]))), out = r() < 0.5, p = (2 / Math.PI) * Math.atan(x / S0), v = out ? 1 - p : p, cx = (k) => `e^{-${coef(k)}|t|}`;
    const [ask, step] = { avg: [`${n} independent variables each have characteristic function $${cx(c)}$, the Cauchy distribution with scale ${c}. $W$ is their average.`, `$W$ has $\\left(e^{-${coef(c)}|t|/${n}}\\right)^{${n}} = ${cx(c)}$: scale ${c}, just like one of them.`], sum: [`${n} independent variables each have characteristic function $${cx(c)}$, the Cauchy distribution with scale ${c}. $W$ is their sum.`, `$W$ has $\\left(${cx(c)}\\right)^{${n}} = ${cx(n * c)}$: scale ${n * c}.`], mix: [`$X$ and $Y$ are independent, with characteristic functions $${cx(c)}$ and $${cx(d)}$. These are Cauchy distributions with scales ${c} and ${d}. $W = ${coef(a)}X - ${coef(b)}Y$.`, `$W$ has $\\varphi_X(${coef(a)}t)\\varphi_Y(-${coef(b)}t) = e^{-${a * c}|t|}e^{-${b * d}|t|}$: scale ${S0}. The scales add, minus sign or not.`] }[kind];
    return dp(`${ask} At scale $c$, a Cauchy value lies within $x$ of 0 with probability $\\frac{2}{\\pi}\\arctan\\frac{x}{c}$. What is $P(|W| ${out ? '>' : '\\le'} ${x})$?`, v, 3, [step, `$\\frac{2}{\\pi}\\arctan\\frac{${x}}{${S0}} \\approx ${round(p, 4)}$${out ? `, so outside is about ${round(v, 4)}` : ''}.`, 'For variables with a variance, spreads add as squares. For Cauchy variables, scales add as they are, so averaging gains nothing.'], { data: { kind, c, d, n, a, b, x, out } });
  }],
  [1950, 150, (r) => {
    const m = int(r, 1, 30), v = int(r, 2, 40), sm = m === 1 ? 'n' : `${m}n`;
    return proof(`$X_1, X_2, \\dots$ are independent copies of a variable with mean ${m} and variance ${v}. Then $Z_n = \\frac{X_1 + \\dots + X_n - ${sm}}{\\sqrt{${v}n}}$ tends in distribution to a standard normal.`, [
      `Let $Y_k = \\frac{X_k - ${m}}{\\sqrt{${v}}}$, with characteristic function $\\varphi$. Each $Y_k$ has mean 0 and variance 1, and $Z_n = \\frac{Y_1 + \\dots + Y_n}{\\sqrt n}$.`,
      'By independence and scaling, $Z_n$ has characteristic function $\\varphi\\left(\\frac{t}{\\sqrt n}\\right)^n$.',
      'For large $n$ only $\\varphi$ near 0 matters in this formula. There two finite moments give $\\varphi(u) = 1 - \\frac{u^2}{2} + o(u^2)$.',
      'Put $u = \\frac{t}{\\sqrt n}$: the function of $Z_n$ is $\\left(1 - \\frac{t^2}{2n} + o\\left(\\frac1n\\right)\\right)^n$.',
      'This tends to $e^{-t^2/2}$ for each fixed $t$, as $(1 + \\frac{a_n}{n})^n \\to e^a$ when $a_n \\to a$.',
      'That limit is the function of a standard normal. By the continuity theorem, $Z_n$ converges to it in distribution.',
    ], ['Centring removes the first power of $u$, and scaling fixes the second. Nothing else about the $X_k$ survives the limit.'], { data: { m, v } });
  }],
];

const lines = [
  [1650, 130, (r) => {
    const D = pick(r, [8, 10, 12, 16, 20]), w = split(r, D, 3), [a, b, c] = w, m = Q(b + 2 * c, D), d = a >= c ? Q(1) : Q(a, c), k = int(r, 2, 3), g = int(r, 2, 4), two = add(add(Q(a, D), mul(Q(b, D), Q(a, D))), mul(Q(c, D), pow(Q(a, D), 2)));
    return claims(r, `Each individual independently has 0, 1 or 2 children, with probabilities $${w.map((x) => T(Q(x, D))).join('$, $')}$. The line starts with one individual. Which statements are true?`, [
      ['mean', (v) => `Generation ${g} has mean size $${v}$`, pow(m, g), [mul(m, g), m, Q(1)], `Each generation multiplies the mean by $${T(m)}$.`],
      ['sure', 'The line is certain to die out in the end', a >= c, `The mean number of children is $${T(m)}$. The line is doomed exactly when this is at most 1.`],
      ['ever', (v) => `The chance that it ever dies out is $${v}$`, d, [Q(a, D), Q(b, D), a >= c ? Q(a, a + c) : Q(1)], `It is the smaller root of $${T(Q(c, D))}s^2 + ${T(Q(b, D))}s + ${T(Q(a, D))} = s$, whose roots are 1 and $${T(Q(a, c))}$.`],
      ['start', (v) => `Starting from ${k} individuals, all lines die out with probability $${v}$`, pow(d, k), [mul(d, k)[0] > mul(d, k)[1] ? Q(1, k) : mul(d, k), Q(a, D)], `Independent lines must all fail: $${T(d)}$ to the power ${k}.`],
      ['two', (v) => `It is gone by generation 2 with probability $${v}$`, two, [pow(Q(a, D), 2), mul(Q(a, D), 2)], `$G(G(0)) = G(${T(Q(a, D))}) = ${T(two)}$`],
    ], { data: { w: w.map((x) => x / D), k, g } });
  }],
  [1800, 120, (r) => {
    const p = int(r, 20, 49), kind = pick(r, ['geo', 'two']), t = pick(r, [0.9, 0.95, 0.99, 0.999]), q = 100 - p, a = int(r, 5, 40), c = int(r, a + 2, 90), d = kind === 'geo' ? p / q : a / c, k = Math.ceil(Math.log(1 - t) / Math.log(d)), [who, what] = pick(r, [['colonists', 'a colony'], ['cells', 'a culture'], ['spores', 'a mould'], ['beetles', 'a beetle population']]); if (kind === 'two' && a + c > 100) return null; if (Math.abs(d ** k - (1 - t)) < 1e-5 || Math.abs(d ** (k - 1) - (1 - t)) < 1e-5) return null;
    return num(`Each member of ${what} independently has ${kind === 'geo' ? `$k$ offspring with probability $${p / 100} \\times ${q / 100}^k$, for $k = 0, 1, 2, \\dots$` : `no offspring with probability ${a / 100}, two with probability ${c / 100}, and otherwise one`}. How many ${who} must you start with to be at least ${tidy(t * 100)}% sure that the line never dies out?`, k, [kind === 'geo' ? `One line dies out with the smaller root of $\\frac{${p / 100}}{1 - ${q / 100}s} = s$. The roots are 1 and $\\frac{${p}}{${q}}$.` : `One line dies out with the smaller root of $${a / 100} + ${tidy(1 - (a + c) / 100)}s + ${c / 100}s^2 = s$. The roots are 1 and $\\frac{${a}}{${c}}$.`.replace(' + 0s', ''), `Independent lines all fail with probability $\\left(${T(kind === 'geo' ? Q(p, q) : Q(a, c))}\\right)^k$, which must be at most ${tidy(1 - t)}.`, `$k \\ge \\frac{\\ln ${tidy(1 - t)}}{\\ln ${round(d, 4)}} \\approx ${round(Math.log(1 - t) / Math.log(d), 2)}$, so ${k}.`], { data: { kind, p: p / 100, a: a / 100, c: c / 100, t } });
  }],
];
void chance; void shuffle; void plural;

export default [
  S('coat-rack', 'Reading a generating function', racks),
  S('fingerprints', 'Naming a law from its transform', prints),
  S('spinning-average', 'Characteristic functions', spins, '18.1'),
  S('lines-that-die', 'How many founders?', lines, 18),
];
