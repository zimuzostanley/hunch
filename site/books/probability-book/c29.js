// Chapter 29, second pass: space as the square root of time, touching levels, and the extra term in Itô's calculus.
import { int, pick, round } from '../kit.js';
import { Q, T, val, tidy, dp, nums, exact, claims, faulty, S, Phi, phiTable, num, fig } from './tools.js';

const sq = (x) => Math.sqrt(x), sg = (k) => (k === 1 ? '' : k), three = (x) => round(x, 4);
const root = [
  [1400, 100, (r) => {
    const k = int(r, 1, 6), h = int(r, 2, 9), a = int(r, 1, 5), b = int(r, a + 1, 7), m = int(r, 1, 4), s = m * a * a, t = m * b * b, w = int(r, -9, 9) || 4, f = int(r, 2, 9);
    return claims(r, `$X(t) = ${sg(k)}W(t)$, where W is a standard Brownian motion with $W(0) = 0$. Which statements are true?`, [
      ['sd', (x) => `The standard deviation of $X(${h * h})$ is $${x}$`, k * h, [k * h * h, k * k * h * h], `The variance is $${k * k} \\times ${h * h}$.`],
      ['longer', (x) => `Over a time ${f * f} times as long, the typical distance moved is $${x}$ times as large`, f, [f * f], 'Distance goes with the root of time.'],
      ['corr', (x) => `The correlation between $X(${s})$ and $X(${t})$ is $${x}$`, Q(a, b), [Q(a * a, b * b), 1], `Covariance over the two spreads: $\\frac{${s}}{\\sqrt{${s} \\cdot ${t}}} = \\sqrt{\\frac{${s}}{${t}}}$. The factor ${k} cancels.`],
      ['guess', (x) => `If you learn that $X(${s}) = ${w}$, the expected value of $X(${t})$ is $${x}$`, w, [0, Q(w * t, s)], 'What comes next is independent of the past and has mean 0.'],
      ['slope', (x) => `Over a time ${f * f} times as short, the typical slope $\\frac{\\text{change}}{\\text{time}}$ is $${x}$ times as large`, f, [1, Q(1, f)], `The change shrinks ${f} times, the time ${f * f} times. So no slope survives when you zoom in.`],
      ['flip', `$-X(t)$ is a different kind of process from $X(t)$`, false, 'Up and down are equally likely, so it has exactly the same law.'],
    ], { data: { k, h, s, t, w, f } });
  }],
  [1500, 90],
  [1650, 100, (r) => {
    const h = int(r, 1, 7), k = pick(r, [0.5, 1, 1.5, 2, 3, 4]), z = int(r, 1, 50) / 20, w = tidy(z * h * k), s = int(r, 1, 30), up = r() < 0.5, what = pick(r, ['A price', 'A river’s level', 'A voltage', 'A drifting buoy']);
    return dp(`${what} moves as $${sg(k)}W(t)$ from its start, where W is a standard Brownian motion and $t$ is in days. After ${s} days it is ${w} ${up ? 'above' : 'below'} its start. Using the table, what is the probability that it is ${up ? 'above' : 'below'} its start ${s + h * h} days after the beginning?`, Phi(z), 3, [`Only the ${h * h} days still to come are uncertain. The change in them has standard deviation $${k} \\times \\sqrt{${h * h}} = ${tidy(k * h)}$.`, `It must not cancel ${w}, which is $\\frac{${w}}{${tidy(k * h)}} = ${z}$ standard deviations.`, `$\\Phi(${z}) \\approx ${Phi(z)}$`, `The first ${s} days matter only through where they ended.`], { show: phiTable(r, [z]), data: { h, k, w } });
  }],
  [1750, 110, (r) => {
    const n = pick(r, [50, 80, 100, 200, 250, 400, 500, 800, 1000, 1250, 2000, 2500, 4000, 5000]), t = int(r, 1, 24), k = int(r, 1, 8), v = k * k * t, s = v * sq(2 / n), L = k * sq((2 * n * t) / Math.PI), near = (x) => Math.max(0.0006, x * 0.004);
    return nums(`W is a standard Brownian motion and $X(t) = ${sg(k)}W(t)$. Cut the time from 0 to ${t} into ${n} equal pieces and note the change of $X$ over each. What are the mean and the standard deviation of the sum of the squared changes? And the mean of the sum of the sizes of the changes?`, [['Squares, mean', v], ['Squares, sd', s, near(s)], ['Sizes, mean', L, near(L)]], [`Each change is normal with variance $${k * k} \\times \\frac{${t}}{${n}} = ${tidy(v / n)}$. The squares add up to ${v} on average.`, `$\\mathrm{Var}(Z^2) = 2$, so the variance of the sum is $${n} \\times 2 \\times ${tidy(v / n)}^2$, and its root is ${three(s)}.`, `$E|Z| = \\sqrt{\\frac{2}{\\pi}} \\approx 0.797885$, so the sizes add up to $${n} \\times ${fig(sq(v / n), 7)} \\times 0.797885 \\approx ${fig(L)}$.`, 'With finer pieces the sum of squares settles at one number, while the sum of sizes grows without limit.'], { data: { n, t, k } });
  }],
  [1900, 110, (r) => {
    const d = int(r, 1, 20), back = r() < 0.4, D = int(r, 1, 12) / pick(r, [1, 2, 4, 5]), t = Q(d * d * 1000, Math.round(2 * D * 1000));
    if (back) { const m = int(r, 2, 40), x = Q(d * d, 2 * m); return exact(`Two equal drops of ink fall into a long thin tube, ${2 * d} cm apart. After $t$ minutes the ink from each has spread with variance $2Dt$. At first the middle between them is paler than the places beside it. After ${m} minutes this pale dip has just vanished. What is $D$, in cm² per minute?`, x, ['The density changes at rate $D$ times its second derivative. The dip fills as long as the curve bends upwards there.', `Each drop gives a bell curve centred ${d} cm from the middle. A bell curve bends upwards beyond one standard deviation from its centre and downwards inside.`, `So the dip is gone when the standard deviation reaches ${d}: $2D \\times ${m} = ${d * d}$.`, `$D = ${T(x)}$`], { data: { d, D: val(x), t: m } }); }
    return exact(`Two equal drops of ink fall into a long thin tube, ${2 * d} cm apart. After $t$ minutes the ink from each has spread with variance $${tidy(2 * D)}t$ cm². At first the middle between them is paler than the places beside it. After how many minutes is this pale dip gone?`, t, ['Add the two bell curves and look at the middle. There is a dip as long as the sum bends upwards there.', `A bell curve bends upwards beyond one standard deviation from its centre and downwards inside. The middle is ${d} cm from both centres.`, `So the dip vanishes when the standard deviation is ${d}: $${tidy(2 * D)}t = ${d * d}$.`, `$t = ${T(t)}$. Diffusion smooths by filling dips and lowering peaks.`], { data: { d, D, t: val(t) } });
  }],
];

