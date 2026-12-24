// Chapter 17, second pass: splitting a total, sliding one density past another, which families stay closed, and errors that add.
import { int, pick, sample, shuffle, choose, fact, round } from '../kit.js';
import { Q, T, val, add, mul, sub, div, pow, sum, tidy, num, dp, nums, exact, claims, truths, proof, faulty, S, chance, split, countDice, plural, range, pr } from './tools.js';

const splits = [
  [1300, 100, (r) => {
    const a = int(r, 3, 12), b = int(r, 3, 20), n = a * b, s = int(r, 3, a + b - 1), c = countDice(a, b, (x, y) => x + y === s), lo = Math.min(a, b), hi = Math.max(a, b), t = int(r, 3, a + b - 2), ct = countDice(a, b, (x, y) => x + y === t), mirror = a + b + 2 - t; if (a === b && r() < 0.6) return null;
    return claims(r, `Roll a fair die with ${a} sides and a fair die with ${b} sides, and add. Which statements are true?`, [
      ['s', (v) => `$P(\\text{total} = ${s}) = ${v}$`, Q(c, n), [Q(1, a + b - 1), Q(c + 1, n), Q(Math.min(s - 1, hi), n)], `Fix the first die at $k$ and the second must be $${s} - k$. That works for ${plural(c, 'value')} of $k$, out of ${n} pairs.`],
      ['modes', (v) => `The greatest probability is shared by ${plural(Number(v), 'total')}`, hi - lo + 1, [1, lo, hi], `Once every face of the smaller die fits, the count stays at ${lo}, from ${lo + 1} to ${hi + 1}: ${plural(hi - lo + 1, 'total')}.`],
      ['peak', (v) => `The greatest probability is $${v}$`, Q(1, hi), [Q(1, lo), Q(1, a + b - 1), Q(1, n)], `At best all ${lo} faces of the smaller die fit: $\\frac{${lo}}{${n}} = ${T(Q(1, hi))}$.`],
      ['mirror', `Totals ${t} and ${mirror} are equally likely`, true, `Turning both dice upside down sends a total $t$ to $${a + b + 2} - t$.`],
      ['near', `Totals ${t} and ${t + 1} are equally likely`, ct === countDice(a, b, (x, y) => x + y === t + 1), `They can be made in ${ct} and ${countDice(a, b, (x, y) => x + y === t + 1)} ways.`],
      ['mean', (v) => `The mean total is $${v}$`, Q(a + b + 2, 2), [Q(a + b, 2), Q(a + b + 1, 2)], `$${T(Q(a + 1, 2))} + ${T(Q(b + 1, 2))} = ${T(Q(a + b + 2, 2))}$`],
    ], { data: { a, b, s, t, mirror } });
  }],
  [1500, 120, (r) => {
    const D = pick(r, [5, 10]), p = int(r, 1, D - 1), w = split(r, 10, 3), x = [Q(p, D), Q(D - p, D)], y = w.map((k) => Q(k, 10)), s = range(0, 3).map((k) => sum(range(0, 1).filter((i) => k - i >= 0 && k - i <= 2).map((i) => mul(x[i], y[k - i])))), f = (q) => tidy(val(q)), step = int(r, 1, 9);
    return nums(`$X$ is 0 with probability ${f(x[0])} and ${step} with probability ${f(x[1])}. $Y$ is independent of $X$ and takes only the values ${step === 1 ? '0, 1, 2' : `0, ${step}, ${2 * step}`}. Their sum is ${range(0, 3).map((k) => k * step).join(', ')} with probabilities ${s.map(f).join(', ')}. What are $P(Y = ${step})$ and $P(Y = ${2 * step})$?`, [[`$P(Y = ${step})$`, f(y[1])], [`$P(Y = ${2 * step})$`, f(y[2])]], [`A sum of 0 needs both to be 0: $${f(x[0])} \\times P(Y = 0) = ${f(s[0])}$, so $P(Y = 0) = ${f(y[0])}$.`, `A sum of ${step} comes two ways: $${f(x[0])}P(Y = ${step}) + ${f(x[1])} \\times ${f(y[0])} = ${f(s[1])}$, so $P(Y = ${step}) = ${f(y[1])}$.`, `The rest is $P(Y = ${2 * step}) = ${f(y[2])}$, and $${f(x[1])} \\times ${f(y[2])} = ${f(s[3])}$ agrees.`, 'A convolution can be undone one step at a time, starting from the end where there is only one way.'], { data: { x: x.map(val), s: s.map(val) } });
  }],
  [1750, 120, (r) => {
    const l = int(r, 1, 20), m = int(r, 1, 20), [A, B, ev] = pick(r, [['the north door', 'the south door', 'visitors'], ['one phone line', 'the other line', 'calls'], ['the first web', 'the second web', 'flies'], ['one lens', 'the other lens', 'photons']]); if (l === m) return null; const e = (x) => `e^{-${x}}`;
    return proof(`The ${ev} at ${A} and at ${B} are independent Poisson counts with means ${l} and ${m}. Then their total is Poisson with mean ${l + m}.`, [
      `A total of $s$ means $k$ at ${A} and $s - k$ at ${B}, for some $k$ from 0 to $s$. These cases do not overlap.`,
      `By independence, $P(\\text{total} = s) = \\sum_{k=0}^{s} ${e(l)}\\frac{${l}^k}{k!} \\cdot ${e(m)}\\frac{${m}^{s-k}}{(s-k)!}$.`,
      `Take $\\frac{${e(l + m)}}{s!}$ outside. What is left is $\\sum_{k=0}^{s}\\binom{s}{k}${l}^k\\,${m}^{s-k}$.`,
      `By the binomial theorem this sum is $(${l} + ${m})^s = ${l + m}^s$.`,
      `So $P(\\text{total} = s) = ${e(l + m)}\\frac{${l + m}^s}{s!}$, the Poisson probability with mean ${l + m}.`,
    ], ['Every convolution starts the same way: list the ways to split the total, then add.', 'The binomial coefficients appear because each of the $s$ arrivals may have come from either side.'], { data: { l, m } });
  }],
];

