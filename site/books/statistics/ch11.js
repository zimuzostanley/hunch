// Chapter 11, second pass: does it matter, how big in which units, many tests, forking paths, peeking, the winner's curse, falling back, how many findings are true, mixed groups and missing cases.
import { int, pick, sample, shuffle, round, P, X, gb, sum, asc, range, distinct, list, num, nums, table, pickOf, square, fixed, plot, intervals, order, flawed, verdict, Phi, bell, MOVES, WHAT, either } from './kit.js';

export const film = { 'multiple-testing': '11', 'false-findings': '11.3' };

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pct = (x, d = 1) => `${P(100 * x, d)}%`;
const TESTED = [['a new checkout page', 'sales'], ['a shorter form', 'sign-ups'], ['a reminder email', 'renewals'], ['a new parcel box', 'repeat orders'], ['a reading scheme', 'test scores'], ['a loyalty card', 'visits'], ['a coaching app', 'step counts'], ['a new layout', 'orders']];
const RISK = [['a new drug', 'nausea'], ['a night shift', 'accidents'], ['a cheaper part', 'faults'], ['a new diet', 'headaches'], ['a longer drive', 'back pain'], ['an old boiler', 'leaks'], ['a new vaccine', 'fever'], ['a wetter climate', 'mould']];
/** Things tried, and what the people counted did. */
const DO = [['a new checkout page', 'buy'], ['a shorter form', 'sign up'], ['a reminder email', 'renew'], ['a loyalty card', 'come back'], ['a coaching app', 'exercise daily'], ['a reading scheme', 'pass'], ['a free trial', 'subscribe'], ['a later deadline', 'finish']];
/** Chance of ever passing 1.96 in an A/A test with this many equally spaced looks. */
const LOOKS = [[2, 8.3], [3, 10.7], [4, 12.6], [5, 14.2], [10, 19.3], [20, 24.8], [50, 32]];
const bhCount = (p, q) => { let k = 0; p.forEach((x, i) => { if (x <= (q * (i + 1)) / p.length + 1e-12) k = i + 1; }); return k; };
const holmCount = (p, a) => { let k = 0; while (k < p.length && p[k] <= a / (p.length - k) + 1e-12) k++; return k; };
/** Kinds that the method itself brings about, so that splitting by them hides part of its effect. */
const LATER = [['Low blood pressure', 'High blood pressure', 'patients', 'who had no stroke', 'method B lowers blood pressure'], ['Dry soil', 'Wet soil', 'plots', 'free of rot', 'method B drains the soil'], ['Short queue', 'Long queue', 'servers', 'that kept to the time limit', 'method B shortens queues'], ['Good sleep', 'Poor sleep', 'people', 'free of headaches', 'method B improves sleep'], ['Regular saver', 'Not a regular saver', 'customers', 'who stayed out of debt', 'method B gets people to save']];
const SPLIT = [['Small stones', 'Large stones', 'patients', 'cured'], ['Easy cases', 'Hard cases', 'claims', 'settled'], ['Young trees', 'Old trees', 'trees', 'saved'], ['Short routes', 'Long routes', 'parcels', 'on time'], ['Simple repairs', 'Complex repairs', 'phones', 'fixed']];

