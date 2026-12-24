// Chapter 12, second pass: reading a bell from its picture, cut-offs, sums of normals, how thin the tails are, and the symmetry
// that forces the formula.
import { int, pick, sample, nonzero, shuffle, gcd, round } from '../kit.js';
import { Q, T, val, add, mul, sub, div, tidy, num, dp, nums, exact, claims, truths, proof, S, Phi, phiTable, co, par, range } from './tools.js';

const NN = (m, v) => `N(${m}, ${v})`, sg = (x) => `${x < 0 ? '-' : '+'} ${Math.abs(x)}`;
const CUT = [[0.9, 1.282], [0.95, 1.645], [0.975, 1.96], [0.99, 2.326], [0.995, 2.576]];
const cutTable = { table: { head: ['$p$', ...CUT.map((c) => String(c[0]))], rows: [['$z$ with $\\Phi(z) = p$', ...CUT.map((c) => c[1].toFixed(3))]] } };

const shape = [
  [1300, 90, (r) => {
    const m = int(r, -20, 80), s = int(r, 1, 15), k = int(r, 2, 3), pk = 1 / (s * Math.sqrt(2 * Math.PI)), c = int(r, 2, 5);
    return claims(r, `A normal density curve is dome-shaped between ${m - s} and ${m + s}, and bends the other way outside. Which statements are true?`, [
      ['mean', (v) => `The mean is $${v}$`, m, [m + s], `The curve is symmetric, so the mean is half way between the two bending points: ${m}.`],
      ['var', (v) => `The variance is $${v}$`, s * s, [s, 4 * s * s, 2 * s], `The bend changes one standard deviation from the mean. So $\\sigma = ${s}$ and the variance is ${s * s}.`],
      ['peak', (v) => `The peak height is about $${v}$`, round(pk, 4), [round(pk * s, 4), round(pk / s, 4)], `The peak is $\\frac{1}{\\sigma\\sqrt{2\\pi}} \\approx \\frac{0.3989}{${s}} \\approx ${round(pk, 4)}$. A wider bell must be lower.`],
      ['mid', (v) => `About $${v}\\%$ of the probability lies between ${m - s} and ${m + s}`, 68, [50, 95], 'That is within one standard deviation of the mean: 68%, for every normal.'],
      ['wide', (v) => `About 95% of the probability lies within $${v}$ of the mean`, 2 * s, [s, 3 * s], `Two standard deviations each way: from ${m - 2 * s} to ${m + 2 * s}.`],
      ['fall', (v) => `The curve at ${m + k * s} is about $${v}$ times as high as at the peak`, round(Math.exp((-k * k) / 2), 4), [round(Math.exp(-k), 4), Q(1, k * k)], `$e^{-${k}^2/2} \\approx ${round(Math.exp((-k * k) / 2), 4)}$, since ${m + k * s} is ${k} standard deviations out.`],
      ['half', `If the standard deviation were ${c} times as large, the peak would be ${c} times as high`, false, `It would be ${c} times lower. Stretching the width must shrink the height, to keep the area at 1.`],
    ], { data: { m, s, k, c } });
  }],
  [1550, 90, (r) => {
    const a = Q(1, 2 * int(r, 1, 25)), m = nonzero(r, -20, 20), b = mul(2, a, m), v = div(1, mul(2, a)), A = val(a) === 1 ? '' : T(a), B = b[1] === 1 ? co(Math.abs(b[0])) : T([Math.abs(b[0]), b[1]]);
    const ask = pick(r, ['both', 'both', 'peak']); if (ask === 'peak') return num(`A density is proportional to $e^{-${A}x^2 ${b[0] < 0 ? '-' : '+'} ${B}x}$ on the whole line. Where is its highest point?`, m, [`Complete the square: $-${A}x^2 ${b[0] < 0 ? '-' : '+'} ${B}x = -${A}(x ${sg(-m)})^2 + \\text{a constant}$.`, `The exponent is greatest at $x = ${m}$.`, 'A constant in the exponent only rescales the curve, so the density is a normal centred there.'], { data: { a: val(a), b: val(b), ask } });
    const f = v[1] === 1; if (!f) return null;
    return nums(`A density is proportional to $e^{-${A}x^2 ${b[0] < 0 ? '-' : '+'} ${B}x}$ on the whole line. What are its mean and variance?`, [['Mean', m], ['Variance', val(v)]], [`Complete the square: $-${A}(x ${sg(-m)})^2 + \\text{a constant}$. The constant only rescales the curve.`, `Compare with $-\\frac{(x - \\mu)^2}{2\\sigma^2}$: $\\mu = ${m}$ and $2\\sigma^2 = ${T(div(1, a))}$.`, `$\\sigma^2 = ${T(v)}$`, 'Any density of the form $e$ to a quadratic is normal. There is nothing to integrate.'], { data: { a: val(a), b: val(b), ask } });
  }],
  [1700, 110, (r) => {
    const p = int(r, 1, 12), q = int(r, 1, 20), a = Q(p, q), A = val(a) === 1 ? '' : a[1] === 1 ? `${a[0]}` : T(a), ex = (s) => `e^{-${A}${s}}`, c = int(r, 1, 9), inv = div(1, a), R = inv[1] === 1 ? (inv[0] === 1 ? '\\pi' : `${inv[0]}\\pi`) : `\\frac{${inv[0] === 1 ? '' : inv[0]}\\pi}{${inv[1]}}`; if (gcd(p, q) > 1) return null; const C = c === 1 ? '' : c;
    return proof(`$\\int_{-\\infty}^{\\infty} ${C}${ex('x^2')}\\,dx = ${C}\\sqrt{${R}}$`, [
      `Let $I = \\int_{-\\infty}^{\\infty} ${ex('x^2')}\\,dx$. Use $y$ for the variable in a second copy and multiply: $I^2 = \\iint ${ex('(x^2 + y^2)')}\\,dx\\,dy$.`,
      `The integrand depends only on the distance $r$ from the origin. In polar coordinates $dx\\,dy = r\\,dr\\,d\\theta$, so $I^2 = \\int_0^{2\\pi}\\int_0^\\infty ${ex('r^2')}\\,r\\,dr\\,d\\theta$.`,
      `Thanks to the extra $r$, the inner integral can be done: it is $${T(div(1, mul(2, a)))}$.`,
      `Going once round multiplies by $2\\pi$: $I^2 = ${R}$.`,
      `$I$ is positive, so $I = \\sqrt{${R}}$${c > 1 ? `, and the factor ${c} comes along` : ''}.`,
    ], ['One bell cannot be integrated by formula, but two of them make a round hill, and a round hill can.', 'The $\\pi$ in the normal density is the $\\pi$ of that circle.'], { data: { a: val(a), c } });
  }], [1850, 120],
];