/** Area of the cube [0,1]^n below x1 + ... + xn <= u. */
const under = (n, u) => sum(range(0, n).map((j) => { const h = sub(u, j); return val(h) > 0 ? mul((-1) ** j * choose(n, j), div(pow(h, n), fact(n))) : Q(0, 1); }));
const slide = [
  [1500, 100],
  [1700, 120, (r) => {
    const kind = pick(r, ['ee', 'ue', 'same']), a = int(r, 1, 8), b = int(r, 1, 8), s = int(r, 1, 30) / 10; if (kind === 'ee') { if (a === b) return null; const v = ((a * b) / (b - a)) * (Math.exp(-a * s) - Math.exp(-b * s)); if (v < 0.01) return null; return dp(`Two waits are independent and exponential, with rates ${a} and ${b}. What is the density of their total at ${s}?`, v, 3, [`Sum over the ways to split ${s}: $\\int_0^{${s}} ${a === 1 ? '' : a}e^{-${a === 1 ? '' : a}x} \\cdot ${b === 1 ? '' : b}e^{-${b === 1 ? '' : b}(${s} - x)}\\,dx$.`, `The integrand is a single exponential in $x$. The integral is $\\frac{${a * b}}{${b - a}}\\left(e^{-${tidy(a * s)}} - e^{-${tidy(b * s)}}\\right)$.`, `$\\approx ${round(v, 4)}$. With unequal rates it is not a gamma density.`], { data: { kind, a, b, s } }); }
    if (kind === 'same') { const v = a * a * s * Math.exp(-a * s); if (v < 0.01) return null; return dp(`Two waits are independent and exponential, both with rate ${a}. What is the density of their total at ${s}?`, v, 3, [`Every split $x + (${s} - x)$ has the same density, $${a}e^{-${a}x} \\cdot ${a}e^{-${a}(${s} - x)} = ${a * a}e^{-${tidy(a * s)}}$.`.replaceAll('1e^', 'e^').replaceAll('-1x', '-x').replaceAll('-1(', '-('), `Add over a length ${s} of splits: $${a * a} \\times ${s} \\times e^{-${tidy(a * s)}} \\approx ${round(v, 4)}$.`, 'This is a gamma density with shape 2.'], { data: { kind, a, s } }); }
    const L = b, F = (t) => (t > 0 ? 1 - Math.exp(-a * t) : 0), v = (F(s) - F(s - L)) / L; if (v < 0.01) return null; return dp(`$X$ is uniform on $(0, ${L})$ and $Y$ is exponential with rate ${a}, independently. What is the density of $X + Y$ at ${s}?`, v, 3, [`$X = x$ needs $Y = ${s} - x \\ge 0$, so $x$ runs from 0 to ${Math.min(L, s)}.`, `The density is $\\frac{1}{${L}}P(${Math.max(0, tidy(s - L))} \\le Y \\le ${s})$: a window of length ${L} slides over the density of $Y$.`, `$\\approx ${round(v, 4)}$`], { data: { kind, a, b: L, s } });
  }],
  [1750, 110, (r) => {
    const a = int(r, 1, 40), b = int(r, 2, 40), l = int(r, 1, 24), m = int(r, 2, 25), p = int(r, 5, 48) / 100, q = int(r, 52, 95) / 100; if (a >= b || l >= m) return null;
    return faulty(r, [
      { bad: 1, claim: `$X$ is uniform on $(0, ${a})$ and $Y$ on $(0, ${b})$, independently. Then $X + Y$ is uniform on $(0, ${a + b})$.`, lines: [`The sum takes values from 0 to ${a + b}.`, `Every value of the sum can be made in equally many ways.`, `So its density is the constant $${T(Q(1, a + b))}$.`], why: `A sum near 0 needs both near 0. A sum near $${T(Q(a + b, 2))}$ can be split in many ways.`, fix: `The density rises, stays at $${T(Q(1, b))}$ from ${a} to ${b}, and falls.` },
      { bad: 2, claim: `$X$ and $Y$ are independent, exponential with rates ${l} and ${m}. Then the density of $X + Y$ is $\\frac{${l * m}}{${m - l}}(e^{-${l}s} - e^{-${m}s})$ for every real $s$.`.replaceAll('-1s', '-s'), lines: ['The density of the sum at $s$ is $\\int f(x)g(s - x)\\,dx$ over all $x$.', 'The first factor is 0 unless $x > 0$, and the second unless $x < s$.', 'So the integral runs from 0 to $s$ for every real $s$.', 'Working it out gives the formula, for every real $s$.'], why: 'For $s < 0$ no $x$ satisfies both conditions, so the density there is 0.', fix: 'The formula holds for $s > 0$. For negative $s$ it would even be negative.' },
      { bad: 1, claim: `$X$ is 1 with probability ${p} and else 0. $Y$ is 1 with probability ${q} and else 0, independently. Then $X + Y$ is binomial with 2 trials.`, lines: ['$X + Y$ counts the successes in two independent trials.', 'A count of successes in independent trials is always binomial.', `The mean is ${tidy(p + q)}, so the success probability is ${tidy((p + q) / 2)}.`], why: 'The trials must also share one success probability. Here they do not.', fix: `$P(X + Y = 2) = ${tidy(p * q)}$, but the binomial would give ${tidy(((p + q) / 2) ** 2)}.` },
      { bad: -1, claim: `$X$ is uniform on $(0, ${a})$ and $Y$ on $(0, ${b})$, independently. Then the density of $X + Y$ at $s$ is $${T(Q(1, b))}$ for $${a} \\le s \\le ${b}$.`, lines: ['The density of the sum at $s$ is the integral of $f(x)g(s - x)$.', `$f(x) = ${T(Q(1, a))}$ for $0 < x < ${a}$, and $g(s - x) = ${T(Q(1, b))}$ for $s - ${b} < x < s$.`, `For $${a} \\le s \\le ${b}$ the second interval contains all of $(0, ${a})$.`, `So the integral is $${a} \\times ${T(Q(1, a))} \\times ${T(Q(1, b))} = ${T(Q(1, b))}$.`], steps: ['The short window sits wholly inside the long one, so sliding it changes nothing.'] },
    ], ['The density of a sum is the sum of the densities.', 'Independence is not enough to multiply the densities.', 'The two variables would have to have the same range.'], { data: { a, b, l, m, p, q } });
  }],
  [1900, 130, (r) => {
    const n = 3, L = int(r, 1, 12), D = pick(r, [2, 3, 4, 5, 6]), u = Q(int(r, 1, 3 * D - 1), D), k = 4 * val(u), kind = pick(r, ['cdf', 'dens', 'mix', 'mix']), pre = L === 1 ? 'Three numbers are drawn independently and uniformly from $(0, 1)$.' : `Three times are independent and uniform on $(0, ${L})$ minutes.`; const at = T(mul(u, L));
    if (kind === 'mix') { const a = int(r, 1, 6), b = int(r, 1, 6), c = int(r, 1, 6), s = int(r, 1, a + b + c - 1), V = [[0, 1], [a, -1], [b, -1], [c, -1], [a + b, 1], [a + c, 1], [b + c, 1]].reduce((t, [h, g]) => t + (s > h ? g * (s - h) ** 3 : 0), 0); return exact(`$X$, $Y$, $Z$ are independent and uniform on $(0, ${a})$, $(0, ${b})$ and $(0, ${c})$. What is $P(X + Y + Z \\le ${s})$?`, Q(V, 6 * a * b * c), [`The volume below $x + y + z = ${s}$ in the positive corner is $\\frac{${s}^3}{6}$.`, s > Math.min(a, b, c) ? 'Take away the parts where one variable runs past its limit. Each is a smaller copy of the same corner. Parts with two past their limits were taken twice, so put them back.' : `No variable can run past its limit when the sum is at most ${s}.`, `The volume left is $${T(Q(V, 6))}$. Divide by the box, ${a * b * c}: $${T(Q(V, 6 * a * b * c))}$.`], { data: { kind, a, b, c, s } }, 99999); }
    if (kind === 'cdf') { const v = under(n, u); return exact(`${pre} What is the probability that they add to at most $${at}$?`, v, [L === 1 ? 'The point is uniform in a unit cube, so find a volume.' : `Measure in units of ${L}: the point is uniform in a unit cube, and the sum must be at most $${T(u)}$.`, `The corner below the plane has volume $\\frac16 \\times ${pr(u)}^3 = ${T(div(pow(u, 3), 6))}$.`, k > 4 ? `It sticks out of the cube in 3 places, each a corner of side $${T(sub(u, 1))}$${k > 8 ? `, and these overlap in 3 corners of side $${T(sub(u, 2))}$` : ''}. Take away the 3${k > 8 ? ' and put back the 3 overlaps' : '. They do not overlap'}.` : 'It fits inside the cube, so nothing sticks out.', `$${T(v)} \\approx ${round(val(v), 4)}$`], { data: { kind, L, u: val(u) } }, 99999); }
    const d = sum(range(0, 3).map((j) => { const h = sub(u, j); return val(h) > 0 ? mul((-1) ** j * choose(3, j), div(pow(h, 2), 2)) : Q(0, 1); })), v = div(d, L); return exact(`${pre} What is the density of their total at $${at}$?`, v, [`${L === 1 ? '' : `Measure in units of ${L}, where the total is $${T(u)}$. `}Two of them have a tent density: $t$ up to 1, then $2 - t$.`, `The third slides a window of length 1 along the tent. The density is the area of tent between $${T(sub(u, 1))}$ and $${T(u)}$.`, `That area is $${T(d)}$${L === 1 ? '' : `. Back in minutes, divide by ${L}: $${T(v)}$`}.`, 'Flat, then a tent, then a curve made of three parabolas: each addition smooths it.'], { data: { kind, L, u: val(u) } }, 99999);
  }],
];

