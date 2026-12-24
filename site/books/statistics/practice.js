// Practice for lessons that no other skill opens: a sample beside its population, QQ bends, bumps beside a limit, counting
// people as assigned, the law of large numbers, slopes inside groups, odds-ratio intervals, principal directions,
// cross-validation by hand, cdf, sf and ppf, spread within and between, and waiting for the first success.
import { int, pick, sample, shuffle, round, P, X, gb, sum, mean, list, asc, num, nums, table, fixed, either, range, WHAT, Phi, invPhi, tCdf, distinct } from './kit.js';

const RATE = [['a parcel arrives late', 'parcels'], ['a call is dropped', 'calls'], ['a visitor signs up', 'visitors'], ['a chip fails its test', 'chips'], ['a seed sprouts', 'seeds'], ['a payment is refused', 'payments']];
const TRY = [['a call gets through', 'call'], ['a login attempt succeeds', 'attempt'], ['a rod hooks a fish', 'cast'], ['a seed sprouts', 'seed'], ['a sales call ends in a sale', 'call'], ['a random test finds the bug', 'run']];
const PAIR = [['price', 'thousand pounds', 'bedrooms', 'size', 'bedroom'], ['yield', 'kg', 'waterings', 'sunlight', 'watering'], ['score', 'points', 'hours of help', 'ability', 'hour of help'], ['fuel used', 'litres', 'stops', 'load', 'stop'], ['heat used', 'kWh', 'windows', 'floor area', 'window']];
/** Least squares slope of ys on xs. */
const slope = (xs, ys) => { const m = mean(xs), k = mean(ys); return sum(xs.map((x, i) => (x - m) * (ys[i] - k))) / sum(xs.map((x) => (x - m) ** 2)); };