const cuts = [
  [1350, 80],
  [1500, 90, (r) => {
    const [p, z] = pick(r, CUT), mid = round(100 * (2 * p - 1), 1), d = pick(r, [0.1, 0.2, 0.3, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40]), k = pick(r, ['sd', 'half']), [what, u] = pick(r, [['bolt', 'mm'], ['bottle', 'ml'], ['cable', 'cm'], ['tablet', 'mg'], ['tile', 'mm']]);
    if (k === 'sd') return dp(`A machine makes ${what}s whose error is normal with mean 0. ${mid}% of them must be within ${d} ${u} of the target. What is the largest standard deviation, in ${u}, that achieves this?`, d / z, 3, [`${mid}% in the middle leaves ${round((100 - mid) / 2, 2)}% in each tail, so ${round(100 * p, 1)}% lie below the upper limit: $z = ${z}$.`, `The limit ${d} must be ${z} standard deviations: $\\sigma = \\frac{${d}}{${z}} \\approx ${round(d / z, 4)}$.`, 'The usual slip is to look up the middle percentage itself, forgetting that both tails are left out.'], { show: cutTable, data: { k, mid, d } });
    const s = int(r, 2, 60), m = int(r, 100, 900); return dp(`A quantity is normal with mean ${m} and standard deviation ${s}. How far either side of the mean must you go to catch ${mid}% of the values?`, z * s, 1, [`Each tail holds ${round((100 - mid) / 2, 2)}%, so the upper end has ${round(100 * p, 1)}% below it: $z = ${z}$.`, `$${z} \\times ${s} = ${round(z * s, 3)}$`], { show: cutTable, near: 0.12, data: { k, mid, s } });
  }],
  [1750, 130, (r) => {
    const z = int(r, 4, 26) / 10, s1 = int(r, 2, 12), s2 = int(r, 2, 12), m1 = int(r, 20, 120), m2 = m1 + z * (s1 + s2), c = m1 + z * s1, ctx = pick(r, [['healthy', 'ill', 'A blood test'], ['genuine', 'forged', 'A banknote scan'], ['empty', 'full', 'A sonar echo'], ['sound', 'cracked', 'A vibration test']]); if (Math.abs(m2 - Math.round(m2)) > 1e-9 || s1 === s2) return null;
    const M2 = Math.round(m2), what = r() < 0.5; const pre = `${ctx[2]} reads normally with mean ${m1} and standard deviation ${s1} for ${ctx[0]} cases, and with mean ${M2} and standard deviation ${s2} for ${ctx[1]} ones. Readings above a cut-off are flagged as ${ctx[1]}. The cut-off is set so that both kinds of case are misjudged equally often.`;
    const steps = [`Equal error rates mean the cut-off $c$ is the same number $z$ of standard deviations from each mean: $c = ${m1} + ${s1}z = ${M2} - ${s2}z$.`, `$z = \\frac{${M2} - ${m1}}{${s1} + ${s2}} = ${z}$ and $c = ${round(c, 2)}$.`];
    return what ? num(`${pre} What is the cut-off?`, c, [...steps, 'It is not half way: it lies closer to the group with the smaller spread.'], { data: { m1, M2, s1, s2, what } }) : dp(`${pre} What share of each kind is misjudged?`, 1 - Phi(z), 3, [...steps, `$1 - \\Phi(${z}) \\approx ${round(1 - Phi(z), 4)}$`, 'Only the distance between the means over the sum of the spreads matters.'], { show: phiTable(r, [z]), data: { m1, M2, s1, s2, what } });
  }],
];

