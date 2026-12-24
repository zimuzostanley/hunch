// Chapter 6, second pass: variance rules at work, sampling distributions listed in full, SD against SE, the root-n law and where it stops, proportions, the shape of the mean, differences, the median, and finite populations.
import { int, pick, sample, round, P, X, sum, mean, ss, asc, clean, range, list, num, nums, table, pickOf, fixed, order, flawed, plot, Phi, either, gb } from './kit.js';

const fmt = (n) => n.toLocaleString('en-GB');
const WHAT = [['latency', 'ms', 'requests'], ['delivery time', 'minutes', 'orders'], ['basket value', 'pounds', 'baskets'], ['session length', 'minutes', 'sessions'], ['recovery time', 'days', 'patients'], ['build time', 'seconds', 'builds'], ['call length', 'minutes', 'calls']];
const SQUARES = [25, 36, 49, 64, 100, 144, 225, 400, 900];
const up = (x) => Math.ceil(x - 1e-9);
const RECIPES = ['$s/\\sqrt{n}$', '$\\sqrt{\\hat p(1 - \\hat p)/n}$', '$\\sqrt{\\text{SE}_A^2 + \\text{SE}_B^2}$', '$s_d/\\sqrt{n}$ from the within-unit differences', 'No tidy formula: resample the data (bootstrap)'];
/** Density of the mean of n exponential delays with mean t, at x above the floor. */
const meanOfExp = (n, t, x) => (x <= 0 ? 0 : Math.exp((n - 1) * Math.log(x) - (x * n) / t + n * Math.log(n / t) - sum(range(n - 1, (i) => Math.log(i + 1)))));

export const film = { 'standard-error': '6', 'sample-mean-odds': '6.1', 'variance-rules': '6' };

