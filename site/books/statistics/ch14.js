// Chapter 14, second pass: bias and scatter, consistency, moments against likelihood, reading a likelihood, losses as noise models, curvature, likelihood ratios, priors and penalties.
import { int, pick, shuffle, sample, round, P, X, gb, sum, mean, ss, asc, range, list, num, nums, table, pickOf, square, fixed, plot, order, flawed, verdict, choose, cap, ibeta, Phi, WHAT, EVENTS } from './kit.js';

export const film = { 'maximum-likelihood': '14', 'beta-binomial': '14.2', 'bias-variance': '14.1' };

const sig = (x, d = 3) => P(Number(x.toPrecision(d)), 8);
const signed = (b) => (b < 0 ? `- ${X(-b)}` : `+ ${X(b)}`);
const loglik = (k, n, p) => (k ? k * Math.log(p) : 0) + (n - k ? (n - k) * Math.log(1 - p) : 0);
const RUNS = [['A job\'s run time', 'seconds'], ['The wait for a lift', 'seconds'], ['The gap to the next tram', 'minutes'], ['The delay of a sensor', 'ms'], ['The length of a broken fibre', 'cm'], ['The time to find a page', 'seconds']];
/** Four errors whose mean square is the square of a whole number, with that number. */
const EVEN = (() => { const out = []; for (let a = 1; a < 20; a++) for (let b = a; b < 21; b++) for (let c = b; c < 22; c++) for (let d = c + 1; d < 23; d++) { const s = Math.sqrt((a * a + b * b + c * c + d * d) / 4); if (Number.isInteger(s)) out.push([[a, b, c, d], s]); } return out; })();
const beta = (x, a, b) => { let c = a + b - 1; for (let i = 1; i < a; i++) c = (c * (b - 1 + i)) / i; return c * x ** (a - 1) * (1 - x) ** (b - 1); };

const PLACES = [['clinics', 'patients', 'recovered'], ['schools', 'pupils', 'passed'], ['depots', 'parcels', 'arrived late'], ['shops', 'customers', 'came back'], ['branches', 'loans', 'were repaid'], ['farms', 'seedlings', 'survived'], ['call centres', 'calls', 'were dropped']];