const bells = [
  [1400, 90, (r) => {
    const m1 = int(r, -6, 9), m2 = int(r, -6, 9), v1 = int(r, 1, 9), v2 = int(r, 1, 9), a = int(r, 2, 5), b = nonzero(r, -7, 7), N = (m, v) => `$${NN(m, v)}$`;
    return claims(r, `$X$ is $${NN(m1, v1)}$ and $Y$ is $${NN(m2, v2)}$, independent. The second number is the variance. Which statements are true?`, [
      ['lin', (v) => `$${a}X ${sg(b)}$ is normal with variance $${v}$`, a * a * v1, [a * v1, a * a * v1 + Math.abs(b)], `Stretching by ${a} multiplies the variance by $${a}^2$. The shift changes only the mean.`],
      ['diff', (v) => `$X - Y$ is normal with variance $${v}$`, v1 + v2, [v1 === v2 ? 0 : Math.abs(v1 - v2)], `$X - Y$ is $X + (-Y)$, and $-Y$ has variance ${v2} too. The variances add.`],
      ['mean', (v) => `$X - Y$ has mean $${v}$`, m1 - m2, [m1 + m2], `Means subtract: $${m1} - ${par(m2)} = ${m1 - m2}$.`],
      ['avg', (v) => `$\\frac12(X + Y)$ is normal with variance $${v}$`, Q(v1 + v2, 4), [Q(v1 + v2, 2), v1 + v2], `$X + Y$ has variance ${v1 + v2}, and halving divides it by 4.`],
      ['dbl', (v) => `$X + X$ has variance $${v}$`, 4 * v1, [2 * v1], `It is $2X$, not the sum of two independent copies: $4 \\times ${v1}$.`],
      ['sd', `The standard deviation of $X + Y$ is the sum of the two standard deviations`, false, `It is $\\sqrt{${v1 + v2}}$, less than $\\sqrt{${v1}} + \\sqrt{${v2}}$. Independent errors partly cancel.`],
      ['mix', 'Tossing a fair coin and taking $X$ on heads and $Y$ on tails gives a normal variable', m1 === m2 && v1 === v2, m1 === m2 && v1 === v2 ? 'Here both are the same normal, so the coin changes nothing.' : 'Mixing two densities is not adding two variables. The mixed density is an average of two different bells, which is not a bell.'],
      ['half', (v) => `$P(X - Y > ${m1 - m2}) = ${v}$`, Q(1, 2), [Q(1, 4), 0], 'That is the mean of a symmetric distribution, so half lies above.'],
    ], { data: { m1, m2, v1, v2, a, b } });
  }],
  [1650, 100, (r) => {
    const s = int(r, 2, 40), d = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]), [p, z] = pick(r, CUT), mid = round(100 * (2 * p - 1), 1), n = Math.ceil(((z * s) / d) ** 2 - 1e-9); if (n < 2 || n > 4000 || Math.ceil((((z + 0.0006) * s) / d) ** 2) !== Math.ceil((((z - 0.0006) * s) / d) ** 2)) return null; const what = pick(r, ['temperature', 'distance', 'weight', 'voltage', 'time']);
    return num(`Each reading of a ${what} is normal about the true value with standard deviation ${s}. How many independent readings must be averaged so that the average is within ${d} of the truth with probability at least ${round(mid / 100, 3)}?`, n, [`The average of $n$ readings is normal with standard deviation $\\frac{${s}}{\\sqrt n}$.`, `The middle ${mid}% reaches ${z} standard deviations, so we need $${z} \\times \\frac{${s}}{\\sqrt n} \\le ${d}$.`, `$n \\ge \\left(\\frac{${z} \\times ${s}}{${d}}\\right)^2 \\approx ${round(((z * s) / d) ** 2, 1)}$, so $n = ${n}$.`, 'Half the error costs four times the readings.'], { show: cutTable, data: { s, d, mid } });
  }],
  [1800, 130, (r) => {
    const m = int(r, 40, 90), s = int(r, 5, 20), [p, z] = pick(r, CUT), n0 = int(r, 4, 30), L = Math.round((n0 * m + z * s * Math.sqrt(n0) + int(r, 0, m - 5)) / 10) * 10, fits = (n, zz) => n * m + zz * s * Math.sqrt(n) <= L; let n = 0; while (fits(n + 1, z)) n++; if (n < 2 || fits(n + 1, z - 0.02) || !fits(n, z + 0.02)) return null; const [who, where] = pick(r, [['passengers', 'A lift'], ['crates', 'A van'], ['climbers', 'A rope bridge'], ['sacks', 'A hoist'], ['bikes', 'A ferry deck']]), naive = Math.floor(L / (m + z * s));
    return num(`${where} can carry ${L} kg. The ${who} have independent normal weights with mean ${m} kg and standard deviation ${s} kg. What is the largest number of them for which the total stays within the limit with probability at least ${p}?`, n, [`The total of $n$ is normal with mean $${m}n$ and standard deviation $${s}\\sqrt n$, not $${s}n$.`, `We need $${m}n + ${z} \\times ${s}\\sqrt n \\le ${L}$.`, `For $n = ${n}$ the left side is ${round(n * m + z * s * Math.sqrt(n), 1)}; for $n = ${n + 1}$ it is ${round((n + 1) * m + z * s * Math.sqrt(n + 1), 1)}. So ${n}.`, naive < n ? `Allowing every one of them the extra $${z} \\times ${s}$ kg would admit only ${naive}. They will not all be heavy together.` : 'Heavy ones and light ones partly cancel, so the allowance grows only like $\\sqrt n$.'], { show: cutTable, data: { m, s, p, L } });
  }],
];