export default [
  { id: 'combining-variables', name: 'Variance rules at work', lesson: '6.8', rungs: [
    [1200, 60, (r) => {
      const s = int(r, 2, 9), a = int(r, 2, 6), b = int(r, 1, 20), w = int(r, 2, 40);
      return nums(`$\\operatorname{Var}(X) = ${s * s}$. Find the variance and the standard deviation of $${a}X + ${b}$. Then, for $Y$ independent of $X$ with $\\operatorname{Var}(Y) = ${w}$, find $\\operatorname{Var}(X - Y)$.`, [[`Var(${a}X + ${b})`, a * a * s * s], [`SD(${a}X + ${b})`, a * s], ['Var(X − Y)', s * s + w]], [
        `Multiplying by ${a} multiplies every deviation by ${a}, so the variance by $${a}^2$: $${a * a} \\times ${s * s} = ${a * a * s * s}$. Adding ${b} moves everything and spreads nothing.`,
        `SD: $\\sqrt{${a * a * s * s}} = ${a * s}$, which is $${a} \\times ${s}$.`,
        `$X - Y$ is $X + (-1)Y$, and $(-1)^2 = 1$: $${s * s} + ${w} = ${s * s + w}$. Noise in $Y$ pushes the difference about just as hard whichever sign it carries, so the variances still add.`,
      ]);
    }],
    [1450, 60, (r) => {
      const s = int(r, 3, 40), k = int(r, 2, 12), unit = pick(r, ['ms', 'seconds', 'minutes']);
      return nums(`One call's duration has SD ${s} ${unit}. Job A makes ${k} independent calls and adds up their durations. Job B makes one call and multiplies its duration by ${k}. Both totals have the same mean. Find the SD of each total (2 decimal places).`, [['Job A', s * Math.sqrt(k), 0.006], ['Job B', s * k]], [
        `A: variances of independent calls add, $${k} \\times ${s * s} = ${k * s * s}$, so the SD is $\\sqrt{${k * s * s}} = ${X(s * Math.sqrt(k), 2)}$.`,
        `B: scaling by ${k} scales the SD by ${k}: $${k} \\times ${s} = ${k * s}$.`,
        `B's SD is $\\sqrt{${k}} = ${X(Math.sqrt(k), 2)}$ times A's. Independent calls partly cancel each other's extremes; one call copied ${k} times never cancels.`,
      ]);
    }],
    [1650, 80, (r) => {
      const n = pick(r, [4, 9, 16, 25, 36, 49, 64, 100]), s = int(r, 2, 30), [what, unit] = pick(r, WHAT), q = Math.sqrt(n);
      return order('Put the lines in order.', `The mean of ${n} independent readings of ${what}, each with SD ${s} ${unit}, has standard error $${X(s / q, 3)}$ ${unit}.`, [
        `Each reading has variance $${s}^2 = ${s * s}$.`,
        `The readings are independent, so the variance of their sum is $${n} \\times ${s * s} = ${n * s * s}$.`,
        `The mean is that sum divided by ${n}, and dividing by a constant divides the variance by its square, ${n * n}.`,
        `So the variance of the mean is $${n * s * s}/${n * n} = ${X((s * s) / n, 4)}$.`,
        `Its square root is $${s}/${q} = ${X(s / q, 3)}$ ${unit}.`,
      ], [
        `The sum's variance grows like $n$; dividing by $n$ shrinks it by $n^2$. The net effect is $1/n$ on the variance and $1/\\sqrt{n}$ on the SD.`,
        'Independence is used exactly once, where the variances are added. Without it the claim fails.',
      ]);
    }],
    [1750, 90, (r) => {
      const a = int(r, 5, 30), b = int(r, 4, 25), unit = 'ms';
      return nums(`A page makes one call to service A (SD ${a} ${unit}) and two calls to service B (SD ${b} ${unit} each), and waits for the sum. Find the SD of the total if all three delays are independent, and if the two B calls always hit the same replica and take exactly the same time (2 decimal places).`, [['Independent', Math.sqrt(a * a + 2 * b * b), 0.006], ['Same replica', Math.sqrt(a * a + 4 * b * b), 0.006]], [
        `Independent: $${a * a} + ${b * b} + ${b * b} = ${a * a + 2 * b * b}$, so the SD is ${P(Math.sqrt(a * a + 2 * b * b), 2)}.`,
        `Same replica: the two B delays are one variable doubled, with variance $4 \\times ${b * b} = ${4 * b * b}$. Total $${a * a} + ${4 * b * b} = ${a * a + 4 * b * b}$, SD ${P(Math.sqrt(a * a + 4 * b * b), 2)}.`,
        'Variances add only for independent parts. Shared causes make totals wider than the simple sum of variances predicts.',
      ]);
    }],
    [2100, 130, (r) => {
      const [a, b, c] = [0, 0, 0].map(() => int(r, 2, 40) * 10), va = 1 / a + 1 / c, vb = 1 / b + 1 / c, rho = 1 / c / Math.sqrt(va * vb), [who, kind] = pick(r, [['users', 'versions of a page'], ['patients', 'drugs'], ['pupils', 'teaching plans'], ['plots', 'fertilisers'], ['drivers', 'routes']]);
      if (rho < 0.08 || rho > 0.92) return null;
      return num(`Two ${kind}, A and B, are tried on ${a} and ${b} ${who}, and both are compared with the same ${c} controls. All values are independent with the same SD. Both estimated differences, $\\bar A - \\bar C$ and $\\bar B - \\bar C$, contain the controls’ mean. What is their correlation? Give 3 decimal places.`, rho, [
        `Write the SD as $\\sigma$. The three means are independent, with variances $\\sigma^2/${a}$, $\\sigma^2/${b}$ and $\\sigma^2/${c}$.`,
        `The only shared part is $-\\bar C$, so $\\text{Cov}(\\bar A - \\bar C, \\bar B - \\bar C) = \\text{Var}(\\bar C) = \\sigma^2/${c}$.`,
        `The two differences have variances $\\sigma^2(1/${a} + 1/${c})$ and $\\sigma^2(1/${b} + 1/${c})$.`,
        `The correlation is $\\dfrac{1/${c}}{\\sqrt{(1/${a} + 1/${c})(1/${b} + 1/${c})}} \\approx ${X(rho, 3)}$. An unlucky control group makes both look good at once. More controls would weaken the tie.`,
      ], { near: 0.0011 });
    }],
  ] },
  { id: 'sampling-by-hand', name: 'A sampling distribution in full', lesson: '6.3', rungs: [
    [1250, 100, (r) => {
      const v = asc(sample(r, range(45, (i) => i + 1), 3)), mu = mean(v), s2 = sum(v.map((x) => (x - mu) ** 2)) / 3;
      if (!clean(mu, 0)) return null;
      return nums(`A population is the three numbers ${list(v)}. Two are drawn with replacement, so there are 9 equally likely ordered samples. Find the average of the nine sample means, and their variance (dividing by 9, to 3 decimal places).`, [['Average of the means', mu], ['Variance of the means', s2 / 2, 0.0011]], [
        `The nine means: ${list(v.flatMap((x) => v.map((y) => (x + y) / 2)))}. They average ${P(mu)}, the population mean.`,
        `The population variance is $(${v.map((x) => `${(x - mu) ** 2}`).join(' + ')})/3 = ${X(s2, 3)}$.`,
        `The squared deviations of the nine means average ${P(s2 / 2, 3)}: exactly half of it. The mean of $n$ independent draws has variance $\\sigma^2/n$, and here $n = 2$.`,
      ]);
    }],
    [1550, 120, (r) => {
      const v = asc(sample(r, range(20, (i) => i + 1), 4)), mu = mean(v), d = pick(r, [1, 1.5, 2, 2.5, 3]), m = v.flatMap((x) => v.map((y) => (x + y) / 2)), hit = m.filter((x) => Math.abs(x - mu) <= d + 1e-9).length;
      if (hit < 2 || hit > 13) return null;
      return num(`A population is the four numbers ${list(v)}, with mean ${P(mu)}. Two are drawn with replacement. What is the probability that the sample mean lands within ${P(d)} of the population mean? Give 4 decimal places.`, hit / 16, [
        'There are $4 \\times 4 = 16$ equally likely ordered samples. A pair of different values counts twice, once in each order; a repeated value counts once.',
        `The sample mean is within ${P(d)} of ${P(mu)} when the two draws sum to between ${P(2 * (mu - d))} and ${P(2 * (mu + d))}. That holds for ${hit} of the 16.`,
        `$${hit}/16 = ${X(hit / 16)}$. A sampling distribution is this full list of what could have happened, with its probabilities.`,
      ], { near: 0.00011 });
    }],
    [1800, 120, (r) => {
      const v = asc(sample(r, range(30, (i) => i + 1), 4)), e = (v[0] + 3 * v[1] + 5 * v[2] + 7 * v[3]) / 16;
      return nums(`A population is the four numbers ${list(v)}. Two are drawn with replacement, and the larger of the two (or the common value) is reported as an estimate of the population maximum. Find the expected value of that estimate, and its bias. Give 4 decimal places.`, [['Expected value', e, 0.00011], ['Bias', e - v[3], 0.00011]], [
        'Of the 16 ordered samples, the reported value is at most the $k$th smallest number in $k^2$ of them: both draws must come from the lowest $k$.',
        `So the four numbers are reported in $1, 3, 5, 7$ of the 16 samples: $(${v[0]} + 3 \\times ${v[1]} + 5 \\times ${v[2]} + 7 \\times ${v[3]})/16 = ${X(e)}$.`,
        `Bias: $${X(e)} - ${v[3]} = ${X(e - v[3])}$. A sample maximum can never overshoot, so it is biased low. Every statistic has its own sampling distribution, and not every one is centred on its target.`,
      ]);
    }],
  ] },
  { id: 'sd-or-se', name: 'Standard deviation or standard error', lesson: '7.6', rungs: [
    [1300, 45, (r) => {
      const n = pick(r, SQUARES), s = int(r, 4, 40), [what, unit, things] = pick(r, WHAT), m = int(r, 3, 9) * s / 2, kind = int(r, 0, 3), q = Math.sqrt(n);
      const asks = [`roughly how far is one new ${things.slice(0, -1)} likely to be from ${P(m)}`, `roughly how far is this sample mean likely to be from the true mean`, `roughly how much would the mean of another sample of ${n} differ from the true mean`, `roughly how far does a typical single ${things.slice(0, -1)} in the sample sit from the sample mean`][kind], single = kind === 0 || kind === 3;
      return pickOf(r, `A random sample of ${n} ${things} has mean ${what} ${P(m)} ${unit} and standard deviation ${s} ${unit}. On that evidence, ${asks}?`, `${P(single ? s : s / q, 3)} ${unit}`, [`${P(single ? s / q : s, 3)} ${unit}`, `${P(s / n, 3)} ${unit}`, `${P(s * q, 3)} ${unit}`], [
        single ? `The question is about one ${things.slice(0, -1)}. Individuals vary by the standard deviation, ${s} ${unit}, however many were sampled.` : `The question is about a mean of ${n}. Means vary far less than individuals: by the standard error, $${s}/\\sqrt{${n}} = ${X(s / q, 3)}$ ${unit}.`,
        'SD describes the population and does not shrink with $n$. SE describes how well the estimate is pinned down, and does.',
      ]);
    }],
    [1500, 70, (r) => {
      const n = pick(r, SQUARES.slice(3)), q = Math.sqrt(n), e = int(r, 1, 9) / 10, m = int(r, 40, 400) / 10, sdv = e * q, x = round(m + (pick(r, [0.4, 0.6, 0.8, 1.2, 1.5]) * sdv), 1), [what, unit] = pick(r, WHAT);
      return nums(`A report says: "mean ${what} ${P(m)} ± ${P(e)} ${unit} (SE), $n = ${n}$". Estimate the standard deviation of individual values. Then say how many of those standard deviations a single value of ${P(x)} lies above the mean (2 decimal places).`, [['SD', sdv, 0.006], ['SDs above the mean', (x - m) / sdv, 0.006]], [
        `SE $= s/\\sqrt{n}$, so $s = ${X(e)} \\times \\sqrt{${n}} = ${X(e)} \\times ${q} = ${X(sdv, 2)}$.`,
        `$(${X(x)} - ${X(m)})/${X(sdv, 2)} = ${X((x - m) / sdv, 2)}$: an ordinary value.`,
        `Measured against the SE it would look ${P((x - m) / e, 1)} errors out, wildly unusual, and that reading is wrong. The ± describes the mean, not the individuals.`,
      ]);
    }],
    [1700, 70, (r) => {
      const n = pick(r, SQUARES.slice(2)), q = Math.sqrt(n), e = int(r, 2, 9) / 10, m = int(r, 100, 400) / 10, s = round(e * q, 2), [what, unit, things] = pick(r, WHAT), a = P(m - 2 * e, 1), b = P(m + 2 * e, 1);
      return either(r, `A paper reports “mean ${what} ${P(m)} ± ${P(e)} ${unit} (SE), $n = ${n}$” from a random sample of ${things}. Which statement does this support?`, [
        [`The population mean is probably between ${a} and ${b} ${unit}`, `About 95% of all ${things} are between ${a} and ${b} ${unit}`, `Two standard errors either side of ${P(m)} give a range for the mean, not for single ${things}.`],
        [`Single ${things} typically differ from the mean by about ${P(s)} ${unit}`, `Single ${things} typically differ from the mean by about ${P(e)} ${unit}`, `Undo the division: SD $= \\text{SE} \\times \\sqrt{n} = ${X(e)} \\times ${q} = ${X(s)}$. That is how much single ${things} vary.`],
        [`The sample mean is typically about ${P(e)} ${unit} from the population mean`, `The sample mean is typically about ${P(s)} ${unit} from the population mean`, `How far a mean strays is what a standard error says: ${P(e)} ${unit}.`],
        [`With ${4 * n} ${things} the SE would be about ${P(e / 2, 2)} ${unit}`, `With ${4 * n} ${things} the SE would be about ${P(e / 4, 3)} ${unit}`, 'Four times the data halve the standard error.'],
        [`With ${4 * n} ${things} the SD would still be about ${P(s)} ${unit}`, `With ${4 * n} ${things} the SD would be about ${P(s / 2)} ${unit}`, `More data pin down the mean. They don’t make single ${things} more alike.`],
      ]);
    }],
  ] },
  { id: 'root-n-law', name: 'The root-n law and where it stops', lesson: '6', rungs: [
    [1200, 40, (r) => {
      const e = int(r, 2, 30) / 10, w = int(r, 1, 4), k = pick(r, [2, 3, 4, 5, 8, 9, 16]), [metric, unit] = pick(r, [['conversion rate', 'points'], ['mean latency', 'ms'], ['mean basket value', 'pounds'], ['click-through rate', 'points']]);
      return num(`A dashboard shows a standard error of ${P(e)} ${unit} for ${metric} after ${w} week${w > 1 ? 's' : ''}. With the same traffic every week, what will it show after ${w * k} weeks? Give 3 decimal places.`, e / Math.sqrt(k), [
        `${w * k} weeks hold ${k} times the data, and the standard error falls like $1/\\sqrt{n}$.`,
        `$${X(e)}/\\sqrt{${k}} = ${X(e / Math.sqrt(k), 3)}$ ${unit}. Errors in independent observations partly cancel, so ${k} times the data buys only $\\sqrt{${k}}$ times the precision.`,
      ], { near: 0.0011, unit });
    }],
    [1450, 50, (r) => {
      const n = pick(r, [25, 36, 64, 100, 144, 400, 900]), s = int(r, 2, 30) * 5, k = pick(r, [4, 9, 16, 25]), q = Math.sqrt(n), rk = Math.sqrt(k), [what, unit, things] = pick(r, WHAT), se = s / q;
      return pickOf(r, `From ${n} ${things}, ${what} has sample SD ${s} ${unit}, so the SE of the mean is ${P(se, 3)}. The team collects ${k} times as many ${things} from the same source. What should they expect?`, `SD about ${s}, SE about ${P(se / rk, 3)}`, [`SD about ${P(s / rk)}, SE about ${P(se / rk, 3)}`, `SD about ${s}, SE about ${P(se / k, 4)}`, `SD about ${P(s / rk)}, SE about ${P(se, 3)}`], [
        `The SD is a property of the ${things} themselves. More data estimates it better but does not shrink it: still about ${s}.`,
        `The SE is $s/\\sqrt{n}$. With ${k} times the data it divides by $\\sqrt{${k}} = ${rk}$: ${P(se / rk, 3)}.`,
        'Dividing by the full factor is the commonest slip: the error falls like the square root of the sample size.',
      ]);
    }],
    [1650, 80, (r) => {
      const w = int(r, 1, 4), e = int(r, 3, 20) / 10, d = pick(r, [0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.5]), m = pick(r, [2, 2.5, 3, 4]), need = w * ((m * e) / d) ** 2;
      if (need <= w + 0.5 || need > 200 || Math.abs(need - Math.round(need)) < 0.02) return null;
      return num(`After ${w} week${w > 1 ? 's' : ''} an A/B test shows a standard error of ${P(e)} points on the difference. The team will read the result only when a difference of ${P(d)} points would stand ${m} standard errors clear of zero. With steady traffic, how many whole weeks must the test run in total?`, up(need), [
        `The target SE is $${X(d)}/${m} = ${X(d / m, 4)}$ points, a factor $${X(e)}/${X(d / m, 4)} = ${X((m * e) / d, 3)}$ smaller than now.`,
        `Data must grow by the square of that factor: $${w} \\times ${X((m * e) / d, 3)}^2 = ${X(need, 2)}$ weeks, so ${up(need)} whole weeks.`,
        'Halving an effect you want to detect quadruples the time the test needs.',
      ]);
    }],
    [1950, 120, (r) => {
      const s = int(r, 5, 60), rho = pick(r, [0.01, 0.04, 0.09, 0.16, 0.25, 0.36, 0.49]), n = pick(r, [10, 20, 25, 40, 50, 100]), se = s * Math.sqrt((1 + (n - 1) * rho) / n);
      return nums(`${n} sensors each read with SD ${s}, but they share a drift: every pair of readings has correlation ${P(rho)}. Find the standard error of their mean, and the value it approaches as more such sensors are added without limit. Give 2 decimal places.`, [[`SE with ${n}`, se, 0.006], ['Limit', s * Math.sqrt(rho), 0.006]], [
        `The variance of the sum has ${n} variance terms and $${n} \\times ${n - 1}$ covariance terms, each $${X(rho)} \\times ${s * s}$: $${s * s}\\,(${n} + ${n * (n - 1)} \\times ${X(rho)}) = ${X(s * s * (n + n * (n - 1) * rho), 2)}$.`,
        `Divide by $${n}^2$ and take the root: ${P(se, 2)}. Independent sensors would give ${P(s / Math.sqrt(n), 2)}.`,
        `In general $\\operatorname{Var}(\\bar X) = \\sigma^2\\left(\\frac{1 - \\rho}{n} + \\rho\\right)$. The first part dies away; the shared part stays: $${s}\\sqrt{${X(rho)}} = ${X(s * Math.sqrt(rho), 2)}$.`,
        'Averaging removes only the noise that differs between observations. This is why every SE formula in the chapter insists on independence.',
      ]);
    }],
  ] },
  { id: 'proportion-se', name: 'The standard error of a proportion', lesson: '6.5', rungs: [
    [1250, 50, (r) => {
      const p = int(r, 4, 60), n = pick(r, [100, 150, 200, 250, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500]), se = Math.sqrt((p * (100 - p)) / n), [thing, who] = pick(r, [['convert', 'visitors'], ['use the feature', 'users'], ['renew', 'subscribers'], ['click', 'recipients']]);
      return num(`Suppose ${p}% of all ${who} ${thing}. In a random sample of ${fmt(n)} ${who}, what is the standard error of the sample percentage? Give percentage points to 2 decimal places.`, se, [
        `Code each of the ${who} as 1 or 0. A 0/1 variable with mean $p$ has variance $p(1 - p)$, so the proportion, which is a mean, has SE $\\sqrt{p(1 - p)/n}$.`,
        `$\\sqrt{${X(p / 100)} \\times ${X(1 - p / 100)} / ${n}} = ${X(se / 100, 5)}$, that is ${P(se, 2)} points.`,
        `Samples showing ${P(p - se, 1)}% or ${P(p + se, 1)}% are one SE from the truth and entirely routine.`,
      ], { near: 0.006, unit: 'points' });
    }],
    [1450, 80, (r) => {
      const e = pick(r, [0.5, 1, 2, 2.5, 4, 5]), [who, did] = pick(r, [["voters", "support a plan"], ["patients", "report side effects"], ["users", "keep the feature on"], ["homes", "have solar panels"], ["parcels", "arrive damaged"], ["drivers", "own an electric car"]]), p = int(r, 3, 30), worst = 2500 / (e * e), known = (p * (100 - p)) / (e * e);
      return nums(`You want the percentage of ${who} that ${did}, with a standard error of at most ${P(e)} points. How large a random sample guarantees that, whatever the true percentage is? And how many are enough if it is known to be about ${p}%?`, [['Guaranteed', up(worst)], [`If about ${p}%`, up(known), 0.6]], [
        `$p(1 - p)$ is largest at $p = 0.5$, where it is 0.25. So the SE is at most $50/\\sqrt{n}$ points.`,
        `$50/\\sqrt{n} \\le ${X(e)}$ gives $n \\ge (50/${X(e)})^2 = ${X(worst, 1)}$.`,
        `At ${p}%: $n \\ge ${p} \\times ${100 - p} / ${X(e)}^2 = ${X(known, 2)}$, so ${fmt(up(known))}.`,
        `Rare events are cheaper to pin down in points, here ${P(worst / known, 1)} times cheaper, though not in relative terms.`,
      ]);
    }],
    [1600, 60, (r) => {
      const ok = [pick(r, [60, 80, 120, 200, 300]), int(r, 20, 75)], rare = [pick(r, [200, 300, 400, 500, 800]), pick(r, [0.5, 1, 1.5])], near1 = [pick(r, [60, 100, 150, 200]), pick(r, [96, 97, 98])], small = [int(r, 8, 17), int(r, 40, 60)], at = int(r, 0, 3);
      const rows = [rare, near1, small]; rows.splice(at, 0, ok);
      if (rare[0] * rare[1] / 100 > 8 || near1[0] * (100 - near1[1]) / 100 > 8) return null;
      return fixed('By the usual rule, for which of these samples is a Normal curve a reasonable model of the sampling distribution of the sample percentage?', ['A', 'B', 'C', 'D'], at, [
        'The rule: expect at least 10 successes and at least 10 failures, $np \\ge 10$ and $n(1 - p) \\ge 10$.',
        rows.map(([n, p], i) => `${'ABCD'[i]}: ${P((n * p) / 100, 1)} and ${P((n * (100 - p)) / 100, 1)}`).join('; ') + '.',
        `Only ${'ABCD'[at]} passes both. A large $n$ is not enough when $p$ is near 0 or 1: the count cannot go below zero or above $n$, so its distribution is lopsided until both expected counts are comfortable.`,
      ], table(['Sample', 'n', 'True percentage'], rows.map(([n, p], i) => ['ABCD'[i], n, `${p}%`])));
    }],
    [1750, 110, (r) => {
      const n = pick(r, [500, 800, 1000, 1500, 2000, 2500, 3000, 4000, 5000]), a = int(r, 60, 94), gap = pick(r, [0.5, 1, 1.5, 2, 2.5, 3]), b = a + gap, sa = Math.sqrt((a * (100 - a)) / n), sb = Math.sqrt((b * (100 - b)) / n), sd = Math.sqrt(sa * sa + sb * sb);
      return nums(`Model A scores ${a}% on a test set of ${fmt(n)} examples. Model B scores ${P(b)}% on a different, independent test set of ${fmt(n)}. Find the standard error of A's accuracy, the standard error of the gap, and how many of those standard errors the gap is. Give 2 decimal places.`, [['SE of A (points)', sa, 0.006], ['SE of the gap (points)', sd, 0.006], ['Gap in SEs', gap / sd, 0.011]], [
        `A: $\\sqrt{${a} \\times ${100 - a}/${n}} \\approx ${X(sa, 4)}$ points. B: ${P(sb, 4)}.`,
        `Independent estimates: variances add. $\\sqrt{${X(sa, 4)}^2 + ${X(sb, 4)}^2} \\approx ${X(sd, 3)}$ points.`,
        `The gap of ${P(gap)} points is ${P(gap / sd, 2)} standard errors. ${gap / sd < 2 ? 'That is well inside what two equally good models would show by luck.' : 'That is more than luck usually produces.'}`,
        'A test-set accuracy is a sample proportion, with the same error bars as a poll.',
      ]);
    }],
  ] },
  { id: 'clt-shape', name: 'The shape of the sample mean', lesson: '6.1', rungs: [
    [1350, 60, (r) => {
      const g = int(r, 10, 80) / 10, n = pick(r, [4, 9, 16, 25, 36, 64, 100]), t = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5]), need = up(Math.round(g * 10) ** 2 * 100 / Math.round(t * 100) ** 2);
      return nums(`A population has skewness ${P(g)}. What is the skewness of the mean of ${n} independent draws? And how large must $n$ be for the mean's skewness to be at most ${P(t)}?`, [['Skewness of the mean', g / Math.sqrt(n), 0.006], ['Smallest n', need]], [
        `The skewness of a mean of $n$ independent draws is the population's divided by $\\sqrt{n}$: $${X(g)}/${Math.sqrt(n)} = ${X(g / Math.sqrt(n), 3)}$.`,
        `$${X(g)}/\\sqrt{n} \\le ${X(t)}$ needs $\\sqrt{n} \\ge ${X(g / t, 3)}$, so $n \\ge ${X((g / t) ** 2, 2)}$: ${fmt(need)}.`,
        'There is no universal "large enough". The lopsidedness of the population sets the sample size at which the Normal curve becomes a fair model.',
      ]);
    }],
    [1500, 60, (r) => {
      const mu = int(r, 20, 90), k = pick(r, [5, 8, 10, 20]), m1 = mu + int(r, 10, 60), N = k * pick(r, [4, 5, 10, 20, 25]), [what, unit, things] = pick(r, WHAT);
      return num(`The long-run mean ${what} is ${mu} ${unit}. By bad luck the first ${k} ${things} of the day average ${m1}. What is the expected value of the running mean after ${N} ${things} in total? Give 2 decimal places.`, (k * m1 + (N - k) * mu) / N, [
        `The remaining ${N - k} ${things} know nothing of the first ${k}: each is expected to be ${mu}, not below it.`,
        `$(${k} \\times ${m1} + ${N - k} \\times ${mu})/${N} = ${X((k * m1 + (N - k) * mu) / N, 2)}$.`,
        `Still above ${mu}. The law of large numbers does not cancel an early excess with a later shortfall; it dilutes it in a growing denominator.`,
      ], { near: 0.006, unit });
    }],
    [1550, 60, (r) => {
      const c = int(r, 0, 40), t = int(r, 20, 80), at = int(r, 0, 3), n = [4, 16, 64, 256][at], se = t / Math.sqrt(n), lo = Math.max(c, c + t - 4 * se), hi = c + t + 4.5 * se, pts = range(121, (i) => { const x = lo + ((hi - lo) * i) / 120; return [x, meanOfExp(n, t, x - c)]; });
      return fixed(`Latency is a fixed ${c} ms plus an exponential delay with mean ${t} ms, so its standard deviation is ${t} ms. The curve is the exact sampling distribution of the mean of $n$ requests. Which $n$ is it?`, ['$n = 4$', '$n = 16$', '$n = 64$', '$n = 256$'], at, [
        `The curve is centred near $${c} + ${t} = ${c + t}$ whatever $n$ is, so the centre says nothing. Read the spread: a bell falls to about 60% of its peak one standard error from the centre.`,
        `Here that happens about ${P(se, 1)} ms out. $\\sigma/\\sqrt{n} = ${t}/\\sqrt{n} = ${X(se, 1)}$ gives $\\sqrt{n} = ${Math.sqrt(n)}$, so $n = ${n}$.`,
        n <= 16 ? 'The curve is still visibly lopsided, with the longer tail on the right: the skewness of the mean is $2/\\sqrt{n}$, not yet small.' : 'The curve is nearly symmetric although single latencies are strongly skewed: the skewness of the mean is $2/\\sqrt{n}$.',
      ], plot([round(Math.floor(lo * 10) / 10, 1), round(Math.ceil(hi * 10) / 10, 1)], [0, Math.max(...pts.map((p) => p[1])) * 1.12], [pts]));
    }],
    [1800, 80, (r) => {
      const heavy = r() < 0.3, G = [0.5, 1, 2, 3, 4, 6, 8, 10], N = [10, 20, 30, 50, 100, 200, 500, 1000, 2000], cases = range(4, () => [pick(r, G), pick(r, N)]), sk = cases.map(([g, n]) => g / Math.sqrt(n)), at0 = sk.indexOf(Math.max(...sk)), second = Math.max(...sk.filter((_, i) => i !== at0)), where = int(r, 0, 3);
      if (sk[at0] - second < 0.08 || new Set(sk.map((v) => round(v, 3))).size < 4) return null;
      const at = heavy ? where : at0, rows = cases.map(([g, n], i) => ['ABCD'[i], heavy && i === where ? 'Power-law tail with infinite variance' : `Skewness ${g}`, heavy && i === where ? fmt(pick(r, [5000, 10000, 50000])) : fmt(n)]);
      return fixed('Four teams each treat a sample mean as Normal with standard error $s/\\sqrt{n}$. For which one is that least trustworthy?', ['A', 'B', 'C', 'D'], at, [
        'The skewness of a mean is the population skewness divided by $\\sqrt{n}$. Below about 0.3 the Normal curve is a fair model.',
        cases.map(([g, n], i) => (heavy && i === where ? `${'ABCD'[i]}: no finite variance` : `${'ABCD'[i]}: $${g}/\\sqrt{${n}} = ${X(sk[i], 2)}$`)).join('; ') + '.',
        heavy ? `${'ABCD'[at]} is the one. The central limit theorem needs a finite variance; with a tail this heavy a few huge values dominate every sample, and no sample size rescues the Normal model. Report medians or quantiles.` : `${'ABCD'[at]} is the most lopsided. Neither the largest skewness nor the smallest sample decides alone: the ratio $\\gamma/\\sqrt{n}$ does, and "$n \\ge 30$" is folklore.`,
      ], table(['Team', 'Population', 'n'], rows));
    }],
  ] },
  { id: 'se-of-difference', name: 'The standard error of a difference', lesson: '7.3', rungs: [
    [1300, 50, (r) => {
      const a = int(r, 3, 30) / 10, b = int(r, 3, 30) / 10, d = Math.sqrt(a * a + b * b);
      return nums(`Two independent estimates have standard errors ${P(a)} and ${P(b)}. Find the standard error of their difference, and the answer the commonest mistake gives. Give 2 decimal places.`, [['SE of the difference', d, 0.006], ['The mistake', a + b, 0.006]], [
        `Variances add, for a difference as for a sum: $\\sqrt{${X(a)}^2 + ${X(b)}^2} = \\sqrt{${X(a * a + b * b)}} = ${X(d, 2)}$.`,
        `The mistake adds the SEs: ${P(a + b)}, which is ${P(100 * ((a + b) / d - 1), 0)}% too large.`,
        'Independent errors combine like the legs of a right triangle: the hypotenuse is always shorter than the two legs laid end to end.',
      ]);
    }],
    [1500, 90, (r) => {
      const nA = pick(r, [50, 80, 100, 120, 150, 200, 250]), nB = pick(r, [60, 90, 100, 150, 180, 300, 400]), sA = int(r, 10, 60), sB = int(r, 10, 60), [what, unit, things] = pick(r, WHAT), se = Math.sqrt((sA * sA) / nA + (sB * sB) / nB);
      return nums(`An A/B test of ${what}: ${nA} ${things} on A with SD ${sA} ${unit}, and ${nB} different ${things} on B with SD ${sB} ${unit}. Find the standard error of each mean and of the difference between the means. Give 2 decimal places.`, [['SE of A', sA / Math.sqrt(nA), 0.006], ['SE of B', sB / Math.sqrt(nB), 0.006], ['SE of the difference', se, 0.006]], [
        `A: $${sA}/\\sqrt{${nA}} = ${X(sA / Math.sqrt(nA), 2)}$. B: $${sB}/\\sqrt{${nB}} = ${X(sB / Math.sqrt(nB), 2)}$.`,
        `Difference: $\\sqrt{\\frac{${sA * sA}}{${nA}} + \\frac{${sB * sB}}{${nB}}} = \\sqrt{${X((sA * sA) / nA, 2)} + ${X((sB * sB) / nB, 2)}} = ${X(se, 2)}$ ${unit}.`,
        'Subtracting B multiplies it by $-1$, and that multiplies its variance by $(-1)^2 = 1$. The two groups are independent, so the variances add.',
      ]);
    }],
    [1700, 80, (r) => {
      const nA = pick(r, [100, 400, 900, 1600, 2500]), sA = int(r, 2, 12) * 10, nB = nA * pick(r, [1, 4, 9]), sB = int(r, 2, 12) * 10, [what, unit, things] = pick(r, WHAT), now = Math.sqrt((sA * sA) / nA + (sB * sB) / nB);
      return nums(`A holdout of ${fmt(nA)} ${things} (SD of ${what} ${sA} ${unit}) is compared with ${fmt(nB)} treated ${things} (SD ${sB}). The holdout cannot grow, but the treated group can grow without limit. Find the standard error of the difference in means now, and the lowest it can ever reach. Give 2 decimal places.`, [['Now', now, 0.006], ['Lowest possible', sA / Math.sqrt(nA), 0.006]], [
        `Now: $\\sqrt{${sA * sA}/${nA} + ${sB * sB}/${nB}} = ${X(now, 2)}$.`,
        `Growing the treated group sends its term to zero and leaves the other untouched: $\\sqrt{${sA * sA}/${nA}} = ${X(sA / Math.sqrt(nA), 2)}$.`,
        'A comparison is only as precise as its noisier side. Past a point, more data in the large group buys nothing.',
      ]);
    }],
    [1900, 120, (r) => {
      const sA = int(r, 1, 9) * 5, sB = int(r, 1, 9) * 5;
      if (sA === sB) return null;
      const N = (sA + sB) / 5 * pick(r, [20, 40, 50, 80, 100, 200]), nA = (N * sA) / (sA + sB), even = Math.sqrt((sA * sA + sB * sB) / (N / 2)), best = (sA + sB) / Math.sqrt(N), [what, unit, things] = pick(r, WHAT);
      return nums(`An experiment can afford ${fmt(N)} ${things} in total. The ${what} has SD ${sA} ${unit} under A and ${sB} under B. How many should go to A to make the standard error of the difference in means as small as possible, and what is that standard error (3 decimal places)?`, [['Number on A', nA], ['Smallest SE', best, 0.0011]], [
        `Minimise $\\frac{${sA * sA}}{n_A} + \\frac{${sB * sB}}{${N} - n_A}$. Moving one unit from B to A gains $${sA * sA}/n_A^2$ and costs $${sB * sB}/n_B^2$; at the best split these balance.`,
        `So $n_A/n_B = ${sA}/${sB}$: sample each arm in proportion to its SD. $n_A = ${N} \\times \\frac{${sA}}{${sA + sB}} = ${nA}$.`,
        `Substituting, the variance is $\\frac{(${sA} + ${sB})^2}{${N}}$, so the SE is $${sA + sB}/\\sqrt{${N}} = ${X(best, 3)}$. An even split gives ${P(even, 3)}.`,
        'Equal groups are best only when the two arms are equally noisy. Put the data where the noise is.',
      ]);
    }],
  ] },
  { id: 'median-se', name: 'How precise is a median?', lesson: '6.2', rungs: [
    [1400, 70, (r) => {
      const s = int(r, 5, 90), n = pick(r, [64, 81, 100, 144, 225, 400, 625, 900, 1600, 2500]), q = Math.sqrt(n), f = Math.sqrt(Math.PI / 2);
      return nums(`For Normal data the large-sample standard error of the median is $\\sqrt{\\pi/2}$ times that of the mean. With $\\sigma = ${s}$ and $n = ${n}$, find both standard errors (3 decimal places), and the number of observations a median needs to be as precise as this mean.`, [['SE of the mean', s / q, 0.0011], ['SE of the median', (f * s) / q, 0.0011], ['n for the median', up((n * Math.PI) / 2), 1]], [
        `Mean: $${s}/${q} = ${X(s / q, 3)}$. Median: $1.2533 \\times ${X(s / q, 3)} = ${X((f * s) / q, 3)}$.`,
        `Standard errors fall like $1/\\sqrt{n}$, so matching needs $1.2533^2 \\approx \\pi/2 \\approx 1.5708$ times the data: $${n} \\times 1.5708 \\approx ${X((n * Math.PI) / 2, 1)}$, so ${up((n * Math.PI) / 2)}.`,
        'That 57% is the price of the median for Normal data. What it buys is indifference to wild values.',
      ]);
    }],
    [1600, 75, (r) => {
      const m = int(r, 20, 80), s = int(r, 3, 10), k = pick(r, [2, 3, 4]), steepA = r() < 0.5, sA = steepA ? s : k * s, sB = steepA ? k * s : s, lo = m - 2.6 * k * s, hi = m + 2.6 * k * s, cdf = (sg) => range(81, (i) => { const x = lo + ((hi - lo) * i) / 80; return [x, Phi((x - m) / sg)]; }), n = pick(r, [50, 100, 200, 400]), kind = pick(r, [0, 0, 1, 1, 2]);
      const flat = kind === 0 ? n : kind === 1 ? k * k * n : 4 * k * k * n, nA = steepA ? n : flat, nB = steepA ? flat : n, right = kind === 1 ? 2 : (kind === 0) === steepA ? 0 : 1, [st, fl] = steepA ? ['A', 'B'] : ['B', 'A'];
      return fixed(`The curves are the cumulative distribution functions of two populations with the same median, ${m}. The steeper curve is ${st}'s, and climbs ${k} times as fast there. The median of ${gb(nA)} random values from A is compared with the median of ${gb(nB)} from B. Which is the more precise?`, [`A's median`, `B's median`, 'Neither: their standard errors are about equal', 'It cannot be told without the SDs of the populations'], right, [
        'The share of a sample that falls below the true median wobbles around 0.5 by about $0.5/\\sqrt{n}$. Read that wobble across to the curve and down to the axis: a steep curve turns it into a narrow range of values, a flat one into a wide range.',
        `The slope of the curve at the median is the density $f(m)$, so $\\text{SE} \\approx \\frac{1}{2 f(m)\\sqrt{n}}$. At equal sizes, ${fl}'s standard error would be ${k} times ${st}'s.`,
        kind === 0 ? `The sizes are equal, so ${st} is the more precise.` : `${fl} has ${flat / n} times as many values, which divides its standard error by $\\sqrt{${flat / n}} = ${Math.sqrt(flat / n)}$. ${kind === 1 ? `That makes up exactly for the factor ${k}.` : `That more than makes up for the factor ${k}: ${fl}'s is half of ${st}'s.`}`,
      ], plot([round(lo, 1), round(hi, 1)], [0, 1], [cdf(sA), cdf(sB)]));
    }],
    [1800, 120, (r) => {
      const kind = int(r, 0, 2), n = pick(r, [64, 100, 144, 225, 400, 900]), q = Math.sqrt(n), w = int(r, 2, 15) * 4, b = int(r, 2, 20), a = int(r, 0, 50);
      const [text, sigma, fm, why] = [
        [`spread evenly between ${a} and ${a + w} (SD $${w}/\\sqrt{12}$)`, w / Math.sqrt(12), 1 / w, `A flat density of height $1/${w}$ everywhere, so $f(m) = 1/${w}$.`],
        [`following the two-sided exponential density $\\frac{1}{${2 * b}}e^{-|x - ${a}|/${b}}$ (SD $${b}\\sqrt{2}$)`, b * Math.SQRT2, 1 / (2 * b), `The median is the peak, ${a}, where the density is $1/${2 * b}$.`],
        [`a fixed ${a} plus an exponential delay with mean ${b} (SD ${b})`, b, 1 / (2 * b), `The delay's density is $\\frac{1}{${b}}e^{-t/${b}}$ and its median is where $e^{-t/${b}} = \\frac12$, so $f(m) = \\frac{1}{${2 * b}}$.`],
      ][kind], sm = sigma / q, sq = 1 / (2 * fm * q), match = n * (sq / sm) ** 2;
      return nums(`Each value is ${text}. For a sample of ${n}, find the standard error of the mean and the large-sample standard error of the median (3 decimal places). Then give the sample size at which a median would be as precise as the mean of ${n}.`, [['SE of the mean', sm, 0.0011], ['SE of the median', sq, 0.0011], ['n for the median', Math.round(match), 1]], [
        `Mean: $\\sigma/\\sqrt{n} = ${X(sigma, 3)}/${q} = ${X(sm, 3)}$.`,
        `${why} Median: $\\frac{1}{2 f(m)\\sqrt{n}} = \\frac{${X(1 / (2 * fm), 3)}}{${q}} = ${X(sq, 3)}$.`,
        `Matching needs $n$ multiplied by the squared ratio, $${X((sq / sm) ** 2, 3)}$: ${Math.round(match)}.`,
        ['With no crowding at the centre the median is the poor estimate: it needs three times the data.', 'A sharp peak at the centre and heavy tails favour the median: it needs half the data the mean does.', 'For this skewed shape the two are exactly as precise as each other, and the median also shrugs off outliers.'][kind] + ' Which statistic is efficient depends on the shape.',
      ]);
    }],
  ] },
  { id: 'finite-population', name: 'Sampling a large share', lesson: '6.6', rungs: [
    [1500, 90, (r) => {
      const n = int(r, 6, 40) * 50, N1 = n * pick(r, [2, 3, 4, 5, 8, 10]), N2 = pick(r, [5, 10, 20, 60, 80, 120, 300]) * 1e6, f = (N) => (50 / Math.sqrt(n)) * Math.sqrt((N - n) / (N - 1));
      return nums(`A poll samples ${fmt(n)} people without replacement, and opinion is split near 50%, so one answer has SD 50 points. Find the standard error of the sample percentage if the population is a town of ${fmt(N1)}, and if it is a country of ${fmt(N2)}. Use the finite population correction. Give 3 decimal places.`, [['Town', f(N1), 0.0011], ['Country', f(N2), 0.0011]], [
        `Without the correction both are $50/\\sqrt{${n}} = ${X(50 / Math.sqrt(n), 3)}$ points.`,
        `Town: multiply by $\\sqrt{(${N1} - ${n})/(${N1} - 1)} = ${X(Math.sqrt((N1 - n) / (N1 - 1)), 4)}$ to get ${P(f(N1), 3)}. Country: the factor is ${P(Math.sqrt((N2 - n) / (N2 - 1)), 5)}, leaving ${P(f(N2), 3)}.`,
        `Precision is set by how many you ask, not by what share of the population they are. The share matters only once it is large: here ${P((100 * n) / N1, 0)}% of the town.`,
      ]);
    }],
    [1750, 110, (r) => {
      const N = int(r, 8, 60) * 50, s = int(r, 10, 45), e = pick(r, [0.5, 1, 1.5, 2]), n0 = (s * s) / (e * e), need = (N * n0) / (N - 1 + n0);
      if (n0 < N / 8 || Math.abs(need - Math.round(need)) < 0.02) return null;
      return nums(`A firm of ${fmt(N)} staff surveys some of them without replacement. Scores have SD ${s}. The mean must have standard error at most ${P(e)}. How many are needed if the correction $\\sqrt{(N - n)/(N - 1)}$ is ignored, and how many once it is used?`, [['Ignoring it', up(n0)], ['Using it', up(need)]], [
        `Ignoring it: $${s}/\\sqrt{n} \\le ${X(e)}$ gives $n \\ge ${X(n0, 2)}$, so ${up(n0)}.`,
        `Using it: $\\frac{${s * s}}{n} \\cdot \\frac{${N} - n}{${N - 1}} \\le ${X(e * e)}$. Multiply out: $${s * s}(${N} - n) \\le ${X(e * e * (N - 1))}\\,n$, so $n \\ge \\frac{${s * s * N}}{${X(e * e * (N - 1) + s * s)}} = ${X(need, 2)}$: ${up(need)}.`,
        `Each person drawn removes a unit from the unknown remainder, so a sample that covers ${P((100 * up(need)) / N, 0)}% of the firm knows more than that many independent draws would.`,
      ]);
    }],
  ] },
  { id: 'estimated-se', name: 'The standard error from the sample', lesson: '6.5', rungs: [
    [1250, 90, (r) => {
      const n = int(r, 4, 6), x = range(n, () => int(r, 2, 30)), m = mean(x), S = ss(x);
      if (!clean(m, 0) || S === 0) return null;
      return nums(`From the data ${list(x)}, find the sample mean, the sample standard deviation $s$, and the estimated standard error of the mean. Give 3 decimal places.`, [['Mean', m], ['s', Math.sqrt(S / (n - 1)), 0.0011], ['SE', Math.sqrt(S / (n - 1) / n), 0.0011]], [
        `Mean: $${sum(x)}/${n} = ${m}$. Deviations: ${list(x.map((v) => v - m))}; their squares sum to ${S}.`,
        `$s = \\sqrt{${S}/${n - 1}} = ${X(Math.sqrt(S / (n - 1)), 3)}$, with the $n - 1$ divisor.`,
        `SE $= s/\\sqrt{${n}} = ${X(Math.sqrt(S / (n - 1) / n), 3)}$. The true $\\sigma$ is unknown, so $s$ stands in for it. With so few values that stand-in is itself shaky.`,
      ]);
    }],
    [1550, 120, (r) => {
      const x = range(7, () => int(r, 30, 70)), t = sum(x), m = t / 7, S = ss(x), big = 96 + ((8 - ((t + 96) % 8)) % 8) + 8 * int(r, 1, 12), m2 = (t + big) / 8, S2 = ss([...x, big]);
      if (!clean(m, 0) || S < 60) return null;
      return nums(`Seven latencies (ms): ${list(x)}. Their mean is ${m} and their squared deviations sum to ${S}. An eighth request then takes ${big} ms. Find the estimated standard error of the mean before and after it arrived. Give 2 decimal places.`, [['Before', Math.sqrt(S / 6 / 7), 0.006], ['After', Math.sqrt(S2 / 7 / 8), 0.006]], [
        `Before: $s = \\sqrt{${S}/6} = ${X(Math.sqrt(S / 6), 2)}$, SE $= s/\\sqrt{7} = ${X(Math.sqrt(S / 42), 2)}$.`,
        `After: the mean moves to $${t + big}/8 = ${X(m2, 3)}$. The squared deviations now sum to ${P(S2, 2)}, most of it from the one slow request: $(${big} - ${X(m2, 3)})^2 = ${X((big - m2) ** 2, 2)}$.`,
        `$s = \\sqrt{${X(S2, 2)}/7} = ${X(Math.sqrt(S2 / 7), 2)}$, SE $= ${X(Math.sqrt(S2 / 56), 2)}$.`,
        `More data, and the standard error rose ${P(Math.sqrt(S2 / 56) / Math.sqrt(S / 42), 1)}-fold. With a handful of skewed values, $s$ is as fragile as the mean, and so is everything built on it.`,
      ]);
    }],
  ] },
  { id: 'which-se', name: 'Which standard error fits', lesson: '6.7', rungs: [
    [1400, 45, (r) => {
      const n = int(r, 4, 90) * 10, n2 = int(r, 4, 90) * 10, [what, unit, things] = pick(r, WHAT), g = int(r, 0, 4), k = int(r, 0, 2);
      const text = [
        [`the mean ${what} of ${n} randomly sampled ${things}`, `the average ${what} (${unit}) over a random sample of ${n} ${things}`, `mean ${what} estimated from ${n} independent ${things}`],
        [`the share of ${n} sampled ${things} that were flagged`, `the percentage of ${n} randomly chosen users who converted`, `the fraction of ${n} sampled ${things} that exceeded a fixed limit`],
        [`mean ${what} of ${n} ${things} on variant A minus that of ${n2} other ${things} on variant B`, `the gap in mean ${what} between ${n} treated users and ${n2} separate control users`, `the difference in mean ${what} between two independent random samples of ${n} and ${n2}`],
        [`the mean change in ${what} when the same ${n} servers are measured before and after a patch`, `the mean gap in ${what} across ${n} users who each tried both versions`, `the mean change in ${what} for ${n} matched pairs, one of each pair treated`],
        [`the 99th percentile of ${what} over ${n} ${things}`, `the ratio of mean revenue to mean visits across ${n} days`, `the median of ${n} ratings on a 1 to 5 scale`],
      ][g][k];
      return fixed(`A report needs a standard error for ${text}. Which recipe fits?`, RECIPES, g, [[
        'One mean from independent observations: $s/\\sqrt{n}$, with the sample SD standing in for $\\sigma$.',
        'A proportion is a mean of 0/1 values, whose SD is $\\sqrt{p(1 - p)}$.',
        'Two independent groups: their variances add, so the standard errors combine like the legs of a right triangle.',
        'The two measurements on one unit are correlated, so the groups are not independent. Take the differences first; they are one sample.',
        ['A far quantile has no usable closed form.', 'A ratio of two means has a messy formula at best.', 'The median formula needs the density at the median, and with heavily tied data it can be badly off.'][k] + ' Resampling the data approximates the sampling distribution directly.',
      ][g], 'Closed forms exist for a handful of statistics, each under its own assumption. First ask what was computed, and whether the observations are independent.']);
    }],
  ] },
  { id: 'what-moves-se', name: 'What moves a standard error', lesson: '6.1', rungs: [
    [1350, 45, (r) => {
      const s = int(r, 4, 40), n = pick(r, SQUARES), k = pick(r, [2, 3, 4, 5]), c = int(r, 3, 30), [what, unit, things] = pick(r, WHAT), at = int(r, 0, 4), both = (a, b) => `SD ${a}, SE ${b}`, same = 'unchanged', up2 = `${k} times as large`, dn = (x) => `${x} times smaller`;
      const [change, right, why] = [
        [`collect ${k * k} times as many ${things}`, both(same, dn(k)), `The SD belongs to the ${things}, so it stays near ${s}. The SE divides it by $\\sqrt{n}$, and $\\sqrt{${k * k}} = ${k}$.`],
        [`add a fixed ${c} ${unit} to every value`, both(same, same), 'Adding a constant moves every value and the mean together. No distance between values changes, so neither spread does.'],
        [`multiply every value by ${k}`, both(up2, up2), `Scaling by ${k} scales every deviation by ${k}, so the SD, and the SE built from it.`],
        [`study a source whose ${things} vary ${k} times as much, with the same $n$`, both(up2, up2), `The SE is $s/\\sqrt{n}$: with $n$ fixed it moves in step with $s$.`],
        [`study a source that varies ${k} times as much, with ${k * k} times the data`, both(up2, same), `The SD rises by ${k}. The SE is $${k}s/\\sqrt{${k * k}n} = s/\\sqrt{n}$: the extra data exactly pays for the extra noise.`],
      ][at];
      return pickOf(r, `A sample of ${n} ${things} has mean ${what} with SD ${s} ${unit}. Suppose you ${change}. What happens to the SD of single values, and to the SE of the mean?`, right, [both(same, dn(k)), both(same, same), both(up2, up2), both(up2, same), both(dn(k), dn(k)), both(same, dn(k * k))].filter((x) => x !== right), [why, 'Ask of each quantity what it describes. The SD describes single values; the SE describes the mean of a whole sample, and only the SE knows how many there were.']);
    }],
    [1600, 75, (r) => {
      const n = pick(r, [16, 25, 36, 64, 100, 144, 400]), s = int(r, 5, 60), m = 5 * int(r, 20, 90), q = Math.sqrt(n), se = s / q, N = 4 * n, [what, unit, things] = pick(r, WHAT);
      return either(r, `The population of ${what} has mean ${m} ${unit} and SD ${s} ${unit}, and a long right tail. You average ${n} independent ${things}. Which statement is true?`, [
        [`Over many such samples, the mean of the sample means is ${m}`, `Over many such samples, the mean of the sample means lies above ${m}`, `$E[\\bar X] = \\mu = ${m}$ for any shape and any $n$. No Normal curve is needed for that.`],
        [`Over many such samples, the means have SD ${P(se, 2)}`, `Over many such samples, the means have SD ${P(s / n, 2)}`, `The SD is divided by $\\sqrt{n}$, not by $n$: $${s}/${q} = ${X(se, 2)}$.`],
        [`Means of ${N} would be half as spread out as means of ${n}`, `Means of ${N} would be a quarter as spread out as means of ${n}`, `$\\sqrt{${N}} = 2 \\times ${q}$, so the standard error halves.`],
        [`Means of ${n} are less lopsided than single values`, `Means of ${n} are as lopsided as single values`, `The skewness of the mean is the population’s skewness divided by $\\sqrt{${n}} = ${q}$.`],
        [`A histogram of ${N} single values would show the long tail`, `A histogram of ${N} single values would look nearly Normal`, 'More single values trace the population more faithfully, long tail included. It is the mean that becomes Normal, not the data.'],
        [`The standard error is $${s}/${q}$ in spite of the long tail`, `The long tail makes $${s}/${q}$ too small as a standard error`, 'The rules for variances never mention shape. Skewness matters only for whether the Normal curve gives good probabilities.'],
        [`If the first ${q} values run high, the rest are no more likely than before to run low`, `If the first ${q} values run high, the rest will tend to run low to make up for it`, 'Independent values have no memory. An early excess is diluted by later data, never repaid.'],
        [`The mean is more likely than a single value to land within ${P(se, 2)} of ${m}`, `The mean is no more likely than a single value to land within ${P(se, 2)} of ${m}`, `Single values spread ${s}, which is ${q} times as far as the means do.`],
      ]);
    }],
  ] },
  { id: 'se-claims', name: 'Audit a benchmark write-up', lesson: '7.3', rungs: [
    [1850, 120, (r) => {
      const nA = pick(r, [25, 36, 64, 100]), nB = pick(r, [49, 81, 144, 400]), sA = int(r, 2, 9) * 6, sB = int(r, 2, 9) * 7, eA = sA / Math.sqrt(nA), eB = sB / Math.sqrt(nB), d = Math.sqrt(eA * eA + eB * eB), gap = round(d * pick(r, [1.5, 2.5, 3, 3.5]), 1);
      return flawed(r, 'Which line is the first that does not hold up? If every line is sound, say so.', `Benchmark: ${nA} runs of build A (SD ${sA} s) and ${nB} separate runs of build B (SD ${sB} s). A was ${P(gap)} s faster on average.`, [
        [`The standard error of A's mean is $${sA}/\\sqrt{${nA}} = ${X(eA, 2)}$ s.`, `The standard error of A's mean is $${sA}/${nA} = ${X(sA / nA, 2)}$ s.`, 'A standard error divides the SD by the square root of the sample size.'],
        [`The standard error of B's mean is $${sB}/\\sqrt{${nB}} = ${X(eB, 2)}$ s.`],
        [`The runs are independent, so the standard error of the gap is $\\sqrt{${X(eA, 2)}^2 + ${X(eB, 2)}^2} = ${X(d, 2)}$ s.`, `The runs are independent, so the standard error of the gap is $${X(eA, 2)} + ${X(eB, 2)} = ${X(eA + eB, 2)}$ s.`, 'Variances of independent estimates add; standard errors do not.'],
        [`The gap of ${P(gap)} s is ${P(gap / d, 1)} standard errors from zero.`],
        ['Four times as many runs of both builds would halve that standard error.', 'Twice as many runs of both builds would halve that standard error.', 'The standard error falls like the square root of the number of runs.'],
        [`Whatever the number of runs, a single run of A will still vary by about ${sA} s.`, `With four times the runs, a single run of A would vary by only about ${sA / 2} s.`, 'The spread of single runs belongs to the build, not to the sample size.'],
      ], ['Two builds can only be compared with equal numbers of runs.', 'Standard errors apply only to Normal data.']);
    }],
  ] },
];
