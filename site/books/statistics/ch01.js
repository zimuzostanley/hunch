// Chapter 1, second pass: types, tables, pictures of one variable, and what to do with what you see.
import { int, pick, choose, shuffle, sample, round, P, X, sum, mean, asc, median, clean, range, distinct, num, nums, table, code, pickOf, square, fixed, histogram, cap, THINGS, SERVICES } from './kit.js';

const UNITS = ['request', 'order', 'patient', 'customer', 'delivery', 'student', 'support ticket', 'flight', 'match', 'device'];
const TYPES = {
  nominal: ['country', 'browser name', 'HTTP method', 'endpoint path', 'user ID', 'postcode', 'status code', 'product code', 'team name', 'payment provider', 'blood group', 'shirt number'],
  ordinal: ['severity (P0 to P3)', 'T-shirt size (S to XL)', 'star rating (1 to 5)', 'priority (low, medium, high)', 'pain level (none, mild, severe)', 'satisfaction (poor, fair, good)', 'log level (debug to fatal)', 'school year group', 'medal won (bronze, silver, gold)', 'hotel class (one to five stars)'],
  discrete: ['number of retries', 'items in the basket', 'failed logins', 'pages visited', 'children in the household', 'goals scored', 'messages sent', 'crashes this week', 'missed doses', 'bags checked in'],
  continuous: ['time to first byte', 'CPU temperature', 'parcel weight', 'latency in ms', 'height', 'fuel used in litres', 'battery voltage', 'distance travelled', 'rainfall that day', 'blood pressure'],
};
const SHAPES = ['Symmetric, one peak', 'Skewed right', 'Skewed left', 'Uniform', 'Two peaks'];
/** Bar heights with one of the five basic shapes, strong enough to read. */
export function shaped(r, kind) {
  const B = int(r, 8, 10), w = pick(r, [2, 5, 10, 20]), start = w * int(r, 0, 6), A = int(r, 26, 44), edges = range(B + 1, (i) => start + i * w), c = (B - 1) / 2;
  const skew = (i) => { const x = (i + 1) * (7.5 / B); return (x * x * Math.exp(-x / 1.1)) / 0.655; }, lo = 1 + r(), hi = B - 2 - r(), wt = 0.55 + 0.45 * r(), flip = r() < 0.5;
  const f = { sym: (i) => Math.exp(-(((i - c) / (B / 5)) ** 2) / 2), right: skew, left: (i) => skew(B - 1 - i), flat: () => 0.8, two: (i) => (flip ? 1 : wt) * Math.exp(-(((i - lo) / 0.85) ** 2) / 2) + (flip ? wt : 1) * Math.exp(-(((i - hi) / 0.85) ** 2) / 2) }[kind];
  const h = range(B, (i) => Math.max(kind === 'two' ? 0 : 1, Math.round(A * f(i)) + int(r, -1, 1)));
  return { edges, h, w, B };
}
const binned = ({ edges, h, w }) => { const n = sum(h), m = sum(h.map((k, i) => k * (edges[i] + w / 2))) / n; let acc = 0, i = 0; while (acc + h[i] < n / 2) acc += h[i++]; return { n, m, md: edges[i] + (w * (n / 2 - acc)) / h[i] }; };

