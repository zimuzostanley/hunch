// Chapter 3, second pass: quantile rules, box plots and ECDFs read from pictures, tails, shape, QQ plots and KDEs.
import { int, pick, sample, round, P, X, sum, mean, sd, asc, median, quant, clean, range, distinct, list, num, nums, table, pickOf, fixed, ord, plot, boxCurves, gauss, bell, Phi, invPhi, THINGS, SERVICES, either } from './kit.js';

const some = (r, n, lo, hi) => sample(r, range(hi - lo + 1, (i) => lo + i), n);
/** A quantile by fractional rank h, counted from 1. */
const atRank = (s, h) => { const k = Math.min(s.length - 1, Math.max(1, Math.floor(h + 1e-9))), f = h - k; return s[k - 1] + f * (s[k] - s[k - 1]); };
const RULES = { linear: (n, p) => (n - 1) * p + 1, weibull: (n, p) => (n + 1) * p, hazen: (n, p) => n * p + 0.5 };
const inverted = (s, p) => s[Math.ceil(s.length * p - 1e-9) - 1];
const moment = (a, k) => { const m = mean(a); return mean(a.map((x) => (x - m) ** k)); };
const SHAPE = ['Close to normal', 'Heavier tails than normal', 'Lighter tails than normal', 'Skewed right', 'Skewed left'];
const kdeAt = (data, h, x) => sum(data.map((d) => bell((x - d) / h))) / (data.length * h);