export const practice = {
  1: [
    { id: 'sample-and-curve', name: 'A sample beside its population', lesson: '1.2', rungs: [
      [1250, 65, (r) => {
        const [what, unit, things] = pick(r, WHAT), A = 5 * int(r, 2, 9), n = pick(r, [20, 40, 60, 80, 100, 200]), w = pick(r, [2, 5, 10, 20, 25, 50]), a = w * int(r, 1, 9), E = (n * A) / 100, k = Math.round(E + (r() - 0.5) * 3.4 * Math.sqrt(E * (1 - A / 100)));
        if (k < 1 || k === E) return null;
        return nums(`The true curve of ${what} has ${A}% of its area between ${a} and ${a + w} ${unit}. In a random sample of ${n} ${things}, ${k} fall into this range. How many were to be expected, and how high is the sample's bar over the range on a density scale (4 decimal places)?`, [['Expected', E], ['Height of the bar', k / n / w, 0.000061]], [
          `Area is share, so about ${A}% of the ${n} are expected: ${P(E)}.`, `The bar shows what came: a share of $${k}/${n} = ${X(k / n)}$, spread over ${w} ${unit}. Its height is $${X(k / n)}/${w} = ${X(k / n / w)}$.`, `The curve is $${X(A / 100)}/${w} = ${X(A / 100 / w)}$ high there on average. The bar is off by luck, and another sample would miss in another way.`,
        ]);
      }],
      [1350, 65, (r) => {
        const [what, unit, things] = pick(r, WHAT), m = int(r, 20, 90), n = pick(r, [20, 30, 40, 50, 60]), x = round(m + (r() < 0.5 ? -1 : 1) * int(r, 5, 40) / 10, 1);
        return either(r, `The true curve of ${what} has mean ${m} ${unit}. A random sample of ${n} ${things} has mean ${P(x)} ${unit}, and its histogram shows two lumps. Which statement is right?`, [
          [`${m} is a parameter and ${P(x)} is a statistic`, `${P(x)} is a parameter and ${m} is a statistic`, 'The whole population has parameters. A sample has statistics, which estimate them.'],
          [`A new sample of ${n} would most likely have a mean other than ${P(x)}`, `A new sample of ${n} would have the mean ${P(x)} again`, 'Another draw brings other cases, and so another mean.'],
          [`A new sample would leave the mean of the curve at ${m}`, `A new sample would move the mean of the curve away from ${m}`, 'The curve belongs to the population. Looking at it through another sample does not change it.'],
          ['The curve itself may well have a single hump', 'The curve itself must have two humps', `With ${n} values, some lumps are luck. A second sample would have them elsewhere.`],
          [`A histogram of ${gb(100 * n)} ${things} would most likely follow the curve more closely`, `A histogram of ${gb(100 * n)} ${things} would most likely be just as far off the curve`, 'With more cases each bar settles near the area under the curve.'],
        ]);
      }],
      [1450, 80, (r) => {
        const n = pick(r, [20, 25, 40, 50]), k = int(r, 4, 6), p = int(r, 15, 60) / 100, c = range(k, () => range(n, () => (r() < p ? 1 : 0)).reduce((a, b) => a + b, 0)), all = sum(c) / (n * k), far = Math.max(...c.map((v) => Math.abs(v / n - all))), [what, unit] = pick(r, WHAT), a = 5 * int(r, 1, 12);
        if (far < 0.04) return null;
        return nums(`${k} people each draw their own random sample of ${n} from the same large population. They count the values of ${what} below ${a} ${unit}: ${list(c)}. Pool the samples to estimate the share of the population below ${a}. How far from this estimate is the worst single sample? Give both in percent (1 decimal place).`, [['Share, %', 100 * all, 0.061], ['Farthest off, points', 100 * far, 0.11]], [
          `Together: $${sum(c)}$ out of $${n * k}$, which is ${P(100 * all, 2)}%.`, `The single samples show ${c.map((v) => `${P((100 * v) / n, 1)}%`).join(', ')}. The farthest is ${P(100 * far, 1)} points away.`, 'All the samples come from one curve, so the differences between them are luck. Pooled, much of that luck cancels.',
        ]);
      }],
    ] },
  ],
  3: [
    { id: 'qq-bends', name: 'Which way a QQ plot bends', lesson: '3.13', rungs: [
      [1450, 70, (r) => {
        const n = 10 * int(r, 3, 20), at = [1, 2, n - 1, n], z = at.map((i) => invPhi((i - 0.5) / n)), k = int(r, 0, 3), [lo, hi] = [[-1, 1], [1, -1], [1, 1], [-1, -1]][k], a = 0.35 + 0.7 * r(), b = 0.35 + 0.7 * r(), seen = [z[0] + lo * a, z[1] + lo * a * 0.55, z[2] + hi * b * 0.55, z[3] + hi * b].map((v) => round(v, 2));
        if (seen.some((v, i) => i && v <= seen[i - 1])) return null;
        return fixed(`${n} values were turned into distances from their mean, in SDs. The table shows the two smallest and the two largest, and where a Normal sample would have them. The rest lie close to the line of a QQ plot. What is the shape of the data?`, ['Heavy tails on both sides', 'Light tails on both sides', 'Skewed to the right', 'Skewed to the left'], k, [
          `Low end: ${P(seen[0])} where ${P(z[0], 2)} is normal, so the values there are ${lo < 0 ? 'too low, and the tail reaches far out' : 'too high, and the tail stops early'}.`, `High end: ${P(seen[3])} where ${P(z[3], 2)} is normal, so the values there are ${hi > 0 ? 'too high, and the tail reaches far out' : 'too low, and the tail stops early'}.`,
          ['Both tails are longer than a Normal one.', 'Both tails are shorter than a Normal one.', 'Short on the left and long on the right: skewed to the right.', 'Long on the left and short on the right: skewed to the left.'][k],
        ], table(['Place', 'In the data', 'Normal sample'], at.map((p, i) => [['smallest', 'second smallest', 'second largest', 'largest'][i], P(seen[i]), P(z[i], 2)])));
      }],
      [1650, 75, (r) => {
        const L = r() < 0.5 ? 1 : -1, H = r() < 0.5 ? 1 : -1, flip = r() < 0.65, c = int(r, 2, 40) * 10, m = int(r, 2, 9), w = (v) => (v > 0 ? 'above' : 'below'), [nl, nh] = flip ? [-H, -L] : [L, H], [what, unit] = pick(r, WHAT);
        const how = flip ? pick(r, [`$${c} - x$`, `$-${m}x$`, `$${c} - ${m}x$`]) : pick(r, [`$${m}x + ${c}$`, `$x - ${c}$`, `$${m}x$`]), o = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        return fixed(`In a Normal QQ plot of ${what} $x$ (${unit}, sorted values going up) the left end lies ${w(L)} the line and the right end ${w(H)} it. Now every $x$ is replaced by ${how} and the plot is drawn again. Where do its ends lie?`, o.map(([a, b]) => (a === b ? `Both ${w(a)} the line` : `Left ${w(a)}, right ${w(b)}`)), o.findIndex(([a, b]) => a === nl && b === nh), [
          flip ? 'The minus sign turns the order round. The largest value becomes the smallest, so the right end becomes the left end.' : 'Shifting and stretching keep the order and the shape. The line moves along with the points.',
          flip ? `It also turns above into below. The right end was ${w(H)}, so the new left end is ${w(nl)}. The left end was ${w(L)}, so the new right end is ${w(nh)}.` : `So the left end stays ${w(L)} and the right end ${w(H)}.`,
          L === H ? `Both ends ${w(L)} means a skew to the ${L > 0 ? 'right' : 'left'}${flip ? ', and a mirror image is skewed the other way' : ''}.` : `${L < 0 ? 'Long' : 'Short'} tails on both sides ${flip ? 'stay so in the mirror' : 'stay as they are'}.`,
        ]);
      }],
    ] },
    { id: 'spilt-bumps', name: 'Smooth curves beside a limit', lesson: '3.14', rungs: [
      [1450, 70, (r) => {
        const h = int(r, 2, 30) / 10, c = [int(r, 0, 5), int(r, 1, 6), int(r, 0, 6)], n = sum(c) + int(r, 2, 30), S = 0.5 * c[0] + 0.1587 * c[1] + 0.0228 * c[2], say = [`${c[0]} are exactly 0`, `${c[1]} are ${P(h)}`, `${c[2]} are ${P(2 * h)}`].filter((_, i) => c[i]);
        if (c[0] === 1 || c[1] === 1 || c[2] === 1) return null;
        return num(`Of ${n} waiting times in minutes, ${say.join(', ')}, the rest over ${P(4 * h)}. A smooth curve puts a Normal bump with SD ${P(h)} on each. A Normal curve has 15.87% of its area more than 1 SD below its centre, and 2.28% more than 2 SD below. What percentage of the smooth curve's area lies below 0 (2 decimal places)?`, (100 * S) / n, [
          `Each bump has area $1/${n}$. ${c[0] ? 'A bump on 0 spills half of it. ' : ''}A bump ${P(h)} from 0 is 1 SD away and spills 15.87%${c[2] ? `, one ${P(2 * h)} away spills 2.28%` : ''}.`, `In all: $(${[c[0] && `${c[0]} \\times 0.5`, c[1] && `${c[1]} \\times 0.1587`, c[2] && `${c[2]} \\times 0.0228`].filter(Boolean).join(' + ')})/${n} = ${X(S / n, 4)}$.`, 'That area is missing above 0. So the curve is too low just where the data are thick.',
        ], { near: 0.011 });
      }],
      [1700, 90, (r) => {
        const L = pick(r, [10, 20, 25, 40, 50, 80, 100, 200]), h = int(r, 2, 9) * L / 100, k = pick(r, [0.5, 1, 1.5, 2]), F = { 0.5: 0.6915, 1: 0.8413, 1.5: 0.9332, 2: 0.9772 }[k], [what, unit] = pick(r, [['waiting time', 'minutes'], ['distance', 'km'], ['delay', 'seconds'], ['age of a part', 'months']]);
        return nums(`A ${what} is equally likely to be anything from 0 to ${L} ${unit}. A smooth curve is drawn from very many values, with a Normal bump of SD ${P(h)} on each. A Normal curve has ${P(100 * F)}% of its area below ${k} SD above its centre. How high is the smooth curve at 0, and at ${P(k * h)}? Give 5 decimal places.`, [['At 0', 0.5 / L, 0.000011], [`At ${P(k * h)}`, F / L, 0.000011]], [
          `The true height is $1/${L} = ${X(1 / L)}$ everywhere from 0 to ${L}.`, `The curve at a point collects bumps from both sides. At 0 there are values on one side only, so it gets half: ${P(0.5 / L, 5)}.`, `At ${P(k * h)}, values are missing beyond ${k} SD on one side. The share that is left is ${P(100 * F)}%: $${F}/${L} = ${X(F / L, 5)}$.`, 'So the curve seems to fall towards 0, though the truth is flat. A few bandwidths away from the limit the fault is gone.',
        ]);
      }],
    ] },
  ],
  5: [
    { id: 'as-assigned', name: 'Counted as assigned', lesson: '5.11', rungs: [
      [1400, 85, (r) => {
        const n = 100 * int(r, 5, 40), u = 10 * int(r, 2, 8), pu = int(r, 9, 25), po = int(r, 1, 6), k = Math.round((n * u) / 100), a = Math.round((k * pu) / 100), b = Math.round(((n - k) * po) / 100), c = Math.round((a + b) - n * int(r, -10, 25) / 1000), [tool, did, end] = pick(r, [['a new button', 'saw it', 'bought'], ['a training video', 'watched it', 'passed'], ['a free gym pass', 'used it', 'lost weight'], ['a help page', 'opened it', 'renewed'], ['a reminder app', 'installed it', 'came back']]);
        if (c < 5) return null;
        return nums(`A coin gave ${tool} to half of ${gb(2 * n)} people. Not everyone made use of it. The table counts those who ${end}. What effect of being given it, in percentage points, does the coin toss vouch for? And what would you get by comparing only those who ${did} with the group without (2 decimal places)?`, [['As assigned', (100 * (a + b - c)) / n, 0.0061], [`Only those who ${did}`, (100 * a) / k - (100 * c) / n, 0.0061]], [
          `The coin made the two halves alike, so compare whole halves: $${a + b}/${n} - ${c}/${n}$, which is ${P((100 * (a + b)) / n, 2)}% − ${P((100 * c) / n, 2)}%: a gap of ${P((100 * (a + b - c)) / n, 2)} points.`, `Those who ${did}: ${P((100 * a) / k, 2)}%. Set against ${P((100 * c) / n, 2)}% that looks like ${P((100 * a) / k - (100 * c) / n, 2)} points.`, `But they chose to make use of it. Such people may well have done better anyway, and the group without has its own share of them, unmarked.`,
        ], table(['Group', 'People', cap(end)], [[`Given it, ${did}`, k, a], ['Given it, did not', n - k, b], ['Not given it', n, c]]));
      }],
      [1650, 85, (r) => {
        const u = 5 * int(r, 3, 16), v = 5 * int(r, 4, 19), e = int(r, 5, 80) / 10 * (r() < 0.2 ? -1 : 1), g = (e * u) / 100, [what, did, end] = pick(r, [['A new button', 'see it', 'sales'], ['A training video', 'watch it', 'the pass rate'], ['A free gym pass', 'use it', 'the share who keep fit'], ['A help page', 'open it', 'renewals']]);
        if (v <= u || round(g, 3) !== round(g, 6)) return null;
        return nums(`${what} is given to half the people by coin toss. Of these ${u}% ${did}; the other half can't. As assigned, it moves ${end} by ${P(g)} points. Suppose it does nothing for those who don't ${did}. By how many points does it move those who do? And the whole group, if ${v}% came to ${did} and responded alike?`, [[`For those who ${did}`, e, 0.0061], ['Whole group later', (e * v) / 100, 0.0061]], [
          `The gap over the whole half is a diluted one: ${u}% carry the effect and ${100 - u}% have none of it. So effect $\\times ${X(u / 100)} = ${X(g)}$.`, `Effect: $${X(g)}/${X(u / 100)} = ${X(e)}$ points for those who ${did}.`, `With ${v}%: $${X(e)} \\times ${X(v / 100)} = ${X((e * v) / 100)}$ points.`, 'This uses only the comparison the coin made. The two assumptions, no effect on the rest and the same response from newcomers, must be argued for.',
        ]);
      }],
    ] },
  ],
  6: [
    { id: 'running-average', name: 'What the law of large numbers promises', lesson: '6.4', rungs: [
      [1350, 65, (r) => {
        const n = 10 * int(r, 2, 20), d = int(r, 3, Math.floor(0.2 * n) + 2) * (r() < 0.5 ? 1 : -1), m = n * pick(r, [4, 9, 19, 24, 49]), h = n / 2 + d, tot = n + m;
        return nums(`A fair coin has shown ${h} heads in ${n} tosses. It is tossed ${gb(m)} more times. On average, what will the percentage of heads be over all ${gb(tot)} tosses (2 decimal places)? And by how many will heads be ${d > 0 ? 'ahead of' : 'short of'} half of all tosses?`, [['Heads, %', (100 * (h + m / 2)) / tot, 0.0061], [d > 0 ? 'Ahead by' : 'Short by', Math.abs(d)]], [
          `The coin has no memory. Of the ${gb(m)} new tosses half are expected to be heads: ${gb(m / 2)}.`, `Overall $(${h} + ${m / 2})/${tot} = ${X((h + m / 2) / tot, 5)}$, much closer to one half than ${P((100 * h) / n, 1)}% was.`, `Yet the ${Math.abs(d)} are still there. ${gb(tot / 2)} is half, and ${gb(h + m / 2)} are expected. Early luck is not paid back. It is only divided by a larger number.`,
        ]);
      }],
      [1550, 75, (r) => {
        const p = int(r, 3, 97), w = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]), [ev, things] = pick(r, RATE), n = Math.ceil((4 * p * (100 - p)) / (w * w) - 1e-9);
        if (n < 20) return null;
        return nums(`The chance that ${ev} is ${p}%. Someone keeps the running share over independent ${things}. How many ${things} does it take before two standard errors, $2\\sqrt{p(1-p)/n}$, are no more than ${P(w)} percentage points? And how many for ${P(w / 10, 2)} points?`, [['First', n, Math.max(0.5, n * 0.002)], ['Ten times finer', Math.ceil((400 * p * (100 - p)) / (w * w) - 1e-9), Math.max(0.5, n * 0.2)]], [
          `Set $2\\sqrt{${X(p / 100)} \\times ${X(1 - p / 100)}/n} = ${X(w / 100)}$ and solve: $n = 4 \\times ${X((p * (100 - p)) / 1e4)}/${X(w / 100)}^2$, which is ${P((4 * p * (100 - p)) / (w * w), 1)}. Round up to ${gb(n)}.`, 'The error falls with the square root of $n$. Ten times finer takes a hundred times as many.', 'So the running share does settle at the true chance, but ever more slowly.',
        ]);
      }],
    ] },
  ],
  13: [
    { id: 'slope-within', name: 'Slopes inside groups and across them', lesson: '13.2', rungs: [
      [1400, 100, (r) => {
        const [y, u, x, z, one] = pick(r, PAIR), b = -int(r, 1, 9), step = int(r, 1, 2), jump = int(r, 6, 30), a = int(r, 40, 120), x0 = int(r, 1, 3), G = range(3, (g) => [0, 1].map((i) => { const v = x0 + g * step + i * 2; return [v, a + g * jump + b * i * 2]; })), pts = G.flat(), all = slope(pts.map((p) => p[0]), pts.map((p) => p[1]));
        if (all < 0.5) return null;
        return nums(`Six cases, two at each of three levels of ${z}. The table gives ${x} and ${y} (${u}). By how much does ${y} change for one more ${one} at a fixed level of ${z}? And what is the least squares slope of ${y} on ${x} alone, over all six (2 decimal places)?`, [[`At fixed ${z}`, b], ['All six together', all, 0.011]], [
          `Inside each level two more ${x} move ${y} by ${P(2 * b)}. So the slope there is ${P(b)}, the same at all three.`, `Ignoring ${z}: $\\bar x = ${X(mean(pts.map((p) => p[0])), 3)}$, $\\bar y = ${X(mean(pts.map((p) => p[1])), 3)}$, and $S_{xy}/S_{xx} = ${X(all, 2)}$.`, `The sign turns round. Cases with more ${x} also have a higher level of ${z}, and that lifts ${y}. The single line gives the credit to the ${x}.`,
        ], table([cap(z), 'Case', cap(x), cap(y)], G.flatMap((g, i) => g.map((p, j) => [['low', 'middle', 'high'][i], j + 1, ...p]))));
      }],
      [1600, 75, (r) => {
        const [y, u, x, z] = pick(r, PAIR), a = int(r, 5, 90), b1 = int(r, 1, 30) / 10 * (r() < 0.6 ? -1 : 1), b2 = int(r, 5, 60) / 10, d = int(r, 2, 15) / 10, k = int(r, 2, 6), go = b1 + b2 * d;
        return nums(`A fit on many cases gives $\\hat y = ${a} ${b1 < 0 ? '-' : '+'} ${X(Math.abs(b1))}x_1 + ${X(b2)}x_2$ for ${y} (${u}), with $x_1$ ${x} and $x_2$ ${z}. In these cases $x_2$ is ${P(d)} higher on average for each extra unit of $x_1$. How much more does the fit predict for ${k} more units of $x_1$ if $x_2$ stays the same? And if $x_2$ goes along as it usually does?`, [['x₂ held fixed', k * b1, 0.0011], ['x₂ goes along', k * go, 0.0011]], [
          `Held fixed, only the first term changes: $${k} \\times ${b1 < 0 ? `(${X(b1)})` : X(b1)} = ${X(k * b1)}$.`, `Otherwise $x_2$ rises by $${k} \\times ${X(d)} = ${X(k * d)}$, which adds $${X(b2)} \\times ${X(k * d)} = ${X(b2 * k * d)}$. Together ${P(k * go)}.`, `Neither number is wrong. The first compares cases alike in ${z}. The second compares cases as they come, which is what a line on $x_1$ alone would show.`,
        ]);
      }],
    ] },
    { id: 'odds-ratio-interval', name: 'From an odds ratio back to its slope', lesson: '13.18', rungs: [
      [1750, 100, (r) => {
        const b = int(r, 10, 160) / 100 * (r() < 0.35 ? -1 : 1), s = int(r, 5, 60) / 100, lo = round(Math.exp(b - 1.96 * s), 3), hi = round(Math.exp(b + 1.96 * s), 3), B = (Math.log(lo) + Math.log(hi)) / 2, S = (Math.log(hi) - Math.log(lo)) / 3.92, [ev, things] = pick(r, RATE);
        if (lo < 0.05 || hi > 20 || Math.abs(Math.abs(B / S) - 1.96) < 0.08) return null;
        return nums(`A logistic model of whether ${ev} reports for one predictor only the 95% interval of its odds ratio: ${P(lo)} to ${P(hi)}. It was made as $e^{b \\pm 1.96\\,\\text{SE}}$, from ${gb(100 * int(r, 3, 40))} ${things}. Find the coefficient $b$ and its standard error (2 decimal places).`, [['b', B, 0.0081], ['SE', S, 0.0061]], [
          `On the log scale the interval has $b$ in its middle. $\\ln ${X(lo)} = ${X(Math.log(lo), 3)}$ and $\\ln ${X(hi)} = ${X(Math.log(hi), 3)}$.`, `Half-way between them lies $b = ${X(B, 2)}$. The odds ratio is $e^b = ${X(Math.exp(B), 2)}$, which is not half-way between ${P(lo)} and ${P(hi)}.`, `The distance between them is $2 \\times 1.96$ standard errors, so $\\text{SE} = ${X(Math.log(hi) - Math.log(lo), 3)}/3.92 = ${X(S, 2)}$.`, `$b/\\text{SE} = ${X(B / S, 1)}$, ${Math.abs(B / S) > 1.96 ? 'beyond 1.96, which fits an interval without 1' : 'within 1.96, which fits an interval that holds 1'}.`,
        ]);
      }],
      [1850, 90, (r) => {
        const b = int(r, 2, 45) / 100 * (r() < 0.35 ? -1 : 1), s = int(r, 1, 15) / 100, k = int(r, 2, 10), lo = round(Math.exp(b - 1.96 * s), 2), hi = round(Math.exp(b + 1.96 * s), 2), [ev] = pick(r, RATE), [x, u] = pick(r, [['age', 'year'], ['distance', 'km'], ['price', 'pound'], ['temperature', 'degree'], ['load', 'kg']]);
        if (lo === 1 || hi === 1 || hi - lo < 0.04 || hi ** k > 60 || lo ** k < 0.01) return null;
        return nums(`In a logistic model of whether ${ev}, one more ${u} of ${x} has an odds ratio with 95% interval ${P(lo)} to ${P(hi)}. What is the 95% interval for the odds ratio of ${k} more ${u === 'kg' || u === 'km' ? u : `${u}s`}? Give 2 decimal places.`, [['Low', lo ** k, 0.006 + 0.002 * lo ** k], ['High', hi ** k, 0.006 + 0.002 * hi ** k]], [
          `The slope for ${k} units is $${k}b$, and its standard error is ${k} times as large. So both ends of the interval for $b$ are multiplied by ${k}.`, `Multiplying a logarithm by ${k} is raising the number to the power ${k}: $${X(lo)}^{${k}} = ${X(lo ** k, 2)}$ and $${X(hi)}^{${k}} = ${X(hi ** k, 2)}$.`, `${lo < 1 && hi > 1 ? 'Both intervals hold 1' : 'Neither interval holds 1'}. Changing the unit never changes the verdict.`,
        ]);
      }],
    ] },
  ],
  15: [
    { id: 'main-direction', name: 'Shadows on a turned axis', lesson: '15.3', rungs: [
      [1500, 70, (r) => {
        const c = int(r, 5, 97) / 100 * (r() < 0.35 ? -1 : 1), a = Math.abs(c), [f, g] = pick(r, [['height', 'arm length'], ['payload', 'latency'], ['income', 'rent'], ['speed', 'noise'], ['age', 'mileage']]);
        return nums(`The features ${f} and ${g} are both scaled to variance 1, and their covariance is ${P(c)}. Every case is replaced by its place on one line through the middle, chosen so that the spread is largest. What is the variance along that line, and what percentage of the total variance is kept?`, [['Variance', 1 + a], ['Kept, %', 50 * (1 + a), 0.0051]], [
          `With equal variances the best line lies at 45°, ${c > 0 ? 'upwards, as the two rise together' : 'downwards, as one falls when the other rises'}.`, `A place on it is $(x_1 ${c > 0 ? '+' : '-'} x_2)/\\sqrt2$. Its variance is $(1 + 1 + 2 \\times ${X(a)})/2 = ${X(1 + a)}$.`, `The total is $1 + 1 = 2$, so ${P(50 * (1 + a))}% is kept. The line across it has the rest, ${P(1 - a)}.`,
        ]);
      }],
      [1700, 85, (r) => {
        const [p, q] = pick(r, [[0.6, 0.8], [0.8, 0.6], [0.6, -0.8], [0.8, -0.6]]), a = int(r, 1, 20), b = int(r, 1, 20), m = Math.floor(0.9 * Math.sqrt(a * b)), c = int(r, -m, m), v = p * p * a + q * q * b + 2 * p * q * c;
        if (!c || v < 0.2) return null;
        return nums(`Two features have covariance matrix $\\begin{pmatrix} ${a} & ${c} \\\\ ${c} & ${b} \\end{pmatrix}$. Each case is kept only as its place along the direction $(${p}, ${q})$, a unit vector: $${p}x_1 ${q < 0 ? '-' : '+'} ${Math.abs(q)}x_2$. What is the variance of these places, and what percentage of the total variance is it (1 decimal place)?`, [['Variance', v, 0.0051], ['Share, %', (100 * v) / (a + b), 0.061]], [
          'The variance of a weighted sum: weights squared times the variances, plus twice the product of the weights times the covariance.', `$${X(p * p)} \\times ${a} + ${X(q * q)} \\times ${b} ${2 * p * q * c < 0 ? '-' : '+'} ${X(Math.abs(2 * p * q))} \\times ${Math.abs(c)} = ${X(v)}$.`, `The total is $${a} + ${b} = ${a + b}$, whichever way the axes are turned. So the share is ${P((100 * v) / (a + b), 1)}%.`, 'The first principal component is the direction for which this share is largest.',
        ]);
      }],
    ] },
    { id: 'take-turns', name: 'Cross-validation by hand', lesson: '15.5', rungs: [
      [1450, 100, (r) => {
        const n = int(r, 3, 5), v = range(n, () => int(r, 1, 30)), m = mean(v), own = mean(v.map((x) => (x - m) ** 2)), turn = v.map((x) => (sum(v) - x) / (n - 1)), cv = mean(v.map((x, i) => (x - turn[i]) ** 2)), [what, unit] = pick(r, WHAT);
        if (!distinct(v) || sum(v) % n) return null;
        return nums(`The simplest model of ${what} predicts the mean of the values it was fitted on. The data (${unit}): ${list(v)}. Find its mean squared error on the data it was fitted on, and by leave-one-out cross-validation, where each value is predicted from the others (2 decimal places).`, [['On its own data', own, 0.0061], ['Leave-one-out', cv, 0.011]], [
          `Fitted on all, it predicts ${P(m)}. The mean squared miss is ${P(own, 2)}.`, `Left out in turn, the values are predicted by ${turn.map((x) => P(x, 2)).join(', ')}. The mean squared miss is ${P(cv, 2)}.`, `Each miss is $\\frac{${n}}{${n - 1}}$ times as large as before, since a value no longer pulls the prediction towards itself. New cases don't pull either, so the second figure is the honest one.`,
        ]);
      }],
      [1650, 100, (r) => {
        const n = int(r, 6, 8), xs = asc(sample(r, range(40, (i) => i + 1), n)), lab = xs.map((x) => (r() < (x > 20 ? 0.75 : 0.25) ? 'yes' : 'no')), near = xs.map((x, i) => { const o = xs.map((y, j) => [Math.abs(x - y), j]).filter((t) => t[1] !== i).sort((a, b) => a[0] - b[0]); return o[0][0] === o[1][0] ? -1 : o[0][1]; }), ok = near.map((j, i) => j >= 0 && lab[j] === lab[i]), k = ok.filter(Boolean).length;
        if (near.includes(-1) || new Set(lab).size < 2) return null;
        return num(`A model gives a new case the label of the nearest known case. On the ${n} cases it knows it is always right, as each is nearest to itself. Score it by leave-one-out cross-validation: each case is labelled by the nearest of the others. How many of the ${n} does it get right?`, k, [
          `Nearest other case: ${xs.map((x, i) => `${x} → ${xs[near[i]]}`).join(', ')}.`, k === n ? 'The labels agree every time.' : `Right for ${k ? list(xs.filter((_, i) => ok[i])) : 'none'}. Wrong for ${list(xs.filter((_, i) => !ok[i]))}.`, `So ${k} of ${n}, where the score on its own data was ${n} of ${n}. That one only showed that the model remembers.`,
        ], table(['x', 'Label'], xs.map((x, i) => [x, lab[i]])));
      }],
    ] },
  ],
  16: [
    { id: 'cdf-sf-ppf', name: 'cdf, sf and ppf', lesson: '16.5', rungs: [
      [1350, 60, (r) => {
        const z = int(r, 10, 300) / 100, df = r() < 0.4 ? 0 : int(r, 3, 40), c = round(df ? tCdf(z, df) : Phi(z), 4), f = df ? 't' : 'norm', a = df ? `, ${df}` : '';
        return nums(`A library says \`${f}.cdf(${z}${a})\` = ${c}${df ? `, for the $t$ curve with ${df} degrees of freedom` : ', for the standard Normal curve'}. Without calling it again, find \`${f}.sf(${z}${a})\`, \`${f}.cdf(-${z}${a})\`, and the area under the curve between $-${z}$ and $${z}$.`, [['sf', 1 - c, 0.00006], ['cdf of the negative', 1 - c, 0.00006], ['Between', 2 * c - 1, 0.00011]], [
          `cdf is the area to the left and sf the area to the right. Together they are 1: $1 - ${c} = ${X(1 - c)}$.`, `The curve is symmetric, so the area left of $-${z}$ equals the area right of ${z}.`, `Both ends together hold ${P(2 * (1 - c))}. What is left in the middle is ${P(2 * c - 1)}.`,
        ]);
      }],
      [1500, 55, (r) => {
        const [what, unit, things] = pick(r, WHAT), m = int(r, 30, 90), s = int(r, 3, 12), x = m + pick(r, [-2, -1, 1, 2]) * int(r, 2, s), p = pick(r, [0.05, 0.1, 0.2, 0.25, 0.3, 0.4]), k = int(r, 0, 3), q = round(1 - p, 2), a = `${m}, ${s}`;
        const say = [`the share of ${things} with ${what} below ${x} ${unit}`, `the share of ${things} with ${what} above ${x} ${unit}`, `the ${what} that ${100 * p}% of ${things} stay below`, `the ${what} that ${100 * p}% of ${things} exceed`][k], opts = [`norm.cdf(${x}, ${a})`, `norm.sf(${x}, ${a})`, `norm.ppf(${p}, ${a})`, `norm.ppf(${q}, ${a})`];
        return fixed(`${cap(what)} is Normal with mean ${m} ${unit} and SD ${s}. In Python, \`norm\` takes the mean and the SD as its last two arguments. Which call gives ${say}?`, opts, k, [
          k < 2 ? `A value is known, ${x}, and an area is wanted. That is cdf for the left side and sf for the right.` : 'An area is known and a value is wanted. That is ppf, the inverse of cdf.', k < 2 ? `“${k ? 'Above' : 'Below'}” means the area to the ${k ? 'right' : 'left'}: \`${opts[k]}\`.` : k === 2 ? `ppf counts the area from the left, and ${100 * p}% on the left is what is asked.` : `ppf counts the area from the left. If ${100 * p}% lie above, ${100 * q}% lie below, so it wants ${q}.`,
        ]);
      }],
      [1650, 70, (r) => {
        const z = int(r, 30, 320) / 100, neg = r() < 0.5, up = r() < 0.5, S = round(1 - Phi(z), 4), one = up !== neg ? S : 1 - S, t = neg ? -z : z; if (S < 0.0005) return null;
        return nums(`A test gives $z = ${X(t)}$. A library says \`norm.sf(${z})\` = ${S}. Find the two-sided p-value, and the one-sided p-value if the alternative named in advance was that the true value is ${up ? 'larger' : 'smaller'} (4 decimal places).`, [['Two-sided', 2 * S, 0.00011], [up ? 'One-sided, larger' : 'One-sided, smaller', one, 0.00011]], [
          `Two-sided: as far out as ${z} on either side. That is twice the tail: $2 \\times ${S} = ${X(2 * S)}$.`, `One-sided for “${up ? 'larger' : 'smaller'}”: the area to the ${up ? 'right' : 'left'} of ${P(t)}.`, up !== neg ? `The result points in that direction, so this is the small tail, ${S}.` : `The result points the other way, so this is all but the small tail: $1 - ${S} = ${X(1 - S)}$.`,
        ]);
      }],
    ] },
    { id: 'within-and-between', name: 'Spread within groups and between them', lesson: '16.7', rungs: [
      [1500, 100, (r) => {
        const a = 10 * int(r, 1, 6), b = 10 * int(r, 1, 6), c = 100 - a - b, w = [a, b, c].map((v) => v / 100), m = range(3, () => int(r, 10, 60)), s = range(3, () => int(r, 1, 9)), W = sum(w.map((p, i) => p * s[i] ** 2)), M = sum(w.map((p, i) => p * m[i])), B = sum(w.map((p, i) => p * (m[i] - M) ** 2)), [what, unit, things] = pick(r, WHAT);
        if (c < 10 || !distinct(m)) return null;
        return nums(`${cap(things)} come from three sources. The table gives each source's share, mean ${what} (${unit}) and SD. Split the variance of all ${things} together into the part within the sources and the part between them (2 decimal places).`, [['Within', W, 0.0061], ['Between', B, 0.011]], [
          `Within: the average of the variances, weighted by share. $${w.map((p, i) => `${X(p)} \\times ${s[i]}^2`).join(' + ')} = ${X(W, 2)}$.`, `The overall mean is ${P(M, 2)}. Between: the weighted average of $(\\text{mean} - ${X(M, 2)})^2$, which is ${P(B, 2)}.`, `The total variance is ${P(W + B, 2)}, an SD of ${P(Math.sqrt(W + B), 2)}. No other term is needed, because inside a source the distances from its mean cancel.`,
        ], table(['Source', 'Share', 'Mean', 'SD'], w.map((p, i) => ['ABC'[i], `${100 * p}%`, m[i], s[i]].map((v) => (typeof v === 'number' ? round(v, 2) : v)))));
      }],
      [1700, 90, (r) => {
        const s = int(r, 2, 15), T = s + int(r, 1, 20), B = T * T - s * s, d = 2 * Math.sqrt(B), [what, unit, things] = pick(r, WHAT);
        return nums(`Half of all ${things} are of one kind and half of another. Within each kind ${what} has SD ${s} ${unit}. Over all ${things} together the SD is ${T}. What percentage of the variance lies between the kinds (1 decimal place), and how far apart are the two means (2 decimal places)?`, [['Between, %', (100 * B) / (T * T), 0.061], ['Gap', d, 0.011]], [
          `Total = within + between, in variances: $${T}^2 = ${s}^2 + B$, so $B = ${T * T} - ${s * s} = ${B}$.`, `That is $${B}/${T * T} = ${X((100 * B) / (T * T), 1)}\\%$.`, `Each mean lies half the gap from the middle, so $B = (\\text{gap}/2)^2$. The gap is $2\\sqrt{${B}} = ${X(d, 2)}$ ${unit}.`,
        ]);
      }],
    ] },
    { id: 'first-success', name: 'Waiting for the first success', lesson: '16.8', rungs: [
      [1400, 70, (r) => {
        const p = int(r, 2, 60), k = int(r, 2, 8), q = 1 - p / 100, [ev, one] = pick(r, TRY);
        return nums(`The chance that ${ev} is ${p}%, each time and independently. What is the chance that the first success comes at exactly ${one} number ${k}? And that ${k} are not enough? Give percentages with 2 decimal places.`, [[`Exactly number ${k}, %`, p * q ** (k - 1), 0.0061], [`More than ${k}, %`, 100 * q ** k, 0.0061]], [
          `First at number ${k} means ${k - 1} failure${k > 2 ? 's' : ''}, then a success: $${X(q)}^{${k - 1}} \\times ${X(p / 100)} = ${X((p / 100) * q ** (k - 1), 5)}$.`, `Not enough means that all ${k} fail: $${X(q)}^{${k}} = ${X(q ** k, 5)}$.`, 'No choosing is involved. Only one order of failures and success has its first success there.',
        ]);
      }],
      [1550, 75, (r) => {
        const p = int(r, 2, 90) / 2, c = pick(r, [50, 75, 80, 90, 95, 98, 99]), n = Math.log(1 - c / 100) / Math.log(1 - p / 100), N = Math.ceil(n - 1e-9), [ev, one] = pick(r, TRY); if (Math.abs(n - Math.round(n)) < 0.01 || N < 2) return null;
        return nums(`The chance that ${ev} is ${p}%, each time and independently. How many does it take on average until the first success (2 decimal places)? And how many must you plan for to have at least a ${c}% chance of a success?`, [['On average', 100 / p, 0.0061], ['To plan for', N]], [
          `On average $1/p = 1/${X(p / 100)} = ${X(100 / p, 2)}$.`, `With $n$ of them all fail with chance $${X(1 - p / 100)}^n$. This must be at most ${X(1 - c / 100)}.`, `$n \\ge \\ln ${X(1 - c / 100)}/\\ln ${X(1 - p / 100)} = ${X(n, 2)}$, so ${N}.`, c > 65 ? 'That is more than the average. Waits have a long tail, and an average plan often falls short.' : 'That is no more than the average or close to it. A few very long waits pull the average up.',
        ]);
      }],
      [1650, 75, (r) => {
        const p = int(r, 2, 50), j = int(r, 2, 25), m = int(r, 2, 6), q = 1 - p / 100, [ev, one] = pick(r, TRY);
        return nums(`The chance that ${ev} is ${p}%, each time and independently. ${j} in a row have failed. What is the chance of at least one success in the next ${m} (percent, 2 decimal places)? And how many will it have taken in all, on average, when the first success comes?`, [['Within the next, %', 100 * (1 - q ** m), 0.0061], ['In all, on average', j + 100 / p, 0.0061]], [
          `The failures so far change nothing: what is still to come is a fresh start. The next ${m} all fail with chance $${X(q)}^{${m}} = ${X(q ** m, 4)}$, so the answer is ${P(100 * (1 - q ** m), 2)}%.`, `From here it still takes $1/${X(p / 100)} = ${X(100 / p, 2)}$ on average.`, `Those come on top of the ${j} already spent: ${P(j + 100 / p, 2)}.`,
        ]);
      }],
    ] },
  ],
};
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