export default [
  { id: 'three-jobs', name: 'Describe, infer or predict', lesson: '1.4', rungs: [
    [1000, 25, (r) => {
      const [thing, unit] = pick(r, THINGS), low = thing.toLowerCase(), n = pick(r, [20, 40, 50, 80, 120, 200]), k = int(r, Math.round(n * 0.4), Math.round(n * 0.9)), t = 5 * int(r, 4, 18), pc = int(r, 55, 92), m = int(r, 1, 5), job = int(r, 0, 2);
      const say = [
        [`Of these ${n} ${low}, ${k} were under ${t} ${unit}.`, `The largest of the ${n} ${low} we logged was ${t + int(r, 20, 90)} ${unit}.`, `The middle value of the ${n} logged ${low} is ${t} ${unit}.`],
        [`Across all of this year's ${low}, about ${pc}% are under ${t} ${unit}, give or take ${m} points.`, `From these ${n}, the long-run average of all ${low} is between ${t - m} and ${t + m} ${unit}.`, `Based on a sample of ${n}, fewer than ${100 - pc}% of all ${low} exceed ${t} ${unit}.`],
        [`The next one will probably be between ${t - 3 * m} and ${t + 4 * m} ${unit}.`, `Tomorrow's first of the ${low} has about a ${pc}% chance of being under ${t} ${unit}.`, `From what is known about this new one, it should come to about ${t} ${unit}.`],
      ][job];
      return fixed(`Statistics describes the data in hand, infers facts about a wider population, or predicts a new value. Which job is this statement doing? "${pick(r, say)}"`, ['Describing', 'Inferring', 'Predicting'], job,
        [['It only reports what is in the data collected: no uncertainty is involved, just counting.', 'Describing.'], ['It speaks about values that were not observed (the whole population), so it has to carry uncertainty.', 'Inferring.'], ['It speaks about one future value, not about the population as a whole.', 'Predicting.']][job], { data: { job } });
    }],
    [1250, 40, (r) => {
      const N = 1000 * int(r, 4, 60), n = pick(r, [50, 80, 100, 150, 200, 250]), p = int(r, 2, 30), k = int(r, 1, Math.round(n * 0.3)), which = int(r, 0, 3); if (Math.abs((100 * k) / n - p) < 0.5) return null;
      const [it, did] = pick(r, [['bulb', 'faulty'], ['invoice', 'paid late'], ['parcel', 'damaged'], ['account', 'dormant'], ['ticket', 'reopened'], ['tyre', 'under pressure']]);
      const what = [`the ${p}%`, `the ${P((100 * k) / n, 1)}%`, `whether a given ${it} is ${did}`, `a single ${it}`][which];
      return fixed(`A full audit of all ${N.toLocaleString('en-GB')} ${it}s from last month found ${p}% ${did}. An inspector who had not seen the audit checked ${n} of them and found ${k} ${did}, which is ${P((100 * k) / n, 1)}%. In this account, what is ${what}?`, ['A parameter', 'A statistic', 'A variable', 'An observational unit'], which,
        [`A parameter describes the whole population (all ${N.toLocaleString('en-GB')}); a statistic is the same kind of number worked out from the sample (the ${n}).`, `The unit is the thing measured (one ${it}); the variable is the property recorded for each unit (${did} or not).`, `So ${what} is ${['a parameter', 'a statistic', 'a variable', 'an observational unit'][which]}.`], { data: { which } });
    }],
  ] },
  { id: 'variable-types', name: 'Types of variable', lesson: '1.3', rungs: [
    [1050, 30, (r) => {
      const kinds = Object.keys(TYPES), want = pick(r, kinds), cols = shuffle(r, kinds.map((k) => pick(r, TYPES[k]))), right = cols.find((c) => TYPES[want].includes(c));
      return { kind: 'pick', ask: `One row is one ${pick(r, UNITS)}. Among the columns are these four: ${cols.join('; ')}. Which column is ${want}?`, options: cols, right: cols.indexOf(right), data: { want },
        steps: ['First ask whether arithmetic on the values means anything. If not, the variable is categorical: nominal if the groups have no order, ordinal if they do.', 'If so, it is numerical: discrete if the possible values can be listed (counts), continuous if any value in an interval can occur.', `Here the ${want} one is "${right}".`] };
    }],
    [1350, 50, (r) => {
      const kind = int(r, 0, 2), n = pick(r, [40, 50, 80, 100, 200]);
      const [name, vals] = [pick(r, [['status code', [200, 304, 404, 500]], ['route number', [7, 23, 68, 141]], ['ward number', [3, 12, 15, 40]], ['product code', [1010, 2040, 3300, 5120]]]), pick(r, [['retries', [0, 1, 2, 3]], ['items returned', [0, 1, 2, 4]], ['passengers', [1, 2, 3, 5]]]), pick(r, [['star rating', [1, 2, 3, 4, 5]], ['severity level', [1, 2, 3, 4]]])][kind];
      const cut = asc(sample(r, range(n - 1, (i) => i + 1), vals.length - 1)), counts = vals.map((_, i) => (cut[i] ?? n) - (cut[i - 1] ?? 0)), m = sum(vals.map((v, i) => v * counts[i])) / n; if (!clean(m, 2)) return null;
      return fixed(`The column "${name}" in ${n} rows has the values below. A report says its mean is ${P(m, 2)}. How should that figure be taken?`, ['As a fair summary: arithmetic on these values means something', 'As meaningless: the values are labels written in digits', 'As usable only if the steps between values are taken to be equal', 'As wrong: a column of whole numbers has no mean'], [1, 0, 2][kind],
        [`The test is whether arithmetic makes sense. ${['A ' + name + ' is a label: halfway between two of them is not a thing, so the variable is nominal and its mean says nothing. Report shares instead.', cap(name) + ' are counts. Adding and averaging counts is meaningful, even though the mean need not be a whole number.', 'A ' + name + ' is ordinal: the order is real but the gaps have no fixed size. Averaging treats every step as equal, which nobody has checked.'][kind]}`, `The mean of ${P(m, 2)} is ${['meaningless', 'a fair summary', 'usable only under that assumption'][kind]}.`], { data: { kind }, ...table([name, 'rows'], vals.map((v, i) => [String(v), counts[i]])) });
    }],
  ] },
  { id: 'relative-frequency', name: 'Frequency tables', lesson: '1.5', rungs: [
    [1050, 40, (r) => {
      const w = pick(r, [5, 10, 20]), s = w * int(r, 0, 4), k = range(5, () => int(r, 1, 12)), n = sum(k), i = int(r, 2, 4), [thing, unit] = pick(r, THINGS); if (![20, 25, 40, 50].includes(n)) return null;
      return num(`${thing} (${unit}) are binned below; each bin includes its left end only. What fraction of the values are under ${s + i * w}? Give a decimal.`, sum(k.slice(0, i)) / n,
        [`There are $${k.join(' + ')} = ${n}$ values in all.`, `Under ${s + i * w}: $${k.slice(0, i).join(' + ')} = ${sum(k.slice(0, i))}$.`, `Relative frequency: $${sum(k.slice(0, i))} / ${n} = ${X(sum(k.slice(0, i)) / n)}$.`], table(['Bin', 'Count'], k.map((x, j) => [`${s + j * w} to ${s + (j + 1) * w}`, x])));
    }],
    [1300, 70, (r) => {
      const n = pick(r, [150, 200, 250, 300, 400, 500, 600, 800]), f = range(3, () => int(r, 2, 14) * 4), last = 100 - sum(f), i = int(r, 0, 2), names = sample(r, ['Python', 'Java', 'Go', 'Rust', 'Kotlin', 'Swift', 'Ruby', 'Scala'], 4); if (last < 6 || !distinct([...f, last]) || !clean((n * f[i]) / 100, 0)) return null;
      return num(`A survey asked engineers for their main language. The table shows relative frequencies, but one is missing, and the only count that survives is ${(n * f[i]) / 100} for ${names[i]}. How many answered ${names[3]}?`, (n * last) / 100,
        [`Relative frequencies sum to 1, so ${names[3]} has $1 - ${X(sum(f) / 100)} = ${X(last / 100)}$.`, `${names[i]}: $${(n * f[i]) / 100} = ${X(f[i] / 100)}\\,n$, so $n = ${n}$.`, `${names[3]}: $${X(last / 100)} \\times ${n} = ${(n * last) / 100}$.`], table(['Language', 'Relative frequency'], [...f.map((x, j) => [names[j], P(x / 100, 2)]), [names[3], '?']]));
    }],
  ] },
  { id: 'stem-and-leaf', name: 'Stem-and-leaf plots', lesson: '1.6', rungs: [
    [1100, 50, (r) => {
      const s0 = int(r, 1, 6), per = range(4, () => int(r, 1, 6)), n = sum(per), rows = per.map((k) => asc(range(k, () => int(r, 0, 9)))), all = rows.flatMap((l, i) => l.map((x) => 10 * (s0 + i) + x)), md = median(all); if (n % 2 || n < 10 || n > 16) return null;
      const lo = all[n / 2 - 1], hi = all[n / 2];
      return num(`In this stem-and-leaf plot the stem is the tens digit and each leaf is a units digit, so "${s0} | ${rows[0][0]}" is ${all[0]}. What is the median of the ${n} values?`, md,
        [`Leaves are already in order, so count along: with ${n} values the median is halfway between the ${n / 2}th and the ${n / 2 + 1}th.`, `Those are ${lo} and ${hi}.`, `Median: $(${lo} + ${hi}) / 2 = ${X(md)}$.`], code(rows.map((l, i) => `${s0 + i} | ${l.join(' ')}`)));
    }],
    [1400, 80, (r) => {
      const s0 = int(r, 1, 6), rows = range(4, () => asc(range(int(r, 2, 7), () => int(r, 0, 9)))), all = rows.flatMap((l, i) => l.map((x) => 10 * (s0 + i) + x)), bins = range(8, (j) => all.filter((v) => v >= 10 * s0 + 5 * j && v < 10 * s0 + 5 * j + 5).length), top = Math.max(...bins), at = bins.indexOf(top);
      if (bins.filter((b) => b === top).length > 1 || all.length > 20) return null; const whole = range(4, (i) => rows[i].length), same = whole.indexOf(Math.max(...whole)) === Math.floor(at / 2) && whole.filter((x) => x === Math.max(...whole)).length === 1; if (same && r() < 0.7) return null;
      return nums(`Stems are tens and leaves are units. A histogram of these ${all.length} values is drawn with bins 5 wide (${10 * s0} to ${10 * s0 + 5}, ${10 * s0 + 5} to ${10 * s0 + 10}, and so on, left end included). Where does its tallest bar start, and how many values does it hold?`, [['Tallest bar starts at', 10 * s0 + 5 * at], ['Values in it', top]],
        ['Each row of the plot splits in two: leaves 0 to 4 and leaves 5 to 9.', `Counting the halves in order gives ${bins.join(', ')}.`, `The largest is ${top}, for the bin starting at ${10 * s0 + 5 * at}. ${same ? 'Here the busiest half-row sits inside the busiest row.' : 'The busiest half-row is not in the longest row: a histogram depends on where its bins are cut.'}`], code(rows.map((l, i) => `${s0 + i} | ${l.join(' ')}`)));
    }],
  ] },
  { id: 'flips-to-batches', name: 'Changing the unit', lesson: '1.8', rungs: [
    [1400, 90, (r) => {
      const b = pick(r, [3, 4, 5]), g = pick(r, [5, 6, 8]), flips = range(b * g, () => (r() < 0.5 ? 'H' : 'T')), j = int(r, 1, b - 1), heads = range(g, (i) => flips.slice(i * b, i * b + b).filter((x) => x === 'H').length), k = heads.filter((x) => x === j).length; if (!k) return null;
      const p = choose(b, j) / 2 ** b;
      return nums(`A fair coin was flipped ${b * g} times, shown in batches of ${b}. Take one batch as the unit and the number of heads in it as the variable. In what fraction of the batches is that number exactly ${j}? And what probability does a fair coin give to exactly ${j} head${j > 1 ? 's' : ''} in ${b} flips? Decimals, to 3 places.`, [['Observed fraction', k / g, 0.0011], ['Probability', p, 0.0011]],
        [`Heads per batch: ${heads.join(', ')}. This variable is discrete numerical, though one flip is categorical.`, `Exactly ${j} happens in ${k} of ${g} batches: $${X(k / g, 3)}$.`, `Theory: $\\binom{${b}}{${j}} / 2^{${b}} = ${choose(b, j)} / ${2 ** b} = ${X(p, 4)}$.`, 'The gap between a relative frequency and the probability behind it is what inference is about.'], code(range(g, (i) => flips.slice(i * b, i * b + b).join(' ')).reduce((rows, x, i) => { if (i % 2) rows[rows.length - 1] += `   ${x}`; else rows.push(x); return rows; }, [])));
    }],
  ] },
  { id: 'same-data-bins', name: 'One sample, several histograms', lesson: '1', rungs: [
    [1150, 60, (r) => {
      const s = 10 * int(r, 0, 6), k = pick(r, [2, 3]), c = range(6, () => int(r, 1, 14)), big = range(6 / k, (i) => sum(c.slice(k * i, k * i + k))), top = Math.max(...big), [thing, unit] = pick(r, THINGS);
      if (big.filter((v) => v === top).length > 1) return null;
      return num(`${thing} (${unit}), counted in bins 5 wide. The same values are drawn again in bins ${5 * k} wide, the first one starting at ${s}. How many values are in the tallest bar?`, top, [
        `Each new bin takes in ${k} old ones: ${big.map((v, i) => `$${c.slice(k * i, k * i + k).join(' + ')} = ${v}$`).join(', ')}.`,
        `The tallest holds ${top}, from ${s + 5 * k * big.indexOf(top)} to ${s + 5 * k * (big.indexOf(top) + 1)}. No value has moved. Only the grouping is new.`,
      ], table(['Bin', 'Count'], c.map((v, i) => [`${s + 5 * i} to ${s + 5 * i + 5}`, v])));
    }],
    [1350, 70, (r) => {
      const s = 10 * int(r, 1, 6), c = range(6, () => int(r, 1, 14)), at0 = [c[0] + c[1], c[2] + c[3], c[4] + c[5]], at5 = [c[0], c[1] + c[2], c[3] + c[4], c[5]], late = r() < 0.5, [thing, unit] = pick(r, THINGS), say = (v) => v.join(', ');
      // The options cross the two starts with counts that are right and counts that have some values in the bin next door.
      const slip = pick(r, [-1, 1]) * int(r, 1, 3), slipped = (v) => v.map((x, i) => x + (i === 1 ? slip : i === 2 ? -slip : 0)), show = (l, ok) => say(ok ? (l ? at5 : at0) : slipped(l ? at5 : at0));
      if (Math.min(...slipped(at0), ...slipped(at5)) < 1) return null;
      return square(r,`${thing} (${unit}), counted in bins 5 wide. Which counts belong to the same values in bins 10 wide, the first one starting at ${late ? s - 5 : s}?`, show, [late, [!late]], [true, [false]], [
        late ? `The first bin runs from ${s - 5} to ${s + 5} and holds only the ${c[0]} values from ${s} up. Then the old bins join two by two: ${c[1]} + ${c[2]} and ${c[3]} + ${c[4]}. The last ${c[5]} stand alone.` : `The old bins join two by two: ${c[0]} + ${c[1]}, ${c[2]} + ${c[3]} and ${c[4]} + ${c[5]}.`,
        `So the counts are ${say(late ? at5 : at0)}. Started ${late ? `at ${s}` : '5 earlier'}, they would be ${say(late ? at0 : at5)}.`,
        'One sample, and two pictures that may look quite different. Before you trust a hump, move the edges.',
      ], table(['Bin', 'Count'], c.map((v, i) => [`${s + 5 * i} to ${s + 5 * i + 5}`, v])));
    }],
  ] },
  { id: 'histogram-shape', name: 'Reading the shape of a histogram', lesson: '1.7', rungs: [
    [1100, 30, (r) => {
      const at = int(r, 0, 4), kind = ['sym', 'right', 'left', 'flat', 'two'][at], H = shaped(r, kind), [thing, unit] = pick(r, THINGS);
      return fixed(`${thing} (${unit}), as a histogram. Which shape is it?`, SHAPES, at,
        [['The left half mirrors the right, around a single peak.', 'The peak is on the left and a long thin tail reaches towards large values. Skew is named after the tail, not the peak.', 'The peak is on the right and a long thin tail reaches towards small values. Skew is named after the tail, not the peak.', 'Every region is about equally common: no peak and no tail.', 'There are two separate peaks with a valley between, which usually means two groups share one column.'][at], `${SHAPES[at]}.`], { data: H, ...histogram(H.edges, H.h) });
    }],
    [1300, 45, (r) => {
      const at = pick(r, [0, 1, 2, 4]), kind = ['sym', 'right', 'left', 'flat', 'two'][at], H = shaped(r, kind), { m, md } = binned(H), d = (m - md) / H.w, i = Math.min(H.B - 1, Math.floor((m - H.edges[0]) / H.w)), thin = H.h[i] < 0.45 * Math.max(...H.h);
      if ((at === 0 && Math.abs(d) > 0.12) || (at === 1 && d < 0.3) || (at === 2 && d > -0.3) || (at === 4 && !thin) || (at !== 4 && thin)) return null; const [thing, unit] = pick(r, THINGS);
      return fixed(`${thing} (${unit}), as a histogram. Without calculating, where do the mean and the median sit?`, ['A tail pulls the mean above the median', 'A tail pulls the mean below the median', 'They agree, at the single peak', 'The mean falls in a valley between two groups'], [2, 0, 1, 0, 3][at],
        [['With mirror symmetry the balance point and the halfway point coincide, at the peak.', 'The long right tail pulls the mean, the balance point, towards it. The median only counts values, so it stays near the bulk.', 'The long left tail pulls the mean, the balance point, towards it. The median only counts values, so it stays near the bulk.', '', 'The mean is a weighted point between the two groups, so it lands in the valley: a value that describes almost none of the data. Split the groups before summarising.'][at], `Working from bin midpoints gives a mean near ${P(m, 1)} and a median near ${P(md, 1)}.`], { data: H, ...histogram(H.edges, H.h) });
    }],
    [1550, 50, (r) => {
      const fam = int(r, 0, 3); let ask, at, why;
      if (fam === 0) { const M = pick(r, [20, 40, 50, 60, 80, 100, 120, 200]), where = int(r, 0, 2), a = Math.round(M * [0.05, 0.4, 0.78][where]), b = Math.round(M * [0.24, 0.6, 0.95][where]), what = pick(r, [`Marks on a test out of ${M}`, `Seats sold on flights with ${M} seats`, `Correct answers in a ${M}-question quiz`, `Sunny days in the ${M}-day season at many resorts`]); ask = `${what}: most values lie between ${a} and ${b}, a few lie far outside that band, and none can be below 0 or above ${M}.`; at = [1, 0, 2][where]; why = ['The bulk is pressed against the floor at 0, so the few stragglers can only lie above it: a long right tail.', `The bulk sits mid-range, far from both 0 and ${M}, so stragglers fall on either side.`, `The bulk is pressed against the ceiling at ${M}, so the few stragglers can only lie below it: a long left tail.`][where]; }
      else if (fam === 1) { const s = pick(r, [2, 3, 4, 5, 6, 8, 10]), wide = r() < 0.5, m1 = s * int(r, 3, 8), m2 = m1 + Math.round(s * (wide ? 3 + 3 * r() : 0.6 + r())), svc = pick(r, SERVICES); if (m2 === m1) return null; ask = `Half the calls to the ${svc} service are answered from a cache and half from a database. Each half is bell-shaped with standard deviation ${s} ms; the cache half centres on ${m1} ms and the database half on ${m2} ms.`; at = wide ? 4 : 0; why = wide ? `The centres are ${m2 - m1} ms apart, ${P((m2 - m1) / s, 1)} standard deviations: far enough for a valley between them.` : `The centres are only ${m2 - m1} ms apart, ${P((m2 - m1) / s, 1)} standard deviations. Two equal bells closer than 2 standard deviations merge into one symmetric hump: two groups do not always show as two peaks.`; }
      else if (fam === 2) { const n = 50 * int(r, 4, 99), what = pick(r, [['seconds part (0 to 59) of the time', 5], ['last two digits of the order number', 10], ['millisecond part (0 to 999) of the timestamp', 100], ['minute of the hour', 5]]); ask = `The ${what[0]} of ${n.toLocaleString('en-GB')} events that arrive at unrelated moments, in bins ${what[1]} wide.`; at = 3; why = 'Nothing favours one part of the cycle over another, so every bin is about equally full.'; }
      else { const t = pick(r, [2, 3, 5, 8, 12, 20, 30]), k = int(r, 6, 15), what = pick(r, ['Gaps between buses', 'Sizes of files in a home folder (MB)', 'Waits for a support agent (minutes)', 'Household incomes (thousands)', 'Lengths of phone calls (minutes)', 'Times to resolve a ticket (hours)']); ask = `${what}: none can be below 0, the typical value is about ${t}, and a few are over ${t * k}.`; at = 1; why = `A hard floor at 0 just below the typical value, and no ceiling: values ${k} times the typical one can only be balanced by a long right tail.`; }
      return fixed(`${ask} Which shape should its histogram have?`, SHAPES, at, [why, `${SHAPES[at]}.`], { data: { fam, at } });
    }],
  ] },
  { id: 'unequal-bins', name: 'Counts against densities', lesson: '1.1', rungs: [
    [1300, 70, (r) => {
      const w = range(3, () => pick(r, [5, 10, 20, 30, 40])), k = range(3, () => 10 * int(r, 1, 9)), s = 10 * int(r, 0, 3), e = [s, s + w[0], s + w[0] + w[1], s + sum(w)], d = k.map((x, i) => x / w[i]), tc = k.indexOf(Math.max(...k)), td = d.indexOf(Math.max(...d)); if (tc === td || !distinct(k) || !distinct(d)) return null;
      return nums(`Three bins of unequal width hold the counts below. On a histogram of raw counts, where does the tallest bar start? And on a density histogram?`, [['Tallest count bar starts at', e[tc]], ['Tallest density bar starts at', e[td]]],
        [`The largest count is ${k[tc]}, in the bin from ${e[tc]}.`, `Density is count divided by $n$ times width, so compare count per unit of width: ${d.map((x, i) => `$${k[i]}/${w[i]} = ${X(x, 2)}$`).join(', ')}.`, `The densest bin starts at ${e[td]}. The count bar from ${e[tc]} is tall only because that bin is ${w[tc] / w[td] > 1 ? `${P(w[tc] / w[td], 2)} times as wide` : 'wider than it looks'}: the eye reads area.`], table(['Bin', 'Count'], k.map((x, i) => [`${e[i]} to ${e[i + 1]}`, x])));
    }],
    [1700, 100, (r) => {
      const w1 = pick(r, [5, 10, 20]), w2 = pick(r, [5, 10, 20, 30]), a = int(r, 2, 30), b = int(r, 2, 30), h1 = a / 1000, h2 = b / 1000, h = (h1 * w1 + h2 * w2) / (w1 + w2), s = 10 * int(r, 0, 5), [thing, unit] = pick(r, THINGS); if (w1 === w2 || a === b || !clean(h, 4)) return null;
      return num(`On a density histogram of ${thing.toLowerCase()} (${unit}), the bar over ${s} to ${s + w1} has height ${P(h1)} and the bar over ${s + w1} to ${s + w1 + w2} has height ${P(h2)}. The two bins are merged into one. How tall is the new bar?`, h,
        ['Merging bins moves no data, so the share of the data over the merged stretch is unchanged, and on a density scale share is area.', `Areas: $${X(h1)} \\times ${w1} + ${X(h2)} \\times ${w2} = ${X(h1 * w1 + h2 * w2)}$.`, `Spread over width $${w1 + w2}$: $${X(h1 * w1 + h2 * w2)} / ${w1 + w2} = ${X(h)}$. It is the average of the two heights weighted by width, not their sum and not their plain average.`], { near: 0.00006 });
    }],
  ] },
  { id: 'bin-width', name: 'Choosing and testing a bin width', lesson: '1.10', rungs: [
    [1250, 70, (r) => {
      const k = int(r, 5, 10), n = 2 ** k, R = (k + 1) * pick(r, [2, 3, 4, 5, 6, 8, 10]), c = pick(r, [3, 4, 5, 6, 10]), iqr = c * pick(r, [2, 3, 4, 5, 6, 8]), [thing, unit] = pick(r, THINGS);
      return nums(`${thing}: one data set has $n = ${n}$ values with range ${R} ${unit}. Sturges' rule uses $1 + \\log_2 n$ bins: what bin width is that? Another has $n = ${c ** 3}$ and interquartile range ${iqr} ${unit}. The Freedman-Diaconis width is $2 \\cdot \\text{IQR} \\cdot n^{-1/3}$: what is it?`, [['Sturges width', R / (k + 1)], ['Freedman-Diaconis width', (2 * iqr) / c]],
        [`$\\log_2 ${n} = ${k}$, so ${k + 1} bins, each $${R} / ${k + 1} = ${R / (k + 1)}$ wide.`, `$${c ** 3}^{1/3} = ${c}$, so the width is $2 \\times ${iqr} / ${c} = ${X((2 * iqr) / c)}$.`, 'Both rules let bins narrow as $n$ grows, because fuller bins are less noisy. They are starting points: always try several widths.']);
    }],
    [1650, 110, (r) => {
      const s = 10 * int(r, 1, 6), c = range(8, () => int(r, 1, 14)), peaks = (h) => h.filter((x, i) => (i === 0 || x > h[i - 1]) && (i === h.length - 1 || x > h[i + 1])).length, flat = (h) => h.some((x, i) => i && x === h[i - 1]);
      const A = range(4, (i) => c[2 * i] + c[2 * i + 1]), B = [c[0], c[1] + c[2], c[3] + c[4], c[5] + c[6], c[7]], pa = peaks(A), pb = peaks(B); if (flat(A) || flat(B) || pa === pb || r() < (pa + pb > 3 ? 0 : pa > pb ? 0.92 : 0.85)) return null;
      return nums(`The counts below use bins 5 wide. Redraw them with bins 10 wide, first with a bin starting at ${s}, then with a bin starting at ${s + 5} (part-filled end bins are kept). Count a peak as a bar taller than every bar beside it. How many peaks does each picture have?`, [[`Bins from ${s}`, pa], [`Bins from ${s + 5}`, pb]],
        [`From ${s}: ${A.join(', ')}, which has ${pa} peak${pa > 1 ? 's' : ''}.`, `From ${s + 5}: ${B.join(', ')}, which has ${pb} peak${pb > 1 ? 's' : ''}.`, 'Same data, same width, and a bump appears or vanishes when the bin edges move by 5. A feature has to survive such changes before it is evidence of anything.'], table(['Bin', 'Count'], c.map((x, i) => [`${s + 5 * i} to ${s + 5 * i + 5}`, x])));
    }],
  ] },
  { id: 'mixture-mean', name: 'A mean that falls between two groups', lesson: '2.3', rungs: [
    [1250, 50, (r) => {
      const p = 5 * int(r, 2, 18), a = int(r, 8, 30), b = a + 10 * int(r, 3, 9), m = (p * a + (100 - p) * b) / 100, svc = pick(r, SERVICES);
      return num(`The ${svc} service answers ${p}% of requests from a cache, averaging ${a} ms, and the rest from a database, averaging ${b} ms. What is the mean latency over all requests, in ms?`, m,
        [`The overall mean is the group means weighted by their shares: $${X(p / 100)} \\times ${a} + ${X(1 - p / 100)} \\times ${b}$.`, `$= ${X((p * a) / 100)} + ${X(((100 - p) * b) / 100)} = ${X(m)}$ ms.`, 'It lies between the groups, at a latency that hardly any request has. Report the two groups and the share of each.'], { unit: 'ms' });
    }],
    [1550, 80, (r) => {
      const p = 5 * int(r, 2, 18), a = int(r, 8, 30), b = a + 10 * int(r, 3, 9), m = (p * a + (100 - p) * b) / 100, svc = pick(r, SERVICES); if (!clean(m, 1)) return null;
      return num(`Requests to the ${svc} service come in two clear groups: cache hits averaging ${a} ms and misses averaging ${b} ms. The dashboard shows only the overall mean, ${P(m)} ms. What percentage of requests are cache hits?`, p,
        [`If the hit share is $h$, the mean is $${a}h + ${b}(1 - h) = ${X(m)}$.`, `$${b} - ${X(m)} = ${b - a}h$, so $h = ${X(b - m)} / ${b - a} = ${X(p / 100)}$.`, `${p}% are hits. The mean divides the gap between the groups in proportion to the opposite shares, like a balance point.`], { unit: '%' });
    }],
    [1750, 90, (r) => {
      const a = int(r, 8, 30), b = a + 10 * int(r, 4, 9), p = 5 * int(r, 6, 14), q = 5 * int(r, 6, 14), svc = pick(r, SERVICES); if ((p - 50) * (q - 50) >= 0) return null;
      const m1 = (p * a + (100 - p) * b) / 100, m2 = (q * a + (100 - q) * b) / 100, md = (x) => (x > 50 ? a : b);
      return nums(`Every cache hit on the ${svc} service takes within 2 ms of ${a} ms and every miss within 2 ms of ${b} ms. A change moves the hit rate from ${p}% to ${q}%. By how much does the mean latency change, and by about how much does the median change? Give signed changes in ms.`, [['Change in mean', m2 - m1], ['Change in median', md(q) - md(p), 4.5]],
        [`Mean: each point of hit rate moves it by $(${a} - ${b})/100$ ms, so $${q - p} \\times ${X((a - b) / 100)} = ${X(m2 - m1)}$ ms.`, `Median: the middle request belongs to whichever group holds more than half. Before, that was the ${p > 50 ? 'hits' : 'misses'} (about ${md(p)} ms); after, the ${q > 50 ? 'hits' : 'misses'} (about ${md(q)} ms).`, `So the median jumps by about ${P(md(q) - md(p))} ms while the mean moves ${P(m2 - m1)} ms. Neither number describes two groups: the mean drifts through the empty valley and the median flips sides at 50%.`]);
    }],
  ] },
  { id: 'outlier-care', name: 'What to do with an outlier', lesson: '1.9', rungs: [
    [1300, 45, (r) => {
      const at = int(r, 0, 3), n = pick(r, [40, 60, 80, 120, 200, 500]), t = 10 * int(r, 3, 12), far = t * int(r, 4, 12), svc = pick(r, SERVICES), k = int(r, 2, 9);
      const ask = [pick(r, [`A list of ${n} latencies for the ${svc} service, mostly near ${t} ms, contains one value of −${int(r, 2, 40)} ms.`, `Among ${n} exam marks out of 100, mostly near ${Math.min(t, 85)}, one is recorded as ${100 + 10 * int(r, 2, 80)}.`, `Among ${n} adult heights, one is entered as ${int(r, 12, 19)} m.`]),
        `You want the typical latency of a successful ${svc} request. Of ${n} logged requests, mostly near ${t} ms, one took ${far} ms: it returned an error after ${k} retries.`,
        `The ${svc} service promises that 99% of requests finish within ${2 * t} ms, and you are checking that promise. Of ${n} logged requests, mostly near ${t} ms, ${k} took over ${far} ms. They are genuine, completed requests.`,
        `Clients of the ${svc} service give up after ${far} ms. Of ${n} logged latencies, mostly near ${t} ms, ${k} are recorded as exactly ${far} ms.`][at];
      return fixed(`${ask} What is the right treatment?`, ['Fix it or drop it, and record that you did', 'Keep it, but report it apart from the rest', 'Keep it in: it is what the question is about', 'Treat it as "at least this much", not as a measurement'], at,
        [['The value is impossible, so it is a recording error, not information about the process.', 'It is a real request but a failure, a different process from a slow success. Mixing it in would describe neither.', 'For a promise about the slowest 1%, the slow requests are the story. Removing them improves the dashboard and nothing else.', `A pile of identical values at the cap means the clock was stopped: the true times are unknown and at least ${far} ms. Averaging them in treats "gave up" as a measurement.`][at], 'Never delete an outlier because it is inconvenient: find out which of these it is, and report with and without if the conclusion changes.'], { data: { at } });
    }],
    [1650, 80, (r) => {
      const n = pick(r, [200, 400, 500, 1000, 2000]), share = pick(r, [0.4, 0.5, 0.6, 2, 3, 4, 6, 12, 15, 20, 30, 40, 55, 60, 70]), k = Math.round((n * share) / 100), cap = pick(r, [500, 1000, 2000, 5000, 30000]), svc = pick(r, SERVICES), at = share < 1 ? 0 : share < 10 ? 1 : share < 50 ? 2 : 3; if (k < 1 || (k * 100) / n !== share) return null;
      return fixed(`Of ${n.toLocaleString('en-GB')} logged latencies for the ${svc} service, ${k} are timeouts recorded as exactly ${cap.toLocaleString('en-GB')} ms, the largest value in the log. Their true times are unknown. Which summaries of the true latencies can still be read exactly from the log?`, ['The median, p90 and p99, but not the mean', 'The median and p90, but not p99 or the mean', 'The median only', 'None of the mean, median, p90 or p99'], at,
        [`The timeouts are the largest ${P(share, 1)}% of the values. Whatever their true times, they stay above everything else, so every value below them keeps its rank.`, `A quantile only needs the ranks below it: it is known exactly as long as it falls below the top ${P(share, 1)}%. ${['p99 leaves 1% above it, which is more than the capped share.', 'p90 leaves 10% above it, enough room; p99 leaves only 1%, and falls among the timeouts.', 'The median leaves 50% above it; p90 and p99 fall among the timeouts.', 'More than half the values are capped, so even the median falls among them.'][at]}`, 'The mean uses every value, so any capped value makes it a lower bound only.'], { data: { n, k } });
    }],
  ] },
  { id: 'chart-flaws', name: 'What is wrong with this chart', lesson: '1.5', rungs: [
    [1350, 45, (r) => {
      const WHY = ['Its bar lengths exaggerate: the axis does not start at zero', 'Its variable is categorical: the digits are only labels', 'Sorting the bars has destroyed the order of the categories', 'Its bar areas mislead: unequal bins need a density scale', 'Its bins are too narrow: the heights are mostly luck', 'Its bins are too wide: the shape is averaged away', 'Nothing: it is drawn as it should be'];
      const at = int(r, 0, 6), n = pick(r, [30, 40, 60, 80, 150, 400, 900]), a = int(r, 61, 88), b = a + int(r, 2, 9), c = a - int(r, 1, 5), [thing, unit] = pick(r, THINGS), low = thing.toLowerCase(), w = pick(r, [5, 10, 20]);
      const ask = [`A bar chart compares pass rates of ${a}% and ${b}% on an axis running from ${c}% to 100%.`,
        `A histogram of ${n} ${pick(r, ['postcodes', 'user IDs', 'status codes', 'product codes', 'bus route numbers'])}, in bins ${10 * w} wide.`,
        `A bar chart of ${n} ${pick(r, ['star ratings (1 to 5)', 'severity levels (P0 to P3)', 'T-shirt sizes (S to XL)', 'satisfaction answers (poor to excellent)'])}, starting at zero, with the bars arranged from tallest (${int(r, 12, 60)}%) to shortest.`,
        `A histogram of ${n} ${low} with bins ${w}, ${w}, ${w} and ${w * int(r, 4, 8)} ${unit} wide, each bar as tall as its count.`,
        `A histogram of ${n} ${low} that range over ${n * w} ${unit}, drawn with ${n * int(r, 1, 3)} bins.`,
        `A histogram of ${n * 10} ${low}, which range from ${w} to ${w * 41} ${unit}, drawn with 2 bins.`,
        pick(r, [`A bar chart of ${n} requests by ${pick(r, ['browser', 'country', 'endpoint'])}, starting at zero, with the bars arranged from tallest (${int(r, 12, 60)}%) to shortest.`, `A histogram of ${n * 10} ${low}, with ${int(r, 12, 25)} touching bars of equal width.`, `A bar chart of ${n} ${pick(r, ['star ratings', 'severity levels'])} in their natural order, with gaps between the bars and an axis from zero to ${5 * int(r, 8, 20)}%.`])][at];
      return pickOf(r, `${ask} What, if anything, is wrong with it?`, WHY[at], WHY.filter((_, i) => i !== at),
        [[`Bar length is what the eye compares. Measured from ${c}%, the bars are ${a - c} and ${b - c} long, a ratio of ${P((b - c) / (a - c), 2)}, though the rates differ by a factor of ${P(b / a, 2)}.`, 'A histogram needs a number line. These values are names made of digits: nothing lies "between" two of them and no arithmetic on them means anything. Count them in a bar chart.', 'An ordinal axis carries information in its order. Sort bars by height only for nominal categories.', 'The eye reads area. With counts as heights, the wide bin shows far more area than its share of the data. Dividing by width (a density scale) makes area equal share.', 'With about one value per bin or fewer, each bar is 0 or 1 or 2 by luck. Another sample would move every spike.', 'Two bars cannot show a peak, a skew or an outlier.', 'Nominal bars sorted by height from zero, ordinal bars in order from zero, and a histogram with enough equal bins for its sample are all sound.'][at], `${WHY[at]}.`], { data: { at } });
    }],
  ] },
];