export default [
  { id: 'quantile-methods', name: 'Other quantile rules', lesson: '3.3', rungs: [
    [1450, 80, (r) => {
      const rule = pick(r, ['weibull', 'hazen']), n = int(r, 7, 11), s = asc(some(r, n, 5, 99)), p = pick(r, [0.1, 0.25, 0.5, 0.75, 0.9]), h = RULES[rule](n, p), k = Math.floor(h + 1e-9); if (h < 1 || h > n || k >= n || clean(h, 0)) return null;
      return num(`Sorted data: ${list(s)}. The ${rule} rule puts the $i$th value at position $${rule === 'weibull' ? 'i/(n+1)' : '(i - 0.5)/n'}$, so its fractional rank for the $p$-quantile is $h = ${rule === 'weibull' ? '(n+1)p' : 'np + 0.5'}$. Find the ${P(p * 100)}th percentile by this rule, to 2 decimal places.`, atRank(s, h),
        [`$n = ${n}$, so $h = ${rule === 'weibull' ? `${n + 1} \\times ${p}` : `${n} \\times ${p} + 0.5`} = ${X(h)}$.`, `Go to value ${k}, which is ${s[k - 1]}, then $${X(h - k)}$ of the way to value ${k + 1}, which is ${s[k]}.`, `$${s[k - 1]} + ${X(h - k)} \\times ${s[k] - s[k - 1]} = ${X(atRank(s, h), 3)}$. The default linear rule would use $h = (n-1)p + 1 = ${X(RULES.linear(n, p))}$ and give ${P(atRank(s, RULES.linear(n, p)), 3)}.`], { near: 0.011 });
    }],
    [1550, 90, (r) => {
      const n = pick(r, [8, 10, 12]), s = asc(some(r, n, 5, 90)), half = s.slice(0, n / 2), hinge = median(half), lin = quant(s, 0.25); if (hinge === lin) return null;
      return nums(`Sorted data: ${list(s)}. Some textbooks take $Q_1$ as the median of the lower half of the data (a hinge). NumPy's default uses fractional rank $h = (n-1)p + 1$ with linear interpolation. Find $Q_1$ both ways.`, [['Hinge', hinge], ['Linear rule', lin]],
        [`Lower half: ${list(half)}. Its median is ${P(hinge)}.`, `Linear: $h = ${n - 1} \\times 0.25 + 1 = ${X((n - 1) * 0.25 + 1)}$, giving ${P(lin)}.`, 'Neither is wrong: the definition of a quantile says "roughly", and each rule settles that differently. Before comparing two tools, check which rule each uses.']);
    }],
    [1750, 120, (r) => {
      const n = pick(r, [9, 10, 11, 12]), s = asc([...some(r, n - 1, 10, 50), int(r, 80, 160)]), p = pick(r, [0.9, 0.75, 0.8]), names = ['linear', 'weibull', 'hazen', 'inverted_cdf'], h = names.slice(0, 3).map((m) => RULES[m](n, p)); if (h.some((x) => x > n || clean(x, 0))) return null;
      const vals = [...h.map((x) => atRank(s, x)), inverted(s, p)], at = int(r, 0, 3); if (!distinct(vals.map((v) => round(v, 2)))) return null;
      return fixed(`Sorted latencies (ms): ${list(s)}. A tool reports their ${P(p * 100)}th percentile as ${P(vals[at], 2)}. NumPy's rules use fractional rank $h = (n-1)p + 1$ (linear), $(n+1)p$ (weibull), $np + 0.5$ (hazen), or no interpolation (inverted_cdf: the first value where the ECDF reaches $p$). Which rule did the tool use?`, names, at,
        [`Linear: $h = ${X(h[0])}$, giving ${P(vals[0], 2)}. Weibull: $h = ${X(h[1])}$, giving ${P(vals[1], 2)}. Hazen: $h = ${X(h[2])}$, giving ${P(vals[2], 2)}.`, `Inverted CDF: $${n} \\times ${p} = ${X(n * p)}$, so the ${Math.ceil(n * p - 1e-9)}th value, ${vals[3]}.`, `The tool used ${names[at]}. The rules agree in the middle of the data and part company in the tail, where the gap up to ${s[n - 1]} is.`], { data: { vals } });
    }],
  ] },
  { id: 'read-box-plot', name: 'Reading box plots', lesson: '3.4', rungs: [
    [1150, 60, (r) => {
      const u = pick(r, [1, 2, 5, 10]), q1 = int(r, 2, 4), md = q1 + int(r, 1, 2), q3 = md + int(r, 1, 3), lo = q1 - int(r, 1, 2), iqr = q3 - q1, hi = Math.min(Math.floor(q3 + 1.5 * iqr), q3 + int(r, 1, 3)), out = Math.floor(q3 + 1.5 * iqr) + int(r, 1, 2), [thing, unit] = pick(r, THINGS); if (out > 10) return null;
      return nums(`A box plot of ${thing.toLowerCase()} (${unit}), drawn with the 1.5 IQR rule. Read off the interquartile range, and work out where the upper fence is.`, [['IQR', iqr * 10 * u], ['Upper fence', (q3 + 1.5 * iqr) * 10 * u]],
        [`The box runs from $Q_1 = ${q1 * 10 * u}$ to $Q_3 = ${q3 * 10 * u}$, so the IQR is ${iqr * 10 * u}.`, `Upper fence: $${q3 * 10 * u} + 1.5 \\times ${iqr * 10 * u} = ${X((q3 + 1.5 * iqr) * 10 * u)}$.`, `The fence is not drawn. The whisker stops at ${hi * 10 * u}, the last value inside it, and the point at ${out * 10 * u} lies beyond it, so it is plotted on its own.`], plot([0, 100 * u], [0, 2], boxCurves([lo, q1, md, q3, hi].map((v) => v * 10 * u), 1, 0.35), [[out * 10 * u, 1]]));
    }],
    [1300, 50, (r) => {
      const n = 4 * int(r, 10, 150), v = asc(some(r, 5, 0, 10)).map((x) => x * 10), i = int(r, 0, 3), j = int(r, i + 1, 4), names = ['the smallest value', 'the lower quartile', 'the median', 'the upper quartile', 'the largest value'], [thing, unit] = pick(r, THINGS); if (j - i === 4 || v[0] < v[1] - 1.5 * (v[3] - v[1]) || v[4] > v[3] + 1.5 * (v[3] - v[1])) return null;
      return num(`A box plot of ${n} ${thing.toLowerCase()} (${unit}); no points were flagged, so the whiskers reach the smallest and largest values. About how many of the ${n} values lie between ${v[i]} and ${v[j]}?`, (n * (j - i)) / 4,
        [`${v[i]} is ${names[i]} and ${v[j]} is ${names[j]}.`, `The five numbers cut the data into four parts of equal count, a quarter each, however different their lengths look.`, `${j - i} quarter${j - i > 1 ? 's' : ''} of ${n} is ${(n * (j - i)) / 4}. A long section means sparse data, not more of it.`], { near: 2, ...plot([0, 100], [0, 2], boxCurves(v, 1, 0.35)) });
    }],
    [1500, 60, (r) => {
      const boxes = range(3, () => { const q1 = int(r, 2, 6), a = int(r, 1, 4), b = int(r, 1, 4), lo = q1 - int(r, 1, 2), hi = q1 + a + b + int(r, 1, 3); return [lo, q1, q1 + a, q1 + a + b, hi].map((x) => x * 10); }), kind = int(r, 0, 3);
      const score = boxes.map(([lo, q1, md, q3, hi]) => [md, q3 - q1, (q3 - md) / (md - q1) + (hi - q3) / (q1 - lo) / 10, -(q3 - q1)][kind]), best = Math.max(...score); if (score.filter((s) => s > best - (kind === 2 ? 0.6 : 1e-9)).length > 1 || (kind === 2 && best < 1.9)) return null;
      const want = score.indexOf(best), b = boxes[want], long = (v) => (v[4] - v[2]) / (v[2] - v[0]); if (kind === 2 && boxes.some((v, i) => i !== want && long(v) > long(b) - 0.2)) return null;
      return fixed(`Latencies (ms) for three regions, as box plots at heights 1, 2 and 3 on the vertical axis. ${['Which region has the slowest typical request?', 'Which region is the least predictable in its middle half?', 'Which region is most clearly skewed to the right?', 'Which region is the most consistent in its middle half?'][kind]}`, ['Region 1', 'Region 2', 'Region 3'], want,
        [['A typical request is the median, the line inside the box.', 'Predictability of the middle half is the length of the box, the IQR.', 'Right skew shows as a median near the left end of its box and a long upper whisker: the upper half of the data is stretched.', 'Consistency of the middle half is a short box, a small IQR.'][kind], `Region ${want + 1}: median ${b[2]}, box from ${b[1]} to ${b[3]}, whiskers to ${b[0]} and ${b[4]}.`, 'Read box plots from the boxes outward: medians, then box lengths, then whiskers. A table of means would hide all three.'], { data: { boxes, kind }, ...plot([0, 180], [0.4, 3.6], boxes.flatMap((bx, i) => boxCurves(bx, i + 1, 0.28))) });
    }],
  ] },
  { id: 'fence-rates', name: 'How often the fences fire', lesson: '3.4', rungs: [
    [1600, 90, (r) => {
      const m = 5 * int(r, 2, 120), svc = pick(r, SERVICES), f = Math.log(4) + 1.5 * Math.log(3);
      return num(`Latency on the ${svc} service is exponential with mean ${m} ms: $F(x) = 1 - e^{-x/${m}}$. Where is the upper fence of its box plot? Use $\\ln 3 = 1.0986$ and $\\ln 4 = 1.3863$, and answer to the nearest ms.`, m * f,
        [`Solve $F(x) = p$: $Q(p) = -${m}\\ln(1 - p)$. So $Q_1 = ${m}\\ln\\frac{4}{3}$ and $Q_3 = ${m}\\ln 4$, and the IQR is $${m}\\ln 3$.`, `Upper fence: $${m}(\\ln 4 + 1.5\\ln 3) = ${m} \\times ${X(f, 4)} = ${X(m * f, 1)}$ ms.`, `The share beyond it is $e^{-${X(f, 3)}} \\approx 4.8\\%$, whatever the mean. For a skewed distribution the rule flags its ordinary tail, about 7 times as often as the 0.7% it flags in bell-shaped data.`], { near: Math.max(0.6, m * 0.004), unit: 'ms' });
    }],
    [1800, 70, (r) => {
      const bellish = r() < 0.5, expect = bellish ? 0.35 : 4.8, zone = int(r, 0, 2), n = pick(r, [2000, 5000, 10000, 20000, 50000, 100000]), ratio = [0.8 + 0.4 * r(), bellish ? 5 + 6 * r() : 2.5 + 2 * r(), 0.05 + 0.12 * r()][zone], k = Math.round((n * expect * ratio) / 100), pc = (100 * k) / n; if (k < 2 || pc > 45) return null;
      return fixed(`A box plot of ${n.toLocaleString('en-GB')} ${bellish ? 'measurement errors, whose histogram is a symmetric bell,' : 'waiting times, whose histogram falls away like an exponential curve,'} flags ${k.toLocaleString('en-GB')} points beyond the upper fence. That is ${P(pc, pc < 0.1 ? 3 : 2)}% of the data. How should the flagged points be read?`, ['About what this shape produces: its ordinary tail', 'Several times what this shape produces: look into them', 'Far fewer than this shape produces: the tail is short'], zone,
        [bellish ? 'For a normal curve the quartiles sit at $\\pm 0.674\\sigma$, so the fences are at $\\pm 2.70\\sigma$, with about 0.35% beyond each.' : 'For an exponential curve $Q_3 + 1.5\\,\\text{IQR}$ is $\\ln 4 + 1.5\\ln 3 \\approx 3.03$ means, and $e^{-3.03} \\approx 4.8\\%$ of values lie beyond it.', `Expected above the upper fence: about ${expect}% of ${n.toLocaleString('en-GB')}, roughly ${Math.round((n * expect) / 100).toLocaleString('en-GB')}. Flagged: ${k.toLocaleString('en-GB')}.`, '"Outlier" on a box plot means "beyond the fence", not "error". Whether a count is surprising depends on the shape.'], { data: { bellish, pc } });
    }],
  ] },
  { id: 'ecdf', name: 'The empirical CDF', lesson: '3.5', rungs: [
    [1150, 40, (r) => {
      const n = pick(r, [8, 10, 12, 16, 20]), x = range(n, () => int(r, 10, 60)), t = int(r, 15, 55), k = x.filter((v) => v <= t).length; if (k < 2 || k > n - 2) return null; const [thing, unit] = pick(r, THINGS);
      return num(`${thing} (${unit}): ${list(x)}. Find $\\hat F(${t})$, the value of the empirical CDF at ${t}. Give a decimal.`, k / n,
        [`$\\hat F(t)$ is the fraction of values at or below $t$.`, `${k} of the ${n} values are ${t} or less: $${k}/${n} = ${X(k / n)}$.`], { near: 0.0006 });
    }],
    [1400, 70, (r) => {
      const x = asc(range(10, () => 10 * int(r, 1, 9))), t = 10 * int(r, 1, 8) + pick(r, [0, 5]), p = pick(r, [0.3, 0.5, 0.7, 0.8, 0.9]), k = x.filter((v) => v <= t).length, q = x[Math.ceil(10 * p - 1e-9) - 1]; if (k < 1 || k > 9 || new Set(x).size < 5) return null;
      const steps = [[x[0] - 10, 0]]; x.forEach((v, i) => { if (x[i + 1] !== v) { steps.push([v, steps.at(-1)[1]], [v, (i + 1) / 10]); } }); steps.push([x[9] + 10, 1]);
      return nums(`The ECDF of ten latencies (ms); every data value is a multiple of 10. Read off the fraction of requests that took ${t} ms or less, and the smallest latency at which the curve reaches ${p}.`, [[`Fraction at or below ${t}`, k / 10], [`First reaches ${p} at`, q]],
        [`Go up from ${t} to the staircase and across: it stands at ${P(k / 10)}, because ${k} of the ten values are at or below ${t}.`, `Go across from ${p} until the staircase is met, then down: ${q} ms. That is the ${P(p * 100)}th percentile with no interpolation, the inverted-CDF rule.`, 'An ECDF needs no bin width, shows every value as a step of $1/n$, and gives quantiles and shares under a threshold by reading in the two directions.'], plot([0, 100], [0, 1], [steps]));
    }],
    [1600, 60, (r) => {
      const mA = 10 * int(r, 3, 7), mB = mA + pick(r, [-8, -5, 5, 8, 10]), sA = pick(r, [3, 4, 6, 8, 12]), sB = pick(r, [3, 4, 6, 8, 12]), kind = int(r, 0, 3), T = Math.round((mA + mB) / 2 + pick(r, [-6, 6])), z9 = 1.2816; if (sA === sB) return null;
      const val = (m, s) => [m, 1.349 * s, m + z9 * s, Phi((T - m) / s)][kind], a = val(mA, sA), b = val(mB, sB); if (Math.abs(a - b) < [3, 2, 3, 0.12][kind]) return null;
      const curve = (m, s) => range(81, (i) => { const x = 10 + i * 1.25; return [x, Phi((x - m) / s)]; });
      return fixed(`The cumulative distribution curves of latency (ms) for two services, each labelled at one point. ${['Which service has the larger median?', 'Which service has the larger interquartile range?', 'Which service has the larger p90?', `Which service has the larger share of requests under ${T} ms?`][kind]}`, ['Service A', 'Service B', 'Neither: they are equal'], a > b ? 0 : 1,
        [['Go across at height 0.5: the curve met further right has the larger median.', 'The IQR is the horizontal distance between heights 0.25 and 0.75: the flatter curve has the wider spread.', 'Go across at height 0.9: the curve met further right has the larger p90. A flatter curve can overtake at the top even from a lower median.', `Go up from ${T}: the curve that is higher there has more of its requests at or below ${T}.`][kind], `A: ${['median', 'IQR', 'p90', 'share'][kind]} about ${P(a, kind === 3 ? 2 : 0)}. B: about ${P(b, kind === 3 ? 2 : 0)}.`], { data: { mA, sA, mB, sB, kind, T }, ...plot([10, 110], [0, 1], [curve(mA, sA), curve(mB, sB)], [[mA + 0.8416 * sA, 0.8, 'A'], [mB - 0.8416 * sB, 0.2, 'B']]) });
    }],
  ] },
  { id: 'quantile-function', name: 'The CDF read backwards', lesson: '3.11', rungs: [
    [1350, 60, (r) => {
      const m = 5 * int(r, 2, 40), [p, name, tex, val] = pick(r, [[0.5, 'median', '\\ln 2', Math.log(2)], [0.9, 'p90', '\\ln 10', Math.log(10)], [0.99, 'p99', '2\\ln 10', 2 * Math.log(10)], [0.999, 'p99.9', '3\\ln 10', 3 * Math.log(10)], [0.75, 'upper quartile', '2\\ln 2', 2 * Math.log(2)]]), svc = pick(r, SERVICES);
      return num(`Latency on the ${svc} service is exponential with mean ${m} ms, so $F(x) = 1 - e^{-x/${m}}$. Find its ${name}, to the nearest ms. Use $\\ln 2 = 0.693$ and $\\ln 10 = 2.303$.`, m * val,
        [`Solve $1 - e^{-x/${m}} = ${p}$: $Q(p) = -${m}\\ln(1 - p)$.`, `$-\\ln(${X(1 - p)}) = ${tex}$, so the ${name} is $${m} \\times ${X(val, 3)} = ${X(m * val, 1)}$ ms.`, p === 0.5 ? 'The median is well below the mean: the long right tail holds the mean up.' : `Each extra "nine" adds the same $${m}\\ln 10 \\approx ${X(m * Math.log(10), 0)}$ ms.`], { near: Math.max(0.6, m * 0.004), unit: 'ms' });
    }],
    [1650, 100, (r) => {
      const fam = int(r, 0, 2), c = pick(r, [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 200]);
      const [F, Q, ps, Qt] = [[`F(x) = x^2/${c * c}$ for $0 \\le x \\le ${c}`, (p) => c * Math.sqrt(p), [0.04, 0.09, 0.16, 0.25, 0.36, 0.49, 0.64, 0.81], `Q(p) = ${c}\\sqrt{p}`], [`F(x) = 1 - ${c * c}/x^2$ for $x \\ge ${c}`, (p) => c / Math.sqrt(1 - p), [0.36, 0.75, 0.84, 0.91, 0.96, 0.99], `Q(p) = ${c}/\\sqrt{1 - p}`], [`F(x) = x/(x + ${c})$ for $x \\ge 0`, (p) => (c * p) / (1 - p), [0.2, 0.5, 0.6, 0.75, 0.8, 0.9], `Q(p) = ${c}p/(1 - p)`]][fam], [p1, p2] = asc(sample(r, ps, 2));
      if (!clean(Q(p1), 2) || !clean(Q(p2), 2)) return null;
      return nums(`A simulator draws a ${pick(r, ['time', 'size', 'distance', 'delay', 'load', 'gap', 'length', 'price'])} $X$ with CDF $${F}$ by drawing $U$ uniformly on $(0, 1)$ and returning $Q(U)$, where $Q$ is the quantile function. What does it return for $U = ${p1}$ and for $U = ${p2}$?`, [[`$U = ${p1}$`, Q(p1)], [`$U = ${p2}$`, Q(p2)]],
        [`Solve $F(x) = p$ for $x$: $${Qt}$.`, `$Q(${p1}) = ${X(Q(p1))}$ and $Q(${p2}) = ${X(Q(p2))}$.`, 'This is inverse transform sampling: $P(Q(U) \\le x) = P(U \\le F(x)) = F(x)$, so $Q(U)$ has exactly the CDF $F$.']);
    }],
    [1850, 120, (r) => {
      const m = 10 * int(r, 1, 9), c = int(r, 5, 60), L = Math.log(10), a = round(c + m * L, 1), b = round(c + 2 * m * L, 1), svc = pick(r, SERVICES);
      return nums(`Every request to the ${svc} service takes a fixed network time plus an exponential processing time. The dashboard shows p90 = ${P(a)} ms and p99 = ${P(b)} ms. Find the mean processing time and the fixed network time, to the nearest ms. Use $\\ln 10 = 2.303$.`, [['Mean processing time', m, 0.6], ['Network time', c, 1.2]],
        [`For an exponential time with mean $m$, $Q(p) = -m\\ln(1 - p)$, so p90 is $m\\ln 10$ and p99 is $2m\\ln 10$. The fixed time shifts every quantile by the same amount.`, `The shift cancels in the difference: $${X(b)} - ${X(a)} = ${X(b - a, 1)} = m\\ln 10$, so $m = ${X((b - a) / L, 1)}$.`, `Network time: $${X(a)} - ${m} \\times 2.303 = ${X(a - m * L, 1)}$. Quantiles pass straight through a shift; each extra nine costs $m\\ln 10$.`]);
    }],
  ] },
  { id: 'slow-path', name: 'What a slow path does to each summary', lesson: '3.6', rungs: [
    [1350, 70, (r) => {
      const m = int(r, 20, 45), f = pick(r, [2, 3, 4, 5, 8]), T = 100 * int(r, 2, 9), svc = pick(r, SERVICES), top = m + int(r, 25, 50);
      return nums(`Requests to the ${svc} service have mean ${m} ms and all finish within ${top} ms. Then ${f}% of requests, chosen at random, start taking exactly ${T} ms. By how much does the mean rise? And what is the p99 now?`, [['Rise in mean (ms)', (f * (T - m)) / 100], ['New p99 (ms)', T]],
        [`The affected ${f}% move from ${m} ms on average to ${T} ms: $${f / 100} \\times (${T} - ${m}) = ${X((f * (T - m)) / 100)}$ ms on the mean.`, `The slowest 1% now lies wholly inside the slow ${f}%, so the p99 is ${T} ms.`, `The median cannot move: ${100 - f}% of requests are unchanged. The mean shifts by an amount easy to dismiss as noise, and the p99 jumps from under ${top} to ${T}.`]);
    }],
    [1650, 80, (r) => {
      const m = int(r, 20, 45), T = m + 100 * int(r, 2, 8), f = pick(r, [0.5, 1.5, 2, 2.5, 3, 4, 6]), up = (f * (T - m)) / 100, svc = pick(r, SERVICES); if (!clean(up, 2)) return null;
      return num(`On the ${svc} dashboard the median is steady, while the mean has risen from ${m} ms to ${P(m + up)} ms. A known slow path takes about ${T} ms. If it explains the whole rise, what percentage of requests are taking it?`, f,
        [`Each request that moves from the usual ${m} ms to ${T} ms adds $${T} - ${m} = ${T - m}$ ms to the total.`, `Share needed: $${X(up)} / ${T - m} = ${X(f / 100)}$, which is ${f}%.`, f < 1 ? 'Under 1%: even the p99 would not show it. A mean can hide a slow 1% entirely.' : `A steady median with a drifting mean is the signature of a tail: look at the p99, which now sits at about ${T} ms.`], { unit: '%' });
    }],
  ] },
  { id: 'merging-percentiles', name: 'Percentiles do not average', lesson: '3.7', rungs: [
    [1400, 70, (r) => {
      const a = asc(some(r, pick(r, [1, 3]), 1, 30)), b = asc(some(r, pick(r, [3, 5]), 25, 99)), all = asc([...a, ...b]), avg = (median(a) + median(b)) / 2; if (a.length === b.length || Math.abs(avg - median(all)) < 3) return null;
      return nums(`Server A served requests of ${list(a)} ms. Server B served ${list(b)} ms. Find the average of the two servers' medians, and the median of all ${all.length} requests.`, [['Average of medians', avg], ['Median of all', median(all)]],
        [`Medians: ${median(a)} and ${median(b)}, which average to ${P(avg)}.`, `Merged: ${list(all)}. The median is ${P(median(all))}.`, 'The merged median depends on how many requests each server handled and how the two sets overlap. Two medians alone do not carry that, so merge the data (or bucket counts), never the summaries.']);
    }],
    [1900, 150, (r) => {
      const k = pick(r, [1, 2, 5, 10]), [na, lvl] = pick(r, [[9000, 90], [4000, 95], [1000, 98], [3000, 96], [0, 99]]), nb = 1000, base = int(r, 60, 150), inc = range(5, () => int(r, 8, 60)), tab = [50, 90, 95, 96, 98, 99], vals = tab.map((_, i) => base + sum(inc.slice(0, i))); if (!na) return null;
      const pA = int(r, 20, 50), naive = (pA + vals[5]) / 2;
      return num(`Server A handled ${(na * k).toLocaleString('en-GB')} requests, every one faster than any request on server B, with p99 = ${pA} ms. Server B handled ${(nb * k).toLocaleString('en-GB')} requests with the percentiles below. What is the p99 of the whole fleet?`, vals[tab.indexOf(lvl)],
        [`The fleet has ${((na + nb) * k).toLocaleString('en-GB')} requests, so its slowest 1% is ${(((na + nb) * k) / 100).toLocaleString('en-GB')} requests.`, `Those are all on B, where they are the slowest $${((na + nb) * k) / 100} / ${nb * k} = ${X((na + nb) / 1000)}\\%$. So the fleet p99 is B's p${lvl}: ${vals[tab.indexOf(lvl)]} ms.`, `Averaging the two p99s gives ${P(naive)} ms, which is not the fleet's p99.`], { unit: 'ms', ...table(['B percentile', 'ms'], tab.map((t, i) => [`p${t}`, vals[i]])) });
    }],
  ] },
  { id: 'skewness', name: 'Skewness and kurtosis', lesson: '3.8', rungs: [
    [1350, 45, (r) => {
      const g = round((0.4 + 2.4 * r()) * pick(r, [1, -1]), 2), e = r() < 0.5 ? round(-1.25 + r(), 2) : round(0.6 + 8 * r(), 2), [thing] = pick(r, THINGS), n = 100 * int(r, 3, 90); if (Math.abs(e) < 0.3 || e < g * g - 1.9) return null; // no data have excess kurtosis below the squared skewness minus 2
      return fixed(`${n.toLocaleString('en-GB')} ${thing.toLowerCase()} have skewness $g_1 = ${g}$ and excess kurtosis ${P(e)}. Which description fits?`, ['Long tail to the right; extreme values more common than for a normal curve', 'Long tail to the right; extreme values rarer than for a normal curve', 'Long tail to the left; extreme values more common than for a normal curve', 'Long tail to the left; extreme values rarer than for a normal curve'], (g > 0 ? 0 : 2) + (e > 0 ? 0 : 1),
        [`Skewness averages cubed deviations, which keep their sign: ${g > 0 ? 'positive, so the large deviations are above the mean' : 'negative, so the large deviations are below the mean'}.`, `Excess kurtosis compares fourth powers with a normal curve of the same SD (which scores 0): ${e > 0 ? 'positive, so both tails are heavier' : 'negative, so the tails are lighter'}.`, 'Kurtosis is about how often extreme values occur, not about how pointed the peak looks.'], { data: { g, e } });
    }],
    [1500, 150, (r) => {
      const n = pick(r, [4, 5]), x = range(n, () => int(r, 0, 12)), m = mean(x), m2 = moment(x, 2), m3 = moment(x, 3); if (!clean(m, 0) || m2 < 2 || Math.abs(m3) < 2 || new Set(x).size < 3) return null;
      return num(`Data: ${list(x)}. Compute the sample skewness $g_1 = m_3 / m_2^{3/2}$, where $m_k$ is the average of $(x_i - \\bar x)^k$. Give 2 decimal places.`, m3 / m2 ** 1.5,
        [`Mean ${m}. Deviations: ${list(x.map((v) => v - m))}.`, `$m_2 = ${X(sum(x.map((v) => (v - m) ** 2)))}/${n} = ${X(m2)}$ and $m_3 = ${X(sum(x.map((v) => (v - m) ** 3)))}/${n} = ${X(m3)}$.`, `$g_1 = ${X(m3)} / ${X(m2)}^{1.5} = ${X(m3 / m2 ** 1.5, 3)}$. The cube keeps each deviation's sign and magnifies the large ones, so the longer tail wins.`], { near: 0.011 });
    }],
    [1650, 60, (r) => {
      const g = round((0.3 + 2.5 * r()) * pick(r, [1, -1]), 2), e = round(-1 + 7 * r(), 2), [a, b, how] = pick(r, [[0, 0.001, 'converted from ms to seconds'], [100, -1, 'replaced by $100 - x$'], [32, 1.8, 'converted by $y = 32 + 1.8x$'], [0, -2, 'replaced by $-2x$'], [500, -0.5, 'replaced by $500 - x/2$'], [-7, 3, 'replaced by $3x - 7$']]); if (e < g * g - 1.9) return null;
      return nums(`A set of readings has skewness ${P(g)} and excess kurtosis ${P(e)}. Every reading is ${how}. Find the new skewness and excess kurtosis.`, [['Skewness', b < 0 ? -g : g], ['Excess kurtosis', e]],
        [`Under $y = a + bx$ every deviation is multiplied by $b$, so $m_k$ is multiplied by $b^k$.`, `Skewness $m_3/m_2^{3/2}$ picks up $b^3/|b|^3$: the sign of $b$. Here that is ${b < 0 ? '−1, so the tail swaps sides' : '+1'}.`, `Kurtosis $m_4/m_2^2$ picks up $b^4/b^4 = 1$: unchanged. Both are free of units and of shifts.`]);
    }],
    [2000, 150, (r) => {
      const root = int(r, 2, 10), n = root * root + 1, t = int(r, 10, 60), far = t + 10 * int(r, 5, 90), svc = pick(r, SERVICES);
      return num(`Of ${n} requests to the ${svc} service, ${n - 1} took exactly ${t} ms and one took ${far} ms. What is the sample skewness $g_1 = m_3/m_2^{3/2}$, with $m_k$ the average of $(x_i - \\bar x)^k$? It ignores shift and scale, so you may take the values as 0 and 1. Give 2 decimal places.`, (n - 2) / root,
        [`Use ${n - 1} values at 0 and one at 1. The mean is $1/${n}$.`, `Deviations: one of $${n - 1}/${n}$ and ${n - 1} of $-1/${n}$. So $m_2 = \\frac{${n - 1}}{${n}^2}$ and $m_3 = \\frac{${n - 1}(${n} - 2)}{${n}^3}$.`, `$g_1 = \\frac{n - 2}{\\sqrt{n - 1}} = ${n - 2}/${root} = ${X((n - 2) / root, 3)}$.`, `How far out the slow request is does not matter: ${far} ms and a million ms give the same $g_1$. One point decides it, which is why skewness of a small sample describes the data in hand and little more.`], { near: 0.011 });
    }],
    [2100, 170, (r) => {
      const n = int(r, 5, 60), d = int(r, 2, 9), t = d * int(r, 3, 9), c = int(r, 2, 9), svc = pick(r, SERVICES), m = (c - 1) / n, s2 = (1 + c * c) / n, s3 = (c ** 3 - 1) / n, m2 = s2 - m * m, m3 = s3 - 3 * m * s2 + 2 * m ** 3, g1 = m3 / m2 ** 1.5;
      return num(`Of ${n} requests to the ${svc} service, ${n - 2} took exactly ${t} ms, one took ${t - d} ms and one took ${t + c * d} ms. What is the sample skewness $g_1 = m_3/m_2^{3/2}$, with $m_k$ the average of $(x_i - \\bar x)^k$? Give 2 decimal places.`, g1,
        [`Shift and scale cancel in the ratio. Count from ${t} ms in steps of ${d} ms: ${n - 2} zeros, one $-1$ and one ${c}.`, `The mean is $${c - 1}/${n} \\approx ${X(m, 4)}$. The mean square is $${1 + c * c}/${n} \\approx ${X(s2, 4)}$ and the mean cube is $${c ** 3 - 1}/${n} \\approx ${X(s3, 4)}$.`, `$m_2$ is the mean square less the squared mean: ${P(m2, 4)}. Multiplying out the cube, $m_3$ is the mean cube, less 3 × mean × mean square, plus 2 × mean cubed: ${P(m3, 4)}.`, `$g_1 \\approx ${X(m3, 4)}/${X(m2, 4)}^{1.5} \\approx ${X(g1, 2)}$.`, 'The cube lets the farther point win by a wide margin: the fast request pulls the skewness down only a little.'], { near: Math.max(0.011, 0.004 * g1) });
    }],
  ] },
  { id: 'log-transform', name: 'Logs, ratios and the geometric mean', lesson: '3.9', rungs: [
    [1300, 70, (r) => {
      const e = some(r, 3, 0, 5), s = pick(r, [1, 2, 3, 4, 5, 6, 7, 8]), x = e.map((k) => s * 10 ** k), [thing, unit] = pick(r, THINGS); if (sum(e) % 3) return null;
      return nums(`${thing} (${unit}): ${x.map((v) => v.toLocaleString('en-GB')).join('; ')}. Find their geometric mean (10 to the power of the mean of their $\\log_{10}$ values) and their ordinary mean.`, [['Geometric mean', s * 10 ** (sum(e) / 3)], ['Ordinary mean', mean(x), 0.006]],
        [`Each value is $${s} \\times 10^k$ with $k = ${e.join(', ')}$. The mean of the logs is $\\log_{10} ${s} + ${sum(e) / 3}$.`, `Geometric mean: $${s} \\times 10^{${sum(e) / 3}} = ${X(s * 10 ** (sum(e) / 3))}$. Ordinary mean: $${X(sum(x))}/3 = ${X(mean(x), 2)}$.`, 'On a log scale equal steps are equal ratios, so the geometric mean sits in the middle of the ratios. The ordinary mean is dragged towards the largest value and is never below the geometric mean.']);
    }],
    [1450, 70, (r) => {
      const k = pick(r, [1, 2, 3]), b = 5 * int(r, 4, 60), f = 1.2589 ** k, svc = pick(r, SERVICES);
      return nums(`After a release, the median of $\\log_{10}$ latency on the ${svc} service rose by ${P(k / 10)}. Before it, the median latency was ${b} ms. By what percentage did the median latency rise, and what is it now? Use $10^{0.1} = 1.259$.`, [['Rise (%)', 100 * (f - 1), 0.6], ['New median (ms)', b * f, Math.max(0.6, b * 0.006)]],
        [`A step of ${P(k / 10)} in $\\log_{10}$ is a factor of $10^{${k / 10}} = 1.259^{${k}} = ${X(f, 3)}$: a rise of ${P(100 * (f - 1), 1)}%, whatever the baseline.`, `Quantiles pass straight through an increasing transform, so the median itself is multiplied: $${b} \\times ${X(f, 3)} = ${X(b * f, 1)}$ ms.`]);
    }],
    [1700, 70, (r) => {
      const md = round(1 + r(), 2), mu = round(md + 0.03 + 0.1 * r(), 2), svc = pick(r, SERVICES), T = (v) => `${P(10 ** v, 1)} ms`;
      return either(r, `Only the logs of the ${svc} latencies were kept, no two of them equal. The median of $\\log_{10}$ latency is ${md} and the mean of $\\log_{10}$ latency is ${mu}. Which statement about the latencies in ms is certain?`, [
        [`The median latency is ${T(md)}`, `The median latency is ${T(mu)}`, 'A log keeps the order, so the middle value stays in the middle: 10 to the median of the logs is the median.'],
        [`The mean latency is more than ${T(mu)}`, `The mean latency is less than ${T(mu)}`, `10 to the mean of the logs is the geometric mean, ${T(mu)}. The ordinary mean is always above it, unless all values are equal.`],
        [`The geometric mean of the latencies is ${T(mu)}`, `The geometric mean of the latencies is ${T(md)}`, `Averaging logs and going back with $10^x$ is what a geometric mean is: ${T(mu)}.`],
        ['The mean latency can’t be found from these two numbers', `The mean latency is ${T(mu)}`, 'The mean of the raw values depends on how the logs are spread, not only on where they lie.'],
        [`About as many latencies lie above ${T(md)} as below it`, `About as many latencies lie above ${T(mu)} as below it`, `The point with as many above as below is the median, ${T(md)}.`],
      ]);
    }],
  ] },
  { id: 'qq-plots', name: 'QQ plots', lesson: '3.1', rungs: [
    [1400, 70, (r) => {
      const n = pick(r, [8, 10, 16, 20, 40]), i = int(r, 1, n), p = (i - 0.5) / n, z = invPhi(p), m = int(r, 40, 180), s = pick(r, [2, 4, 5, 8, 10, 12]);
      return nums(`A normal QQ plot is being built for ${n} values with mean ${m} and SD ${s}. The $i$th smallest value is plotted against the standard normal quantile at $p_i = (i - 0.5)/n$. For $i = ${i}$, find $p_i$. Given that this quantile is $z = ${P(z, 3)}$, what value does the reference line predict there?`, [['$p_i$', p, 0.0006], ['Line predicts', m + s * z, 0.02]],
        [`$p_{${i}} = (${i} - 0.5)/${n} = ${X(p)}$: the middle of the ${ord(i)} of ${n} equal slices of probability.`, `If the data were normal their quantiles would be $\\mu + \\sigma z$, so the line is $x = ${m} + ${s}z$.`, `At $z = ${X(z, 3)}$: $${m} + ${s} \\times (${X(z, 3)}) =${X(m + s * z, 2)}$. The plot compares this with the ${ord(i)} smallest value actually seen.`]);
    }],
    [1500, 50, (r) => {
      const s = pick(r, [5, 10, 20]), m = s * int(r, 4, 12), n = 15, z = range(n, (i) => invPhi((i + 0.5) / n)), pts = z.map((v) => [round(v, 3), round(m + s * v + s * 0.12 * gauss(r), 2)]), [thing, unit] = pick(r, THINGS);
      return nums(`A normal QQ plot of ${n} ${thing.toLowerCase()} (${unit}): sorted data against standard normal quantiles, with the reference line. Estimate the mean and the standard deviation from the line.`, [['Mean', m, s * 0.15], ['SD', s, s * 0.15]],
        [`For normal data the quantiles are $\\mu + \\sigma z$, so the line has height $\\mu$ at $z = 0$ and slope $\\sigma$.`, `At $z = 0$ the line is at ${m}; at $z = 1$ it is at ${m + s}. So the mean is about ${m} and the SD about ${s}.`, 'That is why a QQ plot compares shape only: any normal sample gives a straight line, whatever its mean and SD.'], plot([-2.5, 2.5], [m - 3 * s, m + 3 * s], [[[-2.5, m - 2.5 * s], [2.5, m + 2.5 * s]]], pts));
    }],
    [1700, 50, (r) => {
      const at = int(r, 0, 4), n = pick(r, [30, 40, 50]), ps = range(n, (i) => (i + 0.5) / n), raw = ps.map([(p) => invPhi(p) + 0.05 * gauss(r), (p) => (p < 0.5 ? Math.log(2 * p) : -Math.log(2 * (1 - p))), (p) => p, (p) => -Math.log(1 - p), (p) => Math.log(p)][at]), sorted = asc(raw), m = mean(sorted), s = sd(sorted), M = 10 * int(r, 3, 20), S = pick(r, [2, 5, 10]);
      const pts = sorted.map((v, i) => [round(invPhi(ps[i]), 3), round(M + (S * (v - m)) / s, 2)]), lo = Math.min(M - 3 * S, ...pts.map((q) => q[1])), hi = Math.max(M + 3 * S, ...pts.map((q) => q[1]));
      return fixed(`A normal QQ plot of ${n} values: sorted data against standard normal quantiles, with the line a normal sample of the same mean and SD would follow. What does it say about the shape of the data?`, SHAPE, at,
        [['The points stay on the line from end to end, with only small wobbles.', 'The low end falls below the line and the high end rises above it: the extremes are more extreme than normal ones. This is the S of heavy tails.', 'The low end sits above the line and the high end below it: the extremes are pulled in, as for bounded data.', 'The curve bends upward: the low values are bunched together (above the line) and the high values are stretched out (above it again).', 'The curve bends downward: the high values are bunched and the low values are stretched out below the line.'][at], `${SHAPE[at]}. Read a QQ plot at its two ends, where the tails live.`], { data: { at }, ...plot([-2.6, 2.6], [lo - S / 2, hi + S / 2], [[[-2.6, M - 2.6 * S], [2.6, M + 2.6 * S]]], pts) });
    }],
  ] },
  { id: 'kde', name: 'Kernel density estimates', lesson: '3.2', rungs: [
    [1500, 120, (r) => {
      const n = int(r, 4, 6), x0 = int(r, 4, 20), d = range(n, () => pick(r, [0, 0.5, 1, 1.5, 2, 5, 6]) * pick(r, [1, -1])), data = asc(d.map((v) => x0 + v)), near = d.filter((v) => Math.abs(v) <= 2); if (near.length < 2 || near.length === n && r() < 0.5 || data[0] < 0) return null;
      const val = kdeAt(data, 1, x0);
      return num(`A kernel density estimate uses a standard normal bump (bandwidth $h = 1$) on each of the data points ${list(data)}. Using the heights of the normal curve in the table, find $\\hat f(${x0})$ to 3 decimal places. Treat bumps 3 or more away as zero.`, val,
        [`$\\hat f(x) = \\frac{1}{nh}\\sum \\varphi\\!\\left(\\frac{x - x_i}{h}\\right)$: add the height of each bump at $x = ${x0}$ and divide by $n = ${n}$.`, `Distances from ${x0}: ${list(data.map((v) => Math.abs(v - x0)))}. Heights: ${data.map((v) => P(Math.abs(v - x0) > 2.5 ? 0 : bell(v - x0), 3)).join(' + ')}.`, `$\\hat f(${x0}) = ${X(val * n, 3)} / ${n} = ${X(val, 3)}$. Each bump has area $1/n$, so the whole curve has area 1.`], { near: 0.004, ...table(['$z$', '0', '0.5', '1', '1.5', '2'], [['$\\varphi(z)$', '0.399', '0.352', '0.242', '0.130', '0.054']]) });
    }],
    [1650, 80, (r) => {
      const h = pick(r, [2, 4, 5, 6, 8]), z = pick(r, [0.5, 1, 1.5, 2]), top = pick(r, [10, 20, 50, 100]), n = pick(r, [5, 10, 20, 25, 40, 50]), k = int(r, 1, Math.min(4, n - 2)), share = 1 - Phi(z), tab = { 0.5: '0.6915', 1: '0.8413', 1.5: '0.9332', 2: '0.9772' }; if (top - z * h <= 0) return null;
      return num(`Scores cannot exceed ${top}. A KDE with normal bumps of bandwidth ${h} is fitted to ${n} scores, of which ${k} ${k > 1 ? 'are' : 'is'} at ${P(top - z * h)} and the rest so far below ${top} that their bumps do not reach it. What percentage of the KDE's total area lies above ${top}, where no score can be? Use $\\Phi(${z}) = ${tab[z]}$. Give 2 decimal places.`, (100 * k * share) / n,
        [`${P(top - z * h)} is $${X(z * h)} / ${h} = ${z}$ bandwidths below the limit, so each such bump has $1 - \\Phi(${z}) = ${X(share, 4)}$ of its area beyond it.`, `Each bump carries $1/${n}$ of the total area: $${k} \\times ${X(share, 4)} / ${n} = ${X((k * share) / n, 5)}$.`, `${P((100 * k * share) / n, 2)}% of the estimated density sits where data cannot be. Near a hard boundary, read a KDE with suspicion or estimate on a transformed scale.`], { near: 0.011, unit: '%' });
    }],
    [1750, 50, (r) => {
      const at = int(r, 0, 2), c1 = int(r, 20, 40), gap = int(r, 20, 28), n1 = int(r, 14, 20), n2 = int(r, 8, 14), data = asc([...range(n1, () => c1 + 3 * gauss(r)), ...range(n2, () => c1 + gap + 3 * gauss(r))]).map((v) => round(v, 1)), h = round([0.5 + 0.3 * r(), 3 + r(), 13 + 5 * r()][at], 1);
      const xs = range(141, (i) => c1 - 18 + (i * (gap + 36)) / 140), ys = xs.map((x) => kdeAt(data, h, x)), top = Math.max(...ys), peaks = ys.filter((y, i) => i > 0 && i < 140 && y > ys[i - 1] && y >= ys[i + 1] && y > 0.04 * top).length; if (Math.max(...data.map((v, i) => (i ? v - data[i - 1] : 0))) < 7 || (at === 0 && peaks < 5) || (at === 1 && peaks !== 2) || (at === 2 && peaks !== 1)) return null;
      return fixed(`${n1 + n2} reaction times (ms), shown as dots on the axis, with a kernel density estimate of bandwidth ${P(h, 1)} ms. What should be made of the bandwidth?`, ['Too small: most of its bumps are sampling noise', 'About right: it shows the structure and little else', 'Too large: it has blurred real structure away'], at,
        [['The curve has a spike for nearly every cluster of two or three dots. Another sample would put the spikes elsewhere: low bias, high variance.', 'The curve shows two humps, matching the two groups of dots, and no finer detail that a new sample would contradict.', 'The dots plainly form two groups, yet the curve shows one hump: the bumps are so wide that the gap between the groups has been filled in. Stable, and systematically wrong.'][at], `Silverman's rule, $1.06\\,s\\,n^{-1/5}$, gives about ${P(1.06 * sd(data) * (n1 + n2) ** -0.2, 1)} here, and it tends to oversmooth data with two groups. Always try a smaller and a larger bandwidth and see which features survive.`], { data: { at }, ...plot([xs[0], xs[140]], [0, top * 1.1], [xs.map((x, i) => [round(x, 2), round(ys[i], 5)])], data.map((v) => [v, 0])) });
    }],
  ] },
  { id: 'choose-display', name: 'Choosing a picture', lesson: '3.10', rungs: [
    [1400, 45, (r) => {
      const SHOW = ['Side-by-side box plots', 'An ECDF', 'A normal QQ plot', 'A KDE or violin plot', 'A dot plot'], at = int(r, 0, 4), n = 10 * int(r, 4, 90), k = int(r, 6, 20), t = 10 * int(r, 3, 40), svc = pick(r, SERVICES);
      const ask = [`Latencies for ${k} regions, ${n} requests each, must be compared at a glance on one axis: medians, spreads and tails.`, `For ${n} requests to the ${svc} service, readers must be able to read off the share under ${t} ms, and any percentile they like, with no bin width chosen for them.`, `You need to judge whether ${n} residuals from a regression on ${k} predictors are consistent with a normal distribution, including in the tails.`, `You suspect the ${n + 200} reaction times in one group, which range from ${t} to ${t + 10 * k} ms, come from two kinds of user, and want a display that would show two clusters if they exist.`, `There are only ${int(r, 6, 14)} measurements, to the nearest ${pick(r, [1, 5, 10])} ms, and each should appear as its own mark, with ties stacked.`][at];
      return pickOf(r, `${ask} Which display fits best?`, SHOW[at], SHOW.filter((_, i) => i !== at),
        [['Box plots are compact enough to line up many groups, and the eye compares medians, box lengths and whiskers at once. They cannot show clusters within a group.', 'The ECDF keeps every value and needs no bins: go up from a threshold for a share, across from a share for a quantile.', 'A QQ plot turns "is this normal?" into "are these points on a straight line?", and the tails show at its two ends. A histogram depends on its bins and the eye judges curves badly.', 'A box plot would hide two clusters inside one box. A KDE (or the violin drawn from it) shows the density itself, so two bulges are visible.', 'With so few values there is nothing to summarise: stack one dot per value on a number line.'][at], `${SHOW[at]}.`], { data: { at } });
    }],
  ] },
];
