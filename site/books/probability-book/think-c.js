// Levels that ask for a judgement instead of a number: chapters 13 to 23.
// Keyed by skill, then by the position of the level in its skill. The level's rating and time stand in the skill itself.
import { int, pick, sample, round, gcd } from '../kit.js';
import { Q, T, val, range, tidy, truths, claims, changes, either, ranking, oneTrue, faulty, proof, choice, co, plural } from './tools.js';

const cent = (r, a, b) => int(r, a, b) / 100, tenth = (r, a, b) => int(r, a, b) / 10;
const plus = (k) => (k < 0 ? `- ${-k}` : `+ ${k}`);
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];

export default {
  // ---------- Chapter 13
  'dependence-on-sight': { 3: (r) => {
    const m = int(r, 2, 8), a = int(r, 1, m - 1), b = int(r, 1, m - 1), c = int(r, 0, 4), k = int(r, 3, 5), good = r() < 0.5, ga = gcd(a, m), gb = gcd(b, m), last = m === 2 ? '0 or 1' : `0 to ${m - 1}`;
    const items = sample(r, [
      ['$X$ and $Z$ are independent.', a % gb === 0, a % gb === 0 ? 'Whatever $X$ is, the free $Y$ spreads $Z$ in the same way.' : 'Different values of $X$ leave different values possible for $Z$.', ['pair', 0]],
      ['$Y$ and $Z$ are independent.', b % ga === 0, b % ga === 0 ? 'Whatever $Y$ is, the free $X$ spreads $Z$ in the same way.' : 'Different values of $Y$ leave different values possible for $Z$.', ['pair', 1]],
      ['$X$, $Y$ and $Z$ are independent, all three together.', false, 'Once $X$ and $Y$ are known, nothing about $Z$ is left open.', ['all']],
      ['Anyone who knows $X$ and $Z$ also knows $Y$.', gb === 1, gb === 1 ? 'Each value of $Y$ gives another remainder, so $Z$ tells them apart.' : 'Several values of $Y$ give the same remainder.', ['fix']],
      [`${k} independent copies of $X$ take any ${k} given values with probability $\\frac{1}{${good ? m ** k : m * k}}$.`, good, 'For independent variables the probabilities multiply, one factor for each copy.', ['copies', k, good ? m ** k : m * k]],
    ], 4);
    return truths(r, `$X$ and $Y$ are independent, each equally likely to be any whole number ${last === '0 or 1' ? 'from 0 to 1' : `from ${last}`}. $Z$ is the remainder of $${co(a)}X + ${co(b)}Y${c ? ` + ${c}` : ''}$ after division by ${m}. Which statements are true?`, items, { end: 'Independence in pairs is weaker than independence of all. For a sample from a density, all together means that the joint density is the product $f(x_1)f(x_2)\\cdots f(x_n)$.', data: { m, a, b, c, items: items.map((x) => x[3]) } });
  } },
  'slices-of-a-density': { 0: (r) => {
    const a = int(r, 3, 12), b = int(r, 3, 12), x = int(r, 1, a - 1), y = int(r, 1, b - 1);
    return claims(r, `$(X, Y)$ is uniform on the triangle with corners $(0, 0)$, $(${a}, 0)$ and $(${a}, ${b})$. Which statements are true?`, [
      ['joint', (v) => `The joint density inside the triangle is $${v}$.`, Q(2, a * b), [Q(1, a * b)], 'It is 1 over the area, and the area is half of base times height.'],
      ['fx', (v) => `The density of $X$ at ${x} is $${v}$.`, Q(2 * x, a * a), [Q(1, a), Q(2 * (a - x), a * a)], 'It is the joint density times the length of the upright slice there. Longer slices hold more.'],
      ['meanY', (v) => `Given $X = ${x}$, the mean of $Y$ is $${v}$.`, Q(b * x, 2 * a), [Q(b, 2), Q(b * x, a)], `The slice runs from 0 up to the slanted side, at $${T(Q(b * x, a))}$, and it is uniform.`],
      ['givenY', (v) => `Given $X = ${x}$, the density of $Y$ on its slice is $${v}$.`, Q(a, b * x), [Q(2, a * b), Q(1, b)], 'Uniform on the slice, so 1 over the length of the slice.'],
      ['meanX', (v) => `Given $Y = ${y}$, the mean of $X$ is $${v}$.`, Q(a * y + a * b, 2 * b), [Q(a, 2), Q(a * y, 2 * b)], 'The level slice starts at the slanted side and ends at the right edge. Its middle is the mean.'],
    ], { data: { a, b, x, y } });
  } },
  'chance-as-area': { 0: (r) => {
    const items = range(1, 4).map(() => { const t = pick(r, [30, 40, 60, 90, 120]), a = int(r, 1, t / 5 - 1) * 5, b = int(r, 1, t / 5 - 1) * 5, p = 1 - ((t - a) ** 2 + (t - b) ** 2) / (2 * t * t); return [`within ${t} minutes; one waits ${a}, the other ${b}`, p, [t, a, b], `the two corners of the square cut away $${T(Q((t - a) ** 2 + (t - b) ** 2, 2 * t * t))}$ of it, so $${round(p, 3)}$.`]; });
    return ranking(r, 'Two people come at independent uniform moments of the same period. Each waits a fixed time for the other, then leaves. Put the cases in order, from the largest chance that they meet to the smallest.', items, { gap: 1.05, steps: ['Draw the two arrival times as a point in a square. They meet when it lies in the band around the diagonal.'], end: 'What counts is each wait as a share of the period, not the minutes.' });
  } },
  // ---------- Chapter 14
  covariance: { 0: (r) => {
    const a = pick(r, [-4, -3, -2, 2, 3, 4, 5]), c = pick(r, [-5, -4, -3, -2, 2, 3, 4]), b = int(r, 1, 9) * pick(r, [-1, 1]), d = int(r, 1, 9) * pick(r, [-1, 1]), k = int(r, 2, 12) * pick(r, [-1, 1]);
    return proof(`If $\\operatorname{Cov}(X, Y) = ${k}$, then $\\operatorname{Cov}(${co(a)}X ${plus(b)},\\; ${co(c)}Y ${plus(d)}) = ${a * c * k}$. Here $\\mu$ and $\\nu$ are the means of $X$ and $Y$.`, [
      `$${co(a)}X ${plus(b)}$ has mean $${co(a)}\\mu ${plus(b)}$, so it lies $${co(a)}(X - \\mu)$ from its mean.`,
      `Likewise $${co(c)}Y ${plus(d)}$ lies $${co(c)}(Y - \\nu)$ from its mean.`,
      `The product of these two deviations is $${a * c}(X - \\mu)(Y - \\nu)$.`,
      `Take means: the covariance is $${a * c}\\,E[(X - \\mu)(Y - \\nu)]$.`,
      `The last mean is $\\operatorname{Cov}(X, Y) = ${k}$, so the result is $${a * c * k}$.`,
    ], ['A covariance is the mean of a product of deviations, so start with the deviations. Added numbers vanish there.', 'The factors come out of the product, then out of the mean.'], { needs: [[], [], [0, 1], [2], [3]], data: { a, b, c, d, k } });
  } },
  correlation: { 0: (r) => {
    const n = 16, want = pick(r, [-0.92, -0.86, -0.5, -0.42, 0, 0.05, 0.42, 0.5, 0.86, 0.92]), sx = pick(r, [1, 2, 5]), sy = pick(r, [1, 3, 8]), g = () => (r() + r() + r() + r() - 2) * 1.7;
    const xs = range(1, n).map(g), e = range(1, n).map(g), pts = xs.map((x, i) => [round(x * sx, 2), round((want * x + Math.sqrt(1 - want * want) * e[i]) * sy, 2)]);
    const m = (k) => pts.reduce((s, p) => s + p[k], 0) / n, [mx, my] = [m(0), m(1)], S = (i, j) => pts.reduce((s, p) => s + (p[i] - [mx, my][i]) * (p[j] - [mx, my][j]), 0), rho = S(0, 1) / Math.sqrt(S(0, 0) * S(1, 1));
    const bands = [[-1, -0.75], [-0.65, -0.3], [-0.2, 0.2], [0.3, 0.65], [0.75, 1]], at = bands.findIndex(([a, b]) => rho >= a && rho <= b); if (at < 0) return null;
    const say = ([a, b]) => `between $${a}$ and $${b}$`, X = 3.6 * sx, Y = 3.8 * sy; if (pts.some(([x, y]) => Math.abs(x) > X || Math.abs(y) > Y)) return null;
    return choice(r, `The picture shows ${n} pairs. In which range is their correlation?`, say(bands[at]), sample(r, bands.filter((_, i) => i !== at), 3).map(say), [rho > 0.2 ? 'The cloud rises to the right, so the correlation is positive.' : rho < -0.2 ? 'The cloud falls to the right, so the correlation is negative.' : 'The cloud neither rises nor falls clearly, so the correlation is near 0.', 'How steep it looks depends on the units. What counts is how closely the points follow a line.', `Here $r \\approx ${round(rho, 2)}$.`], { show: { plot: { x: [-X, X], y: [-Y, Y], curves: [], points: pts.map((p) => [...p, '']) } } });
  } },
  'covariance-rules': { 1: (r) => {
    const items = range(1, 4).map(() => { const p = int(r, 3, 12), q = int(r, 1, p), e = p + int(r, 0, 10), lap = p - q + 1, len = e - q + 1, rho = lap / Math.sqrt(p * len); return [`days 1 to ${p}, and days ${q} to ${e}`, rho, [p, q, e], `${plural(lap, 'day')} shared, lengths ${p} and ${len}: $\\frac{${lap}}{\\sqrt{${p} \\cdot ${len}}} \\approx ${round(rho, 3)}$.`]; });
    return ranking(r, 'The rain of different days is independent, always with the same variance. Each row names two totals. Put the rows in order, from the largest correlation between the two totals to the smallest.', items, { gap: 1.04, head: 'Totals over', steps: ['Different days have covariance 0. So the covariance is the variance of the shared days.'], end: 'Shared days count, compared with the geometric mean of the two lengths.' });
  } },
  'hidden-causes': { 0: (r) => {
    const a = int(r, 2, 5), b = int(r, 2, 5), v = int(r, 2, 8), e = int(r, 2, 12), f = int(r, 2, 12), [z, x, y] = pick(r, [['how hot the day is', 'Ice creams', 'Sunburns'], ['how busy the shop is', 'Sales', 'Complaints'], ['the size of the town', 'Churches', 'Thefts'], ['a child’s age', 'Shoe size', 'Words known']]), k = int(r, 2, 9);
    return changes(r, `$Z$ is ${z}, with variance ${v}. ${x}: $X = ${a}Z + E$. ${y}: $Y = ${b}Z + F$. $E$ and $F$ have variances ${e} and ${f}, and $Z$, $E$, $F$ are independent.`, 'the correlation of $X$ and $Y$', [
      [`$Z$ has variance ${v + k}`, 1, 'More of both comes from the shared cause.', { v: v + k }],
      [`$Z$ always has the same value`, -1, 'Without variation in the cause, only independent noise is left, and the correlation is 0.', { v: 0 }],
      [`$E$ has variance ${e + k}`, -1, 'More private noise hides the shared part.', { e: e + k }],
      [`$F$ has variance ${round(f / 2, 1)}`, 1, 'Less private noise, so the shared part shows more clearly.', { f: f / 2 }],
      [`$X$ is ${k + 1} times as large, noise included`, 0, 'A change of units leaves a correlation alone.', { a: a * (k + 1), e: e * (k + 1) ** 2 }],
      [`$${b}Z$ becomes $${b + 2}Z$ in $Y$`, 1, 'The shared part of $Y$ grows, its noise does not.', { b: b + 2 }],
      [`${k * 10} is added to every $Y$`, 0, 'Shifts change means only.', { shift: k * 10 }],
    ], { a, b, v, e, f, shift: 0 }, { end: 'Neither causes the other. The correlation is only the share of the common cause in both.' });
  } },
  // ---------- Chapter 15
  'total-variance': { 0: (r) => {
    const n = int(r, 2, 12), v = int(r, 1, 9), m = int(r, 2, 9), s = int(r, 1, 12), [N, one] = pick(r, [['claims in a week', 'claim'], ['customers in an hour', 'bill'], ['parcels on a van', 'parcel'], ['calls in a shift', 'call']]), all = n * s + m * m * v;
    const claim = (x) => `The number $N$ of ${N} has mean ${n} and variance ${v}. Each ${one} adds an independent amount with mean ${m} and variance ${s}. The total $S$ has variance ${x}.`;
    const A = `Given $N$, the total has mean $${m}N$ and variance $${s}N$.`, B = `The mean of this variance is $${s} \\cdot ${n} = ${n * s}$.`, C = `The variance of this mean is $${m}^2 \\cdot ${v} = ${m * m * v}$.`, end = (x, y) => `The two parts add up: $\\operatorname{Var}(S) = ${x} + ${y} = ${x + y}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(all), lines: [A, B, C, end(n * s, m * m * v)], says: [['two', 2 * s], ['inner', n * s], ['outer', m * m * v], ['all', all]] },
      { bad: 2, claim: claim(n * s + m * v), lines: [A, B, `The variance of this mean is $${m} \\cdot ${v} = ${m * v}$.`, end(n * s, m * v)], says: [['two', 2 * s], ['inner', n * s], ['outer', m * v], ['all', n * s + m * v]], why: 'A constant factor leaves a variance squared.' },
      { bad: 2, claim: claim(n * s), lines: [A, B, `So on average the variance of $S$ is ${n * s}, and $\\operatorname{Var}(S) = ${n * s}$.`], says: [['two', 2 * s], ['inner', n * s], ['all', n * s]], why: 'The uncertain number itself moves the total, and this part is left out.' },
      { bad: 0, claim: claim(n * n * s + v * s + m * m * v), lines: [`Given $N$, the total has mean $${m}N$ and variance $${s}N^2$.`, `The mean of this variance is $${s}(${n}^2 + ${v}) = ${s * (n * n + v)}$.`, C, end(s * (n * n + v), m * m * v)], says: [['two', 4 * s], ['inner', s * (n * n + v)], ['outer', m * m * v], ['all', s * (n * n + v) + m * m * v]], why: 'Independent amounts add their variances; the total isn’t one amount times $N$.' },
    ], ['The mean of a total is not the number times the mean of one amount.', 'Variances may only be added if the numbers are normal.'], { data: { n, v, m, s } });
  } },
  'first-step': { 0: (r) => {
    const [i, j, k] = sample(r, [[1, 2, 7], [2, 3, 5], [3, 3, 4], [2, 2, 6], [1, 4, 5], [4, 1, 5], [4, 2, 4], [3, 1, 6]], 1)[0], [a, b, c] = [i, j, k].map((x) => x / 10), t = sample(r, range(1, 12), 3), [ta, tb, tc] = t, who = pick(r, ['mouse in a maze', 'tourist in a tower', 'robot in a hall', 'cat in a cellar']);
    const all = round(a * ta + b * tb + c * tc, 2), E = all / a; if ([[a * ta + b * tb + c * tc, 0], [ta + b * tb + c * tc, b + c], [all, a], [(ta + tb + tc) / 3, 2 / 3]].some(([x, y]) => Math.abs(x + y * E - E) < 0.05)) return null;
    return oneTrue(r, `A ${who} picks door A, B or C with probabilities ${a}, ${b}, ${c}, the same every time. A leads out after ${ta} minutes. B and C bring it back to the start after ${tb} and ${tc} minutes. $E$ is the expected time until it is out. Which equation holds?`.replace(/ 1 minutes/, ' 1 minute'), [
      [`$E = ${a} \\cdot ${ta} + ${b}(${tb} + E) + ${c}(${tc} + E)$`, [all, tidy(b + c)]],
      [`$E = ${all} + ${round(b + c, 1)}E$`, [all, tidy(b + c)]],
    ], [
      [`$E = ${a} \\cdot ${ta} + ${b} \\cdot ${tb} + ${c} \\cdot ${tc}$`, [all, 0]],
      [`$E = ${ta} + ${b}(${tb} + E) + ${c}(${tc} + E)$`, [ta + b * tb + c * tc, tidy(b + c)]],
      [`$E = ${all} + ${a}E$`, [all, a]],
      [`$E = ${a}(${ta} + E) + ${b} \\cdot ${tb} + ${c} \\cdot ${tc}$`, [all, a]],
      [`$E = \\frac{1}{3}(${ta} + ${tb} + E + ${tc} + E)$`, [(ta + tb + tc) / 3, 2 / 3]],
    ], ['Look only at the first choice, and weigh each door with its probability.', 'Behind B and C the time is spent, and then the same problem starts again: another $E$ in expectation.', `So $E = ${all} + ${round(b + c, 1)}E$, and $E = ${round(all / a, 2)}$ minutes.`], { data: { p: [a, b, c], t } });
  } },
  'random-parameters': { 0: (r) => {
    const m = tenth(r, 12, 95), v = tenth(r, 5, 60), what = pick(r, ['claims of a driver in a year', 'cracks in a metre of rail', 'goals of a team in a match', 'errors on a page', 'visits of a patient in a year']); if (Math.abs(m - v) < 0.3 || v === 1) return null;
    const claim = (x) => `The number of ${what} is Poisson, but its rate $\\Lambda$ differs from one to the next, with mean ${m} and variance ${v}. Over all of them, the number has variance ${x}.`, A = 'Given $\\Lambda$, the number has mean $\\Lambda$ and variance $\\Lambda$.', B = `The variance given $\\Lambda$ is ${m} on average.`, C = `The mean given $\\Lambda$ itself has variance ${v}.`, D = (x, y) => `Together the variance is $${x} + ${y} = ${tidy(x + y)}$.`, vv = tidy(v * v), mm = tidy(m * m + v);
    return faulty(r, [
      { bad: -1, claim: claim(tidy(m + v)), lines: [A, B, C, D(m, v)], says: [['at3', 3], ['inner', m], ['outer', v], ['all', tidy(m + v)]] },
      { bad: 2, claim: claim(m), lines: [A, B, `So the number is Poisson with mean ${m} in all, and its variance is ${m}.`], says: [['at3', 3], ['inner', m], ['all', m]], why: 'A mixture of Poisson laws with different rates is not Poisson.' },
      { bad: 2, claim: claim(tidy(m + vv)), lines: [A, B, `The mean given $\\Lambda$ itself has variance $${v}^2 = ${vv}$.`, D(m, vv)], says: [['at3', 3], ['inner', m], ['outer', vv], ['all', tidy(m + vv)]], why: 'The mean is $\\Lambda$ itself, so its variance needs no further square.' },
      { bad: 0, claim: claim(tidy(mm + v)), lines: ['Given $\\Lambda$, the number has mean $\\Lambda$ and variance $\\Lambda^2$.', `The variance given $\\Lambda$ is $${m}^2 + ${v} = ${mm}$ on average.`, C, D(mm, v)], says: [['at3', 9], ['inner', mm], ['outer', v], ['all', tidy(mm + v)]], why: 'A Poisson count has variance equal to its mean.' },
    ], ['The two parts are dependent, so their variances may not be added.', 'A rate has no variance, since it is not a count.'], { data: { m, v } });
  } },
  // ---------- Chapter 16
  'change-of-variable': { 0: (r) => {
    const n = int(r, 1, 4), c = int(r, 2, 15), x = Q(...pick(r, [[1, 6], [5, 6], [2, 7], [3, 7], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]])), [p, q] = x, y = Q(c * p * p, q * q), f = Q((n + 1) * p ** n, q ** n), s = Q(2 * c * p, q), bad = Q(c * p, q), over = (u, w) => Q(u[0] * w[1], u[1] * w[0]), g = over(f, s), up = Q(f[0] * s[0], f[1] * s[1]), g3 = over(f, bad);
    const claim = (z) => `$X$ has density $${n + 1}x${n > 1 ? `^${n}` : ''}$ on $(0, 1)$. The density of $Y = ${c}X^2$ at $${T(y)}$ is $${T(z)}$.`, A = `$Y = ${T(y)}$ happens when $X = ${T(x)}$.`, B = `There the density of $X$ is $${T(f)}$.`, C = `Near this point the map stretches lengths by $${2 * c} \\cdot ${T(x)} = ${T(s)}$.`; if ([up, f, g3].some((z) => Math.abs(val(z) - val(g)) < 1e-9)) return null;
    return faulty(r, [
      { bad: -1, claim: claim(g), lines: [A, B, C, `So the density of $Y$ there is $${T(f)} \\div ${T(s)} = ${T(g)}$.`], says: [['x', val(x)], ['f', val(f)], ['s', val(s)], ['g', val(g)]] },
      { bad: 2, claim: claim(f), lines: [A, B, `The point has only got a new name, so the density of $Y$ there is $${T(f)}$ too.`], says: [['x', val(x)], ['f', val(f)], ['g', val(f)]], why: 'A density is probability per length, and here the lengths have changed.' },
      { bad: 3, claim: claim(up), lines: [A, B, C, `So the density of $Y$ there is $${T(f)} \\cdot ${T(s)} = ${T(up)}$.`], says: [['x', val(x)], ['f', val(f)], ['s', val(s)], ['g', val(up)]], why: 'On a longer piece of the axis the same probability must lie thinner.' },
      { bad: 2, claim: claim(g3), lines: [A, B, `The map stretches lengths by $${T(y)} \\div ${T(x)} = ${T(bad)}$.`, `So the density of $Y$ there is $${T(f)} \\div ${T(bad)} = ${T(g3)}$.`], says: [['x', val(x)], ['f', val(f)], ['s', val(bad)], ['g', val(g3)]], why: 'The stretch is the slope of the map at the point, not value over value.' },
    ], ['Two values of $X$ in $(0, 1)$ lead to this value of $Y$.', 'A density may never be larger than 1 at any point.'], { data: { n, c, x0: val(x), y0: val(y) } });
  } },
  jacobian: { 0: (r) => {
    const a = int(r, 1, 6), b = int(r, 1, 6), c = int(r, -4, 6), d = int(r, 1, 6), D = Math.abs(a * d - b * c), wrong = Math.abs(a * d + b * c), k = pick(r, [4, 5, 10, 20]); if (D < 2 || !c || wrong === D || a * d === D) return null;
    return claims(r, `$(X, Y)$ is uniform on the unit square. $U = ${co(a)}X + ${co(b)}Y$ and $V = ${co(c)}X ${d === 1 ? '+ Y' : `+ ${d}Y`}$. Which statements are true?`, [
      ['area', (v) => `The points $(U, V)$ fill a tile of area $${v}$.`, D, [wrong || a * d, a * d], `The area is $|${a} \\cdot ${d} - ${b} \\cdot ${c < 0 ? `(${c})` : c}| = ${D}$: the determinant.`],
      ['dens', (v) => `On this tile the density of $(U, V)$ is $${v}$.`, Q(1, D), [1, D], 'The same total 1 is spread evenly over the new area.'],
      ['small', (v) => `A square of side $\\frac{1}{${k}}$ inside the unit square becomes a tile of area $${v}$.`, Q(D, k * k), [Q(D, k), Q(1, k * k * D)], 'A linear map multiplies every area by the same factor.'],
      ['corner', (v) => `The corner $(1, 1)$ goes to a point with $U = ${v}$.`, a + b, [Math.max(a, b), a * b], 'Put $X = Y = 1$ into the formula.'],
      ['swap', 'If $X$ and $Y$ are swapped in both formulas, the density on the tile stays the same.', true, 'The determinant only changes its sign, and the area is its size.'],
      ['shift', `If ${k} is added to $U$, the density on the tile gets smaller.`, false, 'A shift moves the tile without stretching it.'],
    ], { data: { a, b, c, d, k } });
  } },
  'order-statistics': { 0: (r) => {
    const n = int(r, 4, 12), k = int(r, 2, n - 1), t = int(r, 5, 55), [one, all, verb] = pick(r, [['bus', 'buses', 'arrives'], ['runner', 'runners', 'finishes'], ['bulb', 'bulbs', 'fails'], ['parcel', 'parcels', 'comes'], ['seed', 'seeds', 'sprouts']]), were = { arrives: 'arrive', finishes: 'finish', fails: 'fail', comes: 'come', sprouts: 'sprout' }[verb]; if (2 * k === n || 2 * k === n + 1) return null;
    return oneTrue(r, `${n} ${all} ${were} at independent random moments. In which case, and only then, does the ${ORD[k] ?? `${k}th`} to ${were === 'arrive' ? 'arrive' : were} do so before minute ${t}?`, [
      [`At least ${k} of the ${n} ${all} ${were} before minute ${t}.`, ['least', k, 1]],
      [`At most ${n - k} of the ${n} ${all} ${were} at minute ${t} or later.`, ['most', n - k, 0]],
    ], [
      [`Exactly ${k} of the ${n} ${all} ${were} before minute ${t}.`, ['exact', k, 1]],
      [`At least ${n - k} of the ${n} ${all} ${were} before minute ${t}.`, ['least', n - k, 1]],
      [`At most ${k} of the ${n} ${all} ${were} before minute ${t}.`, ['most', k, 1]],
      [`At least ${k} of the ${n} ${all} ${were} at minute ${t} or later.`, ['least', k, 0]],
      [`At most ${n - k + 1} of the ${n} ${all} ${were} at minute ${t} or later.`, ['most', n - k + 1, 0]],
    ], ['Put the moments in order. If number ' + k + ' is before the line, then so are all those in front of it.', 'More than ' + k + ' may be before the line, so “exactly” is too strict.', `So only the count before minute ${t} matters: it is binomial, and it must be at least ${k}.`], { data: { n, k } });
  } },
  'multiplied-noise': { 0: (r) => {
    const m = tenth(r, -30, 60), s = tenth(r, 2, 25), what = pick(r, ['an income', 'a file size', 'a rainfall', 'the size of a grain', 'the price of a share']), up = m < 0 ? `\\ln x + ${-m}` : m ? `\\ln x - ${m}` : '\\ln x'; if (s === 1) return null;
    return proof(`The logarithm of $X$, ${what}, is normal with mean ${m} and standard deviation ${s}. Then for $x > 0$ the density of $X$ is $\\frac{1}{${s}x\\sqrt{2\\pi}}\\, e^{-(${up})^2 / ${tidy(2 * s * s)}}$.`, [
      'For $x > 0$, $X \\le x$ happens exactly when $\\ln X \\le \\ln x$.',
      `So $P(X \\le x) = \\Phi(z)$ with $z = \\frac{${up}}{${s}}$.`,
      `As $x$ grows, $z$ grows at the rate $\\frac{1}{${s}x}$.`,
      `By the chain rule the density of $X$ is $\\varphi(z) \\cdot \\frac{1}{${s}x}$, where $\\varphi$ is the slope of $\\Phi$.`,
      `Put in $\\varphi(z) = \\frac{1}{\\sqrt{2\\pi}}e^{-z^2/2}$ to get the formula.`,
    ], ['Start from the distribution function: only events can be carried over.', 'The factor $\\frac{1}{x}$ is the stretching of the axis. It makes the right tail long.'], { data: { m, s } });
  } },
  // ---------- Chapter 17
  'slide-and-overlap': { 0: (r) => {
    const a = int(r, 2, 24), b = a + int(r, 1, 24), g = (u) => tidy(u), top = g(1.25 / b), say = { short: (v) => `$X$ goes from 0 to ${v}.`, long: (v) => `$Y$ goes from 0 to ${v}.`, height: (v) => `The flat part has height $${T(v)}$.`, ramp: (v) => `The rising part holds a probability of $${T(v)}$.`, flat: (v) => `The flat part holds a probability of $${T(v)}$.` };
    const all = [['short', a, [b - a, b]], ['long', b, [b - a, a + b]], ['height', Q(1, b), [Q(1, a), Q(1, a * b)]], ['ramp', Q(a, 2 * b), [Q(a, b), Q(1, 2 * b)]], ['flat', Q(b - a, b), [Q(1, b), Q(b - a, a + b), Q(1, 2)]]], ok = (k, v) => Math.abs(val(v) - val(all.find((x) => x[0] === k)[1])) < 1e-9;
    return oneTrue(r, `$X$ is uniform on an interval that starts at 0, and so is $Y$, on a longer one. They are independent. The picture shows the density of $X + Y$: it bends at ${a}, ${b} and ${a + b}. Which statement is true?`, all.map(([k, v]) => [say[k](v), [k, val(v)]]), all.flatMap(([k, , ws]) => ws.filter((w) => !ok(k, w)).slice(0, 2).map((w) => [say[k](w), [k, val(w)]])), [
      `The density rises until the short interval lies wholly inside the long one, at ${a}. The sum ends at ${a + b}, so the long one goes to ${b}.`,
      `On the flat part the overlap is ${a}, so the height is $${a} \\cdot \\frac{1}{${a} \\cdot ${b}} = \\frac{1}{${b}}$.`,
      `The ramps are triangles with probability $${T(Q(a, 2 * b))}$ each. The flat part has the rest, $${T(Q(b - a, b))}$.`,
    ], { data: { a, b }, show: { plot: { x: [0, a + b], y: [0, top], curves: [[[0, 0], [a, tidy(1 / b)], [b, tidy(1 / b)], [a + b, 0]]] } } });
  } },
  'errors-that-add': { 1: (r) => {
    const s = sample(r, range(2, 24), 3), names = ['A', 'B', 'C'], tot = (x) => Math.hypot(...x), base = tot(s), how = [['halved', 0.5], ['cut by a third', 2 / 3], ['cut by a tenth', 0.9], ['cut by a quarter', 0.75], ['removed', 0]];
    const items = sample(r, range(0, 2).flatMap((i) => how.map(([w, f]) => [i, w, f])), 4).map(([i, w, f]) => { const to = s.map((x, j) => (j === i ? x * f : x)); return [`part ${names[i]} is ${w}`, base - tot(to), [i, f], `the total goes from ${round(base, 2)} to ${round(tot(to), 2)}.`]; });
    return ranking(r, `The error of a scale is the sum of three independent parts, with standard deviations A: ${s[0]}, B: ${s[1]} and C: ${s[2]} grams. Put the changes in order, from the one that lowers the total’s standard deviation most to the one that lowers it least.`, items, { gap: 1.08, head: 'Change', steps: ['Add the squares, then take the root. So the largest part rules the total.'], end: 'Work on the largest error first. Removing a small one hardly shows.', data: { s } });
  } },
  // ---------- Chapter 18
  pgf: { 0: (r) => {
    const make = [
      () => { const n = int(r, 3, 12), p = cent(r, 10, 90), q = tidy(1 - p), ok = r() < 0.5; return [`$(${q} + ${p}s)^{${n}}$: successes in ${n} trials with success probability ${ok ? p : q}`, ok, ok ? 'One factor for each trial: $s$ stands for a success.' : 'The number next to $s$ is the probability of success.', ['bin', [n, p], ['bin', n, ok ? p : q]]]; },
      () => { const m = tenth(r, 5, 80), ok = r() < 0.5, k = ok ? m : tidy(m + 1); return [`$e^{${m}(s - 1)}$: a Poisson count with mean ${k}`, ok, `Its slope at $s = 1$ is ${m}, and this is the mean.`, ['poi', [m], ['poi', k]]]; },
      () => { const p = cent(r, 10, 90), q = tidy(1 - p), ok = r() < 0.5; return [`$\\frac{${p}}{1 - ${q}s}$: ${ok ? 'failures before the first success' : 'trials up to and with the first success'}, at success chance ${p}`, ok, 'At $s = 0$ it gives the probability of 0. Trials can’t be 0, but failures can.', ['geo0', [p], ok ? ['fail', p] : ['try', p]]]; },
      () => { const p = cent(r, 10, 90), q = tidy(1 - p), ok = r() < 0.5; return [`$\\frac{${p}s}{1 - ${q}s}$: ${ok ? 'trials up to and with the first success' : 'failures before the first success'}, at success chance ${p}`, ok, 'The extra $s$ counts the success itself, so the smallest value is 1.', ['geo1', [p], ok ? ['try', p] : ['fail', p]]]; },
      () => { const n = int(r, 2, 6), k = int(r, 2, 9), ok = r() < 0.5; return [`$\\frac{s + s^2 + \\dots + s^{${n * k}}}{${n * k}}$: ${ok ? `one die with ${n * k} faces` : `the sum of ${n} dice with ${k} faces each`}`, ok, 'All values up to the last have the same weight. A sum of dice favours the middle.', ['uni', [n * k], ok ? ['dice', 1, n * k] : ['dice', n, k]]]; },
    ];
    const items = sample(r, make, 4).map((f) => f());
    return truths(r, 'In which rows does the probability generating function belong to the variable described?', items, { head: 'Function and variable', yes: 'fits', no: 'does not fit', end: 'Ask three things of each: what is the weight of $s^0$, what stands next to $s$, and is the value at $s = 1$ equal to 1?', data: { items: items.map((x) => ['same', ...x[3]]) } });
  } },
  mgf: { 1: (r) => {
    const a = int(r, -12, 12), b = tenth(r, 2, 60), ex = `${a ? `${co(a)}t + ` : ''}${co(b)}t^2`, V = tidy(a * a + 2 * b);
    return proof(`If $X$ has moment generating function $M(t) = e^{${ex}}$ near 0, then $E[X^2] = ${V}$.`, [
      '$e^{tX} = 1 + tX + \\frac{t^2X^2}{2} + \\frac{t^3X^3}{6} + \\cdots$ for every value of $X$.',
      'Take means: $M(t) = 1 + t\\,E[X] + \\frac{t^2}{2}E[X^2] + \\frac{t^3}{6}E[X^3] + \\cdots$.',
      'Differentiate twice: $M\'\'(t) = E[X^2] + t\\,E[X^3] + \\cdots$.',
      'At $t = 0$ all later terms vanish, so $M\'\'(0) = E[X^2]$.',
      `The formula for $M$ gives $M''(t) = \\left((${a ? `${a} + ` : ''}${co(tidy(2 * b))}t)^2 + ${tidy(2 * b)}\\right)M(t)$, which is ${V} at $t = 0$.`,
      `Compare the two values: $E[X^2] = ${V}$.`,
    ], ['The proof has two threads: what $M\'\'(0)$ means, and what it is here. They meet in the last line.', 'Each derivative kills the constant and moves the next moment down to $t = 0$.'], { needs: [[], [0], [1], [2], [], [3, 4]], data: { a, b, V } });
  } },
  branching: { 0: (r) => {
    const p0 = cent(r, 10, 34), p2 = cent(r, 40, 58), p1 = tidy(1 - p0 - p2), d = pick(r, [0.03, 0.04, 0.05, 0.06]), k = tidy(1 / (p0 + p2)), who = pick(r, ['bacterium', 'plant', 'surname', 'neutron', 'rumour']); if (p1 < 0.08 || p2 - p0 < 0.16) return null;
    return changes(r, `Each member of a family line independently has 0, 1 or 2 successors, with probabilities ${p0}, ${p1} and ${p2}. It starts with one ${who}.`, 'the chance that the line dies out', [
      [`it starts with ${int(r, 2, 5)}`, -1, 'All the lines must die, and they do so independently.', { start: 2 }],
      [`${d} moves from “2” to “0”`, 1, 'More members without successors, fewer with two.', { p: [tidy(p0 + d), p1, tidy(p2 - d)] }],
      [`${d} moves from “1” to “2”`, -1, 'More growth, and no more early ends.', { p: [p0, tidy(p1 - d), tidy(p2 + d)] }],
      [`${d} moves from “1” to “0”`, 1, 'More members without successors.', { p: [tidy(p0 + d), tidy(p1 - d), p2] }],
      ['“1” becomes impossible, and the other two keep their ratio', 0, 'A single successor only takes the place of its parent. This costs time, not chances.', { p: [p0 * k, 0, p2 * k] }],
      ['half of “0” and half of “2” move to “1”', 0, 'The ratio of “0” to “2” is the same, and only that ratio counts.', { p: [p0 / 2, 1 - (p0 + p2) / 2, p2 / 2] }],
    ], { p: [p0, p1, p2], start: 1 }, { end: `Here the smaller root of $s = G(s)$ is the ratio $\\frac{${p0}}{${p2}}$, so “1” plays no part.` });
  } },
  'coat-rack': { 1: (r) => {
    const a = cent(r, 5, 95), c = cent(r, 5, 95), k = int(r, 1, 4), A = tidy(1 - a), C = tidy(1 - c), V = tidy(A * c + a * C), s = k === 1 ? 's' : `s^{${k}}`;
    return proof(`$X$ and $Y$ are independent, with generating functions $${A} + ${a}${s}$ and $${C} + ${c}${s}$. Then $P(X + Y = ${k}) = ${V}$.`, [
      'For every outcome, $s^{X + Y} = s^X \\cdot s^Y$, since exponents add.',
      'Independence lets the mean of this product split: $E[s^{X + Y}] = E[s^X]\\,E[s^Y]$.',
      `So $X + Y$ has the generating function $(${A} + ${a}${s})(${C} + ${c}${s})$.`,
      `In this product, $${s}$ has the coefficient $${A} \\cdot ${c} + ${a} \\cdot ${C} = ${V}$.`,
      `The coefficient of $${s}$ in the generating function of $X + Y$ is $P(X + Y = ${k})$, so this is ${V}.`,
    ], ['First the rule for one outcome, then means, then the numbers.', 'Independence is needed exactly once: where the mean of a product becomes a product of means.'], { data: { a, c, V } });
  } },
  // ---------- Chapter 19
  'markov-chebyshev': { 0: (r) => {
    const items = range(1, 4).map(() => { const m = int(r, 5, 40), s = int(r, 1, 9); if (r() < 0.5) { const a = m + int(r, 1, 4 * m); return [`mean ${m}, never negative; Markov for $P(X \\ge ${a})$`, m / a, ['m', m, a], `$\\frac{${m}}{${a}} \\approx ${round(m / a, 3)}$`]; } const d = s + int(r, 1, 5 * s); return [`mean ${m}, standard deviation ${s}; Chebyshev for $P(|X - ${m}| \\ge ${d})$`, (s / d) ** 2, ['c', m, s, d], `$\\left(\\frac{${s}}{${d}}\\right)^2 \\approx ${round((s / d) ** 2, 3)}$`]; });
    return ranking(r, 'Each row knows a little about $X$ and names an inequality. Put the rows in order, from the largest guaranteed upper bound to the smallest.', items, { gap: 1.05, steps: ['Markov: mean over threshold. Chebyshev: the square of standard deviation over distance.'], end: 'Chebyshev’s bound falls with the square of the distance, but it needs to know the spread.' });
  } },
  'chernoff-hoeffding': { 0: (r) => {
    const lo = int(r, 0, 10), w = int(r, 2, 12), e = cent(r, 10, 80), d = pick(r, [0.01, 0.02, 0.05, 0.1]), k = int(r, 2, 5);
    return changes(r, `Independent readings lie between ${lo} and ${lo + w}. Hoeffding’s inequality says how many are enough for the average to be within ${e} of the true mean, except with probability at most ${d}.`, 'that number of readings', [
      [`the readings lie between ${lo} and ${lo + w + k}`, 1, 'The width of the range counts, and its square at that.', { w: w + k }],
      [`the readings lie between ${lo + 10 * k} and ${lo + 10 * k + w}`, 0, 'Only the width of the range counts, not where it is.', { shift: 10 * k }],
      [`within ${tidy(e / 2)} is asked for`, 1, 'Half the tolerance needs four times as many.', { e: e / 2 }],
      [`within ${tidy(e * k)} is enough`, -1, 'A wider tolerance is easier.', { e: e * k }],
      [`the probability of a miss may be ${tidy(d / 10)} at most`, 1, 'A rarer miss costs more, though only like a logarithm.', { d: d / 10 }],
      [`every reading turns out to have standard deviation ${round(w / 20, 2)}`, 0, 'Hoeffding knows only the range. It takes no notice of a small spread.', { sd: w / 20 }],
    ], { w, e, d, shift: 0, sd: 0 }, { end: 'The number is $\\frac{w^2}{2\\varepsilon^2}\\ln\\frac{2}{\\delta}$ for width $w$, tolerance $\\varepsilon$ and miss probability $\\delta$.' });
  } },
  'averages-on-a-curve': { 0: (r) => {
    const a = int(r, 1, 20), b = a + int(r, 2, 30), p = tenth(r, 2, 8), c = a + int(r, 1, b - a - 1), o = b + int(r, 1, 9), k = int(r, 2, 6), up = 'The curve bends upwards, so its average lies above the curve at the average.', down = 'The curve bends downwards, so its average lies below the curve at the average.';
    const items = sample(r, [
      either(r, '$E[X^2]$', '$E[X]^2$', 'is larger than', 1, up, ['sq']), either(r, '$E[\\sqrt{X}]$', '$\\sqrt{E[X]}$', 'is larger than', -1, down, ['root']),
      either(r, '$E\\left[\\frac{1}{X}\\right]$', '$\\frac{1}{E[X]}$', 'is larger than', 1, up, ['inv']), either(r, '$E[\\ln X]$', '$\\ln E[X]$', 'is larger than', -1, down, ['log']),
      either(r, `$E[|X - ${c}|]$`, `$|E[X] - ${c}|$`, 'is larger than', 1, 'The curve has a corner between the two values, and that bends it upwards.', ['abs', c]), either(r, `$E[|X - ${o}|]$`, `$|E[X] - ${o}|$`, 'is larger than', 0, 'On the values that $X$ takes, this is a straight line. So the two are equal.', ['abs', o]),
      either(r, `$E[${k}X + ${c}]$`, `$${k}E[X] + ${c}$`, 'is larger than', 0, 'For a straight line the two are always equal.', ['line', k, c]),
    ], 4);
    return truths(r, `$X$ is ${a} with probability ${p}, and ${b} otherwise. Which statements are true? No calculation is needed.`, items, { end: 'Jensen: look only at which way the curve bends over the values of $X$.', data: { a, b, p, items: items.map((x) => x[3]) } });
  } },
  'what-a-mean-forbids': { 0: (r) => {
    const m = int(r, 10, 60), pct = () => int(r, 2, 19) * 5, [what, unit] = pick(r, [['File sizes', 'megabytes'], ['Waiting times', 'minutes'], ['Donations', 'pounds'], ['Distances to work', 'kilometres'], ['Ages of the machines', 'months']]);
    const make = [
      () => { const q = pct(), a = Math.round((m * 100) / q) + pick(r, [-9, -6, -3, 3, 6, 9]); return a > m && [`${q}% are ${a} or more.`, (q * a) / 100 <= m, `They alone give the average at least $${round(q / 100, 2)} \\cdot ${a} = ${round((q * a) / 100, 2)}$.`, ['parts', [[a, q]]]]; },
      () => { const q = pct(), c = int(r, 5, m - 1); return [`${q}% are below ${c}.`, true, 'The others can be as large as needed to restore the average.', ['parts', [[c, 100 - q]]]]; },
      () => { const q = pct(), c = Math.round((m * 100) / (100 - q)) + pick(r, [-6, 6]); return c > m && [`Only ${q}% are below ${c}.`, ((100 - q) * c) / 100 <= m, `The other ${100 - q}% give the average at least ${round(((100 - q) * c) / 100, 2)}.`, ['parts', [[c, 100 - q]]]]; },
      () => { const p = int(r, 2, 8) * 5, q = int(r, 2, 8) * 5, a = m + int(r, 1, 20), b = a + int(r, 10, 60), t = (p * a + q * b) / 100; return Math.abs(t - m) > 0.5 && [`${p}% are ${a} or more, and another ${q}% are ${b} or more.`, t <= m, `Together they give the average at least ${round(t, 2)}.`, ['parts', [[a, p], [b, q]]]]; },
      () => { const q = int(r, 91, 99); return [`${q}% are above the average.`, true, `They may lie just above ${m}, if the others are far enough below.`, ['above', q]]; },
      () => [pick(r, [`Every single one is below ${m}.`, `None reaches ${m}.`]), false, 'Then the average would be smaller, too.', ['below']],
    ];
    const items = sample(r, make, 4).map((f) => f()); if (items.some((x) => !x)) return null;
    return truths(r, `${what} in ${unit} are never negative, and here they average ${m}. Nothing else is known. Which of these could be true?`, items, { yes: 'is possible', no: 'is impossible', end: 'With no negative values to make up for it, large values are limited by the average. Small values are not.', data: { m, items: items.map((x) => ['can', ...x[3]]) } });
  } },
  // ---------- Chapter 20
  'lln-rate': { 0: (r) => {
    const v = int(r, 2, 60), m = int(r, 3, 90), e = pick(r, [0.1, 0.2, 0.25, 0.5, 0.4, 0.05]), K = tidy(v / (e * e));
    return proof(`Independent readings $X_1, X_2, \\dots$ have mean ${m} and variance ${v}. The average $\\bar X_n$ then satisfies $P(|\\bar X_n - ${m}| \\ge ${e}) \\to 0$.`, [
      `Each reading has mean ${m}, so $\\bar X_n$ has mean ${m} as well.`,
      `The readings are independent, so their variances add: the total has variance $${v}n$.`,
      `Dividing the total by $n$ divides its variance by $n^2$, so $\\bar X_n$ has variance $\\frac{${v}}{n}$.`,
      `Chebyshev’s inequality for $\\bar X_n$ gives $P(|\\bar X_n - ${m}| \\ge ${e}) \\le \\frac{${v}}{n \\cdot ${e}^2} = \\frac{${K}}{n}$.`,
      `With growing $n$, $\\frac{${K}}{n}$ goes to 0, and it takes the probability with it.`,
    ], ['Chebyshev needs a mean and a variance, so these come first.', 'Independence is needed only for adding variances. Uncorrelated would be enough.'], { needs: [[], [], [1], [0, 2], [3]], data: { v, m, e, K } });
  }, 1: (r) => {
    const p = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), a = int(r, 2, 10) * 10, h = Math.round(a * p) + int(r, 3, Math.round(a * (1 - p) * 0.7)), N = a * int(r, 3, 12), right = tidy(h + N * p), x = (t) => round(t / (a + N), 4), over = tidy(h - a * p); if (over < 2) return null;
    const claim = (y) => `A coin lands heads with probability ${p}. The first ${a} tosses give ${h} heads. After ${N} more tosses, the expected share of heads in all is $${y}$.`, Z = (t) => `So in all ${a + N} tosses expect ${tidy(t)} heads, a share of about ${x(t)}.`, A = `The next ${N} tosses give $${N} \\cdot ${p} = ${tidy(N * p)}$ heads on average.`, due = tidy(N * p - over), hot = tidy((N * h) / a), avg = round((h / a + p) / 2, 4); if (Math.abs(hot - N * p) < 1 || Math.abs(avg - x(right)) < 2e-3) return null;
    const first = `The start gave ${h} heads, where ${tidy(a * p)} would be usual: ${over} too many.`;
    return faulty(r, [
      { bad: -1, claim: claim(x(right)), lines: [first, A, Z(right)], says: [['over', over], ['next', tidy(N * p)], ['share', x(right)]] },
      { bad: 1, claim: claim(x(h + due)), lines: [first, `In the long run the share must be ${p}, so the next ${N} tosses give only $${tidy(N * p)} - ${over} = ${due}$ heads on average.`, Z(h + due)], says: [['over', over], ['next', due], ['share', x(h + due)]], why: 'A surplus is thinned out by many tosses, never paid back.' },
      { bad: 1, claim: claim(x(h + hot)), lines: [first, `The start shows what the coin does, so the next ${N} tosses give $${N} \\cdot \\frac{${h}}{${a}} = ${round(hot, 2)}$ heads on average.`, Z(round(h + hot, 2))], says: [['over', over], ['next', round(hot, 2)], ['share', x(round(h + hot, 2))]], why: 'The chance of heads is given, so the start says nothing about later tosses.' },
      { bad: 2, claim: claim(avg), lines: [first, A, `The start has share ${round(h / a, 4)} and the rest ${p}, so in all the share is their middle, ${avg}.`], says: [['over', over], ['next', tidy(N * p)], ['share', avg]], why: 'Shares of groups of different size need weights before they are averaged.' },
    ], ['An average over tosses need not be a possible result, so it proves nothing.', 'The law of large numbers holds only when the start is left out.'], { data: { p, a, h, N } });
  } },
  'price-of-precision': { 0: (r) => {
    const items = range(1, 4).map(() => { const s = int(r, 2, 40), n = pick(r, [4, 9, 16, 25, 36, 49, 64, 100, 144, 225, 400, 900]); return [`${n} readings with standard deviation ${s}`, s / Math.sqrt(n), [s, n], `$\\frac{${s}}{\\sqrt{${n}}} = ${round(s / Math.sqrt(n), 3)}$`]; });
    return ranking(r, 'Each row is an average of independent readings. Put the averages in order, from the most uncertain to the most precise.', items, { gap: 1.06, head: 'Average of', steps: ['The standard deviation of an average is that of one reading, divided by the root of their number.'], end: 'Half the noise in each reading is worth four times as many readings.' });
  } },
  'long-run-growth': { 0: (r) => {
    const items = range(1, 4).map(() => { const u = cent(r, 110, 260), d = cent(r, 25, 95), p = pick(r, [0.4, 0.5, 0.6, 0.7]), g = u ** p * d ** (1 - p); return [`by ${u} with probability ${p}, else by ${d}`, g, [u, d, p], `$${u}^{${p}} \\cdot ${d}^{${tidy(1 - p)}} \\approx ${round(g, 3)}$ a round, though the mean is ${round(u * p + d * (1 - p), 3)}.`]; });
    const mean = items.map((x) => x[2][0] * x[2][2] + x[2][1] * (1 - x[2][2])), order = (v) => v.map((_, i) => i).sort((a, b) => v[b] - v[a]).join(''); if (order(mean) === order(items.map((x) => x[1]))) return null;
    return ranking(r, 'In each game the whole stake is multiplied round after round, independently. Put the games in order, from the one with the fastest typical growth after very many rounds to the slowest.', items, { gap: 1.03, head: 'Each round multiplies the stake', steps: ['Products turn into sums of logarithms. By the law of large numbers these settle at the mean logarithm.'], end: 'The mean factor puts them in another order. It is carried by a few huge results that almost nobody sees.' });
  } },
  // ---------- Chapter 21
  'berry-esseen': { 0: (r) => {
    const items = range(1, 4).map(() => { const p = pick(r, [0.5, 0.4, 0.3, 0.2, 0.1, 0.05, 0.02, 0.8, 0.9, 0.01]), n = pick(r, [20, 30, 50, 80, 100, 200, 300, 500, 1000, 2000, 4000]), q = 1 - p, x = (p * p + q * q) / Math.sqrt(n * p * q); return [`${n} trials with success probability ${p}`, x, [n, p], `$\\frac{${round(p * p + q * q, 4)}}{\\sqrt{${n} \\cdot ${p} \\cdot ${tidy(q)}}} \\approx ${round(x, 3)}$`]; });
    return ranking(r, 'The number of successes is compared with a normal curve. The Berry–Esseen bound is a constant times $\\frac{p^2 + q^2}{\\sqrt{npq}}$, with $q = 1 - p$. Put the cases in order, from the largest bound to the smallest.', items, { gap: 1.05, steps: ['The bound falls with the root of $n$. A lopsided trial has a small $pq$, and that raises it.'], end: 'What counts is about how many of the rarer results are expected, not how many trials there are.' });
  } },
  'standard-units-and-edges': { 1: (r) => {
    const n = int(r, 4, 40) * 10, items = sample(r, range(0, 4), 4).map((t) => { const k = Math.round(n / 2) + int(r, -9, 9), h = r() < 0.5, [text, right, wrong, side] = [[`more than ${k} times`, k + 0.5, [k - 0.5, k], 1], [`at least ${k} times`, k - 0.5, [k + 0.5, k], 1], [`fewer than ${k} times`, k - 0.5, [k + 0.5, k], -1], [`at most ${k} times`, k + 0.5, [k - 0.5, k], -1], [`exactly ${k} times`, 0, [], 0]][t]; if (t === 4) { const w = h ? 0.5 : 1; return [`${text}: the area from ${k - w} to ${k + w}`, h, h ? 'The bar of one value is one unit wide.' : 'That is two units, but the bar of one value is one unit wide.', [t, k, k - w, k + w]]; } const e = h ? right : pick(r, wrong); return [`${text}: the area ${side > 0 ? 'right' : 'left'} of ${e}`, h, `The outermost bar that belongs is that of ${[k + 1, k, k - 1, k][t]}, and its outer edge is ${right}.`, [t, k, e]]; });
    return truths(r, `A coin is tossed ${n} times, and its number of heads is approximated by a normal curve. In which rows does the area fit the bars exactly to their edges?`, items, { head: 'Heads and area', yes: 'fits', no: 'does not fit', end: 'Each bar goes half a unit to both sides of its value.', data: { items: items.map((x) => ['edge', ...x[3]]) } });
  } },
  // ---------- Chapter 22
  'delta-slutsky': { 0: (r) => {
    const t = int(r, 2, 9), v = int(r, 2, 30), [g, d, at] = pick(r, [['x^2', '2x', Q(2 * t)], ['x^3', '3x^2', Q(3 * t * t)], ['\\ln x', '\\frac{1}{x}', Q(1, t)], ['\\frac{1}{x}', '-\\frac{1}{x^2}', Q(-1, t * t)]]), V = Q(v * at[0] ** 2, at[1] ** 2);
    return proof(`If $\\sqrt n(T_n - ${t}) \\to N(0, ${v})$ in distribution and $g(x) = ${g}$, then $\\sqrt n\\left(g(T_n) - g(${t})\\right) \\to N\\left(0, ${T(V)}\\right)$. The second number is the variance.`, [
      `Since $\\sqrt n(T_n - ${t})$ settles down while $\\sqrt n$ grows, $T_n \\to ${t}$ in probability.`,
      `By the mean value theorem $g(T_n) - g(${t}) = g'(\\xi_n)(T_n - ${t})$, for some $\\xi_n$ between $T_n$ and ${t}.`,
      `$\\xi_n$ is squeezed towards ${t}, so $g'(\\xi_n) \\to g'(${t}) = ${T(at)}$ in probability.`,
      `Multiply the equation by $\\sqrt n$: the left side is $g'(\\xi_n) \\cdot \\sqrt n(T_n - ${t})$.`,
      `By Slutsky’s theorem the product tends to $${T(at)} \\cdot N(0, ${v})$, and this is $N\\left(0, ${T(V)}\\right)$.`,
    ], ['The idea: close to the centre a smooth curve is a line, and its slope multiplies the noise.', 'A factor leaves a variance squared.'], { needs: [[], [], [0, 1], [1], [2, 3]], data: { t, v, g, V: val(V) } });
  } },
  'limits-through-functions': { 0: (r) => {
    const a = int(r, 1, 8), b = int(r, 1, 9) * pick(r, [-1, 1]), k = pick(r, [[1, 3], [1, 2], [3, 4], [1, 1], [2, 1]]), e = k[0] / k[1], M = a + int(r, 1, 9), c = int(r, 1, 9), away = a + int(r, 1, 6), big = k[1] === 1 ? (k[0] === 1 ? 'n' : `n^{${k[0]}}`) : `n^{${T(k)}}`, side = b > 0;
    const items = sample(r, [
      [`$\\frac{1}{1 + ${co(c)}x^2}$`, true, 'Bounded and continuous.', ['rat', c]], [`$\\cos ${co(c)}x$`, true, 'Bounded and continuous.', ['cos', c]], [`the smaller of $x$ and ${M}`, true, `Bounded above by ${M}, and continuous.`, ['min', M]],
      [`1 for $x \\le ${a}$, else 0`, !side, side ? `It jumps exactly at ${a}. Every $X_n$ stays on the other side, so the means tend to 0 and not to 1.` : `It jumps at ${a}, but here $X_n$ comes from the left, where nothing jumps.`, ['step', a]],
      [`1 for $x \\le ${away}$, else 0`, true, `It jumps at ${away}, where the limit has no mass.`, ['step', away]],
      ['$x$', e < 1, e < 1 ? `The far value adds $\\frac{1}{n} \\cdot ${big}$, which goes to 0.` : `Unbounded: the far value adds $\\frac{1}{n} \\cdot ${big}$, which does not go to 0.`, ['pow', 1]],
      ['$x^2$', 2 * e < 1, 2 * e < 1 ? 'The square of the far value grows more slowly than $n$, so its share still dies.' : 'Unbounded: the rare far value is squared, and its share does not die.', ['pow', 2]],
    ], 4);
    return truths(r, `$X_n$ is $${a} ${b < 0 ? '-' : '+'} \\frac{${Math.abs(b)}}{n}$ with probability $1 - \\frac{1}{n}$, and $${big}$ otherwise. So $X_n \\to ${a}$ in distribution. For which $g$ does the mean of $g(X_n)$ tend to $g(${a})$?`, items, { head: '$g(x)$', yes: 'works', no: 'fails', end: 'For every bounded continuous $g$ it must work: this is another way to say “in distribution”. Jumps and unbounded functions can go wrong, but don’t always.', data: { a, b, e, items: items.map((x) => x[3]) } });
  }, 1: (r) => {
    const a = int(r, 2, 9), b = int(r, 1, 9), k = pick(r, [2, 3, 4]), m = int(r, -5, 9), v = int(r, 1, 20), h = pick(r, [`${a}x^${k} - ${b}`, `e^{${a}x} + ${b}`, `\\cos ${a}x + ${b}x`, `|x - ${a}| + ${b}`]);
    return proof(`If $X_n \\to X$ in distribution, where $X$ is $N(${m}, ${v})$, and $h(x) = ${h}$, then $h(X_n) \\to h(X)$ in distribution.`, [
      'Take any bounded continuous function $g$.',
      `$h(x) = ${h}$ is continuous, so $g(h(x))$ is continuous in $x$. Like $g$, it is bounded.`,
      'So it may serve as a test function for $X_n \\to X$, and $E[g(h(X_n))] \\to E[g(h(X))]$.',
      'As $g$ was arbitrary, every test function agrees: $h(X_n) \\to h(X)$ in distribution.',
    ], ['Convergence in distribution means that the mean of every bounded continuous test function converges.', 'A test function after $h$ is again a test function. That is the whole trick, and no density is needed.'], { data: { h: 1 } });
  } },
  // ---------- Chapter 23
  'chain-steps': { 0: (r) => {
    const a = cent(r, 10, 60), b = cent(r, 10, 60), [x, y] = pick(r, [['dry', 'wet'], ['calm', 'windy'], ['open', 'shut'], ['up', 'down'], ['quiet', 'busy']]), A = tidy(1 - a), B = tidy(1 - b), P = tidy(a * B + A * a), bad1 = tidy(a * b + A * a), bad2 = tidy(a * a), bad3 = tidy(2 * a); if ([bad1, bad2, bad3].some((z) => Math.abs(z - P) < 0.004)) return null;
    const claim = (z) => `After a ${x} day the next is ${y} with probability ${a}. After a ${y} day the next is ${x} with probability ${b}. Today is ${x}. The day after tomorrow is ${y} with probability ${z}.`, L1 = `Tomorrow is ${y} with probability ${a}, and ${x} with probability ${A}.`, L3 = `The way over a ${x} day has probability $${A} \\cdot ${a} = ${tidy(A * a)}$.`, end = (u) => `Only these two ways lead there, so together $${tidy(u)} + ${tidy(A * a)} = ${tidy(u + A * a)}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(P), lines: [L1, `The way over a ${y} day has probability $${a} \\cdot ${B} = ${tidy(a * B)}$.`, L3, end(a * B)], says: [['one', a], ['via1', tidy(a * B)], ['via0', tidy(A * a)], ['two', P]] },
      { bad: 1, claim: claim(bad1), lines: [L1, `The way over a ${y} day has probability $${a} \\cdot ${b} = ${tidy(a * b)}$.`, L3, end(a * b)], says: [['one', a], ['via1', tidy(a * b)], ['via0', tidy(A * a)], ['two', bad1]], why: `That number is the chance to leave a ${y} day, not to stay in one.` },
      { bad: 1, claim: claim(bad2), lines: [L1, `Two steps have probability $${a} \\cdot ${a} = ${bad2}$.`, `So the day after tomorrow is ${y} with probability ${bad2}.`], says: [['one', a], ['two', bad2], ['two', bad2]], why: 'It uses the wrong starting day for the second step, and only one way.' },
      { bad: 1, claim: claim(bad3), lines: [L1, `Each of the two days brings a chance of ${a}, together $2 \\cdot ${a} = ${bad3}$.`, `So the day after tomorrow is ${y} with probability ${bad3}.`], says: [['one', a], ['two', bad3], ['two', bad3]], why: `It adds up chances for “${y} at some time”, but the day in question is fixed.` },
    ], ['The two ways overlap, so their probabilities may not be added.', 'The first day must be left out, because the chain has no memory at all.'], { data: { a, b } });
  } },
  'chain-structure': { 0: (r) => {
    const n = 5, to = range(1, n).map((i) => sample(r, range(1, n), pick(r, [1, 1, 2, 2, 3])).sort((a, b) => a - b)), reach = (i) => { const s = new Set([i]), q = [i]; while (q.length) for (const j of to[q.pop() - 1]) if (!s.has(j)) { s.add(j); q.push(j); } return s; }, R = range(1, n).map(reach), both = (i, j) => R[i - 1].has(j) && R[j - 1].has(i), back = (i) => [...R[i - 1]].every((j) => R[j - 1].has(i)), whole = range(2, n).every((j) => both(1, j));
    const pr = () => sample(r, range(1, n), 2).sort((a, b) => a - b), [i, j] = pr(), [k, l] = sample(r, range(1, n), 2), [s, t] = sample(r, range(1, n), 2);
    const items = sample(r, [
      [`States ${i} and ${j} communicate.`, both(i, j), both(i, j) ? 'There is a way in both directions.' : `There is no way from ${R[i - 1].has(j) ? `${j} to ${i}` : `${i} to ${j}`}.`, ['com', i, j]],
      [`From state ${k}, the chain may lose state ${l} for ever.`, !R[k - 1].has(l) || [...R[k - 1]].some((z) => !R[z - 1].has(l)), !R[k - 1].has(l) || [...R[k - 1]].some((z) => !R[z - 1].has(l)) ? `It can get to a state from which no way leads to ${l}.` : `From every state it can reach, a way leads to ${l}.`, ['lose', k, l]],
      [`State ${s} is transient.`, !back(s), back(s) ? 'From every state it can reach, a way leads back.' : 'It can get to a state from which no way leads back.', ['trans', s]],
      [`State ${t} is visited for ever, once the chain has been there.`, back(t), back(t) ? 'Every way out of it leads back in the end, so it returns again and again.' : 'One day it leaves and finds no way back.', ['rec', t]],
      ['The chain is irreducible.', whole, whole ? 'Every state can be reached from every other.' : 'Some pair of states has a way in one direction at most.', ['irr']],
    ], 4);
    return truths(r, `A Markov chain has states 1 to ${n}. The possible moves are ${to.map((x, q) => `from ${q + 1} to ${x.length > 1 ? `${x.slice(0, -1).join(', ')} or ${x.at(-1)}` : x[0]}`).join('; ')}. Which statements are true?`, items, { end: 'Only the arrows matter for these questions, not the size of the probabilities.', data: { to, items: items.map((x) => x[3]) } });
  } },
};