const touch = [
  [1550, 110, (r) => {
    const a = int(r, 1, 9), t = int(r, 2, 40), k = int(r, 2, 5);
    return claims(r, `W is a standard Brownian motion with $W(0) = 0$. The probability that $W(${t}) > ${a}$ is $p$. Which statements are true?`, [
      ['touch', (x) => `W reaches ${a} at some moment before time ${t} with probability $${x}p$`, 2, [1, 4], 'Every path that ends above has touched. Its mirror image from the first touch ends below.'],
      ['fell', (x) => `W reaches ${a} before time ${t} but is below ${a} at time ${t} with probability $${x}p$`, 1, [2, Q(1, 2)], 'From the first touch on, up and down are equally likely.'],
      ['given', (x) => `If you know that W has reached ${a} by time ${t}, it is above ${a} at time ${t} with probability $${x}$`, Q(1, 2), [1, Q(1, 4)], 'After the first touch it starts afresh from there.'],
      ['either', `W leaves the strip from $-${a}$ to ${a} before time ${t} with probability exactly $4p$`, false, `Some paths touch both ${a} and $-${a}$, and $4p$ counts them twice. It is less than $4p$.`],
      ['scale', (x) => `The probability of reaching ${k * a} before time $${x}$ is the same as that of reaching ${a} before time ${t}`, k * k * t, [k * t], `Stretch space by ${k} and time by ${k * k}: the law stays the same.`],
      ['sure', `W reaches ${a} sooner or later with probability 1`, true, `$2\\left(1 - \\Phi\\left(\\frac{${a}}{\\sqrt{t}}\\right)\\right)$ tends to 1 as $t$ grows.`],
      ['mean', `The expected time until W reaches ${a} is finite`, false, 'The chance of still waiting at time $t$ falls only like $\\frac{1}{\\sqrt t}$. That is too slow.'],
    ], { data: { a, t, k } });
  }],
  [1700, 100, (r) => {
    const a = int(r, 1, 20), b = int(r, 1, 20), k = int(r, 1, 6), [what, up, dn] = pick(r, [['A share moves', 'is sold with a gain', 'is sold with a loss'], ['A tank’s level moves', 'overflows', 'runs dry'], ['A drone’s sideways error moves', 'hits the right wall', 'hits the left wall']]); if (a === b) return null;
    return nums(`${what} as $${sg(k)}W(t)$ from where it is now, where W is a standard Brownian motion and $t$ is in hours. It ${up} at $+${a}$ and ${dn} at $-${b}$, whichever comes first. What is the probability that it ${up}? And the expected time until one of the two happens, in hours?`, [['Probability', b / (a + b), 0.0011], ['Time', (a * b) / (k * k), Math.max(0.006, (a * b) / (k * k) / 500)]], ['It is a fair game that stays between two bounds, so its expected value at the end is still 0.', `$${a}p - ${b}(1 - p) = 0$ gives $p = ${T(Q(b, a + b))} \\approx ${round(b / (a + b), 3)}$. The speed ${k} plays no part.`, `The square grows by ${k * k} per hour on average, so $${k * k}E[\\tau] = p \\cdot ${a}^2 + (1 - p) \\cdot ${b}^2 = ${a * b}$.`, `$E[\\tau] = ${T(Q(a * b, k * k))}$`], { data: { a, b, k } });
  }],
  [1800, 110, (r) => {
    const h = int(r, 1, 8), k = int(r, 1, 4), z = int(r, 10, 50) / 20, m = tidy(z * h * k), a = tidy(Math.round(m * (0.55 + 0.4 * r()) * 2) / 2), b = tidy(2 * a - m); if (a >= m || a <= m / 2 - 1 || b >= a) return null; const w = (x) => (x < 0 ? `${-x} below its start` : x ? `${x} above its start` : 'its start');
    return dp(`A price moves as $${sg(k)}W(t)$ from its start, where W is a standard Brownian motion and $t$ is in days. Using the table, what is the probability that within ${h * h === 1 ? 'one day' : `${h * h} days`} it at some moment reaches ${w(a)}, but then ends lower than ${b === 0 ? 'its start' : w(b)}?`, 1 - Phi(z), 3, [`Take a path that touches ${a} and ends below ${b}. Mirror the part after the first touch in the level ${a}.`, `The mirrored path ends above $2 \\times ${a} - (${b}) = ${m}$. Both paths are equally likely.`, `And every path that ends above ${m} must have touched ${a}. So the answer is the chance of ending above ${m}.`, `$1 - \\Phi\\left(\\frac{${m}}{${k} \\times ${h}}\\right) = 1 - \\Phi(${z}) \\approx ${round(1 - Phi(z), 4)}$`], { show: phiTable(r, [z]), data: { h, k, a, b } });
  }],
  [1950, 120, (r) => {
    const m = int(r, 1, 12), s = int(r, 2, 20), a = int(r, 2, 80), e = Math.exp((-2 * m * a) / (s * s)), inv = r() < 0.45, [who, unit] = pick(r, [['An insurer’s reserve', 'million pounds'], ['A start-up’s cash', 'thousand pounds'], ['A reservoir’s stock', 'million litres']]);
    if (inv) { const g = pick(r, [0.01, 0.02, 0.05, 0.1, 0.001]), x = (s * s * Math.log(1 / g)) / (2 * m); if (x > 900) return null; return num(`${who} grows by ${m} ${unit} a month on average, with random swings of standard deviation ${s} in a month. It moves like a Brownian motion with drift. How large must it be at the start, in ${unit}, for a chance of ${tidy(g * 100)}% of ever running out? Give one decimal place.`, x, ['The chance of ever falling by $x$ multiplies: to fall by $x + y$ it must first fall by $x$, then by $y$ from there. So it is $e^{-cx}$.', `$e^{-cX}$ must be a fair game. $E[e^{-cX}]$ changes at rate $-${sg(m)}c + \\frac{${s * s}}{2}c^2$, which is 0 at $c = \\frac{2 \\times ${m}}{${s * s}} \\approx ${round((2 * m) / (s * s), 5)}$.`, `$e^{-cx} = ${g}$ gives $x = \\frac{\\ln ${round(1 / g, 3)}}{c} \\approx ${round(x, 2)}$.`, 'Each extra zero in the safety costs the same amount again.'], { near: 0.11, data: { m, s, a: x, e: g } }); }
    if (e < 0.004 || e > 0.95) return null;
    return dp(`${who} stands at ${a} ${unit}. It grows by ${m} a month on average, with random swings of standard deviation ${s} in a month. It moves like a Brownian motion with drift. What is the probability that it ever runs out?`, e, 3, ['The chance of ever falling by $x$ multiplies: to fall by $x + y$ it must first fall by $x$, then by $y$ from there. So it is $e^{-cx}$.', `$e^{-cX}$ must be a fair game. $E[e^{-cX}]$ changes at rate $-${sg(m)}c + \\frac{${s * s}}{2}c^2$, which is 0 at $c = \\frac{2 \\times ${m}}{${s * s}} \\approx ${round((2 * m) / (s * s), 5)}$.`, `$e^{-${round((2 * m) / (s * s), 5)} \\times ${a}} \\approx ${round(e, 4)}$`, 'If it has not run out early, the drift has carried it out of danger. So the chance stays below 1 even over endless time.'], { data: { m, s, a, e } });
  }],
];

