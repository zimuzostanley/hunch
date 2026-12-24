// Chapter 8, second pass: what a resample is, the bootstrap SE, reading a bootstrap distribution, percentile against basic, bootstrap-t and BCa, exact intervals from order statistics, Monte Carlo error, what to resample, and where it all breaks.
import { int, pick, sample, shuffle, round, P, X, gb, sum, mean, sd, asc, range, list, num, nums, table, pickOf, fixed, ord, order, flawed, verdict, Phi, binom, binomUpTo, WHAT, either } from './kit.js';

export const film = { 'resample-odds': '8', 'bootstrap-intervals': '8' };

const iv = (a, b, d = 2) => `${P(a, d)} to ${P(b, d)}`;
const STATS = ['median', 'p90', 'trimmed mean', 'ratio of two means', 'SD', 'interquartile range'];

export default [
  { id: 'what-is-a-resample', name: 'What a resample is', lesson: '8', rungs: [
    [1200, 50, (r) => {
      const n = int(r, 5, 7), x = asc(sample(r, range(60, (i) => i + 10), n)), draw = (k) => asc(range(k, () => pick(r, x))), good = draw(n), bad = [draw(n - 1), draw(n + 1), asc([...draw(n - 1), pick(r, range(60, (i) => i + 10).filter((v) => !x.includes(v)))])], [what, unit] = pick(r, WHAT);
      if (new Set(good).size === n || new Set(bad[2]).size === n) return null;
      return pickOf(r, `The data are ${n} values of ${what} (${unit}): ${list(x)}. Which of these could be one bootstrap resample, sorted?`, list(good), bad.map((b) => list(b)), [
        `A resample imitates a sample of the same size, so it has exactly ${n} values.`,
        'Each is copied from the data at random and put back, so some values repeat, others are missing, and nothing new can appear.',
        'Repeats are the point. Without replacement every resample would be the same data in another order, and no statistic would ever move.',
      ]);
    }],
    [1500, 70, (r) => {
      const n = int(r, 8, 60), miss = (1 - 1 / n) ** n, B = pick(r, [1000, 2000, 5000, 10000]), st = pick(r, STATS), [what, , things] = pick(r, WHAT);
      return either(r, `You bootstrap the ${st} of ${what} from ${n} ${things}, with ${gb(B)} resamples. Which statement is true?`, [
        [`A given one of the ${things} is missing from about ${P(100 * miss, 0)}% of the resamples`, `A given one of the ${things} is missing from about ${P(100 * (1 - miss), 0)}% of the resamples`, `It is missed by all ${n} draws with probability $(1 - 1/${n})^{${n}} = ${X(miss, 3)}$, close to $1/e$.`],
        [`A resample holds about ${P(n * (1 - miss), 0)} different ${things} on average`, `A resample holds about ${P(n * miss, 0)} different ${things} on average`, `Each is present with probability ${P(1 - miss, 3)}, and $${n} \\times ${X(1 - miss, 3)} = ${X(n * (1 - miss), 1)}$.`],
        [`The SD of the ${gb(B)} copies estimates the standard error of the ${st}`, `The SD of the ${gb(B)} copies estimates the SD of ${what} over single ${things}`, 'The data stand in for the population, and the spread over resamples stands in for the spread over samples.'],
        [`Each resample should hold ${n} values`, `Each resample should hold fewer than ${n} values`, 'Resamples must be as large as the sample. A smaller one would show the wobble of a smaller study. They differ because draws are put back.'],
        [`The copies centre near the sample’s ${st}, wherever the true one lies`, `The mean of the copies is a better guess at the true ${st} than the sample’s own`, 'The copies centre near the sample value, not near the truth. Resampling adds no information about the population.'],
        [`${gb(4 * B)} resamples would leave the standard error about as large as it is`, `${gb(4 * B)} resamples would cut the standard error to about a half`, 'More resamples only settle the simulation. The standard error is set by the sample size.'],
        [`The method works whether or not ${what} is Normal`, `The method needs ${what} to be roughly Normal`, 'No shape is assumed. The data themselves are used as the population, whatever their shape.'],
      ]);
    }],
  ] },
  { id: 'bootstrap-se', name: 'The bootstrap standard error', lesson: '8.3', rungs: [
    [1300, 80, (r) => {
      const est = int(r, 30, 90), c = range(5, () => est + int(r, -9, 9)), [what, unit] = pick(r, WHAT), e = sd(c);
      if (e < 2 || Math.abs(mean(c) * 5 - Math.round(mean(c) * 5)) > 1e-6) return null;
      return nums(`The median ${what} of a sample is ${est} ${unit}. Five resamples have medians ${list(c)}. Find the bootstrap standard error they give, and the rough 95% interval: estimate ± 1.96 standard errors. Give 2 decimal places.`, [['Standard error', e, 0.006], ['Lower', est - 1.96 * e, 0.02], ['Upper', est + 1.96 * e, 0.02]], [
        `The bootstrap SE is the ordinary SD of the copies. They average ${P(mean(c))}, their squared deviations sum to ${P(sum(c.map((v) => (v - mean(c)) ** 2)))}, and dividing by 4 and taking the root gives ${P(e, 2)}.`,
        `Centre the interval on the estimate ${est}, not on the mean of the copies: ${iv(est - 1.96 * e, est + 1.96 * e)}.`,
        'Five resamples are far too few in practice, but the recipe is complete: no formula for the median was needed.',
      ]);
    }],
    [1600, 60, (r) => {
      const n = pick(r, [5, 6, 8, 9, 10, 12, 15, 20, 25, 40]), s = int(r, 5, 80), f = s / Math.sqrt(n), b = f * Math.sqrt((n - 1) / n), [what, unit, things] = pick(r, WHAT);
      return pickOf(r, `For ${n} ${things}, ${what} has sample SD ${s} ${unit}, computed with the $n - 1$ divisor. The formula $s/\\sqrt{n}$ gives ${P(f, 3)}. With unlimited resamples, what would the bootstrap standard error of the mean be?`, P(b, 3), [P(f, 3), P(f * Math.sqrt(n / (n - 1)), 3), P(f / Math.sqrt(2), 3), P(s / n, 3)], [
        `In the bootstrap world the population is the ${n} values themselves, and a population's variance divides by $${n}$, not $${n - 1}$.`,
        `So one draw has SD $${s}\\sqrt{${n - 1}/${n}} = ${X(s * Math.sqrt((n - 1) / n), 3)}$, and the mean of ${n} draws has SD ${P(b, 3)}.`,
        `The bootstrap is a little too small for small samples, here by ${P(100 * (1 - Math.sqrt((n - 1) / n)), 1)}%. It inherits the plug-in habit of measuring spread around the sample's own mean.`,
      ]);
    }],
    [1850, 130, (r) => {
      const x = asc(sample(r, range(60, (i) => i + 5), 3)), p = [7 / 27, 13 / 27, 7 / 27], m = sum(x.map((v, i) => v * p[i])), v = sum(x.map((u, i) => (u - m) ** 2 * p[i]));
      return nums(`The data are ${list(x)}. List in your mind all 27 ordered resamples of size 3. Find the probability that a resample's median is ${x[1]}, and the exact bootstrap standard error of the median. Give 3 decimal places.`, [[`P(median = ${x[1]})`, 13 / 27, 0.0011], ['Standard error', Math.sqrt(v), 0.0011 + Math.sqrt(v) * 2e-4]], [
        `The median is ${x[2]} when at least two of the three draws are ${x[2]}: $3 \\times (\\frac13)^2 \\times \\frac23 + (\\frac13)^3 = \\frac{7}{27}$. The same for ${x[0]}.`,
        `That leaves $\\frac{13}{27} = 0.481$ for ${x[1]}.`,
        `Mean of the median: $\\frac{7 \\times ${x[0]} + 13 \\times ${x[1]} + 7 \\times ${x[2]}}{27} = ${X(m, 3)}$. Variance: ${P(v, 2)}. SE: ${P(Math.sqrt(v), 3)}.`,
        'Computers draw resamples at random only because listing all $n^n$ of them is hopeless beyond tiny samples. The random draws approximate this exact answer.',
      ]);
    }],
  ] },
  { id: 'read-bootstrap', name: 'Reading a bootstrap distribution', lesson: '8.9', rungs: [
    [1400, 70, (r) => {
      const est = int(r, 40, 200), a = int(r, 4, 16), b = a + int(r, 3, 14), st = pick(r, STATS.slice(0, 3)), [what, unit] = pick(r, WHAT), q = { 1: est - Math.ceil(a * 1.2), 2.5: est - a, 5: est - Math.floor(a * 0.82), 50: est + int(r, 0, 1), 95: est + Math.floor(b * 0.8), 97.5: est + b, 99: est + Math.ceil(b * 1.25) }, lv = pick(r, [90, 95, 98]), t = (100 - lv) / 2, lo = q[t], hi = q[100 - t];
      return pickOf(r, `The ${st} of ${what} is ${est} ${unit}. The table gives percentiles of 5,000 bootstrap copies of it. Which is the ${lv}% percentile interval?`, iv(lo, hi), [iv(2 * est - hi, 2 * est - lo), ...[1, 2.5, 5].filter((u) => u !== t).map((u) => iv(q[u], q[100 - u])), iv(q[t], q[95] === hi ? q[99] : q[95])], [
        `Leave out ${P(t)}% at each end. The rows for ${P(t)} and ${P(100 - t)} give ${lo} and ${hi}.`,
        `It reaches ${est - lo} below ${est} and ${hi - est} above. Nothing forces an interval to be symmetric; this one follows the shape of the distribution.`,
      ], table(['Percentile', 'Copy of the statistic'], Object.entries(q).sort((u, v) => u[0] - v[0]).map(([k, v]) => [k, v]).slice(0, 7)));
    }],
    [1550, 80, (r) => {
      const e = int(r, 3, 24), est = Math.round(e * (2.6 + 0.3 * r())), n = pick(r, [30, 40, 50, 80, 100]), k = int(r, 1, 9), B = 2000, [what, unit, things] = pick(r, WHAT), lo = est - 2 * e + int(r, 0, 1), hi = est + 2 * e + int(r, 1, 4), near = int(r, 0, 1) ? lo + 1 : hi - 1, off = hi + e + int(r, 1, 5);
      return either(r, `Median ${what} fell by ${est} ${unit} after a change. Each period had ${n} ${things}. Of ${gb(B)} bootstrap copies of the fall, 95% lie between ${lo} and ${hi}, and ${k} are at or below zero. Which reading is right?`, [
        [`The data are compatible with a true fall of ${near} ${unit}`, `The data are compatible with a true fall of ${off} ${unit}`, `The interval from ${lo} to ${hi} lists the falls that fit the data.`],
        [`${gb(2 * B)} resamples would leave the interval about as wide as it is`, `${gb(2 * B)} resamples would leave the interval about 0.7 times as wide`, `Its width comes from the ${n} ${things} in each period. More resamples only steady the last digits.`],
        [`With ${4 * n} ${things} in each period the interval would be about half as wide`, `With ${4 * n} ${things} in each period the interval would be about as wide as now`, 'Four times the data halve the standard error. That is where the width comes from.'],
        [`The copies would centre on the sample’s fall even if the true fall were far off`, `That the copies centre near ${est} shows that the true fall is close to it`, 'The bootstrap copies the size and shape of the error, not the location of the truth. An unlucky sample stays unlucky however often it is resampled.'],
        [`The ${k} copies at or below zero don’t give the chance that the change did nothing`, `There is a ${P((100 * k) / B, 2)}% chance that the change did nothing`, `The copies lie around the estimate ${est}, not around a world in which nothing changed. Their share below zero is not the probability of a hypothesis.`],
        [`Single ${things} may have changed by far more than ${hi} ${unit}`, `For 95% of ${things}, ${what} fell by ${lo} to ${hi} ${unit}`, 'The interval is about the change in a median. It says nothing on individual changes.'],
      ]);
    }],
    [1800, 90, (r) => {
      const est = int(r, 20, 80), a = int(r, 3, 12), b = int(r, 14, 30), [what] = pick(r, WHAT), st = pick(r, STATS.slice(0, 3)), k = pick(r, [2, 5, 10, 60, 100]), at = int(r, 0, 4), bent = at < 3, how = ['its logarithm', 'its square root', 'its square', `itself divided by ${k}`, `${k} more than itself`][at], ALL = ['The percentile interval comes out the same; the basic one changes', 'Both come out the same', 'The basic interval comes out the same; the percentile one changes', 'Both change'];
      return pickOf(r, `Bootstrap copies of the ${st} of ${what} give the 95% percentile interval ${est - a} to ${est + b}, around an estimate of ${est}. A colleague replaces every copy, and the estimate, by ${how}, builds both intervals there, and converts the ends back. What happens to the percentile and basic intervals?`, ALL[bent ? 0 : 1], ALL.filter((_, i) => i !== (bent ? 0 : 1)), [
        'The change keeps the order of the copies, so the one with 2.5% below it is still that one. Converting back returns the same percentile end.',
        bent ? `The basic interval uses distances from the estimate, as in $2 \\times ${est} - ${est + b}$. This change stretches some distances more than others, so the reflected ends do not convert back to the same place.` : `The basic interval uses distances from the estimate, as in $2 \\times ${est} - ${est + b}$. This change treats all distances alike, so the reflected ends convert back exactly.`,
        'That is why the percentile interval copes with skew: if any increasing change of scale makes things symmetric, it is right without knowing which.',
      ]);
    }],
  ] },
  { id: 'better-intervals', name: 'Bootstrap-t and BCa', lesson: '8.4', rungs: [
    [1700, 90, (r) => {
      const m = int(r, 40, 200), e = int(r, 10, 60) / 10, a = int(r, 24, 38) / 10, b = int(r, 14, 19) / 10, flip = r() < 0.5, [lo, hi] = flip ? [-b, a] : [-a, b], [what, unit] = pick(r, WHAT), f = (u, v) => iv(m - u * e, m - v * e);
      return pickOf(r, `The mean ${what} is ${m} ${unit}, with standard error ${P(e)}. In each resample $t^* = (\\text{copy} - ${m})/\\text{its own SE}$ is worked out. The 2.5% and 97.5% points of $t^*$ are ${P(lo)} and ${P(hi)}. Which is the 95% bootstrap-t interval?`, f(hi, lo), [f(-lo, -hi), f(1.96, -1.96), iv(m - hi * e / 2, m - lo * e / 2), f(Math.max(a, b), -Math.max(a, b))], [
        `$t^*$ copies the behaviour of $(\\bar x - \\mu)/\\text{SE}$. So 95% of the time ${P(lo)} $\\le (\\bar x - \\mu)/\\text{SE} \\le$ ${P(hi)}.`,
        `Solving for $\\mu$ turns the ends over: from $${m} - ${X(hi)} \\times ${X(e)}$ to $${m} + ${X(-lo)} \\times ${X(e)}$, that is ${f(hi, lo)}.`,
        `The upper point of $t^*$ sets the lower end. The long side falls ${flip ? 'below' : 'above'} the estimate, which is how the method corrects for a skewed population.`,
      ]);
    }],
    [1900, 100, (r) => {
      const f = pick(r, [40, 42, 44, 45, 46, 54, 55, 56, 58, 60, 62, 38]), z0 = round({ 38: -0.305, 40: -0.253, 42: -0.202, 44: -0.151, 45: -0.126, 46: -0.1, 54: 0.1, 55: 0.126, 56: 0.151, 58: 0.202, 60: 0.253, 62: 0.305 }[f], 3), lv = pick(r, [90, 95]), z = lv === 95 ? 1.96 : 1.645, a1 = 100 * Phi(2 * z0 - z), a2 = 100 * Phi(2 * z0 + z), t = (100 - lv) / 2, st = pick(r, STATS), n = int(r, 20, 90), say = (u, v) => `The ${P(u, 1)}% and ${P(v, 1)}% points`;
      return pickOf(r, `A BCa interval for the ${st} of ${n} values uses other percentiles than the usual ones. Of the copies, ${f}% fall below the estimate, so $z_0 = \\Phi^{-1}(${f / 100}) = ${z0}$. The acceleration is zero, so the cuts are $\\Phi(2z_0 \\pm ${z})$. Which percentiles of the copies make the ${lv}% interval?`, say(a1, a2), [say(t, 100 - t), say(100 - a2, 100 - a1), say(100 * Phi(z0 - z), 100 * Phi(z0 + z)), say(a1, 100 - a1)], [
        `$2z_0 - ${z} = ${X(2 * z0 - z, 3)}$ and $2z_0 + ${z} = ${X(2 * z0 + z, 3)}$. Their Normal areas are ${P(a1, 1)}% and ${P(a2, 1)}%.`,
        `Copies tend to land ${f > 50 ? 'below' : 'above'} the estimate they are copies of, so the estimate itself has probably landed ${f > 50 ? 'below' : 'above'} the truth. The cuts move ${f > 50 ? 'up' : 'down'} to undo that.`,
        `With exactly half the copies below, $z_0 = 0$ and the ordinary percentile interval, ${P(t)}% and ${P(100 - t)}%, comes back.`,
      ]);
    }],
  ] },
  { id: 'order-statistic-intervals', name: 'Exact intervals by counting coins', lesson: '8.1', rungs: [
    [1500, 80, (r) => {
      const n = int(r, 9, 25), lv = pick(r, [90, 95, 99]), x = asc(sample(r, range(90, (i) => i + 5), n)), c = (j) => 1 - 2 * binomUpTo(n, j - 1, 0.5); let j = 1; while (j < n / 2 - 1 && c(j + 1) >= lv / 100) j++;
      if (c(j) < lv / 100 || j < 2) return null;
      const ks = [j - 2, j - 1, j, j + 1].filter((k) => k >= 0).slice(-4), [what, unit] = pick(r, WHAT), f = (k) => `${x[k - 1]} to ${x[n - k]}`;
      return pickOf(r, `Sorted ${what} (${unit}): ${list(x)}. For $K$ heads in ${n} fair coin tosses the table gives $P(K \\le k)$. Which is the narrowest interval of matching order statistics for the population median with confidence at least ${lv}%?`, f(j), [f(j + 1), f(j - 1), `${x[j - 1]} to ${x[n - j - 1]}`, j > 2 ? f(j - 2) : f(j + 2)], [
        `Each value falls below the true median like a fair coin. The interval from the $j$th smallest to the $j$th largest misses only if fewer than $j$ values lie on one side: chance $2P(K \\le j - 1)$.`,
        `$j = ${j}$ gives $1 - 2 \\times ${X(binomUpTo(n, j - 1, 0.5), 4)} = ${X(c(j), 4)}$. $j = ${j + 1}$ gives ${P(c(j + 1), 4)}, too low.`,
        `So take the ${ord(j)} smallest and ${ord(j)} largest: ${f(j)}. The promise holds for any continuous population, with no resampling and no formula for a standard error.`,
      ], table(['k', 'P(K ≤ k)'], ks.map((k) => [k, binomUpTo(n, k, 0.5).toFixed(4)])));
    }],
    [1700, 90, (r) => {
      const n = int(r, 8, 90), [what] = pick(r, WHAT), j = int(r, 1, Math.max(1, Math.floor(n / 2) - 3)), p = binomUpTo(n, j - 1, 0.5), cov = 1 - 2 * p, th = (k) => (k === 1 ? 'smallest' : `${ord(k)} smallest`), thL = th(j).replace('smallest', 'largest');
      if (cov < 0.7 || cov > 0.994) return null;
      return order('Put the argument in order.', `For ${n} independent values of ${what}, whatever its distribution, the range from the ${th(j)} to the ${thL} holds the population median with probability ${P(cov, 3)}.`, [
        'Each value falls below the population median with probability $\\frac12$, whatever the shape of the population.',
        `So the number $K$ of the ${n} values below it is distributed like heads in ${n} fair tosses.`,
        `The whole range lies above the median exactly when fewer than ${j} value${j > 1 ? 's' : ''} fall below it: $K \\le ${j - 1}$.`,
        `That has probability ${P(p, 4)}, and by symmetry so does the whole range lying below the median.`,
        `The two misses cannot both happen, so the range holds the median with probability $1 - 2 \\times ${X(p, 4)}$.`,
      ], [
        'The median is defined by a probability of one half. That is all the argument uses, so no shape needs to be assumed.',
        'The step from values to coins is what removes the unknown population. This is a pivot in disguise: the distribution of $K$ involves nothing unknown.',
      ]);
    }],
    [1900, 110, (r) => {
      const p = pick(r, [50, 55, 60, 65, 70, 75, 80, 85, 88, 90, 91, 92, 93, 94, 95, 96, 97, 98, 98.5, 99, 99.2, 99.5, 99.8, 99.9]), lv = pick(r, [80, 85, 90, 95, 97.5, 98, 99]), q = p / 100, need = Math.ceil(Math.log(1 - lv / 100) / Math.log(q) - 1e-9), [what, unit, things] = pick(r, WHAT);
      return num(`You want to say, with ${lv}% confidence and no assumption about shape, that ${P(p)}% of all ${things} have ${what} no larger than the largest in your sample. How many independent ${things} must you collect?`, need, [
        `The value with ${P(p)}% below it is a percentile. The largest value falls short of it only if all $n$ values lie below it. Each does so with probability ${P(q, 4)}, so the chance is $${X(q, 4)}^n$.`,
        `Need $${X(q, 4)}^n \\le ${X(1 - lv / 100)}$: $n \\ge \\ln ${X(1 - lv / 100)}/\\ln ${X(q, 4)} = ${X(Math.log(1 - lv / 100) / Math.log(q), 2)}$, so ${gb(need)}.`,
        p >= 98 ? `With fewer, no order statistic bounds the p${P(p)} at all, and a bootstrap interval that looks tight is only hiding it.` : `No distribution and no ${unit} entered. The answer depends only on the percentile and the confidence.`,
      ]);
    }],
    [2000, 130, (r) => {
      const n = int(r, 16, 60), p = pick(r, [60, 70, 75, 80, 90]), q = p / 100, j = Math.max(1, Math.round(n * q - (1.4 + 0.8 * r()) * Math.sqrt(n * q * (1 - q)))), k = Math.min(n, j + Math.round((2.6 + 1.2 * r()) * Math.sqrt(n * q * (1 - q)))), pm = (i) => binom(n, i, q), cov = sum(range(k - j, (i) => pm(j + i)));
      if (cov < 0.75 || k - j < 3) return null;
      const lowT = sum(range(j, pm)), at = j - 1;
      return num(`From ${n} independent values, the interval from the ${ord(j)} to the ${ord(k)} smallest is used for the population's ${p}th percentile. Let $K$ be the number of values below that percentile. You are told $P(K \\le ${at}) = ${X(lowT, 4)}$ and $P(K \\le ${k - 1}) = ${X(lowT + cov, 4)}$. What confidence, in percent, does the interval have? Give 1 decimal place.`, 100 * cov, [
        `Each value lies below the percentile with probability ${q}, so $K$ is binomial with $n = ${n}$ and $p = ${q}$. No other fact about the population matters.`,
        `The ${ord(j)} smallest value is below the percentile exactly when $K \\ge ${j}$. The ${ord(k)} smallest is above it exactly when $K \\le ${k - 1}$.`,
        `So the confidence is $P(${j} \\le K \\le ${k - 1}) = ${X(lowT + cov, 4)} - ${X(lowT, 4)} = ${X(cov, 4)}$.`,
        'The usual slip is to count the upper end as well. One value sits at each end, but the event is about the gaps between values.',
      ], { near: 0.06, unit: '%' });
    }],
  ] },
  { id: 'monte-carlo-error', name: 'How many resamples', lesson: '8.5', rungs: [
    [1450, 60, (r) => {
      const e = int(r, 10, 90) / 10, B = pick(r, [50, 200, 450, 800, 1250, 2000, 5000]), k = pick(r, [2, 3, 4, 5, 10]), mc = e / Math.sqrt(2 * B), st = pick(r, STATS), [what] = pick(r, WHAT);
      return nums(`With ${gb(B)} resamples the bootstrap SE of the ${st} of ${what} is ${P(e)}. Rerun with another seed, it would change by about $\\text{SE}/\\sqrt{2B}$. Find that amount (3 decimal places), and the number of resamples that would make it ${k} times smaller.`, [['Change', mc, 0.0011], ['Resamples', B * k * k]], [
        `$${X(e)}/\\sqrt{2 \\times ${B}} = ${X(mc, 3)}$, about ${P((100 * mc) / e, 1)}% of the SE.`,
        `It falls like $1/\\sqrt{B}$, so ${k} times smaller takes ${k * k} times as many: ${gb(B * k * k)}.`,
        `This is only the noise of the simulation. The SE itself, about ${P(e)}, reflects the sample and stays put.`,
      ]);
    }],
    [1600, 70, (r) => {
      const n = pick(r, [20, 25, 30, 40, 50, 100]), B = pick(r, [200, 500, 1000]), k = pick(r, [4, 9, 16]), q = Math.sqrt(k), st = pick(r, STATS), [what, , things] = pick(r, WHAT), e = int(r, 10, 80) / 10, at = int(r, 0, 1), c = `SE about ${P(e)}, `, c2 = `SE about ${P(e / q, 2)}, `, A = `seed-to-seed change ${q} times smaller`, S = 'seed-to-seed change about the same';
      return pickOf(r, `The bootstrap SE of the ${st} of ${what}, from ${n} ${things} and ${gb(B)} resamples, is ${P(e)}. The team now uses ${at ? `${gb(k * n)} ${things} of the same kind, with ${gb(B)} resamples` : `${gb(k * B)} resamples of the same ${n} ${things}`}. What should they expect?`, at ? c2 + A : c + A, [c + A, c2 + A, c2 + S, c + S].filter((v) => v !== (at ? c2 + A : c + A)), at ? [
        `More data shrinks the real uncertainty: the SE falls like $1/\\sqrt{n}$, to about ${P(e / q, 2)}.`,
        `The seed-to-seed change is about $\\text{SE}/\\sqrt{2B}$. With $B$ fixed it shrinks in step with the SE, ${q}-fold.`,
        'Two different kinds of randomness: which sample you happened to get, and which resamples the computer happened to draw.',
      ] : [
        `The SE describes the ${n} ${things}. No number of resamples makes them more informative, so it stays near ${P(e)}.`,
        `Only the noise of the simulation shrinks, by $\\sqrt{${k}} = ${q}$.`,
        'Two different kinds of randomness: which sample you happened to get, and which resamples the computer happened to draw.',
      ]);
    }],
  ] },
  { id: 'what-to-resample', name: 'What to resample', lesson: '8.7', rungs: [
    [1450, 55, (r) => {
      const n = int(r, 3, 30) * 10, m = int(r, 4, 25), [what, , cases] = pick(r, WHAT), kind = int(r, 0, 3), alt = r() < 0.5, W = pick(r, [['users', 'sessions', 'length'], ['schools', 'pupils', 'score'], ['patients', 'visits', 'cost'], ['drivers', 'trips', 'distance'], ['shops', 'orders', 'value']]), XY = pick(r, [['height', 'weight', 'people'], ['age', 'income', 'people'], ['load', 'latency', 'requests'], ['rainfall', 'yield', 'plots'], ['price', 'sales', 'products']]), thing = pick(r, ['machines', 'runners', 'servers', 'patients']);
      const [text, A, B, w1, w2, whyA, whyB] = [
        [alt ? `the mean ${W[2]} of ${n * m} ${W[1]}, each picked at random from a different one of the ${W[0]}` : `the mean ${W[2]} of ${n * m} ${W[1]}: all those of ${n} randomly chosen ${W[0]}`, `Whole ${W[0]}, each with all of its ${W[1]}`, `Single ${W[1]}, whoever they came from`, `${n} of the ${W[1]}, without replacement`, `Values from a Normal curve with the same mean and SD`, `The ${W[0]} were drawn, and ${W[1]} within one are alike. Resampling single ${W[1]} would treat ${n * m} related values as independent and give too narrow an interval.`, `The ${W[1]} were drawn one by one, and no two are related. So single ${W[1]} are the unit.`],
        [alt ? `the difference between the median ${XY[0]} of ${n} ${XY[2]} and that of ${n + m} other ${XY[2]}` : `the correlation of ${XY[0]} and ${XY[1]} in ${n} randomly chosen ${XY[2]}`, `Whole ${XY[2]}, each with all its values, from one pool`, `Values from each of the two sets, separately`, `The ${XY[2]} with the largest values, repeatedly`, `Labels, shuffled over all the ${XY[2]}`, 'Drawing the two columns separately breaks the pairing. Every copy would be a correlation between unrelated numbers, near zero.', 'The two samples were drawn separately, so imitate that. Pooling them first assumes there is no difference, which is a test and not an interval.'],
        [alt ? `the mean ${what} of ${n * m} single minutes, picked at random over a whole year` : `the mean ${what} logged in each of ${n * m} minutes in a row, where slow spells last several minutes`, 'Blocks of neighbouring minutes, with replacement', 'Single minutes, with replacement', 'All minutes, shuffled into a new order', 'Minutes above the mean and below it, separately', 'Neighbouring minutes are alike. Drawing single minutes destroys the slow spells, and with them the reason the mean wanders. Blocks keep them.', 'Minutes picked at random over a year are hardly ever neighbours. So they are as good as independent.'],
        [alt ? `the difference in mean ${what} between ${n} ${cases} before a change and ${n} other ${cases} after it` : `the mean change of ${n} ${thing}, each measured before and after a repair or a rest`, alt ? `${n} pairs, one from before and one from after` : `${n} of the ${thing}, each with both its values`, alt ? `${n} from before and, separately, ${n} from after` : `${n} values from before and, separately, ${n} from after`, `${2 * n} values from both sets pooled`, 'Values from the set with the larger spread', 'The two values of one belong together. Their difference is what was sampled, once per case.', 'Nothing links any value before with one after. The two samples were drawn separately, so draw them separately.'],
      ][kind];
      return pickOf(r, `You want a bootstrap interval for ${text}. What should each resample draw?`, alt ? B : A, [alt ? A : B, w1, w2], [alt ? whyB : whyA, 'Resample the unit that was sampled independently, in the way it was sampled.']);
    }],
    [1750, 100, (r) => {
      const u = int(r, 4, 20) * 5, m = int(r, 5, 20), N = u * m, B = pick(r, [2000, 5000, 10000]), [who, what, of] = pick(r, [['users', 'sessions', 'length'], ['patients', 'visits', 'length'], ['drivers', 'trips', 'duration'], ['schools', 'pupils', 'travel time']]), st = pick(r, ['mean', 'median', 'p90']), est = int(r, 20, 90), lo = est - int(r, 4, 9), hi = est + int(r, 5, 14);
      return flawed(r, 'Which step is the first that is wrong? If every step is sound, say so.', `A bootstrap report on the ${st} ${of} of ${gb(N)} ${what} from ${u} randomly chosen ${who}.`, [
        [`The estimate is the ${st} of all ${gb(N)} ${what}: ${est} minutes.`],
        [`Each resample draws ${u} ${who} with replacement and takes all of their ${what}.`, [`Each resample draws ${gb(N)} ${what} with replacement, whoever they belong to.`, `Each resample draws ${u} ${who} with replacement and one of the ${what} of each.`], [`The ${who} were sampled independently; ${what} of one of them are alike and must stay together.`, `The report rests on all ${gb(N)} ${what}. Copies with only ${u} would wobble like a much smaller study.`]],
        [`In each resample the ${st} is worked out again, ${gb(B)} times in all.`, `In each resample the ${st} is worked out again, and the ${gb(B)} results are averaged to improve the estimate.`, 'The copies centre on the sample value, so averaging them adds nothing; their spread is what is wanted.'],
        [`The middle 95% of the results, ${lo} to ${hi}, is the percentile interval.`, [`The results have SD close to 1.96 standard errors, so estimate ± 1 SD is the 95% interval.`, `The smallest and the largest result are the ends of the 95% interval.`], ['The SD of the copies is one standard error, so ± 1 SD is only about a 68% interval.', 'All copies lie between the two extremes, not 95% of them, and more resamples would push the extremes ever further out.']],
        [`A narrower interval needs more ${who}.`, [`Raising ${gb(B)} to ${gb(10 * B)} resamples would make the interval much narrower.`, `Drawing ${2 * u} ${who} in each resample would give a better interval.`], ['More resamples steady the simulation and leave the width where it is.', `A resample of ${2 * u} shows the error of a study twice as large, which was never done.`]],
      ], ['A percentile interval must be symmetric about the estimate.', `The ${st} has no bootstrap distribution because it has no formula.`]);
    }],
  ] },
  { id: 'bootstrap-fails', name: 'Where the bootstrap breaks', lesson: '8.2', rungs: [
    [1500, 60, (r) => {
      const n = pick(r, [8, 10, 15, 20, 25, 30, 40, 50, 80, 100]), at = int(r, 1, 3), top = int(r, 60, 400), p = at === 1 ? 1 - (1 - 1 / n) ** n : at === 2 ? (1 - 1 / n) ** n - (1 - 2 / n) ** n : (1 - 1 / n) ** n, [what, unit, things] = pick(r, WHAT);
      const q = [`equals ${top}`, `equals the second largest value in the data`, `is below ${top}`][at - 1];
      return num(`The largest of ${n} different values of ${what} is ${top} ${unit}. In one bootstrap resample, what is the probability that the largest value ${q}? Give a percentage to 1 decimal place.`, 100 * p, [
        `All ${n} draws miss ${top} with probability $(${n - 1}/${n})^{${n}} = ${X((1 - 1 / n) ** n, 4)}$.`,
        at === 1 ? `Otherwise the resample contains it, and it is the largest: $1 - ${X((1 - 1 / n) ** n, 4)} = ${X(p, 4)}$.` : at === 2 ? `All miss both of the top two with probability $(${n - 2}/${n})^{${n}} = ${X((1 - 2 / n) ** n, 4)}$. The difference, ${P(p, 4)}, is the chance that the second largest is on top.` : `Then the largest is some smaller value: ${P(p, 4)}.`,
        `The copies pile up on the few largest data values and can never pass ${top}, although the population of ${things} surely can. No interval built from them is any good for a maximum.`,
      ], { near: 0.06, unit: '%' });
    }],
    [1700, 70, (r) => {
      const [w1, w2, w3, w4] = sample(r, WHAT, 4), n = () => pick(r, [40, 50, 60, 80, 100, 150, 200]), at = int(r, 0, 3), hardK = int(r, 0, 3), nh = n(), hard = [`Maximum ${w1[0]} in the population, from ${nh} ${w1[2]}`, `99.9th percentile of ${w1[0]}, from ${nh} ${w1[2]}`, `Mean of ${nh} claims whose size has a power-law tail with index 1.1`, `Mean of ${nh} successive readings, each close to the one before, drawn singly`][hardK];
      const easy = shuffle(r, [`Mean ${w2[0]} from ${n()} independent ${w2[2]}, mildly skewed`, `Difference in mean ${w3[0]} between two groups of ${n()} independent ${w3[2]}`, `Correlation in ${n()} independent pairs, drawn as pairs`, `Median ${w4[0]} from ${n()} independent ${w4[2]}`]).slice(0, 3), opts = [...easy]; opts.splice(at, 0, hard);
      return fixed('Four 95% percentile bootstrap intervals are planned, for the targets below. Which one will miss the truth far more than 5% of the time?', ['A', 'B', 'C', 'D'], at, [
        ['Every copy is at most the largest value seen, and the population maximum is larger. The interval lies wholly below the truth.', `With ${nh} values you will usually see nothing beyond the 99.9th percentile. Resampling can only rearrange what was seen, so the interval stops short.`, 'The mean is carried by rare giant values that the sample has probably not met, so the data look far tamer than the population.', 'Drawing single readings destroys the runs of high and low values, and with them most of the real wandering of the mean. Draw blocks instead.'][hardK],
        'Means, differences, correlations and medians of independent data respond smoothly to small changes in the sample, and there the bootstrap does well.',
        'It needs two things: the sample must resemble the population where the statistic looks, and the statistic must not hang on one or two points.',
      ], table(['Plan', 'Target and data'], opts.map((o, i) => ['ABCD'[i], o])));
    }],
    [1850, 100, (r) => {
      const n = pick(r, [10, 12, 15, 20, 25, 30]), th = int(r, 4, 40) * 5, f = int(r, 90, 98) / 100, mx = round(th * f, 1), [what, unit] = pick(r, [['a uniform waiting time', 'minutes'], ['a uniform delay', 'ms'], ['a uniform fibre length', 'cm'], ['a uniform dose', 'mg']]);
      return verdict(r, `${n} independent values of ${what} between 0 and an unknown limit $\\theta$ have maximum ${P(mx)} ${unit}. The maximum is used to estimate $\\theta$, and its percentile bootstrap interval is quoted. Which statement is true?`, [
        [`The interval misses $\\theta$ every time, however large $n$ is`, true, `Every copy is at most ${P(mx)}, and $\\theta$ is larger. An interval made of copies always ends below it, so its coverage is exactly zero.`],
        [`$P(\\max \\le \\theta x) = x^{${n}}$ gives an honest 95% interval without resampling`, true, `The ratio $\\max/\\theta$ is a pivot: its distribution involves nothing unknown. $\\theta$ lies between ${P(mx)} and $${X(mx)}/0.05^{1/${n}} = ${X(mx / 0.05 ** (1 / n), 1)}$ with confidence 95%.`],
        [`About ${P(100 * (1 - (1 - 1 / n) ** n), 0)}% of the copies are exactly ${P(mx)}`, true, `A resample contains the largest value with probability $1 - (${n - 1}/${n})^{${n}}$. A real sampling distribution of a maximum has no such spike.`],
        [`Raising the number of resamples to 100,000 would bring the coverage near 95%`, false, 'More resamples copy the same too-small world more precisely. No copy can pass the largest value seen.'],
        [`The interval works if $n$ is large, since the sample then resembles the population`, false, `The maximum looks only at the very edge, where the sample always falls short. The gap to $\\theta$ shrinks, but the interval still ends before it.`],
        [`The interval is centred on $\\theta$, but too narrow`, false, `It lies wholly below $\\theta$. The maximum is biased low: on average it is $${n}\\theta/${n + 1}$.`],
      ], { flip: true });
    }],
  ] },
  { id: 'interval-method', name: 'Bootstrap, exact, or formula', lesson: '8.8', rungs: [
    [1600, 60, (r) => {
      const [what, , things] = pick(r, WHAT), n = int(r, 3, 20) * 10, at = int(r, 0, 4), OPTS = ['Formula for a mean: $\\bar x \\pm t\\,s/\\sqrt{n}$', 'Exact interval from order statistics', 'Bootstrap of the statistic (BCa or percentile)', 'Block bootstrap', 'Permutation test'];
      const [text, why] = [
        [`the mean ${what} of ${n} independent ${things}, roughly symmetric`, 'A mean of well-behaved data has a good formula that costs nothing. The bootstrap would only reproduce it, slightly too narrow.'],
        [`the median ${what} of ${n} independent ${things} of unknown shape`, 'Counting how many values fall below the median is coin tossing, so the order statistics give a guaranteed level for any shape.'],
        [pick(r, [`the ratio of mean ${what} in two groups of ${n} independent ${things}`, `the 10% trimmed mean of ${what} over ${n} independent ${things}`]), 'A smooth statistic with no tidy standard error, from independent data: the case the bootstrap was made for.'],
        [`the mean ${what} over ${n * 5} consecutive minutes, each much like the last`, 'Neighbouring values are dependent. Resampling runs of consecutive values keeps that dependence.'],
      ][Math.min(at, 3)];
      if (at === 4) return fixed(`${n} ${things} were assigned to old and new versions at random. The question is whether a gap this large in median ${what} could arise if the version made no difference at all. Which tool answers that?`, OPTS.slice(1), 3, ['The question assumes no difference and asks how unusual the gap would be. Shuffling the labels creates exactly that world.', 'A bootstrap keeps the groups apart and measures the uncertainty around the gap seen. It answers "how big, give or take?", not "could it be nothing?".']);
      const opts = shuffle(r, OPTS); return fixed(`You need a 95% interval for ${text}. Which method is the best first choice?`, opts.slice(0, 4).includes(OPTS[at]) ? opts.slice(0, 4) : [...opts.slice(0, 3), OPTS[at]], (opts.slice(0, 4).includes(OPTS[at]) ? opts.slice(0, 4) : [...opts.slice(0, 3), OPTS[at]]).indexOf(OPTS[at]), [why, 'Ask first whether a formula or an exact argument exists; then whether the data are independent; then whether the statistic is smooth.']);
    }],
  ] },
];
