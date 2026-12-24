// Chapter 16, the formula sheet and decision guide, second pass: choosing a test, reading a report, tables, code, degrees of freedom, variance rules, models, and planning.
import { int, pick, sample, round, P, X, gb, mean, ss, range, num, nums, table, code, pickOf, square, fixed, tInv, chiInv, WHAT, EVENTS } from './kit.js';

export const film = { 'choose-a-test': '16.1' };

const T = { one: 'One-sample t-test', welch: 'Welch two-sample t-test', pair: 'Paired t-test', anova: 'One-way ANOVA', sign: 'Wilcoxon signed-rank test', mann: 'Mann-Whitney test', krus: 'Kruskal-Wallis test', prop: 'One-proportion z-test', two: 'Two-proportion z-test', fish: 'Fisher exact test', chi: 'Chi-square test of independence', slope: 't-test for a regression slope' };
const WHY = { one: 'One group of numbers against a fixed claimed mean, with nothing odd about the shape.', welch: 'Numbers from two unrelated groups: compare the means, each with its own variance.', pair: 'Each unit gives both numbers, so take differences and test whether they average zero.', anova: 'Numbers in three or more unrelated groups: one test for all the means at once.', sign: 'Linked numbers and a small sample with wild values: use the ranks of the differences.', mann: 'Two unrelated groups, a small sample and wild values: compare ranks, not means.', krus: 'Three or more unrelated groups with wild values and small samples: compare ranks.', two: 'A yes-or-no outcome in two large unrelated groups: compare two proportions.', fish: 'A yes-or-no outcome with counts too small for a Normal approximation: count the tables exactly.', prop: 'A yes-or-no outcome in one large sample, against a claimed share.', chi: 'Both variables are categories and the table is larger than two by two: compare counts with those expected.', slope: 'Two different numbers on each unit, and a question about how one changes with the other.' };
const scene = (r, key) => {
  const [what, unit, things] = pick(r, WHAT), n = int(r, 40, 300), s = int(r, 7, 13), [who, did] = pick(r, EVENTS), c = int(r, 20, 200), big = 'the values look close to bell-shaped', bad = 'with a few values fifty times the rest', g = int(r, 3, 6);
  return { one: `Is mean ${what} equal to the claimed ${c} ${unit}? You have ${n} independent ${things}, and ${big}`, welch: `Does mean ${what} differ between two sites? You have ${n} ${things} from one and ${n + int(r, 5, 50)} others from the second, and ${big}`, pair: `Does an update change mean ${what}? ${n} units were each measured before and after it, and ${big}`, anova: `Does mean ${what} differ among ${g} regions? Each gave ${n} different ${things}, and ${big}`, sign: `Does an update change typical ${what}? Only ${s} units were each measured before and after, ${bad}`, mann: `Does typical ${what} differ between two sites? You have ${s} ${things} from one and ${s + int(r, 1, 4)} others from the second, ${bad}`, krus: `Does typical ${what} differ among ${g} regions? Each gave ${s} different ${things}, ${bad}`, two: `Do two designs differ in the share of ${who} that ${did}? ${n * 10} different ${who} got each design, and hundreds ${did} in both`, fish: `Do two designs differ in the share of ${who} that ${did}? ${s} different ${who} got each design, and only a handful ${did}`, prop: `Is the share of ${who} that ${did} equal to a claimed ${int(r, 20, 60)}%? You have ${n * 10} independent ${who}`, chi: `Does the reason for a complaint (one of ${g} kinds) depend on region (one of ${int(r, 3, 6)})? ${n * 10} complaints were sorted into a table`, slope: `Does ${what} change steadily with temperature? Both were recorded for ${n} ${things}, and the cloud is even about a line` }[key];
};
const NEAR = { one: ['pair', 'prop', 'welch'], welch: ['pair', 'mann', 'anova', 'one'], pair: ['welch', 'sign', 'slope', 'one'], anova: ['krus', 'welch', 'chi'], sign: ['mann', 'pair', 'krus'], mann: ['welch', 'sign', 'krus'], krus: ['anova', 'mann', 'chi'], two: ['welch', 'fish', 'pair', 'prop'], fish: ['two', 'mann', 'prop'], prop: ['one', 'two', 'chi'], chi: ['anova', 'two', 'slope'], slope: ['pair', 'welch', 'chi'] };