const family = [
  [1400, 90, (r) => {
    const a = int(r, 2, 15), b = int(r, 2, 15), p = int(r, 1, 9) / 10, q = int(r, 1, 9) / 10, l = int(r, 1, 9), m = int(r, 1, 9), mu = int(r, -9, 9), v = int(r, 1, 9); if (p === q || l === m || a === b) return null;
    const it = sample(r, [
      ['bin', `Binomial ${a} trials, chance ${p}, plus binomial ${b} trials, chance ${p}`, true, `One long run of ${a + b} trials: binomial again.`], ['binq', `Binomial ${a} trials, chance ${p}, plus binomial ${b} trials, chance ${q}`, false, 'The trials do not share one chance, so the count is not binomial.'],
      ['poi', `Poisson mean ${a} plus Poisson mean ${b}`, true, `Merged streams: Poisson with mean ${a + b}.`], ['gam', `Exponential rate ${l} plus exponential rate ${l}`, false, 'A sum of two waits is a gamma with shape 2, whose density is 0 at 0. It is not exponential.'],
      ['gamma', `Gamma shape ${a}, rate ${l}, plus gamma shape ${b}, rate ${l}`, true, `Shapes add when the rates agree: shape ${a + b}.`], ['gammaq', `Gamma shape ${a}, rate ${l}, plus gamma shape ${b}, rate ${m}`, false, 'The rates differ, so no single rate can describe the tail and the start.'],
      ['nor', `Normal mean ${mu}, variance ${v}, plus normal mean ${a}, variance ${b}`, true, 'Normals add whatever their means and variances.'], ['uni', `Uniform on $(0, ${a})$ plus uniform on $(0, ${b})$`, false, 'The density rises, stays level and falls. It is not flat.'],
      ['geo', `Trials to a first success, chance ${p}, plus the same again`, false, 'The least value is 2, not 1. It is the wait for the second success.'], ['poi2', `Twice a Poisson count with mean ${a}`, false, 'It takes only even values. A sum of two separate counts is a different thing.'],
    ], 4);
    return truths(r, 'In which cases is the result in the same family as the parts? All variables are independent.', it.map((x) => x.slice(1, 4)), { head: 'Sum', yes: 'stays', no: 'does not', data: { names: it.map((x) => x[0]), a, b, p, q, l, m, mu, v } });
  }],
  [1600, 110, (r) => {
    const kind = pick(r, ['pois', 'pois', 'bin', 'bin', 'mean']), s = int(r, 2, 9); if (kind === 'bin') { const m = int(r, 2, 12), n = int(r, 2, 12), k = int(r, Math.max(0, s - n), Math.min(m, s)), p = int(r, 1, 9) / 10; if (s >= m + n) return null; return exact(`$X$ is binomial with ${m} trials and $Y$ with ${n} trials, independent, both with success probability ${p}. Given that $X + Y = ${s}$, what is $P(X = ${k})$?`, Q(choose(m, k) * choose(n, s - k), choose(m + n, s)), [`Lay all ${m + n} trials in a row. Given ${s} successes, every choice of ${s} places is equally likely.`, `Choices with ${k} among the first ${m}: $\\binom{${m}}{${k}}\\binom{${n}}{${s - k}} = ${choose(m, k) * choose(n, s - k)}$, out of $\\binom{${m + n}}{${s}} = ${choose(m + n, s)}$.`, `$${T(Q(choose(m, k) * choose(n, s - k), choose(m + n, s)))}$. The success probability ${p} has dropped out.`], { data: { kind, m, n, k, s, p } }, 99999); }
    const a = int(r, 1, 9), b = int(r, 1, 9), k = int(r, 0, s), t = Q(a, a + b), [A, B, ev] = pick(r, [['the north gate', 'the south gate', 'visitors'], ['road one', 'road two', 'accidents'], ['one server', 'the other server', 'errors']]), pre = `The ${ev} at ${A} and at ${B} are independent Poisson counts with means ${a} and ${b}. Together there were ${s}.`; if (a === b && r() < 0.7) return null;
    if (kind === 'mean') return nums(`${pre} Given that, what are the mean and variance of the number at ${A}? Give 3 decimals if needed.`, [['Mean', val(mul(s, t)), 0.0015], ['Variance', val(mul(mul(s, t), sub(1, t))), 0.0015]], [`Given the total, each of the ${s} came from ${A} with probability $${T(t)}$, independently.`, `So the number is binomial: mean $${s} \\times ${T(t)} = ${T(mul(s, t))}$, variance $${T(mul(mul(s, t), sub(1, t)))}$.`, 'Knowing the total turns a Poisson count into a binomial one.'], { data: { kind, a, b, s } });
    if (choose(s, k) * val(t) ** k * (1 - val(t)) ** (s - k) < 0.02) return null;
    return dp(`${pre} Given that, what is the probability that exactly ${k} ${k === 1 ? 'was' : 'were'} at ${A}?`, choose(s, k) * val(t) ** k * (1 - val(t)) ** (s - k), 3, [`$P(X = ${k})P(Y = ${s - k}) \\div P(X + Y = ${s})$: the powers of $e$ cancel.`, `What is left is $\\binom{${s}}{${k}}${pr(t)}^{${k}}${pr(sub(1, t))}^{${s - k}}$, a binomial probability.`, `$\\approx ${round(choose(s, k) * val(t) ** k * (1 - val(t)) ** (s - k), 4)}$. Each arrival is like a separate toss between the two places.`], { data: { kind, a, b, s, k } });
  }],
  [1750, 110, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), p = int(r, 1, 9), q = int(r, 1, 9), P = Q(p, 10), R = Q(q, 10), m = add(mul(a, P), mul(b, R)), v = add(mul(a, mul(P, sub(1, P))), mul(b, mul(R, sub(1, R)))), w = sub(1, div(v, m)), n = div(m, w); if (p === q || n[1] === 1) return null;
    return exact(`$X$ is binomial with ${a} trial${a > 1 ? 's' : ''} at success probability ${p / 10}, and $Y$ with ${b} at ${q / 10}, independently. Suppose $X + Y$ were binomial. Which number of trials would match its mean and variance?`, n, [`Mean: $${tidy(val(mul(a, P)))} + ${tidy(val(mul(b, R)))} = ${tidy(val(m))}$. Variance: $${tidy(val(mul(a, mul(P, sub(1, P)))))} + ${tidy(val(mul(b, mul(R, sub(1, R)))))} = ${tidy(val(v))}$.`, `For a binomial, variance over mean is $1 - p$, so $p = ${T(w)}$.`, `Then the number of trials is $${T(m)} \\div ${T(w)} = ${T(n)} \\approx ${round(val(n), 3)}$.`, 'That is not a whole number, so the sum is not binomial. Unequal chances leave less variance than equal ones would.'], { data: { a, b, p: p / 10, q: q / 10 } }, 99999);
  }],
];