const ito = [
  [1600, 110, (r) => {
    const n = 5, w = [0]; for (let i = 0; i < n; i++) w.push(w[i] + (int(r, -4, 4) || 1)); const d = w.slice(1).map((x, i) => x - w[i]), L = d.reduce((s, x, i) => s + w[i] * x, 0), R = d.reduce((s, x, i) => s + w[i + 1] * x, 0), qv = d.reduce((s, x) => s + x * x, 0);
    return nums('The table shows a random path $W$ at six moments. Over each gap you hold $W$ units and gain (units held) × (change of $W$). What is your total gain if you hold the value from the start of each gap? And if you could hold the value from its end?', [['Start', L], ['End', R]], [`The changes are ${d.join(', ')}.`, `Start values: $${d.map((x, i) => `${w[i] < 0 ? `(${w[i]})` : w[i]} \\cdot (${x})`).join(' + ')} = ${L}$.`, `The end value is larger by the change itself, so each term gains (change)²: $${L} + ${qv} = ${R}$.`, `Half of $W^2$ at the end is ${tidy((w[n] * w[n]) / 2)}, right in the middle. For a smooth path the gap ${qv} would vanish with finer steps. For Brownian motion it tends to the time that has passed. Itô takes the start value, because you can’t see the future.`], { data: { w }, show: { table: { head: ['Moment', ...w.map((_, i) => String(i))], rows: [['$W$', ...w.map(String)]] } } });
  }],
  [1750, 120, (r) => {
    const k = int(r, 1, 6), t = int(r, 1, 9), j = int(r, 2, 6);
    return claims(r, `W is a standard Brownian motion with $W(0) = 0$. Which statements are true?`.replace('W is', `$X(t) = ${sg(k)}W(t)$, where W is`), [
      ['square', (x) => `$X(t)^2 - ${x}t$ is a martingale`, k * k, [k, 2 * k * k], `$d(X^2) = 2X\\,dX + (dX)^2$, and $(dX)^2 = ${k * k}\\,dt$.`],
      ['exp', (x) => `$e^{X(t) - ct}$ is a martingale for $c = ${x}$`, Q(k * k, 2), [k * k, 0], `The bend of the exponential adds $\\frac{${k * k}}{2}$ per unit of time.`],
      ['four', (x) => `$E[X(${t})^4] = ${x}$`, 3 * k ** 4 * t * t, [k ** 4 * t * t, 3 * k ** 4 * t], `$E[Z^4] = 3$, and the variance is $${k * k * t}$.`],
      ['cube', (x) => `$X(t)^3 - ${x}\\,t\\,X(t)$ is a martingale`, 3 * k * k, [k * k, 3 * k], `$d(X^3) = 3X^2\\,dX + 3X(dX)^2$, so the drift is $${3 * k * k}X\\,dt$.`],
      ['held', (x) => `If you hold $${j}t$ units of $X$ at time $t$, your gain from 0 to ${t} has variance $${x}$`, Q(j * j * k * k * t ** 3, 3), [Q(j * j * k * k * t ** 3, 2), j * j * k * k * t ** 3], `Variances of the small gains add: $\\int_0^{${t}} (${j}s)^2 \\cdot ${k * k}\\,ds$.`],
      ['chain', '$d(X^2) = 2X\\,dX$, as for a smooth function', false, `Squared changes do not vanish here. The term $${k * k}\\,dt$ is missing.`],
    ], { data: { k, t, j } });
  }],
  [1850, 120, (r) => {
    const h = int(r, 1, 6), s = int(r, 2, 14) * 5, z = int(r, -24, 24) / 20, mu = tidy((z * s) / h + (s * s) / 200), what = pick(r, ['A share', 'A coin on an exchange', 'A fund', 'A metal’s price']); if (Math.abs(mu * 10 - Math.round(mu * 10)) > 1e-9 || mu <= -40 || mu > 90 || !z) return null; const ans = z > 0 ? Phi(z) : 1 - Phi(-z);
    return dp(`${what} follows $dS = ${tidy(mu / 100)}\\,S\\,dt + ${s / 100}\\,S\\,dW$, with $t$ in years, so $E[S]$ grows at the rate $${tidy(mu / 100)}$ a year. Using the table, what is the probability that it is worth more after ${h * h === 1 ? 'one year' : `${h * h} years`} than now?`, ans, 3, [`By Itô’s formula $\\ln S$ drifts at $${tidy(mu / 100)} - \\frac{${s / 100}^2}{2} = ${tidy((z * s) / h / 100)}$ a year, not at ${tidy(mu / 100)}.`, `After ${h * h} years $\\ln S$ has changed by $${tidy((z * s * h) / 100)}$ on average, with standard deviation $${s / 100} \\times ${h} = ${tidy((s * h) / 100)}$.`, `It is positive with probability $\\Phi(${z}) \\approx ${round(ans, 4)}$.`, mu > 0 && z < 0 ? 'The expected value grows, yet the share probably loses. A few huge winners carry the average.' : 'The swings alone pull the typical value below the average one.'], { show: phiTable(r, [z]), data: { mu, s, h } });
  }],
  [2050, 130, (r) => {
    const t = int(r, 1, 60), a = int(r, 1, 20), k = int(r, 1, 6);
    return faulty(r, [
      { bad: 0, claim: `W is a standard Brownian motion with $W(0) = 0$. Then $E[W(${t})^2] = 0$.`, lines: ['By the chain rule, $d(W^2) = 2W\\,dW$.', `So $W(${t})^2$ is the sum of $2W\\,dW$ over all small steps up to time ${t}.`, 'Each step $dW$ is independent of the $W$ before it and has mean 0, so every term has mean 0, and so has the sum.'], why: `The ordinary chain rule drops $(dW)^2$. For Brownian motion that term is $dt$.`, fix: `With it, $d(W^2) = 2W\\,dW + dt$ and $E[W(${t})^2] = ${t}$.` },
      { bad: 1, claim: `W is a standard Brownian motion with $W(0) = 0$. It reaches ${a} before time ${t} with probability $P(W(${t}) > ${a})$.`, lines: [`The path is continuous, so if it ends above ${a} it has touched ${a} on the way.`, `So touching ${a} before time ${t} is as likely as ending above ${a}.`, `So the probability of touching is $P(W(${t}) > ${a})$.`], why: `Ending above needs a touch, but a path can also touch ${a} and fall back.`, fix: `As many fall back as stay above, so the probability is $2P(W(${t}) > ${a})$.` },
      { bad: 2, claim: `W is a standard Brownian motion with $W(0) = 0$ and $S(t) = e^{${sg(k)}W(t)}$. Then $E[S(${t})] = 1$.`, lines: [`$W(${t})$ is normal with mean 0 and variance ${t}.`, `So $${sg(k)}W(${t})$ also has mean 0.`, `So $S(${t})$ has expected value $e^0 = 1$.`], why: 'The mean of an exponential is not the exponential of the mean. The curve bends upwards, so swings raise the average.', fix: `$E[S(${t})] = e^{${T(Q(k * k * t, 2))}}$. The value 1 is the median.` },
      { bad: -1, claim: `W is a standard Brownian motion and $X = ${sg(k)}W$. Cut the time from 0 to ${t} into $n$ equal pieces. As $n$ grows, the sum of the squared changes of $X$ tends to ${k * k * t} in probability.`, lines: [`Each change is normal with variance $\\frac{${k * k * t}}{n}$, so the sum has mean ${k * k * t}.`, `Each squared change has variance $2 \\cdot \\frac{${(k * k * t) ** 2}}{n^2}$, and they are independent, so the sum has variance $\\frac{${2 * (k * k * t) ** 2}}{n}$.`, `That tends to 0, so by Chebyshev the sum is close to ${k * k * t} with probability tending to 1.`], steps: ['For a smooth path the same sum tends to 0.'] },
    ], ['Brownian motion is not continuous.', 'The increments are not independent here.', `The variance of $W(${t})$ is $${t}^2$.`], { data: { t, a, k } });
  }],
];


export default [
  S('root-of-time', 'Space is the root of time', root, 29),
  S('touching-a-level', 'Touching a level', touch, 26),
  S('the-extra-term', 'The extra term', ito, '29.1'),
];
