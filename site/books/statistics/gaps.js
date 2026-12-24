// Skills for passages of chapters 2, 3, 4, 7, 8 and 9 that the skills written with those chapters had left out.
import { int, pick, sample, shuffle, round, P, X, gb, sum, mean, asc, range, clean, list, num, nums, table, pickOf, fixed, verdict, plot, invPhi, WHAT } from './kit.js';

export const gaps = {
  1: [
    { id: 'read-dot-plot', name: 'Reading a dot plot', lesson: '1.6', rungs: [
      [1100, 60, (r) => {
        const lo = int(r, 0, 60), h = range(int(r, 6, 8), () => int(r, 0, 5)), n = sum(h), top = Math.max(...h), x = h.flatMap((c, i) => Array(c).fill(lo + i)), m = n % 2 ? x[(n - 1) / 2] : (x[n / 2 - 1] + x[n / 2]) / 2, [what, unit] = pick(r, WHAT), mode = lo + h.indexOf(top);
        if (n < 9 || h.filter((c) => c === top).length > 1 || !h[0] || !h.at(-1) || m === mode) return null;
        return nums(`Each dot is one value of ${what}, in whole ${unit}. Equal values are stacked. Find the mode and the median.`, [['Mode', mode], ['Median', m]], [
          `The mode is the value that occurs most often: the tallest stack, ${top} dots at ${mode}.`, `There are ${n} dots. Count from the left to the middle ${n % 2 ? `one, number ${(n + 1) / 2}` : `pair, numbers ${n / 2} and ${n / 2 + 1}`}: the median is ${P(m)}.`, 'A dot plot loses nothing: every value can be read back. That is why it suits small data sets.',
        ], plot([lo - 1, lo + h.length], [0, 6], [], h.flatMap((c, i) => range(c, (j) => [lo + i, j + 0.5]))));
      }],
    ] },
  ],
  2: [
    { id: 'which-divisor', name: 'Dividing by n or by n − 1', lesson: '2.1', rungs: [
      [1250, 50, (r) => {
        const n = int(r, 5, 40), S = int(r, 40, 2000), k = int(r, 0, 2), m = 10 * int(r, 5, 90), d = k === 1 ? n - 1 : n, [thing, own] = pick(r, [['machines', 'run times'], ['shops', 'floor areas'], ['buses', 'ages'], ['pumps', 'flow rates'], ['trees', 'heights']]);
        const ask = [`A firm has ${n} ${thing}, and only these matter. The squared deviations of their ${own} from their own mean add up to ${S}. What is the variance of this whole group?`,
          `${n} ${thing} are drawn at random from many thousands. The squared deviations of their ${own} from the sample mean add up to ${S}. What is the usual unbiased estimate of the variance over all ${thing}?`,
          `A scale is tested ${n} times on a weight known to be exactly ${m} g. The squared differences between its readings and ${m} add up to ${S}. The readings are right on average. What is the unbiased estimate of the variance of its readings?`][k];
        return num(`${ask} Give 2 decimal places.`, S / d, [
          ['Nothing is being estimated: the whole population is in hand. Its variance is the plain average of the squared deviations.', 'The sample mean sits closer to its own data than the population mean does, so the squares come out too small. Dividing by $n - 1$ makes up for it.', 'The deviations are measured from the true value, not from a mean fitted to the same data. So no correction is needed.'][k],
          `$${S}/${d} = ${X(S / d, 2)}$.`, 'Ask where the centre came from. Subtract 1 only when it was estimated from the same values.',
        ], { near: 0.0061 });
      }],
      [1500, 80, (r) => {
        const n = int(r, 5, 30), m = 10 * int(r, 5, 60), d = pick(r, [-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]), S = int(r, 30, 900), T = S + n * d * d;
        return nums(`A sensor reads a level known to be exactly ${m}. Its ${n} readings average ${P(m + d)}, and their squared deviations from that average add up to ${S}. Find the sum of squared deviations from ${m}, and the average of those squares (2 decimal places).`, [['Sum about the true level', T], ['Average square', T / n, 0.0061]], [
          `Moving the centre from the mean by $${X(Math.abs(d))}$ adds $n d^2 = ${n} \\times ${X(d * d)} = ${X(n * d * d)}$. So the sum is ${P(T)}.`, `$${X(T)}/${n} = ${X(T / n, 2)}$.`, 'About its own mean, the sum of squares is the smallest it can be. That is why a sum about the sample mean needs a smaller divisor, and a sum about the true level does not.',
        ]);
      }],
    ] },
    { id: 'relative-spread', name: 'Spread relative to the mean', lesson: '2.8', rungs: [
      [1250, 60, (r) => {
        const [a, b] = [0, 1].map(() => { const m = 5 * int(r, 4, 90); return [m, round(m * (0.04 + 0.4 * r()), 1)]; }), [u, v] = pick(r, [['the length of fish, in cm', 'the weight of letters, in g'], ['rent, in pounds', 'the price of milk, in pence'], ['build times, in seconds', 'delivery times, in minutes'], ['file sizes, in MB', 'battery lives, in minutes'], ['rainfall, in mm', 'wind speed, in km/h']]), c = [a, b].map(([m, s]) => (100 * s) / m);
        if (Math.abs(c[0] - c[1]) < 1.5) return null;
        return nums(`One data set is ${u}: mean ${a[0]}, SD ${P(a[1])}. Another is ${v}: mean ${b[0]}, SD ${P(b[1])}. The coefficient of variation is the SD as a percentage of the mean. Find it for each, to 1 decimal place.`, [['First, %', c[0], 0.06], ['Second, %', c[1], 0.06]], [
          `$${X(a[1])}/${a[0]} = ${X(c[0], 1)}\\%$ and $${X(b[1])}/${b[0]} = ${X(c[1], 1)}\\%$.`, `So the ${c[0] > c[1] ? 'first' : 'second'} varies more for its size${(a[1] > b[1]) === (c[0] > c[1]) ? '' : ', though its SD is the smaller number'}. The SDs carry units and cannot be compared directly; the ratio has none.`,
        ]);
      }],
      [1450, 60, (r) => {
        const m = 10 * int(r, 3, 30), s = int(r, 2, 25), k = pick(r, [2, 3, 5, 10, 0.5]), b = 10 * int(r, 1, 30), M = m + b; if (s > m / 3) return null;
        return nums(`Readings have mean ${m} and SD ${s}. (a) Every reading is multiplied by ${k}. (b) Instead, ${b} is added to every reading. Find the new coefficient of variation in each case, SD over mean as a percentage, to 1 decimal place.`, [['(a) %', (100 * s) / m, 0.06], ['(b) %', (100 * s) / M, 0.06]], [
          `Multiplying scales mean and SD alike, so the ratio stays at $${s}/${m} = ${X((100 * s) / m, 1)}\\%$. Changing units does not touch it.`, `Adding moves the mean to ${M} and leaves the SD: $${s}/${M} = ${X((100 * s) / M, 1)}\\%$.`, 'So it only makes sense where zero means "none", as for lengths, times or money. For Celsius temperatures the zero is a convention, and the ratio means nothing.',
        ]);
      }],
    ] },
    { id: 's-runs-low', name: 'Why s itself still runs low', lesson: '2.11', rungs: [
      [1750, 150, (r) => {
        const x = asc(sample(r, range(40, (i) => i + 1), 3)), d = [x[1] - x[0], x[2] - x[1], x[2] - x[0]], v = (2 * sum(d.map((u) => (u * u) / 2))) / 9, e = (2 * sum(d.map((u) => u / Math.sqrt(2)))) / 9, sg = Math.sqrt(v); if (Math.min(...d) < 3) return null;
        return nums(`A population holds just ${list(x)}, equally common. Two values are drawn independently, so the same one can come twice. For a pair, $s = |x_1 - x_2|/\\sqrt2$. Over all 9 equally likely pairs, find the average of $s^2$ and the average of $s$ (2 decimal places).`, [['Average of $s^2$', v, 0.011], ['Average of $s$', e, 0.011]], [
          `Three pairs are equal and give 0. The gaps ${list(d)} each come up twice.`, `Average of $s^2$: $2(${d.map((u) => `${u}^2`).join(' + ')})/(2 \\times 9) = ${X(v, 2)}$. That is exactly the population variance: dividing by $n - 1$ works.`, `Average of $s$: $2(${d.join(' + ')})/(9\\sqrt2) = ${X(e, 2)}$, but the population SD is $\\sqrt{${X(v, 2)}} = ${X(sg, 2)}$.`, 'The square root bends downwards, so averaging after taking it gives less. $s^2$ is right on average; $s$ is a little low, badly so only for tiny samples.',
        ]);
      }],
    ] },
    { id: 'grouped-spread', name: 'Spread from grouped data', lesson: '2.6', rungs: [
      [1500, 140, (r) => {
        const w = pick(r, [2, 4, 10, 20]), lo = w * int(r, 0, 5), f = range(pick(r, [3, 4]), () => int(r, 1, 12)), N = sum(f), mid = f.map((_, i) => lo + w * (i + 0.5)), m = sum(f.map((v, i) => v * mid[i])) / N, S = sum(f.map((v, i) => v * (mid[i] - m) ** 2)), [what, unit] = pick(r, WHAT);
        if (!clean(m, 1) || N < 8) return null;
        return nums(`The table groups ${N} values of ${what} (${unit}). Treat each value as if it sat at the midpoint of its bin. Find the mean and the standard deviation (divide by $n - 1$, 2 decimal places).`, [['Mean', m], ['SD', Math.sqrt(S / (N - 1)), 0.011]], [
          `Midpoints: ${list(mid)}. Weighted by the counts they add to ${P(m * N)}, so the mean is $${X(m * N)}/${N} = ${X(m)}$.`, `Weighted squared deviations: ${f.map((v, i) => `$${v} \\times ${X((mid[i] - m) ** 2, 2)}$`).join(', ')}. Their sum is ${P(S, 2)}.`, `$s = \\sqrt{${X(S, 2)}/${N - 1}} = ${X(Math.sqrt(S / (N - 1)), 2)}$. Each squared deviation counts as often as its bin holds values.`,
        ], table(['Bin', 'Count'], f.map((v, i) => [`${lo + w * i} to ${lo + w * (i + 1)}`, v])));
      }],
    ] },
    { id: 'flat-bottom', name: 'When every middle value is best', lesson: '2', rungs: [
      [1550, 80, (r) => {
        const n = pick(r, [4, 6, 8]), x = asc(sample(r, range(60, (i) => i + 1), n)), a = x[n / 2 - 1], b = x[n / 2], best = sum(x.map((v) => Math.abs(v - a))); if (b - a < 2) return null;
        return nums(`Data: ${list(shuffle(r, x))}. The total absolute error is $A(c) = \\sum |x_i - c|$. More than one $c$ makes it as small as possible. Find the smallest such $c$, the largest such $c$, and the value of $A$ there.`, [['Smallest c', a], ['Largest c', b], ['Least A', best]], [
          `Sorted: ${list(x)}. Between ${a} and ${b} there are ${n / 2} values on each side.`, 'Moving $c$ there gains on one side exactly what it loses on the other, so $A$ is flat.', `The total is the distance between the outermost pair, plus the next pair, and so on inwards: ${range(n / 2, (i) => `$${x[n - 1 - i]} - ${x[i]}$`).join(', ')}. In all ${best}.`, 'With an even count every point between the two middle values is a median in this sense. Taking their midpoint is only a convention.',
        ]);
      }],
    ] },
  ],
  3: [
    { id: 'merged-buckets', name: 'A percentile from merged buckets', lesson: '3.7', rungs: (() => {
      const E = [0, 10, 20, 50, 100, 200, 500], draw = (r) => {
        const a = [int(r, 20, 60), int(r, 20, 50), int(r, 10, 40), int(r, 2, 20), int(r, 0, 8), int(r, 0, 4)].map((v) => v * 10), b = [int(r, 0, 10), int(r, 2, 12), int(r, 5, 30), int(r, 5, 30), int(r, 3, 20), int(r, 1, 12)].map((v) => v * 10);
        const p = pick(r, [50, 75, 80, 90, 95]), at = (c) => { const N = sum(c), h = (N * p) / 100; let i = 0, u = 0; while (u + c[i] < h) u += c[i++]; return { N, h, i, u, edge: Math.min(h - u, u + c[i] - h) }; }, all = a.map((v, i) => v + b[i]);
        return { p, all, A: at(a), B: at(b), M: at(all), tab: table(['Latency, ms', 'Server A', 'Server B'], a.map((v, i) => [`${E[i]} to ${E[i + 1]}`, v, b[i]])) };
      };
      return [
        [1450, 80, (r) => {
          const { p, all, A, B, M, tab } = draw(r), nm = (i) => `${E[i]} to ${E[i + 1]} ms`; if (M.edge < 5 || A.i === B.i) return null;
          return pickOf(r, `Two servers report how many requests fell in each latency bucket. In which bucket is the p${p} of all requests together?`, nm(M.i), range(6).filter((i) => i !== M.i).sort((u, v) => Math.abs(u - M.i) - Math.abs(v - M.i)).slice(0, 3).map(nm), [
            `Counts can be added. Merged: ${list(all)}, ${gb(M.N)} in all.`, `${p}% of ${gb(M.N)} is ${P(M.h)}. Counting up, ${M.u} requests lie below ${E[M.i]} ms and ${M.u + all[M.i]} below ${E[M.i + 1]} ms, so the p${p} is in between.`, `On its own, A has its p${p} in ${nm(A.i)} and B in ${nm(B.i)}. Those two facts alone would not give the answer; the counts do.`,
          ], tab);
        }],
        [1700, 120, (r) => {
          const { p, all, M, tab } = draw(r), i = M.i, v = E[i] + ((M.h - M.u) / all[i]) * (E[i + 1] - E[i]); if (M.edge < 5) return null;
          return num(`Two servers report how many requests fell in each latency bucket. Estimate the p${p} of all requests together, in ms, to 1 decimal place. Assume the requests in a bucket are spread evenly over it.`, v, [
            `Add the counts: ${list(all)}, ${gb(M.N)} in all. ${p}% of them is ${P(M.h)}.`, `${M.u} lie below ${E[i]} ms, so ${P(M.h - M.u)} more are needed out of the ${all[i]} in the bucket from ${E[i]} to ${E[i + 1]}.`, `$${E[i]} + \\frac{${X(M.h - M.u)}}{${all[i]}} \\times ${E[i + 1] - E[i]} = ${X(v, 1)}$ ms.`, 'The answer is only as fine as the buckets, but merging lost nothing. Averaging the two servers\' percentiles would have no such guarantee.',
          ], { near: 0.11, unit: 'ms', ...tab });
        }],
      ];
    })() },
    { id: 'excess-kurtosis', name: 'Computing excess kurtosis', lesson: '3.8', rungs: [
      [1550, 80, (r) => {
        const z = int(r, 1, 40), h = int(r, 1, 30), n = z + 2 * h, d = int(r, 2, 50), k = n / (2 * h) - 3; if (Math.abs(k) < 0.02) return null;
        return nums(`Over ${n} days a price stayed put on ${z} days, rose by ${d} on ${h} and fell by ${d} on ${h}. With $m_k$ the average $k$th power of the deviations from the mean, find $m_2$ and the excess kurtosis $m_4/m_2^2 - 3$ (2 decimal places).`, [['$m_2$', (2 * h * d * d) / n, 0.011], ['Excess kurtosis', k, 0.011]], [
          `The mean change is 0. $m_2 = ${2 * h} \\times ${d}^2/${n} = ${X((2 * h * d * d) / n, 2)}$ and $m_4 = ${2 * h} \\times ${d}^4/${n}$.`, `In the ratio the ${d} cancels: $m_4/m_2^2 = ${n}/${2 * h} = ${X(n / (2 * h), 3)}$. Minus 3: ${P(k, 2)}.`, k > 0 ? 'Long calm with rare jumps gives heavy tails: positive. It is the rarity of the moves that counts, not their size.' : 'Moves on many of the days, and never a larger one than usual: lighter tails than a normal curve, so negative.',
        ]);
      }],
      [1750, 150, (r) => {
        const n = pick(r, [4, 5, 6]), x = range(n, () => int(r, 0, 12)), m = mean(x), p = (k) => sum(x.map((v) => (v - m) ** k)) / n; if (!clean(m, 0) || p(2) < 2) return null;
        return num(`Data: ${list(x)}. Compute the excess kurtosis $m_4/m_2^2 - 3$, where $m_k$ is the average of $(x_i - \\bar x)^k$. Give 2 decimal places.`, p(4) / p(2) ** 2 - 3, [
          `Mean ${m}. Deviations: ${list(x.map((v) => v - m))}.`, `$m_2 = ${X(n * p(2))}/${n} = ${X(p(2))}$ and $m_4 = ${X(n * p(4))}/${n} = ${X(p(4))}$.`, `$${X(p(4))}/${X(p(2))}^2 - 3 = ${X(p(4) / p(2) ** 2 - 3, 2)}$.`, `No set of ${n} values can score above ${P(n - 2 + 1 / (n - 1) - 3, 2)}, so a tiny sample says little about tails.`,
        ], { near: 0.011 });
      }],
    ] },
    { id: 'bandwidth-rule', name: 'A first guess at the bandwidth', lesson: '3.2', rungs: [
      [1400, 60, (r) => {
        const s = int(r, 21, 400) / 10, n = int(r, 20, 900), h = 1.06 * s * n ** -0.2, [what, unit] = pick(r, WHAT);
        return num(`A density curve is to be drawn from ${n} values of ${what} with SD ${P(s)} ${unit}. What bandwidth does Silverman's rule $h = 1.06\\,s\\,n^{-1/5}$ suggest, in ${unit}? The fifth root of ${n} is ${P(n ** 0.2, 3)}. Give 2 decimal places.`, h, [
          `$${n}^{-1/5}$ is one over the fifth root: $1/${X(n ** 0.2, 3)} = ${X(n ** -0.2)}$.`, `$1.06 \\times ${X(s)} \\times ${X(n ** -0.2)} = ${X(h, 2)}$.`, 'The rule is tuned for bell-shaped data. If there are two humps, the SD is large because of the gap between them, and this $h$ smooths them together. Try half of it too.',
        ], { near: Math.max(0.011, h * 0.002) });
      }],
      [1600, 60, (r) => {
        const k = pick(r, [1.25, 1.5, 2, 2.5, 3, 4]), n = int(r, 2, 60) * 10, h = int(r, 5, 90) / 10 * k, s = h / 1.06 * n ** 0.2;
        return num(`Silverman's rule, $h = 1.06\\,s\\,n^{-1/5}$, gives a bandwidth of ${P(h)} for ${n} values. The SD is ${P(s, 1)}. If the SD stays the same, how many values are needed before the rule gives ${P(h / k)}?`, n * k ** 5, [
          `The bandwidth must shrink by a factor ${P(k)}, so $n^{1/5}$ must grow by ${P(k)}.`, `So $n$ grows by $${k}^5 = ${X(k ** 5, 2)}$: $${n} \\times ${X(k ** 5, 2)} = ${X(n * k ** 5, 0)}$.`, 'Fine detail is expensive: halving the bandwidth takes 32 times the data. Halving a standard error takes only 4 times.',
        ], { near: Math.max(1, n * k ** 5 * 0.01) });
      }],
    ] },
  ],
  4: [
    { id: 'zero-correlation', name: 'A perfect rule, a weak correlation', lesson: '4.8', rungs: [
      [1500, 110, (r) => {
        const m = int(r, 2, 20), v = m + pick(r, [0, 0, -1, 1, -2, 2]), a = pick(r, [1, 2, 3, -1, -2]), c = int(r, 0, 40), sq = r() < 0.6, x = range(5, (i) => m - 2 + i), y = x.map((u) => c + 1 + a * (sq ? (u - v) ** 2 : Math.abs(u - v))), dull = v === m && r() < 0.6, my = mean(y), Sxy = sum(x.map((u, i) => (u - m) * (y[i] - my))), Syy = sum(y.map((u) => (u - my) ** 2)), R = Sxy / Math.sqrt(10 * Syy);
        if (Math.abs(R) > 0.995 || dull) return null;
        return num(`For $x =${x.join(', ')}$, the value of $y$ is given exactly by $y = ${c + 1} ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}${sq ? `(x - ${v})^2` : `|x - ${v}|`}$. Find Pearson's correlation $r$ over these five points, to 2 decimal places.`, R, [
          `The $y$ values are ${list(y)}, with mean ${P(my)}. The deviations of $x$ are −2, −1, 0, 1, 2.`, `Their products with the deviations of $y$ add to ${P(Sxy)}.`, Sxy === 0 ? 'What the left half adds, the right half takes away, because the curve is symmetric about the middle of the $x$ values. So $r = 0$.' : `$r = ${X(Sxy)}/\\sqrt{10 \\times ${X(Syy)}} = ${X(R, 2)}$. ${Math.abs(v - m) === 2 ? 'The turning point is at one end, so $y$ moves only one way, but not in a straight line.' : 'The turning point is off the centre, so one arm outweighs the other.'}`, 'The rule is exact in every case. $r$ reports only how well one straight line does.',
        ], { near: 0.0061 });
      }],
      [1600, 60, (r) => {
        const k = pick(r, [2, 3]), a = int(r, 1, 6), c = int(r, 0, 60), s = pick(r, [1, 2, 5, 10]), x = range(2 * k + 1, (i) => (i - k) * s), f = (u) => a * u * u + c, t = k * s, tab = table(['x', 'y'], x.map((u) => [P(u), f(u)]));
        return verdict(r, `A setting $x$ is chosen at random from ${list(x)}, each as likely as the others. The outcome $y$ is then fixed by the table. The correlation of $x$ and $y$ is 0. Which statement is right?`, [
          ['Knowing $x$ tells you $y$ exactly', true, 'Each $x$ has one $y$. That is as strong a dependence as there can be, and $r$ does not see it.'],
          [`The best straight line for predicting $y$ from $x$ is flat`, true, 'The slope is $r\\,s_y/s_x$, which is 0. The best line is flat although the best curve is perfect.'],
          [`Given $x = ${P(t)}$, the average of $y$ differs from its average overall`, true, `At ${t} it is ${f(t)}, against ${P(mean(x.map(f)), 1)} overall. For independent variables the two would agree.`],
          ['$x$ and $y$ are independent', false, 'Independence gives $r = 0$, but not the other way round. Here $y$ is a function of $x$.'],
          ['Changing $x$ makes no difference to $y$', false, `Going from 0 to ${t} moves $y$ from ${c} to ${f(t)}.`],
          ['With more draws, $r$ would settle well away from 0', false, 'The two arms of the curve balance exactly, so $r$ settles at 0 however many draws there are.'],
        ], { ...tab, flip: true });
      }],
    ] },
  ],
  7: [
    { id: 'correlation-interval', name: 'An interval for a correlation', lesson: '7.8', rungs: [
      [1700, 110, (r) => {
        const R = pick(r, [1, 1, 1, -1]) * int(r, 10, 92) / 100, n = int(r, 10, 200), z = Math.atanh(R), e = 1 / Math.sqrt(n - 3), lo = z - 1.96 * e, hi = z + 1.96 * e;
        if (Math.min(Math.abs(lo), Math.abs(hi)) < 0.02) return null;
        return nums(`${n} independent pairs have correlation ${P(R)}. On the scale $z = \\tanh^{-1}(r)$ the standard error is about $1/\\sqrt{n - 3}$. Build a 95% interval for $z$, then bring its ends back with $\\tanh$. Give 2 decimal places.`, [['Lower', Math.tanh(lo), 0.0061], ['Upper', Math.tanh(hi), 0.0061]], [
          `$\\tanh^{-1}(${R}) = ${X(z)}$ and the standard error is $1/\\sqrt{${n - 3}} = ${X(e)}$.`, `On the $z$ scale: ${P(lo, 3)} to ${P(hi, 3)}.`, `Back with $\\tanh$: ${P(Math.tanh(lo), 2)} to ${P(Math.tanh(hi), 2)}.`, `It reaches ${P(R - Math.tanh(lo), 2)} below and ${P(Math.tanh(hi) - R, 2)} above. A correlation cannot pass ±1, so the side nearer to a limit is squeezed. A plain ± would ignore that.`,
        ]);
      }],
      [1850, 80, (r) => {
        const lv = pick(r, [90, 95, 99]), c = round(invPhi(0.5 + lv / 200), 3), R = int(r, 8, 80) / 100, z = Math.atanh(R), raw = 3 + (c / z) ** 2, [a, b] = pick(r, [['height', 'income'], ['sleep', 'marks'], ['load', 'latency'], ['rainfall', 'yield'], ['age', 'speed'], ['price', 'sales']]);
        return num(`You expect to see a correlation of about ${R} between ${a} and ${b}. How many independent pairs are needed for the ${lv}% interval around ${R} to stay above 0? On the scale $\\tanh^{-1}(r)$ the standard error is $1/\\sqrt{n - 3}$; use $z = ${c}$.`, Math.ceil(raw), [
          `$\\tanh^{-1}(${R}) = ${X(z)}$. Zero stays zero on this scale, so the margin $${c}/\\sqrt{n - 3}$ must be below ${P(z)}.`, `$n - 3 > (${c}/${X(z)})^2 = ${X((c / z) ** 2, 2)}$, so $n = ${Math.ceil(raw)}$.`, 'Weak correlations need large samples: half the correlation takes about four times the pairs.',
        ], { near: Math.max(0.4, raw * 0.003) });
      }],
    ] },
  ],
  8: [
    { id: 'interval-coverage', name: 'Do bootstrap intervals keep their promise?', lesson: '8.6', rungs: [
      [1600, 90, (r) => {
        const S = pick(r, [2000, 4000, 5000, 10000]), n = pick(r, [15, 25, 40, 60, 100, 200]), e = Math.sqrt((0.95 * 0.05) / S), fall = 1 + int(r, 0, 6), all = [['Exact, order statistics', 0.951 + 0.018 * r()], ...['Percentile', 'BCa', 'Basic'].map((a, i) => [a, 0.95 - (fall & (1 << i) ? 3.3 * e + r() * (0.024 - 3.3 * e) + (i === 2 ? 0.05 * r() : 0) : 1.6 * (r() - 0.2) * e)])].map(([a, v]) => [a, round(v, 4)]), low = all.filter(([, v]) => v < 0.95 - 3 * e).map((v) => v[0]), nm = (a) => a.map((v) => v.split(',')[0]).join(', '), sets = range(7, (i) => nm(['Percentile', 'BCa', 'Basic'].filter((_, j) => (i + 1) & (1 << j))));
        if (!low.length || all.some(([, v]) => Math.abs(v - 0.95 + 3 * e) < 0.0003)) return null;
        return pickOf(r, `Someone draws ${gb(S)} samples of ${n} from a population whose median is known. For each sample four 95% intervals for the median are built. The table gives the share that contained the true median. Which methods fall short by more than 3 simulation standard errors?`, nm(low), sample(r, sets.filter((v) => v !== nm(low)), 3), [
          `If a method kept its promise, its share would scatter around 95% with standard error $\\sqrt{0.95 \\times 0.05/${S}} = ${X(e)}$, or ${P(100 * e, 2)} points.`, `So the line is at ${P(100 * (0.95 - 3 * e), 2)}%. Below it: ${nm(low)}.`, 'For a median the exact interval is safe by construction. The percentile and BCa intervals tend to run a point or two short, and the basic one can miss badly, because it mirrors a skewed and lumpy distribution.',
        ], table(['Interval', 'Share that held the median'], all.map(([a, v]) => [a, `${P(100 * v, 2)}%`])));
      }],
      [1750, 80, (r) => {
        const B = pick(r, [1000, 2000, 4000, 5000, 10000]), M = pick(r, [50, 100, 200, 500]), n = int(r, 3, 30) * 10, k = int(r, 0, 2), [what, , things] = pick(r, WHAT), OP = [`A good choice: about ${gb(B)} cheap standard errors`, `Possible, at the cost of about ${gb(B * M)} extra evaluations`, 'A poor choice: the standard errors inside resamples are erratic', 'Not possible: bootstrap-t needs data from a Normal curve'];
        const text = [pick(r, [`the mean ${what}`, `the difference in mean ${what} between two groups`, `the slope of ${what} on temperature`]), pick(r, [`the 20%-trimmed mean of ${what} divided by its SD`, `the ratio of the mean to the SD of ${what}`, `the share of total ${what} held by the top half`]), pick(r, [`the median ${what}`, `the p75 of ${what}`, `the lower quartile of ${what}`])][k];
        return fixed(`Bootstrap-t divides each copy's error by a standard error worked out inside that resample. You plan ${gb(B)} resamples of ${n} ${things}, for ${text}. Where no formula is at hand, an inner bootstrap of ${M} is used. How does bootstrap-t suit this?`, OP, k, [
          ['This statistic has a standard formula for its standard error, steady from one resample to the next. Dividing by it is cheap, and that is where the extra accuracy comes from.', `There is no standard formula to look up, so each of the ${gb(B)} resamples needs ${M} inner ones: $${B} \\times ${M} = ${B * M}$ evaluations. The statistic is smooth, so it works.`, 'The spread of a resampled quantile jumps with a few repeated values, and is sometimes nearly 0. Dividing by it makes the ratio explode.'][k],
          k === 2 ? 'For a median or another quantile, count order statistics instead: exact and cheap. BCa does not help either, since its jackknife step fails for quantiles.' : 'BCa is the other improved interval for smooth statistics. It needs no standard error, only the copies and a jackknife.',
        ]);
      }],
    ] },
  ],
  9: [
    { id: 'welch-df', name: 'Degrees of freedom for Welch\'s test', lesson: '9.4', rungs: [
      [1700, 120, (r) => {
        const n = int(r, 5, 30), m = int(r, 5, 30), s = int(r, 3, 30), t = int(r, 3, 30), a = (s * s) / n, b = (t * t) / m, df = (a + b) ** 2 / (a * a / (n - 1) + b * b / (m - 1));
        return nums(`Two groups have $n_1 = ${n}$, $s_1 = ${s}$ and $n_2 = ${m}$, $s_2 = ${t}$. With $a = s_1^2/n_1$ and $b = s_2^2/n_2$, Welch's test uses $\\dfrac{(a + b)^2}{a^2/(n_1 - 1) + b^2/(n_2 - 1)}$ degrees of freedom. Find the standard error of the difference (2 decimal places) and the degrees of freedom (1 decimal place).`, [['Standard error', Math.sqrt(a + b), 0.011], ['Degrees of freedom', df, 0.11]], [
          `$a = ${s * s}/${n} = ${X(a, 3)}$ and $b = ${t * t}/${m} = ${X(b, 3)}$. Standard error: $\\sqrt{a + b} = ${X(Math.sqrt(a + b), 2)}$.`, `Degrees of freedom: $${X((a + b) ** 2, 2)} / (${X((a * a) / (n - 1), 3)} + ${X((b * b) / (m - 1), 3)}) = ${X(df, 1)}$.`, `It always lies between the smaller $n$ minus 1, here ${Math.min(n, m) - 1}, and $n_1 + n_2 - 2 = ${n + m - 2}$. Use that as a check.`,
        ]);
      }],
      [1800, 70, (r) => {
        const k = int(r, 0, 2), n = int(r, 6, 40), m = k === 2 ? n : int(r, 6, 40), s = int(r, 4, 30), t = k === 2 ? s : k === 0 ? Math.round(s / 12 * 10) / 10 : Math.round(s * 12), a = (s * s) / n, b = (t * t) / m, df = (a + b) ** 2 / (a * a / (n - 1) + b * b / (m - 1)), O = [n - 1, m - 1, n + m - 2], c = [...new Set(k === 2 ? [n - 1, Math.round(1.5 * n), 2] : [...O, n + m, Math.round((n + m) / 2) + 1])].filter((v) => v !== O[k]);
        if (Math.abs(df - O[k]) > 0.8 || c.some((v) => Math.abs(v - df) < 2.5)) return null;
        return pickOf(r, `Welch's test compares group 1, $n_1 = ${n}$, $s_1 = ${s}$, with group 2, $n_2 = ${m}$, $s_2 = ${P(t)}$. Without working out the full formula: about how many degrees of freedom will it use?`, String(O[k]), c.slice(0, 3).map(String), [
          `The two parts of the variance are $s_1^2/n_1 = ${X(a, 2)}$ and $s_2^2/n_2 = ${X(b, 2)}$.`, k === 2 ? `They are equal, and so are the group sizes. Both SDs then help equally, and nothing is lost against pooling: $${n} + ${m} - 2 = ${n + m - 2}$.` : `Nearly all of it comes from group ${k + 1}. The uncertainty is in that group's SD alone, which rests on $${[n, m][k]} - 1 = ${O[k]}$ pieces of information.`, `The full formula gives ${P(df, 1)}.`,
        ]);
      }],
    ] },
    { id: 'showing-equivalence', name: 'Showing that nothing much differs', lesson: '9.2', rungs: [
      [1500, 60, (r) => {
        const k = int(r, 0, 4), M = int(r, 2, 12), u = M / 10, [what, unit] = pick(r, WHAT), h = [2 + 4 * r(), 1 + 2 * r(), 9 + 12 * r(), 2 + 5 * r(), 3 + 4 * r()][k] * u, c = [(r() - 0.5) * 2 * u, (h / u + 0.8 + 2 * r()) * u, (r() - 0.5) * 6 * u, 10 * u + h + (1 + 5 * r()) * u, (10 + (r() - 0.5) * 4) * u][k] * pick(r, [1, -1]), lo = round(c - h, 1), hi = round(c + h, 1);
        const ok = [lo < 0 && hi > 0 && Math.max(-lo, hi) < M, lo * hi > 0 && Math.max(Math.abs(lo), Math.abs(hi)) < M, lo < 0 && hi > 0 && Math.max(-lo, hi) > M * 1.1, lo * hi > 0 && Math.min(Math.abs(lo), Math.abs(hi)) > M, lo * hi > 0 && Math.min(Math.abs(lo), Math.abs(hi)) < M * 0.9 && Math.max(Math.abs(lo), Math.abs(hi)) > M * 1.1][k]; if (!ok) return null;
        return fixed(`Differences in mean ${what} of less than ${M} ${unit} do not matter in practice. The 95% interval for new minus old is ${P(lo)} to ${P(hi)}. What has been shown?`, ['No difference that matters, and none has been shown at all', 'A difference exists, and it is too small to matter', 'Neither: there may or may not be a difference that matters', 'A difference that matters', 'A difference exists, but it may be too small to matter'], k, [
          `Compare the interval with two things: with 0, and with the band from −${M} to ${M}.`, ['It holds 0, and it lies inside the band. Whatever the true difference is, it is negligible. This is how to show that two things are as good as equal.', 'It leaves 0 out, so there is a difference. It also lies inside the band, so the difference is negligible.', 'It holds 0, but also values beyond the band. "Not significant" here means too little data, not "the same".', 'All of it lies beyond the band on one side. Every value still standing would matter.', 'It leaves 0 out, so there is a difference. But it crosses the edge of the band: some of the values left would matter and some would not.'][k],
          'A large p-value alone can never show equality. It says only that 0 is one of the values left.',
        ]);
      }],
      [1750, 90, (r) => {
        const s = int(r, 5, 60), M = int(r, 2, 20), d = pick(r, [0, 0.5, 1, 1.5, 2, 3]), raw = 2 * ((1.96 * s) / (M - d)) ** 2, [what, unit] = pick(r, WHAT); if (d > M * 0.7 || raw < 20 || raw > 20000 || Math.abs(raw - Math.round(raw)) < 0.02) return null;
        return num(`You want to show that two versions differ by less than ${M} ${unit} in mean ${what}. The SD is ${s} ${unit} in both groups. If the observed difference turns out to be ${P(d)}, how large must each group be for the whole 95% interval to lie between −${M} and ${M}?`, Math.ceil(raw), [
          `The interval is ${P(d)} ± $1.96 \\times ${s}\\sqrt{2/n}$, and its far end must stay below ${M}. So the margin may be at most $${M} - ${X(d)} = ${X(M - d)}$.`, `$n \\ge 2(1.96 \\times ${s}/${X(M - d)})^2 = ${X(raw, 1)}$, so ${gb(Math.ceil(raw))} per group.`, 'Showing "no difference that matters" takes data, usually as many as showing that one exists. A small study cannot do it.',
        ], { near: Math.max(0.4, raw * 0.002) });
      }],
    ] },
  ],
};