export default [
  { id: 'does-it-matter', name: 'Significant, or important?', lesson: '11.6', rungs: [
    [1250, 50, (r) => {
      const [t, m] = pick(r, TESTED), kind = int(r, 0, 3), z = int(r, 4, 20) / 4, u = () => r(), [lo, hi] = [[z * (1.15 + 0.4 * u()), z * (2 + 1.5 * u())], [z * (0.08 + 0.2 * u()), z * (0.5 + 0.35 * u())], [-z * (0.2 + 0.5 * u()), z * (0.3 + 0.5 * u())], [-z * (1.2 + 1.5 * u()), z * (1.5 + 2 * u())]][kind].map((x) => round(x, 2));
      return fixed(`${cap(t)} is tested. A change in ${m} of less than ${P(z)}% either way would not be worth acting on. The 95% interval for the change is ${P(lo)}% to ${P(hi)}%. The marks show 0 and ± ${P(z)}. What does the test say?`, ['It helps, by enough to matter', 'It helps, but too little to matter', 'Any effect is too small to matter', 'Nothing useful: too little data'], kind, [
        ['The whole interval is beyond the smallest change worth having.', 'Zero is outside, so the data are hard to square with no effect at all. The whole interval is inside the band of changes too small to act on.', 'Zero is inside, so there may be no effect. But the interval is narrow, and even its ends are too small to matter. That is a useful answer.', 'The interval holds changes that would be welcome and changes that would be harmful. It has ruled out hardly anything.'][kind],
        'Decide the smallest effect worth having first, then read the interval against it. A p-value alone cannot make this distinction.',
      ], intervals([[lo, (lo + hi) / 2, hi, '']], 0.2, [-z, 0, z]));
    }],
    [1450, 60, (r) => {
      const z = int(r, 4, 24) / 4, at = int(r, 0, 3), mk = (k) => { const v = [[1.2 + 0.4 * r(), 2 + r()], [0.2 + 0.4 * r(), 1.5 + r()], [-0.4 - 0.8 * r(), 1.3 + r()], [-0.7 * r(), 0.3 + 0.55 * r()]][k].map((x) => round(z * x, 2)); return v; }, kinds = shuffle(r, [0, 1, 2]), rows = range(4, (i) => mk(i === at ? 3 : kinds.pop())), [, m] = pick(r, TESTED);
      if (rows[at][0] === 0) return null;
      return fixed(`Four studies give 95% intervals for a change in ${m}, in percent. Changes under ${P(z)}% do not matter. Which study shows that its change is too small to matter?`, ['Study A', 'Study B', 'Study C', 'Study D'], at, [
        `Look for an interval that lies wholly between −${P(z)} and ${P(z)}: ${P(rows[at][0])} to ${P(rows[at][1])}.`,
        `A wide interval around zero does not do this. It is also compatible with changes well beyond ${P(z)}%.`,
        '"Not significant" describes both kinds. Absence of evidence becomes evidence of absence only when the interval is narrow.',
      ], table(['Study', 'From', 'To'], rows.map((v, i) => ['ABCD'[i], P(v[0]), P(v[1])])));
    }],
    [1650, 70, (r) => {
      const n = int(r, 2, 50) * 1000, k = pick(r, [4, 9, 16, 25, 100]), a = int(r, 4, 30), d = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5]), [t, m] = pick(r, DO), s = Math.sqrt(k), z = (d / 100) * Math.sqrt((n * k) / ((2 * a * (100 - a)) / 1e4));
      if (z < 3.5 || z / s > 2.5) return null;
      return verdict(r, `${cap(t)} lifts the share of people who ${m} by ${P(d)} points, from ${a}% to ${P(a + d)}%, and in truth that is the whole effect. A trial with ${gb(n)} people per arm is repeated with ${gb(n * k)}. Which statement is right?`, [
        [`The new interval should be about ${s} times narrower`, true, `Its width goes like $1/\\sqrt n$, and $\\sqrt{${k}} = ${s}$.`],
        [`The p-value will probably be far smaller, though the effect is the same`, true, 'The same gap is now many more standard errors from zero. A tiny p-value can come from a tiny effect and a huge sample.'],
        [`The chance of finding this lift significant is much higher in the larger trial`, true, 'Power grows with the sample size when the effect stays the same.'],
        [`The lift will probably come out about ${s} times larger`, false, 'More data measure the same lift more precisely. They do not make it bigger.'],
        ['A significant result now would show that the lift is worth having', false, `It would show that the lift is not zero. Whether ${P(d)} points are worth the cost is a separate question.`],
        [`The lift relative to the base, about ${P((100 * d) / a, 1)}%, will shrink`, false, 'Size of effect, relative or absolute, has nothing to do with the size of the study.'],
        [`The false-alarm rate of the test falls ${s}-fold`, false, 'It stays at the chosen level, usually 5%, whatever the sample size.'],
        [`The new interval should be about ${k} times narrower`, false, `Its width goes like $1/\\sqrt n$, and $\\sqrt{${k}} = ${s}$.`],
        [`The chance of finding this lift significant is about the same in both trials`, false, 'Power grows with the sample size when the effect stays the same.'],
        [`The p-value will probably stay about the same, as the effect does`, false, 'The same gap is now many more standard errors from zero, so the p-value falls.'],
        [`The lift found will probably lie closer to ${P(d)} points`, true, 'Both trials aim at the same lift. The larger one misses it by less on average.'],
        [`The false-alarm rate of the test is the same in both trials`, true, 'It is the level you chose, usually 5%, whatever the sample size.'],
        ['A significant result now could still be a lift too small to be worth having', true, `Significant means: not zero. Whether ${P(d)} points are worth the cost is a separate question.`],
      ], { flip: true });
    }],
  ] },
  { id: 'cohens-d', name: 'Effects measured in SDs', lesson: '11.4', rungs: [
    [1350, 80, (r) => {
      const n = int(r, 10, 80), a = int(r, 40, 120), d = int(r, 2, 14), s = int(r, 6, 20), t = int(r, 6, 20), sp = Math.sqrt((s * s + t * t) / 2), [what, unit] = pick(r, WHAT);
      return nums(`Two groups of ${n} have mean ${what} ${a} and ${a + d} ${unit}, with SDs ${s} and ${t}. Find the pooled SD and Cohen's $d$, the gap between the means in pooled SDs. Give 2 decimal places.`, [['Pooled SD', sp, 0.011], ['Cohen’s d', d / sp, 0.0061]], [
        `With equal group sizes the pooled variance is the plain average: $(${s * s} + ${t * t})/2 = ${X(sp * sp)}$. Its root is ${P(sp, 3)}. Averaging the SDs themselves is not quite the same.`,
        `$d = ${d}/${X(sp, 3)} \\approx ${X(d / sp, 2)}$.`,
        `The group size ${n} is not used. It decides how well $d$ is known, not how large it is.`,
      ]);
    }],
    [1550, 60, (r) => {
      const d = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.5, 2]), a = Phi(d / Math.SQRT2), b = Phi(d), s = int(r, 4, 25), [what, unit] = pick(r, WHAT);
      return pickOf(r, `Two groups differ in mean ${what} by ${P(d * s)} ${unit}. Single values have SD ${s} in both groups, with Normal shapes. How often is a random value from the higher group the larger of the two? $\\Phi(${P(d / Math.SQRT2, 3)}) = ${X(a, 3)}$, $\\Phi(${P(d)}) = ${X(b, 3)}$.`, pct(a), [pct(b), pct(2 * a - 1), pct(1 - a)], [
        `The means are ${P(d)} SDs apart. The difference of two random values has SD $\\sqrt2 \\times ${s}$, so its mean is $${X(d)}/\\sqrt2 = ${X(d / Math.SQRT2, 3)}$ of its own SDs above zero.`,
        `So the chance is $\\Phi(${X(d / Math.SQRT2, 3)}) = ${X(a, 3)}$. $\\Phi(${P(d)})$ would compare a value with the other group's mean, not with another value.`,
        `With no effect it would be 50%. ${d <= 0.8 ? 'Even effects often called large leave the groups heavily mixed.' : 'Effects this large are rare in practice.'}`,
      ]);
    }],
    [1700, 80, (r) => {
      const ns = sample(r, [8, 10, 18, 20, 32, 50, 72, 98, 128, 200, 450, 800], 3), ds = sample(r, [0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2], 3), ts = ns.map((n, i) => ds[i] * Math.sqrt(n / 2)), w = ds.indexOf(Math.max(...ds)), tw = ts.indexOf(Math.max(...ts));
      if (w === tw || asc(ds)[2] < 1.25 * asc(ds)[1]) return null;
      return fixed('Three studies each compare two equal groups on a scale of their own. Which one found the largest effect, measured in SDs?', ['Study A', 'Study B', 'Study C'], w, [
        `For groups of $n$, $t = d\\sqrt{n/2}$, so $d = t\\sqrt{2/n}$.`,
        `That gives ${ds.map((d, i) => `${'ABC'[i]}: ${P(d, 2)}`).join(', ')}.`,
        `Study ${'ABC'[tw]} has the largest $t$, and so the smallest p-value, but it owes that to its size. Dividing out the sample size leaves the effect.`,
      ], table(['Study', 'n per group', 't'], ns.map((n, i) => ['ABC'[i], n, ts[i].toFixed(2)])));
    }],
  ] },
  { id: 'size-in-words', name: 'Points, percent, risks and odds', lesson: '11.9', rungs: [
    [1300, 65, (r) => {
      const a = int(r, 2, 30), b = a + int(r, 1, 12), [c, e] = pick(r, RISK), rr = b / a, o = (b / (100 - b)) / (a / (100 - a)), rise = P(100 * (rr - 1), 0), d = b - a; if (+rise === d || P(rr, 2) === P(o, 2)) return null;
      return either(r, `With ${c}, the rate of ${e} goes from ${a}% to ${b}%. Which description is right?`, [
        [`It goes up by ${d} percentage point${d > 1 ? 's' : ''}`, `It goes up by ${rise} percentage points`, 'A plain subtraction of two percentages gives points.'],
        [`There ${d === 1 ? 'is' : 'are'} ${10 * d} more per 1,000`, `There ${d === 1 ? 'is' : 'are'} ${d} more per 1,000`, `${10 * a} per 1,000 become ${10 * b}. Counts like this are the hardest to misread.`],
        [`It becomes ${P(rr, 2)} times as likely`, `It becomes ${P(o, 2)} times as likely`, `The risk ratio is $${b}/${a} = ${X(rr, 2)}$. The odds ratio is ${P(o, 2)}, and “as likely” compares risks, not odds.`],
        [`It goes up by ${rise}% of what it was`, `It goes up by ${d}% of what it was`, `As a share of ${a}% the rise is ${rise}%. ${d} is the rise in points.`],
        [`Its odds become ${P(o, 2)} times as large`, `Its odds become ${P(rr, 2)} times as large`, `The odds go from ${P(a / (100 - a), 3)} to ${P(b / (100 - b), 3)}, by a factor of ${P(o, 2)}.`],
      ]);
    }],
    [1450, 70, (r) => {
      const base = sample(r, [2, 5, 10, 20, 40, 80, 120, 200, 300, 400, 600], 4), rr = sample(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9], 4), av = base.map((b, i) => b * (1 - rr[i])), w = av.indexOf(Math.max(...av)), best = rr.indexOf(Math.min(...rr)), s = asc(av);
      if (w === best || s[3] < 1.25 * s[2]) return null;
      return fixed('Four treatments, each for a different illness, could be offered to the same 10,000 people. The table gives cases among them without treatment, and the risk ratio with it. Which prevents most cases?', ['Treatment A', 'Treatment B', 'Treatment C', 'Treatment D'], w, [
        `Cases prevented: baseline times one minus the risk ratio. ${av.map((v, i) => `${'ABCD'[i]}: ${P(v, 1)}`).join(', ')}.`,
        `${'ABCD'[best]} has the most impressive ratio, but fewer cases to begin with.`,
        'A ratio without its baseline can make a trifle sound dramatic. Ask for the absolute numbers.',
      ], table(['Treatment', 'Cases without', 'Risk ratio'], base.map((b, i) => ['ABCD'[i], b, rr[i]])));
    }],
    [1650, 90, (r) => {
      const a = int(r, 2, 12) * 10, c = int(r, 1, 9) * 10, b = int(r, 4, 30) * 100, d = int(r, 6, 40) * 100, k = pick(r, [5, 10, 20]), [cause, ill] = pick(r, [['smokers', 'a lung disease'], ['welders', 'an eye disease'], ['pilots', 'a skin disease'], ['swimmers', 'an ear infection'], ['farmers', 'a fever'], ['miners', 'a cough']]), how = int(r, 0, 3), or = (a * d) / (b * c), rr = (a / (a + b)) / (c / (c + d));
      if (or < 1.4) return null;
      const f = [[1, k, 1, k], [1, 1, k, k], [k, k, k, k], [1, k, 1, 1]][how], [a2, b2, c2, d2] = [a, b, c, d].map((v, i) => v / f[i]), or2 = (a2 * d2) / (b2 * c2), rr2 = (a2 / (a2 + b2)) / (c2 / (c2 + d2)); if (Math.abs(rr2 / rr - 1) < 0.06 && how % 3 === 0) return null;
      return fixed(`The table is a whole town. ${[`A study takes everybody with ${ill}, but only 1 in ${k} of the healthy, drawn by lot.`, `A study takes all ${cause}, but only 1 in ${k} of the others, drawn by lot.`, `A study takes 1 in ${k} of the whole town, drawn by lot.`, `Everyone is asked to join a study. All do, except that only 1 in ${k} of the healthy ${cause} come.`][how]} Luck aside, which measures of ${cause} against the rest come out the same in the study as in the town?`, ['Risk ratio and odds ratio', 'The odds ratio only', 'Neither of the two'], [1, 0, 0, 2][how], [
        `In the town the risk ratio is ${P(rr, 2)} and the odds ratio ${P(or, 2)}. In the study they are ${P(rr2, 2)} and ${P(or2, 2)}.`,
        ['Thinning the healthy divides two cells by the same number. In the odds ratio one stands above and one below, so it cancels. The risks don’t survive, because the healthy are too few.', 'Thinning one whole row leaves the share of ill people in that row as it was. So everything built on the two shares survives.', 'All four cells shrink alike, so every share stays as it was.', 'One cell alone shrinks, so nothing cancels it. No measure can repair that.'][how],
        'So ask how each cell of the table was thinned. A study that starts from the ill can report an odds ratio, but no risk ratio.',
      ], table(['', 'Ill', 'Healthy'], [[cap(cause), a, b], ['Others', c, d]]));
    }],
    [1700, 70, (r) => {
      const p = int(r, 1, 60), k = pick(r, [1.1, 1.2, 1.25, 1.3, 1.4, 1.5, 1.6, 1.8, 2, 2.5, 3]), q = (p * k) / 100, a = p / 100, or = (q / (1 - q)) / (a / (1 - a)), [c, e] = pick(r, RISK);
      if (q > 0.92 || Math.abs(or - k) < 0.01) return null;
      return pickOf(r, `Without ${c}, the rate of ${e} is ${p}%. With it, the rate is ${P(k)} times as high. What is the odds ratio?`, P(or, 2), [P(k, 2), P(k * k, 2), P(1 + (k - 1) / 2, 2), P(1 / or, 2), P(or + 1, 2)], [
        `The rates are ${p}% and ${P(100 * q, 1)}%. Odds: $${X(a)}/${X(1 - a)} = ${X(a / (1 - a), 3)}$ and $${X(q, 3)}/${X(1 - q, 3)} = ${X(q / (1 - q), 3)}$.`,
        `Their ratio is ${P(or, 2)}.`,
        p <= 5 ? 'For rare events the odds ratio and the risk ratio nearly agree, since the odds and the rate are nearly the same.' : or / k < 1.15 ? `Here the two are still fairly close. The gap grows with the base rate and with the size of the effect.` : `At this base rate the odds ratio runs well ahead. Reading ${P(or, 2)} as "times as likely" would be wrong.`,
      ]);
    }],
    [1900, 120, (r) => {
      const n = pick(r, [500, 800, 1000, 1500, 2000, 4000, 5000]), a = int(r, 20, 90), b = a + int(r, 4, 60), rr = b / a, se = Math.sqrt(1 / a - 1 / n + 1 / b - 1 / n), lo = rr * Math.exp(-1.96 * se), hi = rr * Math.exp(1.96 * se), [c, e] = pick(r, RISK);
      return nums(`Of ${gb(n)} cases without ${c}, ${a} had ${e}; of ${gb(n)} with it, ${b} did. The logarithm of the risk ratio has standard error $\\sqrt{\\frac{1}{${a}} - \\frac{1}{${n}} + \\frac{1}{${b}} - \\frac{1}{${n}}} = ${X(se, 4)}$. Find the 95% interval for the risk ratio, using ± 1.96. Give 2 decimal places.`, [['Lower', lo, 0.0101], ['Upper', hi, 0.0101 + hi * 2e-3]], [
        `The ratio is $${b}/${a} = ${X(rr, 3)}$, with logarithm ${P(Math.log(rr), 4)}. A ratio cannot fall below 0 but can grow without limit, so its error is lopsided. Its logarithm is nearly Normal.`,
        `Work there: $${X(Math.log(rr), 4)} \\pm 1.96 \\times ${X(se, 4)}$, that is ${P(Math.log(lo), 4)} to ${P(Math.log(hi), 4)}.`,
        `Go back with $e^x$: ${P(lo, 2)} to ${P(hi, 2)}. The estimate is not in the middle: the two ends are the same factor away from it, not the same distance.`,
      ]);
    }],
    [1950, 140, (r) => {
      const a = int(r, 20, 90), b = int(r, 60, 900), c = int(r, 20, 90), d = int(r, 60, 900), or = (a * d) / (b * c), se = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d), lo = or * Math.exp(-1.96 * se), hi = or * Math.exp(1.96 * se), [cause, ill] = pick(r, [['Smokers', 'a lung disease'], ['Welders', 'an eye disease'], ['Pilots', 'a skin disease'], ['Swimmers', 'an ear infection'], ['Farmers', 'a fever'], ['Miners', 'a cough']]);
      if (or < 0.3 || or > 6 || Math.abs(lo - 1) < 0.03 || Math.abs(hi - 1) < 0.03) return null;
      return nums(`A study compares people who have ${ill} with people who do not. The logarithm of the odds ratio has standard error $\\sqrt{1/a + 1/b + 1/c + 1/d}$, over the four counts in the table. Find the 95% interval (± 1.96) for the odds ratio of ${cause.toLowerCase()} against others. Give 2 decimal places.`, [['Lower', lo, 0.0101 + lo * 3e-3], ['Upper', hi, 0.0101 + hi * 3e-3]], [
        `Odds ratio: $\\frac{${a} \\times ${d}}{${b} \\times ${c}} = ${X(or, 3)}$, with logarithm ${P(Math.log(or), 4)}.`,
        `Standard error of the logarithm: $\\sqrt{1/${a} + 1/${b} + 1/${c} + 1/${d}} = ${X(se, 4)}$. The smallest counts decide it.`,
        `$${X(Math.log(or), 4)} \\pm 1.96 \\times ${X(se, 4)}$ is ${P(Math.log(lo), 4)} to ${P(Math.log(hi), 4)}. Go back with $e^x$: ${P(lo, 2)} to ${P(hi, 2)}.`,
        lo > 1 || hi < 1 ? 'The interval leaves out 1, which stands for equal odds.' : 'The interval holds 1, so equal odds are not ruled out. For a ratio the neutral value is 1, not 0.',
      ], table(['', 'Ill', 'Healthy'], [[cause, a, b], ['Others', c, d]]));
    }],
    [2000, 140, (r) => {
      const [c, e] = pick(r, RISK), est = 0.4 + 2.6 * r(), s = 0.06 + 0.3 * r(), lo = round(est * Math.exp(-1.96 * s), 2), hi = round(est * Math.exp(1.96 * s), 2), l = (Math.log(lo) + Math.log(hi)) / 2, se = (Math.log(hi) - Math.log(lo)) / 3.92, z = l / se;
      if (lo < 0.2 || Math.abs(z) < 0.5 || Math.abs(z) > 5) return null;
      return nums(`About ${c} and ${e}, a paper prints only this: “95% interval for the risk ratio ${P(lo)} to ${P(hi)}”. The interval was built on the log scale, with ± 1.96. Recover the estimated risk ratio (2 decimal places), and find how many standard errors its logarithm lies from no effect (1 decimal place).`, [['Risk ratio', Math.exp(l), 0.0101], ['Standard errors', Math.abs(z), 0.11]], [
        `On the log scale the interval is even: ${P(Math.log(lo), 4)} to ${P(Math.log(hi), 4)}, with middle ${P(l, 4)}. So the estimate is $\\sqrt{${lo} \\times ${hi}} \\approx ${X(Math.exp(l), 2)}$.`,
        `The interval is $2 \\times 1.96 = 3.92$ standard errors wide, so one is ${P(se, 4)}.`,
        `No effect is a ratio of 1, with logarithm 0. The distance is $${X(Math.abs(l), 4)}/${X(se, 4)} \\approx ${X(Math.abs(z), 2)}$.`,
        `That gives a two-sided p-value of about ${P(2 * (1 - Phi(Math.abs(z))), 3) === '0' ? 'less than 0.001' : P(2 * (1 - Phi(Math.abs(z))), 3)}. An interval holds everything a p-value does, and more.`.replace('about less', 'less'),
      ]);
    }],
  ] },
  { id: 'interval-over-p', name: 'What a p-value leaves out', lesson: '11.6', rungs: [
    [1400, 70, (r) => {
      const k = pick(r, [5, 10, 20]), z = pick(r, [2.05, 2.1, 2.2, 2.3, 2.5]), e1 = int(r, 20, 120) / 10 * 2, s1 = e1 / z, e2 = round(e1 / k, 2), [lo1, hi1] = [round(e1 - 1.96 * s1, 1), round(e1 + 1.96 * s1, 1)], [lo2, hi2] = [round(e2 - (1.96 * s1) / k, 2), round(e2 + (1.96 * s1) / k, 2)], [t, m] = pick(r, TESTED);
      return verdict(r, `Two studies of ${t} report on ${m}. The small one finds +${P(e1)}%, 95% interval ${P(lo1)} to ${P(hi1)}. The huge one finds +${P(e2)}%, interval ${P(lo2)} to ${P(hi2)}. Both have $p = ${X(2 * (1 - Phi(z)), 3)}$. Which is right?`, [
        [`Only the huge study rules out an effect of ${P(Math.ceil(Math.max(hi2, lo1) + 1))}%`, true, `Its whole interval is below that. The small study allows anything up to ${P(hi1)}%.`],
        [`The small study cannot tell a slight effect from a large one`, true, `Its interval runs from ${P(lo1)} to ${P(hi1)}, all compatible with its data.`],
        ['Both estimates are the same number of standard errors away from zero', true, 'That is what equal p-values say, and it is all they say.'],
        ['Equal p-values mean that both found equally large effects', false, 'They found effects that are equally many standard errors from zero. The standard errors differ greatly.'],
        [`The true effect is about ${k} times larger in the small study`, false, 'Only its estimate is. The two intervals must be compared, and a small study\'s estimate is known only roughly.'],
        ['The huge study is the stronger proof that there is some effect', false, 'As evidence against "no effect at all" they are the same: that is what equal p-values do say.'],
        ['The p-value is all that is needed to combine the two', false, 'An estimate and its precision are needed. A p-value has mixed the two into one number.'],
      ], { flip: true });
    }],
    [1550, 80, (r) => {
      const n = pick(r, [25, 40, 50, 80, 100, 150, 200, 400]), a = int(r, 40, 120), d = int(r, 2, 14), s = int(r, 6, 20), t = int(r, 6, 20), [what, unit] = pick(r, WHAT), se = Math.sqrt((s * s + t * t) / n), one = Math.sqrt((s * s + t * t) / 2 / n), say = (h) => `${P(d - h, 2)} to ${P(d + h, 2)}`;
      return pickOf(r, `Two groups of ${n} have mean ${what} ${a} and ${a + d} ${unit}, with SDs ${s} and ${t}. A report gives only the p-value for the gap. Which 95% interval for the gap in means (± 1.96 standard errors) should stand beside it?`, say(1.96 * se), [say(1.96 * one), say(1.96 * (s + t) / Math.sqrt(n)), say(1.96 * Math.sqrt((s * s + t * t) / 2))], [
        `The estimate is ${d} ${unit}. Variances of independent means add: $\\sqrt{${s}^2/${n} + ${t}^2/${n}} = ${X(se, 3)}$.`,
        `So $${d} \\pm 1.96 \\times ${X(se, 3)}$, which is ${say(1.96 * se)} ${unit}.`,
        'Standard errors do not simply add, and the spread of single values must be divided by the root of the sample size. The interval says how big the effect is, in units a reader knows.',
      ]);
    }],
    [1650, 90, (r) => {
      const e = int(r, 10, 90) / 10 * pick(r, [1, 2, 5]), z = pick(r, [0.8, 1.2, 1.5, 1.645, 1.96, 2.17, 2.33, 2.576, 3, 3.29]), p = 2 * (1 - Phi(z)), s = e / z, [t, m] = pick(r, TESTED), n = int(r, 3, 90) * 20;
      return nums(`A paper on ${t} says only: "${m} rose by ${P(e)}% ($n = ${n}$, two-sided $p = ${X(p, 3)}$)". That p-value belongs to $z = ${X(z)}$. Rebuild what is missing: the standard error and the 95% interval (± 1.96). Give 2 decimal places.`, [['Standard error', s, 0.011], ['Lower', e - 1.96 * s, 0.021], ['Upper', e + 1.96 * s, 0.021]], [
        `$z$ is the estimate over its standard error, so the standard error is $${X(e)}/${X(z)} = ${X(s, 3)}$.`,
        `Interval: $${X(e)} \\pm 1.96 \\times ${X(s, 3)}$, that is ${P(e - 1.96 * s, 2)} to ${P(e + 1.96 * s, 2)}.`,
        z < 1.96 ? 'Zero is inside, as it must be when $p$ is above 0.05. But the upper end shows how large an effect has not been ruled out.' : z === 1.96 ? 'One end is exactly at zero, as it must be when $p$ is 0.05.' : 'Zero is outside, as it must be when $p$ is under 0.05. The lower end shows how small the effect might be.',
      ]);
    }],
  ] },
  { id: 'family-of-tests', name: 'One false alarm among many', lesson: '11.11', rungs: [
    [1300, 60, (r) => {
      const m = int(r, 3, 60), a = pick(r, [1, 2, 5, 10]), [t] = pick(r, TESTED), f = 1 - (1 - a / 100) ** m;
      return nums(`A dashboard tracks ${m} independent measures. In truth ${t} changes none of them. Each is tested at ${a}%. Find the expected number of false alarms, and the chance of at least one, in percent (1 decimal place).`, [['Expected number', (m * a) / 100, 0.0011], ['At least one, %', 100 * f, 0.06]], [
        `Expected: $${m} \\times ${a / 100} = ${X((m * a) / 100)}$.`,
        `All stay quiet with probability $${X(1 - a / 100)}^{${m}} = ${X(1 - f, 4)}$, so at least one alarm has chance ${pct(f)}.`,
        'A few red cells on a large dashboard are what nothing looks like.',
      ]);
    }],
    [1500, 70, (r) => {
      const a = pick(r, [0.5, 1, 2, 2.5, 5, 10]), w = int(r, 12, 97), x = Math.log(1 - w / 100) / Math.log(1 - a / 100), m = Math.floor(x) + 1, [t] = pick(r, TESTED);
      if (m < 2 || Math.abs(x - Math.round(x)) < 0.004) return null;
      return num(`${cap(t)} has no effect on anything. An analyst keeps testing one independent measure after another at ${P(a)}%. After how many tests does the chance of at least one "significant" result first exceed ${w}%?`, m, [
        `The chance of none in $m$ tests is $${X(1 - a / 100)}^m$, and it must fall below ${P(1 - w / 100)}.`,
        `$m > \\ln ${X(1 - w / 100)}/\\ln ${X(1 - a / 100)} = ${X(x, 2)}$, so ${m} tests.`,
        'Somebody who looks at enough measures will find something. The number of tests must be reported along with the result.',
      ]);
    }],
    [1650, 60, (r) => {
      const m = int(r, 3, 18), a = pick(r, [1, 2, 5]), kind = int(r, 0, 2), A = pct(1 - (1 - a / 100) ** m), B = `${a}%`, C = `At most ${m * a}%, and nothing sharper`, D = `Exactly ${m * a}%`, [t] = pick(r, TESTED);
      if (m * a >= 95 || A === `${m * a}%`) return null;
      return pickOf(r, `${cap(t)} changes nothing. It is tested at ${a}% on ${m} measures. ${['The measures are independent of each other.', `They are really one figure written in ${m} different units, so all of them give the same p-value.`, 'The measures are related to each other in some unknown way.'][kind]} What is the chance of at least one false alarm?`, [A, B, C][kind], [A, B, C, D].filter((_, i) => i !== kind), [
        ['Independent tests multiply: the chance that all stay quiet is $(1 - \\alpha)^m$.', 'It is one test wearing different clothes. Either all of them fire or none does.', `The chance of a union is at most the sum of the chances, ${m} times ${a}%, whatever the links. Without knowing the links no more can be promised.`][kind],
        `For the same ${m} tests the answer can be as low as ${B} and as high as ${m * a}%. Dependence decides where it falls.`,
        'This is why dividing the level by the number of tests is always safe, and often stricter than necessary.',
      ]);
    }],
    [1700, 80, (r) => {
      const m = int(r, 4, 60), m0 = int(r, 2, m - 1), a = pick(r, [1, 5, 10]), [t] = pick(r, TESTED);
      return order('Put the proof in order.', `${cap(t)} is tested on ${m} measures, each at level ${a}%/${m}. Unknown to anyone, ${m0} of the measures are not affected at all. The chance of any false alarm is at most ${a}%, however the measures are related.`, [
        `Only the ${m0} unaffected measures can give a false alarm. Call the events $E_1, \\ldots, E_{${m0}}$.`,
        'The probability that at least one of these happens is at most the sum of their probabilities, since the sum counts overlaps twice.',
        `Every term of that sum is at most $${a / 100}/${m}$, the level of a single test.`,
        `There are ${m0} terms, so the chance of any false alarm is at most $${m0} \\times ${a / 100}/${m}$.`,
        `Since $${m0} \\le ${m}$, that is at most ${a / 100}.`,
      ], [
        'Independence is never mentioned. The sum bound holds for any events at all.',
        'The last line shows where the method is wasteful: when many effects are real, the true chance is well below the promise.',
      ]);
    }],
  ] },
  { id: 'holm-and-bh', name: 'Holm and Benjamini-Hochberg at work', lesson: '11.12', rungs: [
    [1450, 70, (r) => {
      const m = int(r, 6, 8), q = pick(r, [0.05, 0.1]), K = int(r, 3, m - 2), j = int(r, 2, K - 1), line = range(m, (i) => (q * (i + 1)) / m), p = line.map((l, i) => (i >= K ? Math.min(0.95, l * (1.2 + 0.5 * r()) + 0.05 * (i - K)) : i === j - 1 ? l * 1.06 : l * (0.35 + 0.6 * r()))), s = asc(p).map((x) => round(x, 3)), under = range(m).filter((i) => s[i] <= line[i]);
      if (bhCount(s, q) !== K || !distinct(s) || s[0] < 0.001 || s.some((x, i) => Math.abs(x - line[i]) < 0.0006) || under.length === K) return null;
      const say = (n) => (n === 1 ? 'Number 1' : `Numbers 1 to ${n}`), first = range(m).find((i) => s[i] > line[i]), most = s.filter((x) => x <= q).length;
      const over = range(K).filter((i) => !under.includes(i)).map((i) => i + 1).join(' and '), ask = `Benjamini-Hochberg is applied with false discovery rate ${q}. The table shows the ${m} p-values in order, and the line $${q}k/${m}$. Which tests does it reject?`;
      const four = (...rest) => (r() < 0.5 ? square(r, ask, (n, skip) => (skip ? `Numbers 1 to ${n}, but not ${over}` : say(n)), [K, [K + 1, most]], [false, [true]], ...rest) : pickOf(r, ask, say(K), [say(first), ...sample(r, [...new Set([K - 1, K + 1, most, Math.min(m, K + 2)])].filter((n) => n !== K && n !== first), 2).map(say)], ...rest));
      return four([
        `Go to the last p-value at or under the line: number ${K}, ${s[K - 1]} against ${P(line[K - 1])}.`,
        `Reject it and everything smaller. Number ${j} is over its own line and is still rejected.`,
        'The rule looks for the last crossing, not the first failure. Holm\'s method does the opposite, and stops at the first failure.',
      ], table(['k', 'p-value', 'Line'], s.map((x, i) => [i + 1, x, line[i].toFixed(4)])));
    }],
    [1550, 60, (r) => {
      const [t] = pick(r, TESTED), n = int(r, 3, 25), N = int(r, 2, 90) * 100, kind = int(r, 0, 2), OP = ['Holm: from the smallest up, 5% over the number of tests left, until one fails', 'Benjamini-Hochberg: everything up to the last p-value under a sloping line', 'No correction for this one test', 'Test each at 5% and report the best'];
      const text = [`${cap(t)} is judged on ${n} measures. If even one is wrongly declared improved, a costly launch follows`, `${gb(N)} ${pick(r, ['genes', 'compounds', 'keywords', 'plant varieties', 'sensors'])} are screened. The best go on to a second study, and a few duds among them do little harm`, `The plan for ${t} was registered beforehand with one main measure. ${n} others will be shown and labelled as exploratory. You are about to test the main one`][kind];
      return fixed(`${text}. How should multiple testing be handled?`, OP, kind, [
        ['Any single false alarm is costly, so control the chance of even one. Holm gives the same guarantee as Bonferroni and never rejects fewer.', 'With so many tests, guarding against a single false alarm would leave almost nothing. Limit the share of duds in the list instead.', 'One question, fixed in advance, is one test. The others are hypotheses for a later study, not conclusions, so they cost it nothing.'][kind],
        'First decide which error hurts: any false alarm at all, or too large a share of them among the findings.',
      ]);
    }],
    [1700, 90, (r) => {
      const m = int(r, 5, 7), a = 0.05, H = int(r, 2, m - 3), th = range(m, (i) => a / (m - i)), p = th.map((h, i) => (i < H ? h * (0.35 + 0.6 * r()) : i === H ? h * (1.2 + 0.4 * r()) : i === H + 1 ? h * (0.9 + 0.3 * r()) : h * (1.3 + 2 * r()))), s = asc(p).map((x) => round(x, 4));
      if (holmCount(s, a) !== H || !distinct(s) || s[0] < 0.001 || s.some((x) => x > 0.9) || s.some((x, i) => i <= H && Math.abs(x - th[i]) < 0.0004)) return null;
      const c = s.filter((x) => x <= a / m).length, [t] = pick(r, TESTED); if (c === H) return null;
      return flawed(r, 'Which step is the first that is wrong? If every step is sound, say so.', `Holm's method divides 5% by the number of tests still in play, and stops at the first failure. Here it is used on the ${m} p-values from a trial of ${t}: ${list(s)}.`, [
        [`Put them in order and compare the smallest, ${s[0]}, with $0.05/${m} = ${X(th[0], 4)}$. It passes.`, `Put them in order and compare the largest, ${s[m - 1]}, with $0.05/${m} = ${X(th[0], 4)}$ first.`, 'Holm starts at the smallest p-value and works upwards.'],
        [`Compare the second, ${s[1]}, with $0.05/${m - 1} = ${X(th[1], 4)}$. It passes too.`, `Compare the second, ${s[1]}, with $0.05/${m} = ${X(th[0], 4)}$ as well.`, 'Once one is rejected, only the rest can still be false alarms, so the divisor drops by one.'],
        [`Go on in the same way until a value fails: number ${H + 1}, since ${s[H]} is over ${P(th[H], 4)}.`, [`Go through all ${m}, noting which values are under their own limits.`, `Go on until a second value fails. A single one, here ${s[H]}, may be bad luck.`], ['Holm stops at the first failure. Later values are not looked at.', 'One failure ends the walk. Going past it would let in more false alarms than 5%.']],
        [`So ${H} are rejected.`, [`So ${H + 1} are rejected, counting the one where it stopped.`, `So ${c} ${c === 1 ? 'is' : 'are'} rejected, those under $0.05/${m}$.`], ['The value that fails is not rejected. It ends the list.', 'That is Bonferroni. Holm rejects every value that passed its own, more generous limit.']],
        ['The chance of even one false alarm is at most 5%.', ['At most 5% of the rejected ones are false alarms.', 'Each rejected $H_0$ has at most a 5% chance of being true.'], ['A limit on the share of false alarms is what Benjamini-Hochberg gives. Holm limits the chance of any.', 'The 5% is worked out as if $H_0$ were true. It is not the probability that it is.']],
      ], ['The method may be used only if the tests are independent.', 'Bonferroni would have rejected more.']);
    }],
    [1800, 90, (r) => {
      const m = int(r, 5, 8), q = 0.05, p = asc(range(m, () => round(0.001 + 0.07 * r() ** 1.6, 3))), j = int(r, 2, 15), k0 = bhCount(p, q), all = [...p, ...range(j, (i) => 0.55 + 0.02 * i)], k1 = bhCount(all, q), [t] = pick(r, TESTED);
      if (!distinct(p) || k0 < 2 || k1 === k0 || p.some((x, i) => Math.abs(x - (q * (i + 1)) / m) < 3e-4 || Math.abs(x - (q * (i + 1)) / (m + j)) < 3e-4)) return null;
      return pickOf(r, `A trial of ${t} gives ${m} p-values: ${list(p)}. Benjamini-Hochberg at 0.05 rejects ${k0}. Then someone adds ${j} more measures, all with p-values above 0.5. How many does it reject now?`, String(k1), [String(k0), ...shuffle(r, range(m + 1).filter((v) => v !== k1 && v !== k0)).slice(0, 2).map(String)], [
        `The line drops from $0.05k/${m}$ to $0.05k/${m + j}$, that is ${P(q / (m + j), 5)} for each place.`,
        k1 ? `The last value at or under it is now number ${k1}: ${p[k1 - 1]} against ${P((q * k1) / (m + j), 4)}.` : `Now even the smallest, ${p[0]}, is above its line, and so are all the others.`,
        'Useless measures make real findings harder to keep. That is a reason to choose the measures before the experiment.',
      ]);
    }],
    [1850, 90, (r) => {
      const m = int(r, 4, 200) * 10, q = pick(r, [5, 10, 20]), sh = pick(r, [60, 70, 80, 90]), m0 = (m * sh) / 100, [t] = pick(r, TESTED);
      return order('Put the reasoning in order. It is a rough argument, not a full proof.', `${gb(m)} effects of ${t} are tested, and in truth ${gb(m0)} are nil. Benjamini-Hochberg at ${q}% should give a list in which about ${P((q * sh) / 100)}% are false.`, [
        `Suppose the method ends up rejecting $k$ of the ${gb(m)}. Then its cut-off is $${q / 100}k/${m}$.`,
        `A nil effect gives a p-value spread evenly between 0 and 1, so it falls below that cut-off with probability $${q / 100}k/${m}$.`,
        `So about $${m0} \\times ${q / 100}k/${m} = ${X((q * sh) / 1e4)}k$ of the nil effects are rejected.`,
        `Divide by the $k$ rejections: a share of ${P((q * sh) / 1e4)}.`,
        `That is below ${q / 100}, whatever $k$ turned out to be.`,
      ], [
        'The cut-off grows with the number of rejections, because a longer list can carry more false entries at the same share.',
        'The rough part is treating $k$ as fixed. The exact proof takes care of that, for independent tests.',
      ]);
    }],
  ] },
  { id: 'forking-paths', name: 'Choices made after looking', lesson: '11.7', rungs: [
    [1300, 60, (r) => {
      const a = int(r, 2, 6), b = int(r, 2, 5), c = int(r, 2, 5), n = a * b * c, al = pick(r, [5, 2, 10, 1]), [t, m] = pick(r, TESTED), f = 1 - (1 - al / 100) ** n;
      return nums(`An analyst of ${t} may treat outliers in ${a} ways, choose among ${b} versions of "${m}", and look at ${c} groups of people. How many analyses is that? If each had a ${al}% chance of a false alarm, independently, what would be the chance that at least one is significant, in percent (1 decimal place)?`, [['Analyses', n], ['Chance, %', 100 * f, 0.06]], [
        `Every choice combines with every other: $${a} \\times ${b} \\times ${c} = ${n}$.`,
        `$1 - ${X(1 - al / 100)}^{${n}} = ${X(f, 4)}$.`,
        'The analyses share their data, so the true figure is lower than this, but still many times the advertised level. It counts even if only one analysis is ever run, when the data chose which.',
      ]);
    }],
    [1500, 60, (r) => {
      const firm = r() < 0.45, n = int(r, 6, 40), p = firm ? pick(r, [1, 2, 3, 4, 5, 6, 8]) / 1e4 : int(r, 11, 48) / 1000, [t, m] = pick(r, TESTED), [seg, seg2] = pick(r, [['new customers', 'women under 30'], ['weekend visitors', 'left-handed users'], ['people over 60', 'night owls'], ['phone users', 'returning visitors']]), N = int(r, 4, 80) * 50;
      if (firm ? n * p > 0.02 : n * p < 0.4) return null;
      const ask = `A trial of ${t} with ${gb(N)} people planned to compare ${m}, and found nothing ($p = 0.4$). The team then looked at ${n} groups of people and found a rise among ${seg}, $p = ${p}$. Which statement is fair?`;
      return verdict(r, ask, firm ? [
        [`Even with ${n} groups searched, luck alone would seldom give a p-value this small`, true, `If nothing is going on, the chance of one this small somewhere is at most $${n} \\times ${p} = ${X(n * p, 4)}$.`],
        [`Multiplied by the ${n} groups, the p-value is still below 0.05`, true, `Bonferroni gives $${n} \\times ${p} = ${X(n * p, 4)}$. The search has been paid for, and the finding survives.`],
        [`The rise among ${seg} is probably somewhat smaller than it looks here`, true, 'It was picked because it stood out, and part of standing out is luck. A new trial would give a fairer figure.'],
        [`With ${n} groups searched, a p-value this small somewhere is no surprise`, false, `It is a surprise: about $${n} \\times ${p} = ${X(n * p, 4)}$ groups would do as well by luck. That sentence fits a p-value such as 0.03, not this one.`],
        [`The p-value has to be ignored, as ${seg} were not named beforehand`, false, 'Searching has a price, and the price can be paid by a stricter limit, as long as every group looked at is counted.'],
        ['The $p = 0.4$ for everyone proves that no group responds', false, 'A failure to reject proves nothing, and an effect in one small group is easily diluted in the whole.'],
        ['Not mentioning the other groups keeps the report simple and does no harm', false, 'Readers can only judge the p-value if they know how many chances it had.'],
      ] : [
        [`It is an idea to test in a new trial of ${seg}, planned beforehand`, true, 'The data suggested the hypothesis, so the same data cannot also test it. Fresh data can.'],
        [`With ${n} groups searched, a p-value this small somewhere is no surprise`, true, `If nothing is going on, about $${n} \\times ${p} = ${X(n * p, 2)}$ groups would do as well or better.`],
        [`The report should say that ${n} groups were looked at, not only this one`, true, 'Readers can only judge the p-value if they know how many chances it had.'],
        [`The p-value of ${p} means what it says, as only one test was significant`, false, 'It was picked for being small. Its meaning depends on all the tests that might have been reported.'],
        [`The effect is real for ${seg}, who should get it at once`, false, 'That is just what a search through noise would also produce.'],
        [`It would be sounder if a reason were found why ${seg} respond`, false, `A story can be found for any group. One would have been found for ${seg2} too.`],
        ['Not mentioning the other groups keeps the report simple and does no harm', false, 'Readers can only judge the p-value if they know how many chances it had.'],
      ], { flip: true });
    }],
  ] },
  { id: 'peeking', name: 'Stopping when it looks good', lesson: '11.1', rungs: [
    [1400, 60, (r) => {
      const [k, w] = pick(r, LOOKS), N = pick(r, [200, 400, 500, 1000, 2000, 3000, 5000]), n = int(r, 2, 40) * 500, o = (x) => gb(Math.round(x)), [t] = pick(r, TESTED);
      return pickOf(r, `A firm runs ${gb(N)} trials like that of ${t}, where in truth nothing changes. Each plans ${gb(n)} people, looks ${k} times at even steps and stops at once if $|z| > 1.96$. The table gives simulated false-alarm rates. About how many end in a declared win or loss?`, o((N * w) / 100), [o(N * 0.05), o(N * Math.min(1, 0.05 * k)), o(N * (1 - 0.95 ** k))], [
        `${k} looks: ${w}% of ${gb(N)} is ${o((N * w) / 100)}.`,
        `One planned look would give 5%, or ${o(N * 0.05)}. Every further look is another chance to stop at a lucky moment.`,
        `It is fewer than the ${pct(1 - 0.95 ** k, 0)} that ${k} independent tests would give, since each look contains the data of the looks before it.`,
      ], table(['Looks', 'False alarms, %'], [[1, 5], ...LOOKS.filter(([a], i) => a === k || i % 2 === (LOOKS.findIndex((x) => x[0] === k) % 2))]));
    }],
    [1550, 60, (r) => {
      const [k, w] = pick(r, LOOKS.slice(1, 6)), n = int(r, 2, 60) * 500, ind = round(100 * (1 - 0.95 ** k), 0), [t, m] = pick(r, TESTED);
      return verdict(r, `A trial of ${t} on ${gb(n)} people is checked ${k} times, and will stop as soon as the groups differ in ${m} with $p < 0.05$. If nothing changes, the chance of stopping with a "finding" is about ${P(w, 0)}%. Which statement is right?`, [
        [`It is below ${ind}%, because the looks share data and tend to raise the alarm together`, true, `${ind}% would hold for ${k} separate trials. Here a high $z$ at one look usually means a high $z$ at the next.`],
        ['It could be brought back to 5% by a stricter limit at every look, fixed beforehand', true, 'That is what sequential tests do. Looking is allowed; paying nothing for it is not.'],
        ['At any one look, taken alone, the chance of a false alarm is still 5%', true, 'Each look is an ordinary 5% test. The higher rate comes from being allowed to stop at whichever look succeeds.'],
        [`It would be 5% if the trial had more people`, false, 'The number of looks matters, not the number of people. The limits must change.'],
        [`Every single look has a false-alarm chance of ${P(w, 0)}%`, false, 'Each look alone has 5%. The trouble is being able to stop at whichever one succeeds.'],
        ['It only affects trials that are stopped early, so full-length ones are sound', false, 'A trial that runs to the end has passed the same looks. The rule as a whole has the higher rate.'],
        [`With endless looks and people it would level off below 50%`, false, 'It would creep up to 100%. A running $z$ sooner or later crosses any fixed limit.'],
      ], { flip: true });
    }],
    [1700, 80, (r) => {
      const B = [4.56, 3.23, 2.63, 2.28, 2.04], same = r() < 0.5, tgt = 1.2 + 2.6 * r(), z = []; let s = 0; for (let i = 1; i <= 5; i++) { s += tgt / Math.sqrt(5) + 1.1 * (r() + r() + r() - 1.5) * 1.3; z.push(round(s / Math.sqrt(i), 2)); }
      const at = (lim) => z.findIndex((v, k) => Math.abs(v) > lim[k]) + 1, put = (i) => (i ? `stops at look ${i}` : 'never stops early or wins'), [t] = pick(r, TESTED), a = at(Array(5).fill(2.41)), b = at(B), c = at(Array(5).fill(1.96)), say = ([u, v]) => `Pocock ${put(u)}; O'Brien-Fleming ${put(v)}`;
      if ((a === b) !== same || z.some((v, i) => Math.abs(Math.abs(v) - 2.41) < 0.03 || Math.abs(Math.abs(v) - B[i]) < 0.03) || z.some((v) => v < -1.5)) return null;
      const o = !same ? b : c !== a ? c : a ? (a === 5 ? pick(r, [0, 4]) : a + 1) : pick(r, [4, 5]);
      return pickOf(r, `A trial of ${t} was planned with five looks. Pocock's rule stops when $|z|$ passes 2.41 at any look. O'Brien and Fleming's limit changes from look to look, as shown. What do the two rules do with these data?`, say([a, b]), same ? [say([a, o]), say([o, a]), say([o, o])] : [say([b, a]), say([a, a]), say([b, b])], [
        `Pocock compares every $z$ with 2.41: it ${put(a)}. O'Brien-Fleming compares each with its own limit: it ${put(b)}.`,
        'Both keep the total chance of a false alarm at 5%. Pocock uses the same limit at every look. The other saves almost all of the 5% for the end, so it hardly ever stops early but loses little at the last look.',
        c !== a ? `With 1.96 at every look the trial would have stopped at look ${c}, but the false-alarm rate of that habit is 14%.` : 'With 1.96 at every look the false-alarm rate would be 14%.',
      ], table(['Look', 'z', 'O\'Brien-Fleming limit'], z.map((v, i) => [i + 1, P(v), B[i].toFixed(2)])));
    }],
    [1950, 120, (r) => {
      const f = pick(r, [0.25, 0.36, 0.5, 0.64, 0.75, 0.8]), z = int(r, -4, 27) / 10, c = (1.96 - Math.sqrt(f) * z) / Math.sqrt(1 - f), g = round(c, 3), n = int(r, 2, 40) * 500, [t] = pick(r, TESTED);
      if (Math.abs(c) > 3 || Math.abs(c) < 0.03) return null;
      return num(`A trial of ${t} is planned for ${gb(n)} people. After ${pct(f, 0)} of them, $z = ${X(z)}$. At the end $z$ will be $\\sqrt{${f}} \\times ${X(z)} + \\sqrt{${X(1 - f)}}\\,Z$, where $Z$ is standard Normal if nothing is going on. In that case, what is the chance of ending above 1.96? $\\Phi(${P(Math.abs(g), 3)}) = ${X(Phi(Math.abs(g)), 4)}$. Percent, 1 decimal place.`, 100 * (1 - Phi(g)), [
        `So far the total carries $\\sqrt{${f}} \\times ${X(z)} = ${X(Math.sqrt(f) * z, 3)}$. The rest must supply $1.96 - ${X(Math.sqrt(f) * z, 3).replace(/^-(.*)/, '(-$1)')} = ${X(1.96 - Math.sqrt(f) * z, 3)}$.`,
        `So $Z$ must exceed $${X(1.96 - Math.sqrt(f) * z, 4)}/\\sqrt{${X(1 - f)}} \\approx ${X(g, 3)}$, which has chance ${P(1 - Phi(g), 4)}.`,
        z > 1.96 ? 'A trial that is over the line early often drifts back. Stopping at that moment keeps the luck and throws away the correction.' : 'Before any data the chance was 2.5%. Looking has changed it, and that is why a rule that reacts to the looks has a different error rate.',
      ], { near: 0.07, unit: '%' });
    }],
  ] },
  { id: 'winners-curse', name: 'The winner’s curse', lesson: '11.2', rungs: [
    [1450, 60, (r) => {
      const zs = shuffle(r, [pick(r, [2.02, 2.05, 2.1, 2.2]), ...sample(r, [2.9, 3.4, 4.1, 4.8, 5.6], 3)]), w = zs.indexOf(Math.min(...zs)), se = range(4, () => int(r, 3, 30) / 10), est = zs.map((z, i) => round(z * se[i], 1)), rz = est.map((e, i) => e / se[i]), nm = sample(r, TESTED, 4).map((t) => cap(t[0].replace(/^an? /, '')));
      if (rz.indexOf(Math.min(...rz)) !== w || asc(rz)[1] - asc(rz)[0] < 0.5 || Math.min(...rz) < 1.97 || Math.min(...rz) > 2.3 || est.indexOf(Math.max(...est)) === w) return null;
      return fixed('Many ideas were tried, and these four were kept because they were significant. All will be measured again in a larger trial. Whose estimate is likely to shrink by the largest share?', nm, w, [
        `In standard errors the estimates are ${rz.map((z) => P(z, 1)).join(', ')}.`,
        `${nm[w]} only just cleared the line of 1.96. An idea like that is usually one with a smaller true effect that had a lucky draw.`,
        'An estimate far beyond the line would have been kept even without luck, so it has less to give back.',
      ], table(['Idea', 'Estimate, %', 'Standard error'], nm.map((t, i) => [t, est[i], se[i]])));
    }],
    [1650, 70, (r) => {
      const n = int(r, 3, 30) * 10, k = int(r, 3, Math.max(4, Math.floor(n / 5))), e = int(r, 30, 95) / 10, [t, m] = pick(r, TESTED);
      return verdict(r, `${n} small, honest trials of ${t} were run. The ${k} with a significant rise in ${m} were published, with an average rise of ${P(e)}%. The other ${n - k} were not. Which statement is right?`, [
        [`${P(e)}% is probably too high, even if every published trial was done perfectly`, true, 'They were chosen for being large. The unlucky draws that would balance them are in the drawer.'],
        [`A new trial should be planned for an effect smaller than ${P(e)}%`, true, 'Planned for the inflated figure it would be too small, and would probably miss the real effect.'],
        [`A fair average would have to include the ${n - k} trials that were not published`, true, 'Only the whole set has high and low draws in their natural proportion.'],
        [`The other ${n - k} trials must have been badly done`, false, 'A sound but small trial often misses a real effect. Missing it is not a sign of carelessness.'],
        [`If a follow-up finds a smaller rise, the effect must have worn off`, false, 'It is more likely that the first figure was inflated by selection.'],
        [`Larger published trials would have been inflated more`, false, 'The larger the trial, the less luck it needs to be significant, so the less it exaggerates.'],
        [`Averaging the ${k} removes the exaggeration`, false, 'Averaging removes noise. All of these err in the same direction, and that stays.'],
      ], { flip: true });
    }],
    [1850, 100, (r) => {
      const s = int(r, 5, 40) / 10, q = pick(r, [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4, 1.5, 1.8, 2, 2.2, 2.5, 2.8]), d = round(q * s, 3), c = round(1.96 - q, 2), f = round(bell(c), 4), t = round(1 - Phi(c), 4), m = d + (s * f) / t, [w, me] = pick(r, TESTED);
      return nums(`The true rise in ${me} from ${w} is ${P(d)}. Trials have standard error ${P(s)}, and are published only above $1.96 \\times ${X(s)}$. The table describes the standard Normal curve at that line. The mean of a tail is height over area. Find the average published estimate and its ratio to the truth (2 decimal places).`, [['Average published', m, 0.011 + 0.002 * m], ['Ratio to the truth', m / d, 0.011 + (0.003 * m) / d]], [
        `Beyond the line the average is $${f}/${t} = ${X(f / t, 3)}$ standard errors above the truth.`,
        `That is $${X(d)} + ${X(f / t, 3)} \\times ${X(s)} = ${X(m, 2)}$, or ${P(m / d, 2)} times the truth.`,
        `${pct(t)} of the trials are published. ${t < 0.5 ? 'The line is above the truth, so every published figure is too high.' : 'With good power most trials pass, so there is less room for exaggeration.'}`,
      ], table(['At the line', 'Value'], [['Standard errors above the truth', P(c)], ['Height of the curve', f], ['Area beyond', t]]));
    }],
  ] },
  { id: 'falling-back', name: 'Chosen for being extreme', lesson: '12.1', rungs: [
    [1400, 60, (r) => {
      const [who, m, act, bad] = pick(r, [['junctions', 'crashes', 'speed cameras', 1], ['shops', 'sales', 'new managers', 0], ['pupils', 'test scores', 'extra lessons', 0], ['wards', 'infections', 'new cleaners', 1], ['players', 'points per game', 'a new coach', 0], ['drivers', 'claims', 'a safety course', 1]]), n = int(r, 5, 20), N = n * int(r, 8, 20), p = int(r, 12, 45);
      return verdict(r, `The ${n} ${who} with the ${bad ? 'most' : 'lowest'} ${m} last year, out of ${N}, were given ${act}. This year their ${m} ${bad ? 'fell' : 'rose'} by ${p}% on average. Which statement is fair?`, [
        [`Some of the change would have been expected without ${act}`, true, `They were chosen in a year that was extreme partly by luck, and luck does not repeat.`],
        [`Comparing with ${who} just as extreme that got nothing would show the effect`, true, 'They fall back in the same way, so the difference between the two sets is due to the treatment.'],
        [`Giving ${act} to a random half of these ${n} would have shown what it does`, true, 'Both halves would drift back alike, so any difference between them would be due to the treatment, apart from luck.'],
        [`${cap(act)} caused the whole ${p}%`, false, 'There is no comparison. Extreme cases drift back towards the average by themselves.'],
        [`Comparing with the average of the other ${N - n} ${who} is a fair test`, false, 'They were not chosen for being extreme, so they have no bad luck to lose.'],
        ['A change this large cannot be chance', false, 'The more extreme the choice and the noisier the measure, the larger the drift back. Its size alone settles nothing.'],
        [`The rest, who got nothing, must have changed by about ${p}% too`, false, 'They start near the average and on the whole have nowhere to drift back to.'],
      ], { flip: true });
    }],
    [1550, 70, (r) => {
      const [who, m, act] = pick(r, [['junctions', 'crashes a year', 'cameras'], ['wards', 'infections a month', 'new cleaners'], ['branches', 'complaints a week', 'a new manager'], ['machines', 'faults a month', 'a service'], ['patients', 'attacks a month', 'a new drug']]), a = int(r, 16, 34), b = a - int(r, 8, 13), c = a + int(r, -2, 2), d = c - int(r, 2, 6), eff = c - d - (a - b), all = int(r, 3, 9);
      if (c === a || Math.min(b, d) <= all) return null;
      return pickOf(r, `Only the worst ${who} entered a study, and a coin chose which of them got ${act}. The table shows ${m}, on average. The mean of all ${who} is ${all}. How much of the fall is due to ${act}?`, `About ${-eff}`, [`About ${a - b}`, `About ${c - d}`, `About ${Math.abs(b - all)}`, `About ${a}`].filter((x) => x !== `About ${-eff}`), [
        `Those without ${act} fell by ${c - d} on their own. They were picked in a bad spell, and bad spells end.`,
        `The treated fell by ${a - b}, so ${act} account${act.endsWith('s') ? '' : 's'} for about $${a - b} - ${c - d} = ${-eff}$.`,
        'The control group must be chosen by the same extreme standard. Then both sets fall back equally, and the drift cancels.',
      ], table(['Group', 'Before', 'After'], [[`With ${act}`, a, b], ['Without', c, d]]));
    }],
    [1700, 90, (r) => {
      const [s, e] = pick(r, [[8, 6], [6, 8], [10, 5], [5, 10], [9, 3], [12, 6], [6, 6], [4, 3], [3, 4], [12, 5], [12, 9], [9, 12], [10, 10], [7, 7], [8, 4], [4, 8], [6, 3], [9, 6], [6, 9]]), m = int(r, 45, 90), x = m + pick(r, [-1, 1]) * int(r, 3, Math.round(2.2 * Math.hypot(s, e))), b = (s * s) / (s * s + e * e), y = m + b * (x - m), what = pick(r, ['pupil’s test score', 'player’s points in a game', 'shop’s weekly sales', 'driver’s lap time', 'typist’s speed']);
      return nums(`A ${what} is a lasting level plus luck that is fresh each time. Levels vary around ${m} with SD ${s}. The luck has SD ${e}. The slope of the second result on the first is the level's share of the variance. Find it. Then predict the second result of someone whose first was ${x}. Give 2 decimal places.`.replace('someone', what.startsWith('shop') ? 'a shop' : 'someone'), [['Slope', b, 0.0051], ['Second result', y, 0.051 + 0.005 * Math.abs(x - m)]], [
        `Both parts add to the variance: $${s}^2 + ${e}^2 = ${s * s + e * e}$. The level's share is $${s * s}/${s * s + e * e} = ${X(b, 4)}$.`,
        `The first result was ${Math.abs(x - m)} ${x > m ? 'above' : 'below'} average. Of that, only ${pct(b, 0)} is expected to last: $${m} ${x > m ? '+' : '-'} ${X(b, 4)} \\times ${Math.abs(x - m)} = ${X(y, 2)}$.`,
        'A slope below 1 is what "regression to the mean" says. Nothing has to push the result back. The luck is simply drawn again.',
      ]);
    }],
    [1850, 100, (r) => {
      const s = int(r, 3, 12), e = int(r, 4, 20), g = pick(r, [0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]), k0 = ((g / (1 - g)) * e * e) / (s * s), k = Math.ceil(k0), m = int(r, 40, 90), what = pick(r, ['pupils', 'players', 'drivers', 'typists', 'archers', 'machines']);
      if (k < 2 || k > 60 || Math.abs(k0 - Math.round(k0)) < 0.02) return null;
      return num(`The lasting levels of ${what} vary around ${m} with SD ${s}. A single result adds fresh luck with SD ${e}. ${cap(what)} are ranked by the average of $k$ results, and an average far from ${m} will fall back next time. How large must $k$ be for at least ${100 * g}% of the distance to last?`, k, [
        `Averaging $k$ results cuts the variance of the luck to $${e * e}/k$. The share that lasts is $${s * s}/(${s * s} + ${e * e}/k)$.`,
        `Set it to ${g}: $k = \\frac{${g}}{${X(1 - g)}} \\times \\frac{${e * e}}{${s * s}} = ${X(k0, 2)}$, so ${k}.`,
        'Regression to the mean shrinks as luck averages out. It never vanishes, and a single result shows it at its strongest.',
      ]);
    }],
  ] },
  { id: 'true-among-findings', name: 'How many findings are true', lesson: '11.3', rungs: [
    [1450, 50, (r) => {
      const pi = pick(r, [5, 10, 15, 20, 25, 30]), w = pick(r, [30, 40, 50, 60, 70, 80]), N = int(r, 3, 60) * 100, C = [
        ['the trials are made larger, so that real effects are found more often', 0, 'More true findings, and the same number of false ones.'],
        ['the level is cut from 5% to 1%, and larger trials keep the power the same', 0, 'A fifth of the false findings, and the same number of true ones.'],
        ['the team starts testing wilder ideas, of which fewer work', 1, 'Fewer real effects to find, and more nil ones to raise false alarms.'],
        ['twice as many ideas of the same quality are tested', 2, 'True and false findings both double, and their proportion stays.'],
        ['each trial is cut to a quarter of its size', 1, 'Real effects are missed more often, while false alarms still come at 5%.'],
        ['several analyses of each trial are tried and the best one is reported', 1, 'False alarms become several times more frequent. True findings gain by a smaller factor, since many were found already.']], t = pick(r, C);
      return fixed(`A lab tests ${gb(N)} ideas at the 5% level. ${pi}% of them really work, and a working one is detected ${w}% of the time. What happens to the share of its significant results that are true if ${t[0]}?`, MOVES, t[1], [t[2], `Now it is $${X((pi * w) / 100)}$ true against $${X((100 - pi) * 0.05)}$ false per 100 ideas, so ${pct((pi * w) / (pi * w + (100 - pi) * 5), 0)}.`]);
    }],
    [1650, 60, (r) => {
      const w = pick(r, [[80, 20], [90, 30], [80, 30], [70, 10], [90, 10]]), a = pick(r, [0.05, 0.05, 0.01, 0.1]), f = (x, p) => (100 * x * p) / (x * p + (100 - x) * a), x0 = pick(r, [5, 10, 15, 20, 25, 30, 40]), low = r() < 0.6, v = f(x0, w[low ? 1 : 0] / 100), u = f(x0, w[low ? 0 : 1] / 100), xs = range(31, (i) => i * 2), R = (y) => Math.round(y / 5) * 5, [t] = pick(r, TESTED);
      if (Math.abs(R(v) - R(u)) < 10) return null;
      return pickOf(r, `Ideas like ${t} are tested at the ${100 * a}% level. The curves show what share of significant results is true, against the share of ideas that work, both in percent. Upper curve: power ${w[0]}%. Lower: ${w[1]}%. If ${x0}% of ideas work and the power is ${low ? w[1] : w[0]}%, about how many significant results are false?`, `${100 - R(v)}%`, [`${R(v)}%`, `${100 - R(u)}%`, `${100 * a}%`, `${100 - x0}%`].filter((s) => s !== `${100 - R(v)}%`), [
        `Go up from ${x0} to the ${low ? 'lower' : 'upper'} curve: about ${R(v)}% are true, so about ${100 - R(v)}% are false.`,
        `Check: $${x0} \\times ${w[low ? 1 : 0] / 100} = ${X((x0 * w[low ? 1 : 0]) / 100)}$ true against $${100 - x0} \\times ${a} = ${X((100 - x0) * a)}$ false.`,
        `The level of ${100 * a}% is the share of nil ideas that pass, not the share of passes that are nil.`,
      ], plot([0, 60], [0, 100], [xs.map((x) => [x, f(x, w[0] / 100)]), xs.map((x) => [x, f(x, w[1] / 100)])]));
    }],
    [1900, 110, (r) => {
      const pi = pick(r, [1, 2, 4, 5, 8, 10, 15, 20]), w = pick(r, [20, 30, 40, 50, 60, 70, 80, 90]), a = pick(r, [5, 5, 2.5, 1, 10]), one = (pi * w) / (pi * w + (100 - pi) * a), two = (pi * w * w) / (pi * w * w + (100 - pi) * a * a), [t] = pick(r, TESTED);
      return nums(`${pi}% of ideas like ${t} really work. A working idea is significant with probability ${w}%, a useless one with probability ${P(a)}%. One idea is tested in two independent trials. Find the chance that it works after one significant result, and after two. Percent, 1 decimal place.`, [['After one, %', 100 * one, 0.06], ['After two, %', 100 * two, 0.06]], [
        `Work in odds. At the start: ${pi} to ${100 - pi}.`,
        `Each significant result multiplies them by $${w}/${X(a)} = ${X(w / a, 3)}$. After one: $${X((pi * w) / 100, 3)}$ to $${X(((100 - pi) * a) / 100, 3)}$, a chance of ${pct(one)}.`,
        `After two: multiply again, ${pct(two)}.`,
        'The second trial counts as much as the first because its luck is separate. That is why a single finding should be repeated before it is believed.',
      ]);
    }],
  ] },
  { id: 'mixed-groups', name: 'When the mix makes the effect', lesson: '4', rungs: [
    [1500, 70, (r) => {
      const after = r() < 0.45, [e, h, things, did, how] = pick(r, after ? LATER : SPLIT), Ae = int(r, 4, 12) * 10, Ah = int(r, 20, 40) * 10, Be = int(r, 20, 40) * 10, Bh = after ? Ae + Ah - Be + pick(r, [-10, 0, 10]) : int(r, 4, 12) * 10, pe = int(r, 80, 90), ph = int(r, 50, 65), g = int(r, 3, 8), a1 = Math.round((Ae * (pe + g)) / 100), a2 = Math.round((Ah * (ph + g)) / 100), b1 = Math.round((Be * pe) / 100), b2 = Math.round((Bh * ph) / 100), A = (a1 + a2) / (Ae + Ah), B = (b1 + b2) / (Be + Bh);
      if (!(Bh >= 40 && B - A > 0.03 && a1 / Ae > b1 / Be + 0.01 && a2 / Ah > b2 / Bh + 0.01)) return null;
      // Which of the two methods stands first in the table, and so is called A, is decided by a coin. The options cross the two names with the two ways of comparing.
      const first = r() < 0.5, swap = (s) => (first ? s : s.replace(/\b[AB]\b/g, (x) => (x === 'A' ? 'B' : 'A'))), say = (who, how) => swap(`${who} does better: ${how}`), kinds = 'compare them within each kind', whole = 'compare the overall rates', cell = [[`${a1} of ${Ae}`, `${b1} of ${Be}`], [`${a2} of ${Ah}`, `${b2} of ${Bh}`]].map((c) => (first ? c : c.reverse())), tab = table(['Kind', 'Method A', 'Method B'], [[e, ...cell[0]], [h, ...cell[1]]]);
      if (after) return square(r, `A coin decided which of two methods each of the ${things} got. The table counts those ${did}. The kind was recorded a month later, and ${swap(how)}. Which reading is best?`, say, ['B', ['A']], [whole, [kinds]], [
        `The coin made the two groups alike at the start, so the overall rates compare the methods fairly: ${pct(B, 0)} against ${pct(A, 0)}.`,
        `The kind is not a confounder here, because it came after. Moving cases to "${e.toLowerCase()}" is part of what B does for them, and splitting by it takes that benefit away.`,
        'So the same table can call for either reading. What decides is whether the kind came before the method and influenced the choice, or came after it as a result.',
      ].map(swap), tab);
      return square(r, `Two methods were used on ${things}. The table counts those ${did}. The kind was known before a method was chosen, and it influenced the choice. Which reading is best?`, say, ['A', ['B']], [kinds, [whole]], [
        `${e}: ${pct(a1 / Ae, 0)} for A, ${pct(b1 / Be, 0)} for B. ${h}: ${pct(a2 / Ah, 0)} for A, ${pct(b2 / Bh, 0)} for B. A leads in both.`,
        `Overall B leads because ${pct(Be / (Be + Bh), 0)} of its ${things} were ${e.toLowerCase()}, against ${pct(Ae / (Ae + Ah), 0)} for A.`,
        'If A is better whichever kind it is, it is better when the kind is unknown too. The overall figures compare mixes, not methods.',
      ].map(swap), tab);
    }],
    [1750, 110, (r) => {
      const [e, h, things, did] = pick(r, SPLIT), pA = [int(r, 80, 95), int(r, 55, 75)], pB = pA.map((x) => x - int(r, 3, 12)), n = [int(r, 2, 9) * 100, int(r, 2, 9) * 100], sh = n[0] / (n[0] + n[1]), f = (p) => p[0] * sh + p[1] * (1 - sh);
      if (Math.abs(sh - 0.5) < 0.05) return null;
      return nums(`The table shows what percentage of ${things} each method had ${did}, by kind. Method A was mostly given the ${h.toLowerCase()}, so the overall figures mislead. For a fair comparison, apply both methods to the same mix: ${n[0]} ${e.toLowerCase()} and ${n[1]} ${h.toLowerCase()}. Find each method's rate, in percent (1 decimal place).`, [['Method A', f(pA), 0.06], ['Method B', f(pB), 0.06]], [
        `Weights: $${n[0]}/${n[0] + n[1]} = ${X(sh, 4)}$ and ${P(1 - sh, 4)}.`,
        `A: $${pA[0]} \\times ${X(sh, 4)} + ${pA[1]} \\times ${X(1 - sh, 4)} = ${X(f(pA), 1)}$. B: $${pB[0]} \\times ${X(sh, 4)} + ${pB[1]} \\times ${X(1 - sh, 4)} = ${X(f(pB), 1)}$.`,
        'With the same weights for both, a difference can only come from the methods. Averaging the two percentages with equal weights would answer a question about a different mix.',
      ], table(['Kind', 'Method A, %', 'Method B, %'], [[e, pA[0], pB[0]], [h, pA[1], pB[1]]]));
    }],
  ] },
  { id: 'who-is-missing', name: 'Survivors only', lesson: '5.6', rungs: [
    [1300, 50, (r) => {
      const n = int(r, 20, 95), y = int(r, 3, 15), S = [
        [`A database lists funds trading today. Over ${y} years they returned ${P(n / 10)}% a year on average. As an estimate for all funds that existed then, this is probably`, 'too high', 'Funds that did badly were closed and dropped out.'],
        [`Of the houses built ${y * 10} years ago, those still standing need ${P(n / 100)} repairs a year on average. As a measure of how many repairs houses built then needed, this is probably`, 'too low', 'Badly built houses have been pulled down.'],
        [`A bank studies the ${n * 10} loans it approved in ${y} years. As a guide to all who applied, the failure rate is probably`, 'too low', 'Applicants who looked risky were turned away.'],
        [`Customers who stayed ${y} years spend £${n} a month. As a guide to all who joined ${y} years ago, this is probably`, 'too high', 'Low spenders are more likely to have left already.'],
        [`${n} patients who finished a ${y}-week course improved by 40% on average. As a guide for all who start the course, this is probably`, 'too high', 'People it did not help are more likely to give up.'],
        [`Of ${n * 3} marathon entrants, those who finished took ${y * 10 + 200} minutes on average. As a guide to the time all entrants would need, this is probably`, 'too low', 'The slowest were more likely to drop out.'],
        [`Water damage destroyed the files of ${n} of a hospital’s patients, those who happened to be on the lowest shelf by date of birth. The rest stayed ${y} days on average. As a guide to all patients, this is probably`, 'about right', 'Birth dates in a year have next to nothing to do with the length of a stay.'],
        [`A sensor sends every reading, but a radio fault at random times loses ${n / 5 | 0}% of them. The rest average ${y} units. As a guide to all readings, this is probably`, 'about right', 'The fault takes no notice of the value, so high and low readings are lost alike.'],
        [`A sensor sends its reading every minute, but switches off when it gets hot. Over ${n} days it reports ${y + 15} °C on average. As a guide to the true average, this is probably`, 'too low', 'The missing minutes are the hot ones.'],
        [`A shop loses the receipts of ${n} sales when a till roll is thrown away, on an ordinary day. The other receipts average £${y}. As a guide to all sales, this is probably`, 'about right', 'What was sold that day was no different from any other day, so losing it changes little.'],
        [`A help desk lists the ${n * 10} calls that were answered, after ${y} minutes of waiting on average. As a guide to how long callers would have to wait, this is probably`, 'too low', 'Those who faced the longest waits hung up first.'],
        [`A survey of ${n} fishermen counts only fish that were landed. The net lets small fish through, and the catch averages ${y + 20} cm. As a guide to all fish in the lake, this is probably`, 'too high', 'The mesh lets the small ones out.'],
      ], want = pick(r, ['too high', 'too low', 'about right']), [text, way, why] = pick(r, S.filter((s) => s[1] === want));
      return fixed(`${text} ...`, ['Too high', 'Too low', 'About right'], ['too high', 'too low', 'about right'].indexOf(way), [why, way === 'about right' ? 'What is missing has nothing to do with what is measured. Then a gap in the data costs precision, but it doesn’t lean to one side.' : 'What is missing is tied to the very thing being measured. More data through the same filter don’t help.', 'Ask what filter decided which cases you get to see, and whether it has anything to do with the outcome.']);
    }],
    [1550, 80, (r) => {
      const N = int(r, 4, 40) * 10, c = Math.round(N * (0.2 + 0.5 * r()) / 2) * 2, s = int(r, 20, 90) / 10, l = -int(r, 10, 120) / 10, m = ((N - c) * s + c * l) / N, y = int(r, 3, 12), [things, gone] = pick(r, [['funds', 'were closed'], ['shops', 'went out of business'], ['schemes', 'were dropped'], ['products', 'were withdrawn'], ['teams', 'were broken up']]);
      return nums(`${N} ${things} started ${y} years ago, and since then ${c} of them ${gone}. The ones that remain grew by ${P(s)}% a year on average, the others by ${P(l)}% while they lasted. Give every one of the ${things} equal weight. Find the average for all ${N}, and by how many points a list of today's ${things} overstates it (2 decimal places).`, [['All', m, 0.0061], ['Overstated by', s - m, 0.0061]], [
        `$(${N - c} \\times ${X(s)} + ${c} \\times (${X(l)}))/${N} = ${X(m, 2)}$.`,
        `Today's list shows ${P(s)}, which is ${P(s - m, 2)} too high.`,
        m < 0 ? 'The average one shrank, and yet every list of survivors shows growth.' : 'Nobody has lied. The poor results have simply left the list.',
      ]);
    }],
  ] },
  { id: 'read-a-claim', name: 'Questions to ask of a claim', lesson: '11.8', rungs: [
    [1500, 60, (r) => {
      const [t, m] = pick(r, TESTED), [u, act] = pick(r, DO), p = int(r, 11, 49) / 1000, l = int(r, 12, 60), n = int(r, 5, 40), N = int(r, 2, 60) * 50, Q = ['How many measures were tested?', 'Was the stopping time fixed in advance?', 'What is the rate without it?', 'How were they chosen, and compared with whom?', 'What happened to those who dropped out?', 'Is the effect large enough to matter?'];
      const k = int(r, 0, 5), a = int(r, 20, 90), b = Math.round(a * (1 + l / 100)), text = [
        `A coin split ${gb(N)} people for a trial of ${t}, with its end fixed in advance. It takes ${m} from ${a} to ${b}, plenty to pay for it ($p = ${p}$). Of the ${n} measures on the page, this is the one to celebrate`,
        `A coin split ${gb(N)} people for a trial of ${t}, with one measure named beforehand. We checked it each morning and ended it on day ${n}, when ${m} had gone from ${a} to ${b}, plenty to pay for it, and $p$ had reached ${p}`,
        `${cap(u)} raises the chance that people ${act} by ${l}%, in one comparison of ${gb(N)} people split by a coin, with its measure and its end fixed in advance ($p = ${p}$)`,
        `The ${n} branches with the worst figures last quarter were all given a new manager. By this quarter, the date set beforehand, the one planned figure has gone from ${a} to ${b}, worth far more than the managers cost`,
        `Those who kept up ${pick(r, ['the diet', 'the course', 'the exercise plan', 'the sleep routine'])} for all ${n} planned weeks did ${l}% better on the one planned measure than a group left alone, a gain well worth having. A coin had put ${gb(N)} people on it`,
        `With ${gb(N * 10000)} people per arm, split by a coin and counted at the end planned, ${u} raises the share who ${act}, the one measure planned, from ${l}% to ${P(l + 0.02)}% ($p < 0.001$)`][k];
      const amb = { 2: [5], 4: [2] }[k] ?? [], opts = shuffle(r, [k, ...shuffle(r, range(6).filter((i) => i !== k && !amb.includes(i))).slice(0, 3)]);
      return fixed(`"${text}." Which question goes to the main weakness?`, opts.map((i) => Q[i]), opts.indexOf(k), [
        [`With ${n} measures and nothing going on, a p-value under 0.05 turns up with chance ${pct(1 - 0.95 ** n, 0)}.`, 'Stopping at the first good day picks a lucky moment. The p-value supposes that the length was fixed.', `${l}% of what? From 2% it is a fraction of a point. A relative rise means little without its base.`, 'Branches picked for a bad quarter tend to recover by themselves. Equally bad branches without the change are needed for comparison.', 'Those it did not suit are likely to have stopped, so the average is over the ones who did well.', 'A rise of 0.02 points is real and tiny. With so many people almost any difference is significant.'][k],
        'The rest of the claim may be sound. One such gap is enough to withhold belief.',
      ]);
    }],
    [1800, 110, (r) => {
      const [t, m] = pick(r, DO), a = int(r, 8, 30), d = int(r, 10, 30) / 10, n = int(r, 6, 30) * 500, se = 100 * Math.sqrt((a * (100 - a) + (a + d) * (100 - a - d)) / 1e4 / n), lo = round(d - 1.96 * se, 2), hi = round(d + 1.96 * se, 2), k = int(r, 3, 12);
      if (lo < 0.15 || (100 * d) / a - Math.round((100 * d) / (a + d)) < 1) return null; // the wrong base must give a clearly different figure
      return flawed(r, 'Which line is the first that is wrong? If every line is sound, say so.', `A report on ${t}, with ${gb(n)} people per arm assigned at random. The share who ${m} is ${a}% without it and ${P(a + d)}% with it.`, [
        [`One main measure and the sample size were fixed before the start.`, [`After seeing the results we chose, of ${k} measures, the one that showed the effect best.`, `We looked at the result each day for ${k} weeks and stopped when it was significant.`], ['Choosing the measure by its result makes its p-value meaningless.', 'Each look is one more chance of a false alarm. Stopping at a lucky one gives far more than 5%.']],
        [`The rise is ${P(d)} percentage points, or ${P((100 * d) / a, 0)}% of the old rate.`, [`The rise is ${P(d)}% of the old rate.`, `The rise is ${P(d)} percentage points, or ${P((100 * d) / (a + d), 0)}% of the old rate.`], ['The difference of two percentages is in points, not in percent of the old rate.', 'The rise was divided by the new rate. The old one is the base.']],
        [`The 95% interval for the rise is ${P(lo)} to ${P(hi)} points, so zero is not among the values that fit.`, [`The 95% interval is ${P(lo)} to ${P(hi)} points, so 95% of people gain that much.`, `The 95% interval is ${P(lo)} to ${P(hi)} points, so the chance that ${t} does nothing is under 5%.`], ['The interval is about the difference between two rates, not about single people.', 'The 95% belongs to the method. It gives no probability that a hypothesis is true.']],
        [`If nothing under ${P(round(lo - 0.05, 2))} points mattered, this would be enough to act on.`, ['Since the result is significant, the rise is large enough to act on.', `If only a rise of ${P(round(d + 0.1, 1))} points or more mattered, this would be enough to act on.`], ['Significance says nothing about size. That needs a threshold set by what matters.', `Rises well below that fit the data as well, down to ${P(lo)}.`]],
        [`Because people were assigned at random, the rise can be put down to ${t}.`, [`Because the sample is large, the rise can be put down to ${t}.`, `Because zero is outside the interval, the rise can be put down to ${t}.`], ['Assignment at random allows a claim about cause. Size alone never does.', 'That rules out luck. Only assignment at random rules out other causes.']],
      ], [`An interval needs at least ${gb(n * 4)} people to be valid.`, 'A p-value must be given before any interval may be shown.']);
    }],
  ] },
  { id: 'alpha-budget', name: 'Spending the 5%', lesson: '11.13', rungs: [
    [1400, 60, (r) => {
      const at = int(r, 0, 3), looks = int(r, 3, 5), plan = (ok) => { const T = ok ? int(r, 42, 50) : int(r, 56, 95), w = range(looks, () => 0.25 + r()), v = w.map((x) => Math.max(1, Math.round((T * x) / sum(w)))); if (r() < 0.5) v.sort((x, y) => x - y); return v.map((x) => x / 10); }, V = range(4, (i) => plan(i === at)), tot = V.map((v) => round(sum(v), 1)), [t] = pick(r, TESTED);
      if (tot.some((x, i) => (i === at ? x > 5 : x < 5.4)) || V.flat().some((x) => x >= 5)) return null;
      return fixed(`A trial of ${t} will be looked at ${looks} times. Each plan says how much false-alarm probability every look adds, in percent, if the trial has not stopped before. Which plan keeps the chance of any false alarm to 5%?`, ['Plan A', 'Plan B', 'Plan C', 'Plan D'], at, [
        `The 5% is a budget for the whole trial, and each look spends some of it. The totals are ${tot.map((x) => P(x)).join(', ')}.`,
        'That every single look stays under 5% is not enough. The amounts add up.',
        'How the budget is divided is free, as long as it is fixed before the data come in. Spending little early keeps most of it for the last look.',
      ], table(['Plan', ...range(looks, (i) => `Look ${i + 1}`)], V.map((v, i) => ['ABCD'[i], ...v])));
    }],
    [1550, 60, (r) => {
      const [t, m] = pick(r, TESTED), n = int(r, 4, 240) * 250, k = int(r, 3, 6), kind = int(r, 0, 3), OP = ['One test at 1.96', 'Pocock’s limits', 'O’Brien-Fleming limits', 'Always-valid p-values'];
      return fixed(`${[`${cap(t)} will be tried on ${gb(n)} people. Nobody will look at the figures for ${m} until all are in`, `${cap(t)} will be tried on ${gb(n)} people with ${k} planned looks at ${m}. The team wants one and the same limit for $|z|$ at every look`, `${cap(t)} will be tried on ${gb(n)} people with ${k} planned looks at ${m}. Only overwhelming evidence should stop it early, and the last look should be almost an ordinary test`, `${cap(t)} is tried on about ${gb(n)} people a week, and the figures for ${m} refresh with every one of them. People will look whenever they like, and nobody can say how often or for how long`][kind]}. Which rule fits?`, OP, kind, [
        ['One look needs no correction. The extra price is for the chance to stop early, and here there is none.', 'Pocock raises the limit by the same amount at every look. Stopping early is fairly easy, and the last look pays for it.', 'O\'Brien and Fleming start very high and come down almost to 1.96. They spend hardly any of the 5% early.', 'Pocock and O\'Brien-Fleming need the number of looks in advance. An always-valid p-value may be read after every single observation, and still raises a false alarm in at most 5% of trials.'][kind],
        'Each of these rules keeps the total chance of a false alarm at 5%, provided it was chosen before the data arrived.',
      ]);
    }],
    [1700, 70, (r) => {
      const [t, m] = pick(r, TESTED), n = int(r, 4, 80) * 250, p = int(r, 11, 48) / 1000, k = int(r, 3, 6);
      return verdict(r, `A trial of ${t} is watched with an always-valid p-value for ${m}. After ${gb(n)} people it falls to ${p} for the first time, and the team stops, having promised to stop below 0.05. Which statement is right?`, [
        ['The false-alarm chance of this way of working is at most 5%, however often they looked', true, 'It is built so that, when nothing is going on, the chance of its ever falling below 0.05 is at most 5%.'],
        [`An ordinary p-value from the same ${gb(n)} people would most likely be smaller`, true, 'Permission to look at any time has a price: at any given moment more evidence is needed.'],
        ['The effect measured at this moment is probably somewhat larger than the real one', true, 'The trial stopped at a high point, and part of a high point is luck.'],
        [`The result would count only if ${gb(n)} had been fixed in advance`, false, 'That is true of an ordinary p-value. This kind allows the stopping time to depend on the data.'],
        ['The estimated effect at this moment is free of exaggeration, since the method is valid', false, 'Stopping at a high point still flatters the estimate. The false-alarm rate is protected, the size of the effect is not.'],
        ['An ordinary p-value, checked after every single person, would have done the job as well', false, 'Checked without end, it falls below 0.05 sooner or later even when nothing is going on.'],
        [`It amounts to Pocock's rule with ${k} looks`, false, `Pocock's limit is computed for a number of looks fixed in advance. After ${k} looks its budget is spent.`],
      ], { flip: true });
    }],
  ] },
];