const tails = [
  [1500, 90, (r) => {
    const a = int(r, 0, 8) / 2, b = a + int(r, 1, 6) / 2, e = (b * b - a * a) / 2, s = int(r, 1, 20), m = int(r, 10, 200); if (e > 12) return null; const back = r() < 0.35;
    if (back) { const k = int(r, 2, 60), x = Math.sqrt(2 * Math.log(k)); return dp(`The density of a normal variable with mean ${m} and standard deviation ${s} is ${k} times as high at its peak as at a point $x$ above the mean. How far is $x$ from the mean?`, s * x, 2, [`$z$ standard deviations out, the height is $e^{-z^2/2}$ of the peak.`, `$e^{z^2/2} = ${k}$ gives $z = \\sqrt{2\\ln ${k}} \\approx ${round(x, 4)}$.`, `Times ${s}: about ${round(s * x, 3)}`], { data: { back, k, s } }); }
    return num(`$X$ is normal with mean ${m} and standard deviation ${s}. How many times as likely is $X$ to land very near ${round(m + a * s, 2)} as equally near ${round(m + b * s, 2)}? An answer within 1% will do.`, Math.exp(e), [`In standard units the points are ${a} and ${b}.`, `The heights are in the ratio $\\frac{e^{-${a}^2/2}}{e^{-${b}^2/2}} = e^{${round(e, 4)}}$.`, `$\\approx ${round(Math.exp(e), 2)}$`, 'The square in the exponent makes each further step cost more than the last.'], { near: Math.max(0.015, 0.01 * Math.exp(e)), data: { back, m, s, x: m + a * s, y: m + b * s } });
  }],
  [1700, 110],
  [1850, 120, (r) => {
    const z = int(r, 10, 70) / 2, e = (z * z) / 2, x = Math.log10(z * Math.sqrt(2 * Math.PI)) + e / Math.LN10, s = pick(r, [0.5, 1, 2, 3, 4, 5, 8]), what = pick(r, ['daily change of an index', 'daily change of an exchange rate', 'error of a gauge', 'height of a wave above the mean', 'load on a cable above the mean']), u = what.startsWith('daily') ? '%' : what.includes('gauge') ? ' mm' : what.includes('wave') ? ' cm' : ' kN';
    return num(`The ${what} is modelled as normal with mean 0 and standard deviation ${s}${u}. The model gives a value above ${tidy(z * s)}${u} a probability of about $10^{-n}$. What is $n$, to the nearest whole number?`, x, [`This is ${z} standard deviations. Far out, almost all of the tail lies close to its near end, and its area is close to $\\frac{1}{z\\sqrt{2\\pi}}e^{-z^2/2}$.`, `$e^{-${z}^2/2}$ is about $10^{-${round(e / Math.LN10, 2)}}$, dividing the exponent by $\\ln 10 \\approx 2.303$.`, `The factor in front is about ${round(1 / (z * Math.sqrt(2 * Math.PI)), 4)}, which adds ${round(Math.log10(z * Math.sqrt(2 * Math.PI)), 2)}: $n \\approx ${round(x, 1)}$.`, 'If such an event is ever seen, doubt the model before you call it luck.'], { near: 0.6, data: { z } });
  }],
];