export default [
  { id: 'estimator-misses', name: 'Two ways an estimator can miss', lesson: '14.1', rungs: [
    [1200, 60, (r) => {
      const t = int(r, 20, 90), [what, unit] = pick(r, WHAT), at = int(r, 0, 3), more = int(r, 4, 8), less = int(r, 0, 1), wide = int(r, 3, 5), tight = 1, [bA, bB, wA, wB] = [[more, less, tight, wide], [less, more, wide, tight], [more, less, wide, tight], [less, more, tight, wide]][at], s = pick(r, [-1, 1]);
      const A = shuffle(r, [-2, -1, 0, 1, 2]).map((v) => t + s * bA + v * wA), B = shuffle(r, [-2, -1, 0, 1, 2]).map((v) => t - s * bB + v * wB);
      return fixed(`The true mean ${what} is ${t} ${unit}. Two recipes for estimating it were tried in five simulated studies. How do they compare?`, ['A has more bias, B has more scatter', 'B has more bias, A has more scatter', 'A has more bias and more scatter', 'B has more bias and more scatter'], at, [
        `Bias is how far the centre is from the truth. A averages ${P(mean(A))} and B averages ${P(mean(B))}, against ${t}.`,
        `Scatter is how far the estimates are from their own centre. A runs from ${Math.min(...A)} to ${Math.max(...A)}, B from ${Math.min(...B)} to ${Math.max(...B)}.`,
        'In real life you see one row and not the truth, so neither fault shows in the data. Both are properties of the recipe.',
      ], table(['Study', 'Recipe A', 'Recipe B'], range(5, (i) => [i + 1, A[i], B[i]])));
    }],
    [1400, 70, (r) => {
      const rowsOf = range(4, () => [pick(r, [0, 0.5, 1, 1.5, 2, 2.5, 3, 4]), int(r, 1, 24) / 2]), [what, unit] = pick(r, WHAT), e = rowsOf.map(([b, v]) => b * b + v), best = e.indexOf(Math.min(...e)), s = asc(e), minB = Math.min(...rowsOf.map((x) => x[0])), minV = Math.min(...rowsOf.map((x) => x[1]));
      if (s[1] - s[0] < 0.4 || new Set(rowsOf.map(String)).size < 4 || (rowsOf[best][0] === minB && rowsOf[best][1] === minV)) return null;
      return fixed(`Four recipes for estimating a mean ${what} (${unit}) have been compared by simulation. Which has the smallest mean squared error?`, ['A', 'B', 'C', 'D'], best, [
        `Mean squared error is bias² plus variance: ${e.map((v, i) => `${'ABCD'[i]} ${P(rowsOf[i][0] ** 2)} + ${P(rowsOf[i][1])} = ${P(v)}`).join(', ')}.`,
        'Bias must be squared before the two are added, because variance is already in squared units.',
        'Neither the least biased nor the steadiest recipe wins automatically. What counts is the total.',
      ], table(['Recipe', 'Bias', 'Variance'], rowsOf.map(([b, v], i) => ['ABCD'[i], b, v])));
    }],
    [1650, 100, (r) => {
      const t = int(r, 10, 90), b = int(r, 1, 9) * pick(r, [-1, 1]), m = t + b, v = int(r, 2, 40), [what] = pick(r, WHAT);
      return order('Put the argument in order.', `An estimator $T$ of a mean ${what} has centre ${m} and variance ${v}. The truth is ${t}. Then its mean squared error is $${v} + ${b < 0 ? `(${b})` : b}^2 = ${v + b * b}$.`, [
        `Split the error at the centre: $T - ${t} = (T - ${m}) ${signed(b)}$.`,
        `Square both sides: $(T - ${t})^2 = (T - ${m})^2 ${signed(2 * b)}(T - ${m}) + ${b * b}$.`,
        'Take the average of each term over all possible samples.',
        `$T$ averages ${m}, so the middle term averages to 0.`,
        `The first term averages to the variance, ${v}, and the last is always ${b * b}. The total is ${v + b * b}.`,
      ], [
        'The split has to come first: it separates the part that changes from sample to sample from the part that never does.',
        'The middle term vanishes for any estimator, so mean squared error is always variance plus bias squared.',
      ]);
    }],
  ] },
  { id: 'divisor-choice', name: 'Unbiased is not always best', lesson: '14.10', rungs: [
    [1500, 70, (r) => {
      const n = int(r, 4, 30), ds = range(2 * n + 2, (i) => n - 1 + i), [a, b] = sample(r, ds, 2), f = (d) => ((n - 1) / d - 1) ** 2 + (2 * (n - 1)) / (d * d), up = b > a, rise = f(b) > f(a), [what] = pick(r, WHAT);
      if (Math.abs(f(b) - f(a)) < 0.04 * f(a) || (a < n + 1 && b > n + 1 && Math.abs(f(b) - f(a)) < 0.15 * f(a))) return null;
      const O = ['Bias² rises, variance falls, their total falls', 'Bias² rises, variance falls, their total rises', 'Bias² falls, variance rises, their total falls', 'Bias² falls, variance rises, their total rises'];
      return fixed(`The variance of a Normal ${what} is estimated from ${n} values by $SS/d$, where $SS$ is the sum of squared deviations from the sample mean. The divisor $d$ is changed from ${a} to ${b}. The least mean squared error is at $d = n + 1$. What happens?`, O, (up ? 0 : 2) + (rise ? 1 : 0), [
        `$SS$ averages $${n - 1}\\sigma^2$, so only $d = ${n - 1}$ is unbiased. A divisor further above ${n - 1} means more bias.`,
        `Dividing by a ${up ? 'larger' : 'smaller'} number ${up ? 'pulls all the estimates together' : 'spreads the estimates out'}: the variance goes like $1/d^2$.`,
        `The total is least at ${n + 1}. ${rise ? `Moving from ${a} to ${b} goes away from it, on balance` : `Moving from ${a} to ${b} comes closer, on balance`}: from ${P(f(a), 3)} to ${P(f(b), 3)} times $\\sigma^4$.`,
      ]);
    }],
    [1700, 110, (r) => {
      const n = int(r, 4, 40), v = int(r, 1, 20), d = pick(r, [n - 1, n, n + 1, n + 2, n + 3].slice(1)), bias = ((n - 1) / d - 1) * v, vr = (2 * (n - 1) * v * v) / (d * d), mse = bias ** 2 + vr;
      return nums(`${n} values come from a Normal population with variance ${v}. Their squared deviations from the sample mean have total $SS$, with mean $${n - 1} \\times ${v}$ and variance $2 \\times ${n - 1} \\times ${v}^2$. Find the bias and the mean squared error of $SS/${d}$ as an estimator of the variance (3 decimal places).`, [['Bias', bias, 0.0011], ['Mean squared error', mse, 0.0016]], [
        `Centre: $${n - 1} \\times ${v}/${d} = ${X(((n - 1) * v) / d)}$, so the bias is $${X(((n - 1) * v) / d)} - ${v} = ${X(bias)}$.`,
        `Dividing by ${d} divides the variance by $${d}^2$: $${2 * (n - 1) * v * v}/${d * d} = ${X(vr)}$.`,
        `Total: $${X(bias)}^2 + ${X(vr)} = ${X(mse)}$.`.replace('$-', '$(-').replace(/^(Total: \$\(-[\d.]+)\^2/, '$1)^2'),
        `The unbiased choice $SS/${n - 1}$ has mean squared error ${P((2 * v * v) / (n - 1))}, ${mse < (2 * v * v) / (n - 1) ? 'which is larger' : 'which is smaller'}. A little bias can buy a larger cut in variance.`,
      ]);
    }],
    [2100, 160, (r) => {
      const n = int(r, 3, 20), t = int(r, 5, 40), [thing, unit, what] = pick(r, [['A bus comes every $\\theta$ minutes, and you arrive at random times', 'minutes', 'waits'], ['A lift takes $\\theta$ seconds a round, and you call it at random times', 'seconds', 'waits'], ['A lamp flashes every $\\theta$ seconds, and you look up at random times', 'seconds', 'waits'], ['A pump switches on every $\\theta$ hours, and you visit at random times', 'hours', 'waits']]), c = (n + 2) / (n + 1), mse = (t * t) / (n + 1) ** 2;
      return nums(`${thing}, so ${what} are uniform on 0 to $\\theta$. From ${n} independent ${what}, the longest, $M$, has $E(M) = \\frac{${n}}{${n + 1}}\\theta$, $E(M^2) = \\frac{${n}}{${n + 2}}\\theta^2$. Which $c$ gives $cM$ the least mean squared error, and what is it if $\\theta$ is ${t} ${unit}? Give 3 decimal places.`, [['c', c, 0.0011], ['Least error', mse, Math.max(0.0011, 0.004 * mse)]], [
        `$E(cM - \\theta)^2 = \\theta^2\\left(\\frac{${n}}{${n + 2}}c^2 - \\frac{${2 * n}}{${n + 1}}c + 1\\right)$, a parabola in $c$.`,
        `Its lowest point is where $\\frac{${2 * n}}{${n + 2}}c = \\frac{${2 * n}}{${n + 1}}$, so $c = \\frac{${n + 2}}{${n + 1}} ${Math.abs(c - round(c, 4)) < 1e-9 ? '=' : '\\approx'} ${X(c, 4)}$.`,
        `Put it back: $\\theta^2\\left(1 - \\frac{${n} \\times ${n + 2}}{${n + 1}^2}\\right) = \\frac{\\theta^2}{${(n + 1) ** 2}}$, which is ${P(mse, 3)} for $\\theta = ${t}$.`,
        `The unbiased choice is $c = \\frac{${n + 1}}{${n}}$, with error $\\theta^2/${n * (n + 2)}$. Aiming a little low costs some bias and saves more in variance.`,
      ]);
    }],
  ] },
  { id: 'consistent-or-not', name: 'Does more data lead to the truth?', lesson: '14.6', rungs: [
    [1450, 60, (r) => {
      const a = int(r, 2, 40), k = int(r, 5, 50), c = int(r, 1, 9) / 10, [what, unit] = pick(r, WHAT), q = int(r, 5, 25), n0 = int(r, 60, 400);
      return verdict(r, `The mean ${what} $\\mu$ is estimated from $n$ independent values of a skewed population with finite variance. So far $n = ${n0}$. Which estimator is consistent, closing in on $\\mu$ as $n$ grows without limit?`, [
        [`$\\bar X + ${a}/n$`, true, `The bias of $\\bar X + ${a}/n$ shrinks to 0, and so does its variance. An estimator can be biased at every $n$ and still be consistent.`],
        [`The sum of the values divided by $n + ${a}$`, true, `Dividing by $n + ${a}$ multiplies $\\bar X$ by $n/(n + ${a})$, which tends to 1. Bias and variance both vanish.`],
        ['The mean of the second half of the values', true, 'Half of $n$ also grows without limit, so this mean settles too. It is only less precise than it could be.'],
        [`The sum of the values divided by ${n0 + a}, whatever $n$ is`, false, `The sum grows with $n$ and the divisor does not, so this grows without limit. Dividing by $n + ${a}$ would have worked.`],
        [`$\\bar X + ${a}n/(n + 1)$`, false, `Here the added part tends to ${a}, not to 0. The estimate settles ${a} ${unit} too high.`],
        [`The mean of the first ${k} values`, false, `With only the first ${k} values used, the variance stops falling. It is unbiased, but it never settles.`],
        [`$\\bar X + ${c}$`, false, `$\\bar X + ${c}$ settles down, but ${c} ${unit} away from $\\mu$. More data make it more certain of the wrong value.`],
        ['The first value alone', false, 'The first value is unbiased, but its scatter is the same however many others are collected.'],
        ['The sample median', false, 'In a skewed population the sample median closes in on the population median, which is not $\\mu$.'],
        [`The mean with the top ${q}% of values left out`, false, `Always leaving out the top ${q}% closes in on the mean of the rest of the population, which is below $\\mu$.`],
      ], { flip: 'Which estimator is not consistent, so that it does not close in on $\\mu$ as $n$ grows without limit?' });
    }],
    [1650, 80, (r) => {
      const va = int(r, 4, 40), vb = va + int(r, 4, 60), b = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5, 2]), cross = (vb - va) / (b * b), n1 = pick(r, [5, 10, 20, 50]), n2 = n1 * pick(r, [10, 20, 40, 100]), better = (n) => (va / n + b * b < vb / n ? 'A' : 'B'), one = better(n1), two = better(n2), at = one === 'A' ? (two === 'A' ? 0 : 2) : 1, [what] = pick(r, WHAT), e = (n) => [va / n + b * b, vb / n];
      const [A, B] = r() < 0.5 ? ['A', 'B'] : ['B', 'A'], swap = [1, 0, 3, 2]; // A stands for the biased one
      if (Math.abs(n1 - cross) < cross * 0.15 || Math.abs(n2 - cross) < cross * 0.15 || at !== [0, 1, 2, 2][int(r, 0, 3)]) return null;
      const lean = `${A} has bias ${b} at every $n$, and variance $${va}/n$.`, fair = `${B} is unbiased, with variance $${vb}/n$.`;
      return fixed(`Two estimators of a mean ${what} from $n$ values. ${A === 'A' ? `${lean} ${fair}` : `${fair} ${lean}`} Which has the smaller mean squared error at $n = ${n1}$, and which at $n = ${n2}$?`, ['A at both', 'B at both', `A at ${n1}, B at ${gb(n2)}`, `B at ${n1}, A at ${gb(n2)}`], A === 'A' ? at : swap[at], [
        `At ${n1}: ${A} has $${X(b * b)} + ${va}/${n1} = ${X(e(n1)[0], 3)}$, ${B} has $${vb}/${n1} = ${X(e(n1)[1], 3)}$.`,
        `At ${gb(n2)}: ${A} has ${P(e(n2)[0], 3)}, ${B} has ${P(e(n2)[1], 3)}.`,
        `They cross at $n = (${vb} - ${va})/${b}^2 = ${X(cross, 1)}$. Variance fades as data come in, bias of this kind does not. So a steady biased recipe can win with few data but never in the long run.`,
      ]);
    }],
  ] },
  { id: 'moments-or-likelihood', name: 'Matching the mean, or maximum likelihood', lesson: '14.7', rungs: [
    [1450, 80, (r) => {
      const n = int(r, 4, 6), top = int(r, 40, 200) / 10, x = range(n, () => round(top * (0.05 + 0.95 * r()), 1)), m = Math.max(...x), [w, u] = pick(r, RUNS);
      if (new Set(x).size < n) return null;
      return nums(`${w} is equally likely to be anything from 0 to an unknown limit $\\theta$. ${n} independent values (${u}) are ${list(x)}. Estimate $\\theta$ by matching the mean, by maximum likelihood, and by multiplying the maximum likelihood value by $(n+1)/n$. Give 2 decimal places.`, [['Matching the mean', 2 * mean(x), 0.0051], ['Maximum likelihood', m], ['Corrected', (m * (n + 1)) / n, 0.0051]], [
        `The population mean is $\\theta/2$. Setting it equal to $\\bar x = ${X(mean(x), 3)}$ gives ${P(2 * mean(x), 2)}.`,
        `The likelihood is $1/\\theta^{${n}}$ if $\\theta \\ge ${X(m)}$ and 0 below that. It falls as $\\theta$ grows, so it is largest at ${P(m)}.`,
        `The largest value seen is always below the limit, on average at $${n}\\theta/${n + 1}$. Multiplying by $${n + 1}/${n}$ undoes that bias: ${P((m * (n + 1)) / n, 2)}.`,
      ]);
    }],
    [1550, 70, (r) => {
      const n = int(r, 4, 5), [w, u] = pick(r, RUNS), make = (bad) => { const m = int(r, 60, 99) / 10, x = [m, ...range(n - 1, () => round(m * (bad ? 0.05 + 0.3 * r() : 0.35 + 0.6 * r()), 1))]; return shuffle(r, x); }, xs = [make(true), make(false), make(false), make(false)], imp = (x) => 2 * mean(x) < Math.max(...x) - 0.1, ok = (x) => 2 * mean(x) > Math.max(...x) + 0.1;
      if (!imp(xs[0]) || !xs.slice(1).every(ok) || xs.some((x) => new Set(x).size < n)) return null;
      const at = int(r, 0, 3), all = xs.slice(1); all.splice(at, 0, xs[0]);
      return fixed(`${w} (${u}) is uniform between 0 and an unknown limit. The limit is estimated as twice the sample mean. For which sample is that estimate impossible, given the sample itself?`, ['A', 'B', 'C', 'D'], at, [
        `Twice the mean of ${list(xs[0])} is ${P(2 * mean(xs[0]), 2)}, yet a value of ${P(Math.max(...xs[0]))} was seen. A limit below that is ruled out.`,
        'In the other samples twice the mean is above the largest value.',
        'Matching the mean looks at nothing else. The likelihood is zero for any limit below the largest value, so maximum likelihood cannot make this mistake.',
      ], table(['Sample', 'Values'], all.map((x, i) => ['ABCD'[i], list(x)])));
    }],
    [1650, 100, (r) => {
      const n = int(r, 3, 90), c = int(r, 1, 9), [w] = pick(r, RUNS), top = c === 1 ? '\\theta' : `${c}\\theta`, est = c === 1 ? '2\\bar X' : c === 2 ? '\\bar X' : `\\frac{2}{${c}}\\bar X`;
      return order('Put the argument in order.', `${w} is uniform from 0 to $${top}$. From ${n} independent values, $T = ${est}$ is an unbiased estimator of $\\theta$, with variance $\\theta^2/${3 * n}$.`, [
        `One value has mean $${top}/2$ and variance $${c === 1 ? '\\theta^2' : `${c * c}\\theta^2`}/12$.`,
        `The mean of ${n} independent values keeps that mean, and divides that variance by ${n}.`,
        `$T$ multiplies the sample mean by $${c === 1 ? '2' : c === 2 ? '1' : `2/${c}`}$, so its own mean is exactly $\\theta$ and its variance is multiplied by $${c === 1 ? '4' : c === 2 ? '1' : `4/${c * c}`}$.`,
        `That variance comes to $4\\theta^2/(12 \\times ${n}) = \\theta^2/${3 * n}$.`,
        `With no bias, the typical error of $T$ is therefore $\\theta/\\sqrt{${3 * n}}$.`,
      ], [
        'The facts about one value come first, then the mean of all of them, then the multiplier.',
        `The variance goes to zero as the sample grows and there is no bias, so $T$ is also consistent.`,
      ]);
    }],
    [1850, 120, (r) => {
      const q = pick(r, [0.5, 0.8, 1, 1.2, 1.5, 2, 2.4, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 7.5, 8, 9, 10]), [w] = pick(r, RUNS), g = (100 / q) ** 2, a = Math.ceil(g / 3 - 1e-9), b = Math.ceil(-1 + Math.sqrt(1 + g) - 1e-9), D = int(r, 2, 90) * 10, S = round((D * q) / 100, 3), u = RUNS.find((v) => v[0] === w)[1];
      return nums(`${w} is uniform from 0 to $\\theta$ ${u}. Take $\\theta$ to be about ${D}. From $n$ values, twice the mean has variance $\\theta^2/(3n)$, and the corrected maximum has variance $\\theta^2/(n(n+2))$. Both are unbiased. How many values does each need for a standard error of at most ${P(S)}?`, [['Twice the mean', a], ['Corrected maximum', b]], [
        `The error may be at most $${X(S)}/${D} = ${X(q / 100)}$ of $\\theta$, so the variance at most $${X(q / 100)}^2\\theta^2 = \\theta^2/${X(g, 2)}$.`,
        `Twice the mean: $3n \\ge ${X(g, 2)}$, so ${gb(a)}.`,
        `Corrected maximum: $n(n+2) \\ge ${X(g, 2)}$, so $(n+1)^2 \\ge ${X(g + 1, 2)}$ and $n = ${b}$.`,
        'The mean wastes data here: its error falls like $1/\\sqrt n$, while the maximum, which looks at the edge itself, improves like $1/n$.',
      ]);
    }],
  ] },
  { id: 'read-likelihood', name: 'Reading a likelihood', lesson: '14.11', rungs: [
    [1300, 70, (r) => {
      const n = int(r, 5, 20), k = int(r, 1, n - 1), [a0, b0] = sample(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], 2), la = loglik(k, n, a0), lb = loglik(k, n, b0), [a, b] = la > lb ? [a0, b0] : [b0, a0], f = Math.exp(Math.abs(la - lb)), [things, did] = pick(r, EVENTS), half = Math.exp(k * Math.abs(Math.log(a / b))), size = (p) => { const v = Math.exp(loglik(k, n, p)), e = Math.floor(Math.log10(v)); return v >= 0.001 ? `${sig(v, 3)}` : `${(v / 10 ** e).toFixed(2)} \\times 10^{${e}}`; };
      if (f < 1.3 || f > 900 || Math.abs(half / f - 1) < 0.1) return null;
      const say = (p, v) => `${p} fits better, by a factor of ${sig(v)}`;
      return square(r, `Of ${n} ${things}, ${k} ${did}. Compare the rates $p = ${a0}$ and $p = ${b0}$ by how probable each makes these results. Which is right?`, say, [a, [b]], [f, [half, Math.max(a, b) / Math.min(a, b)]], [
        `Each success contributes $p$ and each failure $1 - p$. For $p = ${a}$: $${a}^{${k}} \\times ${X(1 - a)}^{${n - k}} = ${size(a)}$.`,
        `For $p = ${b}$: $${b}^{${k}} \\times ${X(1 - b)}^{${n - k}} = ${size(b)}$. The ratio is ${sig(f)}.`,
        'Both numbers are small, and that means nothing by itself: any particular run of results is unlikely. Only the ratio compares the two rates.',
      ]);
    }],
    [1450, 60, (r) => {
      const n = pick(r, [10, 20, 25, 30, 40, 50]), k = int(r, 2, n - 2), ph = k / n, p0 = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), g = Math.exp(loglik(k, n, ph) - loglik(k, n, p0)), [things, did] = pick(r, EVENTS);
      if (Math.abs(ph - p0) < 0.04 || g > 5000) return null;
      return verdict(r, `${k} of ${n} ${things} ${did}. The likelihood $L(p)$ of the rate $p$ is ${sig(g)} times larger at ${P(ph, 3)} than at ${p0}. Which statement is correct?`, [
        [`These results are ${sig(g)} times more probable if the rate is ${P(ph, 3)} than if it is ${p0}`, true, 'The likelihood is the probability of the data, worked out for each candidate rate. A ratio of two values compares how well two rates predict what was seen.'],
        [`No other rate makes these results more probable than ${P(ph, 3)}`, true, `The likelihood of ${k} successes in ${n} peaks at the observed share, $${k}/${n}$.`],
        [`Nothing here says how plausible ${p0} was before the results came in`, true, 'The likelihood only looks at how well each rate predicts the results. Prior plausibility is a separate ingredient.'],
        [`The rate is ${sig(g)} times more likely to be ${P(ph, 3)} than ${p0}`, false, 'That is a statement about the probability of a rate. It needs a prior, which says how plausible each rate was beforehand.'],
        [`The rate is ${P(ph, 3)} with probability $L(${X(ph, 3)})$`, false, 'The value of $L$ is the probability of the results, not of the rate.'],
        ['The area under $L(p)$ from 0 to 1 is 1', false, 'As a function of $p$ the likelihood is not a probability density. Its area can be any number, and here it is tiny.'],
        [`With ten times the data at the same share, $L$ at its peak would be larger`, false, 'More results mean more factors below 1, so the peak value falls. What grows is the contrast between the peak and the other rates.'],
      ], { flip: true });
    }],
    [1600, 60, (r) => {
      const n = pick(r, [10, 15, 20, 20, 25, 30, 40]), sh = pick(r, [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9]), k = Math.round(n * sh), big = n * pick(r, [3, 4, 5, 6, 7, 8, 9, 10]), kb = Math.round(big * sh), [things, did] = pick(r, EVENTS), up = r() < 0.5, [N, K] = up ? [big, kb] : [n, k], [n2, k2] = up ? [n, k] : [big, kb], rel = (kk, nn, p) => Math.exp(loglik(kk, nn, p) - loglik(kk, nn, kk / nn)), at = sh < 0.5 ? round(sh + 0.15, 2) : round(sh - 0.15, 2);
      if (Math.abs(n * sh - k) > 1e-9) return null;
      return pickOf(r, `The curve shows the likelihood of a rate $p$, scaled so that its peak is 1. The data were the number of ${things} that ${did}. Which data gave this curve?`, `${K} of ${N}`, [`${k2} of ${n2}`, `${N - K} of ${N}`, `${n2 - k2} of ${n2}`], [
        `The peak is at the observed share, ${sh}. That leaves ${K} of ${N} and ${k2} of ${n2}.`,
        `The width settles it. At $p = ${at}$ the curve would be at ${P(rel(K, N, at), 2)} for ${K} of ${N}, and at ${P(rel(k2, n2, at), 2)} for ${k2} of ${n2}.`,
        'More data make a sharper hill, because more rates are contradicted by them.',
      ], plot([0, 1], [0, 1.1], [range(81, (i) => { const p = Math.min(0.999, Math.max(0.001, i / 80)); return [i / 80, round(rel(K, N, p), 5)]; })]));
    }],
  ] },
  { id: 'loss-is-noise', name: 'Every loss assumes a kind of noise', lesson: '14.4', rungs: [
    [1300, 50, (r) => {
      const [what, unit, things] = pick(r, WHAT), q = pick(r, [75, 80, 90, 95, 99]), k = int(r, 0, 4), [ev, did] = pick(r, EVENTS), n = int(r, 1, 90) * 100, pin = (t) => `Pinball loss at ${P(t)}`, S = 'Squared error', A = 'Absolute error', C = 'Cross-entropy', C2 = 'Poisson loss, $\\lambda - y\\ln\\lambda$';
      const [text, right, wrong, why] = [
        [`predict a ${what} that ${q}% of ${things} will stay under`, pin(q / 100), [pin((100 - q) / 100), S, A], `At level ${q / 100}, guessing too low costs ${P(q / (100 - q), 1)} times as much as guessing too high. That pushes the best guess up to the ${q}% point.`],
        [`predict the mean ${what}, with errors shaped like a bell curve`, S, [A, C, pin(0.9)], 'Minus the log of a bell curve is a squared distance, and the constant that minimises squared error is the mean.'],
        [`predict a typical ${what}, although a few ${things} are far above the rest`, A, [S, C, pin(0.99)], 'Absolute error belongs to noise with fat tails. Its best constant is the median, which a few wild values cannot drag.'],
        [`give the probability that a given ${ev.replace(/ies$/, 'ys').slice(0, -1)} ${did.replace(/^were /, 'was ')}`, C, [S, A, C2], 'A yes or no outcome is a coin with probability $\\hat p$. Minus the log of the probability given to what happened is the cross-entropy.'],
        [`predict how many rare, independent faults a server will log each hour`, C2, [C, A, pin(0.95)], 'Counts of rare independent events follow a Poisson distribution, and minus its log is $\\lambda - y\\ln\\lambda$ plus a constant.'],
      ][k];
      return pickOf(r, `A model is trained on ${gb(n)} past cases to ${text}. Which loss is made for that?`, right, wrong, [why, 'Choosing a loss is choosing a belief about the noise: the loss is minus the log of its probability.'], unit ? {} : {});
    }],
    [1400, 75, (r) => {
      const y = shuffle(r, [1, 1, 0, 0]), prod = (a) => a.reduce((p, v) => p * (v / 100), 1), right = (a) => a.filter((v) => v > 50).length, want = int(r, 0, 2);
      const sure = shuffle(r, [int(r, 80, 97), int(r, 80, 97), int(r, 80, 97), int(r, 1, 30)]), mild = shuffle(r, [int(r, 60, 80), int(r, 60, 80), int(r, 35, 48), int(r, 35, 70)]), [A, B] = want === 2 ? [mild, shuffle(r, mild)] : r() < 0.5 ? [sure, mild] : [mild, sure], pa = prod(A), pb = prod(B);
      if (A.includes(50) || B.includes(50) || (want === 2 ? A.filter((v, i) => v === B[i]).length > 1 : Math.max(pa, pb) < 1.5 * Math.min(pa, pb) || (pa > pb) !== (want === 0))) return null;
      return fixed('Two classifiers give each case a probability of being “yes”. Which has the lower total cross-entropy, the sum of $-\\ln$ of the probability given to what really happened?', ['A', 'B', 'Neither: they are equal'], want, [
        'A “yes” given 0.8 got probability 0.8. A “no” given 0.8 got only 0.2.',
        `A sum of logs is the log of a product, so multiply. A: ${A.map((v) => P(v / 100)).join(' × ')} = ${P(pa, 4)}. B: ${B.map((v) => P(v / 100)).join(' × ')} = ${P(pb, 4)}. The larger product has the smaller sum of $-\\ln$.`,
        want === 2 ? 'The four factors are the same in another order, so the losses are equal.' : right(A) === right(B) ? 'Both are on the right side of 0.5 equally often. What counts is how sure each was.' : (right(A) > right(B)) === (pa > pb) ? `${pa > pb ? 'A' : 'B'} is also on the right side of 0.5 more often. That need not go together.` : `${pa > pb ? 'B' : 'A'} is on the right side of 0.5 more often, but one confident mistake costs it more than all its good answers save.`,
      ], table(['Truth', 'A says', 'B says'], y.map((t, i) => [t ? 'yes' : 'no', ...[A, B].map((v) => P(t ? v[i] / 100 : 1 - v[i] / 100))])));
    }],
    [1500, 90, (r) => {
      const y = shuffle(r, [1, 1, 0, 0]), pr = () => pick(r, [int(r, 60, 97), int(r, 60, 97), int(r, 5, 45)]), A = y.map(pr), B = y.map(pr), L = (a) => -sum(a.map((v) => Math.log(v / 100))), right = (a) => a.filter((v) => v > 50).length, la = L(A), lb = L(B); if (Math.abs(la - lb) < 0.15 || A.concat(B).includes(50)) return null;
      return nums('Two classifiers give each case a probability of being “yes”. Find the total cross-entropy of each: the sum of $-\\ln$ of the probability it gave to what really happened (2 decimal places).', [['A', la, 0.0151], ['B', lb, 0.0151]], [
        'A “yes” given 0.8 got probability 0.8. A “no” given 0.8 got only 0.2.',
        `A gave what happened ${A.map((v) => P(v / 100)).join(', ')}. The sum of $-\\ln$ is ${P(la, 2)}.`, `B gave it ${B.map((v) => P(v / 100)).join(', ')}, which makes ${P(lb, 2)}.`,
        (la < lb) === (right(A) > right(B)) && right(A) !== right(B) ? `${la < lb ? 'A' : 'B'} has the smaller loss, and is on the right side of 0.5 more often as well. The two need not agree.` : `${la < lb ? 'A' : 'B'} has the smaller loss, though it is not on the right side of 0.5 more often. What counts is how sure each was, above all when wrong.`,
      ], table(['Truth', 'A says', 'B says'], y.map((t, i) => [t ? 'yes' : 'no', ...[A, B].map((v) => P(t ? v[i] / 100 : 1 - v[i] / 100))])));
    }],
    [1650, 100, (r) => {
      if (r() < 0.34) { const n = int(r, 5, 900), [things, did] = pick(r, EVENTS); return order('Put the argument in order.', `For each of ${gb(n)} ${things} a model gives a probability $\\hat p_i$ that it ${did.replace(/^were /, 'was ')}. The truth is $y_i = 1$ for yes and 0 for no, and the cases are independent. The most likely model is the one with the least total cross-entropy.`, [
        'One case has probability $\\hat p_i$ if $y_i = 1$ and $1 - \\hat p_i$ if $y_i = 0$. In one formula: $\\hat p_i^{y_i}(1 - \\hat p_i)^{1 - y_i}$.',
        `The cases are independent, so the likelihood is the product of the ${gb(n)} probabilities.`,
        'Take minus the logarithm: the product becomes a sum, and the largest likelihood becomes the smallest sum.',
        'Each term is $-y_i\\ln\\hat p_i - (1 - y_i)\\ln(1 - \\hat p_i)$, as the powers come down in front.',
        'That is the cross-entropy of one case, so the sum is the total cross-entropy.',
      ], ['Probability of one, product over all, log, look at one term, give it its name. The same steps turn a bell curve into squared error.', 'For a yes the term is just $-\\ln\\hat p_i$, for a no $-\\ln(1 - \\hat p_i)$: minus the log of the probability given to what happened.']); }
      const n = int(r, 5, 400), lap = r() < 0.5, s = int(r, 1, 30), [what, unit] = pick(r, WHAT), D = lap ? `$\\frac{1}{${2 * s}} e^{-|e|/${s}}$` : `$\\frac{1}{${s}\\sqrt{2\\pi}} e^{-e^2/${2 * s * s}}$`;
      return order('Put the argument in order.', `${n} independent readings of ${what} (${unit}) are fitted by a curve, with errors $e_i$ of density ${D}. The most likely curve is the one with the least ${lap ? 'sum of absolute errors' : 'sum of squared errors'}.`, [
        `One reading with error $e_i$ has probability density ${D.replaceAll('e^2', 'e_i^2').replaceAll('|e|', '|e_i|')}.`,
        `The readings are independent, so the likelihood is the product of the ${n} densities.`,
        'Take minus the logarithm: the product becomes a sum, and the largest likelihood becomes the smallest sum.',
        `Each term is a constant plus $${lap ? `|e_i|/${s}` : `e_i^2/${2 * s * s}`}$.`,
        `The constants and the factor do not depend on the curve, so only $${lap ? '\\sum |e_i|' : '\\sum e_i^2'}$ is left to minimise.`,
      ], [
        'Density of one, product over all, log, look at one term, drop what does not matter. The same five steps turn any noise model into its loss.',
        lap ? 'Swap this density for a bell curve and squared errors come out instead.' : 'Swap the bell curve for a sharper peak with fatter tails and absolute errors come out instead.',
      ]);
    }],
    [1750, 100, (r) => {
      const n = pick(r, [7, 9, 11]), x = asc(sample(r, range(60, (i) => i + 5), n)), t = pick(r, [0.2, 0.25, 0.3, 0.7, 0.75, 0.8, 0.9]), i = Math.ceil(n * t - 1e-9) - 1, [what, unit] = pick(r, WHAT), cost = (c) => sum(x.map((v) => (v >= c ? t * (v - c) : (1 - t) * (c - v)))), opts = [x[i], x[n - 1 - i], x[(n - 1) / 2], x[t > 0.5 ? n - 1 : 0], x[t > 0.5 ? i - 1 : i + 1]];
      if (Math.abs(n * t - Math.round(n * t)) < 1e-9) return null;
      return pickOf(r, `One number $c$ must stand for these values of ${what} (${unit}): ${list(x)}. Each value above $c$ costs ${t} per unit of distance, each value below costs ${P(1 - t)} per unit. Which $c$ costs least in total?`, String(x[i]), [...new Set(opts.slice(1).filter((v) => v !== x[i]))].map(String), [
        `Move $c$ up by one: every value above saves ${t}, every value below costs ${P(1 - t)} more. It pays as long as the share below is under ${t}.`,
        `$${t} \\times ${n} = ${X(t * n, 2)}$, so stop at the ${i + 1}${['st', 'nd', 'rd'][i] ?? 'th'} smallest, ${x[i]}. It costs ${P(cost(x[i]), 2)}.`,
        `This is the pinball loss, and its best constant is the ${P(100 * t)}% point of the data. With equal costs it would be the median.`,
      ]);
    }],
    [1800, 90, (r) => {
      const [e, s] = pick(r, EVEN), sh = shuffle(r, e), [what, unit] = pick(r, WHAT), f = (v) => Math.log(v) + (s * s) / (2 * v * v), low = [mean(e), s / 2, Math.min(...e)].filter((v) => Number.isInteger(v) && v < s && v > 1), off = low.length && r() < 0.6 ? low : [Math.max(...e), 2 * s];
      return square(r, `A model of ${what} states a Normal error SD $\\sigma$ along with its predictions. Per case it pays $\\ln\\sigma + e^2/(2\\sigma^2)$, where $e$ is the error. Its errors on four cases are ${list(sh)} ${unit}. Which single $\\sigma$ gives the lowest total?`, (v, k) => P(v ** k, 2), [s, off], [1, [2]], [
        `The slope in $\\sigma$ is $4/\\sigma - ${4 * s * s}/\\sigma^3$, which is zero at $\\sigma^2 = ${4 * s * s}/4 = ${s * s}$.`,
        `So $\\sigma = ${s}$, the root of the mean squared error. The average cost there is ${P(f(s), 3)}.`,
        'Claiming a small $\\sigma$ makes each error very expensive. Claiming a large one pays through $\\ln\\sigma$. The loss is lowest when the model is honest about how wrong it is.',
      ]);
    }],
  ] },
  { id: 'normal-likelihood', name: 'Maximum likelihood for a bell curve', lesson: '14.8', rungs: [
    [1300, 80, (r) => {
      const n = int(r, 4, 6), x = range(n, () => int(r, 1, 30)), m = mean(x), S = ss(x), [what, unit] = pick(r, WHAT);
      if (!Number.isInteger(m) || S === 0) return null;
      return nums(`${cap(what)} (${unit}) is modelled as Normal with unknown mean and variance. The data are ${list(x)}. Find the maximum likelihood estimate of the variance, and the sample variance $s^2$ (2 decimal places).`, [['Maximum likelihood', S / n, 0.0051], ['Sample variance', S / (n - 1), 0.0051]], [
        `Mean ${P(m)}. The squared deviations sum to ${P(S)}.`,
        `Maximum likelihood divides by ${n}: ${P(S / n, 2)}. The sample variance divides by ${n - 1}: ${P(S / (n - 1), 2)}.`,
        'Maximum likelihood treats the sample mean as if it were the true one. The sample mean sits as close to the data as possible, so the deviations are a little too small, and dividing by $n$ does not make up for it.',
      ]);
    }],
    [1650, 100, (r) => {
      const n = int(r, 4, 60), S = n * int(r, 2, 40), [what] = pick(r, WHAT);
      return order('Put the derivation in order.', `${n} independent Normal values of ${what} have squared deviations from their mean summing to ${S}. The variance $v$ that makes them most likely is ${S / n}.`, [
        'Whatever $v$ is, the likelihood is largest when the centre $\\mu$ is the sample mean, which makes the sum of squares least.',
        `With that centre, the log-likelihood is $-\\frac{${n}}{2}\\ln v - \\frac{${S}}{2v}$ plus a constant.`,
        `Its slope in $v$ is $-\\frac{${n}}{2v} + \\frac{${S}}{2v^2}$.`,
        `Set the slope to zero and multiply by $2v^2$: $${n}v = ${S}$.`,
        `So $v = ${S}/${n} = ${S / n}$. The slope is positive below it and negative above, so this is the peak.`,
      ], [
        'The centre goes first because its best value does not depend on $v$. After that there is one unknown left.',
        `The divisor is ${n}, not ${n - 1}. Maximum likelihood is not designed to be unbiased.`,
      ]);
    }],
    [1800, 100, (r) => {
      const n = int(r, 4, 12), k = range(n, () => int(r, 0, 9)), T = sum(k), [w, u] = pick(r, [['faults', 'hours'], ['calls', 'minutes'], ['flaws', 'metres of cable'], ['goals', 'matches'], ['visits', 'days'], ['typos', 'pages']]);
      if (T < 4 || T % n === 0) return null;
      return flawed(r, 'Which line is the first that is wrong? If every line is sound, say so.', `Counts of ${w} in ${n} ${u} are ${list(k)}, modelled as independent Poisson with rate $\\lambda$. Find the maximum likelihood estimate and its standard error.`, [
        [`Each count $k$ has probability $e^{-\\lambda}\\lambda^{k}/k!$, and the ${n} probabilities multiply.`, `Each count $k$ has probability $e^{-\\lambda}\\lambda^{k}/k!$, and the ${n} probabilities add.`, 'The counts are independent and all of them happened, so their probabilities multiply.'],
        [`The counts sum to ${T}, so the log-likelihood is $${T}\\ln\\lambda - ${n}\\lambda$ plus a constant.`, [`The counts sum to ${T}, so the log-likelihood is $${T}\\ln\\lambda - \\lambda$ plus a constant.`, `The counts sum to ${T}, so the log-likelihood is $${n}\\ln\\lambda - ${T}\\lambda$ plus a constant.`], [`Each of the ${n} counts brings its own $-\\lambda$.`, 'Each count multiplies $\\ln\\lambda$. The number of counts multiplies $-\\lambda$.']],
        [`Its slope $${T}/\\lambda - ${n}$ is zero at $\\hat\\lambda = ${T}/${n} = ${X(T / n, 3)}$.`, [`Its slope $${T}/\\lambda - ${n}$ is zero at $\\hat\\lambda = ${n}/${T} = ${X(n / T, 3)}$.`, `Its slope $${T}/\\lambda - ${n}$ is zero at $\\hat\\lambda = ${T}/${n - 1} = ${X(T / (n - 1), 3)}$.`], ['The equation was solved upside down. The estimate is the mean count.', `Put it into the slope and it isn’t zero. A divisor of ${n - 1} belongs to a variance, not here.`]],
        [`Its second derivative there is $-${T}/\\hat\\lambda^2 = ${X(-T / (T / n) ** 2, 3)}$, so the information is ${P(T / (T / n) ** 2, 3)}.`, `Its second derivative there is $-${T}/\\hat\\lambda = -${n}$, so the information is ${n}.`, 'Differentiating $1/\\lambda$ gives $-1/\\lambda^2$, not $-1/\\lambda$.'],
        [`The standard error is $1/\\sqrt{${X(T / (T / n) ** 2, 3)}} = ${X(Math.sqrt(T) / n, 3)}$.`, [`The standard error is $1/${X(T / (T / n) ** 2, 3)} = ${X(((T / n) ** 2) / T, 3)}$.`, `The standard error is $\\sqrt{${X(T / (T / n) ** 2, 3)}} = ${X(Math.sqrt(T / (T / n) ** 2), 3)}$.`], ['One over the information is the variance. The standard error is its square root.', 'More information must mean a smaller error, so the square root belongs under a 1.']],
      ], ['Counts cannot have a rate that is not a whole number.', 'The constant $\\ln k!$ must be kept, because it moves the peak.']);
    }],
  ] },
  { id: 'curvature', name: 'A sharp hill means a small error', lesson: '14.3', rungs: [
    [1450, 90, (r) => {
      if (r() < 0.5) { const n = int(r, 8, 90), k = int(r, 2, n - 2), p = k / n, [things, did] = pick(r, EVENTS); return nums(`${k} of ${n} ${things} ${did}. The log-likelihood of the rate has curvature $n/(\\hat p(1 - \\hat p))$ at its peak. Find the maximum likelihood estimate and its standard error, one over the root of the curvature (3 decimal places).`, [['Estimate', p, 0.0006], ['Standard error', Math.sqrt((p * (1 - p)) / n), 0.0006]], [`The peak is at the observed share: $${k}/${n} = ${X(p, 3)}$.`, `Curvature: $${n}/\\left(\\frac{${k}}{${n}} \\times \\frac{${n - k}}{${n}}\\right) \\approx ${X(n / (p * (1 - p)), 1)}$. Standard error: $1/\\sqrt{${X(n / (p * (1 - p)), 1)}} \\approx ${X(Math.sqrt((p * (1 - p)) / n), 3)}$.`, 'This is the familiar $\\sqrt{\\hat p(1-\\hat p)/n}$, now read off the shape of a hill. Software does the same for models with no formula of their own.']); }
      const n = int(r, 4, 7), k = range(n, () => int(r, 0, 12)), l = mean(k), w = pick(r, ['incidents', 'faults', 'visits', 'goals', 'calls', 'typos']), u = pick(r, ['days', 'weeks', 'shifts']); if (l < 1) return null;
      return nums(`Counts of ${w} over ${n} ${u} are ${list(k)}, modelled as Poisson with rate $\\lambda$. The log-likelihood has curvature $n/\\hat\\lambda$ at its peak. Find the maximum likelihood estimate and its standard error, one over the root of the curvature (3 decimal places).`, [['Estimate', l, 0.0006], ['Standard error', Math.sqrt(l / n), 0.0006]], [`The peak is at the mean count: $${sum(k)}/${n} = ${X(l, 3)}$.`, `Curvature: $${n}/${X(l, 3)} = ${X(n / l, 3)}$. Standard error: $1/\\sqrt{${X(n / l, 3)}} = ${X(Math.sqrt(l / n), 3)}$.`, 'A sharp hill leaves few plausible rates near the top, so its error is small.']);
    }],
    [1550, 60, (r) => {
      const J = int(r, 4, 90), k = pick(r, [4, 9, 16, 25, 100]), q = Math.sqrt(k), w = (3.92 / Math.sqrt(J)), [what] = pick(r, WHAT), S = (j, x) => `Curvature ${gb(j)}, width ${sig(x)}`;
      return pickOf(r, `A parameter of a model for ${what} has a log-likelihood with curvature ${J} at the peak, and a 95% interval of width ${sig(w)}. The study is repeated with ${k} times the data, and the new data have the same pattern. What are the new curvature and width?`, S(J * k, w / q), [S(J * k, w / k), S(J * q, w / q), S(J * q, w / k), S(J, w / q)], [
        `Log-likelihoods of independent data add, so the hill becomes ${k} times as tall and ${k} times as curved: ${gb(J * k)}.`,
        `The standard error is one over the root of the curvature, so it falls by $\\sqrt{${k}} = ${q}$, and the width with it: ${sig(w / q)}.`,
        'Information grows in step with the data. Precision grows only with its square root.',
      ]);
    }],
    [1800, 100, (r) => {
      const se = int(r, 5, 80) / 10, h = round(se * (0.1 + 0.3 * r()), 2), t = int(r, 30, 200), drop = round((h * h) / (2 * se * se), 4), l0 = -int(r, 200, 900) / 10, [what, unit] = pick(r, WHAT), ans = h / Math.sqrt(2 * drop);
      if (drop < 0.004) return null;
      return num(`Software fits a mean ${what} by maximum likelihood. The log-likelihood is ${P(l0, 4)} at its peak, $\\theta = ${t}$, and ${P(l0 - drop, 4)} at both $\\theta = ${X(t - h)}$ and $\\theta = ${X(t + h)}$. Estimate the standard error of the estimate, in ${unit} (2 significant figures are enough).`, ans, [
        `Near the peak the hill is a parabola, $\\ell = ${X(l0)} - \\frac12 J(\\theta - ${t})^2$, where $J$ is the curvature.`,
        `A step of ${P(h)} loses ${P(drop, 4)}, so $J = 2 \\times ${X(drop, 4)}/${X(h)}^2 = ${X((2 * drop) / (h * h), 5)}$.`,
        `The standard error is $1/\\sqrt J = ${X(ans, 3)}$.`,
        'This is what a fitting routine does for every coefficient: step a little, see how much the fit suffers, and turn that into an error.',
      ], { near: ans * 0.04 });
    }],
  ] },
  { id: 'likelihood-ratio', name: 'How far down the hill?', lesson: '14.12', rungs: [
    [1550, 70, (r) => {
      const n = int(r, 10, 80), k = int(r, 2, n - 2), top = loglik(k, n, k / n), [things, did] = pick(r, EVENTS), all = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], i0 = Math.min(3, Math.max(0, Math.round((k / n) * 10) - 4)), c = all.slice(i0, i0 + 6), d = c.map((p) => top - loglik(k, n, p)), keep = c.filter((_, i) => d[i] <= 1.92), say = (s) => s.join(', ');
      if (keep.length < 1 || keep.length > 5 || d.some((v) => Math.abs(v - 1.92) < 0.03 || Math.abs(v - 3.84) < 0.03)) return null;
      return pickOf(r, `${k} of ${n} ${things} ${did}. The log-likelihood peaks at ${P(top, 2)}. A rate is in the 95% likelihood interval if twice the drop from the peak is at most 3.84. Which rates in the table are in it?`, say(keep), [say(c.filter((_, i) => d[i] <= 3.84)), say(c.filter((_, i) => d[i] <= 1)), say(keep.slice(1)), say(keep.slice(0, -1)), say(c.filter((p) => !keep.includes(p)))].filter((x) => x), [
        `Twice the drop at most 3.84 means a drop of at most 1.92, so a log-likelihood of at least ${P(top - 1.92, 2)}.`,
        `That leaves ${say(keep)}.`,
        'The interval is the set of rates that a 5% likelihood-ratio test would not reject. It follows the shape of the hill, so it need not be symmetric.',
      ], table(['Rate', 'Log-likelihood'], c.map((p, i) => [p, P(top - d[i], 2)])));
    }],
    [1700, 100, (r) => {
      const n = pick(r, [20, 25, 40, 50, 60, 80, 100, 120, 150, 200]), k = int(r, Math.ceil(n * 0.15), Math.floor(n * 0.85)), p0 = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), p = k / n, a = Math.log(p / p0), b = Math.log((1 - p) / (1 - p0)), L = 2 * (k * a + (n - k) * b), rej = L > 3.84, [things, did] = pick(r, EVENTS), S = (v, y) => `${P(v, 2)}, ${y ? 'reject' : 'do not reject'}`;
      if (L < 0.6 || L > 14 || Math.abs(L - 3.84) < 0.2) return null;
      return pickOf(r, `${k} of ${n} ${things} ${did}. Test $H_0: p = ${p0}$ by the likelihood ratio $\\Lambda = 2[\\ell(\\hat p) - \\ell(${p0})]$ and the 5% cut-off 3.84. Use $\\ln(\\hat p/${p0}) = ${X(a, 4)}$ and $\\ln\\frac{1 - \\hat p}{${X(1 - p0)}} = ${X(b, 4)}$. What are $\\Lambda$ and the verdict?`, S(L, rej), [S(L / 2, L / 2 > 3.84), S(L, !rej), S(2 * L, 2 * L > 3.84), S(2 * Math.abs(k * a - (n - k) * b), true)], [
        `$\\ell(\\hat p) - \\ell(${p0}) = ${k} \\times ${a < 0 ? `(${X(a, 4)})` : X(a, 4)} + ${n - k} \\times ${b < 0 ? `(${X(b, 4)})` : X(b, 4)} \\approx ${X(L / 2, 2)}$.`,
        `Doubled: ${P(L, 2)}, which is ${rej ? 'above' : 'below'} 3.84, so ${rej ? `${p0} is rejected` : `${p0} is not rejected`}.`,
        'If the tested rate is true, twice the drop follows a chi-square with 1 degree of freedom, which passes 3.84 only 5% of the time. Programs print such a doubled drop as the “deviance”.',
      ]);
    }],
    [1950, 110, (r) => {
      const n = int(r, 8, 300), lv = pick(r, [[90, 2.706], [95, 3.841], [99, 6.635]]), u = 100 * (1 - Math.exp(-lv[1] / 2 / n)), [things, did] = pick(r, [['phones', 'failed'], ['transfers', 'were lost'], ['patients', 'reacted badly'], ['welds', 'cracked'], ['flights', 'were cancelled'], ['parcels', 'were damaged']]);
      return num(`None of ${n} ${things} ${did}. The estimated rate is 0, and the usual standard error is 0 too. The ${lv[0]}% likelihood interval keeps every rate $p$ with $2[\\ell(0) - \\ell(p)] \\le ${lv[1]}$. What is its upper end, as a percentage to 2 decimal places?`, u, [
        `With no events the likelihood is $(1 - p)^{${n}}$, so $\\ell(p) = ${n}\\ln(1 - p)$ and $\\ell(0) = 0$.`,
        `The condition is $-${2 * n}\\ln(1 - p) \\le ${lv[1]}$, so $1 - p \\ge e^{-${lv[1]}/${2 * n}}$.`,
        `Upper end: $1 - e^{-${X(lv[1] / 2 / n, 6)}} \\approx ${X(u / 100, 5)}$, that is ${P(u, 2)}%.`,
        'The parabola picture fails at the edge of the range, where the hill has no flat top. The likelihood itself still gives a sensible answer.',
      ], { near: Math.max(0.0051, u * 0.004), unit: '%' });
    }],
  ] },
  { id: 'posterior-by-hand', name: 'Prior times likelihood', lesson: '14.2', rungs: [
    [1350, 90, (r) => {
      const ps = asc(sample(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], 3)), w = pick(r, [[0.5, 0.3, 0.2], [0.2, 0.5, 0.3], [0.6, 0.3, 0.1], [0.25, 0.5, 0.25], [0.1, 0.3, 0.6], [0.4, 0.4, 0.2]]), n = int(r, 2, 5), k = int(r, 0, n), L = ps.map((p) => p ** k * (1 - p) ** (n - k)), J = L.map((l, i) => l * w[i]), T = sum(J), post = J.map((j) => j / T), i = int(r, 0, 2), [things, did] = pick(r, EVENTS);
      if (post[i] < 0.05) return null;
      return pickOf(r, `A success rate is one of three values, with the beliefs shown. Then ${k} of ${n} ${things} ${did}. What is the new probability that the rate is ${ps[i]}?`, P(post[i], 3), [P(L[i] / sum(L), 3), P(w[i], 3), P(J[i] * choose(n, k), 3), P(J[(i + 1) % 3] / T, 3)], [
        `Prior times likelihood for each: ${ps.map((p, j) => `$${w[j]} \\times ${p}^{${k}} \\times ${X(1 - p)}^{${n - k}} = ${sig(J[j])}$`).join(', ')}.`,
        `They sum to ${sig(T)}. Dividing makes them add up to 1.`,
        `For ${ps[i]}: ${sig(J[i])} / ${sig(T)} ≈ ${P(post[i], 3)}, up or down from ${w[i]} according to how well that rate predicted the results.`,
      ], table(['Rate', 'Belief before'], ps.map((p, j) => [p, w[j]])));
    }],
    [1450, 60, (r) => {
      const a = int(r, 1, 12), b = int(r, 1, 12), n1 = int(r, 5, 30), k1 = int(r, 1, n1 - 1), n2 = int(r, 5, 30), k2 = int(r, 1, n2 - 1), B = (u, v) => `$\\text{Beta}(${u}, ${v})$`, [things, did] = pick(r, EVENTS), A = a + k1 + k2, C = b + n1 + n2 - k1 - k2;
      return pickOf(r, `The belief about a rate starts as ${B(a, b)}. On Monday ${k1} of ${n1} ${things} ${did}, on Tuesday ${k2} of ${n2}. What is the belief on Tuesday night?`, B(A, C), [B(a + k1 + k2, b + n1 + n2), B(a + k2, b + n2 - k2), B(1 + k1 + k2, 1 + n1 + n2 - k1 - k2), B(2 * a + k1 + k2, 2 * b + n1 + n2 - k1 - k2)], [
        `Successes are added to the first number, failures to the second. After Monday: ${B(a + k1, b + n1 - k1)}.`,
        `That is the prior for Tuesday: ${B(A, C)}.`,
        `One batch of ${k1 + k2} out of ${n1 + n2} gives the same. The order and the grouping of the data do not matter.`,
      ]);
    }],
    [1650, 90, (r) => {
      const a = int(r, 2, 15), b = int(r, 2, 15), n = int(r, 6, 40), k = int(r, 1, n - 1), [things, did] = pick(r, EVENTS);
      return order('Put the argument in order.', `A rate $p$ has prior $\\text{Beta}(${a}, ${b})$, and ${k} of ${n} ${things} ${did}. The posterior is $\\text{Beta}(${a + k}, ${b + n - k})$.`, [
        `By Bayes' rule the posterior is proportional to prior times likelihood.`,
        `Fill in these two factors. The prior is proportional to $p^{${a - 1}}(1-p)^{${b - 1}}$, the likelihood to $p^{${k}}(1-p)^{${n - k}}$.`,
        `Multiply, adding the powers: $p^{${a + k - 1}}(1-p)^{${b + n - k - 1}}$.`,
        `Up to a constant this is the density of $\\text{Beta}(${a + k}, ${b + n - k})$.`,
        'Both densities have area 1, so the constants must agree too.',
      ], [
        'Constants can be ignored until the last line, because an area of 1 fixes them. That is what makes the calculation short.',
        'A prior that keeps its family after the update is called conjugate.',
      ]);
    }],
  ] },
  { id: 'prior-weight', name: 'How much a prior weighs', lesson: '14.13', rungs: [
    [1400, 70, (r) => {
      const s = int(r, 1, 3), c = int(r, 8, 60), n = pick(r, [10, 20, 40, 100, 200, 400, 1000]), k = Math.round(n * (0.1 + 0.8 * r())), m = pick(r, [0.5, 0.5, 0.25, 0.2]), A = Math.round(c * m), B = c - A, [things, did] = pick(r, EVENTS), u = (s + k) / (2 * s + n), w = (A + k) / (c + n);
      if (Math.abs(k / n - 0.5) < 0.05) return null;
      return nums(`One analyst starts from $\\text{Beta}(${s}, ${s})$, another from $\\text{Beta}(${A}, ${B})$. Then ${k} of ${gb(n)} ${things} ${did}. Find the two posterior means, to 3 decimal places.`, [['First', u, 0.0006], ['Second', w, 0.0006]], [
        `First: $(${s} + ${k})/(${2 * s} + ${n}) = ${X(u, 3)}$. Second: $(${A} + ${k})/(${c} + ${n}) = ${X(w, 3)}$.`,
        `A prior counts like imaginary trials: ${2 * s} of them against ${c}, next to ${gb(n)} real ones.`,
        Math.abs(u - w) < 0.02 ? 'With this many real trials the two nearly agree. Reasonable priors are swamped by enough data.' : 'With only this many real trials the prior still shows. That is a reason to state it, and to try more than one.',
      ]);
    }],
    [1550, 60, (r) => {
      const n = pick(r, [10, 15, 20, 25]), k = Math.round(n * pick(r, [0.2, 0.3, 0.7, 0.8])), h = pick(r, [6, 8, 10, 12, 15]), [things, did] = pick(r, EVENTS), curves = [[h + k, h + n - k], [1 + k, 1 + n - k], [h, h], [h + n - k, h + k]], names = shuffle(r, ['A', 'B', 'C', 'D']), top = Math.max(...curves.map(([a, b]) => Math.max(...range(61, (i) => beta(i / 60, a, b))))), at = (i) => { const [a, b] = curves[i], x = (a - 1) / (a + b - 2); return [round(x, 3), round(beta(x, a, b), 3), names[i]]; };
      return fixed(`The prior for a rate is $\\text{Beta}(${h}, ${h})$. Then ${k} of ${n} ${things} ${did}. Which curve is the posterior?`, ['A', 'B', 'C', 'D'], 'ABCD'.indexOf(names[0]), [
        `The posterior is $\\text{Beta}(${h + k}, ${h + n - k})$, with its peak at $${h + k - 1}/${2 * h + n - 2} = ${X((h + k - 1) / (2 * h + n - 2), 2)}$.`,
        `That lies between the prior's peak, 0.5 (curve ${names[2]}), and the share seen, ${P(k / n, 2)} (curve ${names[1]}, what a flat prior would give).`,
        'It is also narrower than either: belief and data have been pooled, and together they say more.',
      ], plot([0, 1], [0, round(top * 1.15, 2)], curves.map(([a, b]) => range(61, (i) => [i / 60, round(beta(i / 60, a, b), 4)])), curves.map((_, i) => at(i))));
    }],
    [1800, 100, (r) => {
      const S = int(r, 5, 60) * 2, m0 = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6]), q = pick(r, [0.1, 0.3, 0.45, 0.7, 0.8, 0.9]), d = pick(r, [0.01, 0.02, 0.03, 0.05]), g = Math.abs(m0 - q), n = Math.ceil(S * (g / d - 1) - 1e-9), a = round(S * m0, 2), [things, did] = pick(r, EVENTS);
      if (g < 0.08 || !Number.isInteger(a)) return null;
      return num(`A stubborn analyst starts from $\\text{Beta}(${a}, ${S - a})$. In truth ${P(100 * q)}% of ${things} ${did.replace(/^were /, 'are ')}, and suppose the data show exactly that share. After how many ${things} is the posterior mean first within ${d} of ${q}?`.replace(/% of (\w+) (?!are )/, '% of the $1 '), n, [
        `The prior mean is ${m0}, and the prior weighs as much as ${S} observations.`,
        `After $n$ observations the posterior mean is off by $${S} \\times ${X(g)}/(${S} + n)$: the prior's error, diluted.`,
        `Setting that to at most ${d}: $${S} + n \\ge ${X((S * g) / d)}$, so $n = ${n}$.`,
        'Any prior that gives every rate some weight is overruled in the end. How long that takes is the measure of how strong it was.',
      ]);
    }],
  ] },
  { id: 'credible-or-confident', name: 'Credible or confidence interval', lesson: '14.14', rungs: [
    [1450, 60, (r) => {
      const [things, did] = pick(r, EVENTS), n = int(r, 3, 60) * 10, k = int(r, Math.ceil(n * 0.2), Math.floor(n * 0.8)), p = k / n, h = 1.96 * Math.sqrt((p * (1 - p)) / n), lo = P(p - h, 2), hi = P(p + h, 2);
      return verdict(r, `${k} of ${n} ${things} ${did}. One report gives a 95% confidence interval for the rate, another a 95% credible interval from a stated prior. Both come out at ${lo} to ${hi}. Which reading is correct?`, [
        [`Credible: given the prior and the model, the rate is in ${lo} to ${hi} with probability 95%`, true, 'A credible interval holds 95% of the posterior probability. The probability describes what is known about the rate, and it rests on the prior.'],
        ['Confidence: intervals made this way catch the true rate in about 95% of studies', true, 'For a confidence interval the probability belongs to the method, over many repeated studies.'],
        ['Credible: with another prior the interval would come out differently', true, 'The posterior is the prior reshaped by the data, so the prior always has a say. With much data it is a small one.'],
        [`Confidence: the rate is in ${lo} to ${hi} with probability 95%`, false, 'The confidence method treats the rate as fixed. This one interval either holds it or not, and no prior was stated to give a probability.'],
        [`Credible: 95% of ${things} have a rate between ${lo} and ${hi}`, false, 'Both intervals are about one unknown rate, not about how single cases vary.'],
        ['Since the numbers agree, the two intervals mean the same', false, 'With enough data and a weak prior the numbers often agree. What may be said about them still differs.'],
        ['The credible interval needs no assumptions, as it uses only the data', false, 'It uses a prior and a model. Another prior gives another interval.'],
      ], { flip: true });
    }],
    [1550, 80, (r) => {
      const c = range(4, () => { const s = pick(r, [2, 4, 10, 20, 40]), n = pick(r, [10, 20, 50, 100, 1000]), k = Math.round(n * pick(r, [0.1, 0.2, 0.3, 0.7, 0.8, 0.9])); return [s, k, n]; }), gap = c.map(([s, k, n]) => Math.abs((s / 2 + k) / (s + n) - k / n)), o = asc(gap), best = gap.indexOf(o[3]), [things, did] = pick(r, EVENTS);
      if (o[3] < o[2] * 1.35 || new Set(c.map(String)).size < 4 || c[best][2] === 10 && c.every((v) => v[2] >= 10) && c.filter((v) => v[2] === 10).length < 2 && r() < 0.6) return null;
      return fixed(`Four teams each count how many ${things} ${did}. One analyst reports the observed share, another the posterior mean from the prior shown. In which team do the two differ most?`, ['A', 'B', 'C', 'D'], best, [
        `Each prior has mean 0.5. A prior of weight $s$ moves the answer by $s/(s + n)$ of the way from the share towards 0.5.`,
        `Differences: ${c.map((v, i) => `${'ABCD'[i]} ${P(gap[i], 3)}`).join(', ')}.`,
        'The choice of school matters when data are thin and the prior is strong, or the share is extreme. With plenty of data they agree.',
      ], table(['Team', 'Prior', 'Seen'], c.map(([s, k, n], i) => ['ABCD'[i], `Beta(${s / 2}, ${s / 2})`, `${k} of ${gb(n)}`])));
    }],
    [1700, 100, (r) => {
      const n = int(r, 8, 400), [things, did] = pick(r, [['trials of a new checkout', 'failed'], ['phones', 'failed'], ['patients', 'reacted badly'], ['welds', 'cracked'], ['flights', 'were cancelled'], ['parcels', 'were damaged']]), lv = pick(r, [90, 95, 99]), u = 1 - (1 - lv / 100) ** (1 / (n + 1));
      return nums(`None of ${n} ${things} ${did}. Start from a flat prior, $\\text{Beta}(1, 1)$. Find the posterior mean of the rate, and the value it is below with probability ${lv}%. For $\\text{Beta}(1, m)$, $P(p > u) = (1 - u)^m$. Give percentages to 2 decimal places.`, [['Mean, %', 100 / (n + 2), 0.0061], ['Upper bound, %', 100 * u, 0.0061]], [
        `The posterior is $\\text{Beta}(1, ${n + 1})$, with mean $1/${n + 2} = ${X(1 / (n + 2), 4)}$.`,
        `Set $(1 - u)^{${n + 1}} = ${X(1 - lv / 100)}$: $u = 1 - ${X(1 - lv / 100)}^{1/${n + 1}} = ${X(u, 4)}$.`,
        `${lv === 95 ? `The rule of three gives nearly the same, $3/${n} = ${X(300 / n, 2)}\\%$. ` : ''}The plain estimate, 0 with standard error 0, claims certainty that ${n} cases cannot give.`,
      ]);
    }],
  ] },
  { id: 'map-and-penalty', name: 'A penalty is a prior', lesson: '14.5', rungs: [
    [1450, 60, (r) => {
      const l = int(r, 1, 40) / 2, k = pick(r, [2, 3, 4, 5, 10]), which = int(r, 0, 1), down = r() < 0.5, f = which ? (down ? 1 / (k * k) : k * k) : down ? k * k : 1 / (k * k), [what] = pick(r, WHAT), N = P(l * f, 4);
      return pickOf(r, `A regression for ${what} puts a Normal prior with SD $\\tau$ on each coefficient, and has noise SD $\\sigma$. The most probable coefficients solve ridge regression with $\\lambda = ${l}$, which is $\\sigma^2/\\tau^2$. ${which ? 'The noise SD' : 'The prior SD'} is now ${down ? 'divided' : 'multiplied'} by ${k}. Which $\\lambda$ matches?`, N, [P(l / f, 4), P(which === (down ? 0 : 1) ? l * k : l / k, 4), P(which === (down ? 0 : 1) ? l / k : l * k, 4)], [
        '$\\sigma^2/\\tau^2$ is the noise variance over the prior variance.',
        `${which ? '$\\sigma$' : '$\\tau$'} is squared, so $\\lambda$ is ${f > 1 ? 'multiplied' : 'divided'} by ${k * k}: ${N}.`,
        'Noisier data or a tighter prior both mean a heavier penalty: lean less on the data, more on the belief that coefficients are near zero.',
      ]);
    }],
    [1550, 90, (r) => {
      const n = int(r, 3, 40), l = int(r, 1, 40), x = int(r, 2, 60) / 2, s2 = pick(r, [1, 2, 4, 5, 9, 10]), m = (n * x) / (n + l), [what] = pick(r, WHAT);
      return nums(`The mean change in ${what} from ${n} observations is ${P(x)}. A ridge estimate minimises $\\sum (x_i - \\mu)^2 + ${l}\\mu^2$. Find it. The noise variance is ${s2}: which prior variance $\\tau^2$ around zero does this penalty stand for? Give 3 decimal places.`, [['Ridge estimate', m, 0.0011], ['Prior variance', s2 / l, 0.0011]], [
        `Set the derivative to zero: $${n}\\mu + ${l}\\mu = ${n} \\times ${X(x)}$, so $\\mu = ${X(n * x)}/${n + l} = ${X(m, 3)}$.`,
        `The penalty is $\\sigma^2/\\tau^2 = ${l}$, so $\\tau^2 = ${s2}/${l} = ${X(s2 / l, 3)}$.`,
        `The penalty acts like ${l} extra observations at zero, pulling ${P(x)} down to ${P(m, 3)}.`,
      ]);
    }],
    [1650, 90, (r) => {
      const lap = r() < 0.5, n = int(r, 5, 300), s = int(r, 1, 12), t = int(r, 1, 12), [what] = pick(r, WHAT), pen = lap ? `\\sum |\\beta_j|/${t}` : `\\sum \\beta_j^2/${2 * t * t}`;
      return order('Put the argument in order.', `A model of ${what} has ${n} cases, Normal noise with SD ${s}, and ${lap ? `Laplace priors with scale ${t}` : `Normal priors with SD ${t}`} on its coefficients $\\beta_j$. The most probable coefficients are those of ${lap ? 'the lasso' : 'ridge regression'}, with $\\lambda = ${lap ? X((2 * s * s) / t) : X((s * s) / (t * t))}$.`, [
        'The most probable coefficients make prior times likelihood as large as possible.',
        'Take minus the logarithm: now make minus the log-likelihood plus minus the log-prior as small as possible.',
        `With Normal noise the first part is $\\sum e_i^2/${2 * s * s}$ plus a constant, where $e_i$ are the errors.`,
        `That leaves the second part. The prior makes it $${pen}$ plus a constant.`,
        `Multiply by ${2 * s * s} and drop the constants: $\\sum e_i^2 + ${lap ? X((2 * s * s) / t) : X((s * s) / (t * t))}\\sum ${lap ? '|\\beta_j|' : '\\beta_j^2'}$.`,
      ], [
        'The logarithm turns a product of beliefs into a sum of costs: a loss for missing the data and a penalty for straying from the prior.',
        'With a flat prior the penalty is constant, and plain maximum likelihood comes back.',
      ]);
    }],
    [1700, 90, (r) => {
      const n = pick(r, [4, 5, 8, 10, 16, 20, 25]), cut = pick(r, [0.5, 1, 1.5, 2, 2.5, 3]), l = 2 * n * cut, b = range(4, () => pick(r, [-1, 1]) * round(cut * (0.25 + 2.6 * r()), 1)), under = (c) => b.filter((v) => Math.abs(v) < c), zero = b.filter((v) => Math.abs(v) < cut), say = (s) => (s.length ? s.map((v) => P(v)).join(' and ') : 'None of them'), rest = b.filter((v) => !zero.includes(v));
      const near0 = Math.min(...b.map(Math.abs)), wrong = [...new Set([say(under(2 * cut)), say(under(cut / 2)), say(b.filter((v) => v < cut)), say(b.filter((v) => Math.abs(v) === near0)), say(rest), say(b.filter((v) => v < 0)), say(b.slice(0, 2)), say(b.slice(2))])].filter((s) => s !== say(zero) && s !== say([]) && s !== say(b));
      if (new Set(b.map(Math.abs)).size < 4 || b.some((v) => Math.abs(Math.abs(v) - cut) < 0.05) || wrong.length < 3 || r() < [1, 0, 0, 0.3, 1][zero.length]) return null;
      return pickOf(r, `Four unknown means are each estimated from ${n} values. The plain averages are ${list(b)}. A lasso estimate minimises $\\sum (x_i - \\mu)^2 + ${X(l)}|\\mu|$ for each. Which averages does it turn into exactly zero?`, say(zero), sample(r, wrong, 3), [
        `Away from zero, setting the slope to zero moves the average towards 0 by $${X(l)}/(2 \\times ${n}) = ${X(cut)}$.`,
        `An average closer to zero than ${P(cut)} would cross it, so it stops there: ${say(zero)}.`,
        `The others become ${rest.map((v) => P(Math.sign(v) * (Math.abs(v) - cut), 2)).join(' and ')}. A squared penalty would shrink all four in proportion and leave none at zero.`,
      ]);
    }],
    [1850, 80, (r) => {
      const a = int(r, 2, 9), b = int(r, 2, 9), n = int(r, 6, 40), k = int(r, 1, n - 1), [things, did] = pick(r, EVENTS), A = a + k, B = b + n - k, mode = (A - 1) / (A + B - 2), f = k / n;
      if (Math.abs(mode - f) < 0.006) return null;
      return verdict(r, `A rate has prior $\\text{Beta}(${a}, ${b})$. ${k} of ${n} ${things} ${did}, so the posterior is $\\text{Beta}(${A}, ${B})$. It peaks at $${A - 1}/${A + B - 2} = ${X(mode, 3)}$, the MAP estimate. Which statement is true?`, [
        [`With a flat prior the MAP estimate would have been $${k}/${n}$`, true, 'A flat prior adds a constant, so the posterior peaks where the likelihood does.'],
        ['The posterior for the logarithm of the rate peaks at a different rate', true, 'Changing the scale stretches some parts of a density more than others, and moves its peak. The MAP estimate depends on how the parameter is written.'],
        ['The estimate lies between the share observed and the peak of the prior', true, `The prior peaks at $${a - 1}/${a + b - 2} = ${X((a - 1) / (a + b - 2), 3)}$ and the share is ${P(f, 3)}. The posterior peak is a weighted average of the two.`],
        [`The rate is ${P(mode, 3)} with the highest probability, so an interval is not needed`, false, 'A peak says nothing about width. The posterior may still give plenty of weight to rates far from it.'],
        [`The MAP estimate is always the posterior mean`, false, `The mean is $${A}/${A + B} = ${X(A / (A + B), 3)}$. Peak and mean agree only for a symmetric posterior.`],
        [`Taking logs of the rate would change the posterior probability that it exceeds ${P(mode, 2)}`, false, 'Probabilities of events do not depend on the scale: the log of the rate exceeds the log of the bound in exactly the same cases.'],
        ['The prior matters more as further data arrive', false, `The prior has the fixed weight of ${a + b} observations, so its share shrinks as real data are added.`],
      ], { flip: true });
    }],
    [2000, 120, (r) => {
      const n = int(r, 3, 40), s = int(r, 2, 20), x = int(r, 6, 60) / 2, q = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]), m = round(x * q, 2), l = (n * (x - m)) / m, tau = s / Math.sqrt(l), [what, unit] = pick(r, WHAT);
      return num(`A change in mean ${what} was measured ${n} times: average ${P(x)} ${unit}, noise SD ${s}. An analyst with a Normal prior centred at zero reports the most probable change as ${P(m)} ${unit}. What SD did the prior have? Give 2 decimal places.`, tau, [
        `The report is $n\\bar x/(n + \\lambda)$ with $\\lambda = \\sigma^2/\\tau^2$. From $${n} \\times ${X(x)}/(${n} + \\lambda) = ${X(m)}$ comes $\\lambda = ${X(l, 4)}$.`,
        `Then $\\tau^2 = ${s * s}/${X(l, 4)} = ${X(tau * tau, 3)}$ and $\\tau = ${X(tau, 2)}$.`,
        `Check by weights: the data have precision $${n}/${s * s} = ${X(n / (s * s), 4)}$, the prior $1/\\tau^2 = ${X(1 / (tau * tau), 4)}$, and the data's share is ${P(m / x, 3)}.`,
        'Any shrinkage can be read backwards like this, as a claim about how large effects usually are. Then you can ask whether the claim is reasonable.',
      ], { near: Math.max(0.0061, tau * 0.003) });
    }],
  ] },
  { id: 'posterior-probability', name: 'Reading answers off the posterior', lesson: '14.2', rungs: [
    [1400, 60, (r) => {
      const n = int(r, 10, 60), k = int(r, 2, n - 2), a = k + 1, b = n - k + 1, m = a / (a + b), sdv = Math.sqrt((m * (1 - m)) / (a + b + 1)), c = Math.round(m * 20) / 20, step = sdv > 0.07 ? 0.1 : 0.05, xs = range(5, (i) => round(c + (i - 2) * step, 2)), F = xs.map((x) => round(ibeta(x, a, b), 3)), [things, did] = pick(r, EVENTS), i = int(r, 1, 3), two = r() < 0.5, j = int(r, i + 1, 4);
      if (xs[0] <= 0 || xs[4] >= 1) return null;
      const right = two ? F[j] - F[i] : 1 - F[i], wrongs = two ? [F[j], 1 - F[j] + F[i], F[j] + F[i], F[i]] : [F[i], 1 - F[i + 1], F[i + 1] - F[i], 1 - F[i - 1]];
      if (right < 0.02 || right > 0.985) return null;
      return pickOf(r, `${k} of ${n} ${things} ${did}. With a flat prior the posterior for the rate is $\\text{Beta}(${a}, ${b})$. The table gives the posterior probability that the rate is at most each value. How probable is it that the rate is ${two ? `between ${xs[i]} and ${xs[j]}` : `above ${xs[i]}`}?`, P(right, 3), wrongs.filter((v) => v > 0 && v < 1).map((v) => P(v, 3)), [
        two ? `Take what lies below ${xs[j]} and remove what lies below ${xs[i]}: $${X(F[j])} - ${X(F[i])} = ${X(right, 3)}$.` : `All the probability adds up to 1, so above ${xs[i]} there is $1 - ${X(F[i])} = ${X(right, 3)}$.`,
        'This is a direct probability for the rate, given the data and the prior. A p-value or a confidence interval cannot be read that way.',
      ], table(['Rate', 'Probability of at most this'], xs.map((x, q) => [x, F[q]])));
    }],
    [1550, 90, (r) => {
      const s = int(r, 1, 12), t = int(r, 1, 12), n = int(r, 8, 200), k = int(r, 1, n - 1), a = s + k, b = t + n - k, m = a / (a + b), v = (m * (1 - m)) / (a + b + 1), [things, did] = pick(r, EVENTS);
      return nums(`The prior for a rate is $\\text{Beta}(${s}, ${t})$. Then ${k} of ${n} ${things} ${did}. A $\\text{Beta}(a, b)$ has mean $m = a/(a+b)$ and variance $m(1-m)/(a+b+1)$. Find the posterior mean and the posterior SD, to 3 decimal places.`, [['Mean', m, 0.0006], ['SD', Math.sqrt(v), 0.0006]], [
        `The posterior is $\\text{Beta}(${a}, ${b})$, with mean $${a}/${a + b} = ${X(m, 3)}$.`,
        `Variance: $${X(m, 4)} \\times ${X(1 - m, 4)}/${a + b + 1} \\approx ${X(v, 6)}$, so the SD is ${P(Math.sqrt(v), 3)}.`,
        `The usual standard error, from the data alone, is ${P(Math.sqrt(((k / n) * (1 - k / n)) / n), 3)}. The posterior SD plays the same part, with the prior counted in.`,
      ]);
    }],
    [1600, 70, (r) => {
      const n = int(r, 8, 80), k = int(r, 1, n - 1), s = int(r, 1, 6), a = s + k, b = s + n - k, qs = [1, 2.5, 5, 95, 97.5, 99], find = (p) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ibeta(m, a, b) < p) lo = m; else hi = m; } return round(lo, 3); }, x = qs.map((q) => find(q / 100)), w = int(r, 0, 2), L = [98, 95, 90][w], I = (i, j) => `${P(x[i])} to ${P(x[j])}`, [things, did] = pick(r, EVENTS);
      return pickOf(r, `A rate has prior $\\text{Beta}(${s}, ${s})$, and ${k} of ${n} ${things} ${did}. The table gives points of the posterior, $\\text{Beta}(${a}, ${b})$. Which is the central ${L}% credible interval, with equal probability left out on each side?`, I(w, 5 - w), [...[0, 1, 2].filter((i) => i !== w).map((i) => I(i, 5 - i)), I(w, 5 - ((w + 1) % 3))], [
        `Leaving out ${100 - L}% means ${P((100 - L) / 2)}% on each side. So read off the points with ${qs[w]}% and ${qs[5 - w]}% below them: ${I(w, 5 - w)}.`,
        `Given the prior and the data, the rate is in there with probability ${L}%.`,
        Math.abs(k / n - 0.5) > 0.1 ? 'It need not reach equally far each way from the peak. It follows the lopsided shape of the posterior.' : 'With a share near one half the posterior is almost symmetric, so the interval is too.',
      ], table(['Posterior probability below', 'Rate'], qs.map((q, i) => [`${q}%`, x[i]])));
    }],
    [1700, 100, (r) => {
      const W = () => { const u = int(r, 1, 14), v = int(r, 1, 19 - u); return shuffle(r, [u, v, 20 - u - v]).map((z) => z * 5); }, A = W(), B = W(), rs = asc(sample(r, range(12, (i) => (i + 1) * 5), 3)), p = (A[0] * (B[1] + B[2]) + A[1] * B[2]) / 100, tie = sum(A.map((a, i) => a * B[i])) / 100, what = pick(r, ['page designs', 'adverts', 'email subjects', 'reminder texts', 'price labels', 'sign-up forms']);
      if (A.join() === B.join() || p < 3 || p > 97) return null;
      return num(`Two ${what}, A and B, were shown to separate groups. After the test the success rate of each is one of three values, with the posterior probabilities shown, independent of each other. What is the probability that B has the higher rate, in percent?`, p, [
        `B wins if A is at ${rs[0]}% and B at ${rs[1]}% or ${rs[2]}%, or if A is at ${rs[1]}% and B at ${rs[2]}%.`,
        `$${A[0] / 100} \\times ${X((B[1] + B[2]) / 100)} + ${A[1] / 100} \\times ${B[2] / 100} = ${X(p / 100, 4)}$, so ${P(p, 2)}%.`,
        `They tie with probability ${P(tie, 2)}%, and A is better in the remaining ${P(100 - p - tie, 2)}%.`,
        'For an A/B test this answers the question people really ask: how probable is it that B beats A?',
      ], { ...table(['Rate', 'A', 'B'], rs.map((x, i) => [`${x}%`, `${A[i]}%`, `${B[i]}%`])), near: 0.051, unit: '%' });
    }],
    [1900, 100, (r) => {
      const [u, v, h] = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]), k = pick(r, [0.05, 0.1, 0.15, 0.2, 0.25, 0.3]), z = pick(r, [0.5, 1, 1.5, 2]), sa = round(u * k, 2), sb = round(v * k, 2), d = round(z * h * k, 3), ma = int(r, 60, 400) / 10, zs = [0.5, 1, 1.5, 2], S = (x) => `${P(100 * Phi(x), 1)}%`, what = pick(r, ['page designs', 'adverts', 'email subjects', 'reminder texts', 'price labels', 'sign-up forms']);
      return fixed(`In an A/B test of two ${what} the posterior for each success rate is close to a bell curve. A: mean ${P(ma)}%, SD ${P(sa)}. B: mean ${P(ma + d, 3)}%, SD ${P(sb)}. They are independent. For a standard bell curve the shares below 0.5, 1, 1.5 and 2 are 69.1%, 84.1%, 93.3% and 97.7%. How probable is it that B beats A?`, zs.map(S), zs.indexOf(z), [
        `B minus A has mean ${P(d, 3)}. Variances add: SD $\\sqrt{${X(sa)}^2 + ${X(sb)}^2} = ${X(h * k, 3)}$.`,
        `B beats A when the difference is above 0, which lies $${X(d, 3)}/${X(h * k, 3)} = ${z}$ SDs below its mean. The share above that point is ${S(z)}.`,
        'That is a probability for the question asked, given the priors. It does not say how much better B is, so look at the difference too.',
      ]);
    }],
  ] },
  { id: 'shrink-groups', name: 'Many small groups, one shared mean', lesson: '14.9', rungs: [
    [1450, 80, (r) => {
      const m = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), S = 20 * int(r, 1, 6), a = Math.round(m * S), n1 = int(r, 4, 12), k1 = int(r, 0, n1), n2 = int(r, 20, 90) * 10, k2 = Math.round(n2 * (0.1 + 0.8 * r())), f = (k, n) => (a + k) / (S + n), [who, things, did] = pick(r, PLACES);
      if (Math.abs(k1 / n1 - m) < 0.15 || Math.abs(k2 / n2 - m) < 0.08) return null;
      return nums(`Over many ${who}, ${P(100 * m)}% of ${things} ${did}, and the rates of single ${who} vary around that like $\\text{Beta}(${a}, ${S - a})$. Use that as the prior for each. North saw ${k1} of ${n1}, South ${k2} of ${n2}. Find the posterior mean rate of each, to 3 decimal places.`, [['North', f(k1, n1), 0.0006], ['South', f(k2, n2), 0.0006]], [
        `North: $(${a} + ${k1})/(${S} + ${n1}) = ${X(f(k1, n1), 3)}$, against a raw share of ${P(k1 / n1, 3)}.`,
        `South: $(${a} + ${k2})/(${S} + ${n2}) = ${X(f(k2, n2), 3)}$, against ${P(k2 / n2, 3)}.`,
        `The shared prior counts like ${S} extra cases. It pulls the small group most of the way to ${m}, and leaves the large one closer to its own share.`,
      ]);
    }],
    [1650, 90, (r) => {
      const m = pick(r, [0.2, 0.3, 0.4, 0.5]), S = pick(r, [20, 30, 40, 50, 60]), a = Math.round(m * S), G = [[int(r, 3, 6), 0.8 + 0.2 * r()], [int(r, 15, 60) * 10, m + 0.12 + 0.12 * r()], [int(r, 15, 60) * 10, m - 0.1 + 0.12 * r()], [int(r, 8, 20), m - 0.1 + 0.15 * r()]].map(([n, p]) => [n, Math.round(n * p)]), order4 = shuffle(r, [0, 1, 2, 3]), g = order4.map((i) => G[i]), raw = g.map(([n, k]) => k / n), post = g.map(([n, k]) => (a + k) / (S + n)), best = post.indexOf(Math.max(...post)), top = raw.indexOf(Math.max(...raw)), names = ['North', 'South', 'East', 'West'], [who, things, did] = pick(r, PLACES);
      if (best === top || asc(post)[3] - asc(post)[2] < 0.01) return null;
      return fixed(`Rates of ${who} vary around ${m} like $\\text{Beta}(${a}, ${S - a})$, which is used as the prior for each. The table shows how many ${things} ${did} in four of them. Which has the highest estimated rate once each is pulled towards the shared mean?`, names, best, [
        `Posterior means: ${names.map((w, i) => `${w} $(${a} + ${g[i][1]})/(${S} + ${g[i][0]}) = ${X(post[i], 3)}$`).join(', ')}.`,
        `${names[top]} has the best raw share, ${P(raw[top], 2)}, but from only ${g[top][0]} cases. Small groups fill both ends of any league table by luck.`,
        'Shrinking towards a shared mean asks each group for evidence in proportion to how unusual it looks.',
      ], table(['Group', 'Cases', 'Successes'], g.map(([n, k], i) => [names[i], n, k])));
    }],
    [1850, 130, (r) => {
      const m = pick(r, [0.2, 0.4, 0.6, 0.8]), T = pick(r, [20, 25, 40, 50, 80, 100, 125, 200]), S = 5 * int(r, 1, 20), n = T - S, k = int(r, 0, Math.max(1, n)), e = (m * S + k) / T, n2 = int(r, 3, 60) * 5, k2 = int(r, 0, n2), e2 = (m * S + k2) / (S + n2), who = pick(r, ['shop', 'branch', 'clinic', 'school', 'depot']);
      if (n < 5 || Math.abs(k / n - e) < 0.03 || Math.abs(e - m) < 0.02 || Math.abs(k2 / n2 - m) < 0.05) return null;
      return nums(`A report pulls the success rate of every ${who} towards the shared mean, ${m}, as if $S$ extra cases at that rate had been seen. A ${who} with ${k} success${k === 1 ? '' : 'es'} in ${n} cases is listed at ${P(e)}. Find $S$. What will be listed for a ${who} with ${k2} success${k2 === 1 ? '' : 'es'} in ${n2} cases (3 decimal places)?`, [['S', S], ['Listed rate', e2, 0.0006]], [
        `The listed rate is $(${m}S + ${k})/(S + ${n}) = ${X(e)}$.`,
        `So $S(${m} - ${X(e)}) = ${X(e)} \\times ${n} - ${k} = ${X(e * n - k)}$, and $S = ${S}$.`,
        `Then $(${X(m * S)} + ${k2})/(${S} + ${n2}) = ${X(e2, 3)}$, against a raw share of ${P(k2 / n2, 3)}.`,
        'In practice $S$ is itself learned from how much the groups differ. If they all look alike, $S$ is large, and each is pulled hard.',
      ]);
    }],
  ] },
  { id: 'coin-derivation', name: 'Deriving the estimate and its error', lesson: '14.8', rungs: [
    [1350, 60, (r) => {
      const d = pick(r, [0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.001]), n = int(r, 2, 90) * 10, e = -n * Math.log10(d), s = n * Math.log(d), under = e > 324, S = (a, b) => `Product ${a}, sum of logs ${b}`, E = `about $10^{-${Math.round(e)}}$`, [what] = pick(r, WHAT);
      if (e < 12 || (e > 280 && e < 345)) return null;
      return pickOf(r, `${n} independent readings of ${what} each have probability density about ${d} under a model. A computer cannot store a positive number below about $10^{-324}$: it becomes 0. What does it get for the likelihood, multiplied out, and for the sum of the natural logs?`, S(under ? '0' : E, P(s, 1)), [S(under ? E : '0', P(s, 1)), S(under ? '0' : E, 'minus infinity'), S(under ? '0' : E, P(-e, 1)), S('0', '0')], [
        `The product is $${d}^{${n}}$, ${E}. ${under ? 'That is too small to store, so it turns into 0, for every parameter value alike.' : 'That can still be stored, but with enough data it would turn into 0 as well.'}`,
        `The sum of logs is $${n} \\times \\ln ${d} = ${X(s, 1)}$, an ordinary number.`,
        'The logarithm is increasing, so both peak at the same parameter. The log version survives any amount of data, and sums are easier to differentiate.',
      ]);
    }],
    [1450, 70, (r) => {
      const n = int(r, 8, 80), k = int(r, 2, n - 2), p = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]), s = k / p - (n - k) / (1 - p), [things, did] = pick(r, EVENTS), S = (v, w) => `${P(v, 2)}, so the peak is ${w} ${p}`;
      if (Math.abs(k / n - p) < 0.04) return null;
      const up = s > 0 ? 'above' : 'below', dn = s > 0 ? 'below' : 'above';
      return pickOf(r, `${k} of ${n} ${things} ${did}. The log-likelihood of the rate is $${k}\\ln p + ${n - k}\\ln(1 - p)$. What is its slope at $p = ${p}$, and where does that put the peak?`, S(s, up), [S(s, dn), S(k / p + (n - k) / (1 - p), 'above'), S(-s, dn)], [
        `The slope of $\\ln p$ is $1/p$, and of $\\ln(1-p)$ it is $-1/(1-p)$.`,
        `So the slope is $${k}/${p} - ${n - k}/${X(1 - p)} = ${X(s, 2)}$.`,
        `It is ${s > 0 ? 'positive: the hill still rises to the right' : 'negative: the hill already falls to the right'}. The slope is zero at $${k}/${n} = ${X(k / n, 3)}$.`,
      ]);
    }],
    [1550, 90, (r) => {
      const n = int(r, 5, 90), k = int(r, 2, n - 2), f = n - k, [things, did] = pick(r, EVENTS);
      if (k === f) return null;
      return order('Put the argument in order.', `${k} of ${n} ${things} ${did}, independently. The log-likelihood $\\ell(p) = ${k}\\ln p + ${f}\\ln(1 - p)$ is largest at the observed share, $${k}/${n}$.`, [
        'At the top of a smooth hill the slope is zero, so the slope is needed first.',
        `Differentiate each term: $\\ell'(p) = ${k}/p - ${f}/(1 - p)$.`,
        `Set this to zero, which gives $${k}/p = ${f}/(1 - p)$.`,
        `Multiply both sides by $p(1 - p)$: $${k}(1 - p) = ${f}p$.`,
        `Collect the terms in $p$: $${k} = ${n}p$, so $\\hat p = ${k}/${n}$.`,
      ], [
        'Slope, set to zero, clear the fractions, solve. The same four moves give the Poisson rate and the Normal mean.',
        'The hill rises before this point and falls after it, so it is the top and not a dip.',
      ]);
    }],
    [1700, 100, (r) => {
      const n = int(r, 8, 200), k = int(r, 2, n - 2), f = n - k, p = k / n, J = n / (p * (1 - p)), [things, did] = pick(r, EVENTS);
      return order('Put the argument in order.', `${k} of ${n} ${things} ${did}, so $\\hat p = ${k}/${n}$. The log-likelihood has slope $${k}/p - ${f}/(1 - p)$. Its curvature at the peak is $J = n/(\\hat p(1 - \\hat p))$, and the standard error is ${P(1 / Math.sqrt(J), 4)}.`, [
        `Differentiate the slope once more: $-${k}/p^2 - ${f}/(1 - p)^2$.`,
        `At the peak, $${k} = n\\hat p$ and $${f} = n(1 - \\hat p)$. Put these in: $-n/\\hat p - n/(1 - \\hat p)$.`,
        'Over a common denominator this is $-n/(\\hat p(1 - \\hat p))$, because $\\hat p$ and $1 - \\hat p$ add to 1.',
        `The curvature $J$ is minus that, here ${P(J, 2)}.`,
        `One over the root of $J$ is the standard error: $\\sqrt{\\hat p(1 - \\hat p)/n} = ${X(1 / Math.sqrt(J), 4)}$.`,
      ], [
        'The usual standard error of a proportion was never a separate rule. It is the curvature of this hill.',
        'The second derivative is negative because the hill bends downwards. Its size says how sharply.',
      ]);
    }],
    [1900, 130, (r) => {
      const a = int(r, 2, 60), d = int(r, 2, 60), b = int(r, 1, Math.floor(Math.sqrt(a * d) * 0.95)) * pick(r, [-1, 1]), D = a * d - b * b, [what] = pick(r, WHAT);
      if (!b || D <= 0) return null;
      return nums(`A model of ${what} has two coefficients, fitted by maximum likelihood. Minus the matrix of second derivatives (the Hessian) at the peak is $\\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${d} \\end{pmatrix}$. Software inverts it and takes the roots of the diagonal. Which standard errors does it print (3 decimal places)?`, [['First', Math.sqrt(d / D), 0.0011], ['Second', Math.sqrt(a / D), 0.0011]], [
        `Inverse: swap the diagonal, change the sign of the other two, divide by $${a} \\times ${d} - ${b < 0 ? `(${b})` : b}^2 = ${D}$.`,
        `Its diagonal is $${d}/${D} = ${X(d / D, 5)}$ and $${a}/${D} = ${X(a / D, 5)}$. The roots are ${P(Math.sqrt(d / D), 3)} and ${P(Math.sqrt(a / D), 3)}.`,
        `One over the root of ${a} alone would give ${P(1 / Math.sqrt(a), 3)}. That pretends the other coefficient is known. Not knowing it makes the error larger.`,
        'Every column of standard errors in a logistic regression table is made in this way.',
      ]);
    }],
  ] },
];