const legs = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20], [9, 40, 41]], triple = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15], [1, 12, 12, 17], [8, 9, 12, 17], [1, 6, 18, 19]];
const errors = [
  [1400, 100, (r) => {
    const n = pick(r, [4, 9, 16, 25, 36, 49, 64, 100, 144, 400]), rt = Math.sqrt(n), mu = int(r, 2, 40), s = int(r, 1, 12), k = pick(r, [4, 9]), what = pick(r, ['parcels, weights in kilograms', 'calls, lengths in minutes', 'orders, values in pounds', 'planks, lengths in centimetres']);
    return claims(r, `${n} independent ${what}: each has mean ${mu} and standard deviation ${s}. Which statements are true?`, [
      ['sd', (v) => `The total has standard deviation ${v}`, rt * s, [n * s, s, ...(Number.isInteger((s / rt) * 1000) ? [tidy(s / rt)] : [])], `Variances add: $\\sqrt{${n}} \\times ${s} = ${rt * s}$.`],
      ['avg', (v) => `The average has standard deviation ${v}`, tidy(round(s / rt, 4)), [s, rt * s, tidy(round(s / n, 4))], `Divide the total’s ${rt * s} by ${n}: about ${round(s / rt, 4)}.`],
      ['mean', (v) => `The total has mean ${v}`, n * mu, [rt * mu], `Means add: $${n} \\times ${mu}$.`],
      ['more', (v) => `With ${k} times as many, the standard deviation of the total is ${v} times as large`, Math.sqrt(k), [k, 1], `$\\sqrt{${k}} = ${Math.sqrt(k)}$. The mean of the total grows ${k} times.`],
      ['moreavg', (v) => `With ${k} times as many, the standard deviation of the average is multiplied by $${v}$`, Q(1, Math.sqrt(k)), [Q(1, k), Math.sqrt(k)], `It is $\\frac{1}{\\sqrt{n}}$ of the single one, so ${k} times as many divide it by ${Math.sqrt(k)}.`],
      ['indep', `If they were not independent, the mean of the total could differ from ${n * mu}`, false, 'Means add with or without independence. Only the spread would change.'],
      ['rel', `Compared with its mean, the total is steadier than a single one`, true, `The spread is $\\frac{${s}}{${mu}}$ of the mean for one, and ${rt} times less than that for the total.`],
    ], { data: { n, mu, s, k } });
  }],
  [1650, 100],
];

export default [
  S('split-the-total', 'Ways to split a total', splits, '17.1'),
  S('slide-and-overlap', 'The density of a sum', slide, 17),
  S('stay-in-the-family', 'Families that stay closed', family),
  S('errors-that-add', 'How independent errors add', errors, '17.1'),
];