const round2 = [
  [1600, 90, (r) => {
    const s = int(r, 1, 30), k = pick(r, ['in', 'out', 'r']), q = int(r, 5, 30) / 10, R = tidy(q * s), p = Math.exp((-q * q) / 2), pre = `A dart misses the centre by independent normal amounts across and up, each with mean 0 and standard deviation ${s} mm.`;
    if (k === 'r') { const t = pick(r, [0.5, 0.9, 0.95, 0.99, 0.75, 0.8, 0.25, 0.1, 0.6]), v = s * Math.sqrt(-2 * Math.log(1 - t)); return dp(`${pre} What radius, in mm, does the dart land within with probability ${t}?`, v, 2, ['The joint density depends only on the distance $r$, so work in rings: $P(\\text{distance} > r) = e^{-r^2/(2\\sigma^2)}$.', `$e^{-r^2/${2 * s * s}} = ${round(1 - t, 2)}$, so $r = ${s}\\sqrt{-2\\ln ${round(1 - t, 2)}} \\approx ${round(v, 3)}$.`], { data: { k, s, t } }); }
    return dp(`${pre} What is the probability that it lands ${k === 'in' ? 'within' : 'more than'} ${R} mm ${k === 'in' ? 'of' : 'from'} the centre?`, k === 'in' ? 1 - p : p, 3, ['The joint density is proportional to $e^{-(x^2 + y^2)/(2\\sigma^2)}$, which depends only on the distance $r$.', `Add up thin rings of length $2\\pi r$: $P(\\text{distance} > r) = e^{-r^2/(2\\sigma^2)} = e^{-${round((q * q) / 2, 4)}} \\approx ${round(p, 4)}$.`, ...(k === 'in' ? [`$1 - ${round(p, 4)} = ${round(1 - p, 4)}$`] : []), 'In one direction there is no formula for the area, but in the plane there is.'], { data: { k, s, R } });
  }],
  [1700, 100, (r) => {
    const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), v1 = pick(r, [1, 1, 2, 3, 4]), v2 = pick(r, [1, 1, 2, 3, 5]), c = nonzero(r, -9, 9), d = Q(-a * c * v1, b * v2), L = (x, y) => `${co(x)}X ${y < 0 ? '-' : '+'} ${co(Math.abs(y))}Y`;
    return exact(`$X$ and $Y$ are independent normals with mean 0 and variances ${v1} and ${v2}. For which number $d$ is $${co(c)}X + dY$ independent of $${L(a, b)}$?`, d, ['The two sums are jointly normal, and for jointly normal variables zero covariance is enough for independence.', `$\\operatorname{Cov} = ${c} \\times ${par(a)} \\times ${v1} + d \\times ${par(b)} \\times ${v2} = ${a * c * v1} ${sg(b * v2)}d$`, `It is zero when $d = ${T(d)}$.`, v1 === v2 ? 'With equal variances the round hill looks the same from every side, and this says the two directions are at right angles.' : 'First stretch the axes until the hill is round. There the two directions are at right angles.'], { data: { a, b, v1, v2, c } });
  }],
  [1900, 130, (r) => {
    const c = int(r, 1, 40), k = int(r, 2, 40), g = `g(${c}) = \\frac{1}{${k}}g(0)`;
    return proof(`The two errors of a shot are independent with the same positive, continuous density $g$, their joint density depends only on the distance from the centre, and $${g}$. Then $g(x) = g(0)\\,${k}^{-x^2/${c * c}}$.`.replace('^2/1}', '^2}'), [
      'Independence makes the joint density $g(x)g(y)$. By symmetry it is some function $\\psi(x^2 + y^2)$ of the squared distance.',
      'Put $y = 0$: $\\psi(x^2) = g(x)g(0)$. So $g(x) = \\psi(x^2)/g(0)$, and likewise for $y$.',
      'Write $h(u) = \\psi(u)/g(0)^2$. The two forms of the joint density then say $h(u)h(v) = h(u + v)$ for all $u, v \\ge 0$.',
      'A continuous function that turns adding into multiplying is a power, so $h(u) = h(1)^u$.',
      `$h(${c * c}) = \\frac{g(${c})}{g(0)} = \\frac{1}{${k}}$, so $h(u) = ${k}^{-u/${c * c}}$, and $g(x) = g(0)h(x^2)$.`.replace('u/1}', 'u}'),
    ], ['Independence in two directions and no favoured direction together force $e$ to minus a square.', 'This is the argument of Herschel and Maxwell. No sum of many small errors is needed.'], { data: { c, k } });
  }],
];

export default [
  S('bell-geometry', 'Reading a bell curve', shape, '12.1'),
  S('normal-cut-offs', 'Cut-offs and tolerances', cuts, '12.1'),
  S('sums-of-bells', 'Adding normals', bells, 12),
  S('thin-tails', 'How thin normal tails are', tails, '12.2'),
  S('round-hill', 'The round hill behind the bell', round2, 40),
];
