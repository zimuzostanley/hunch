// Chapter 2, second pass: what each centre and spread is for, why n - 1, and what a z-score promises.
import { int, pick, shuffle, sample, round, P, X, sum, mean, ss, sd, asc, median, clean, range, list, num, nums, table, fixed, flawed, order, THINGS, gb, either } from './kit.js';

const some = (r, n, lo, hi) => { const a = sample(r, range(hi - lo + 1, (i) => lo + i), n); return a; };
const ord = (k) => `${k}${k % 10 === 1 && k !== 11 ? 'st' : k % 10 === 2 && k !== 12 ? 'nd' : k % 10 === 3 && k !== 13 ? 'rd' : 'th'}`;
const mad = (a) => { const m = median(a); return median(a.map((x) => Math.abs(x - m))); };
const WHAT = ['salaries (thousands)', 'house prices (thousands)', 'latencies (ms)', 'order values (pounds)', 'commute times (minutes)', 'claim sizes (hundreds)', 'file sizes (MB)'];

export default [
  { id: 'balance-point', name: 'The mean as a balance point', lesson: '2.3', rungs: [
    [1100, 40, (r) => {
      const x = some(r, 5, 4, 60), m = mean(x), hid = int(r, 0, 4); if (!clean(m, 0)) return null; const shown = x.filter((_, i) => i !== hid);
      return num(`Five equal weights sit on a ruler that balances at ${m}. Four of them are at ${list(shown)}. Where is the fifth?`, x[hid],
        [`Deviations from the balance point sum to zero. The four known ones are ${shown.map((v) => P(v - m)).join(', ')}, which total ${P(sum(shown) - 4 * m)}.`, `The fifth deviation must be ${P(4 * m - sum(shown))}, so the weight is at $${m} ${4 * m - sum(shown) < 0 ? '-' : '+'} ${Math.abs(4 * m - sum(shown))} = ${x[hid]}$.`]);
    }],
    [1400, 60, (r) => {
      const n = int(r, 5, 12), rest = int(r, 20, 70), top = rest + (n - 1) * int(r, 2, 9) * pick(r, [1, 2, 5]) + n * int(r, 1, 6), m = (rest * (n - 1) + top) / n, [thing, unit] = pick(r, THINGS); if (!clean(m, 1)) return null;
      return num(`${thing}: ${n} values have mean ${P(m)} ${unit}. With the largest one removed, the other ${n - 1} have mean ${rest}. What was the largest?`, top,
        [`Means are totals in disguise: the ${n} values total $${n} \\times ${X(m)} = ${X(n * m)}$.`, `The other ${n - 1} total $${n - 1} \\times ${rest} = ${(n - 1) * rest}$.`, `The largest is $${X(n * m)} - ${(n - 1) * rest} = ${top}$. One value ${top - rest} above the rest moved the mean by ${P(m - rest)}: a long lever arm.`]);
    }],
    [1550, 70, (r) => {
      const n = int(r, 4, 19), m = int(r, 20, 90), d = pick(r, [1, 2, 3, 5, 10]) * pick(r, [1, -1]), v = m + (n + 1) * d, [thing, unit] = pick(r, THINGS); if (v <= 0) return null;
      return num(`${thing}: ${n} values have mean ${m} ${unit}. One more value arrives and the mean becomes ${m + d}. What was the new value?`, v,
        [`The new total must be $${n + 1} \\times ${m + d} = ${(n + 1) * (m + d)}$; the old total was $${n} \\times ${m} = ${n * m}$.`, `New value: $${(n + 1) * (m + d)} - ${n * m} = ${v}$.`, `It sits ${Math.abs(v - m)} from the old mean: to shift a balance of ${n + 1} weights by ${Math.abs(d)}, one weight must supply all ${n + 1} shares of the shift.`]);
    }],
  ] },
  { id: 'mean-vs-median', name: 'Which centre answers the question', lesson: '2', rungs: [
    [1250, 55, (r) => {
      const up = r() < 0.5, md = 10 * int(r, 12, 60), gap = 10 * int(r, 3, 25), m = up ? md + gap : md - gap, what = pick(r, WHAT), n = pick(r, [61, 85, 121, 241, 501, 1301]); if (m <= 0) return null;
      const S = [`At least half the values are below ${m}`, `At least half the values are above ${m}`];
      return either(r, `A report on ${gb(n)} ${what} gives a mean of ${m} and a median of ${md}. Which of these must be true?`, [
        [up ? S[0] : S[1], up ? S[1] : S[0], `Half the values are at or ${up ? 'below' : 'above'} the median, ${md}, and ${md} is ${up ? 'below' : 'above'} ${m}. The mean has been pulled ${up ? 'up by a long right' : 'down by a long left'} tail.`],
        [`All the values together come to ${gb(n * m)}`, `All the values together come to ${gb(n * md)}`, `The mean is the total divided by ${gb(n)}, so the total is $${n} \\times ${m}$.`],
        [`One of the values is ${md}`, `One of the values is ${m}`, `${gb(n)} is odd, so the median is the middle value itself. The mean need not be any of the values.`],
        [`Doubling the largest value would leave ${md} as it is and raise ${m}`, `Doubling the largest value would leave ${m} as it is and raise ${md}`, 'The median only asks which value stands in the middle. The mean feels every value.'],
        [`The values below ${m} fall short of it by as much in all as the others exceed it`, `The values below ${md} fall short of it by as much in all as the others exceed it`, 'Deviations from the mean add up to 0. Deviations from the median don’t, unless the two are equal.'],
      ]);
    }],
    [1450, 45, (r) => {
      const at = int(r, 0, 3), n = int(r, 7, 60), m = 10 * int(r, 30, 90), md = m - 10 * int(r, 5, 20), k = pick(r, [5, 7, 9]);
      const ask = [`A firm has ${n} contracts whose yearly costs are strongly skewed: mean ${m}, median ${md} (thousands). Finance must budget the total cost. Which summary do they need?`,
        `A firm of ${n} people has salaries with mean ${m} and median ${md} (thousands); the founder's pay is far above the rest. A candidate asks what a typical employee earns. Which summary answers that?`,
        `A log holds ${n * int(r, 20, 400)} requests, each tagged with a ${pick(r, ['browser name', 'status code', 'country', 'payment provider'])}. Which summary gives its typical value?`,
        `${k} judges score a dive out of 10, from ${P(int(r, 40, 65) / 10)} up to ${P(int(r, 70, 98) / 10)}. The result should use the sizes of the scores, yet no single judge, however biased in either direction, should be able to move it far. Which summary fits?`][at];
      return fixed(ask, ['The mean', 'The median', 'The mode', 'A trimmed mean'], at,
        [[`A total is $n \\times$ mean: $${n} \\times ${m} = ${n * m}$ thousand. No other centre recovers the total, however skewed the data.`, `Most of the ${n} earn below the mean, which the founder has pulled up. The median, ${md}, is what the middle person earns.`, 'The values are labels. Averaging or sorting them means nothing, so the only centre available is the most frequent value.', `Dropping the highest and lowest score and averaging the other ${k - 2} keeps the sizes of most scores while one wild judge is discarded. The median would ignore the sizes; the mean would let one judge in.`][at], `${['The mean', 'The median', 'The mode', 'A trimmed mean'][at]}.`], { data: { at } });
    }],
    [1700, 110, (r) => {
      const x = asc(some(r, 9, 30, 85)), S = sum(x), v = 10 * x[8] - S + 1, md = (x[4] + x[5]) / 2;
      return nums(`Nine people at a firm earn ${list(x)} (thousands). A tenth, the founder, earns $v$ thousand, more than any of them. What is the smallest whole $v$ for which all nine earn less than the mean of the ten? And what is the median of the ten then?`, [['Smallest $v$', v], ['Median', md]],
        [`The nine total ${S}, so the mean of ten is $(${S} + v)/10$.`, `It must exceed the largest of the nine, ${x[8]}: $${S} + v > ${10 * x[8]}$, so $v > ${10 * x[8] - S}$ and the smallest whole value is ${v}.`, `The founder is the largest of the ten, so the middle pair is still ${x[4]} and ${x[5]}: median ${P(md)}, whatever $v$ is. The mean follows one value without limit; the median does not move.`]);
    }],
  ] },
  { id: 'breakdown-point', name: 'How much bad data a summary survives', lesson: '2.4', rungs: [
    [1350, 60, (r) => {
      const n = int(r, 8, 90), a = pick(r, [5, 10, 20, 25]), g = Math.floor((a * n) / 100); if (!g) return null;
      const thing = pick(r, THINGS)[0].toLowerCase();
      return nums(`A data set has ${n} ${thing}. What is the smallest number of them that must be replaced by arbitrarily large values to make the median arbitrarily large? And to make the ${a}% trimmed mean (which deletes the $\\lfloor ${a / 100}n \\rfloor$ smallest and largest) arbitrarily large?`, [['Median', Math.ceil(n / 2)], ['Trimmed mean', g + 1]],
        [`Median: the huge values take the top places. ${n % 2 ? `The middle value is number ${(n + 1) / 2} of ${n}, so ${(n + 1) / 2} places must be taken.` : `The median averages values ${n / 2} and ${n / 2 + 1}; taking the top ${n / 2} places captures value ${n / 2 + 1}, which is enough.`}`, `Trimmed mean: $\\lfloor ${X((a * n) / 100)} \\rfloor = ${g}$ values are deleted from the top, so ${g} bad values vanish and the next one, number ${g + 1}, gets in.`, `Breakdown points: about 50% for the median, about ${a}% for the trimmed mean, and $1/n$ for the mean, where one value is enough.`]);
    }],
    [1700, 70, (r) => {
      const n = int(r, 10, 60), a = pick(r, [10, 20, 25]), g = Math.floor((a * n) / 100), zone = int(r, 0, 2), c = zone === 0 ? int(r, 1, g) : zone === 1 ? int(r, g + 1, Math.ceil(n / 2) - 1) : int(r, Math.ceil(n / 2), n - 2), dev = pick(r, ['sensor', 'meter', 'probe', 'gauge', 'scale']);
      if (c < 1 || (zone === 1 && c <= g)) return null;
      return fixed(`Of ${n} readings from a ${dev}, up to ${c} may be garbage: any value at all. Which of the mean, the median and the ${a}% trimmed mean (deleting $\\lfloor ${a / 100}n \\rfloor$ values from each end) are certain to stay between the smallest and largest good reading?`, ['All three', 'The median and the trimmed mean, not the mean', 'The median only', 'None of them'], zone + 1,
        [`The mean fails with a single bad value. The trimmed mean deletes $\\lfloor ${X((a * n) / 100)} \\rfloor = ${g}$ from each end, so it survives up to ${g} bad values. The median survives as long as fewer than half are bad: up to ${Math.ceil(n / 2) - 1} here.`, `With up to ${c} bad: ${['both robust summaries are safe.', `the trimmed mean can be reached (${c} is more than ${g}), the median cannot.`, 'even the middle value can be bad.'][zone]}`], { data: { n, c, a } });
    }],
  ] },
  { id: 'robust-spread', name: 'IQR, MAD and masked outliers', lesson: '2.5', rungs: [
    [1250, 80, (r) => {
      const x = shuffle(r, [...some(r, 8, 10, 40), int(r, 70, 160)]), s = asc(x), m = s[4], dev = asc(s.map((v) => Math.abs(v - m))), [thing, unit] = pick(r, THINGS);
      return nums(`${thing} (${unit}): ${list(x)}. Find the interquartile range, taking $Q_1$ and $Q_3$ as the 3rd and 7th of the nine sorted values, and the MAD, the median distance from the median.`, [['IQR', s[6] - s[2]], ['MAD', dev[4]]],
        [`Sorted: ${list(s)}. $Q_1 = ${s[2]}$, $Q_3 = ${s[6]}$, so the IQR is ${s[6] - s[2]}.`, `Median ${m}. Distances from it, sorted: ${list(dev)}. Their median is ${dev[4]}.`, `Neither notices how far out ${s[8]} is. The range, ${s[8] - s[0]}, and the SD, ${P(sd(x), 1)}, are set almost entirely by that one value.`]);
    }],
    [1700, 150, (r) => {
      const n = int(r, 8, 12), k = pick(r, [2, 3]), outs = int(r, 1, 3), x = shuffle(r, [...some(r, n - outs, 10, 34), ...range(outs, () => int(r, 60, 180))]), m = mean(x), s = sd(x), md = median(x), M = mad(x), cut = 3 * 1.4826 * M; if (M < 1) return null;
      const zs = x.map((v) => Math.abs(v - m) / s), a = x.filter((v) => Math.abs(v - md) > cut).length, b = zs.filter((z) => z > k).length; if (zs.some((z) => Math.abs(z - k) < 0.1) || x.some((v) => Math.abs(Math.abs(v - md) - cut) < 0.4) || a === b || (b === 0 && r() < 0.6)) return null;
      return nums(`Latencies (ms): ${list(x)}. Their mean is ${P(m, 1)} and SD ${P(s, 1)}. How many values are flagged by the rule "more than ${k} SDs from the mean"? And by the robust rule "more than $3 \\times 1.4826 \\times \\text{MAD}$ from the median"?`, [['Mean and SD rule', b], ['Median and MAD rule', a]],
        [`Mean rule: the limit is $${k} \\times ${X(s, 3)} = ${X(k * s, 1)}$ from ${P(m, 1)}. ${b ? `${b} value${b > 1 ? 's lie' : ' lies'} beyond it.` : 'Nothing lies beyond it.'}`, `Median ${P(md)}, MAD ${P(M)}, so the robust limit is $3 \\times 1.4826 \\times ${X(M)} = ${X(cut, 1)}$ from ${P(md)}: ${a} flagged.`, `The outliers inflate the SD they are judged by, and so hide themselves${n <= 10 ? `. In a sample of ${n}, no value can ever be more than $(n-1)/\\sqrt{n} = ${X((n - 1) / Math.sqrt(n), 2)}$ SDs from the mean` : ''}. The median and MAD are not moved by them.`]);
    }],
  ] },
  { id: 'bessel', name: 'Why the variance divides by n − 1', lesson: '2.9', rungs: [
    [1450, 150, (r) => {
      const b0 = 5 * int(r, 0, 9), v = asc(some(r, 3, 0, 24)).map((x) => x + b0), mu = mean(v), s2 = ss(v) / 3; if (!clean(mu, 0) || !clean(s2 / 2, 1)) return null; const [a, b, c] = v, pairs = (a - b) ** 2 + (a - c) ** 2 + (b - c) ** 2;
      const [thing, unit] = pick(r, THINGS);
      return nums(`A population of ${thing.toLowerCase()} has three equally common values: ${list(v)} ${unit}. A sample is two independent draws, so there are 9 equally likely ordered samples. Find the population variance $\\sigma^2$, and the average over the 9 samples of the divide-by-$n$ variance $\\frac{1}{2}\\sum (x_i - \\bar x)^2$.`, [['$\\sigma^2$', s2], ['Average of divide-by-$n$', s2 / 2]],
        [`$\\mu = ${mu}$ and $\\sigma^2 = \\frac{1}{3}(${v.map((x) => (x - mu) ** 2).join(' + ')}) = ${X(s2)}$.`, `For a sample $x, y$ the mean is halfway, so $\\sum (x_i - \\bar x)^2 = (x - y)^2 / 2$ and the divide-by-$n$ variance is $(x - y)^2 / 4$.`, `Three samples have $x = y$; each unequal pair occurs twice. Average: $\\frac{2 \\times ${pairs}}{4 \\times 9} = ${X(s2 / 2)}$.`, `That is $\\frac{n-1}{n}\\sigma^2$ with $n = 2$: half the truth. The sample mean sits in the middle of its own sample, so distances from it run short by one $\\sigma^2$ in total. Dividing by $n - 1 = 1$ gives ${P(s2)}.`]);
    }],
    [1500, 60, (r) => {
      const n = int(r, 4, 30), t = int(r, 1, 40), v = (n - 1) * t, w = n * t;
      return nums(`For a sample of ${n} values, NumPy's np.var(x), which divides by $n$, returns ${v}. What does pandas' x.var(), which divides by $n - 1$, return? And what is the sample standard deviation, to 2 decimal places?`, [['pandas variance', w], ['Sample SD', Math.sqrt(w), 0.006]],
        [`Both start from the same sum of squares: $${n} \\times ${v} = ${n * v}$.`, `Divide by $n - 1 = ${n - 1}$ instead: $${n * v} / ${n - 1} = ${w}$.`, `$s = \\sqrt{${w}} = ${X(Math.sqrt(w), 2)}$. The gap between the two defaults is a factor $n/(n-1) = ${X(n / (n - 1), 3)}$ in the variance, which matters most for small samples.`]);
    }],
    [1750, 90, (r) => {
      const n = int(r, 3, 20), v = int(r, 1, 30) * n;
      return flawed(r, 'Find the first line that does not follow, or accept the argument.', `For ${n} independent values from a population with variance $\\sigma^2 = ${v}$, the sum of squares about the sample mean has expectation ${(n - 1) * v}.`, [
        [`$\\sum (X_i - \\bar X)^2 = \\sum (X_i - \\mu)^2 - ${n}(\\bar X - \\mu)^2$, from $S(c) = S(\\bar x) + n(\\bar x - c)^2$ at $c = \\mu$.`, `$\\sum (X_i - \\bar X)^2 = \\sum (X_i - \\mu)^2 + ${n}(\\bar X - \\mu)^2$, from $S(c) = S(\\bar x) + n(\\bar x - c)^2$ at $c = \\mu$.`, 'Squared distances from the sample mean are the smaller ones: the gap is subtracted, not added.'],
        [`Each $(X_i - \\mu)^2$ has expectation $\\sigma^2$, so the first sum has expectation $${n} \\times ${v} = ${n * v}$.`, `Each $(X_i - \\mu)^2$ has expectation $\\sigma^2$, but only ${n - 1} of the terms are free, so the first sum has expectation $${n - 1} \\times ${v} = ${(n - 1) * v}$.`, 'Measured from the true mean, all the terms are independent and each counts in full.'],
        [`$\\bar X$ has variance $\\sigma^2 / ${n} = ${v / n}$: the total has variance $${n}\\sigma^2$, and dividing by ${n} divides a variance by ${n * n}.`, `$\\bar X$ has variance $\\sigma^2 = ${v}$, the same as a single value, since averaging does not change the spread.`, 'Averaging independent values divides the variance by their number.'],
        [`So $${n}(\\bar X - \\mu)^2$ has expectation $${n} \\times ${v / n} = ${v}$: one value's worth of variance.`, `So $${n}(\\bar X - \\mu)^2$ has expectation $${v / n} / ${n} = ${X(v / n / n, 3)}$: a small share of one variance.`, 'The square is multiplied by $n$, not divided by it.'],
        [`Hence the expectation is $${n * v} - ${v} = ${(n - 1) * v}$. Divided by ${n - 1} it gives $\\sigma^2$ on average.`, `Hence the expectation is $${n * v} - ${v} = ${(n - 1) * v}$. Divided by ${n} it gives $\\sigma^2$ on average.`, 'What it is divided by must match how many variances it holds.'],
      ], ['The expectation of a sum is not the sum of the expectations.', 'Deviations from the sample mean do not sum to zero.']);
    }],
    [1900, 100, (r) => {
      const k = pick(r, [3, 4]), ns = range(k, () => int(r, 3, 12)), N = sum(ns), s2 = pick(r, [2, 3, 4, 5, 6, 8, 10, 12]), S = (() => { const cut = asc(sample(r, range((N - k) * s2 - 1, (i) => i + 1), k - 1)); return range(k, (i) => (cut[i] ?? (N - k) * s2) - (cut[i - 1] ?? 0)); })(), what = pick(r, ['machines', 'clinics', 'servers', 'classes', 'batches']);
      return num(`Samples come from ${k} ${what} with different means but, it is assumed, the same variance $\\sigma^2$. Each sample's squared deviations are summed about its own mean. What is the unbiased estimate of $\\sigma^2$ that uses all the data?`, s2,
        [`About its own mean, a sample of $n_j$ values has a sum of squares with expectation $(n_j - 1)\\sigma^2$: each estimated mean uses up one degree of freedom.`, `Adding: the total, $${S.join(' + ')} = ${sum(S)}$, has expectation $(${N} - ${k})\\sigma^2 = ${N - k}\\sigma^2$.`, `So the estimate is $${sum(S)} / ${N - k} = ${s2}$. Dividing by $${N} - 1$ would be too small a correction: ${k} means were estimated, not one.`], table(['Sample', 'Size', 'Sum of squares'], ns.map((n, i) => [String.fromCharCode(65 + i), n, S[i]])));
    }],
  ] },
  { id: 'loss-and-centre', name: 'Which centre minimises which loss', lesson: '2', rungs: [
    [1250, 60, (r) => {
      const x = shuffle(r, [...some(r, 4, 1, 15), int(r, 25, 60)]), m = mean(x); if (!clean(m, 1) || m === median(x)) return null;
      return nums(`A model that predicts one constant $c$ for every case is fitted to the labels ${list(x)}. What does it predict when trained to minimise the total absolute error $\\sum |x_i - c|$? And the total squared error $\\sum (x_i - c)^2$?`, [['Absolute error', median(x)], ['Squared error', m]],
        [`Absolute error is least at the median: moving $c$ helps only while more points lie on the side it moves towards. Sorted, ${list(asc(x))}: median ${median(x)}.`, `Squared error is least at the mean, because $\\sum (x_i - c)^2 = \\sum (x_i - \\bar x)^2 + n(\\bar x - c)^2$: $${sum(x)} / 5 = ${X(m)}$.`, 'Choosing the loss chooses the centre. The large label drags the squared-error prediction and leaves the absolute-error one alone.']);
    }],
    [1550, 70, (r) => {
      const n = int(r, 6, 11), x = asc(some(r, n, 1, 40)), i = int(r, 0, n - 2), d = pick(r, [0.2, 0.25, 0.4, 0.5]), u = x[i] + pick(r, [0.1, 0.2, 0.25]); if (x[i + 1] - x[i] < 2 || 2 * (i + 1) === n) return null;
      return num(`Data: ${list(x)}. Let $A(c) = \\sum |x_i - c|$. By how much does $A$ change when $c$ moves from ${P(u)} to ${P(u + d)}? Give a signed number.`, d * (2 * (i + 1) - n),
        [`No data value lies between ${P(u)} and ${P(u + d)}. To the left of $c$ there are ${i + 1} values, to the right ${n - i - 1}.`, `Moving right by ${P(d)} takes $c$ that much farther from each value on the left and nearer to each on the right: $${X(d)} \\times (${i + 1} - ${n - i - 1}) = ${X(d * (2 * (i + 1) - n))}$.`, 'Only the counts on each side matter, never the distances. The change is zero exactly where the counts balance, at the median.']);
    }],
    [1900, 120, (r) => {
      const n = int(r, 7, 12), [a, b] = pick(r, [[3, 1], [4, 1], [2, 1], [1, 2], [1, 3], [3, 2], [9, 1], [1, 4]]), x = asc(some(r, n, 5, 80)), need = (n * a) / (a + b), k = Math.ceil(need); if (clean(need, 0)) return null; const [thing, unit] = pick(r, THINGS);
      return num(`${thing} (${unit}): ${list(shuffle(r, x))}. One forecast $c$ is made for all of them. Each unit by which $c$ falls short of a value costs ${a}; each unit by which it exceeds a value costs ${b}. Which $c$ makes the total cost smallest?`, x[k - 1],
        [`Move $c$ right by a small $\\delta$. Each value above $c$ saves $${a}\\delta$; each value below costs $${b}\\delta$ more. So it pays to keep moving while $${a} \\times \\#\\text{above} > ${b} \\times \\#\\text{below}$.`, `Sorted: ${list(x)}. Just past the ${ord(k - 1)} value: $${a} \\times ${n - k + 1} = ${a * (n - k + 1)}$ against $${b} \\times ${k - 1} = ${b * (k - 1)}$, still worth moving. Just past the ${ord(k)}: $${a * (n - k)}$ against $${b * k}$, not worth it.`, `The best $c$ is the ${ord(k)} value, ${x[k - 1]}. It is the $${a}/(${a} + ${b}) = ${X(a / (a + b), 3)}$ quantile: an unequal absolute loss (pinball loss) is minimised by a quantile, just as the equal one is by the median.`]);
    }],
  ] },
  { id: 'z-scores', name: 'z-scores and the 68-95-99.7 rule', lesson: '2.7', rungs: [
    [1100, 45, (r) => {
      const s1 = pick(r, [4, 5, 8, 10]), s2 = pick(r, [4, 5, 8, 10, 20]), m1 = int(r, 50, 75), m2 = int(r, 50, 75), z1 = pick(r, [0.5, 1, 1.25, 1.5, 2, 2.5, -0.5, -1]), z2 = pick(r, [0.75, 1, 1.5, 2, 2.25, -0.25, -1.5]); if (z1 === z2 || (m1 + z1 * s1 - m2 - z2 * s2) * (z1 - z2) >= 0) return null;
      return nums(`One person scores ${P(m1 + z1 * s1)} on an exam with mean ${m1} and SD ${s1}. Another scores ${P(m2 + z2 * s2)} on a different exam with mean ${m2} and SD ${s2}. Give each z-score.`, [['First', z1], ['Second', z2]],
        [`$z = (x - \\bar x)/s$: $(${X(m1 + z1 * s1)} - ${m1})/${s1} = ${X(z1)}$ and $(${X(m2 + z2 * s2)} - ${m2})/${s2} = ${X(z2)}$.`, `The ${z1 > z2 ? 'first' : 'second'} did better relative to their class, though the ${z1 > z2 ? 'second' : 'first'} has the higher raw score: raw points from different exams cannot be compared.`]);
    }],
    [1350, 50, (r) => {
      const cum = { '-3': 0.15, '-2': 2.5, '-1': 16, 0: 50, 1: 84, 2: 97.5, 3: 99.85 }, m = 10 * int(r, 5, 30), s = pick(r, [2, 4, 5, 6, 8, 10, 15]), i = int(r, -3, 2), j = int(r, i + 1, 3), mode = int(r, 0, 3); if (mode === 0 && -i === j) return null; const [thing, unit] = pick(r, [['Adult heights', 'cm'], ['Bag weights', 'g'], ['Test scores', 'points'], ['Bolt lengths', 'mm'], ['Reaction times', 'ms']]);
      const [what, ans] = mode ? (mode === 1 ? [`above ${m + j * s}`, 100 - cum[j]] : mode === 2 ? [`below ${m + i * s}`, cum[i]] : [`between ${m + i * s} and ${m + j * s}`, cum[j] - cum[i]]) : [`between ${m + i * s} and ${m + j * s}`, cum[j] - cum[i]]; if (mode === 1 && j === 0 || mode === 2 && i === 0) return null;
      return num(`${thing} are bell-shaped with mean ${m} ${unit} and SD ${s} ${unit}. Using the 68-95-99.7 rule, about what percentage are ${what} ${unit}?`, ans,
        [`In SD units the ${/between/.test(what) ? `ends are $z = ${i}$ and $z = ${j}$` : `cut is $z = ${mode === 1 ? j : i}$`}.`, 'The rule gives 68%, 95% and 99.7% within 1, 2 and 3 SDs, so by symmetry the bands from the mean outwards hold 34%, 13.5% and 2.35%, with 0.15% beyond 3 SDs on each side.', `Adding the bands needed: ${P(ans)}%.`], { near: Math.min(0.6, ans * 0.3), unit: '%' });
    }],
    [1500, 60, (r) => {
      const [pc, k] = pick(r, [[68, 1], [95, 2], [99.7, 3]]), s = pick(r, [2, 3, 4, 5, 6, 8, 12]), m = int(r, 30, 300), [thing, unit] = pick(r, THINGS);
      return nums(`${thing} are roughly bell-shaped, and about ${pc}% of them lie between ${m - k * s} and ${m + k * s} ${unit}, a band centred on the mean. Estimate the mean and the standard deviation.`, [['Mean', m], ['SD', s]],
        [`The band is symmetric, so the mean is its middle: $(${m - k * s} + ${m + k * s})/2 = ${m}$.`, `${pc}% of a bell lies within ${k} SD${k > 1 ? 's' : ''} of the mean, so the band is ${2 * k} SDs wide: $${2 * k * s} / ${2 * k} = ${s}$.`]);
    }],
  ] },
  { id: 'chebyshev', name: 'Chebyshev: a guarantee for any shape', lesson: '2.2', rungs: [
    [1300, 50, (r) => {
      const k = pick(r, [1.25, 1.5, 2, 2.5, 3, 4, 5]), sdv = pick(r, [4, 8, 12, 20, 40]), m = sdv * int(r, 6, 15), [thing, unit] = pick(r, THINGS), exact = clean(100 / (k * k), 2);
      return num(`${thing} have mean ${m} ${unit} and SD ${sdv} ${unit}. Nothing else is known about their shape. At least what percentage of them must lie strictly between ${m - k * sdv} and ${m + k * sdv} ${unit}?${exact ? '' : ' Give 1 decimal place.'}`, 100 - 100 / (k * k),
        [`The band reaches $${k * sdv} / ${sdv} = ${k}$ SDs each side of the mean.`, 'Chebyshev: at most $1/k^2$ of any data set lies $k$ or more SDs from its mean.', `$1/${k}^2 = ${X(1 / (k * k))}$, so at least $${X(100 - 100 / (k * k), 2)}\\%$ lie inside. Bell-shaped data do far better, but this needs no shape at all.`], { unit: '%', ...(exact ? {} : { near: 0.06 }) });
    }],
    [1550, 60, (r) => {
      const k = pick(r, [2, 2.5, 3, 4, 5]), s = pick(r, [4, 6, 8, 10, 12, 20]), m = s * int(r, 5, 12), n = pick(r, [50, 90, 120, 200, 365, 500, 730, 1000]), [thing, unit] = pick(r, THINGS); if (clean(n / (k * k), 0) && (r() < 0.6 || Math.round(n / (k * k)) % 2)) return null; // an odd number of points at exactly k SDs cannot balance
      return num(`${n} ${thing.toLowerCase()} have mean ${m} ${unit} and SD ${s} ${unit} (divisor $n$). Whatever their shape, what is the largest number of them that could be ${P(k * s)} ${unit} or more away from the mean?`, Math.floor(n / (k * k) + 1e-9),
        [`${P(k * s)} is $k = ${k}$ SDs. Each value that far out adds at least $(${k}\\sigma)^2$ to $\\sum (x_i - \\mu)^2$, which is exactly $n\\sigma^2$.`, `So at most $n/k^2 = ${n} / ${X(k * k)} = ${X(n / (k * k), 2)}$ values can afford it: ${Math.floor(n / (k * k) + 1e-9)} at most.`, 'The variance is a budget of squared distance, and far points are expensive.']);
    }],
    [1750, 60, (r) => {
      const k = pick(r, [2, 3, 4]), tail = { 2: 4.55, 3: 0.27, 4: 0.0063 }[k], bound = 100 / (k * k), zone = int(r, 0, 2), n = pick(r, [20000, 50000, 100000, 400000]);
      const p = zone === 0 ? bound * (1.15 + r()) : zone === 1 ? tail * 3 + r() * (bound * 0.9 - tail * 3) : tail * (0.85 + 0.3 * r()), f = Math.round((n * p) / 100), shown = (100 * f) / n; if (f < 3) return null;
      return fixed(`An alert fires when a latency is more than ${k} SDs from the mean, with mean and SD computed from the same ${n.toLocaleString('en-GB')} requests. It fired ${f.toLocaleString('en-GB')} times, which is ${P(shown, shown < 0.1 ? 4 : 2)}% of requests. What follows?`, ['It is impossible: one of the figures is wrong', 'It can happen, but not with bell-shaped data', 'It is about what bell-shaped data would give', 'It can happen only with symmetric data'], zone,
        [`Two yardsticks at ${k} SDs: Chebyshev allows at most $1/${k}^2 = ${X(bound, 2)}\\%$ for any data at all, and a bell curve puts about ${tail}% out there.`, [`${P(shown, 2)}% is above the Chebyshev limit, so no data set can do it.`, `${P(shown, 2)}% is within the limit but many times what a bell would give: the tail is heavy. A "${k}-sigma" threshold on such a metric fires far more often than the 68-95-99.7 rule suggests.`, `${P(shown, shown < 0.1 ? 4 : 2)}% matches the bell-curve figure.`][zone]], { data: { k, shown } });
    }],
    [1950, 90, (r) => {
      const k = pick(r, [2, 3, 4, 5]), n = k * k * int(r, 2, 60), thing = pick(r, THINGS)[0].toLowerCase();
      return order('Put the lines in order.', `In any set of ${n} ${thing} with mean $\\mu$ and SD $\\sigma$ (divisor $n$), at most ${n / (k * k)} values lie ${k} or more SDs from the mean.`, [
        `Let $m$ be the number of values with $|x_i - \\mu| \\ge ${k}\\sigma$.`,
        `Each of those $m$ values has $(x_i - \\mu)^2 \\ge ${k * k}\\sigma^2$, and every other value has $(x_i - \\mu)^2 \\ge 0$.`,
        `Adding over all the values, $\\sum (x_i - \\mu)^2 \\ge ${k * k}m\\sigma^2$.`,
        `But by the definition of $\\sigma$, that same sum is exactly $${n}\\sigma^2$.`,
        `Therefore $${k * k}m\\sigma^2 \\le ${n}\\sigma^2$, which gives $m \\le ${n / (k * k)}$.`,
      ], ['Name the count of far values, bound what each one costs, add the costs, and compare with the fixed total $n\\sigma^2$.', 'The proof never uses the shape of the data: only that squared distances are never negative and that their total is fixed.']);
    }],
  ] },
  { id: 'linear-transform', name: 'Shifting and scaling data', lesson: '2.8', rungs: [
    [1250, 60, (r) => {
      const [a, b, how] = pick(r, [[32, 1.8, 'converted from Celsius to Fahrenheit, $F = 32 + 1.8C$'], [0, 1.2, 'raised by 20% for tax'], [5, 1, 'raised by a flat 5'], [100, -2, 'replaced by $100 - 2x$'], [50, -1, 'replaced by $50 - x$'], [-10, 0.5, 'halved and then reduced by 10'], [3, 2.5, 'replaced by $3 + 2.5x$']]), m = int(r, 10, 40), s = pick(r, [2, 3, 4, 5, 6, 8]);
      return nums(`A set of readings has mean ${m} and SD ${s}. Every reading is ${how}. Find the new mean, SD and variance.`, [['Mean', a + b * m], ['SD', Math.abs(b) * s], ['Variance', b * b * s * s]],
        [`For $y = a + bx$ the mean follows the map: $${a} + ${b < 0 ? `(${X(b)})` : X(b)} \\times ${m} = ${X(a + b * m)}$.`, `Deviations are $y_i - \\bar y = b(x_i - \\bar x)$: the shift cancels and the scale multiplies them. SD: $|${X(b)}| \\times ${s} = ${X(Math.abs(b) * s)}$.`, `Variance: $${b < 0 ? `(${X(b)})` : X(b)}^2 \\times ${s * s} = ${X(b * b * s * s)}$. ${b < 0 ? 'A negative scale flips the data, but spread is never negative.' : a ? 'The shift does not touch the spread.' : 'Scaling changes centre and spread alike.'}`]);
    }],
    [1500, 90, (r) => {
      const m = int(r, 40, 70), s = pick(r, [4, 5, 8, 10, 12]), [M, S] = pick(r, [[100, 15], [500, 100], [50, 10], [0, 1], [70, 6]]), z = pick(r, [-1.5, -1, -0.5, 0.5, 1.25, 1.5, 2]), x = m + z * s, b = S / s, a = M - b * m; if (!clean(b, 3) || !clean(a, 2)) return null;
      return nums(`Raw scores have mean ${m} and SD ${s}. They are to be rescaled as $y = a + bx$, with $b > 0$, so that the new mean is ${M} and the new SD is ${S}. Find $b$ and $a$, and the rescaled value of a raw score of ${P(x)}.`, [['$b$', b], ['$a$', a], ['New score', M + z * S]],
        [`The SD is multiplied by $b$: $b = ${S} / ${s} = ${X(b)}$.`, `The mean maps to $a + b \\times ${m} = ${M}$, so $a = ${M} - ${X(b * m)} = ${X(a)}$.`, `A raw ${P(x)} has $z = (${X(x)} - ${m})/${s} = ${X(z)}$, and a linear map with $b > 0$ keeps z-scores: $${M} + ${z < 0 ? `(${X(z)})` : X(z)} \\times ${S} = ${X(M + z * S)}$.`]);
    }],
    [1600, 80, (r) => {
      const e = asc(some(r, 5, 0, 7)), x = e.map((k) => 10 ** k), m = mean(e); if (m === e[2]) return null;
      return nums(`File sizes in kB: ${shuffle(r, x).map((v) => v.toLocaleString('en-GB')).join('; ')}. Their mean is ${Math.round(mean(x)).toLocaleString('en-GB')} and their median is ${x[2].toLocaleString('en-GB')}. Each size is replaced by its $\\log_{10}$. Find the mean and the median of the logs.`, [['Mean of the logs', m], ['Median of the logs', e[2]]],
        [`The logs are ${list(e)}. Their mean is $${sum(e)}/5 = ${X(m)}$ and their median is ${e[2]}.`, `The median commutes with any increasing map, because ranks are kept: $\\log_{10} ${x[2]} = ${e[2]}$.`, `The mean does not: $\\log_{10}$ of the mean is ${P(Math.log10(mean(x)), 2)}, not ${P(m)}. The shift-and-scale rules hold for linear maps only.`]);
    }],
  ] },
  { id: 'grouped-data', name: 'Summaries from a frequency table', lesson: '2.3', rungs: [
    [1250, 70, (r) => {
      const w = [pick(r, [10, 20]), pick(r, [10, 20]), pick(r, [20, 40])], s = 10 * int(r, 0, 4), e = [s, s + w[0], s + w[0] + w[1], s + sum(w)], f = range(3, () => int(r, 2, 14)), n = sum(f), mid = range(3, (i) => (e[i] + e[i + 1]) / 2), m = sum(f.map((k, i) => k * mid[i])) / n, [thing, unit] = pick(r, THINGS); if (!clean(m, 1) || ![10, 20, 25, 40, 50].includes(n)) return null;
      return num(`${thing} (${unit}) are known only from this table. Estimate their mean by placing every value at the midpoint of its bin.`, m,
        [`Midpoints: ${list(mid)}.`, `Weighted total: ${f.map((k, i) => `$${k} \\times ${mid[i]}$`).join(' + ')} $= ${X(sum(f.map((k, i) => k * mid[i])))}$.`, `Divide by $n = ${n}$: ${P(m)}. It is a weighted mean, each midpoint weighted by the share of data it stands for.`], table(['Bin', 'Count'], f.map((k, i) => [`${e[i]} to ${e[i + 1]}`, k])));
    }],
    [1550, 100, (r) => {
      const w = pick(r, [10, 20, 50, 100]), e = [0, w, 2 * w, 3 * w, 5 * w], f = range(4, () => int(r, 2, 26)), n = sum(f), mid = range(4, (i) => (e[i] + e[i + 1]) / 2), m = sum(f.map((k, i) => k * mid[i])) / n; if (!clean(m, 1) || ![20, 40, 50, 60, 80, 100].includes(n)) return null;
      let acc = 0, at = 0; while (acc + f[at] < n / 2) acc += f[at++]; if (acc + f[at] === n / 2) return null;
      return nums(`Response times (ms) are known only from this table. Estimate the mean from bin midpoints. Then say where the bin that contains the median starts.`, [['Mean', m], ['Median bin starts at', e[at]]],
        [`Midpoints ${list(mid)}: $(${f.map((k, i) => `${k} \\times ${mid[i]}`).join(' + ')}) / ${n} = ${X(m)}$.`, `The median lies between values ${n / 2} and ${n / 2 + 1}. Running totals: ${f.map((_, i) => sum(f.slice(0, i + 1))).join(', ')}. Both fall in the bin starting at ${e[at]}.`, 'The table fixes the median only to within a bin, and the mean only if values are spread evenly about each midpoint.'], table(['Bin', 'Count'], f.map((k, i) => [`${e[i]} to ${e[i + 1]}`, k])));
    }],
    [1750, 60, (r) => {
      const at = int(r, 0, 2), w = pick(r, [5, 10, 20, 50]), a = int(r, 30, 60), d = [int(r, 8, 14), int(r, 5, 9), int(r, 2, 6)], fall = [a, a - d[0], a - d[0] - d[1], a - sum(d)], lo = int(r, 4, 12), hi = lo + int(r, 12, 30), f = [fall, [...fall].reverse(), [lo, hi, hi, lo]][at], [thing, unit] = pick(r, THINGS); if (fall[3] < 1) return null;
      return fixed(`${thing} (${unit}) are binned in four equal bins, and the mean is estimated from bin midpoints. The histogram is smooth, with no hidden peaks inside a bin. Which way is the estimate likely to be off?`, ['It is probably too high', 'It is probably too low', 'It is probably about right', 'It cannot be off: midpoints give the exact mean'], at,
        [['The counts fall steadily from bin to bin, so they also fall across each bin: inside every bin the values crowd towards its left edge, below the midpoint.', 'The counts rise steadily from bin to bin, so inside every bin the values crowd towards its right edge, above the midpoint.', 'The counts rise and then fall symmetrically. In the first bin values crowd right, in the last they crowd left, by the same amount, and the errors cancel.'][at], `The midpoint rule is exact only when values are spread symmetrically within each bin. Here ${['it overestimates: the usual fate of a long right tail', 'it underestimates', 'the two errors balance'][at]}.`], { data: { f }, ...table(['Bin', 'Count'], f.map((k, i) => [`${i * w} to ${(i + 1) * w}`, k])) });
    }],
  ] },
  { id: 'spread-proofs', name: 'Arguments about centre and spread', lesson: '2', rungs: [
    [1600, 80, (r) => {
      const n = int(r, 4, 12), xb = int(r, 8, 30), d = pick(r, [-4, -3, -2, 2, 3, 4, 5]), c = xb - d, S = int(r, 10, 90), sg = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
      return flawed(r, 'Find the first line that does not follow, or accept the argument.', `For ${n} values with mean ${xb} and $\\sum (x_i - ${xb})^2 = ${S}$, the sum $\\sum (x_i - ${c})^2$ equals ${S + n * d * d}.`, [
        [`Write $x_i - ${c} = (x_i - ${xb}) ${sg(d)}$.`, `Write $x_i - ${c} = (x_i - ${xb}) ${sg(-d)}$.`, 'The sign is wrong: put in any value for $x_i$ and the two sides differ.'],
        [`Squaring, $(x_i - ${c})^2 = (x_i - ${xb})^2 ${sg(2 * d)}(x_i - ${xb}) + ${d * d}$.`, [`Squaring, $(x_i - ${c})^2 = (x_i - ${xb})^2 + ${d * d}$.`, `Squaring, $(x_i - ${c})^2 = (x_i - ${xb})^2 ${sg(d)}(x_i - ${xb}) + ${d * d}$.`], ['The square of a sum has a cross term. It vanishes only after summing.', 'The cross term of a square is twice the product.']],
        [`Summing over the ${n} values, $\\sum (x_i - ${c})^2 = ${S} ${sg(2 * d)}\\sum (x_i - ${xb}) + ${n * d * d}$.`, `Summing over the ${n} values, $\\sum (x_i - ${c})^2 = ${S} ${sg(2 * d)}\\sum (x_i - ${xb}) + ${d * d}$.`, `The constant ${d * d} is added once for each of the ${n} values.`],
        [`Deviations from the mean sum to zero, so the middle term vanishes.`, [`The deviations $x_i - ${xb}$ are as often negative as positive, so their sum is small and can be ignored.`, `Deviations from the mean sum to ${S}, so the middle term is ${2 * d * S}.`], ['The deviations from the mean sum to exactly zero, by the definition of the mean, not approximately.', `It is the squared deviations that sum to ${S}. The deviations themselves sum to 0.`]],
        [`So $\\sum (x_i - ${c})^2 = ${S} + ${n * d * d} = ${S + n * d * d}$.`],
      ], ['The identity holds about the median, not the mean.', 'Squared deviations cannot be summed term by term.']);
    }],
    [1800, 90, (r) => {
      const n = pick(r, [5, 7]), x = asc([...some(r, n - 1, 1, 14), int(r, 30, 70)]), M = x[(n - 1) / 2], k = (n - 1) / 2, far = x[n - 1], m = mean(x);
      return flawed(r, 'Find the first line that does not follow, or accept the argument.', `For the data ${list(x)}, the total distance $A(c) = \\sum |x_i - c|$ is smallest at $c = ${M}$.`, [
        ['Put $c$ strictly between two neighbouring data values, with $L$ values to its left and $R$ to its right.'],
        ['Move $c$ right by a small $\\delta$ without crossing a value: each value on the left is now $\\delta$ farther away, each on the right $\\delta$ nearer.', 'Move $c$ right by a small $\\delta$ without crossing a value: each value on the left is now $\\delta$ nearer, each on the right $\\delta$ farther away.', 'Moving right leaves the values on the left behind and comes closer to those on the right.'],
        ['So $A$ changes by $\\delta(L - R)$: it falls while $R > L$ and rises once $L > R$.', 'So $A$ changes by $\\delta(R - L)$: it falls while $L > R$ and rises once $R > L$.', 'Values on the right get nearer and reduce the total: the change is $\\delta(L - R)$.'],
        [`Below ${M} there are at most ${k} values on the left and at least ${k + 1} on the right, so $A$ is falling; above ${M} the counts are reversed and $A$ is rising.`, [`But ${far} lies ${far - M} from ${M}, farther than the rest, so it pulls the lowest point of $A$ to the right of ${M}, towards the mean, ${P(m, 1)}.`, `Next to ${M}, on either side, the counts on the left and right are equal, so $A$ is flat there.`], ['Only the number of values on each side matters, never how far away they are.', `With ${n} values, an odd number, the two counts can’t be equal.`]],
        [`Hence $A$ is smallest at $c = ${M}$, the median.`],
      ], ['The argument needs an even number of values.', '$A$ is a parabola, so its minimum is at the mean.']);
    }],
  ] },
];
