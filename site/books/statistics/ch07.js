// Chapter 7, second pass: the pivot argument, what moves a width, coverage, t against z, Wald against Wilson, planning, overlap, one-sided bounds, error bars, and choosing the interval.
import { int, pick, sample, round, P, X, gb, mean, sd, range, list, num, nums, table, pickOf, fixed, order, flawed, verdict, plot, intervals, Phi, zc, tc, tCdf, WHAT, either, binomUpTo } from './kit.js';

export const film = { 't-interval': '7.1', 'proportion-interval': '7.2', 'reading-intervals': '7' };

const iv = (a, b, d = 2) => `${P(a, d)} to ${P(b, d)}`, SQ = [16, 25, 36, 49, 64, 81, 100, 144, 225, 400, 900];
const wilson = (x, n, z = 1.96) => { const p = x / n, k = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / k, h = (z / k) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, c - h), Math.min(1, c + h)]; };
const RATES = [['runs of a test', 'failed'], ['emails', 'bounced'], ['parcels', 'arrived damaged'], ['patients', 'had the side effect'], ['uploads', 'timed out'], ['loans', 'defaulted'], ['chips', 'were faulty'], ['visitors', 'signed up']];

export default [
  { id: 'pivot-argument', name: 'From a probability to an interval', lesson: '7.9', rungs: [
    [1450, 80, (r) => {
      const n = pick(r, SQ), s = int(r, 2, 40), lv = pick(r, [90, 95, 99]), z = zc(lv), e = s / Math.sqrt(n), [what, unit] = pick(r, WHAT);
      return order('Put the argument in order.', `For ${what} with known SD ${s} ${unit} and $n = ${n}$, the range $\\bar X \\pm ${X(z * e, 2)}$ catches the true mean $\\mu$ in ${lv}% of samples.`, [
        `$\\bar X$ is close to Normal, centred on $\\mu$, with standard error $${s}/${Math.sqrt(n)} = ${X(e, 3)}$.`,
        `So $(\\bar X - \\mu)/${X(e, 3)}$ is standard Normal, whatever $\\mu$ is.`,
        `It lies between $-${z}$ and $${z}$ with probability ${lv / 100}.`,
        `Multiply through: $\\bar X$ is within ${P(z * e, 2)} of $\\mu$ with probability ${lv / 100}.`,
        `Distance works both ways: $\\mu$ is within ${P(z * e, 2)} of $\\bar X$ with the same probability.`,
      ], [
        'The key is a pivot: a quantity built from the data and the unknown $\\mu$ whose distribution involves nothing unknown.',
        'Then the inequality is only rewritten. The event is the same event, so its probability is unchanged.',
        'All the randomness is in $\\bar X$. That is why the probability belongs to the method, before the data are seen.',
      ]);
    }],
    [1700, 90, (r) => {
      const n = pick(r, SQ), s = int(r, 4, 50), e = s / Math.sqrt(n), [what, unit, things] = pick(r, WHAT), m = 5 * int(r, 20, 80), w = round(1.96 * e, 2), a = P(m - w, 2), b = P(m + w, 2);
      if (s * s === n) return null; // then the variance of the mean and its standard error are the same number
      return flawed(r, 'Which line is the first that is wrong? If every line is sound, say so.', `${n} random ${things} have mean ${what} ${m} ${unit}. The population SD is known to be ${s} ${unit}.`, [
        [`The standard error of the mean is $${s}/\\sqrt{${n}} = ${X(e, 3)}$ ${unit}.`, [`The standard error of the mean is $${s}/${n} = ${X(s / n, 3)}$ ${unit}.`, `The standard error of the mean is $${s}^2/${n} = ${X((s * s) / n, 3)}$ ${unit}.`], ['The SD must be divided by the square root of the sample size.', 'That is the variance of the mean. The standard error is its square root.']],
        [`In 95% of samples the sample mean lands within $1.96 \\times ${X(e, 3)} \\approx ${X(w, 2)}$ ${unit} of the true mean.`, [`In 95% of samples the true mean lands within $1.96 \\times ${X(e, 3)} \\approx ${X(w, 2)}$ ${unit} of ${m}.`, `In 95% of samples the sample mean lands within $1.96 \\times ${s} \\approx ${X(1.96 * s, 2)}$ ${unit} of the true mean.`], ['The true mean is fixed; it is the sample mean that varies from sample to sample.', 'That uses the spread of single values. Means vary much less, by one standard error.']],
        [`So a 95% interval for the true mean is ${a} to ${b}.`, `So a 95% interval for the true mean is ${P(m - e, 2)} to ${P(m + e, 2)}.`, 'One standard error each way covers only about 68%.'],
        [`The method that produced ${a} to ${b} catches the true mean in 95% of samples.`, [`There is a 95% chance that the true mean lies between ${a} and ${b}.`, `If the study were repeated, 95% of the new sample means would fall between ${a} and ${b}.`], ['Once computed, the interval either holds the fixed true mean or does not; 95% describes the method.', `That would need ${m} to be the true mean itself. New means scatter around the true one.`]],
        [`Single ${things} spread far wider than this: about 95% lie within ${P(1.96 * s, 1)} ${unit} of the true mean if they are Normal.`, [`About 95% of single ${things} lie between ${a} and ${b} ${unit}.`, `With four times as many ${things} the interval would be a quarter as wide.`], ['The interval is about the mean, not about individuals.', 'The width falls with the square root of the sample size.']],
      ], ['A 95% interval needs the sample SD, not the population SD.', 'An interval can only be built when the data are Normal.']);
    }],
  ] },
  { id: 'interval-moves', name: 'What moves the width', lesson: '7', rungs: [
    [1300, 45, (r) => {
      const at = int(r, 0, 4), k = pick(r, [2, 3, 4, 5]), [l1, l2] = pick(r, [[90, 95], [95, 99], [90, 99], [80, 95]]), [what, unit, things] = pick(r, WHAT), n = pick(r, SQ.slice(4)), w = int(r, 4, 60) / 2, f = zc(l2) / zc(l1), c = int(r, 5, 40);
      const [change, now, why] = [
        [`collects ${k * k} times as many ${things}`, w / k, `The width is proportional to $1/\\sqrt{n}$. With ${k * k} times the data it divides by $\\sqrt{${k * k}} = ${k}$.`],
        [`keeps the data but asks for ${l2}% confidence`, w * f, `Only the critical value changes, from ${zc(l1)} to ${zc(l2)}. The width is multiplied by $${zc(l2)}/${zc(l1)} = ${X(f, 3)}$.`],
        [`finds that ${things} from a new source vary ${k} times as much, with the same $n$`, w * k, `The standard error is proportional to the SD, so the width grows ${k}-fold.`],
        [`discovers a clock error and adds ${c} ${unit} to every value`, w, 'Shifting every value moves the centre and leaves the SD, and so the width, alone.'],
        [`takes ${k * k} times as many ${things} from a source that varies ${k} times as much`, w, `The SD multiplies the width by ${k} and the data divide it by $\\sqrt{${k * k}} = ${k}$. The two cancel.`],
      ][at];
      return pickOf(r, `A ${l1}% z interval for mean ${what} from ${n} ${things} is ${P(w)} ${unit} wide. The analyst ${change}. About how wide is the interval now?`, `${P(now, 2)} ${unit}`, [w / k, w / (k * k), w * k, w, w * f, w / f, w + c].filter((x) => Math.abs(x - now) > 0.04 * w).map((x) => `${P(x, 2)} ${unit}`), [why, 'Width $= 2 \\times$ critical value $\\times$ SD $/\\sqrt{n}$. Ask which of the three parts moved.']);
    }],
    [1550, 70, (r) => {
      const rows = range(5, () => ({ s: int(r, 5, 40), n: pick(r, SQ), l: pick(r, [80, 90, 95, 99]) })).map((x) => ({ ...x, w: (2 * zc(x.l) * x.s) / Math.sqrt(x.n) })).sort((a, b) => a.w - b.w);
      if (rows.some((x, i) => i && x.w < rows[i - 1].w * 1.18) || new Set(rows.map((x) => x.l)).size < 3) return null;
      return order('Put these z intervals in order of width, narrowest first.', 'Narrowest at the top', rows.map((x) => `${x.l}% level, SD ${x.s}, $n = ${x.n}$`), [
        'Width $= 2z\\,\\sigma/\\sqrt{n}$, with $z = 1.28$, 1.64, 1.96 and 2.58 at 80, 90, 95 and 99%.',
        `Widths: ${rows.map((x) => P(x.w, 1)).join(', ')}.`,
        'The level matters least: from 80% to 99% it only doubles the width. The SD acts in proportion, and the sample size through its square root.',
      ]);
    }],
    [1750, 90, (r) => {
      const n = pick(r, SQ), m = int(r, 40, 300), e = int(r, 4, 60) / 10, [l1, l2] = pick(r, [[95, 90], [95, 99], [90, 99], [95, 80], [90, 80], [99, 90]]), h1 = zc(l1) * e, h2 = zc(l2) * e, [what, unit] = pick(r, WHAT);
      return pickOf(r, `One report gives a ${l1}% z interval for mean ${what}: ${iv(m - h1, m + h1)} ${unit}. Another, from the same data, gives ${iv(m - h2, m + h2)}. What confidence level did the second use?`, `${l2}%`, [80, 90, 95, 98, 99, 99.9].filter((l) => l !== l2).map((l) => `${l}%`), [
        `The half-widths are ${P(h1, 2)} and ${P(h2, 2)}. Same data means the same standard error: $${X(h1, 2)}/${zc(l1)} \\approx ${X(e, 2)}$.`,
        `The second reaches out $${X(h2, 2)}/${X(e, 2)} \\approx ${X(round(h2, 2) / e, 2)}$ standard errors each way. The critical value nearest to that is ${zc(l2)}.`,
        `A standard Normal is within ${P(h2 / e, 3)} of 0 with probability ${P(l2 / 100, 3)}. The level is nothing but the share trapped by the critical value.`,
      ]);
    }],
  ] },
  { id: 'coverage', name: 'Coverage: how often the method works', lesson: '7', rungs: [
    [1350, 50, (r) => {
      const lv = pick(r, [80, 90, 95, 99]), N = int(r, 4, 80) * 10, a = 1 - lv / 100, who = pick(r, ['teams', 'labs', 'polls', 'analysts', 'hospitals', 'factories']), miss = N * a, s = Math.sqrt(N * a * (1 - a));
      return nums(`${gb(N)} ${who} each build a ${lv}% interval from their own independent sample. Every method assumption holds. How many intervals would you expect to miss the truth, and what is the SD of that count? Give the SD to 2 decimal places.`, [['Expected misses', miss, 0.01], ['SD of the count', s, 0.006]], [
        `Each interval misses with probability ${P(a)}, independently, so the count of misses is binomial with mean $${N} \\times ${X(a)} = ${X(miss)}$.`,
        `Its SD is $\\sqrt{${N} \\times ${X(a)} \\times ${X(1 - a)}} = ${X(s, 2)}$.`,
        `Between ${P(Math.max(0, miss - 2 * s), 0)} and ${P(miss + 2 * s, 0)} misses would surprise nobody. None of the ${who} can tell whether theirs is one of them.`,
      ]);
    }],
    [1600, 70, (r) => {
      const mu = 10 * int(r, 5, 40), e = int(r, 1, 6), lv = pick(r, [80, 90]), odd = r() < 0.5, z = zc(lv), rows = range(9, () => { const c = round(mu + e * (odd ? 3.2 : 1) * Math.sqrt(-2 * Math.log(1 - r() || 1e-9)) * Math.cos(2 * Math.PI * r()), 1); return [c - z * e, c, c + z * e]; }), gap = rows.map((v) => Math.abs(Math.abs(v[1] - mu) - z * e)), miss = rows.filter((v) => v[0] > mu || v[2] < mu).length, q = 1 - lv / 100;
      if (Math.min(...gap) < 0.25 * e || (odd ? miss < (lv === 90 ? 5 : 6) || miss > 8 : miss < 1 || miss > (lv === 90 ? 2 : 3))) return null;
      const other = miss + (r() < 0.5 ? 1 : -1), two = [miss, other].sort((a, b) => a - b), tail = 100 * (1 - binomUpTo(9, miss - 1, q));
      return fixed(`Nine samples from one population each gave a ${lv}% z interval with the same standard error. The upright line is the true mean. Which statement is right?`, two.flatMap((k) => [`${k} missed, and the ${lv}% claim could well be right`, `${k} missed, too many for the ${lv}% claim to be believed`]), 2 * two.indexOf(miss) + (odd ? 1 : 0), [
        `${miss} of the nine do not reach the line. An interval misses when the line passes it by on either side.`,
        `With a miss rate of ${100 - lv}% you expect about ${P(9 * q, 1)} of 9. Counts vary: ${miss} or more would turn up in ${P(tail, tail < 1 ? 2 : 0)}% of such batches.`,
        odd ? 'That is so rare that something else must be wrong. Perhaps the standard error is too small, or the samples are not random.' : 'That is nothing unusual. Coverage is a long-run rate, and one batch of nine hardly tests it.',
      ], intervals(rows, 0.08, [mu]));
    }],
    [1850, 110, (r) => {
      const d = pick(r, [0, 0.5, 1, 1.5, 2, 2.5]), side = pick(r, ['above', 'below']), z = 1.96, p = Phi(z + d) - Phi(d - z) , e = int(r, 2, 9), mu = 10 * int(r, 10, 40), x = side === 'above' ? mu + d * e : mu - d * e, [what, unit] = pick(r, WHAT), say = (v) => `About ${P(100 * v, 0)}%`;
      const wrong = [0.95, 0.99, Phi(z + d) - 0.5, 0.05, (Phi(z + d) - Phi(d - z)) / 2, 0.68, 0.32].filter((v) => Math.abs(v - p) > 0.04 && v > 0.01);
      return pickOf(r, `The true mean ${what} is ${mu} ${unit}, though nobody knows it. A study with standard error ${e} got ${P(x)} and reports ${iv(x - z * e, x + z * e)} as its 95% interval. If the study is repeated, how likely is the new sample mean to land inside that reported interval?`, say(p), wrong.map(say), [
        `New sample means scatter around the true mean ${mu}, not around ${P(x)}. In standard errors, the reported interval runs from ${P((x - z * e - mu) / e, 2)} to ${P((x + z * e - mu) / e, 2)}.`,
        `The Normal area between those is ${P(p, 3)}.`,
        d === 0 ? 'Only because this study hit the truth exactly is the answer 95%. For any other study it is lower.' : 'It is not 95%. The interval is centred on one unlucky or lucky sample, and repeats ignore that sample. Averaged over all studies the figure is about 83%.',
      ]);
    }],
  ] },
  { id: 't-or-z', name: 'Why t, and when it matters', lesson: '7.1', rungs: [
    [1300, 60, (r) => {
      const n = pick(r, [4, 5, 6, 7, 8, 9, 10, 11, 16, 21, 31]), lv = pick(r, [90, 95, 99]), t = tc(lv, n - 1), s = int(r, 4, 60), m = 5 * int(r, 10, 80), e = s / Math.sqrt(n), [what, unit, things] = pick(r, WHAT), f = (c, q) => iv(m - c * q, m + c * q, 1);
      return pickOf(r, `A sample of ${n} ${things} has mean ${what} ${m} and sample SD ${s} ${unit}. The table shows critical values. Which is the ${lv}% t interval for the mean?`, f(t, e), [f(zc(lv), e), f(tc(lv, n), e), f(t, s), f(t, s / n), f(tc(lv === 95 ? 90 : 95, n - 1), e)], [
        `The SD was estimated from the same ${n} values, so use $t$ with $n - 1 = ${n - 1}$ degrees of freedom: ${t}.`,
        `Standard error $${s}/\\sqrt{${n}} = ${X(e, 2)}$, margin $${t} \\times ${X(e, 2)} = ${X(t * e, 1)}$.`,
        `Taking the Normal value ${zc(lv)} instead gives a narrower interval that promises more than it delivers.`,
      ], table(['df', '90%', '95%', '99%'], [...[n - 2, n - 1, n].map((d) => [String(d), ...[90, 95, 99].map((l) => String(tc(l, d)))]), ['Normal', '1.645', '1.96', '2.576']]));
    }],
    [1550, 75, (r) => {
      const n = pick(r, [3, 4, 5, 6, 8, 10, 15, 20, 30]), lv = pick(r, [90, 95, 99]), c = 2 * tCdf(zc(lv), n - 1) - 1, [what, unit, things] = pick(r, WHAT), s = int(r, 3, 40), m = int(r, 50, 200), k = tc(lv, n - 1) / zc(lv), n4 = n * 4, c4 = 2 * tCdf(zc(lv), n4 - 1) - 1;
      return either(r, `From ${n} Normal ${things} with mean ${what} ${m} and sample SD ${s} ${unit}, an analyst reports $${m} \\pm ${zc(lv)} \\times ${s}/\\sqrt{${n}}$ and calls it a ${lv}% interval. Which statement is true?`, [
        [`Its real coverage is below ${lv}%`, `Its real coverage is above ${lv}%`, `When $s$ happens to come out small, the interval is too short, and those cases miss. With ${n - 1} degrees of freedom the real coverage is about ${P(100 * c, 1)}%.`],
        [`An honest ${lv}% interval would be ${P(k, 2)} times as wide`, `An honest ${lv}% interval would be ${P(1 / k, 2)} times as wide`, `The $t$ value for ${n - 1} degrees of freedom is ${tc(lv, n - 1)}, against ${zc(lv)}: a ratio of ${P(k, 2)}.`],
        [`With ${n4} ${things} the same recipe would come closer to its promise`, `With ${n4} ${things} the same recipe would miss as often as now`, `A larger sample pins down $s$. With ${n4} the recipe covers about ${P(100 * c4, 1)}%, against ${P(100 * c, 1)}% now.`],
        ['Its centre is right on average, though the SD was estimated', 'Its centre is off on average, since the SD was estimated', `The centre is the sample mean ${m}, which is unbiased. Estimating the SD spoils the width, not the centre.`],
        ['Dividing by $n$ instead of $n - 1$ in the SD would make it worse', 'Dividing by $n$ instead of $n - 1$ in the SD would put it right', 'That makes the SD smaller and the interval shorter still.'],
        ['It needs a $t$ value even though the data are Normal', 'It would need a $t$ value only if the data were not Normal', 'The $t$ distribution is derived for Normal data. It makes up for the noise in $s$, not for a skewed population.'],
      ]);
    }],
    [1750, 80, (r) => {
      const df = int(r, 2, 24), cut = int(r, 16, 40) / 10, a = 2 * (1 - tCdf(cut, df)), b = 2 * (1 - Phi(cut)), ratio = a / b, one = Math.round(1 / a), oneZ = Math.round(1 / b);
      if (ratio > 400 || ratio < 1.25) return null;
      return pickOf(r, `The curves are the standard Normal and the $t$ distribution with ${df} degrees of freedom. For the $t$ curve, about how often does a value land more than ${P(cut)} from zero? The Normal does so about 1 time in ${gb(oneZ)}.`, `1 time in ${gb(one)}`, [Math.round(1 / a / 5) || 2, oneZ, oneZ * 3, Math.round(Math.sqrt(oneZ * one)), one * 6].filter((v) => Math.abs(Math.log(v / one)) > 0.45 && v > 1).map((v) => `1 time in ${gb(v)}`), [
        `The $t$ curve is lower in the middle and higher in the tails. The area beyond ${cut} on both sides is ${P(a, 4)}, about 1 in ${one}.`,
        `That is ${P(ratio, ratio < 10 ? 1 : 0)} times the Normal's ${P(b, 4)}.`,
        'The extra tail comes from samples whose SD happened to come out small: dividing by a number that is too small throws the ratio far out.',
      ], plot([-5, 5], [0, 0.42], [range(101, (i) => { const x = -5 + i / 10; return [x, Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)]; }), range(101, (i) => { const x = -5 + i / 10; return [x, (tCdf(x + 0.01, df) - tCdf(x - 0.01, df)) / 0.02]; })], [[cut, 0]]));
    }],
  ] },
  { id: 'wald-or-wilson', name: 'Rates near zero', lesson: '7.2', rungs: [
    [1400, 60, (r) => {
      const n = int(r, 15, 90), x = pick(r, [0, 0, 1, 2, 3, n]), p = x / n, h = 1.96 * Math.sqrt((p * (1 - p)) / n), [lo, hi] = wilson(x, n), [things, did] = pick(r, RATES), pc = (v) => `${P(100 * v, 1)}%`;
      return verdict(r, `${x === n ? 'All' : x || 'None'} of ${n} ${things} ${did}. The Wald interval is $\\hat p \\pm 1.96\\sqrt{\\hat p(1 - \\hat p)/n}$. Which statement is right?`, [
        [`The Wald interval is ${pc(p - h)} to ${pc(p + h)}, and that alone shows it is unfit here`, true, x === 0 || x === n ? `With $\\hat p = ${X(p)}$ the plug-in SE is zero, so Wald claims perfect certainty after ${n} tries. The Wilson interval is ${pc(lo)} to ${pc(hi)}.` : `Wald runs below zero, which no rate can do. The Wilson interval, ${pc(lo)} to ${pc(hi)}, stays inside 0 to 100%.`],
        [`A 95% Wilson interval runs from ${pc(lo)} to ${pc(hi)}`, true, `Wilson keeps every rate $p$ whose own standard error $\\sqrt{p(1 - p)/${n}}$ puts it within 1.96 of the data: ${pc(lo)} to ${pc(hi)}.`],
        ['The Normal shape behind the Wald interval needs at least 10 cases of each outcome, and there are fewer', true, `There are ${x} and ${n - x}. With so few the estimate has a lopsided distribution, or none at all.`],
        [`The data show that the true rate is ${x === 0 ? 'zero' : x === n ? '100%' : pc(p)}`, false, `${n} tries cannot settle a rate exactly. Rates anywhere from ${pc(lo)} to ${pc(hi)} are compatible with them.`],
        ['No interval can be given, because the count is too extreme', false, `Extreme counts are informative. They rule out rates ${x > n / 2 ? 'below' : 'above'} about ${pc(x > n / 2 ? lo : hi)}.`],
        ['The Wald interval is safe here, because the trials are independent', false, `Independence is not enough. The Normal shape needs at least 10 of each outcome, and here there are ${x} and ${n - x}.`],
        [`Using $t$ in place of 1.96 would repair the Wald interval`, false, 'The fault is the plug-in standard error and the lopsided shape, not the critical value. A larger multiple of a wrong SE is still wrong.'],
      ].filter((v) => p - h < 0 || x === 0 || x === n || !/^The Wald interval is \S+ to/.test(v[0])), { flip: true });
    }],
    [1650, 80, (r) => {
      const n0 = int(r, 4, 120) / 10, [lv, z2] = pick(r, [[90, 2.706], [95, 3.8416], [99, 6.635]]), need = Math.ceil((z2 * (100 - n0)) / n0 - 1e-9), [things, did] = pick(r, RATES);
      return num(`If none of $n$ ${things} ${did}, the ${lv}% Wilson interval runs from 0 to $\\frac{z^2/n}{1 + z^2/n}$, where $z^2 = ${z2}$. What is the smallest $n$, with none, that lets you claim a rate below ${P(n0)}%?`, need, [
        `Put $u = z^2/n$. The limit $u/(1 + u)$ equals ${P(n0 / 100, 3)} when $u = ${X(n0 / 100, 3)}/${X(1 - n0 / 100, 3)}$.`,
        `So $n = ${z2} \\times ${X((100 - n0) / n0, 3)} = ${X((z2 * (100 - n0)) / n0, 2)}$, and ${gb(need)} is enough.`,
        `Roughly, $n$ clean results support a rate below $${X(z2, 1)}/n$. A run of clean tests says little about rare faults: that is worth remembering when a test suite passes.`,
      ], { near: 1 });
    }],
    [1900, 110, (r) => {
      const n = int(r, 8, 60), p = int(r, 1, 16) / 2, m = (1 - p / 100) ** n;
      if (m < 0.12 || m > 0.9) return null;
      const [things, did] = pick(r, RATES);
      return nums(`The true share of ${things} that ${did} is ${P(p)}%. Teams each sample ${n} and quote the 95% Wald interval. What percentage of teams see none, and so what is the most their coverage can be? Give percentages to 1 decimal place.`, [['See none, %', 100 * m, 0.06], ['Coverage at most, %', 100 * (1 - m), 0.06]], [
        `One team sees none with probability $${X(1 - p / 100, 3)}^{${n}} = ${X(m, 4)}$.`,
        `With $\\hat p = 0$ the plug-in standard error is $\\sqrt{0 \\times 1/${n}} = 0$, so its interval is the single point 0. The truth is ${P(p)}%, so every one of these teams misses.`,
        `Coverage cannot exceed $1 - ${X(m, 3)} = ${X(1 - m, 3)}$, whatever happens for other counts. The promised 95% is out of reach.`,
        'A coverage is a sum over every possible result of its probability times whether that result catches the truth.',
      ]);
    }],
    [1950, 130, (r) => {
      const n = int(r, 4, 40) * 5, x = int(r, 4, Math.floor(n * 0.4)), p = x / n, l = Math.log(x / (n - x)), se = Math.sqrt(1 / x + 1 / (n - x)), back = (v) => 100 / (1 + Math.exp(-v)), lo = back(l - 1.96 * se), hi = back(l + 1.96 * se), [things, did] = pick(r, RATES), h = 196 * Math.sqrt((p * (1 - p)) / n);
      return nums(`${x} of ${n} ${things} ${did}. The log-odds $\\ln\\frac{\\hat p}{1 - \\hat p}$ have standard error $1/\\sqrt{n\\hat p(1 - \\hat p)}$. Build a 95% interval on the log-odds scale, with ± 1.96, and turn its ends back into rates. Give percentages to 1 decimal place.`, [['Lower, %', lo, 0.11], ['Upper, %', hi, 0.11]], [
        `The odds are $${x}/${n - x}$, so the log-odds are ${P(l, 4)}.`,
        `$n\\hat p(1 - \\hat p) = ${x} \\times ${n - x}/${n} \\approx ${X((x * (n - x)) / n, 3)}$, so the standard error is ${P(se, 4)}.`,
        `The interval is ${P(l - 1.96 * se, 3)} to ${P(l + 1.96 * se, 3)} in log-odds. A log-odds $u$ is the rate $\\frac{1}{1 + e^{-u}}$, which gives ${P(lo, 1)}% to ${P(hi, 1)}%.`,
        `The plain interval would be ${P(100 * p - h, 1)}% to ${P(100 * p + h, 1)}%${p * 100 < h ? ', which starts below zero' : ''}. On the log-odds scale the ends can never leave 0 to 100%, and the interval leans towards 50%.`,
      ]);
    }],
  ] },
  { id: 'planning-precision', name: 'Planning for a margin of error', lesson: '7.4', rungs: [
    [1400, 50, (r) => {
      const lv = pick(r, [90, 95, 99]), s = int(r, 5, 60), E = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5, 6]), raw = ((zc(lv) * s) / E) ** 2, [what, unit, things] = pick(r, WHAT);
      if (raw < 25 || raw > 20000) return null;
      return num(`You want mean ${what} to within ±${P(E)} ${unit} at ${lv}% confidence. A pilot suggests an SD of ${s} ${unit}. With $z = ${zc(lv)}$, how many ${things} do you need?`, Math.ceil(raw - 1e-9), [
        `The margin is $z\\sigma/\\sqrt{n}$. Setting it to ${P(E)} gives $n = (z\\sigma/E)^2$.`,
        `$(${zc(lv)} \\times ${s}/${X(E)})^2 = ${X(raw, 2)}$. Round up, or the margin comes out slightly too wide: ${gb(Math.ceil(raw - 1e-9))}.`,
      ], { near: 1 });
    }],
    [1600, 70, (r) => {
      const n = int(r, 40, 250) * 10, a = int(r, 42, 52), b = 100 - a - int(r, 0, 4), E = 98 / Math.sqrt(n), lead = a - b, G = 1.96 * Math.sqrt((a + b - (lead * lead) / 100) * 100 / n);
      if (lead < 1 || lead > 9) return null;
      const clear = lead > G;
      if (Math.abs(lead - G) < 0.5) return null;
      return verdict(r, `A random poll of ${gb(n)} voters has A on ${a}% and B on ${b}%. The report says "margin of error ±${P(E, 1)} points". Which conclusion is sound?`, [
        [`The margin on A's lead is about ±${P(G, 1)}, so the lead ${clear ? 'is more than sampling luck' : 'could be sampling luck'}`, true, `A voter who switches adds to one share and takes from the other, so the lead varies about twice as much as a share: ±${P(G, 1)} points. The lead is ${lead}.`],
        [`The lead of ${lead} has margin ±${P(E, 1)}, so it ${lead > E ? 'is more than sampling luck' : 'could be sampling luck'}`, false, `±${P(E, 1)} belongs to one share. The lead is a difference of two shares that move in opposite directions, so its margin is about double.`],
        [`The lead's margin is ±${P(E * Math.SQRT2, 1)}, by adding two independent variances`, false, `The two shares come from the same voters and are strongly negatively correlated. That makes the lead noisier than two independent polls would.`],
        [`A poll of ${gb(2 * n)} would halve the margin on the lead`, false, `Halving any margin takes four times the sample, ${gb(4 * n)}.`],
        [`The stated margin of ±${P(E, 1)} is about one share at a time, not about the gap between two`, true, 'A margin of error in a poll is worked out for a single share, usually one near a half.'],
        [`To halve every margin, the poll would need about ${gb(4 * n)} voters`, true, 'Margins shrink like one over the square root of the sample size, so half the margin takes four times the people.'],
        ['The margin also allows for people who refused to answer', false, 'A margin of error covers random sampling only. Refusals, wording and lies are biases, and no margin includes them.'],
      ], { flip: true });
    }],
    [1800, 90, (r) => {
      const s = int(r, 4, 30), k = pick(r, [2, 3, 4, 5]), [what, unit] = pick(r, WHAT), E = pick(r, [1, 2, 3, 4]), good = Math.ceil(((1.96 * s) / E) ** 2 - 1e-9), real = 1 + k / 10, needs = real * real;
      if (good < 40) return null;
      return pickOf(r, `From a small pilot, a team guesses that ${what} has SD ${s} ${unit} and plans $n = ${gb(good)}$ for a margin of ±${E} ${unit}. The true SD turns out to be ${P(100 * (real - 1), 0)}% larger. What happens?`, `The margin comes out about ±${P(E * real, 2)}; keeping ±${E} needed about ${P(needs, 2)} times the data`, [
        `The margin comes out about ±${P(E * real, 2)}; keeping ±${E} needed about ${P(real, 2)} times the data`,
        `The margin comes out about ±${P(E * needs, 2)}; keeping ±${E} needed about ${P(needs, 2)} times the data`,
        `The margin stays ±${E}, because $n$ was fixed in advance, but the level falls below 95%`,
        `The margin comes out about ±${P(E / real, 2)}, because a larger SD gives more information`,
      ], [
        `The margin is $z\\sigma/\\sqrt{n}$, in proportion to $\\sigma$: $${E} \\times ${X(real)} = ${X(E * real, 2)}$.`,
        `The sample size needed goes with $\\sigma^2$: $${X(real)}^2 = ${X(needs, 2)}$ times ${gb(good)}, about ${gb(Math.ceil(good * needs))}.`,
        'The interval stays honest: it uses the SD actually observed and simply comes out wider. A plan is only as good as its guess at the SD, so guess on the high side.',
      ]);
    }],
  ] },
  { id: 'overlap-fallacy', name: 'Overlapping intervals', lesson: '7.3', rungs: [
    [1500, 70, (r) => {
      const e1 = int(r, 10, 40) / 10, e2 = int(r, 10, 40) / 10, D = 1.96 * Math.hypot(e1, e2), O = 1.96 * (e1 + e2), at = int(r, 0, 2), gap = round([D * (0.35 + 0.5 * r()), D + (O - D) * (0.25 + 0.5 * r()), O * (1.1 + 0.3 * r())][at], 1), m = int(r, 40, 200), [what, unit] = pick(r, WHAT);
      return fixed(`Two independent groups have mean ${what} ${m} and ${P(m + gap)} ${unit}, with standard errors ${P(e1)} and ${P(e2)}. The plot shows their 95% intervals. What do they say about the difference?`, ['They overlap, and the difference could well be zero', 'They overlap, yet the difference is significant at 5%', 'They do not overlap, and the difference is significant at 5%', 'They do not overlap, yet the difference could well be zero'], at, [
        `The SE of the difference is $\\sqrt{${X(e1)}^2 + ${X(e2)}^2} = ${X(Math.hypot(e1, e2), 2)}$, so its 95% interval is $${X(gap)} \\pm ${X(D, 1)}$: ${iv(gap - D, gap + D, 1)}.`,
        `The two intervals separate only when the gap passes $1.96(${X(e1)} + ${X(e2)}) = ${X(O, 1)}$. The difference is significant from ${P(D, 1)} on.`,
        ['Here the gap is short of both.', 'Here the gap lies between the two thresholds. This is the case that catches people out.', 'Here the gap passes both. Separate intervals always mean a significant difference; overlapping ones settle nothing.'][at],
      ], intervals([[m - 1.96 * e1, m, m + 1.96 * e1, 'A'], [m + gap - 1.96 * e2, m + gap, m + gap + 1.96 * e2, 'B']]));
    }],
    [1700, 90, (r) => {
      const a = pick(r, [3, 6, 5, 8, 9, 12, 20]), b = { 3: 4, 6: 8, 5: 12, 8: 15, 9: 12, 12: 16, 20: 21 }[a], k = int(r, 1, 20) / 20, [e1, e2] = r() < 0.5 ? [a * k, b * k] : [b * k, a * k], h = Math.hypot(e1, e2), [what, unit] = pick(r, WHAT);
      return nums(`Two independent estimates of mean ${what} have standard errors ${P(e1)} and ${P(e2)} ${unit}. For which range of gaps between them do the 95% intervals overlap although the difference is significant at 5%? Give the ends to 2 decimal places.`, [['From', 1.96 * h, 0.011], ['To', 1.96 * (e1 + e2), 0.011]], [
        `Significant: the gap exceeds $1.96\\sqrt{${X(e1)}^2 + ${X(e2)}^2} = 1.96 \\times ${X(h)} = ${X(1.96 * h, 2)}$.`,
        `Overlapping: the gap is less than the two half-widths together, $1.96(${X(e1)} + ${X(e2)}) = ${X(1.96 * (e1 + e2), 2)}$.`,
        'The first is the hypotenuse and the second the two legs laid end to end, so there is always a range between them where judging by eye goes wrong.',
      ]);
    }],
    [1900, 100, (r) => {
      const e = int(r, 8, 40) / 10, h = 1.96 * e, m = int(r, 50, 200), k = pick(r, [1.15, 1.55, 1.7, 1.85, 2.2]), gap = round(h * k, 1), D = h * Math.SQRT2, sig = gap > D, over = gap < 2 * h, [what, unit] = pick(r, WHAT);
      if (Math.abs(gap - D) < 0.1 || Math.abs(gap - 2 * h) < 0.1 || gap - h < 0.1) return null;
      return flawed(r, 'Which line is the first that is wrong? If every line is sound, say so.', `Two independent services have mean ${what} ${m} and ${P(m + gap)} ${unit}. Each mean has standard error ${P(e)}.`, [
        [`The 95% intervals are ${iv(m - h, m + h, 1)} and ${iv(m + gap - h, m + gap + h, 1)}.`, [`The 95% intervals are ${iv(m - e, m + e, 1)} and ${iv(m + gap - e, m + gap + e, 1)}.`, `The 95% intervals are ${iv(m - 2 * h, m + 2 * h, 1)} and ${iv(m + gap - 2 * h, m + gap + 2 * h, 1)}.`], ['One standard error each way makes a 68% interval. For 95% it takes 1.96.', 'The margin is 1.96 standard errors on each side. Here it was taken twice.']],
        [`The true 95% intervals ${over ? 'overlap' : 'do not overlap'}.`],
        [over ? 'Overlap by itself does not decide whether the difference is significant.' : 'Separate intervals already show that the difference is significant at 5%.', over ? 'Since they overlap, the difference is not significant at 5%.' : 'Separate intervals still leave open whether the difference is significant at 5%.', over ? 'Overlap is a stricter test than the one for the difference, so it proves nothing.' : 'A gap wider than both half-widths together is always wider than the margin on the difference.'],
        [`The standard error of the difference is $${X(e)}\\sqrt{2} = ${X(e * Math.SQRT2, 2)}$.`, [`The standard error of the difference is $2 \\times ${X(e)} = ${X(2 * e, 2)}$.`, `The standard error of the difference is $${X(e)}/\\sqrt{2} = ${X(e / Math.SQRT2, 2)}$.`], ['Independent errors combine by their squares, not by plain addition.', 'Two errors together are larger than one. Only averaging makes them smaller.']],
        [`The gap ${P(gap)} is ${sig ? 'more' : 'less'} than $1.96 \\times ${X(e * Math.SQRT2, 2)} = ${X(D, 2)}$, so the difference is ${sig ? '' : 'not '}significant at 5%.`, `The gap ${P(gap)} is more than $1.96 \\times ${X(e)} = ${X(h, 2)}$, so the difference is significant at 5%.`, 'That is the margin of one mean. The gap has to be compared with the margin of the difference.'],
      ], []);
    }],
  ] },
  { id: 'comparing-by-interval', name: 'Intervals for a difference', lesson: '7.7', rungs: [
    [1500, 100, (r) => {
      const n = 6, b = range(n, () => int(r, 40, 99)), d = range(n, () => int(r, -2, 9)), a = b.map((x, i) => x - d[i]), md = mean(d), t = tc(95, n - 1), e = sd(d) / Math.sqrt(n), W = Math.sqrt((sd(a) ** 2 + sd(b) ** 2) / n);
      if (sd(d) < 1 || md < 1 || W < 2.2 * e) return null;
      const f = (q, c = t) => iv(md - c * q, md + c * q), t2 = tc(95, 2 * n - 2);
      return pickOf(r, `Six servers were timed (ms) before and after a patch. Which is the right 95% interval for the mean improvement? Useful values: $t_{0.025} = ${t}$ for ${n - 1} df and ${t2} for ${2 * n - 2} df.`, f(e), [f(W, t2), f(e, 1.96), f(sd(d)), f(e, t2)], [
        `Each server is its own partner, so work with the six improvements: ${list(d)}. Their mean is ${P(md, 3)} and SD ${P(sd(d), 3)}.`,
        `SE $= ${X(sd(d), 3)}/\\sqrt{6} = ${X(e, 3)}$, and $${t} \\times ${X(e, 3)} = ${X(t * e, 2)}$: ${f(e)}.`,
        `Treating the rows as unrelated groups gives an SE of ${P(W, 2)}, because the differences between servers get counted as noise. Pairing subtracts them out.`,
      ], table(['Server', 'Before', 'After'], b.map((x, i) => [i + 1, x, a[i]])));
    }],
    [1600, 90, (r) => {
      const n1 = pick(r, [800, 1000, 1200, 1500, 2000, 2400, 3000, 4000]), n2 = pick(r, [800, 1000, 1500, 2000, 2400, 4000]), p1 = int(r, 30, 150) / 10, p2 = round(p1 + pick(r, [0.6, 0.8, 1, 1.4, 1.8, 2.2, 2.6]), 1), x1 = (n1 * p1) / 100, x2 = (n2 * p2) / 100;
      if (Math.abs(x1 - Math.round(x1)) > 1e-6 || Math.abs(x2 - Math.round(x2)) > 1e-6) return null;
      const e = Math.sqrt((p1 * (100 - p1)) / n1 + (p2 * (100 - p2)) / n2), d = p2 - p1, [page, act] = pick(r, [['checkout', 'bought'], ['sign-up form', 'joined'], ['email', 'replied'], ['landing page', 'clicked'], ['price list', 'asked for a quote']]);
      if (Math.abs(d - 1.96 * e) < 0.03) return null;
      return nums(`The old ${page} was shown to ${gb(n1)} users and ${gb(Math.round(x1))} ${act}. The new one was shown to ${gb(n2)} others and ${gb(Math.round(x2))} ${act}. Find the 95% interval for the rise in the rate, in percentage points to 2 decimal places.`, [['Lower', d - 1.96 * e, 0.012], ['Upper', d + 1.96 * e, 0.012]], [
        `Rates: ${P(p1)}% and ${P(p2)}%, a rise of ${P(d)} points.`,
        `SE $= \\sqrt{\\frac{${X(p1)} \\times ${X(100 - p1)}}{${n1}} + \\frac{${X(p2)} \\times ${X(100 - p2)}}{${n2}}} = ${X(e, 3)}$ points: independent groups, so variances add.`,
        `$${X(d)} \\pm 1.96 \\times ${X(e, 3)}$ gives ${iv(d - 1.96 * e, d + 1.96 * e)}. ${d > 1.96 * e ? 'Zero is outside, so the direction is fairly clear.' : 'Zero is inside, so even the direction is open.'}`,
      ]);
    }],
    [1700, 80, (r) => {
      const base = pick(r, [2, 4, 5, 8, 10, 12, 20]), lo = int(r, 1, 6) / 10 * (base / 4), hi = lo + int(r, 6, 20) / 10 * (base / 4), a = round(lo, 2), b = round(hi, 2), rel = (v) => `${P((100 * v) / base, 0)}%`, [act, who] = pick(r, [['conversion', 'visitors'], ['renewal', 'subscribers'], ['response', 'patients'], ['click-through', 'readers']]);
      return verdict(r, `In a randomised test the ${act} rate was ${base}% on the old version. The 95% interval for the rise on the new one is ${iv(a, b)} percentage points. Which reading is right?`, [
        [`Relative rises from about ${rel(a)} to about ${rel(b)} are all compatible with the data`, true, `Divide by the old rate: $${X(a)}/${base}$ and $${X(b)}/${base}$. The direction is fairly clear and the size is not.`],
        [`A rise of ${P((a + b) / 2, 2)} points fits the data best, but ${P(a * 1.1, 2)} is not ruled out`, true, `The estimate is the middle of the interval. Every value inside it, including ${P(a * 1.1, 2)}, survives a 5% test.`],
        [`A rise of ${P(b * 1.4, 2)} points would be rejected at the 5% level, though the best guess would not`, true, 'The 95% interval holds the values that a two-sided 5% test does not reject. This one lies beyond the upper end.'],
        [`About 95% of ${who} raised their own rate by ${iv(a, b)} points`, false, `The interval is about the average effect. It says nothing about how the effect varies between ${who}.`],
        [`The rise is at least ${P((a + b) / 2, 2)} points with 95% confidence`, false, `That is the middle of the interval, not its floor. The data allow a rise as small as ${P(a, 2)}.`],
        [`Since the interval is ${P(b - a, 2)} points wide, the result is not significant`, false, 'Significance depends on whether zero is inside, not on the width. Zero lies below the lower end.'],
        [`The new rate is between ${rel(a)} and ${rel(b)}`, false, `Those are relative rises. The new rate itself is roughly ${P(base + a, 2)}% to ${P(base + b, 2)}%.`],
      ], { flip: true });
    }],
  ] },
  { id: 'one-sided-bounds', name: 'One-sided bounds', lesson: '7.5', rungs: [
    [1450, 60, (r) => {
      const n = pick(r, [5, 6, 7, 8, 9, 10, 11, 16, 21]), df = n - 1, t = tc(90, df), s = int(r, 5, 40), m = int(r, 60, 300), e = s / Math.sqrt(n), u = m + t * e, [what, unit, things] = pick(r, WHAT), up = r() < 0.5;
      const v = up ? u : m - t * e;
      return num(`${n} ${things} have mean ${what} ${m} and SD ${s} ${unit}. Find the 95% ${up ? 'upper' : 'lower'} confidence bound for the true mean. For ${df} degrees of freedom, $t_{0.05} = ${t}$ and $t_{0.025} = ${tc(95, df)}$. Give 1 decimal place.`, v, [
        `One direction only, so all 5% of the misses go in one tail: use $t_{0.05} = ${t}$.`,
        `SE $= ${s}/\\sqrt{${n}} = ${X(e, 3)}$. Bound: $${m} ${up ? '+' : '-'} ${t} \\times ${X(e, 3)} = ${X(v, 1)}$ ${unit}.`,
        `It is the ${up ? 'upper' : 'lower'} end of a two-sided 90% interval. The price of the tighter bound is saying nothing about the other side.`,
      ], { near: 0.06 });
    }],
    [1700, 80, (r) => {
      const n = pick(r, [6, 8, 9, 10, 12, 16]), df = n - 1, t1 = tc(90, df), t2 = tc(95, df), e = int(r, 10, 60) / 10, m = 5 * int(r, 20, 70), at = int(r, 0, 2), L = round(m + e * [0.6 * t1, (t1 + t2) / 2, 1.25 * t2][at], 1), [what, unit, things] = pick(r, WHAT.filter((w) => w[0] !== 'battery life' && w[0] !== 'basket value'));
      return fixed(`The promise is that mean ${what} stays below ${P(L)} ${unit}. A random ${n} ${things} give mean ${m} with standard error ${P(e)}. For ${df} degrees of freedom, $t_{0.05} = ${t1}$ and $t_{0.025} = ${t2}$. Can the promise be claimed with 95% confidence?`, ['No, by neither route', 'Only if a one-sided bound was chosen before seeing the data', 'Yes, by either route', 'Only with the two-sided interval'], at, [
        `One-sided bound: $${m} + ${t1} \\times ${X(e)} = ${X(m + t1 * e, 1)}$. Upper end of the two-sided interval: $${m} + ${t2} \\times ${X(e)} = ${X(m + t2 * e, 1)}$.`,
        [`The limit ${P(L)} is below both, so means above it are still compatible with the data, although ${m} itself is under.`, `The limit ${P(L)} falls between them. Only the one-sided bound clears it.`, `The limit ${P(L)} is above both.`][at],
        'A one-sided bound is honest when the question was one-sided from the start. Choosing the side after seeing the estimate doubles the miss rate.',
      ]);
    }],
  ] },
  { id: 'error-bars', name: 'What the error bars mean', lesson: '7.6', rungs: [
    [1400, 60, (r) => {
      const n = pick(r, [9, 10, 16, 20, 25, 36]), s = int(r, 6, 30), m = 5 * int(r, 12, 40), t = tc(95, n - 1), e = s / Math.sqrt(n), hs = [s, e, t * e], names = ['one SD', 'one SE', 'the 95% interval'], perm = sample(r, [0, 1, 2], 3), ask = int(r, 0, 2), [what, unit] = pick(r, WHAT), opts = ['A', 'B', 'C'];
      if (t * e > 0.8 * s) return null;
      const say = [`"How long will mine take?" needs the spread of single values: one SD.`, 'The SE alone covers the true mean only about 68% of the time, which is why it looks so impressive.', 'A 95% interval is the one that supports a claim about the true mean.'];
      return fixed(`The same ${n} values of ${what}, with mean ${m} and SD ${s} ${unit}, are drawn three times with different error bars. Which one shows ${names[ask]}?`, [...opts, 'None of them'], perm.indexOf(ask), [
        `SD: ±${s}. SE: $${s}/\\sqrt{${n}} = ${X(e, 2)}$. 95% interval: $${t} \\times ${X(e, 2)} = ${X(t * e, 2)}$.`,
        `So the longest bar is the SD, the shortest the SE, and the interval is a little over twice the SE.`, say[ask],
      ], intervals(perm.map((k, i) => [m - hs[k], m, m + hs[k], opts[i]])));
    }],
    [1650, 70, (r) => {
      const k = pick(r, [5, 8, 10, 12, 20]), acc = int(r, 850, 960) / 10, N = pick(r, [500, 1000, 2000, 5000]), pm = pick(r, [0.2, 0.3, 0.4, 0.5]), E = 1.96 * Math.sqrt((acc * (100 - acc)) / N);
      return verdict(r, `A paper reports a classifier's test accuracy as "${P(acc)} ± ${P(pm)}%". The ± is the SD over ${k} training runs, all scored on the same ${gb(N)} test examples. Which statement is right?`, [
        [`The finite test set alone adds about ±${P(E, 1)} points of uncertainty that this ± leaves out`, true, `Accuracy is a proportion of ${gb(N)} examples: $1.96\\sqrt{${X(acc)} \\times ${X(100 - acc)}/${N}} = ${X(E, 1)}$ points. All runs share the same examples, so rerunning never shows it.`],
        [`The ± describes how much retraining moves the score, not how well the true accuracy is known`, true, 'The SD across runs measures the instability of training. The true accuracy on new data is a different question.'],
        [`Averaging more runs steadies the average, but leaves in the luck of which ${gb(N)} examples were drawn`, true, 'Every run is scored on the same examples, so the luck in choosing them is shared by all the runs.'],
        [`The true accuracy is within ${P(pm)} points of ${P(acc)}% with 95% confidence`, false, `±${P(pm)} is one SD over reruns. It is neither a 95% margin nor about the sampling of test examples.`],
        [`Averaging ${4 * k} runs instead would halve the uncertainty in the true accuracy, as errors shrink with the square root`, false, 'More runs pin down the average over training luck. The error from one shared test set stays exactly where it was.'],
        [`A rival scoring ${P(acc + 2 * pm)}% on another test set of this size is clearly better`, false, `Two test sets differ by luck with SE about ${P((E / 1.96) * Math.SQRT2, 1)} points. A gap of ${P(2 * pm)} is well within that.`],
      ].filter((v) => !/rival/.test(v[0]) || 2 * pm < 1.5 * (E / 1.96) * Math.SQRT2), { flip: true });
    }],
  ] },
  { id: 'which-interval', name: 'Which interval fits', lesson: '7.7', rungs: [
    [1400, 45, (r) => {
      const n = int(r, 6, 40), m = int(r, 3, 60) * 20, [what, unit, things] = pick(r, WHAT), g = int(r, 0, 5), k = int(r, 0, 1), OPTS = ['One-sample t interval', 'Paired t interval', 'Welch interval for two means', 'Wilson interval', 'Interval for a difference of proportions', 'Bootstrap interval'];
      const text = [
        [`the mean ${what} of all ${things}, from a random sample of ${n}`, `average ${what} (${unit}), from ${n} independent ${things}`],
        [`the mean change in ${what} when the same ${n} machines are measured before and after an update`, `the mean gap in ${what} for ${n} twins, one given each treatment`],
        [`the gap in mean ${what} between ${n} ${things} on plan A and ${n + 7} others on plan B, with unequal spreads`, `how much lower mean ${what} is on the new system (${n} ${things}) than on the old one (${n + 4} different ${things})`],
        [`a failure rate, after ${pick(r, [0, 1, 2])} failures in ${m} trials`, `the share of ${things} that breach a limit, after ${pick(r, [1, 2, 3])} breaches in ${m}`],
        [`the rise in sign-up rate from ${m} users shown page A to ${m + 40} others shown page B`, `the gap in cure rate between ${m} treated patients and ${m} controls`],
        [`the 99th percentile of ${what}, from ${m * 5} ${things}`, `the median ${what} of ${m} ${things}, with a long right tail`],
      ][g][k];
      const others = sample(r, range(6).filter((i) => i !== g), 3), opts = [g, ...others].sort((a, b) => a - b).map((i) => OPTS[i]);
      return fixed(`You need an interval for ${text}. Which one fits?`, opts, opts.indexOf(OPTS[g]), [[
        'One mean, SD estimated from the same data: $\\bar x \\pm t_{n-1}\\,s/\\sqrt{n}$.',
        'Each value has a natural partner. Take the differences first; they form one sample.',
        'Two unrelated groups with their own spreads: variances add, and Welch does not assume they are equal.',
        'A rate near zero. The plug-in standard error collapses there, and Wilson does not use it.',
        'Two independent groups of yes or no outcomes: the variances $p(1 - p)/n$ add.',
        'No simple standard error exists for a far quantile or a skewed median. Resample the data.',
      ][g], 'Ask in turn: is the outcome a number or a yes/no? One group or two? If two, are the values paired? Is there a formula for this statistic at all?']);
    }],
    [1750, 100, (r) => {
      const nA = pick(r, [12, 15, 18, 20, 25, 30, 40]), nB = pick(r, [8, 10, 12, 16, 20, 35]), sA = int(r, 5, 40), sB = int(r, 5, 40), v1 = sA * sA / nA, v2 = sB * sB / nB, nu = (v1 + v2) ** 2 / (v1 * v1 / (nA - 1) + v2 * v2 / (nB - 1)), lo = Math.min(nA, nB) - 1, e = Math.sqrt(v1 + v2), d = round(e * pick(r, [1.2, 1.7, 2.5, 3.2]), 1), t = tc(95, lo), h = t * e, [what, unit] = pick(r, WHAT), sig = d > h;
      if (Math.abs(d - h) < 0.1 * h) return null;
      return nums(`Group A: $n = ${nA}$, SD ${sA}. Group B: $n = ${nB}$, SD ${sB}. Mean ${what} is ${P(d)} ${unit} higher in A. Use the safe shortcut for Welch, the smaller $n$ minus 1, for which $t_{0.025} = ${t}$. Find the 95% interval for A minus B (2 decimal places).`, [['Lower', d - h, 0.03], ['Upper', d + h, 0.03]], [
        `SE $= \\sqrt{${sA}^2/${nA} + ${sB}^2/${nB}} = \\sqrt{${X(v1, 2)} + ${X(v2, 2)}} = ${X(e, 3)}$.`,
        `Margin $${t} \\times ${X(e, 3)} = ${X(h, 2)}$, so the interval is ${iv(d - h, d + h)}. ${sig ? 'Zero is outside.' : 'Zero is inside.'}`,
        `The exact Welch formula gives ${P(nu, 1)} degrees of freedom, between the shortcut's ${lo} and $n_A + n_B - 2 = ${nA + nB - 2}$. Fewer degrees of freedom only widen the interval, so the shortcut errs on the safe side.`,
      ]);
    }],
  ] },
];