export default [
  { id: 'which-tool', name: 'From question to test', lesson: '10.18', rungs: [
    [1250, 50, (r) => { const k = pick(r, Object.keys(T)); return pickOf(r, `${scene(r, k)}. Which test fits best?`, T[k], NEAR[k].map((v) => T[v]), [WHY[k], 'Ask in this order: numbers or categories, how many groups, are values linked, and is there enough well-behaved data for means?']); }],
    [1550, 70, (r) => {
      const [a, b, q] = pick(r, [['welch', 'pair', 'the same units had been measured under both conditions, instead of separate ones'], ['pair', 'welch', 'different units had been used under the two conditions, instead of the same ones'], ['welch', 'mann', 'there were only 8 values per group, two of them fifty times the rest'], ['pair', 'sign', 'only 9 units had been used, and two of the differences were fifty times the rest'], ['welch', 'anova', 'there were four sites instead of two'], ['mann', 'krus', 'there were four sites instead of two'], ['anova', 'krus', 'there were only 7 values per region, some fifty times the rest'], ['two', 'fish', 'only 9 had got each design, and three in all had said yes'], ['anova', 'welch', 'only two regions were compared']]);
      return pickOf(r, `${scene(r, a)}. The plan was: ${T[a].toLowerCase().replace(/^welch/, 'Welch').replace(/^mann-whitney/, 'Mann-Whitney').replace('anova', 'ANOVA')}. Which test would fit if ${q}?`, T[b], [...new Set([a, ...NEAR[b], ...NEAR[a]])].filter((v) => v !== b).slice(0, 3).map((v) => T[v]), [WHY[b], `Before the change it was another matter. ${WHY[a]}`]);
    }],
  ] },
  { id: 'name-that-number', name: 'Which number is which', lesson: '16.6', rungs: [
    [1200, 60, (r) => {
      const [what, unit, things] = pick(r, WHAT), n = int(r, 4, 30) ** 2, s = int(r, 5, 40), se = s / Math.sqrt(n), m = int(r, 50, 300), E = 1.96 * se, k = int(r, 0, 5), al = pick(r, [1, 5, 10]), pw = pick(r, [80, 85, 90]);
      const F = [['the standard error', P(se, 2), `It is the SD of the mean over repeated samples: $${s}/\\sqrt{${n}}$. The number after it is 1.96 times as large.`], ['the margin of error', P(E, 2), 'It is half the width of the interval: 1.96 standard errors.'], ['a statistic that estimates $\\mu$', String(m), 'The sample mean is computed from the data and estimates the population mean.'], ['the probability of a Type I error', `${al}%`, 'That is the level: the chance of rejecting $H_0$ when it is true, chosen in advance.'], ['an estimate of how much single values vary', String(s), `The SD describes single ${things}. It does not shrink as more are collected.`], ['the chance of finding an effect of the planned size', `${pw}%`, 'That is the power: how often the test rejects when the planned effect is real.']], ask = F[k];
      const text = `${gb(n)} ${things} have mean ${what} ${m} ${unit} with SD ${s}. The report gives ${m} ± ${P(E, 2)}, based on ${P(se, 2)}. The test used level ${al}%, planned for ${pw}% power. Which number is ${ask[0]}?`;
      return pickOf(r, text, ask[1], [P(se, 2), P(E, 2), String(m), String(s), `${al}%`, `${pw}%`].filter((v) => v !== ask[1]).filter((_, i) => i !== (k + 2) % 5).slice(0, 4), [ask[2], 'Spread of values, spread of an estimate, and half-width of an interval are three different sizes. Reports often leave out which one they mean.']);
    }],
  ] },
  { id: 'fill-the-report', name: 'Checking a report\'s arithmetic', lesson: '16.6', rungs: [
    [1500, 100, (r) => {
      const se = int(r, 5, 60) / 10, b = round(se * (int(r, 8, 45) / 10) * pick(r, [1, 1, -1]), 1), names = pick(r, [['Price', 'Sales'], ['Load', 'Latency'], ['Rain', 'Yield'], ['Age', 'Income'], ['Dose', 'Response'], ['Speed', 'Wear']]);
      return nums(`One line of a large-sample regression output for ${names[1].toLowerCase()} is shown, with two entries lost. The interval is 95%, estimate ± 1.96 standard errors. Find the standard error and the $t$ statistic. Give 2 decimal places.`, [['Standard error', se, 0.02], ['t', b / se, 0.03]], [
        `The interval is $2 \\times 1.96$ standard errors wide: $(${X(b + 1.96 * se, 2)} - ${b - 1.96 * se < 0 ? `(${X(b - 1.96 * se, 2)})` : X(b - 1.96 * se, 2)})/3.92 = ${X(se, 2)}$.`,
        `Then $t = ${X(b)}/${X(se, 2)} = ${X(b / se, 2)}$.`,
        `${Math.abs(b / se) > 1.96 ? 'It is beyond 1.96 and the interval leaves out zero' : 'It is within 1.96 and the interval includes zero'}. These two facts can never disagree, so any one entry checks the others.`,
      ], table(['Term', 'Estimate', 'SE', 't', '95% interval'], [[names[0], P(b), '?', '?', `${P(b - 1.96 * se, 2)} to ${P(b + 1.96 * se, 2)}`]]));
    }],
    [1750, 110, (r) => {
      const nm = sample(r, ['Price', 'Load', 'Rain', 'Age', 'Dose', 'Speed', 'Depth', 'Heat', 'Size'], 4), bad = int(r, 0, 3), kind = int(r, 0, 2), rows = nm.map(() => { const se = int(r, 2, 20) / 4, t = pick(r, [0.6, 1.1, 1.4, 1.7, 2.4, 2.8, 3.5, 4.2]) * pick(r, [1, 1, -1]), b = round(se * t, 2); return { b, se, t: round(b / se, 2), lo: round(b - 1.96 * se, 2), hi: round(b + 1.96 * se, 2) }; }), q = rows[bad];
      let why;
      if (kind === 0) { q.t = round(q.t * pick(r, [1.5, 0.6, 2]), 2); why = `$${X(q.b)}/${X(q.se)} = ${X(q.b / q.se, 2)}$, not ${P(q.t)}.`; } else if (kind === 1) { const s = round(1.96 * q.se * 0.6, 2); q.lo = round(q.lo + s, 2); q.hi = round(q.hi + s, 2); why = `An interval of this kind is centred on its estimate. This one is centred on ${P((q.lo + q.hi) / 2, 2)}, not ${P(q.b)}.`; } else { q.lo = round(q.b - q.se, 2); q.hi = round(q.b + q.se, 2); why = `The half-width should be $1.96 \\times ${X(q.se)} = ${X(1.96 * q.se, 2)}$. This interval reaches only one standard error each way.`; }
      return fixed('A large-sample regression output gives 95% intervals as estimate ± 1.96 standard errors. One line cannot be right. Which?', nm, bad, [why, 'Three quick checks for any line: $t$ is estimate over standard error, the interval is centred on the estimate, and its half-width is about twice the standard error.'], table(['Term', 'Est.', 'SE', 't', '95% interval'], rows.map((v, i) => [nm[i], P(v.b), P(v.se), P(v.t), `${P(v.lo)} to ${P(v.hi)}`])));
    }],
    [1950, 120, (r) => {
      const s1 = int(r, 10, 30) / 10, s2 = int(r, 10, 40) / 10, z1 = int(r, 21, 32) / 10, z2 = int(r, 2, 17) / 10, a = round(s1 * z1, 1), b = round(s2 * z2, 1), se = Math.hypot(s1, s2), z = (a - b) / se, [what] = pick(r, WHAT);
      if (Math.abs(Math.abs(z) - 1.96) < 0.1) return null; const sig = Math.abs(z) > 1.96, S = (v) => `The difference is ${v} standard errors: ${v === P(z, 2) && !sig ? 'not significant' : Number(v.replace('−', '-')) > 1.96 ? 'significant' : 'not significant'}`;
      return pickOf(r, `Two separate studies estimate the effect of a change on mean ${what}. Study A: ${P(a)}, standard error ${P(s1)}, significant at 5%. Study B: ${P(b)}, standard error ${P(s2)}, not significant. Is A's effect different from B's, at the 5% level?`, S(P(z, 2)), ['Yes, since one is significant and the other is not', S(P((a - b) / (s1 + s2), 2)), S(P((a - b) / s1, 2)), S(P((a - b) / Math.abs(s1 - s2 || 1), 2))], [
        `Test the difference itself: $${X(a)} - ${X(b)} = ${X(a - b)}$, with standard error $\\sqrt{${X(s1)}^2 + ${X(s2)}^2} \\approx ${X(se, 4)}$.`,
        `$${X(a - b)}/${X(se, 4)} \\approx ${X(z, 2)}$, ${sig ? 'beyond' : 'short of'} 1.96.`,
        'That one result crosses a line and another does not says nothing about their difference. Two nearly equal results can sit on either side of the line.',
      ]);
    }],
  ] },
  { id: 'degrees-of-freedom', name: 'Counting degrees of freedom', lesson: '16.4', rungs: [
    [1400, 60, (r) => {
      const n = int(r, 8, 60), m = int(r, 8, 60), k = int(r, 3, 6), c = int(r, 3, 6), [what, , things] = pick(r, WHAT), p = int(r, 2, 6), at = int(r, 0, 7);
      const [text, a, wrong, why] = [
        [`a one-sample t-test on mean ${what} of ${n} ${things}`, n - 1, [n, n - 2, n + 1], 'One mean is estimated before the spread is measured.'],
        [`a paired t-test on ${pick(r, ['noise level', 'power use', 'run time'])} from ${n} machines, each measured twice`, n - 1, [2 * n - 2, 2 * n - 1, n], `Only the ${n} differences are used, and their one mean is estimated.`],
        [`a pooled two-sample t-test on ${what} with groups of ${n} and ${m}`, n + m - 2, [n + m - 1, n + m, Math.min(n, m) - 1], 'Two means are estimated, one per group.'],
        [`the slope in a straight-line fit of ${what} on temperature, from ${n} ${things}`, n - 2, [n - 1, n, 1], 'Two numbers are estimated, the intercept and the slope.'],
        [`a coefficient in a regression of ${what} with an intercept and ${p} predictors, from ${n + 20} ${things}`, n + 19 - p, [n + 20 - p, n + 19, p], `${p + 1} numbers are estimated: the intercept and ${p} slopes.`],
        [`a chi-square test of independence on a table of ${k} rows and ${c} columns, ${gb(n * 10)} cases`, (k - 1) * (c - 1), [k * c - 1, k * c, k + c - 2, n * 10 - 1], 'With row and column totals fixed, only that many cells can be filled freely. The number of cases does not enter.'],
        [`a chi-square test of whether ${gb(n * 10)} rolls fit a fair die with ${k + 4} faces`, k + 3, [k + 4, n * 10 - 1, k + 2], 'The counts must add up to the total, so the last one is fixed by the others.'],
        [`the within-groups (denominator) part of an ANOVA on ${what}, ${k} groups of ${n} ${things}`, k * n - k, [k - 1, k * n - 1, k * n, n - 1], 'One mean is estimated in each group.'],
      ][at];
      return pickOf(r, `How many degrees of freedom belong to ${text}?`, String(a), [...new Set(wrong)].filter((v) => v !== a && v > 0).map(String), [why, `So ${a}. Degrees of freedom count the pieces of information left after estimating what the test needs.`]);
    }],
  ] },
  { id: 'critical-tables', name: 'Reading a table of critical values', lesson: '16.4', rungs: [
    [1350, 60, (r) => {
      const n = int(r, 5, 31), [what, unit, things] = pick(r, WHAT), i = int(r, 0, 2), L = [90, 95, 99], q = [0.95, 0.975, 0.995], v = (df, j) => tInv(q[j], df).toFixed(3), m = int(r, 30, 200), se = int(r, 5, 50) / 10;
      return pickOf(r, `${n} ${things} have mean ${what} ${m} ${unit} and estimated standard error ${P(se)}. The table gives two-sided critical values of $t$. Which multiplier goes into the ${L[i]}% interval for the mean?`, v(n - 1, i), [v(n, i), v(n - 1, (i + 1) % 3), v(n - 1, (i + 2) % 3), v(n - 2, i)], [
        `One sample of ${n} leaves ${n - 1} degrees of freedom, so read the row for ${n - 1}, not ${n}.`,
        `The column for ${L[i]}% gives ${v(n - 1, i)}, so the interval is ${m} ± $${v(n - 1, i)} \\times ${X(se)}$.`,
        'The last row is the Normal. Every row above it is larger, since the SD had to be estimated.',
      ], table(['df', '90%', '95%', '99%'], [...[n - 2, n - 1, n].map((d) => [d, v(d, 0), v(d, 1), v(d, 2)]), ['Normal', '1.645', '1.960', '2.576']]));
    }],
    [1600, 80, (r) => {
      const chi = r() < 0.5, df = chi ? int(r, 1, 12) : int(r, 4, 40), a = [0.1, 0.05, 0.01], cr = a.map((u) => (chi ? chiInv(1 - u, df) : tInv(1 - u / 2, df))), z = int(r, 0, 3), g = 0.15 + 0.7 * r(), s = z === 0 ? cr[0] * (0.4 + 0.5 * r()) : z === 3 ? cr[2] * (1.05 + 0.4 * r()) : cr[z - 1] + g * (cr[z] - cr[z - 1]), st = round(s, 2), B = ['more than 0.10', 'between 0.05 and 0.10', 'between 0.01 and 0.05', 'less than 0.01'];
      if (cr.some((c) => Math.abs(c - st) < 0.02)) return null;
      return fixed(`${chi ? `A chi-square statistic is ${P(st)}` : `A two-sided t-test gives $t = ${X(r() < 0.3 ? -st : st)}$`}, with ${df} degree${df > 1 ? 's' : ''} of freedom. The table gives the critical values for three levels. What can be said about the p-value?`, B, z, [
        z === 0 ? `${P(st)} falls short even of ${P(cr[0], 3)}, so the test would not reject at 10%.` : z === 3 ? `${P(st)} passes ${P(cr[2], 3)}, so the test rejects even at 1%.` : `${P(st)} passes ${P(cr[z - 1], 3)} but not ${P(cr[z], 3)}: rejected at ${100 * a[z - 1]}%, not at ${100 * a[z]}%.`,
        'The p-value is the strictest level at which the test would still reject, so the table pins it between two columns.',
        chi ? 'Only large values of chi-square count against $H_0$, so the table has one tail.' : 'For a two-sided test only the size of $t$ matters, not its sign.',
      ], table(['Level', '0.10', '0.05', '0.01'], [['Critical', ...cr.map((c) => c.toFixed(3))]]));
    }],
  ] },
  { id: 'statistics-code', name: 'What the code really does', lesson: '16.9', rungs: [
    [1350, 80, (r) => {
      const n = int(r, 4, 5), x = range(n, () => int(r, 2, 40)), v = ss(x), k = int(r, 0, 2), call = ['np.std(x)', 'x.std(ddof=1)', 'stats.sem(x)'][k], V = [Math.sqrt(v / n), Math.sqrt(v / (n - 1)), Math.sqrt(v / (n - 1) / n)];
      if (new Set(x).size < 3) return null;
      return pickOf(r, `What does the last line print? The mean of these values is ${P(mean(x))}, and their squared deviations from it add up to ${P(v)}.`, P(V[k], 2), [...V, v / (n - 1), v / n].filter((_, i) => i !== k).map((u) => P(u, 2)), [
        ['numpy divides by $n$ unless told otherwise', '`ddof=1` makes numpy divide by $n - 1$', 'The standard error uses $n - 1$ for the SD, then divides by $\\sqrt n$'][k].replace(/`/g, '') + `: ${[`$\\sqrt{${X(v)}/${n}}$`, `$\\sqrt{${X(v)}/${n - 1}}$`, `$\\sqrt{${X(v)}/${n - 1}}/\\sqrt{${n}}$`][k]} $= ${X(V[k], 2)}$.`,
        k === 0 ? `For a sample, pass ddof=1 to get ${P(V[1], 2)}.` : `The bare np.std(x) would give ${P(V[0], 2)}.`,
        'pandas already divides by $n - 1$, so the same data can give two answers in one script.',
      ], code(['import numpy as np', 'from scipy import stats', `x = np.array([${x.join(', ')}])`, `print(round(${call}, 2))`]));
    }],
    [1500, 60, (r) => {
      const c = int(r, 20, 200), k = pick(r, ['one', 'welch', 'pair', 'mann', 'krus', 'chi', 'slope', 'fish', 'sign']), C = { one: `stats.ttest_1samp(a, ${c})`, welch: 'stats.ttest_ind(a, b, equal_var=False)', pair: 'stats.ttest_rel(a, b)', mann: 'stats.mannwhitneyu(a, b)', sign: 'stats.wilcoxon(a, b)', krus: 'stats.kruskal(a, b, c)', chi: 'stats.chi2_contingency(table)', slope: 'stats.linregress(a, b)', fish: 'stats.fisher_exact(table)', anova: 'stats.f_oneway(a, b, c)', two: 'proportions_ztest([k1, k2], [n1, n2])', prop: 'stats.binomtest(k, n, 0.5)', pool: 'stats.ttest_ind(a, b)' }, q = scene(r, k).replace(/claimed \d+/, `claimed ${c}`);
      return pickOf(r, `${q}. Which call runs a suitable test?`, C[k], (k === 'welch' ? ['pair', 'one', 'anova'] : NEAR[k]).map((v) => C[v]), [WHY[k], { welch: 'Without equal_var=False the same call pools the variances.', pair: 'The name says it: rel for related samples, ind for independent ones.', sign: 'wilcoxon is for linked values, mannwhitneyu for separate groups.', mann: 'mannwhitneyu is for separate groups, wilcoxon for linked values.' }[k] ?? 'The call is only as good as the question put to it: check the design first.']);
    }],
    [1700, 90, (r) => {
      const n = int(r, 60, 900), k = int(r, 0, 4), [q, sc] = [[0.95, 'x.std(ddof=1) / n**0.5'], [0.975, 'x.std(ddof=1) / n**0.5'], [0.995, 'x.std(ddof=1) / n**0.5'], [0.9, 'x.std(ddof=1) / n**0.5'], [0.99, 'x.std(ddof=1) / n**0.5']][k], lv = [90, 95, 99, 80, 98][k], [what] = pick(r, WHAT);
      return pickOf(r, `x holds ${n} independent values of ${what}. About how often does an interval made by this script catch the population mean?`, `${lv}% of the time`, [`${P(100 * q)}% of the time`, `${P(100 - 4 * (100 - 100 * q))}% of the time`, `${lv === 95 ? 90 : 95}% of the time`, `${P(100 - (100 - 100 * q) / 2)}% of the time`], [
        `ppf(${q}) is the point with ${P(100 * q)}% of the area to its left, so ${P(100 - 100 * q)}% lies beyond it.`,
        `The interval goes that far both ways, and can miss on either side: $2 \\times ${P(100 - 100 * q)}\\% = ${P(200 - 200 * q)}\\%$.`,
        `A 95% interval needs ppf(0.975). Writing 0.95 there gives only 90%.`,
      ], code([`n = len(x)`, `m = x.mean()`, `se = ${sc}`, `z = stats.norm.ppf(${q})`, 'print(m - z*se, m + z*se)']));
    }],
  ] },
  { id: 'variance-toolkit', name: 'Squares, links and mixtures', lesson: '16.2', rungs: [
    [1350, 80, (r) => {
      const m = int(r, 3, 40), s = int(r, 2, 15), k = pick(r, [1, 1, 2, 3, 5, 10]), [thing, cost] = pick(r, [['The side of a square tile', 'area'], ['The error of a forecast', 'penalty, the error squared'], ['The current in a wire', 'heating, the current squared'], ['The speed of a car', 'energy, the speed squared']]), v = k * (m * m + s * s);
      if (m <= s) return null;
      const off = [m * m, (m + s) ** 2, m * m - s * s, (m - s) ** 2], ask = `${thing} varies, with mean ${m} and SD ${s}. What is the mean ${cost}${k > 1 ? `, times ${k}` : ''}?`;
      return (k > 1 ? (steps) => square(r, ask, (a, b) => gb(a * b), [m * m + s * s, off], [k, [k * k]], steps) : (steps) => pickOf(r, ask, gb(v), sample(r, off, 3).map((w) => gb(w)), steps))([
        `The variance is the mean square minus the squared mean, so the mean square is $${m}^2 + ${s}^2 = ${m * m + s * s}$.`,
        k > 1 ? `Times ${k}: ${gb(v)}. A constant comes straight out of a mean.` : `Squaring the mean gives only ${gb(m * m)}. The spread adds the other ${gb(s * s)}.`,
        'Values above the mean gain more by squaring than values below it lose. So the mean of a square is always more than the square of the mean.',
      ]);
    }],
    [1650, 100, (r) => {
      const a = int(r, 2, 12), b = int(r, 2, 12), rho = pick(r, [-0.8, -0.6, -0.5, -0.4, -0.2, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), c = rho * a * b;
      return nums(`$X$ and $Y$ have SDs ${a} and ${b} and correlation $${rho}$. Find the SDs of $X + Y$ and of $X - Y$. Give 2 decimal places.`, [['SD of X + Y', Math.sqrt(a * a + b * b + 2 * c), 0.011], ['SD of X − Y', Math.sqrt(a * a + b * b - 2 * c), 0.011]], [
        `Covariance: $${rho} \\times ${a} \\times ${b} = ${X(c)}$.`,
        `Sum: $${a * a} + ${b * b} ${c < 0 ? '-' : '+'} 2 \\times ${X(Math.abs(c))} = ${X(a * a + b * b + 2 * c)}$. Difference: $${a * a} + ${b * b} ${c < 0 ? '+' : '-'} 2 \\times ${X(Math.abs(c))} = ${X(a * a + b * b - 2 * c)}$.`,
        rho > 0 ? 'Values that rise together partly cancel in a difference. That is what makes paired designs work.' : 'Values that move against each other partly cancel in a sum. That is why mixed holdings are steadier.',
      ]);
    }],
    [1900, 120, (r) => {
      const w = int(r, 1, 9) / 10, m1 = int(r, 10, 60), m2 = m1 + int(r, 5, 60), s1 = int(r, 2, 15), s2 = int(r, 2, 15), W = w * s1 ** 2 + (1 - w) * s2 ** 2, B = w * (1 - w) * (m2 - m1) ** 2, [what, unit, things] = pick(r, WHAT);
      return nums(`A share ${w} of ${things} are of kind A, with mean ${what} ${m1} ${unit} and SD ${s1}. The rest are of kind B, with mean ${m2} and SD ${s2}. Find the SD of all of them together, and the share of the variance that comes from the gap between the kinds, in percent. Give 1 decimal place.`, [['Overall SD', Math.sqrt(W + B), 0.06], ['Between, %', (100 * B) / (W + B), 0.11]], [
        `Within the kinds, on average: $${w} \\times ${s1 ** 2} + ${X(1 - w)} \\times ${s2 ** 2} = ${X(W, 2)}$.`,
        `Between the kinds: the mean is ${m1} or ${m2}, with variance $${w} \\times ${X(1 - w)} \\times ${m2 - m1}^2 = ${X(B, 2)}$.`,
        `Together ${P(W + B, 2)}, so the SD is ${P(Math.sqrt(W + B), 2)}, and the gap accounts for ${P((100 * B) / (W + B), 1)}%.`,
        'Averaging the two variances alone would miss the second part. This split into within and between is what ANOVA and stratified sampling run on.',
      ]);
    }],
  ] },
  { id: 'which-model', name: 'Recognising the standard models', lesson: '16.3', rungs: [
    [1400, 60, (r) => {
      const k = int(r, 0, 5), l = int(r, 2, 9), t = int(r, 2, 8), n = int(r, 10, 80), p = int(r, 1, 9) / 10, B = (a, b) => `Binomial, $n = ${a}$, $p = ${X(b)}$`, Po = (a) => `Poisson, mean ${P(a)}`, G = (a) => `Geometric, $p = ${X(a)}$`, E = (a) => `Exponential, mean ${P(a, 3)}`, U = (a, b) => `Uniform from ${a} to ${b}`, thing = pick(r, ['Calls', 'Faults', 'Orders', 'Alarms', 'Emails', 'Requests']), act = pick(r, ['is returned', 'passes', 'is late', 'fails', 'is opened', 'is faulty']), per = pick(r, ['hour', 'minute', 'day']);
      const [q, a, w, why] = [
        [`${thing} arrive independently at a steady ${l} per ${per}. Which model fits the number arriving in ${t} ${per}s?`, Po(l * t), [Po(l), E(1 / l), B(t, l / 10), E(l * t)], `Independent events at a steady rate, counted over a stretch: Poisson, with mean $${l} \\times ${t}$.`],
        [`${thing} arrive independently at a steady ${l} per ${per}. Which model fits the wait, in ${per}s, for the next one?`, E(1 / l), [E(l), Po(l), G(1 / l), U(0, l)], `A wait between independent events at a steady rate is exponential, with mean one over the rate.`],
        [`Each item independently ${act} with chance ${p}. Which model fits the number, out of ${n} items, for which that happens?`, B(n, p), [Po(n * p), G(p), B(n, round(1 - p, 1)), U(0, n)].filter((v) => v !== B(n, p)), 'A fixed number of independent tries, each yes or no with the same chance: binomial.'],
        [`Each item independently ${act} with chance ${p}. ${gb(n * 50)} items are at hand. They are tested one at a time until this first happens. Which model fits the number tested?`, G(p), [B(n, p), Po(1 / p), E(1 / p), G(round(1 - p, 1))].filter((v) => v !== G(p)), 'Counting tries until the first success is geometric. The number of tries is not fixed in advance.'],
        [`A clock is read at a moment chosen without looking. Buses leave exactly every ${n} minutes. Which model fits the wait for the next bus?`, U(0, n), [E(n), E(n / 2), U(0, 2 * n), Po(n)], 'Every moment within the gap is equally likely, and the wait cannot pass the gap: uniform.'],
        [`${thing} are logged for a year: each day's total is a sum of thousands of small independent parts, with mean ${n * 100} and SD ${n * l}. Which model fits the daily total?`, `Normal, mean ${n * 100}, SD ${n * l}`, [E(n * 100), U(0, n * 200), `Normal, mean ${n * 100}, SD ${P((n * l) / Math.sqrt(365), 1)}`, G(0.1)], 'A sum of many small independent parts is close to Normal. The SD given is already that of one daily total.'],
      ][k];
      return pickOf(r, q, a, w, [why, `Ask what is counted or measured, whether the number of tries is fixed, and whether there is a limit.`]);
    }],
    [1750, 90, (r) => {
      const kind = int(r, 0, 2), p = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), n = int(r, 2, 20) * 20, m = kind === 1 ? n * p : pick(r, [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 24, 25, 30]), v = kind === 0 ? m : kind === 1 ? m * (1 - p) : round(m * pick(r, [2, 2.5, 3, 4, 5]), 1), thing = pick(r, ['faults per day', 'goals per season', 'calls per hour', 'late trains per week', 'typos per chapter', 'visits per patient', 'claims per office']), sv = round(v * (0.99 + 0.02 * r()), 1);
      const A = [`Poisson with mean ${P(m)}`, `Binomial with $p$ near ${P(kind === 1 ? p : 0.5)}`, 'Neither: something makes the counts clump or the rate vary'];
      return fixed(`Thousands of counts of ${thing} have mean ${P(m)} and variance ${P(sv)}. Which description fits?`, A, kind, [
        ['For a Poisson count the variance equals the mean, as here.', `For a binomial the variance is $1 - p$ times the mean. Here $${X(sv)}/${X(m)} = ${X(sv / m, 2)}$, so $p$ is about ${P(p)} and $n$ about ${gb(Math.round(m / p))}.`, `The variance is ${P(sv / m, 1)} times the mean. A Poisson count allows 1, and a binomial less than 1.`][kind],
        ['Equal mean and variance do not prove the model, but nothing here speaks against it.', 'A ceiling on the count holds the spread below the mean.', 'Events that come in bursts, or a rate that differs from case to case, both raise the variance. Standard errors from a Poisson formula would then be too small.'][kind],
      ]);
    }],
  ] },
  { id: 'plan-a-study', name: 'Planning the size of a study', lesson: '9.6', rungs: [
    [1650, 100, (r) => {
      const [what, unit] = pick(r, WHAT), s = int(r, 5, 50), E = Math.max(1, Math.round(s * (0.12 + 0.3 * r()))), k = int(r, 0, 1), a = Math.ceil((1.96 * s / E) ** 2 - 1e-9), b = Math.ceil((2 * 2.802 ** 2 * s * s) / (E * E) - 1e-9), one = Math.ceil((2.802 * s / E) ** 2), ans = k ? b : a;
      return pickOf(r, `${what[0].toUpperCase()}${what.slice(1)} has SD ${s} ${unit}. ${k ? `Two groups are to be compared. A true difference of ${E} should be found with 80% power at the two-sided 5% level (2.802 standard errors). How many per group?` : `One group is to be measured so that its mean is known to within ±${E}, with 95% confidence. How many are needed?`}`, gb(ans), [a, b, one, Math.ceil(2 * (1.96 * s / E) ** 2), Math.ceil(ans / 4), ans * 2].filter((v) => v !== ans).slice(0, 4).map((v) => gb(v)), k ? [
        `The standard error of a difference is $${s}\\sqrt{2/n}$, and ${E} must be 2.802 of them.`,
        `$n = 2 \\times 2.802^2 \\times ${s}^2/${E}^2$, rounded up: ${gb(b)}.`,
        `Estimating one mean to within ±${E} would take only ${gb(a)}. A comparison has two noisy means, and power asks for room beyond the cut-off.`,
      ] : [
        `The margin is $1.96 \\times ${s}/\\sqrt n$, and it must be at most ${E}.`,
        `$n = (1.96 \\times ${s}/${E})^2$, rounded up: ${gb(a)}.`,
        `This gives precision, not power. To detect a difference of ${E} between two groups would take ${gb(b)} in each.`,
      ]);
    }],
    [2000, 130, (r) => {
      const s = int(r, 5, 40), E = Math.max(1, Math.round(s * (0.05 + 0.1 * r()))), m = int(r, 5, 40), rho = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2]), n0 = (1.96 * s / E) ** 2, de = 1 + (m - 1) * rho, c = Math.ceil((n0 * de) / m - 1e-9), [box, inner] = pick(r, [['schools', 'pupils'], ['wards', 'patients'], ['shops', 'customers'], ['villages', 'households'], ['servers', 'requests']]);
      return num(`You want a mean to within ±${E} with 95% confidence. Single values have SD ${s}. You will sample ${box} at random and measure ${m} ${inner} in each. Values within one correlate at ${rho}, which multiplies the variance of the mean by $1 + ${m - 1} \\times ${rho}$. How many ${box} are needed?`, c, [
        `With independent ${inner}: $(1.96 \\times ${s}/${E})^2 = ${X(n0, 1)}$ of them.`,
        `The variance is multiplied by ${P(de)}, so $${X(n0, 1)} \\times ${X(de)} = ${X(n0 * de, 1)}$ ${inner} are needed.`,
        `At ${m} from each: $${X((n0 * de) / m, 2)}$, rounded up to ${c}.`,
        `However many ${inner} are measured in each, at least about ${Math.ceil(n0 * rho)} ${box} are needed, since values within one repeat each other.`,
      ]);
    }],
    [2150, 160, (r) => {
      const k = int(r, 2, 9), N = int(r, 4, 60) * 50, q = Math.sqrt(k), c = N / (1 + q), m = (N - c) / k, even = N / (k + 1), [who, kind, old] = pick(r, [['users', 'new pages', 'the old page'], ['patients', 'doses', 'a placebo'], ['plots', 'fertilisers', 'no treatment'], ['pupils', 'teaching plans', 'the present plan'], ['shops', 'price labels', 'the present label']]);
      return num(`${k} ${kind} will each be compared with ${old}, not with each other. ${gb(N)} ${who} are shared out at random: equal numbers to each of the ${k}, and a control group of its own size. All values have the same SD. How many ${who} in the control group make the ${k} estimated differences most precise? Give the nearest whole number.`, c, [
        `With $c$ controls and $m$ in each other group, a difference has variance $\\sigma^2(1/c + 1/m)$, where $m = (${N} - c)/${k}$.`,
        `So make $\\frac1c + \\frac{${k}}{${N} - c}$ small. Its slope is zero when $\\frac{1}{c^2} = \\frac{${k}}{(${N} - c)^2}$, that is $${N} - c = \\sqrt{${k}}\\,c$.`,
        `$c = ${N}/(1 + \\sqrt{${k}}) \\approx ${X(c, 1)}$, which leaves about ${P(m, 0)} for each of the others: $\\sqrt{${k}}$ times fewer.`,
        `The variance is then $${X(1000 * (1 / c + 1 / m), 3)}\\,\\sigma^2/1000$. Equal groups would give $${X(2000 / even, 3)}\\,\\sigma^2/1000$. The control serves in every comparison, so it deserves more.`,
      ], { near: 1 });
    }],
  ] },
];
