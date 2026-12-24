import { int, pick, fmt, choose, shuffle, sample, round, frac, texMatrix, choices } from './kit.js';
import more1 from './statistics/ch01.js';
import more2 from './statistics/ch02.js';
import more3 from './statistics/ch03.js';
import more4 from './statistics/ch04.js';
import more5, { audit } from './statistics/ch05.js';
import * as c6 from './statistics/ch06.js';
import * as c7 from './statistics/ch07.js';
import * as c8 from './statistics/ch08.js';
import * as c9 from './statistics/ch09.js';
import * as c10 from './statistics/ch10.js';
import * as c11 from './statistics/ch11.js';
import * as c12 from './statistics/ch12.js';
import * as c13 from './statistics/ch13.js';
import * as c14 from './statistics/ch14.js';
import * as c15 from './statistics/ch15.js';
import * as c16 from './statistics/ch16.js';
import { extra } from './statistics/more.js';
import { gaps } from './statistics/gaps.js';
import { seen } from './statistics/seen.js';
import { ideas } from './statistics/ideas.js';
import { practice } from './statistics/practice.js';
import { ending, either } from './statistics/kit.js';

// ---------- Local helpers
const P = (x, d = 4) => String(round(x, d)).replace('-', '−'); // plain text
const X = (x, d = 4) => String(round(x, d)); // inside TeX
const big = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, '{,}');
const sum = (a) => a.reduce((s, x) => s + x, 0);
const mean = (a) => sum(a) / a.length;
const ss = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)); };
const asc = (a) => [...a].sort((x, y) => x - y);
const list = (a) => a.map((x) => P(x)).join(', ');
const clean = (x, d = 2) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7;
const isSq = (x) => x >= 0 && Math.abs(Math.sqrt(x) - Math.round(Math.sqrt(x))) < 1e-9;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const distinct = (a) => new Set(a).size === a.length;
const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ask, answer: round(answer, 6), steps, ...more, ...(more.near ? { near: round(more.near, 5) } : {}) });
const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, near]) => ({ label, answer: round(answer, 6), ...(near ? { near: round(near, 5) } : {}) })), steps, ...more });
const table = (head, rows) => ({ show: { table: { head, rows } } });
const binom = (n, k, p) => choose(n, k) * p ** k * (1 - p) ** (n - k);

/** A chain of reasoning with at most one broken line. parts: [good, bad, why]; bad may be missing. */
function flawed(r, ask, claim, parts, spare) {
  const can = parts.map((p, i) => (p[1] ? i : -1)).filter((i) => i >= 0), bad = r() < 0.2 ? -1 : pick(r, can);
  const lines = parts.map((p, i) => (i === bad ? p[1] : p[0])), whys = [...new Set([...can.map((i) => parts[i][2]), ...spare])];
  const because = bad < 0 ? sample(r, whys, 3) : shuffle(r, [parts[bad][2], ...sample(r, whys.filter((w) => w !== parts[bad][2]), 2)]);
  return { kind: 'flaw', ask, claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(parts[bad][2]), steps: bad < 0 ? ['Each line follows from the ones before it, and the arithmetic checks.', 'No line fails.'] : [`Line ${bad + 1} is the first to fail. ${parts[bad][2]}`, `It should read: ${parts[bad][0]}`] };
}

const THINGS = [['Delivery times', 'minutes'], ['Journey times', 'minutes'], ['Order values', 'pounds'], ['Parcel weights', 'kg'], ['Call lengths', 'minutes'], ['Waiting times', 'minutes'], ['Page load times', 'ms'], ['Battery lives', 'hours'], ['Repair times', 'hours'], ['File sizes', 'MB']];
const EVENTS = [['visitors', 'bought'], ['patients', 'recovered'], ['emails', 'were opened'], ['batteries', 'failed'], ['parcels', 'arrived late'], ['students', 'passed'], ['trials', 'succeeded'], ['seeds', 'germinated'], ['calls', 'were dropped'], ['loans', 'were repaid']];

// ---------- 1. Data and distributions
function bins(r) {
  const w = range(4, () => pick(r, [5, 10, 15, 20, 25])), start = 5 * int(r, 0, 6), edges = [start]; for (const x of w) edges.push(edges.at(-1) + x);
  return { w, edges };
}
const ch1 = { n: 1, title: 'Data and distributions', skills: [
  { id: 'density-histogram', name: 'Histograms on a density scale', rungs: [
    [1250, 45, (r) => {
      const { w, edges } = bins(r), k = w.map((x) => (x / 5) * int(r, 1, 14)), n = sum(k); if (![100, 200, 250, 400, 500].includes(n) || !w.some((x) => x !== w[0])) return null;
      const i = int(r, 0, 3), h = k[i] / (n * w[i]), [thing, unit] = pick(r, THINGS); if (!clean(h, 4)) return null;
      return num(`${thing} (${unit}) are grouped below, each bin including its left end only. In a histogram on the density scale, how tall is the bar over ${edges[i]} to ${edges[i + 1]}? Give the exact decimal.`, h,
        ['On the density scale the area of a bar is its share of the data.', `Share: $${k[i]} / ${n} = ${X(k[i] / n)}$. Width: $${w[i]}$.`, `Height: $${X(k[i] / n)} / ${w[i]} = ${X(h)}$ per unit.`], { near: 0.00005, ...table(['Bin', 'Count'], k.map((x, j) => [`${edges[j]} to ${edges[j + 1]}`, x])) });
    }],
    [1650, 100, (r) => {
      const { w, edges } = bins(r), c = range(4, () => int(r, 1, 16)), n = sum(c.map((x, i) => (x * w[i]) / 5)); if (![100, 200, 400, 500, 1000].includes(n) || !distinct(c)) return null;
      const h = c.map((x) => x / (5 * n)), gone = int(r, 0, 3), a = edges[0] + 5 * int(r, 1, sum(w) / 5 - 3), b = a + 5 * int(r, 2, 8); if (b >= edges[4]) return null;
      const part = range(4, (i) => Math.max(0, Math.min(b, edges[i + 1]) - Math.max(a, edges[i]))); if (!part[gone] || part.filter(Boolean).length < 2 || part.every((p, i) => p === 0 || p === w[i])) return null;
      const known = sum(h.map((x, i) => (i === gone ? 0 : x * w[i]))), ans = sum(part.map((p, i) => (p * c[i]) / 5)), [thing, unit] = pick(r, THINGS);
      return num(`A density histogram of ${n} ${thing.toLowerCase()} (${unit}) has the bars below, but one height is smudged. Assume the data are spread evenly inside each bin. How many of the ${n} values lie between ${a} and ${b}?`, ans,
        [`The areas add to 1. The known bars have area $${X(known)}$, so the smudged bar has area $${X(1 - known)}$ and height $${X(h[gone], 5)}$.`, `Take the part of each bar between ${a} and ${b}: ${part.map((p, i) => (p ? `$${p} \\times ${X(h[i], 5)}$` : '')).filter(Boolean).join(' + ')} $= ${X(ans / n)}$.`, `$${X(ans / n)} \\times ${n} = ${X(ans)}$ values.`], table(['Bin', 'Height'], h.map((x, j) => [`${edges[j]} to ${edges[j + 1]}`, j === gone ? '?' : P(x, 5)])));
    }],
  ] },
  { id: 'cut-axis', name: 'Bar charts with a cut axis', lesson: '1.5', rungs: [
    [1200, 40, (r) => {
      const c = 5 * int(r, 4, 17), d = pick(r, [1, 2, 4, 5]), k = pick(r, [1.5, 2, 2.5, 3, 4, 5]), b = c + d, a = c + k * d; if (a > 99) return null;
      const what = pick(r, ['Uptime', 'The pass rate', 'Satisfaction', 'The on-time rate', 'Accuracy', 'Retention']);
      return nums(`${what} was ${b}% last year and ${P(a)}% this year. A bar chart shows both on an axis that starts at ${c}%. As drawn, how many times as tall as last year's bar is this year's? And what is the true ratio of this year to last? Give 2 decimal places.`, [['As drawn', k, 0.011], ['True ratio', round(a / b, 2), 0.011]],
        [`Drawn heights are measured from the cut: $${X(a)} - ${c} = ${X(a - c)}$ and $${b} - ${c} = ${d}$.`, `As drawn: $${X(a - c)} / ${d} = ${X(k)}$.`, `True ratio: $${X(a)} / ${b} = ${(a / b).toFixed(2)}$.`]);
    }],
    [1550, 70, (r) => {
      const k = pick(r, [1.5, 2, 2.5, 3, 4, 5, 6]), c = int(r, 12, 88), d = pick(r, [2, 3, 4, 6, 8]), b = c + d, a = c + k * d; if (a > 99 || !clean(a, 1)) return null;
      const what = pick(r, ['approval', 'market share', 'attendance', 'occupancy', 'the pass rate', 'the renewal rate']);
      return num(`A bar chart compares ${what} of ${b}% and ${P(a)}%. The second bar is drawn ${k} times as tall as the first. At what percentage does the axis start?`, c,
        [`If the axis starts at $c$, the drawn heights are $${b} - c$ and $${X(a)} - c$.`, `$${X(a)} - c = ${k}(${b} - c)$, so $${X(k - 1)}c = ${X(k * b)} - ${X(a)} = ${X(k * b - a)}$.`, `$c = ${c}$, so the axis starts at ${c}%.`], { unit: '%' });
    }],
  ] },
] };

// ---------- 2. Centre and spread
const ch2 = { n: 2, title: 'Centre and spread', skills: [
  { id: 'sample-variance', name: 'The sample variance', lesson: '2.6', rungs: [
    [1300, 75, (r) => {
      const n = pick(r, [5, 5, 6]), x = range(n, () => int(r, 2, 30)), S = ss(x); if (!clean(mean(x), 0) || !clean(S / (n - 1), 1) || S < 20) return null;
      const [thing, unit] = pick(r, THINGS);
      return nums(`${thing} (${unit}): ${list(x)}. Find the mean and the sample variance $s^2$ (divide by $n-1$).`, [['Mean', mean(x)], ['Variance', S / (n - 1)]],
        [`Mean: $${sum(x)} / ${n} = ${mean(x)}$.`, `Deviations: ${x.map((v) => P(v - mean(x))).join(', ')}. Their squares add to $${X(S)}$.`, `$s^2 = ${X(S)} / ${n - 1} = ${X(S / (n - 1))}$.`]);
    }],
    [1850, 130, (r) => {
      const n = pick(r, [5, 6, 9, 11, 21]), m = int(r, 10, 60), v = int(r, 4, 80), S = v * (n - 1), w = m + pick(r, [-1, 1]) * int(r, 1, 12), step = pick(r, [-2, -1, 1, 2]), v2 = w + n * step;
      if (v2 < 1 || ((w - m) ** 2 * n) / (n - 1) > 0.9 * S || Math.abs(v2 - m) > 40) return null;
      const m2 = m + step, sq = S + n * m * m, sq2 = sq - w * w + v2 * v2, S2 = sq2 - n * m2 * m2; if (S2 <= 0 || !clean(S2 / (n - 1), 1)) return null;
      return nums(`A sample of ${n} readings has mean ${m} and sample variance ${v} (divisor $n-1$). One reading was entered as ${w} but should be ${v2}. Find the corrected mean and sample variance.`, [['Mean', m2], ['Variance', S2 / (n - 1)]],
        [`Recover the sums: $\\sum x = ${n * m}$ and $\\sum x^2 = ${n - 1} \\times ${v} + ${n} \\times ${m}^2 = ${sq}$.`, `Correct them: $\\sum x = ${n * m2}$, so the mean is $${m2}$. $\\sum x^2 = ${sq} - ${w < 0 ? `(${w})` : w}^2 + ${v2}^2 = ${sq2}$.`, `Squared deviations: $${sq2} - ${n} \\times ${m2}^2 = ${S2}$.`, `$s^2 = ${S2} / ${n - 1} = ${X(S2 / (n - 1))}$.`]);
    }],
  ] },
  { id: 'robust-centre', name: 'Trimmed means and medians', lesson: '2.4', rungs: [
    [1300, 60, (r) => {
      const n = int(r, 7, 12), pc = pick(r, [10, 15, 20, 25]), g = Math.floor((n * pc) / 100 + 1e-9), x = range(n, () => int(r, 10, 40)); if (g < 1) return null; x[int(r, 0, n - 1)] = int(r, 80, 300);
      const s = asc(x), kept = s.slice(g, n - g); if (!clean(mean(kept), 1) || (s[g - 1] === s[g] && r() < 0.5)) return null;
      const [thing, unit] = pick(r, THINGS);
      return num(`${thing} (${unit}): ${list(x)}. Find the ${pc}% trimmed mean: delete the $\\lfloor ${pc / 100}n \\rfloor$ smallest and the $\\lfloor ${pc / 100}n \\rfloor$ largest values, then average the rest.`, mean(kept),
        [`Here $n = ${n}$, so delete $\\lfloor ${X((n * pc) / 100)} \\rfloor = ${g}$ from each end.`, `Kept: ${list(kept)}.`, `$${sum(kept)} / ${kept.length} = ${X(mean(kept))}$.`]);
    }],
    [1650, 70, (r) => {
      const n = pick(r, [7, 9, 11]), k = int(r, 1, (n - 3) / 2), x = range(n, () => int(r, 10, 90)); if (!distinct(x)) return null; const s = asc(x), m = (n - 1) / 2;
      const [thing, unit] = pick(r, THINGS);
      return nums(`${thing} (${unit}) were recorded as ${list(x)}. Up to ${k} of these ${n} records ${k > 1 ? 'are' : 'is'} wrong, and a wrong record's true value could be anything. What are the lowest and highest possible medians of the true data?`, [['Lowest', s[m - k]], ['Highest', s[m + k]]],
        [`Sorted: ${list(s)}. The recorded median is ${s[m]}, the ${m + 1}th value.`, `To raise the median as far as possible, move ${k > 1 ? `${k} values` : 'one value'} from the lower half to the very top. The middle slides up ${k} place${k > 1 ? 's' : ''}, to ${s[m + k]}.`, `Moving ${k > 1 ? 'them' : 'one'} to the bottom instead slides it down to ${s[m - k]}.`]);
    }],
  ] },
  { id: 'squared-loss', name: 'Squared distance from any centre', rungs: [
    [1500, 60, (r) => {
      const n = int(r, 5, 20), m = int(r, 10, 50), v = int(r, 2, 25), d = pick(r, [-1, 1]) * int(r, 2, 8), c = m + d, ans = (n - 1) * v + n * d * d;
      return num(`A sample of ${n} values has mean ${m} and sample variance ${v} (divisor $n-1$). What is $\\sum (x_i - ${c})^2$?`, ans,
        ['$\\sum (x_i - c)^2 = \\sum (x_i - \\bar x)^2 + n(\\bar x - c)^2$, because the cross term is zero.', `$\\sum (x_i - \\bar x)^2 = ${n - 1} \\times ${v} = ${(n - 1) * v}$.`, `$${(n - 1) * v} + ${n} \\times ${d * d} = ${ans}$.`]);
    }],
    [1900, 120, (r) => {
      const n = int(r, 4, 16), m = int(r, 10, 60), v = int(r, 2, 30), a = m + pick(r, [-1, 1]) * int(r, 1, 9), b = m + pick(r, [-1, 1]) * int(r, 1, 9); if (a >= b || Math.abs(a - m) === Math.abs(b - m)) return null;
      const S = (n - 1) * v, A = S + n * (m - a) ** 2, B = S + n * (m - b) ** 2;
      return nums(`For ${n} values, $\\sum (x_i - ${a})^2 = ${A}$ and $\\sum (x_i - ${b})^2 = ${B}$. Find the mean and the sample variance (divisor $n-1$).`, [['Mean', m], ['Variance', v]],
        ['Use $\\sum (x_i - c)^2 = S + n(\\bar x - c)^2$ twice and subtract, so that $S$ cancels.', `$(\\bar x - ${a})^2 - (\\bar x - ${b})^2 = (${A} - ${B}) / ${n} = ${(A - B) / n}$.`, `The left side is $${2 * (b - a)}\\bar x ${a * a - b * b < 0 ? '-' : '+'} ${Math.abs(a * a - b * b)}$, so $\\bar x = ${m}$.`, `$S = ${A} - ${n} \\times ${(m - a) ** 2} = ${S}$ and $s^2 = ${S} / ${n - 1} = ${v}$.`]);
    }],
  ] },
] };

// ---------- 3. Quantiles, box plots and shape
const qLin = (s, p) => { const h = (s.length - 1) * p, k = Math.floor(h + 1e-9), f = h - k; return f < 1e-9 ? s[k] : s[k] + f * (s[k + 1] - s[k]); };
const ch3 = { n: 3, title: 'Quantiles, box plots and shape', skills: [
  { id: 'quantile-rule', name: 'Quantiles by interpolation', rungs: [
    [1300, 60, (r) => {
      const n = int(r, 6, 12), p = pick(r, [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9, 0.95, 0.15, 0.85]), x = range(n, () => int(r, 10, 99)), s = asc(x), h = (n - 1) * p, k = Math.floor(h + 1e-9), f = h - k, q = qLin(s, p); if (f < 0.01 || s[k] === s[k + 1] || !distinct(x)) return null;
      const [thing, unit] = pick(r, THINGS);
      return num(`${thing} (${unit}): ${list(x)}. Find the ${P(p * 100)}th percentile. Convention: the position is $h = (n-1)p + 1$ in the sorted list, with linear interpolation between neighbours. Give 2 decimal places.`, round(q, 2),
        [`Sorted: ${list(s)}.`, `$h = ${n - 1} \\times ${p} + 1 = ${X(h + 1)}$, so go $${X(f)}$ of the way from value ${k + 1} to value ${k + 2}.`, `$${s[k]} + ${X(f)} \\times (${s[k + 1]} - ${s[k]}) = ${X(q, 2)}$.`], { near: 0.02 });
    }],
    [1600, 80, (r) => {
      const n = pick(r, [6, 9, 11, 21]), x = range(n, () => int(r, 10, 99)), s = asc(x); if (!distinct(x)) return null; const k = int(r, 1, n - 3), f = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), v = s[k] + f * (s[k + 1] - s[k]), p = (k + f) / (n - 1); if (!clean(v, 1) || !clean(p * 100, 1)) return null;
      return num(`Data: ${list(x)}. Quantiles use position $h = (n-1)p + 1$ in the sorted list with linear interpolation. Which percentile equals ${P(v)}? Answer as a percentage, exact to 1 decimal place.`, 100 * p,
        [`${n > 12 ? `Near the target the sorted list runs ${list(s.slice(Math.max(0, k - 1), k + 3))}` : `Sorted: ${list(s)}`}. ${P(v)} lies between value ${k + 1} (${s[k]}) and value ${k + 2} (${s[k + 1]}).`, `Fraction of the gap: $(${X(v)} - ${s[k]}) / ${s[k + 1] - s[k]} = ${f}$, so $h = ${X(k + 1 + f)}$.`, `$p = (h - 1) / (n - 1) = ${X(k + f)} / ${n - 1} = ${X(p)}$, which is ${P(100 * p)}%.`], { near: 0.06, unit: '%' });
    }],
  ] },
  { id: 'box-plot-fences', name: 'Fences, whiskers and outliers', lesson: '3.4', rungs: [
    [1500, 90, (r) => {
      const n = pick(r, [9, 13]), x = range(n - 1, () => int(r, 20, 60)); x.push(r() < 0.5 ? int(r, 62, 110) : int(r, 1, 18)); const y = shuffle(r, x), s = asc(y); if (!distinct(y)) return null;
      const a = s[(n - 1) / 4], b = s[(3 * (n - 1)) / 4], lo = a - 1.5 * (b - a), hi = b + 1.5 * (b - a), inside = s.filter((v) => v >= lo && v <= hi); if (inside.length === n || s.some((v) => v === lo || v === hi)) return null;
      return nums(`Data: ${list(y)}. Quartiles use position $(n-1)p + 1$ in the sorted list. In a box plot with 1.5 IQR fences, at which values do the lower and upper whiskers end?`, [['Lower whisker', inside[0]], ['Upper whisker', inside.at(-1)]],
        [`Sorted: ${list(s)}. With $n = ${n}$ the quartiles are values ${(n - 1) / 4 + 1} and ${(3 * (n - 1)) / 4 + 1}: $Q_1 = ${a}$, $Q_3 = ${b}$.`, `Fences: $${a} - 1.5 \\times ${b - a} = ${X(lo)}$ and $${b} + 1.5 \\times ${b - a} = ${X(hi)}$.`, `A whisker stops at the most extreme data point inside the fence, not at the fence: ${inside[0]} and ${inside.at(-1)}.`]);
    }],
    [1700, 90, (r) => {
      const n = pick(r, [6, 9, 10, 13]), x = range(n - 1, () => int(r, 10, 70)); if (!distinct(x)) return null; const s = asc(x), full = [...s, 1e6], a = qLin(full, 0.25), b = qLin(full, 0.75), ans = b + 1.5 * (b - a), qa = (n - 1) * 0.25 + 1, qb = (n - 1) * 0.75 + 1; if (qb > n - 1 || ans <= s.at(-1) || a === b || !clean(ans, 3)) return null;
      return num(`A sample of ${n} contains ${list(x)} and one more value $x$, larger than all of these. Quartiles use position $(n-1)p + 1$ with linear interpolation. What is the largest $x$ that a 1.5 IQR box plot does not mark as an outlier?`, ans,
        [`Include $x$ when counting: $n = ${n}$, so $Q_1$ is at position $${X(qa)}$ and $Q_3$ at position $${X(qb)}$.`, `Sorted without $x$: ${list(s)}. So $Q_1 = ${X(a)}$ and $Q_3 = ${X(b)}$, whatever $x$ is.`, `Upper fence: $${X(b)} + 1.5 \\times ${X(b - a)} = ${X(ans)}$.`], { near: 0.02 });
    }],
  ] },
  { id: 'tail-fan-out', name: 'Slow tails when calls fan out', lesson: '3.6', rungs: [
    [1400, 50, (r) => {
      const n1 = int(r, 1, 4), n2 = int(r, 1, 4), p1 = pick(r, [2, 5, 10, 20, 25, 30, 40, 50]), p2 = pick(r, [2, 5, 10, 20, 25, 30, 40, 50]), A = pick(r, ['search', 'login', 'stock', 'pricing']), B = pick(r, ['payment', 'image', 'advert', 'review']); if (p1 === p2) return null;
      const ok = (1 - p1 / 100) ** n1 * (1 - p2 / 100) ** n2;
      return num(`A page waits for ${n1} call${n1 > 1 ? 's' : ''} to the ${A} service and ${n2} to the ${B} service, all independent. A ${A} call is slow ${p1}% of the time and ${/^[aeiou]/.test(B) ? 'an' : 'a'} ${B} call ${p2}%. What percentage of pages meet at least one slow call? Give 1 decimal place.`, round(100 * (1 - ok), 1),
        ['A page is fast only if every call is fast, so multiply the fast probabilities.', `$${X(1 - p1 / 100)}^{${n1}} \\times ${X(1 - p2 / 100)}^{${n2}} = ${X(ok, 5)}$.`, `$1 - ${X(ok, 5)} = ${X(1 - ok, 5)}$, about ${P(100 * (1 - ok), 1)}%.`], { near: 0.15, unit: '%' });
    }],
    [1700, 90, (r) => {
      // The page's percentile needs a much higher percentile from each call.
      const n = int(r, 2, 40), q = pick(r, [40, 50, 60, 70, 75, 80, 85, 90, 95]), a = -Math.log(q / 100), each = 100 * (q / 100) ** (1 / n), svc = pick(r, ['search shards', 'map tiles', 'file servers', 'credit bureaus', 'sensors', 'databases', 'cache nodes', 'price feeds', 'image servers', 'workers']); if (each > 99.4 || a / n > 0.18) return null;
      return num(`A request is sent to ${n} ${svc} at once and waits for the slowest. The answers are independent. The team wants ${q}% of requests done within a time $T$. What percentage of single answers must arrive within $T$? Use $\\ln ${q / 100} = -${a.toFixed(4)}$ and $e^{-x} \\approx 1 - x + x^2/2$. Give 1 decimal place.`, round(each, 1),
        [`All ${n} answers must be in time: $p^{${n}} = ${q / 100}$.`, `$\\ln p = -${a.toFixed(4)} / ${n} = -${X(a / n, 5)}$.`, `$p = e^{-${X(a / n, 5)}} \\approx ${X(each / 100, 4)}$, so about ${P(each, 1)}% of single answers.`], { near: each > 98 ? 0.06 : 0.11, unit: '%' });
    }],
  ] },
] };

// ---------- 4. Two variables
const ch4 = { n: 4, title: 'Two variables', skills: [
  { id: 'correlation', name: 'Correlation by hand', rungs: [
    [1400, 80, (r) => {
      const n = pick(r, [5, 6]), x = range(n, () => int(r, 10, 60)), y = range(n, () => int(r, 100, 400)); if (!distinct(x) || !distinct(y)) return null;
      const rk = (a) => a.map((v) => asc(a).indexOf(v) + 1), d2 = rk(x).map((v, i) => (v - rk(y)[i]) ** 2), D = sum(d2), rho = 1 - (6 * D) / (n * (n * n - 1)); if (!D) return null;
      return num(`Spearman's correlation compares ranks. Rank each column from 1 for the smallest, and let $d$ be the difference between the two ranks of a pair. Find $r_s = 1 - \\dfrac{6\\sum d^2}{n(n^2-1)}$ for the ${n} pairs below, to 2 decimal places.`, round(rho, 2),
        [`Ranks of $x$, smallest first: ${rk(x).join(', ')}. Ranks of $y$: ${rk(y).join(', ')}.`, `$\\sum d^2 = ${d2.join(' + ')} = ${D}$.`, `$r_s = 1 - ${6 * D} / ${n * (n * n - 1)} = ${X(rho, 2)}$.`], { near: 0.011, ...table(['x', 'y'], x.map((v, i) => [v, y[i]])) });
    }],
    [1550, 60, (r) => {
      const sx = int(r, 2, 9), sy = int(r, 2, 9), c0 = pick(r, [-0.8, -0.6, -0.5, -0.4, -0.25, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), cov = c0 * sx * sy, a = pick(r, [-3, -2, 2, 3, 0.5, 10]), b = int(r, 1, 30), c = pick(r, [-4, -2, 2, 5, 10]), d = int(r, 1, 30); if (!clean(cov, 1) || (a > 0 && c > 0 && r() < 0.7)) return null;
      const lin = (k, v, e) => `${X(k)}${v} + ${e}`;
      return nums(`Two measurements have $s_x = ${sx}$, $s_y = ${sy}$ and sample covariance $${X(cov)}$. They are recoded as $u = ${lin(a, 'x', b)}$ and $w = ${lin(c, 'y', d)}$. Find the covariance and the correlation of $u$ and $w$.`, [['Covariance', a * c * cov], ['Correlation', Math.sign(a * c) * c0]],
        [`Adding constants changes neither. The covariance is multiplied by $${X(a)} \\times ${c < 0 ? `(${c})` : c} = ${X(a * c)}$.`, `Covariance of $u$ and $w$: $${X(a * c * cov)}$.`, `Correlation of $x$ and $y$: $${X(cov)} / (${sx} \\times ${sy}) = ${X(c0)}$. Rescaling changes only its sign, ${a * c < 0 ? 'and here one factor is negative, so it flips' : 'and here the two signs agree, so it stays'}: $${X(Math.sign(a * c) * c0)}$.`]);
    }],
    [1750, 110, (r) => {
      const n = pick(r, [5, 6, 8]), x = range(n, () => int(r, 0, 9)), y = range(n, () => int(r, 0, 9)), sx = ss(x), sy = ss(y), xy = sum(x.map((v, i) => v * y[i])), sxy = xy - (sum(x) * sum(y)) / n;
      if (!sx || !sy || !isSq(Math.round(sx * sy * n * n)) || !clean(sx, 1) || !clean(sy, 1) || Math.abs(sxy) < 1) return null; const R = sxy / Math.sqrt(sx * sy); if (Math.abs(R) > 0.97) return null;
      const x2 = sum(x.map((v) => v * v)), y2 = sum(y.map((v) => v * v));
      return num(`For ${n} pairs, $\\sum x = ${sum(x)}$, $\\sum y = ${sum(y)}$, $\\sum x^2 = ${x2}$, $\\sum y^2 = ${y2}$ and $\\sum xy = ${xy}$. Find Pearson's correlation $r$ to 2 decimal places.`, round(R, 2),
        [`$S_{xx} = ${x2} - ${sum(x)}^2 / ${n} = ${X(sx)}$ and $S_{yy} = ${y2} - ${sum(y)}^2 / ${n} = ${X(sy)}$.`, `$S_{xy} = ${xy} - ${sum(x)} \\times ${sum(y)} / ${n} = ${X(sxy)}$.`, `$r = ${X(sxy)} / \\sqrt{${X(sx)} \\times ${X(sy)}} = ${X(sxy)} / ${X(Math.sqrt(sx * sy))} = ${X(R, 2)}$.`], { near: 0.011 });
    }],
  ] },
  { id: 'simpsons-paradox', name: "Simpson's paradox as a weighted average", rungs: [
    [1450, 75, (r) => {
      const h = 5 * int(r, 8, 18), l = 5 * int(r, 1, 6), g1 = pick(r, [2, 4, 5, 10]), g2 = pick(r, [2, 4, 5]), aw = pick(r, [0.1, 0.2, 0.25, 0.3]), bw = pick(r, [0.7, 0.75, 0.8, 0.9]), n = pick(r, [200, 400, 600, 1000, 2000]);
      const A = [h + g1, l + g2], B = [h, l], oa = aw * A[0] + (1 - aw) * A[1], ob = bw * B[0] + (1 - bw) * B[1]; if (A[0] > 98 || oa >= ob) return null;
      const [seg, s1, s2] = pick(r, [['Device', 'Desktop', 'Mobile'], ['Case', 'Mild', 'Severe'], ['Customer', 'Returning', 'New'], ['Stones', 'Small', 'Large']]), cnt = [aw * n, (1 - aw) * n, bw * n, (1 - bw) * n]; if (cnt.some((v, i) => !clean((v * [A[0], A[1], B[0], B[1]][i]) / 100, 0))) return null;
      return nums(`Each cell shows the group size and its success rate. A does better in both rows. Find the overall success rate of A and of B, in percent.`, [['A overall', oa, 0.06], ['B overall', ob, 0.06]],
        [`A: $${X(aw)} \\times ${A[0]} + ${X(1 - aw)} \\times ${A[1]} = ${X(oa)}$%.`, `B: $${X(bw)} \\times ${B[0]} + ${X(1 - bw)} \\times ${B[1]} = ${X(ob)}$%.`, `Overall rates are averages weighted by group size. B has most of its cases in the easier row, so it leads overall while losing each row.`], table([seg, 'A', 'B'], [[s1, `${fmt(cnt[0])} at ${A[0]}%`, `${fmt(cnt[2])} at ${B[0]}%`], [s2, `${fmt(cnt[1])} at ${A[1]}%`, `${fmt(cnt[3])} at ${B[1]}%`]]));
    }],
    [1800, 110, (r) => {
      const b2 = int(r, 5, 40), b1 = b2 + pick(r, [20, 25, 40, 50]), g1 = int(r, 1, 8), g2 = int(r, 1, 8), aw = 5 * int(r, 1, 12), oa = (aw * (b1 + g1) + (100 - aw) * (b2 + g2)) / 100, w = (100 * (oa - b2)) / (b1 - b2); if (!clean(w, 1) || w <= aw || w >= 95 || b1 + g1 > 95) return null;
      const [s1, s2, who] = pick(r, [['desktop', 'mobile', 'users'], ['mild', 'severe', 'patients'], ['returning', 'new', 'customers'], ['urban', 'rural', 'pupils']]);
      return num(`Treatment A succeeds with ${b1 + g1}% of ${s1} ${who} and ${b2 + g2}% of ${s2} ones. Treatment B manages only ${b1}% and ${b2}%. ${aw}% of A's ${who} are ${s1}. What percentage of B's ${who} must be ${s1} for the two overall rates to be equal? Give 1 decimal place.`, w,
        [`A overall: $${X(aw / 100)} \\times ${b1 + g1} + ${X(1 - aw / 100)} \\times ${b2 + g2} = ${X(oa)}$%.`, `B overall with share $w$: $${b2} + ${b1 - b2}w$.`, `$${b2} + ${b1 - b2}w = ${X(oa)}$ gives $w = ${X(w / 100)}$, that is ${P(w)}%. Beyond this share, B looks better overall while losing both groups.`], { near: 0.06, unit: '%' });
    }],
  ] },
] };

// ---------- 5. Sampling and study design
const FLAW = {
  volunteer: 'The people who replied may differ from the people who did not',
  survivor: 'The cases that failed are missing from the data',
  confound: 'The groups were not formed at random, so they may differ in other ways',
  itt: 'Removing people after assignment undoes the randomisation',
  cluster: 'The rows are not independent, so the sample is smaller than it looks',
  srm: 'The group sizes show that the assignment itself went wrong',
  leak: 'Information from the test cases reached the model',
  peek: 'Checking often and stopping at a good moment raises the false alarm rate',
  eco: 'A pattern among group averages need not hold for individuals',
};
const SCENES = [
  (r) => { const n = 1000 * int(r, 4, 40), k = int(r, 3, 12), y = int(r, 71, 94); return ['volunteer', `A bank emails a survey to all ${fmt(n)} customers. ${k}% reply, and ${y}% of those say they are satisfied. The bank reports that ${y}% of its customers are satisfied.`, ['survivor', 'cluster', 'srm', 'leak', 'peek', 'eco']]; },
  (r) => { const y = int(r, 5, 15), k = int(r, 40, 180), g = int(r, 7, 14); return ['survivor', `A study takes the ${k} investment funds on sale today and looks back ${y} years. Their average return was ${g}% a year. It concludes that a typical fund bought ${y} years ago has earned ${g}% a year.`, ['volunteer', 'cluster', 'srm', 'itt', 'eco', 'peek']]; },
  (r) => { const a = int(r, 40, 70), b = int(r, 10, 35), n = 100 * int(r, 8, 60); return ['confound', `An app offers an optional tutorial. Of ${fmt(n)} new users, those who chose to take it have ${a}% retention after a month. The rest have ${b}%. The team concludes that the tutorial raises retention by ${a - b} points.`, ['survivor', 'cluster', 'srm', 'itt', 'leak', 'eco']]; },
  (r) => { const n = 100 * int(r, 10, 50), k = int(r, 30, 70), a = int(r, 20, 30), b = int(r, 35, 50); return ['itt', `${fmt(n)} users are assigned at random to a new checkout and ${fmt(n)} to the old one. Only ${k}% of the first group open the new checkout, so the rest of that group are dropped. The report compares ${b}% sales among those left with ${a}% among all old checkout users.`, ['volunteer', 'cluster', 'srm', 'leak', 'eco', 'peek']]; },
  (r) => { const c = int(r, 4, 12), n = 25 * int(r, 8, 20); return ['cluster', `${c} of a town's schools are picked at random and all ${n} pupils in each are tested. The report gives a standard error computed as $s/\\sqrt{n}$ with $n = ${big(c * n)}$.`, ['volunteer', 'survivor', 'srm', 'itt', 'leak', 'peek']]; },
  (r) => { const n = 1000 * int(r, 20, 90), d = Math.round(n * (0.02 + 0.03 * r())); return ['srm', `A test splits users 50:50 at random when they arrive. The logs show ${fmt(n + d)} users in A and ${fmt(n - d)} in B. The report compares the two conversion rates and declares B the winner.`, ['volunteer', 'cluster', 'leak', 'eco', 'peek']]; },
  (r) => { const n = 100 * int(r, 3, 20), f = 1000 * int(r, 3, 20), k = int(r, 10, 40), a = int(r, 78, 96); return ['leak', `From ${fmt(f)} features measured on ${fmt(n)} patients, the ${k} most correlated with the outcome are chosen using all ${fmt(n)}. Cross-validation on the same patients then gives ${a}% accuracy with those ${k} features.`, ['volunteer', 'survivor', 'srm', 'itt', 'eco', 'peek']]; },
  (r) => { const d = int(r, 14, 40), s = int(r, 4, d - 3); return ['peek', `A randomised test is planned for ${d} days. The team computes the p-value every morning, sees $p = 0.0${int(r, 31, 49)}$ on day ${s}, stops, and reports a win at the 5% level.`, ['volunteer', 'survivor', 'itt', 'leak', 'eco', 'srm']]; },
  (r) => { const n = int(r, 12, 60), c = int(r, 71, 95); return ['eco', `Across ${n} regions, the average income and the average number of cars per household have a correlation of 0.${c}. The report concludes that for individual households, income and cars also have a correlation of about 0.${c}.`, ['volunteer', 'survivor', 'srm', 'itt', 'leak', 'peek']]; },
];
const ch5 = { n: 5, title: 'Sampling and study design', skills: [
  { id: 'stratified-sampling', name: 'Stratified sampling', rungs: [
    [1300, 60, (r) => {
      const W = pick(r, [[50, 30, 20], [60, 30, 10], [70, 20, 10], [50, 40, 10], [80, 15, 5], [60, 25, 15]]), N = 100 * pick(r, [10, 20, 50, 80, 100]), m = range(3, () => int(r, 10, 90)), n = pick(r, [30, 40, 50, 100]), ans = sum(m.map((v, i) => (v * W[i]) / 100)); if (!distinct(m) || Math.abs(ans - mean(m)) < 3 || (N * Math.min(...W)) / 100 < 3 * n) return null;
      const [what, names] = pick(r, [['monthly spend in pounds', ['Basic', 'Plus', 'Premium']], ['weekly hours of use', ['Students', 'Workers', 'Retired']], ['yield per plot in kg', ['Clay', 'Loam', 'Sand']], ['journey time in minutes', ['Bus', 'Train', 'Car']]]);
      return num(`A survey takes ${n} people or units at random from each stratum below, whatever its size, to estimate the population mean ${what}. What is the stratified estimate?`, ans,
        [`Weight each stratum mean by its share of the population: ${W.map((w) => `${w}%`).join(', ')}.`, `$${m.map((v, i) => `${X(W[i] / 100)} \\times ${v}`).join(' + ')} = ${X(ans)}$.`, `The plain average of all ${3 * n} answers, ${P(mean(m), 1)}, over-counts the small strata.`], { near: 0.05, ...table(['Stratum', 'Population', 'Sample mean'], names.map((v, i) => [v, fmt((N * W[i]) / 100), m[i]])) });
    }],
    [1750, 120, (r) => {
      const W = pick(r, [[0.5, 0.5], [0.4, 0.6], [0.2, 0.8], [0.25, 0.75], [0.2, 0.3, 0.5], [0.4, 0.4, 0.2], [0.1, 0.4, 0.5]]), m = W.map(() => int(r, 10, 60)), s = W.map(() => int(r, 2, 12)), M = sum(m.map((v, i) => v * W[i])), within = sum(s.map((v, i) => v * v * W[i])), between = sum(m.map((v, i) => (v - M) ** 2 * W[i])); if (!clean(M, 0) || between < 5 || !distinct(m)) return null;
      const share = (100 * within) / (within + between);
      return nums(`A population splits into the strata below. A sample is taken with each stratum's share of the sample equal to its share of the population. Find the within and between parts of the population variance, and the variance of the stratified mean as a percentage of a simple random sample's of the same size (1 decimal place).`, [['Within', within, 0.06], ['Between', between, 0.06], ['Percentage', round(share, 1), 0.3]],
        [`Overall mean: $${m.map((v, i) => `${W[i]} \\times ${v}`).join(' + ')} = ${X(M)}$.`, `Within: $${s.map((v, i) => `${W[i]} \\times ${v}^2`).join(' + ')} = ${X(within)}$.`, `Between: $${m.map((v, i) => `${W[i]} \\times ${X(Math.abs(v - M))}^2`).join(' + ')} = ${X(between)}$.`, `Stratifying removes the between part: $${X(within)} / ${X(within + between)} = ${X(share, 1)}$%.`], table(['Stratum', 'Share', 'Mean', 'SD'], m.map((v, i) => [String.fromCharCode(65 + i), W[i], v, s[i]])));
    }],
  ] },
  { id: 'missing-data-bounds', name: 'How bad could the missing data be', lesson: '5.5', rungs: [
    [1350, 60, (r) => {
      const N = 100 * int(r, 4, 40), rr = pick(r, [20, 25, 30, 40, 50, 60, 70, 75, 80]), n = (N * rr) / 100, y = 5 * int(r, 5, 19), k = (n * y) / 100; if (!clean(k, 0)) return null;
      const who = pick(r, ['customers', 'voters', 'staff', 'tenants', 'members', 'patients']), q = pick(r, ['support the plan', 'would renew', 'feel safe', 'want longer hours', 'have moved in the last year']);
      return nums(`A survey is sent to all ${fmt(N)} ${who} of a group and ${fmt(n)} reply. Of the replies, ${y}% say they ${q}. Assuming nothing about the rest, between which percentages must the true figure for all ${fmt(N)} lie? Give 1 decimal place.`, [['Lowest', (100 * k) / N, 0.06], ['Highest', (100 * (k + N - n)) / N, 0.06]],
        [`Yes answers: $${X(y / 100)} \\times ${big(n)} = ${big(k)}$. No reply: ${fmt(N - n)}.`, `If none of the silent ones would say yes: $${big(k)} / ${big(N)}$, which is ${P((100 * k) / N)}%.`, `If all of them would: $${big(k + N - n)} / ${big(N)}$, which is ${P((100 * (k + N - n)) / N)}%.`]);
    }],
    [1650, 100, (r) => {
      const T = 1000 * pick(r, [2, 3, 5, 10, 20]), m1 = 10 * int(r, 15, 60), m2 = m1 - 10 * int(r, 1, 8), f1 = pick(r, [1, 2, 3, 4]), f2 = f1 + int(r, 1, 5), A = (1 - f1 / 100) * m1 + (f1 / 100) * T, B = (1 - f2 / 100) * m2 + (f2 / 100) * T; if (m2 < 100) return null;
      const what = pick(r, ['requests', 'queries', 'uploads', 'searches', 'payments']);
      return nums(`The log times only the ${what} that finish. Any that reach ${fmt(T)} ms are cut off and left out. The old version logs a mean of ${m1} ms with ${f1}% cut off. The new one logs ${m2} ms with ${f2}% cut off. Each one cut off would have taken at least ${fmt(T)} ms. What is the smallest possible true mean of each, in ms?`, [['Old', A, 0.5], ['New', B, 0.5]],
        [`Count each missing one at ${fmt(T)} ms, the least it can be.`, `Old: $${X(1 - f1 / 100)} \\times ${m1} + ${f1 / 100} \\times ${T} = ${X(A)}$ ms.`, `New: $${X(1 - f2 / 100)} \\times ${m2} + ${f2 / 100} \\times ${T} = ${X(B)}$ ms.`, `The new version looks ${m1 - m2} ms faster in the log, but ${B > A ? 'these floors point the other way' : 'much of that gain may be the missing slow cases'}.`]);
    }],
  ] },
  { id: 'design-flaws', name: 'What is wrong with this study', rungs: [
    [1300, 50, (r) => {
      const [key, ask, wrong] = pick(r, SCENES)(r);
      return { kind: 'pick', ask: `${ask} What is the main flaw?`, ...choices(r, FLAW[key], wrong.map((w) => FLAW[w])), steps: [`${FLAW[key]}.`, { volunteer: 'Replying is a choice, and it may go with how satisfied people are. A larger mailing would not help.', survivor: 'Funds that did badly were closed and are not on sale today, so the average leaves out the worst results.', confound: 'Keener users are more likely to take a tutorial and to stay. Random assignment would separate the two.', itt: 'People who open the new page are the keener ones. Compare everyone assigned to one arm with everyone assigned to the other.', cluster: 'Pupils in one school are alike. The independent units are the schools.', srm: 'A gap this large is far beyond chance in a 50:50 split. Find the bug before reading the results.', leak: 'The choice of features already used the patients held out in each fold. Choose features inside each training fold.', peek: 'Every look is another chance for noise to cross the line. Fix the end date, or use a sequential test.', eco: 'Averaging removes the variation inside each region, which usually makes the correlation stronger.' }[key]] };
    }],
    [1700, 120, (r) => {
      const n = 100 * pick(r, [4, 9, 16, 25, 36]), a = pick(r, [10, 20]), d = int(r, 4, 9), b = a + d, k = pick(r, [40, 50, 60, 70]), s = Math.sqrt((a * (100 - a) + b * (100 - b)) / n), wrongS = Math.sqrt(a * (100 - a) / n), page = pick(r, ['checkout', 'sign-up form', 'home page', 'search page', 'help page']), land = pick(r, ['French', 'Irish', 'Kenyan', 'Spanish', 'Danish']); if (d < 2.2 * s) return null;
      const iv = (x) => `${P(d - 1.96 * x, 1)} to ${P(d + 1.96 * x, 1)}`;
      return flawed(r, 'Which line is the first that does not hold up? If every line is sound, say so.', `A new ${page} was tested on ${land} visitors. A had the old one, B the new one.`, [
        [`Each visitor was assigned by a coin flip, which gave ${fmt(n)} in each group.`, [`Visitors could choose the old or the new ${page}, and ${fmt(n)} chose each.`, `The first ${fmt(n)} visitors of the week got the old one, the next ${fmt(n)} the new one.`], ['Without random assignment the two groups may differ before the test starts.', 'People who come early in the week may differ from those who come late. Only a random draw rules that out.']],
        [`Only ${k}% of group B opened the new ${page}. Everyone assigned to B still counts as B.`, [`Only ${k}% of group B opened the new ${page}, so the other ${100 - k}% of B are left out.`, `Only ${k}% of group B opened the new ${page}, so the other ${100 - k}% of B are counted with A.`], ['Leaving out assigned visitors breaks the random comparison.', 'Moving visitors to the other group undoes the draw: those who open a page differ from those who don’t.']],
        [`${a}% of A and ${b}% of B bought. The gap is ${d} points, a relative rise of ${P((100 * d) / a, 1)}%.`, [`${a}% of A and ${b}% of B bought. The gap is ${d} points, a relative rise of ${P((100 * d) / b, 1)}%.`, `${a}% of A and ${b}% of B bought. The gap is ${d} points, a relative rise of ${d}%.`], ['A relative change must be measured against the old rate.', 'Points were read as percent. A relative rise is a share of the old rate.']],
        [`The standard error of the gap is ${P(s, 2)} points, so a 95% interval is ${iv(s)}.`, `The standard error of A's rate is ${P(wrongS, 2)} points, so a 95% interval for the gap is ${iv(wrongS)}.`, "The error of a gap must include the noise in both groups."],
        [`So for ${land} visitors like these, offering the new ${page} probably raises sales.`, [`So the new ${page} will raise sales by a similar amount in every country.`, `So each ${land} visitor becomes ${d} points more likely to buy with the new ${page}.`], ['The sample says nothing direct about visitors from other places.', 'The gap is an average over the group. It may be large for some visitors and nil for others.']],
      ], ['The sample is too small for any conclusion at all.']);
    }],
  ] },
] };

// ---------- 6. Sampling distributions and standard error
const PHI = { 0.5: 0.6915, 1: 0.8413, 1.5: 0.9332, 2: 0.9772, 2.5: 0.9938 };
const phiText = '$\\Phi(0.5) = 0.691$, $\\Phi(1) = 0.841$, $\\Phi(1.5) = 0.933$, $\\Phi(2) = 0.977$, $\\Phi(2.5) = 0.994$';
const FPC = []; for (const n of [9, 16, 25, 36, 49, 64, 81, 100, 144, 225, 400]) for (let N = n + 3; N <= 2000; N++) if (N > 1.15 * n && N < 9 * n && isSq((N - n) * (N - 1))) { const f = Math.sqrt((N - n) / (N - 1)); let q = 1; while (q < 60 && !clean(f * q, 0)) q++; if (q < 60) FPC.push([N, n, Math.round(f * q), q]); }
const ch6 = { n: 6, title: 'Sampling distributions and standard error', skills: [
  { id: 'standard-error', name: 'The size of a standard error', rungs: [
    [1300, 60, (r) => {
      const rows = range(5, () => ({ n: pick(r, [4, 9, 16, 25, 36, 49, 64, 100, 144, 225, 400, 900]), s: int(r, 6, 60) })).map((x) => ({ ...x, e: x.s / Math.sqrt(x.n) })).sort((a, b) => a.e - b.e);
      if (rows.some((x, i) => i && (x.e < rows[i - 1].e * 1.12 || x.e - rows[i - 1].e < 0.15)) || !distinct(rows.map((x) => x.n)) || rows.every((x, i) => !i || x.s > rows[i - 1].s) || rows.every((x, i) => !i || x.n < rows[i - 1].n)) return null;
      return { kind: 'order', ask: 'Five samples were taken from different populations. Put them in order of the standard error of the mean, smallest first.', claim: 'Smallest standard error at the top', lines: rows.map((x) => `$n = ${x.n}$, sample SD ${x.s}`), steps: ['The standard error is $s / \\sqrt n$: the SD divided by the square root of the sample size.', rows.map((x) => `$${x.s} / ${Math.sqrt(x.n)} = ${X(x.e, 2)}$`).join(', ') + '.'] };
    }],
    [1450, 45, (r) => {
      const k = pick(r, [1.5, 2, 2.5, 3, 4, 5]), n = 4 * int(r, 5, 60), b = pick(r, [0.2, 0.4, 0.5, 0.8, 1.2, 1.6, 2, 3]), a = k * b, ans = n * k * k - n, [thing, unit] = pick(r, THINGS); if (!clean(a, 1)) return null;
      return num(`${thing}: a random sample of ${n} gives a mean with standard error ${P(a)} ${unit}. How many more observations are needed to bring the standard error down to about ${b}?`, ans,
        [`The standard error falls like $1/\\sqrt n$. It must shrink by a factor $${X(a)} / ${b} = ${k}$.`, `So $n$ must grow by $${k}^2 = ${k * k}$, to $${X(n * k * k)}$.`, `That is $${X(n * k * k)} - ${n} = ${X(ans)}$ more.`]);
    }],
    [1650, 80, (r) => {
      const [N, n, a, q] = pick(r, FPC), s = q * int(r, 1, 12) * pick(r, [1, 0.5]), se = ((s / Math.sqrt(n)) * a) / q; if (s < 3 || s > 90) return null;
      const who = pick(r, ['shops in a chain', 'schools in a county', 'files in an archive', 'parcels in a lorry', 'members of a club', 'machines in a plant']);
      return num(`There are ${fmt(N)} ${who}. A random sample of ${n} is drawn without replacement, and the sample SD is ${P(s)}. Find the standard error of the mean, with the finite population correction $\\sqrt{(N-n)/(N-1)}$. Give 2 decimal places.`, round(se, 2),
        [`Without the correction: $${X(s)} / \\sqrt{${n}} = ${X(s / Math.sqrt(n))}$.`, `Correction: $\\sqrt{${N - n} / ${N - 1}} = ${X(a / q)}$.`, `$${X(s / Math.sqrt(n))} \\times ${X(a / q)} = ${X(se, 2)}$. Having seen a good part of the population, we are less uncertain.`], { near: Math.max(0.011, se * 0.01) });
    }],
  ] },
  { id: 'sample-mean-odds', name: 'Probabilities for means and totals', rungs: [
    [1500, 70, (r) => {
      const n = pick(r, [16, 25, 36, 64, 100, 144, 400]), se = pick(r, [0.5, 1, 1.5, 2, 3]), sd = se * Math.sqrt(n), mu = int(r, 20, 200), z = pick(r, [-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5]), t = mu + z * se, over = r() < 0.5, F = z > 0 ? PHI[z] : 1 - PHI[-z], ans = 100 * (over ? 1 - F : F), [thing, unit] = pick(r, THINGS); if (n < 30 && r() < 0.8) return null;
      return num(`${thing} have mean ${mu} and SD ${P(sd)} ${unit}, and are not normal. For a random sample of ${n}, what is the chance that the sample mean is ${over ? 'above' : 'below'} ${P(t)}? Use ${phiText}. Answer in percent to 1 decimal place.`, round(ans, 1),
        [`The mean of ${n} values is close to normal, with standard error $${X(sd)} / ${Math.sqrt(n)} = ${se}$.`, `$z = (${X(t)} - ${mu}) / ${se} = ${z}$.`, `The chance is about ${P(ans, 1)}%.`], { near: 0.15, unit: '%' });
    }],
    [1950, 150, (r) => {
      const m = int(r, 3, 12), mu = int(r, 4, 40), sd = int(r, 1, Math.max(1, Math.floor(mu / 2))), slack = int(r, 1, Math.max(1, Math.floor(mu / 3))), C = m * m * mu + 2 * sd * m + slack, n = m * m;
      if ((n + 1) * mu + 2 * sd * Math.sqrt(n + 1) <= C + 0.2) return null;
      const [item, unit, box] = pick(r, [['Parcels', 'kg', 'A van carries at most'], ['Boxes', 'kg', 'A goods lift carries at most'], ['Print jobs', 'minutes', 'A printer runs for'], ['Customers', 'minutes', 'An adviser works'], ['Crates', 'kg', 'A trailer carries at most'], ['Photos', 'MB', 'A card holds']]);
      return num(`${item} average ${mu} ${unit} with an SD of ${sd} ${unit}, independently. ${box} ${fmt(C)} ${unit}. What is the largest number that can be accepted so that the total stays within the limit with probability at least 97.7%? Treat the total as normal and use 2 standard deviations.`, n,
        [`For $n$ items the total has mean $${mu}n$ and SD $${sd}\\sqrt n$.`, `Need $${mu}n + ${2 * sd}\\sqrt n \\le ${C}$. Put $m = \\sqrt n$: $${mu}m^2 + ${2 * sd}m - ${C} \\le 0$.`, `The positive root is $m \\approx ${X((-sd + Math.sqrt(sd * sd + mu * C)) / mu, 3)}$, so $n \\le ${X(((-sd + Math.sqrt(sd * sd + mu * C)) / mu) ** 2, 2)}$.`, `The largest whole number is ${n}.`]);
    }],
  ] },
  { id: 'variance-rules', name: 'Spread of sums and differences', lesson: '6.8', rungs: [
    [1400, 50, (r) => {
      const [p, q, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]), a = pick(r, [1, 2, 3, 4, 5].filter((v) => p % v === 0)), b = pick(r, [1, 2, 3, 4, 6].filter((v) => q % v === 0)), k = pick(r, [0.5, 1, 1, 2]), minus = r() < 0.65, sx = (p / a) * k, sy = (q / b) * k, mx = int(r, 20, 90), my = int(r, 20, 90), t = (c, v) => `${c === 1 ? '' : c}${v}`;
      return num(`$X$ and $Y$ are independent. $X$ has mean ${mx} and SD ${P(sx)}, and $Y$ has mean ${my} and SD ${P(sy)}. What is the SD of $${t(a, 'X')} ${minus ? '-' : '+'} ${t(b, 'Y')}$?`, h * k,
        ['Variances add for a sum and for a difference. Constants come out squared.', `$${a}^2 \\times ${X(sx)}^2 + ${b}^2 \\times ${X(sy)}^2 = ${X((p * k) ** 2)} + ${X((q * k) ** 2)} = ${X((h * k) ** 2)}$.`, `SD: $\\sqrt{${X((h * k) ** 2)}} = ${X(h * k)}$.`]);
    }],
    [1700, 80, (r) => {
      const a = int(r, 2, 15), b = int(r, 2, 15), d = int(r, 1, 20), R = (a * a + b * b - d * d) / (2 * a * b); if (Math.abs(R) > 0.95 || !clean(R, 2) || Math.abs(R) < 0.05) return null;
      const [x, y] = pick(r, [['before', 'after'], ['left hand', 'right hand'], ['morning', 'evening'], ['first test', 'second test'], ['home', 'work']]);
      return num(`Each person is measured twice. The ${x} readings have SD ${a}, the ${y} readings have SD ${b}, and the differences within each person have SD ${d}. What is the correlation between the two readings?`, R,
        ['$\\operatorname{Var}(X - Y) = \\operatorname{Var}(X) + \\operatorname{Var}(Y) - 2r\\,s_x s_y$.', `$${d * d} = ${a * a} + ${b * b} - 2r \\times ${a} \\times ${b}$.`, `$r = (${a * a + b * b} - ${d * d}) / ${2 * a * b} = ${X(R)}$.`], { near: 0.006 });
    }],
  ] },
] };

// ---------- 7. Confidence intervals
const T95 = { 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 15: 2.131, 24: 2.064 }, T99 = { 3: 5.841, 4: 4.604, 5: 4.032, 6: 3.707, 7: 3.499, 8: 3.355, 9: 3.25, 15: 2.947, 24: 2.797 };
const WILSON = []; for (let n = 6; n <= 200; n++) for (let k = 0; k <= n; k++) { const a = (k * (n - k)) / n + 1; if (isSq(a) || isSq(4 * a)) WILSON.push([n, k, Math.sqrt(a)]); }
const ch7 = { n: 7, title: 'Confidence intervals', skills: [
  { id: 't-interval', name: 'The t interval for a mean', rungs: [
    [1500, 110, (r) => {
      const n = int(r, 4, 6), x = range(n, () => int(r, 5, 60)), v = ss(x) / (n - 1) / n, se = Math.sqrt(v); if (!clean(mean(x), 1) || v < 1 || !clean(se, 1)) return null;
      const t = T95[n - 1], [thing, unit] = pick(r, THINGS), m = mean(x);
      return nums(`${thing} (${unit}): ${list(x)}. Find the 95% t interval for the mean. For ${n - 1} degrees of freedom $t^* = ${t}$. Give 2 decimal places.`, [['Lower', round(m - t * se, 2), 0.06], ['Upper', round(m + t * se, 2), 0.06]],
        [`$\\bar x = ${X(m)}$. Squared deviations add to $${X(ss(x))}$, so $s^2 = ${X(ss(x) / (n - 1))}$.`, `Standard error: $\\sqrt{${X(ss(x) / (n - 1))} / ${n}} = ${X(se)}$.`, `$${X(m)} \\pm ${t} \\times ${X(se)}$ gives ${P(m - t * se, 2)} to ${P(m + t * se, 2)}.`]);
    }],
    [1700, 90, (r) => {
      const df = pick(r, [3, 4, 5, 6, 7, 8, 9, 15, 24]), n = df + 1, m = int(r, 30, 200), se = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), up = r() < 0.5, [a, b] = up ? [T95[df], T99[df]] : [T99[df], T95[df]], h = round(a * se, 2), h2 = (h * b) / a, s = (h / a) * Math.sqrt(n);
      return nums(`A ${up ? 95 : 99}% t interval from ${n} observations runs from ${P(m - h, 2)} to ${P(m + h, 2)}. Find the sample SD, and the upper end of the ${up ? 99 : 95}% interval from the same data. For ${df} degrees of freedom $t^* = ${T95[df]}$ at 95% and $${T99[df]}$ at 99%. Give 2 decimal places.`, [['Sample SD', round(s, 2), 0.05], ['Upper end', round(m + h2, 2), 0.05]],
        [`Centre: $${m}$. Half-width: $${X(h, 2)}$.`, `Standard error: $${X(h, 2)} / ${a} = ${X(h / a, 2)}$, so $s = ${X(h / a, 2)} \\times \\sqrt{${n}} = ${X(s, 2)}$.`, `New half-width: $${b} \\times ${X(h / a, 2)} = ${X(h2, 2)}$, so the upper end is $${X(m + h2, 2)}$.`]);
    }],
  ] },
  { id: 'proportion-interval', name: 'Intervals for a proportion', rungs: [
    [1350, 50, (r) => {
      const p = int(r, 2, 18) * 0.05, E = pick(r, [0.01, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1]), raw = (3.8416 * p * (1 - p)) / (E * E), n = Math.ceil(raw - 1e-9), [who, did] = pick(r, EVENTS); if (n * p < 10) return null;
      return num(`You want a 95% interval for the share of ${who} that ${did}, no wider than ${P(100 * E)} percentage points either side. The share is expected to be near ${P(100 * p)}%. How many ${who} do you need? Use $1.96^2 = 3.8416$ and round up.`, n,
        [`Solve $1.96\\sqrt{p(1-p)/n} \\le ${E}$: $n \\ge 1.96^2\\, p(1-p) / E^2$.`, `$3.8416 \\times ${X(p * (1 - p))} / ${X(E * E, 6)} = ${X(raw, 2)}$.`, `Round up to ${fmt(n)}.`], { near: 1 });
    }],
    [1800, 130, (r) => {
      const [n, k, q] = pick(r, WILSON), c = (k + 2) / (n + 4), h = (2 * q) / (n + 4), [who, did] = pick(r, EVENTS);
      return nums(`${k ? k : 'None'} of ${n} ${who} ${did}. Find the 95% Wilson interval for the true share, taking $z = 2$: $\\dfrac{\\hat p + \\frac{z^2}{2n} \\pm z\\sqrt{\\frac{\\hat p(1-\\hat p)}{n} + \\frac{z^2}{4n^2}}}{1 + z^2/n}$. Give decimals to 3 places.`, [['Lower', round(c - h, 3), 0.0025], ['Upper', round(c + h, 3), 0.0025]],
        [`Multiply top and bottom by $n$. With $z = 2$ and $k$ successes the centre is $(k+2)/(n+4) = ${k + 2}/${n + 4} = ${X(c)}$.`, `The half-width is $2\\sqrt{k(n-k)/n + 1}\\,/(n+4) = 2 \\times ${X(q)} / ${n + 4} = ${X(h)}$.`, `Interval: ${P(c - h, 3)} to ${P(c + h, 3)}.${k === 0 || k === n ? ' The plain formula would give a width of zero here.' : ''}`]);
    }],
  ] },
  { id: 'reading-intervals', name: 'What an interval does and does not say', rungs: [
    [1500, 65, (r) => {
      const se = int(r, 2, 9), m = int(r, 40, 150), h = 2 * se, a = m - h, b = m + h, n = 4 * int(r, 10, 60), inn = m + pick(r, [-1, 1]) * int(r, 1, h - 1), out = r() < 0.5 ? a - int(r, 1, 6) : b + int(r, 1, 6), [thing, unit] = pick(r, THINGS), T = (v, no) => `A two-sided 5% test of a mean of ${v} would ${no ? 'not ' : ''}reject it`;
      return either(r, `${thing}: from a random sample of ${n}, a 95% confidence interval for the mean is ${a} to ${b} ${unit}. Which statement is correct?`, [
        [T(out), T(out, 1), `Means outside the interval are rejected at 5%. ${out} lies outside.`],
        [T(inn, 1), T(inn), `Means inside the interval are not rejected at 5%. ${inn} lies inside.`],
        [`About ${4 * n} values should give an interval roughly ${h} wide`, `About ${2 * n} values should give an interval roughly ${h} wide`, `The interval is ${2 * h} wide now. Half the width takes four times the data.`],
        [`The standard error of the mean is about ${se}`, `The SD of single values is about ${se}`, `Half the width, ${h}, is about 2 standard errors. The SD is about $${se}\\sqrt{${n}}$, far larger.`],
        [`A 99% interval from the same data would extend above ${b}`, `A 99% interval from the same data would end below ${b}`, 'More confidence takes a wider interval around the same centre.'],
        [`Fewer than 95% of single values lie between ${a} and ${b}`, `About 95% of single values lie between ${a} and ${b}`, 'The interval is about the mean. Single values spread far wider.'],
        [`The mean of the sample was ${m}`, `The mean of the population is ${m}`, 'The interval is centred on the sample mean. Where the population mean lies is what is not known.'],
      ]);
    }],
    [1750, 90, (r) => {
      const [p, q, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [4, 3, 5], [12, 5, 13], [15, 8, 17]]), k = pick(r, [0.1, 0.2, 0.5, 1]), e1 = p * k, e2 = q * k, e = h * k, a = int(r, 50, 150), d = Math.round((2.05 + r() * 0.65) * e * 10) / 10, b = round(a + d, 1); if (d >= 1.96 * (e1 + e2) || d <= 1.99 * e) return null;
      const [thing, unit] = pick(r, THINGS), i = (m, s) => `${P(m - 1.96 * s, 1)} to ${P(m + 1.96 * s, 1)}`;
      return nums(`${thing} in two independent large samples: group A has mean ${a} with standard error ${P(e1)}, and group B has mean ${P(b)} with standard error ${P(e2)} (${unit}). Their separate 95% intervals overlap. Find the 95% interval for the difference B minus A, using 1.96. Give 2 decimal places.`, [['Lower', round(d - 1.96 * e, 2), 0.05], ['Upper', round(d + 1.96 * e, 2), 0.05]],
        [`The separate intervals are ${i(a, e1)} and ${i(b, e2)}. Their overlap settles nothing.`, `Standard error of the difference: $\\sqrt{${X(e1)}^2 + ${X(e2)}^2} = ${X(e)}$, less than $${X(e1)} + ${X(e2)}$.`, `$${X(d)} \\pm 1.96 \\times ${X(e)}$ gives ${P(d - 1.96 * e, 2)} to ${P(d + 1.96 * e, 2)}, which leaves out zero.`]);
    }],
  ] },
] };

// ---------- 8. The bootstrap
const ch8 = { n: 8, title: 'The bootstrap', skills: [
  { id: 'resample-odds', name: 'What a resample contains', rungs: [
    [1450, 60, (r) => {
      const n = int(r, 3, 8), x = range(n, () => int(r, 10, 99)); if (!distinct(x)) return null; const s = asc(x), t = pick(r, ['none', 'k', 'max', 'count']), who = pick(r, x), k = int(r, 1, 2);
      if (t === 'count') return num(`A bootstrap resample draws ${n} values with replacement from ${list(x)}. Ignoring order, how many different resamples are possible?`, choose(2 * n - 1, n),
        [`A resample is fixed by how many times each of the ${n} values appears, with the counts adding to ${n}.`, `Stars and bars: $\\binom{2n-1}{n} = \\binom{${2 * n - 1}}{${n}} = ${choose(2 * n - 1, n)}$.`]);
      const miss = ((n - 1) / n) ** n, p = t === 'none' ? miss : t === 'max' ? 1 - miss : binom(n, k, 1 / n), max = s.at(-1);
      const q = { none: `does not contain the value ${who}`, max: `has ${max} as its largest value`, k: `contains the value ${who} exactly ${k === 1 ? 'once' : 'twice'}` }[t];
      return num(`A bootstrap resample draws ${n} values with replacement from ${list(x)}. What is the chance that it ${q}? Answer in percent to 1 decimal place.`, round(100 * p, 1),
        t === 'k' ? [`Each draw is ${who} with chance $1/${n}$, so the count is binomial.`, `$\\binom{${n}}{${k}} (1/${n})^{${k}} (${n - 1}/${n})^{${n - k}} = ${X(p)}$, about ${P(100 * p, 1)}%.`] : [`Each draw misses ${t === 'max' ? max : who} with chance $${n - 1}/${n}$, so all ${n} miss with chance $(${n - 1}/${n})^{${n}} = ${X(miss)}$.`, t === 'max' ? `The largest value is ${max} unless every draw misses it: $1 - ${X(miss)} = ${X(p)}$, about ${P(100 * p, 1)}%.` : `That is about ${P(100 * p, 1)}%.`], { near: 0.25, unit: '%' });
    }],
    [2000, 150, (r) => {
      const n = pick(r, [4, 5, 5]), x = range(n, () => int(r, 10, 99)); if (!distinct(x)) return null; const s = asc(x), need = int(r, 2, n - 1), k = int(r, 1, n), up = (j) => sum(range(n + 1, (i) => (i >= need ? choose(n, i) * j ** i * (n - j) ** (n - i) : 0))), c = up(k) - up(k - 1), v = s[k - 1];
      const stat = need * 2 === n + 1 ? 'median' : need === 2 ? 'second smallest value' : need === n - 1 ? 'second largest value' : ''; if (!stat) return null;
      return num(`The data are ${list(x)}. There are $${n}^{${n}} = ${big(n ** n)}$ equally likely ordered resamples of size ${n}, drawn with replacement. In how many is the ${stat} of the resample equal to ${v}? Sort the ${n} draws and count repeats separately.`, c,
        [`Sorted: ${list(s)}. The ${stat} is number ${need} of the sorted draws. It is at most ${v} when at least ${need} draws are among the ${k} smallest value${k > 1 ? 's' : ''}.`, `That happens in $\\sum_{i \\ge ${need}} \\binom{${n}}{i} ${k}^i\\, ${n - k}^{${n}-i} = ${up(k)}$ resamples.`, k > 1 ? `It is below ${v} in the same way with ${k - 1} in place of ${k}: $${up(k - 1)}$ resamples.` : `It is never below ${v}.`, `$${up(k)} - ${up(k - 1)} = ${c}$.`]);
    }],
  ] },
  { id: 'bootstrap-intervals', name: 'Intervals from resamples', lesson: '8.3', rungs: [
    [1450, 60, (r) => {
      const est = int(r, 30, 150), a = int(r, 3, 15), b = a + int(r, 2, 20), flip = r() < 0.3, lo = est - (flip ? b : a), hi = est + (flip ? a : b), B = 1000 * pick(r, [2, 4, 5, 10]), what = pick(r, ['median', '95th percentile', 'interquartile range', 'trimmed mean', 'difference in means']), [thing, unit] = pick(r, THINGS);
      return nums(`${thing}: the sample ${what} is ${est} ${unit}. Of ${fmt(B)} bootstrap copies of it, 2.5% are below ${lo} and 2.5% are above ${hi}. Find the 95% basic bootstrap interval, which reflects the percentile interval about the estimate.`, [['Lower', 2 * est - hi], ['Upper', 2 * est - lo]],
        [`The percentile interval would be ${lo} to ${hi}.`, `The basic interval treats the copies as errors around ${est}: the errors run from $${lo - est}$ to $+${hi - est}$, and the truth is the estimate minus an error.`, `Lower: $2 \\times ${est} - ${hi} = ${2 * est - hi}$. Upper: $2 \\times ${est} - ${lo} = ${2 * est - lo}$. The long side swaps over.`]);
    }],
    [1750, 100, (r) => {
      const n = int(r, 6, 14), j = int(r, 1, Math.min(3, Math.floor(n / 2) - 2)), x = range(n, () => int(r, 10, 99)); if (!distinct(x)) return null; const s = asc(x), tail = sum(range(j, (i) => choose(n, i))), cov = 1 - (2 * tail) / 2 ** n, ord = ['', 'smallest', 'second smallest', 'third smallest'][j], ord2 = ['', 'largest', 'second largest', 'third largest'][j]; if (cov < 0.5 || cov > 0.997) return null;
      return num(`A random sample of ${n} from a continuous distribution is ${list(s)}. The interval from the ${ord} to the ${ord2} value, ${s[j - 1]} to ${s[n - j]}, is used for the population median. What is its exact confidence level? Give percent to 1 decimal place.`, round(100 * cov, 1),
        [`Each value falls below the true median with chance $\\tfrac12$, so the number below is binomial with $n = ${n}$.`, `The interval lies wholly above the median if ${j === 1 ? 'no value is' : `at most ${j - 1} value${j === 2 ? ' is' : 's are'}`} below it: chance $${tail} / ${2 ** n}$.`, `The other side is the same, so the level is $1 - ${2 * tail} / ${2 ** n} = ${X(cov)}$, about ${P(100 * cov, 1)}%.`], { near: 0.15, unit: '%' });
    }],
  ] },
] };

// ---------- 9. Hypothesis testing
const ch9 = { n: 9, title: 'Hypothesis testing', skills: [
  { id: 'exact-p-values', name: 'P-values by counting', lesson: '9', rungs: [
    [1500, 90, (r) => {
      const d = pick(r, [2, 2, 2, 3, 4, 5]), n = d === 2 ? int(r, 6, 12) : int(r, 4, 7), k = d === 2 ? n - int(r, 0, 3) : int(r, Math.ceil(n / d) + 1, n), two = d === 2 && r() < 0.6, p = sum(range(n - k + 1, (i) => binom(n, k + i, 1 / d))) * (two ? 2 : 1); if (k <= n / d + 1 || p > 0.6 || p < 0.001) return null;
      const who = pick(r, ['taster', 'sensor', 'student', 'model', 'forecaster', 'listener', 'scanner', 'referee', 'player', 'dog']), item = pick(r, ['questions', 'rounds', 'trials', 'puzzles', 'items', 'test cards']), way = range(n - k + 1, (i) => choose(n, k + i) * (d - 1) ** (n - k - i));
      return num(`A ${who} gets ${k} of ${n} independent ${item} right. Each has ${d} equally likely options. Find the ${two ? 'two-sided p-value for the claim of pure guessing (double the upper tail)' : 'one-sided p-value for the claim of pure guessing (the chance of doing at least this well)'}. Answer in percent to 1 decimal place.`, round(100 * p, 1),
        [`Under guessing the score is binomial with $n = ${n}$, $p = 1/${d}$.`, `Ways to score at least ${k}, out of $${d}^{${n}} = ${big(d ** n)}$: ${way.length > 1 ? `${way.join(' + ')} = ` : ''}${sum(way)}.`, `$${two ? '2 \\times ' : ''}${sum(way)} / ${big(d ** n)} = ${X(p)}$, about ${P(100 * p, 1)}%.`], { near: 0.06, unit: '%' });
    }],
    [1900, 150, (r) => {
      const a = pick(r, [3, 3, 4]), b = pick(r, [3, 4]), v = range(a + b, () => int(r, 10, 40)); if (!distinct(v)) return null; const A = v.slice(0, a), B = v.slice(a), T = sum(B), all = choose(a + b, b); let c = 0;
      for (let m = 0; m < 1 << (a + b); m++) { let k = 0, s = 0; for (let i = 0; i < a + b; i++) if (m >> i & 1) { k++; s += v[i]; } if (k === b && s >= T) c++; }
      if (c < 2 || c > 7) return null; const [thing, unit] = pick(r, THINGS), top = asc(v).reverse();
      return nums(`${thing} (${unit}): group A has ${list(A)} and group B has ${list(B)}. A permutation test asks whether B is larger. In how many of the ${all} ways to choose which ${b} values are labelled B is the B total at least as large as observed? Then give the one-sided p-value to 3 decimal places.`, [['Ways', c], ['p-value', round(c / all, 3), 0.0011]],
        [`With the pooled values fixed, a larger mean gap is the same as a larger B total. Observed: $${B.join(' + ')} = ${T}$.`, `Start from the ${b} largest values (${top.slice(0, b).join(', ')}, total ${sum(top.slice(0, b))}) and swap in smaller ones while the total stays at least ${T}.`, `That gives ${c} choices, counting the observed one.`, `$${c} / ${all} = ${X(c / all, 3)}$.`]);
    }],
  ] },
  { id: 't-statistics', name: 'Paired, pooled and Welch t', lesson: '9.4', rungs: [
    [1550, 100, (r) => {
      const n = int(r, 4, 6), d = range(n, () => int(r, -5, 14)), v = ss(d) / (n - 1) / n; if (!clean(mean(d), 1) || v < 0.2 || !clean(Math.sqrt(v), 2) || !mean(d)) return null;
      const x = range(n, () => int(r, 30, 80)), y = x.map((q, i) => q + d[i]), t = mean(d) / Math.sqrt(v), unit = pick(r, ['Server', 'Patient', 'Runner', 'Page', 'Machine', 'Shop']);
      return num(`Each ${unit.toLowerCase()} was measured before and after a change. Find the paired t statistic for the mean of after minus before. Give 2 decimal places.`, round(t, 2),
        [`Differences: ${list(d)}. Mean $${X(mean(d))}$.`, `$s_d^2 = ${X(ss(d))} / ${n - 1} = ${X(ss(d) / (n - 1))}$, so the standard error is $\\sqrt{${X(ss(d) / (n - 1))} / ${n}} = ${X(Math.sqrt(v))}$.`, `$t = ${X(mean(d))} / ${X(Math.sqrt(v))} = ${X(t, 2)}$, on ${n - 1} degrees of freedom.`], { near: 0.03, ...table([unit, 'Before', 'After'], x.map((q, i) => [i + 1, q, y[i]])) });
    }],
    [1850, 150, (r) => {
      const n1 = pick(r, [5, 6, 9, 10, 16, 20]), n2 = pick(r, [5, 6, 9, 10, 16, 20, 40]), s1 = int(r, 3, 24), s2 = int(r, 3, 24), d = int(r, 3, 25), m = int(r, 50, 120), v = (s1 * s1) / n1 + (s2 * s2) / n2, p2 = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2), tw = d / Math.sqrt(v), tp = d / Math.sqrt(p2 * (1 / n1 + 1 / n2)); if (n1 === n2 || Math.abs(tw - tp) < 0.25 || tw > 5 || tp > 6 || tw < 0.8 || !clean(v, 2)) return null;
      return nums(`Two independent samples are summarised below. Find the t statistic for A minus B, first by Welch's method, then with a pooled variance. Give 2 decimal places.`, [['Welch', round(tw, 2), 0.03], ['Pooled', round(tp, 2), 0.03]],
        [`Welch: standard error $\\sqrt{${s1 * s1}/${n1} + ${s2 * s2}/${n2}} = \\sqrt{${X(v)}} = ${X(Math.sqrt(v), 3)}$, so $t = ${d} / ${X(Math.sqrt(v), 3)} = ${X(tw, 2)}$.`, `Pooled variance: $(${n1 - 1} \\times ${s1 * s1} + ${n2 - 1} \\times ${s2 * s2}) / ${n1 + n2 - 2} = ${X(p2, 2)}$.`, `Standard error: $\\sqrt{${X(p2, 2)}(1/${n1} + 1/${n2})} = ${X(Math.sqrt(p2 * (1 / n1 + 1 / n2)), 3)}$, so $t = ${X(tp, 2)}$.`, `They differ because the group sizes and the spreads differ. ${(n1 < n2) === (s1 > s2) ? 'Here pooling understates the error, since the small group is the noisy one.' : 'Here pooling overstates the error, since the large group is the noisy one.'}`], table(['Group', 'n', 'Mean', 'SD'], [['A', n1, m + d, s1], ['B', n2, m, s2]]));
    }],
  ] },
  { id: 'test-argument', name: 'Find the bad step in a test', rungs: [
    [1600, 110, (r) => {
      const z = pick(r, [1.5, 2, 2.5]), n = pick(r, [36, 64, 100, 144, 225, 400]), se = pick(r, [0.5, 1, 1.5, 2, 3]), q = Math.sqrt(n), s = se * q, mu = int(r, 30, 200), m = mu + z * se, p = 2 * (1 - PHI[z]), rej = p < 0.05, [thing, unit] = pick(r, THINGS), alt = PHI[z === 1.5 ? 1 : 1.5];
      return flawed(r, `Someone tests at the 5% level whether the mean of ${thing.toLowerCase()} is ${mu} ${unit}. Use ${phiText}. Which line is the first that fails?`, `A sample of ${n} has mean ${P(m)} and SD ${P(s)}. Two-sided test, 5% level.`, [
        [`$H_0$: the population mean is ${mu}.`, `$H_0$: the population mean is ${P(m)}.`, 'The claim under test is about the population and is fixed before seeing the data.'],
        [`The standard error is $${X(s)} / \\sqrt{${n}} = ${se}$.`, `The standard error is $${X(s)} / ${n} = ${X(s / n, 3)}$.`, 'The SD must be divided by the square root of the sample size.'],
        [`The sample mean is $${z}$ standard errors above ${mu}.`, `The sample mean is $${X(m - mu)}$ standard errors above ${mu}.`, 'The gap has not been divided by the standard error.'],
        [`The p-value is $2(1 - ${PHI[z].toFixed(3)}) = ${p.toFixed(3)}$.`, r() < 0.5 ? `The p-value is $1 - ${PHI[z].toFixed(3)} = ${(p / 2).toFixed(3)}$.` : `The p-value is $2(1 - ${alt.toFixed(3)}) = ${(2 * (1 - alt)).toFixed(3)}$.`, 'The p-value does not match a two-sided test at this distance.'],
        [`So the test ${rej ? 'rejects' : 'does not reject'} $H_0$ at the 5% level.`, `So the test ${rej ? 'does not reject' : 'rejects'} $H_0$ at the 5% level.`, 'The comparison of the p-value with 5% is the wrong way round.'],
        [`If $H_0$ holds, a gap at least this big has chance ${p.toFixed(3)}.`, `Given these data, $H_0$ is true with chance ${p.toFixed(3)}.`, 'A p-value assumes the hypothesis, so it cannot be its probability.'],
      ].map((x, i) => (i === 2 && Math.abs(m - mu - z) < 0.01 ? [x[0], 0, x[2]] : x)), []);
    }],
  ] },
  { id: 'power', name: 'Power', rungs: [
    [1700, 100, (r) => {
      const m = pick(r, [3, 4, 5, 6, 8, 10]), n = 2 * m * m, k = pick(r, [0.5, 1, 1.5, 2, 3]), sd = k * m, x = pick(r, [1.5, 2.5, 3, 3.5, 4]), d = x * k, zz = round(x - 2, 1), pw = 100 * (zz >= 0 ? PHI[zz] : 1 - PHI[-zz]), [thing, unit] = pick(r, THINGS); if (d >= 1.5 * sd) return null;
      return num(`${thing} have SD ${P(sd)} ${unit}. Two groups of ${n} are compared, and a difference beyond 2 standard errors counts as significant. If the true difference is ${P(d)} ${unit}, what is the power, in percent to 1 decimal place? $\\Phi(0.5) = 0.691$, $\\Phi(1) = 0.841$, $\\Phi(1.5) = 0.933$, $\\Phi(2) = 0.977$.`, round(pw, 1),
        [`Standard error of the difference: $${X(sd)}\\sqrt{2/${n}} = ${X(k)}$.`, `The true difference is $${X(d)} / ${X(k)} = ${x}$ standard errors.`, `Power is $\\Phi(${x} - 2) = \\Phi(${zz})$, about ${P(pw, 1)}%.`], { near: 0.15, unit: '%' });
    }],
    [2000, 130, (r) => {
      const [zb, pct] = pick(r, [[0.5, 69], [1, 84], [1.5, 93], [2, 98]]), k = pick(r, [1, 1.5, 2, 2.5, 3, 4]), c = pick(r, [1, 1, 0.5, 2, 1.5]), n0 = 16 * int(r, 1, 30), ans = n0 * ((2 + zb) / 2) ** 2 * k * k * c * c; if (!clean(ans, 0) || ans > 60000 || (k === 1 && c === 1) || ans <= n0) return null;
      const what = pick(r, ['drug trial', 'A/B test', 'field trial', 'reading study', 'fuel test', 'sleep study']);
      const eff = k === 1 ? 'the same true effect' : `a true effect ${k} times smaller`, sd = c === 1 ? 'the same SD' : c < 1 ? 'half the SD' : `${c} times the SD`;
      return num(`A two-group ${what} calls a difference beyond 2 standard errors significant. With ${n0} per group it had 50% power. A new one has ${eff} and ${sd}. How many per group give about ${pct}% power? $\\Phi(${zb}) = ${pct / 100}$.`, ans,
        ['50% power means the true effect sits exactly on the cut-off, at 2 standard errors.', `${pct}% power needs the effect at $2 + ${zb} = ${2 + zb}$ standard errors.`, `In units of the SD, the new effect is smaller by a factor $${k} \\times ${c} = ${X(k * c)}$.`, `The effect in standard errors grows like $\\sqrt n$, so $n = ${n0} \\times (${2 + zb}/2)^2 \\times ${X(k * c)}^2 = ${X(ans)}$.`], { near: ans * 0.005 });
    }],
  ] },
] };

// ---------- 10. Comparing groups and categorical data
const ch10 = { n: 10, title: 'Comparing groups and categorical data', skills: [
  { id: 'chi-square', name: 'Chi-square tests', lesson: '10.5', rungs: [
    [1400, 70, (r) => {
      const ratio = pick(r, [[1, 1, 1, 1], [1, 1, 2], [9, 3, 3, 1], [1, 2, 1], [4, 3, 2, 1], [5, 3, 2], [1, 1, 1, 1, 1], [3, 1], [2, 2, 1], [6, 3, 1]]), u = 5 * int(r, 1, 12), E = ratio.map((x) => x * u), d = E.map((e) => int(r, -Math.min(14, Math.floor(e / 2)), Math.min(14, Math.floor(e / 2)))); d[d.length - 1] = -sum(d.slice(0, -1)); if (Math.abs(d.at(-1)) > E.at(-1) / 1.5 || d.filter(Boolean).length < 2) return null;
      const O = E.map((e, i) => e + d[i]), c = sum(d.map((x, i) => (x * x) / E[i])), what = pick(r, ['Seeds of four colours', 'Shoppers', 'Calls', 'Visits', 'Faults', 'Votes']).replace(' of four colours', ''); if (c < 0.5) return null;
      return num(`${what} are expected in the ratio ${ratio.join(' : ')} across the types below. Find the chi-square statistic for the counts. Give 2 decimal places.`, round(c, 2),
        [`Total ${sum(O)}, so the expected counts are ${E.join(', ')}.`, `Differences: ${list(d)}.`, `$\\sum (O-E)^2/E = ${d.map((x, i) => `${x * x}/${E[i]}`).join(' + ')} = ${X(c, 2)}$, on ${E.length - 1} degree${E.length > 2 ? 's' : ''} of freedom.`], { near: 0.03, ...table(['Type', 'Count'], O.map((o, i) => [String.fromCharCode(65 + i), o])) });
    }],
    [1700, 130, (r) => {
      const R = pick(r, [2, 2, 3]), C = pick(r, [2, 3, 3]), a = range(R, () => pick(r, [20, 30, 40, 50, 60, 80, 100, 120])), w = pick(r, C === 2 ? [[1, 1], [1, 4], [2, 3], [1, 3], [3, 7]] : [[1, 1, 2], [2, 3, 5], [1, 2, 2], [1, 3, 6], [3, 3, 4]]), W = sum(w), E = a.map((x) => w.map((y) => (x * y) / W)); if (E.flat().some((e) => !clean(e, 0) || e < 5)) return null;
      const D = E.map((row) => row.map(() => 0)); for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { const x = int(r, -7, 7); D[i][j] += x; D[R - 1][j] -= x; D[i][C - 1] -= x; D[R - 1][C - 1] += x; }
      const O = E.map((row, i) => row.map((e, j) => e + D[i][j])); if (O.flat().some((o) => o < 1) || D.flat().every((x) => !x)) return null; const c = sum(D.flat().map((x, i) => (x * x) / E.flat()[i])); if (c < 0.5) return null;
      const [row, cols] = pick(r, [['Plan', ['Stayed', 'Paused', 'Left']], ['Site', ['Good', 'Fair', 'Poor']], ['Method', ['High', 'Medium', 'Low']], ['Route', ['Early', 'On time', 'Late']]]);
      return nums('Test whether rows and columns are independent. Find the chi-square statistic, to 2 decimal places, and its degrees of freedom.', [['Chi-square', round(c, 2), 0.04], ['Degrees of freedom', (R - 1) * (C - 1)]],
        [`Expected count = row total $\\times$ column total / grand total.`, `Row by row: ${E.map((x) => x.join(', ')).join('; ')}.`, `$\\sum (O-E)^2/E = ${X(c, 2)}$.`, `Degrees of freedom: $(${R} - 1)(${C} - 1) = ${(R - 1) * (C - 1)}$.`], table([row, ...cols.slice(0, C)], O.map((x, i) => [i + 1, ...x])));
    }],
  ] },
  { id: 'ab-z-test', name: 'Two proportions and noise reduction', lesson: '10.4', rungs: [
    [1600, 100, (r) => {
      const n1 = 100 * int(r, 2, 20), n2 = r() < 0.4 ? n1 : 100 * int(r, 2, 20), P0 = pick(r, [0.1, 0.2, 0.5, 0.36, 0.25, 0.4, 0.3]), x1 = Math.round(n1 * P0 + int(r, -20, 20)), x2 = Math.round(P0 * (n1 + n2)) - x1; if (!clean(P0 * (n1 + n2), 0) || x1 < 10 || x2 < 10) return null;
      const z = (x2 / n2 - x1 / n1) / Math.sqrt(P0 * (1 - P0) * (1 / n1 + 1 / n2)); if (Math.abs(z) < 0.7 || Math.abs(z) > 4) return null; const [who, did] = pick(r, EVENTS), se = Math.sqrt(P0 * (1 - P0) * (1 / n1 + 1 / n2));
      return num(`In group A, ${x1} of ${fmt(n1)} ${who} ${did}. In group B, ${x2} of ${fmt(n2)} ${did}. Find the z statistic for B minus A, using the pooled proportion in the standard error. Give 2 decimal places.`, round(z, 2),
        [`Pooled proportion: $${x1 + x2} / ${n1 + n2} = ${P0}$.`, `Standard error: $\\sqrt{${P0} \\times ${X(1 - P0)} \\times (1/${n1} + 1/${n2})} = ${X(se, 5)}$.`, `$z = (${X(x2 / n2)} - ${X(x1 / n1)}) / ${X(se, 5)} = ${X(z, 2)}$.`], { near: 0.05 });
    }],
    [1800, 90, (r) => {
      const [rho, q] = pick(r, [[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]]), f = pick(r, [0.25, 0.36, 0.49, 0.64, 0.81, 1.44, 2.25, 4]), z = pick(r, [0.8, 1, 1.2, 1.5, 1.6, 1.8, 2, 2.4, 2.5, 3]), ans = (z * Math.sqrt(f)) / q, what = pick(r, ['spend per user', 'minutes watched', 'pages per visit', 'orders per user', 'session length', 'messages sent']); if (!clean(ans, 3) && r() < 0.7) return null;
      return num(`An A/B test on ${what} is expected to give a z statistic of ${z}. The team plans to adjust each user's value with the same measure from before the test, which has correlation ${rho} with it, and to run on ${P(f * 100)}% of the original number of users. What z should they now expect? Give 2 decimal places.`, round(ans, 2),
        [`Adjusting multiplies the variance by $1 - ${rho}^2 = ${X(1 - rho * rho)}$, so the standard error by $${q}$.`, `Changing the sample size by a factor $${f}$ divides the standard error by $\\sqrt{${f}} = ${X(Math.sqrt(f))}$.`, `$${z} \\times ${X(Math.sqrt(f))} / ${q} = ${X(ans, 2)}$.`], { near: 0.02 });
    }],
  ] },
  { id: 'rank-tests', name: 'Tests that use only ranks', lesson: '10.9', rungs: [
    [1450, 75, (r) => {
      const a = int(r, 4, 6), b = int(r, 4, 6), v = range(a + b, (i) => int(r, 10, 60) + (i < a ? 8 : 0)); if (!distinct(v)) return null; const A = v.slice(0, a), B = v.slice(a), w = A.map((x) => B.filter((y) => x > y).length), U = sum(w); if (U === 0 || U === a * b) return null; const [thing, unit] = pick(r, THINGS);
      return nums(`${thing} (${unit}): group A has ${list(A)}, group B has ${list(B)}. Find the Mann-Whitney statistic $U_A$, the number of pairs in which the A value is larger. Then estimate the chance that a random A value beats a random B value, to 2 decimal places.`, [['U for A', U], ['Chance', round(U / (a * b), 2), 0.006]],
        [`Sort B: ${list(asc(B))}. Count the B values below each A value: ${A.map((x, i) => `${x} beats ${w[i]}`).join(', ')}.`, `$U_A = ${w.join(' + ')} = ${U}$.`, `Out of $${a} \\times ${b} = ${a * b}$ pairs: $${U} / ${a * b} = ${X(U / (a * b), 2)}$.`]);
    }],
    [1900, 150, (r) => {
      const n = int(r, 5, 8), d = range(n, () => int(r, -12, 40)); if (d.some((x) => !x) || !distinct(d.map(Math.abs))) return null; const s = asc(d.map(Math.abs)), rk = d.map((x) => s.indexOf(Math.abs(x)) + 1), neg = sum(rk.filter((_, i) => d[i] < 0)); if (neg < 1 || neg > 7 || neg > (n * (n + 1)) / 6) return null;
      const c = range(neg + 1, () => 0); c[0] = 1; for (let k = 1; k <= n; k++) for (let j = neg; j >= k; j--) c[j] += c[j - k]; const ways = sum(c), p = (2 * ways) / 2 ** n;
      return nums(`Paired differences: ${list(d)}. For the Wilcoxon signed-rank test, find $W^-$, the sum of the ranks of the negative differences (rank by absolute value, smallest first). Then find the exact two-sided p-value by counting sign patterns, as a percentage to 1 decimal place.`, [['W minus', neg], ['p-value (%)', round(100 * p, 1), 0.11]],
        [`Absolute values in order: ${list(s)}. The negative ones have rank${rk.filter((_, i) => d[i] < 0).length > 1 ? 's' : ''} ${asc(rk.filter((_, i) => d[i] < 0)).join(', ')}, so $W^- = ${neg}$.`, `If signs are fair coins, all $2^{${n}} = ${2 ** n}$ patterns are equally likely.`, `Sets of different ranks from 1 to ${n} with sum at most ${neg}, counted by sum from 0 up: ${c.join(' + ')} = ${ways}.`, `$2 \\times ${ways} / ${2 ** n} = ${X(p)}$, about ${P(100 * p, 1)}%.`]);
    }],
  ] },
  { id: 'anova', name: 'Analysis of variance', rungs: [
    [1700, 150, (r) => {
      const k = 3, n = pick(r, [3, 3, 4]), g = range(k, () => range(n, () => int(r, 2, 25))), m = g.map(mean); if (m.some((x) => !clean(x, 0)) || !clean(mean(m), 0)) return null; const M = mean(m), B = n * ss(m), W = sum(g.map(ss)), F = B / (k - 1) / (W / (k * n - k)); if (!B || !W || F < 0.5 || F > 30) return null; const [thing, unit] = pick(r, THINGS);
      return nums(`${thing} (${unit}) in three groups are shown below. Find the between-group sum of squares, the within-group sum of squares, and $F$ to 2 decimal places.`, [['Between', B], ['Within', W], ['F', round(F, 2), 0.03]],
        [`Group means: ${list(m)}. Overall mean: ${X(M)}.`, `Between: $${n}(${m.map((x) => `${X(Math.abs(x - M))}^2`).join(' + ')}) = ${X(B)}$.`, `Within: $${g.map((x) => X(ss(x))).join(' + ')} = ${X(W)}$.`, `$F = (${X(B)} / ${k - 1}) / (${X(W)} / ${k * n - k}) = ${X(F, 2)}$.`], table(['A', 'B', 'C'], range(n, (i) => g.map((x) => x[i]))));
    }],
    [1850, 110, (r) => {
      const k = int(r, 3, 6), N = k * int(r, 3, 10), w = int(r, 2, 30), F = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]), W = w * (N - k), B = F * w * (k - 1), what = pick(r, ['fertilisers', 'teaching methods', 'suppliers', 'routes', 'alloys', 'recipes', 'layouts']); if (!clean(B, 0)) return null;
      return nums(`An analysis of variance on ${k} ${what} with ${N} observations in total reports only $F = ${F}$ and a total sum of squares of ${fmt(W + B)}. Find the between-group sum of squares and the estimate of the variance inside a group.`, [['Between', B], ['Variance', w]],
        [`$F = \\dfrac{B/${k - 1}}{W/${N - k}}$, so $B = ${X((F * (k - 1)) / (N - k))}\\,W$, where $B + W = ${W + B}$.`, `$W = ${W + B} / ${X(1 + (F * (k - 1)) / (N - k))} = ${W}$ and $B = ${X(B)}$.`, `The variance inside a group is estimated by $W / (N - k) = ${W} / ${N - k} = ${w}$.`]);
    }],
  ] },
] };

// ---------- 11. Effect sizes, multiple testing and pitfalls
const ch11 = { n: 11, title: 'Effect sizes, multiple testing and pitfalls', skills: [
  { id: 'risk-and-odds', name: 'Risk ratios and odds ratios', lesson: '11.5', rungs: [
    [1350, 60, (r) => {
      const n1 = pick(r, [100, 200, 400, 500, 1000]), n2 = pick(r, [100, 200, 400, 500, 1000]), a = int(r, 5, 60), b = int(r, 5, 80), x1 = (n1 * a) / 100, x2 = (n2 * b) / 100; if (Math.abs(a - b) < 5) return null; const RR = b / a, OR = (b * (100 - a)) / (a * (100 - b)); if (RR > 8 || RR < 0.2) return null; const [who, did] = pick(r, EVENTS);
      return nums(`The table counts how many ${who} ${did}. Find the risk ratio and the odds ratio of B relative to A. Give 2 decimal places.`, [['Risk ratio', round(RR, 2), Math.max(0.006, RR * 0.006)], ['Odds ratio', round(OR, 2), Math.max(0.006, OR * 0.01)]],
        [`Rates: A $${x1}/${n1} = ${X(a / 100)}$, B $${x2}/${n2} = ${X(b / 100)}$.`, `Risk ratio: $${X(b / 100)} / ${X(a / 100)} = ${X(RR, 2)}$.`, `Odds: A $${x1}/${n1 - x1}$, B $${x2}/${n2 - x2}$. Odds ratio: $\\dfrac{${x2} \\times ${n1 - x1}}{${n2 - x2} \\times ${x1}} = ${X(OR, 2)}$.`], table(['Group', 'Yes', 'No'], [['A', x1, n1 - x1], ['B', x2, n2 - x2]]));
    }],
    [1650, 80, (r) => {
      const p = 5 * int(r, 1, 16), OR = pick(r, [0.25, 0.4, 0.5, 0.6, 0.75, 1.5, 1.8, 2, 2.5, 3, 4, 5, 6]), o = (p / (100 - p)) * OR, q = o / (1 + o), what = pick(r, ['Quitting', 'Passing', 'Recovering', 'Renewing', 'Defaulting', 'Relapsing', 'Voting', 'Replying']);
      return nums(`${what} has a rate of ${p}% in the control group. A paper reports an odds ratio of ${OR} for the treated group. Find the treated group's rate in percent, to 1 decimal place, and the risk ratio, to 2 decimal places.`, [['Treated rate (%)', round(100 * q, 1), 0.12], ['Risk ratio', round((100 * q) / p, 2), 0.015]],
        [`Control odds: $${p} / ${100 - p} = ${X(p / (100 - p))}$.`, `Treated odds: $${OR} \\times ${X(p / (100 - p))} = ${X(o)}$.`, `Rate: $${X(o)} / ${X(1 + o)} = ${X(q)}$.`, `Risk ratio: $${X(q)} / ${p / 100} = ${X((100 * q) / p, 2)}$, closer to 1 than the odds ratio.`]);
    }],
  ] },
  { id: 'multiple-testing', name: 'Bonferroni, Holm and Benjamini-Hochberg', rungs: [
    [1650, 120, (r) => {
      const m = int(r, 5, 10), al = pick(r, [0.05, 0.05, 0.1]), s = asc(range(m, (i) => round(r() < 0.75 ? ((i + 1) * al * (0.15 + 1.1 * r())) / m : 0.05 + 0.9 * r(), 3))); if (!distinct(s) || s[0] <= 0) return null;
      const bon = s.filter((p) => p <= al / m).length; let h = 0; while (h < m && s[h] <= al / (m - h)) h++; let b = 0; s.forEach((p, i) => { if (p <= (al * (i + 1)) / m) b = i + 1; });
      if (h === b || bon === b || (bon === h && r() < 0.8) || s.some((p, i) => [m, m - i, m / (i + 1)].some((q) => Math.abs(p - al / q) < 1e-4))) return null; const step = s.slice(0, b).some((p, i) => p > (al * (i + 1)) / m);
      return nums(`The p-values from ${m} tests are ${list(shuffle(r, s))}. At level ${al}, how many are rejected by Bonferroni, by Holm (up from the smallest, dividing ${al} by the number of tests left, until one fails), and by Benjamini-Hochberg (false discovery rate ${al})?`, [['Bonferroni', bon], ['Holm', h], ['Benjamini-Hochberg', b]],
        [`Sorted: ${list(s)}.`, `Bonferroni compares each with $${al} / ${m} = ${X(al / m, 5)}$: ${bon} rejected.`, `Holm compares in turn with $${al}/${m}$, $${al}/${m - 1}$, and so on, and stops at the first failure${h < m ? `: $${s[h]} > ${X(al / (m - h), 5)}$` : ''}. ${h} rejected.`, `Benjamini-Hochberg finds the last $k$ with $p_{(k)} \\le ${X(al / m, 5)}k$: ${b ? `$k = ${b}$, since $${s[b - 1]} \\le ${X((al * b) / m, 5)}$` : 'none'}. All ${b} smallest are rejected${step ? ', even those that miss their own line' : ''}.`]);
    }],
    [1950, 130, (r) => {
      const m = pick(r, [5, 6, 8, 10, 12]), s = asc(range(m, () => round(0.001 + 0.12 * r() ** 1.5, 3))); if (!distinct(s)) return null; const k = int(r, 1, Math.min(4, m - 2)), v = s.map((p, i) => (m * p) / (i + 1)), rest = v.slice(k - 1), q = Math.min(...rest), at = k - 1 + rest.indexOf(q); if (at === k - 1 || q > 0.4) return null;
      return num(`The p-values from ${m} tests are ${list(shuffle(r, s))}. What is the smallest false discovery rate $q$ at which the Benjamini-Hochberg procedure rejects the test with p-value ${s[k - 1]}? Give 3 decimal places.`, round(q, 3),
        [`Sorted, ${s[k - 1]} is number ${k} of ${m}. It is rejected when some $j \\ge ${k}$ has $p_{(j)} \\le qj/${m}$.`, `So the smallest $q$ is the least of $${m}p_{(j)}/j$ over $j \\ge ${k}$.`, `These are ${rest.slice(0, 6).map((x) => P(x, 4)).join(', ')}${rest.length > 6 ? ' and so on' : ''}.`, `The least is at $j = ${at + 1}$: $${m} \\times ${s[at]} / ${at + 1} = ${X(q, 3)}$. Its own line would need $${X(v[k - 1], 4)}$.`], { near: 0.0008 });
    }],
  ] },
  { id: 'false-findings', name: 'How many findings are real', rungs: [
    [1500, 70, (r) => {
      const real = pick(r, [2, 4, 5, 8, 10, 15, 20, 25, 30, 40]), pow = 5 * int(r, 4, 19), al = pick(r, [1, 2, 5, 10]), t = real * pow, f = (100 - real) * al, where = pick(r, ['A lab', 'A growth team', 'A genetics study', 'A drug company', 'A trading desk', 'A search team']);
      return num(`${where} runs many tests at the ${al}% level. ${real}% of the ideas tested are real effects, and a real effect is detected ${pow}% of the time. What percentage of the significant results are false alarms? Give 1 decimal place.`, round((100 * f) / (t + f), 1),
        [`Out of 10,000 tests, ${fmt(real * 100)} are real and ${fmt((100 - real) * 100)} are not.`, `Detected: $${big(real * 100)} \\times ${pow / 100} = ${big(t)}$. False alarms: $${big((100 - real) * 100)} \\times ${al / 100} = ${big(f)}$.`, `$${big(f)} / ${big(t + f)} = ${X(f / (t + f))}$, about ${P((100 * f) / (t + f), 1)}%.`], { near: 0.15, unit: '%' });
    }],
    [1800, 110, (r) => {
      const real = pick(r, [2, 4, 5, 8, 10, 15, 20, 25, 30, 40]), pow = 5 * int(r, 6, 18), goal = pick(r, [75, 80, 90, 95, 96, 98]), al = (real * pow * (100 - goal)) / (goal * (100 - real)); if (al > 30 || al < 0.2) return null; const who = pick(r, ['drug candidates', 'page designs', 'gene variants', 'trading rules', 'survey claims', 'alloys']);
      return num(`${real}% of the ${who} a team tests have a real effect. Its tests have ${pow}% power, and assume this stays fixed. What is the largest significance level at which at least ${goal}% of significant results are real? Answer in percent to 2 decimal places.`, round(al, 2),
        [`Per 100 tests: $${real} \\times ${pow / 100} = ${X((real * pow) / 100)}$ true findings and $${100 - real}\\alpha$ false ones.`, `Need $${100 - real}\\alpha \\le ${X((real * pow) / 100)} \\times ${100 - goal}/${goal} = ${X((real * pow * (100 - goal)) / (100 * goal), 5)}$.`, `$\\alpha \\le ${X(al / 100, 5)}$, that is ${P(al, 2)}%.`], { near: Math.max(0.011, al * 0.01), unit: '%' });
    }],
  ] },
] };

// ---------- 12. Simple linear regression
const ch12 = { n: 12, title: 'Simple linear regression', skills: [
  { id: 'least-squares-line', name: 'Fitting a line by hand', lesson: '12.6', rungs: [
    [1450, 110, (r) => {
      const n = pick(r, [4, 5, 5, 6]), x = asc(range(n, () => int(r, 0, 12))), y = range(n, () => int(r, 1, 25)); if (!distinct(x) || !clean(mean(x), 1) || !clean(mean(y), 1)) return null; const xy = sum(x.map((v, i) => (v - mean(x)) * (y[i] - mean(y)))), b = xy / ss(x), a = mean(y) - b * mean(x); if (!clean(b, 2) || !clean(a, 2) || Math.abs(b) < 0.2) return null;
      return nums('Find the least squares line $\\hat y = b_0 + b_1x$ for these points.', [['Intercept', a, 0.02], ['Slope', b, 0.02]],
        [`$\\bar x = ${X(mean(x))}$, $\\bar y = ${X(mean(y))}$.`, `$S_{xx} = ${X(ss(x))}$ and $S_{xy} = ${X(xy)}$.`, `$b_1 = ${X(xy)} / ${X(ss(x))} = ${X(b)}$.`, `$b_0 = ${X(mean(y))} - ${b < 0 ? `(${X(b)})` : X(b)} \\times ${X(mean(x))} = ${X(a)}$.`], table(['x', 'y'], x.map((v, i) => [v, y[i]])));
    }],
    [1700, 110, (r) => {
      const n = int(r, 5, 30), q = int(r, 2, 12), sxx = q * q, s = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4]), b = pick(r, [-1, 1]) * pick(r, [0.5, 1, 1.5, 2, 2.5, 3]), se = s / q, sse = s * s * (n - 2), syy = b * b * sxx + sse, t = b / se; if (Math.abs(t) > 25) return null;
      return nums(`A least squares line is fitted to ${n} points with $S_{xx} = ${sxx}$, $S_{xy} = ${X(b * sxx)}$ and $S_{yy} = ${X(syy)}$. Find $R^2$, the standard error of the slope, and the t statistic for a slope of zero. Give 3 decimal places for the first two and 2 for the last.`, [['R squared', round(1 - sse / syy, 3), 0.002], ['Standard error', round(se, 3), 0.002], ['t', round(t, 2), Math.max(0.05, Math.abs(t) * (0.0006 / se) + 0.01)]],
        [`Slope: $${X(b * sxx)} / ${sxx} = ${b}$. Residual sum of squares: $${X(syy)} - ${b < 0 ? `(${X(b * sxx)})` : X(b * sxx)}^2 / ${sxx} = ${X(sse)}$.`, `$R^2 = 1 - ${X(sse)} / ${X(syy)} = ${X(1 - sse / syy, 3)}$.`, `$s = \\sqrt{${X(sse)} / ${n - 2}} = ${s}$, so the standard error is $${s} / \\sqrt{${sxx}} = ${X(se, 5)}$.`, `$t = ${b} / ${X(se, 5)} = ${X(t, 2)}$ on ${n - 2} degrees of freedom.`]);
    }],
  ] },
  { id: 'regression-to-the-mean', name: 'Regression to the mean', rungs: [
    [1450, 60, (r) => {
      const mx = int(r, 40, 160), my = int(r, 40, 160), sx = int(r, 4, 20), sy = int(r, 4, 20), R = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), z = pick(r, [-2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5]), x = mx + z * sx, ans = my + R * z * sy, [a, b, w] = pick(r, [['first exam', 'second exam', 'student'], ['spring score', 'autumn score', 'pupil'], ['January rating', 'June rating', 'shop'], ['left-hand grip', 'right-hand grip', 'climber'], ['first lap score', 'second lap score', 'rider']]); if (!clean(x, 1)) return null;
      return num(`Across many cases, the ${a} has mean ${mx} and SD ${sx}, the ${b} has mean ${my} and SD ${sy}, and the correlation is ${R}. For a ${w} whose ${a} is ${P(x)}, what ${b} does the regression line predict?`, ans,
        [`${P(x)} is $(${X(x)} - ${mx}) / ${sx} = ${z}$ SDs from its mean.`, `The prediction is only $${R} \\times ${z < 0 ? `(${z})` : z} = ${X(R * z)}$ SDs from the other mean.`, `$${my} ${z < 0 ? '-' : '+'} ${X(Math.abs(R * z))} \\times ${sy} = ${X(ans)}$.`], { near: 0.06 });
    }],
    [2000, 150, (r) => {
      const R = pick(r, [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) * pick(r, [1, 1, -1]), k = pick(r, [0.5, 1, 2, 2.5, 4, 5]), b = R * k, d = R / k, mx = int(r, 2, 40), my = int(r, 2, 60), a = my - b * mx, c = mx - d * my; if (!clean(b, 2) || !clean(d, 3) || !clean(a, 2) || !clean(c, 2) || Math.abs(b - 1 / d) < 0.05) return null; const lin = (p, q, v) => `${X(p)} ${q < 0 ? '-' : '+'} ${X(Math.abs(q))}${v}`;
      return nums(`From one data set, the regression of $y$ on $x$ is $\\hat y = ${lin(a, b, 'x')}$ and the regression of $x$ on $y$ is $\\hat x = ${lin(c, d, 'y')}$. Find $\\bar x$, $\\bar y$ and the correlation $r$.`, [['Mean of x', mx, 0.05], ['Mean of y', my, 0.05], ['r', R, 0.005]],
        ['Both lines pass through $(\\bar x, \\bar y)$, so solve them together.', `Substituting gives $\\bar x = ${mx}$, $\\bar y = ${my}$.`, `The slopes are $r s_y/s_x$ and $r s_x/s_y$. Their product is $r^2 = ${X(b)} \\times ${d < 0 ? `(${X(d)})` : X(d)} = ${X(R * R)}$.`, `$r$ has the sign of the slopes, so $r = ${X(R)}$. The second line is not the first one rearranged.`]);
    }],
  ] },
  { id: 'prediction-intervals', name: 'The average against one new case', rungs: [
    [1700, 120, (r) => {
      const n = pick(r, [8, 10, 12, 16, 20, 25]), T = { 8: 2.447, 10: 2.306, 12: 2.228, 16: 2.145, 20: 2.101, 25: 2.069 }[n], mx = int(r, 5, 40), d = pick(r, [-1, 1]) * int(r, 1, 6), sxx = int(r, 40, 300), s = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5]), h = 1 / n + (d * d) / sxx; if (mx + d < 1) return null;
      return nums(`A line fitted to ${n} points has residual standard error ${s}, $\\bar x = ${mx}$ and $S_{xx} = ${sxx}$. At $x = ${mx + d}$, find the half-widths of the 95% interval for the average response and for one new response. Use $t^* = ${T}$ and give 2 decimal places.`, [['Average', round(T * s * Math.sqrt(h), 2), 0.03], ['One new case', round(T * s * Math.sqrt(1 + h), 2), 0.05]],
        [`$\\dfrac{1}{${n}} + \\dfrac{(${mx + d} - ${mx})^2}{${sxx}} = ${X(h)}$.`, `Average: $${T} \\times ${s} \\times \\sqrt{${X(h)}} = ${X(T * s * Math.sqrt(h), 2)}$.`, `One new case adds its own noise: $${T} \\times ${s} \\times \\sqrt{${X(1 + h)}} = ${X(T * s * Math.sqrt(1 + h), 2)}$.`]);
    }],
    [1900, 120, (r) => {
      const [p, q, h] = pick(r, [[3, 4, 5], [5, 12, 13], [7, 24, 25], [8, 15, 17], [9, 40, 41], [20, 21, 29]]), k = pick(r, [0.5, 1, 1.5, 2, 2.5]), t = pick(r, [2, 2.1, 2.2, 2.3, 2.4, 2.5]), m = int(r, 40, 300), s = (q * k) / t, what = pick(r, ['delivery time', 'crop yield', 'house price index', 'exam score', 'fuel use', 'repair cost']);
      return nums(`At one value of $x$, a regression gives a 95% interval for the average ${what} of ${P(m - p * k)} to ${P(m + p * k)}, and a 95% prediction interval for one new case of ${P(m - h * k)} to ${P(m + h * k)}. Both use $t^* = ${t}$. Find the residual standard error, and the standard error of the fitted average. Give 2 decimal places.`, [['Residual', round(s, 2), 0.02 + 0.004 * s], ['Fitted average', round((p * k) / t, 2), 0.02]],
        [`Half-widths: $${X(p * k)}$ and $${X(h * k)}$. Divide by $t^*$ to get standard errors.`, `One new case has the error of the fitted average plus its own noise, and variances add: $(${X(h * k)})^2 = (${X(p * k)})^2 + (t^*s)^2$.`, `$t^*s = \\sqrt{${X((h * k) ** 2)} - ${X((p * k) ** 2)}} = ${X(q * k)}$, so $s = ${X(q * k)} / ${t} = ${X(s, 2)}$.`, `Fitted average: $${X(p * k)} / ${t} = ${X((p * k) / t, 2)}$.`]);
    }],
  ] },
] };

// ---------- 13. Multiple and logistic regression
const ch13 = { n: 13, title: 'Multiple and logistic regression', skills: [
  { id: 'normal-equations', name: 'Solving the normal equations', lesson: '13.12', rungs: [
    [1550, 90, (r) => {
      const n = int(r, 4, 9), x = range(n, () => int(r, 0, 6)), A = n, B = sum(x), C = sum(x.map((v) => v * v)), D = A * C - B * B, b0 = int(r, -8, 12), b1 = pick(r, [-3, -2, -1.5, -0.5, 0.5, 1, 1.5, 2, 3, 4]), u = A * b0 + B * b1, v = B * b0 + C * b1; if (!D || !clean(u, 0) || !clean(v, 0) || !b0) return null;
      return nums(`For a line fitted to ${n} points, $X^\\top X = ${texMatrix([[A, B], [B, C]])}$ and $X^\\top y = ${texMatrix([[u], [v]])}$, with the column of ones first. Find the intercept and the slope.`, [['Intercept', b0], ['Slope', b1]],
        [`Solve $${A}b_0 + ${B}b_1 = ${u}$ and $${B}b_0 + ${C}b_1 = ${v}$.`, `Determinant: $${A} \\times ${C} - ${B}^2 = ${D}$.`, `$b_1 = (${A} \\times ${v < 0 ? `(${v})` : v} - ${B} \\times ${u < 0 ? `(${u})` : u}) / ${D} = ${b1}$.`, `$b_0 = (${u} - ${b1 < 0 ? `(${b1})` : b1} \\times ${B}) / ${A} = ${b0}$.`]);
    }],
    [1850, 130, (r) => {
      const a = int(r, 4, 40), c = int(r, 4, 40), b = pick(r, [-1, 1]) * int(r, 1, 30), D = a * c - b * b, b1 = nonz(r, 5), b2 = nonz(r, 5), u = a * b1 + b * b2, v = b * b1 + c * b2; if (D < 5 || !clean(u / a, 2) || Math.abs((b * b2) / a) < 0.5) return null;
      const t = (x) => (x < 0 ? `(${x})` : x);
      return nums(`Two predictors and the response have been centred, so there is no intercept. The sums of products are $S_{11} = ${a}$, $S_{22} = ${c}$, $S_{12} = ${b}$, $S_{1y} = ${u}$, $S_{2y} = ${v}$. Find both coefficients in the fit on $x_1$ and $x_2$, and the slope of $x_1$ when $x_2$ is left out.`, [['Coefficient of x1', b1], ['Coefficient of x2', b2], ['Slope without x2', u / a]],
        [`Normal equations: $${a}b_1 ${b < 0 ? '-' : '+'} ${Math.abs(b)}b_2 = ${u}$ and $${b}b_1 + ${c}b_2 = ${v}$.`, `Determinant $${a} \\times ${c} - ${t(b)}^2 = ${D}$, so $b_1 = (${c} \\times ${t(u)} - ${t(b)} \\times ${t(v)}) / ${D} = ${b1}$ and $b_2 = ${b2}$.`, `Alone: $S_{1y}/S_{11} = ${u}/${a} = ${X(u / a)}$.`, `The gap is $b_2 S_{12}/S_{11} = ${X((b2 * b) / a)}$: leaving out $x_2$ loads its effect onto $x_1$.`]);
    }],
  ] },
  { id: 'dummies-interactions', name: 'Dummy variables and interactions', lesson: '13.5', rungs: [
    [1400, 60, (r) => {
      const b0 = int(r, 20, 90), b = pick(r, [0.5, 1.5, 2, 2.5, 3, 3.5, 4, 5]), e = nonz(r, 20), a = nonz(r, 30), x1 = int(r, 2, 15), x2 = int(r, 2, 15), [base, p, q, unit, xs] = pick(r, [['US', 'EU', 'Asia', 'latency in ms', 'payload in MB'], ['Bus', 'Tram', 'Train', 'journey time in minutes', 'distance in km'], ['Clay', 'Loam', 'Sand', 'yield in kg', 'rainfall in cm'], ['Flat', 'Terrace', 'Villa', 'heating cost in pounds', 'number of rooms']]); if (x1 === x2 || e === a) return null; const ans = b * x1 + e - b * x2 - a, g = (v) => (v < 0 ? '-' : '+') + ' ' + Math.abs(v);
      return num(`A model of ${unit} is $\\hat y = ${b0} ${g(b)}x ${g(e)}d_1 ${g(a)}d_2$, where $x$ is ${xs}, $d_1$ marks ${p} and $d_2$ marks ${q}. The baseline is ${base}. By how much does the prediction for ${p} at $x = ${x1}$ exceed the one for ${q} at $x = ${x2}$? A negative answer means it is lower.`, ans,
        [`${p}: $${b0} ${g(b)} \\times ${x1} ${g(e)} = ${X(b0 + b * x1 + e)}$.`, `${q}: $${b0} ${g(b)} \\times ${x2} ${g(a)} = ${X(b0 + b * x2 + a)}$.`, `Difference: $${X(ans)}$. The intercept and the baseline cancel.`]);
    }],
    [1650, 90, (r) => {
      const b0 = int(r, 10, 60), b = pick(r, [0.5, 1, 1.5, 2, 3, 4]), d = nonz(r, 24), g = pick(r, [-2, -1.5, -1, -0.8, -0.5, 0.4, 0.5, 0.8, 1, 1.5]), cross = -d / g, x0 = int(r, 2, 40); if (cross <= 0 || !clean(cross, 1) || cross > 60 || Math.abs(x0 - cross) < 1) return null; const s = (v) => `${v < 0 ? '-' : '+'} ${Math.abs(v)}`, t = (v) => `${v < 0 ? '-' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}`, [what, xs, one, two] = pick(r, [['response time in ms', 'payload in KB', 'the new server', 'the old server'], ['cost in pounds', 'weight in kg', 'air freight', 'road freight'], ['score', 'hours of study', 'pupils with a tutor', 'pupils without one'], ['fuel in litres', 'load in tonnes', 'the new engine', 'the old engine']]);
      return nums(`A model of ${what} is $\\hat y = ${b0} + ${b === 1 ? '' : b}x ${s(d)}d ${t(g)}xd$, where $x$ is ${xs} and $d = 1$ for ${one}, 0 for ${two}. At $x = ${x0}$, how much higher is the prediction with $d = 1$ than with $d = 0$ (negative if lower)? And at which $x$ are the two equal?`, [['Difference', d + g * x0], ['Equal at x', cross]],
        [`The difference is $${d} ${t(g)}x$. The coefficient $${d}$ alone is the whole difference only at $x = 0$.`, `At $x = ${x0}$: $${d} ${s(g)} \\times ${x0} = ${X(d + g * x0)}$.`, `Zero when $x = ${Math.abs(d)} / ${Math.abs(g)} = ${X(cross)}$.`]);
    }],
  ] },
  { id: 'logistic-odds', name: 'Logistic regression through the odds', lesson: '13', rungs: [
    [1500, 70, (r) => {
      const p = pick(r, [5, 10, 20, 25, 40, 50, 60, 75, 80, 90]), f = pick(r, [0.5, 1.5, 2, 3]), k = int(r, 1, 4), x = int(r, 1, 20), o = (p / (100 - p)) * f ** k, q = o / (1 + o), [what, unit] = pick(r, [['buying', 'minute on the site'], ['passing', 'practice paper'], ['cancelling', 'support ticket'], ['failure', 'year of age'], ['a click', 'extra photo'], ['a claim', 'thousand miles']]);
      return num(`A logistic regression for ${what} has coefficient $\\ln ${f}$ per ${unit}. At $x = ${x}$ the predicted probability is ${p}%. What is it at $x = ${x + k}$? Answer in percent to 1 decimal place.`, round(100 * q, 1),
        [`Odds at $x = ${x}$: $${p} / ${100 - p} = ${X(p / (100 - p))}$.`, `Each step multiplies the odds, not the probability, by $${f}$. After ${k}: $${X(p / (100 - p))} \\times ${f}^{${k}} = ${X(o)}$.`, `Probability: $${X(o)} / ${X(1 + o)} = ${X(q)}$, about ${P(100 * q, 1)}%.`], { near: 0.15, unit: '%' });
    }],
    [1800, 120, (r) => {
      const a = int(r, 1, 6), step = int(r, 1, 3), m = int(r, 2, 3), num0 = int(r, 1, 6), den = int(r, 1, 40), f = pick(r, [2, 3, 4, 1.5]), o1 = num0 / den, o2 = o1 * f, o3 = o2 * f ** m, p1 = (100 * o1) / (1 + o1), p2 = (100 * o2) / (1 + o2), p3 = (100 * o3) / (1 + o3); if (!clean(p1, 0) || !clean(p2, 0) || p3 > 99.5) return null; const [what, x] = pick(r, [['buying', 'minutes on the page'], ['passing', 'hours of study'], ['failure', 'years in use'], ['reply', 'reminders sent'], ['germination', 'days of warmth'], ['default', 'missed bills']]);
      return num(`A logistic regression with one predictor gives a ${P(p1)}% chance of ${what} at ${a} ${x} and ${P(p2)}% at ${a + step}. What does it give at ${a + step + m * step}? Answer in percent to 1 decimal place.`, round(p3, 1),
        [`Odds: $${P(p1)}/${P(100 - p1)} = ${X(o1)}$ and $${P(p2)}/${P(100 - p2)} = ${X(o2)}$.`, `The log-odds are linear in $x$, so every ${step === 1 ? 'step' : `${step} units`} multiplies the odds by $${X(o2)} / ${X(o1)} = ${X(f)}$.`, `${m} more such steps: $${X(o2)} \\times ${X(f)}^{${m}} = ${X(o3)}$.`, `Probability: $${X(o3)} / ${X(1 + o3)}$, about ${P(p3, 1)}%.`], { near: 0.25, unit: '%' });
    }],
  ] },
  { id: 'extra-predictors', name: 'The price of extra predictors', lesson: '13.15', rungs: [
    [1500, 60, (r) => {
      const [R2, q] = pick(r, [[0.36, 0.8], [0.64, 0.6], [0.75, 0.5], [0.84, 0.4], [0.91, 0.3], [0.96, 0.2], [0.99, 0.1], [0.51, 0.7], [0.19, 0.9]]), b = pick(r, [0.8, 1.2, 1.5, 2, 2.4, 3, 4, 5]), se = pick(r, [0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.5, 3]), v = pick(r, ['size', 'income', 'age', 'rainfall', 'speed', 'price', 'distance']); if (b / se > 4) return null;
      return nums(`In a multiple regression the coefficient of ${v} is ${b} with standard error ${se}. Regressing ${v} on the other predictors gives $R^2 = ${R2}$. Find the variance inflation factor, and the t statistic ${v} would have if it were uncorrelated with the others and all else stayed the same. Give 2 decimal places.`, [['Inflation factor', round(1 / (1 - R2), 2), 0.015], ['t statistic', round(b / (se * q), 2), 0.03]],
        [`Inflation factor: $1 / (1 - ${R2}) = ${X(1 / (1 - R2), 2)}$.`, `It multiplies the variance, so the standard error was inflated by $\\sqrt{${X(1 / (1 - R2), 2)}} = ${X(1 / q, 2)}$.`, `Without it: $${se} \\times ${q} = ${X(se * q)}$, and $t = ${b} / ${X(se * q)} = ${X(b / (se * q), 2)}$ instead of $${X(b / se, 2)}$.`]);
    }],
    [1850, 110, (r) => {
      const n = int(r, 15, 60), p = int(r, 1, 6), k = pick(r, [1, 1, 2, 3]), R2 = pick(r, [0.4, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.84, 0.9]), lim = 1 - ((1 - R2) * (n - p - k - 1)) / (n - p - 1); if (lim - R2 < 0.002) return null;
      return num(`A regression on ${n} observations with ${p} predictor${p > 1 ? 's' : ''} and an intercept has $R^2 = ${R2}$. ${k} more predictor${k > 1 ? 's are' : ' is'} added. Above what value must the new $R^2$ be for the adjusted $R^2$ to rise? Use $1 - (1 - R^2)\\dfrac{n-1}{n-p-1}$. Give 4 decimal places.`, round(lim, 4),
        [`Adjusted $R^2$ rises when $(1 - R^2)/(n - p - 1)$ falls. The factor $n - 1$ cancels.`, `Old: $${X(1 - R2)} / ${n - p - 1}$. New divisor: $${n - p - k - 1}$.`, `Need $1 - R^2_{\\text{new}} < ${X(1 - R2)} \\times ${n - p - k - 1} / ${n - p - 1} = ${X(1 - lim, 4)}$.`, `So $R^2_{\\text{new}} > ${X(lim, 4)}$.`], { near: 0.0004 });
    }],
  ] },
] };
function nonz(r, k) { return int(r, 1, k) * (r() < 0.5 ? -1 : 1); }

// ---------- 14. Likelihood, estimation and Bayes
const ch14 = { n: 14, title: 'Likelihood, estimation and Bayes', skills: [
  { id: 'maximum-likelihood', name: 'Maximum likelihood', rungs: [
    [1450, 70, (r) => {
      const t = int(r, 0, 2);
      if (t === 0) { const h = range(3, () => int(r, 1, 9)), k = h.map((x) => int(r, 0, 5 * x)), l = sum(k) / sum(h); if (!clean(l, 2) || !l || !distinct(h) || clean(mean(k.map((x, i) => x / h[i])) - l, 2)) return null; const what = pick(r, ['Faults', 'Emails', 'Arrivals', 'Meteors', 'Calls']); return num(`${what} arrive as a Poisson process with an unknown rate per hour. Three watches of ${h.join(', ')} hours recorded ${k.join(', ')}. What is the maximum likelihood estimate of the hourly rate?`, l, ['Each count is Poisson with mean $\\lambda h_i$, so $\\ell(\\lambda) = \\sum k_i \\ln\\lambda - \\lambda\\sum h_i$ plus a constant.', `$\\ell' = ${sum(k)}/\\lambda - ${sum(h)} = 0$.`, `$\\hat\\lambda = ${sum(k)} / ${sum(h)} = ${X(l)}$. The average of the three separate rates is not the same thing.`]); }
      if (t === 1) { const n = int(r, 4, 6), x = range(n, () => int(r, 1, 14)), p = n / sum(x); if (!clean(p, 3)) return null; const what = pick(r, ['A login', 'A free throw', 'A cold call', 'A connection', 'A seed test']); return num(`${what} is repeated until it first succeeds, independently and with the same chance $p$ each time. In ${n} runs the number of attempts, counting the success, was ${x.join(', ')}. What is the maximum likelihood estimate of $p$?`, p, [`$L(p) = (1-p)^{${sum(x) - n}} p^{${n}}$: ${n} successes and $${sum(x)} - ${n}$ failures.`, `$${n}/p = ${sum(x) - n}/(1-p)$.`, `$\\hat p = ${n} / ${sum(x)} = ${X(p)}$.`]); }
      const n = int(r, 4, 6), m = pick(r, [0, 5, 10, 20]), x = range(n, () => int(r, m - 20, m + 20)), v = mean(x.map((q) => (q - m) ** 2)); if (!clean(v, 1)) return null;
      return num(`Readings of a scale are normal with known mean ${m} and unknown variance. The sample is ${list(x)}. What is the maximum likelihood estimate of the variance?`, v, ['$\\ell(v) = -\\tfrac{n}{2}\\ln v - \\dfrac{\\sum (x_i - \\mu)^2}{2v}$ plus a constant.', `$\\sum (x_i - ${m})^2 = ${sum(x.map((q) => (q - m) ** 2))}$. The mean is known, so use it and not $\\bar x$.`, `Setting $\\ell' = 0$ gives $\\hat v = ${sum(x.map((q) => (q - m) ** 2))} / ${n} = ${X(v)}$.`], { near: 0.02 });
    }],
    [2000, 150, (r) => {
      const t = int(r, 0, 2);
      if (t === 0) { const a = int(r, 2, 60), b = int(r, 2, 80), c = int(r, 2, 60), n = a + b + c, q = (2 * a + b) / (2 * n); if (!clean(q, 3)) return null; const [x, y, z] = pick(r, [['red', 'pink', 'white'], ['type AA', 'type AB', 'type BB'], ['tall', 'medium', 'short']]); return num(`A plant is ${x} with probability $\\theta^2$, ${y} with probability $2\\theta(1-\\theta)$ and ${z} with probability $(1-\\theta)^2$. In a sample there are ${a} ${x}, ${b} ${y} and ${c} ${z}. Find the maximum likelihood estimate of $\\theta$.`, q, [`The likelihood is proportional to $\\theta^{2 \\times ${a} + ${b}}(1-\\theta)^{${b} + 2 \\times ${c}} = \\theta^{${2 * a + b}}(1-\\theta)^{${b + 2 * c}}$.`, `This is a coin with ${2 * a + b} heads in ${2 * n} tosses.`, `$\\hat\\theta = ${2 * a + b} / ${2 * n} = ${X(q)}$.`], { near: 0.002 }); }
      if (t === 1) { const d = int(r, 3, 6), x = asc(range(d, () => int(r, 10, 190))), T = pick(r, [200, 250, 300, 400]), k = int(r, 2, 12), tot = sum(x) + k * T; if (!clean(tot / d, 1)) return null; const what = pick(r, ['bulbs', 'pumps', 'drives', 'batteries', 'fans']); return num(`${d + k} ${what} with exponential lifetimes are tested for ${T} hours. ${d} fail, at ${x.join(', ')} hours. The other ${k} are still working when the test ends. Find the maximum likelihood estimate of the mean lifetime in hours.`, tot / d, ['A failure at $t$ contributes $\\lambda e^{-\\lambda t}$. A survivor contributes only $e^{-\\lambda T}$, the chance of outliving the test.', `$\\ell(\\lambda) = ${d}\\ln\\lambda - \\lambda(${sum(x)} + ${k} \\times ${T})$.`, `The mean is $1/\\hat\\lambda = ${tot} / ${d} = ${X(tot / d)}$ hours. Averaging the failures alone gives ${P(sum(x) / d, 1)}, far too low.`], { near: 0.06 }); }
      const s1 = pick(r, [1, 2, 3]), s2 = pick(r, [2, 3, 4, 6]), n1 = int(r, 1, 6), n2 = int(r, 1, 12), m1 = int(r, 40, 90), m2 = m1 + pick(r, [-1, 1]) * int(r, 2, 12), w1 = n1 / (s1 * s1), w2 = n2 / (s2 * s2), m = (w1 * m1 + w2 * m2) / (w1 + w2); if (s1 === s2 || !clean(m, 2) || clean(m, 0)) return null;
      return num(`Two instruments measure the same quantity $\\mu$ with independent normal errors. The first, with error SD ${s1}, gives an average of ${m1} over ${n1} reading${n1 > 1 ? 's' : ''}. The second, with error SD ${s2}, gives ${m2} over ${n2} reading${n2 > 1 ? 's' : ''}. Find the maximum likelihood estimate of $\\mu$ to 2 decimal places.`, m, [`The log-likelihood is $-\\tfrac12\\sum (x_i - \\mu)^2/\\sigma_i^2$, so each reading has weight $1/\\sigma^2$.`, `Total weights: $${n1}/${s1 * s1}$ and $${n2}/${s2 * s2}$, in the ratio $${X(w1 * s1 * s1 * s2 * s2)} : ${X(w2 * s1 * s1 * s2 * s2)}$.`, `$\\hat\\mu = \\dfrac{${X(w1 * s1 * s1 * s2 * s2)} \\times ${m1} + ${X(w2 * s1 * s1 * s2 * s2)} \\times ${m2}}{${X((w1 + w2) * s1 * s1 * s2 * s2)}} = ${X(m)}$.`], { near: 0.02 });
    }],
  ] },
  { id: 'beta-binomial', name: 'Updating a Beta prior', lesson: '14.13', rungs: [
    [1350, 50, (r) => {
      const a = int(r, 1, 9), b = int(r, 1, 9), n = int(r, 5, 40), k = int(r, 0, n), [who, did] = pick(r, EVENTS), A = a + k, B = b + n - k; if (A < 2 || B < 2 || (a === b && k * 2 === n)) return null;
      return nums(`The prior for a rate is $\\text{Beta}(${a}, ${b})$. Then ${k} of ${n} ${who} ${did}. Find the mean and the mode of the posterior, to 3 decimal places. The mode of $\\text{Beta}(a, b)$ is $(a-1)/(a+b-2)$.`, [['Mean', round(A / (A + B), 3), 0.0015], ['Mode', round((A - 1) / (A + B - 2), 3), 0.0015]],
        [`Add successes to the first number and failures to the second: $\\text{Beta}(${A}, ${B})$.`, `Mean: $${A} / ${A + B} = ${X(A / (A + B), 3)}$.`, `Mode: $${A - 1} / ${A + B - 2} = ${X((A - 1) / (A + B - 2), 3)}$.`]);
    }],
    [1750, 110, (r) => {
      const m0 = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), S = pick(r, [4, 5, 8, 10, 12, 20, 30, 40, 50]), n = 5 * int(r, 2, 20), k = int(r, 1, n - 1), a = m0 * S, q = (a + k) / (S + n); if (!clean(a, 0) || a < 1 || !clean(q, 3) || Math.abs(q - m0) < 0.03) return null; const [who, did] = pick(r, EVENTS);
      return nums(`An analyst starts with a $\\text{Beta}(a, b)$ prior whose mean is ${m0}. After ${k} of ${n} ${who} ${did}, the posterior mean is ${P(q)}. Find $a$ and $b$.`, [['a', a], ['b', S - a]],
        [`Let the prior be worth $S = a + b$ cases, so $a = ${m0}S$.`, `Posterior mean: $(${m0}S + ${k}) / (S + ${n}) = ${X(q)}$.`, `Rearranged: $(${X(q)} - ${m0})S = ${k} - ${X(q)} \\times ${n}$, so $S = ${X(k - q * n)} / ${q < m0 ? `(${X(q - m0)})` : X(q - m0)} = ${S}$.`, `$a = ${m0} \\times ${S} = ${X(a)}$ and $b = ${X(S - a)}$.`]);
    }],
  ] },
  { id: 'bias-variance', name: 'Trading bias for variance', rungs: [
    [1600, 80, (r) => {
      const mu = int(r, 1, 12), sd = int(r, 2, 20), n = pick(r, [4, 5, 8, 10, 16, 20, 25]), c = pick(r, [0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]), v = (sd * sd) / n, m = c * c * v + (1 - c) ** 2 * mu * mu; if (!clean(v, 2) || v < 0.5) return null;
      return nums(`A sample of ${n} is drawn from a population with mean ${mu} and SD ${sd}. Find the mean squared error of $\\bar X$ and of the shrunken estimator $${c}\\bar X$, both as estimators of the mean. Give 2 decimal places.`, [['Sample mean', round(v, 2), 0.006], ['Shrunken', round(m, 2), 0.02]],
        [`$\\bar X$ is unbiased, with variance $${sd * sd} / ${n} = ${X(v)}$.`, `$${c}\\bar X$ has bias $${c} \\times ${mu} - ${mu} = ${X((c - 1) * mu)}$ and variance $${c}^2 \\times ${X(v)} = ${X(c * c * v)}$.`, `Mean squared error: $${X(((c - 1) * mu) ** 2)} + ${X(c * c * v)} = ${X(m, 2)}$. ${m < v ? 'Here the bias pays for itself.' : 'Here the bias costs more than it saves.'}`]);
    }],
    [2100, 180, (r) => {
      const mu = int(r, 1, 14), v0 = int(r, 1, 40), n = pick(r, [4, 5, 9, 10, 16, 20, 25, 40]), s2 = v0 * n, c = (mu * mu) / (mu * mu + v0), m = c * v0; if (c > 0.95 || c < 0.1) return null;
      return nums(`A sample of ${n} comes from a population with mean ${mu} and variance ${s2}. Among estimators $c\\bar X$ of the mean, which $c$ gives the least mean squared error, and what is that error? Give 3 decimal places.`, [['Best c', round(c, 3), 0.002], ['Least error', round(m, 3), 0.006]],
        [`$\\operatorname{Var}(\\bar X) = ${s2} / ${n} = ${v0}$.`, `Error: $${v0}c^2 + ${mu * mu}(1-c)^2$, the variance plus the squared bias.`, `Set the derivative to zero: $${v0}c = ${mu * mu}(1 - c)$, so $c = ${mu * mu} / ${mu * mu + v0} = ${X(c, 3)}$.`, `Least error: $${v0} \\times ${mu * mu} / ${mu * mu + v0} = ${X(m, 3)}$, below $${v0}$ for $\\bar X$. In practice $\\mu$ is unknown, so $c$ must be estimated or come from a prior.`]);
    }],
  ] },
] };

// ---------- 15. Statistics for machine learning
const ch15 = { n: 15, title: 'Statistics for machine learning', skills: [
  { id: 'precision-recall', name: 'Precision, recall and base rates', lesson: '15.10', rungs: [
    [1400, 75, (r) => {
      const TP = int(r, 10, 95), FN = int(r, 5, 60), FP = int(r, 5, 90), TN = 10 * int(r, 10, 90), pr = TP / (TP + FP), re = TP / (TP + FN), f = (2 * TP) / (2 * TP + FP + FN), n = TP + FN + FP + TN, what = pick(r, ['spam filter', 'fraud model', 'fault detector', 'screening test', 'bot detector', 'leak alarm']);
      return nums(`A ${what} is run on ${fmt(n)} cases, of which ${TP + FN} are truly positive. It flags ${TP + FP} cases, and ${fmt(TN + TP)} of all its decisions are correct. Find its precision $P$ (the share of its flags that are right), its recall $R$ (the share of the positives that it flags) and its F1 score, $2PR/(P + R)$. Give 3 decimal places.`, [['Precision', round(pr, 3), 0.002], ['Recall', round(re, 3), 0.002], ['F1', round(f, 3), 0.003]],
        [`Let $t$ be the true positives. False alarms: $${TP + FP} - t$. Misses: $${TP + FN} - t$. Together they are the ${fmt(n)} $-$ ${fmt(TN + TP)} $= ${FP + FN}$ errors.`, `$${2 * TP + FP + FN} - 2t = ${FP + FN}$, so $t = ${TP}$.`, `Precision $${TP}/${TP + FP} = ${X(pr, 3)}$. Recall $${TP}/${TP + FN} = ${X(re, 3)}$.`, `F1 is $2PR/(P + R) = ${X(f, 3)}$. In counts that is $2 \\times ${TP} / (${TP + FP} + ${TP + FN})$.`]);
    }],
    [1850, 130, (r) => {
      const pi1 = pick(r, [10, 20, 25, 40, 50]), re = 5 * int(r, 8, 19), pr = 5 * int(r, 8, 19), pi2 = pick(r, [0.5, 1, 2, 4, 5, 8]), tp = pi1 * re, fp = (tp * (100 - pr)) / pr, fpr = fp / (100 - pi1), new1 = pi2 * re, new2 = (100 - pi2) * fpr, ans = (100 * new1) / (new1 + new2); if (fpr > 40 || fpr < 1) return null; const what = pick(r, ['fraud model', 'cancer screen', 'spam filter', 'fault detector', 'bot detector']);
      return num(`A ${what} was tested on data that were ${pi1}% positive. It had precision ${pr}% and recall ${re}%. In use, only ${pi2}% of cases are positive. The two error rates within each class stay the same. What precision should be expected? Answer in percent to 1 decimal place.`, round(ans, 1),
        [`Per 10,000 test cases: ${fmt(tp)} true positives, so $${X(tp, 0)}(100 - ${pr})/${pr} = ${X(fp, 1)}$ false alarms.`, `False positive rate: $${X(fp, 1)} / ${100 * (100 - pi1)} = ${X(fpr / 100)}$.`, `In use, per 10,000: $${X(new1)}$ true positives and $${X(100 * (100 - pi2))} \\times ${X(fpr / 100)} = ${X(new2, 1)}$ false alarms.`, `Precision: $${X(new1)} / ${X(new1 + new2, 1)}$, about ${P(ans, 1)}%. Recall is unchanged.`], { near: 0.3, unit: '%' });
    }],
  ] },
  { id: 'auc-as-pairs', name: 'AUC as a count of pairs', rungs: [
    [1500, 80, (r) => {
      const n = int(r, 7, 10), s = range(n, () => round(int(r, 2, 19) * 0.05, 2)), y = range(n, () => (r() < 0.5 ? 1 : 0)), a = s.filter((_, i) => y[i]), b = s.filter((_, i) => !y[i]); if (a.length < 3 || b.length < 3) return null; let t = 0, ties = 0; for (const p of a) for (const q of b) { if (p > q) t++; else if (p === q) { t += 0.5; ties++; } } const A = t / (a.length * b.length); if (ties > 2 || A < 0.4 || A > 0.97) return null;
      return num(`Find the AUC of these scores: the chance that a random positive scores above a random negative, with a tie counting one half. Give 3 decimal places.`, round(A, 3),
        [`Positives: ${asc(a).join(', ')}. Negatives: ${asc(b).join(', ')}.`, `Negatives beaten by each positive in turn: ${asc(a).map((p) => X(sum(b.map((q) => (p > q ? 1 : p === q ? 0.5 : 0))))).join(', ')}, total ${X(t)}.`, `$${X(t)} / (${a.length} \\times ${b.length}) = ${X(A, 3)}$.`], { near: 0.002, ...table(['Score', 'Label'], s.map((v, i) => [v, y[i] ? '+' : '−'])) });
    }],
    [1800, 110, (r) => {
      const p = int(r, 4, 20), m = 5 * int(r, 1, 8), w = int(r, Math.ceil(p * m * 0.55), Math.floor(p * m * 0.95)), k = int(r, 1, m - 1), A = w / (p * m), B = (w + k) / ((p + 1) * m); if (!clean(A, 3) || Math.abs(A - B) < 0.004) return null; const what = pick(r, ['ranker', 'credit model', 'diagnostic score', 'churn model', 'match predictor']);
      return num(`A ${what} is tested on ${p} positives and ${m} negatives and has AUC ${P(A)}, with no ties. One more positive case arrives, and its score is above exactly ${k} of the ${m} negatives. What is the new AUC? Give 3 decimal places.`, round(B, 3),
        [`The AUC is the share of positive-negative pairs in the right order: $${X(A)} \\times ${p} \\times ${m} = ${w}$ pairs.`, `The new positive adds ${m} pairs, ${k} of them right.`, `$(${w} + ${k}) / (${p + 1} \\times ${m}) = ${X(B, 3)}$.`], { near: 0.0015 });
    }],
  ] },
  { id: 'ridge-lasso', name: 'Ridge and lasso shrinkage', lesson: '15.13', rungs: [
    [1450, 60, (r) => {
      const l = pick(r, [0.5, 1, 1.5, 2, 3, 4]), b = [pick(r, [-1, 1]) * int(r, 4, 80) / 10, pick(r, [-1, 1]) * int(r, 1, 20) / 10], rr = b.map((x) => x / (1 + l)), la = b.map((x) => Math.sign(x) * Math.max(0, Math.abs(x) - l / 2)); if (b[0] === b[1] || Math.abs(Math.abs(b[1]) - l / 2) < 0.01) return null; const i = r() < 0.5 ? 0 : 1, o = 1 - i;
      return nums(`With uncorrelated predictors scaled so that $X^\\top X = I$, least squares gives coefficients $${b[0]}$ and $${b[1]}$. The loss is $\\sum (y - \\hat y)^2$ plus $\\lambda\\sum\\beta^2$ (ridge) or $\\lambda\\sum|\\beta|$ (lasso), with $\\lambda = ${l}$. Find the ridge value of the ${['first', 'second'][i]} and the lasso values of both. Give 2 decimal places.`, [[`Ridge, ${['first', 'second'][i]}`, round(rr[i], 2), 0.012], ['Lasso, first', la[0], 0.006], ['Lasso, second', la[1], 0.006]],
        [`Ridge minimises $(\\beta - b)^2 + \\lambda\\beta^2$, so divide by $1 + \\lambda$: $${b[i]} / ${1 + l} = ${X(rr[i], 2)}$.`, `Lasso moves each towards zero by $\\lambda/2 = ${l / 2}$ and stops at zero.`, `$${b[0]}$ becomes $${X(la[0], 2)}$. $${b[1]}$ becomes $${X(la[1], 2)}$${la[0] && la[1] ? '' : ': dropped from the model'}.`]);
    }],
    [1950, 120, (r) => {
      const l = pick(r, [0.25, 0.5, 0.6, 1, 1.5, 2, 2.5, 3, 4, 5, 6]), b = (pick(r, [-1, 1]) * int(r, 16, 400)) / 20, rr = b / (1 + l), la = Math.sign(b) * (Math.abs(b) - l / 2); if (Math.abs(b) <= l / 2 || !clean(rr, 2) || Math.abs(Math.abs(rr) - 0.5) < 0.05 || Math.abs(la) < 0.05) return null;
      const A = Math.abs(rr), L = Math.abs(la), s = Math.sign(b); if (Math.abs(l - (L - A) / (A - 0.5)) > 1e-6) return null;
      return nums(`With $X^\\top X = I$ and the loss $\\sum (y - \\hat y)^2$, adding a ridge penalty $\\lambda\\sum\\beta^2$ gives one coefficient as $${X(rr)}$. A lasso penalty $\\lambda\\sum|\\beta|$ with the same $\\lambda$ gives it as $${X(la)}$. Find $\\lambda$ and the least squares coefficient.`, [['Lambda', l, 0.01], ['Least squares', b, 0.01]],
        [`Ridge gives $b/(1+\\lambda)$. Lasso moves $b$ towards zero by $\\lambda/2$.`, `${s < 0 ? 'Work with sizes, since both are negative. ' : ''}$|b| = ${X(A)}(1 + \\lambda) = ${X(L)} + \\lambda/2$.`, `$${X(A - 0.5)}\\lambda = ${X(L - A)}$, so $\\lambda = ${l}$.`, `$b = ${X(rr)} \\times ${1 + l} = ${X(b)}$.`]);
    }],
  ] },
  { id: 'paired-model-test', name: 'Two models on the same test set', lesson: '15.11', rungs: [
    [1650, 90, (r) => {
      const n = pick(r, [200, 400, 500, 1000, 2000]), b = int(r, 12, 70), c = int(r, 8, 60), w = int(r, 10, n / 8), ea = (100 * (c + w)) / n, eb = (100 * (b + w)) / n; if (b === c || !clean(ea, 1) || !clean(eb, 1) || Math.abs(b - c) < 4) return null; const chi = (b - c) ** 2 / (b + c), what = pick(r, ['image', 'speech', 'translation', 'triage', 'spam', 'credit']);
      return nums(`Two ${what} classifiers are tested on the same ${fmt(n)} examples. Model A is right on ${P(100 - ea)}% and model B on ${P(100 - eb)}%. Both are wrong on ${w} examples. Find how many only A got right, how many only B got right, and McNemar's statistic $(b-c)^2/(b+c)$ to 2 decimal places.`, [['Only A right', b], ['Only B right', c], ['Statistic', round(chi, 2), 0.03]],
        [`A is wrong on ${c + w} and B on ${b + w}.`, `Only A right means B alone is wrong: $${b + w} - ${w} = ${b}$. Only B right: $${c + w} - ${w} = ${c}$.`, `$(${b} - ${c})^2 / ${b + c} = ${X(chi, 2)}$. Compare with 3.84 at the 5% level: ${chi > 3.84 ? 'the difference is significant.' : 'the difference could be chance.'} Examples where the models agree carry no information.`]);
    }],
  ] },
] };

// ---------- 16. Formula sheet and decision guide
const TESTS = {
  z2: 'Two-proportion z test', fisher: "Fisher's exact test", mcnemar: "McNemar's test", welch: 'Welch t test', paired: 'Paired t test', anova: 'One-way analysis of variance',
  mw: 'Mann-Whitney U test', gof: 'Chi-square goodness of fit', ind: 'Chi-square test of independence', slope: 't test for a regression slope', one: 'One-sample t test',
};
const DESIGNS = [
  (r) => { const n = 100 * int(r, 8, 90); return ['z2', `${fmt(n)} visitors are assigned at random to each of two ${pick(r, ['prices', 'banners', 'menus', 'layouts'])}. For each visitor you record only whether they ${pick(r, ['bought', 'signed up', 'came back'])}. About ${int(r, 8, 40)}% do.`, ['fisher', 'mcnemar', 'welch', 'paired', 'anova', 'gof', 'slope'], 'A yes or no outcome in two large independent groups: compare two proportions.']; },
  (r) => { const a = int(r, 7, 11), b = int(r, 7, 11), x = int(r, 0, 2), y = int(r, 3, 6); return ['fisher', `${x} of ${a} patients on one drug and ${y} of ${b} on another had a side effect. The patients are different people, assigned at random.`, ['z2', 'mcnemar', 'welch', 'paired', 'gof', 'ind', 'anova'], 'A yes or no outcome with expected counts below 5: the normal approximation is unsafe, so count exactly.']; },
  (r) => { const n = 50 * int(r, 4, 40); return ['mcnemar', `The same ${fmt(n)} ${pick(r, ['scans', 'invoices', 'recordings', 'photos'])} are judged by two ${pick(r, ['models', 'readers', 'methods'])}. For each you record whether each judgement was right or wrong, and you want to know which is right more often.`, ['z2', 'welch', 'paired', 'gof', 'anova', 'mw', 'fisher'], 'A yes or no outcome measured twice on the same items: use only the items where the two disagree.']; },
  (r) => { const a = int(r, 40, 95), b = int(r, 40, 95); return ['welch', `${a} ${pick(r, ['shops', 'plots', 'pupils', 'engines'])} chosen at random get a new ${pick(r, ['layout', 'treatment', 'schedule', 'coating'])} and ${b} others do not. The outcome is a measurement with a roughly bell-shaped spread, wider in one group. You compare the means.`, ['paired', 'z2', 'mcnemar', 'anova', 'gof', 'one', 'slope'], 'A numeric outcome in two independent groups, with no reason to assume equal spread.']; },
  (r) => { const n = int(r, 12, 60); return ['paired', `${n} ${pick(r, ['runners', 'servers', 'patients', 'drivers'])} are each timed before and after a change. The changes look roughly normal. You want to know whether the mean has moved.`, ['welch', 'mw', 'z2', 'anova', 'gof', 'ind', 'slope'], 'Two numbers from the same unit: take the differences and test their mean.']; },
  (r) => { const k = int(r, 3, 6), n = int(r, 12, 40); return ['anova', `${k} ${pick(r, ['fertilisers', 'teaching methods', 'alloys', 'diets'])} are each given to ${n} different units at random. The outcome is a weight, roughly normal with similar spread in every group. You ask first whether any means differ at all.`, ['welch', 'paired', 'z2', 'gof', 'ind', 'mw', 'one'], 'A numeric outcome in three or more independent groups: one test for all the means together.']; },
  (r) => { const a = int(r, 7, 14), b = int(r, 7, 14); return ['mw', `Waiting times for ${a} callers at one branch and ${b} at another are heavily skewed, with one time ${int(r, 8, 30)} times the median. You want a test that uses only the order of the values.`, ['paired', 'anova', 'z2', 'gof', 'welch', 'slope', 'one'], 'Two small independent groups with extreme values: compare ranks, not means.']; },
  (r) => { const n = 10 * int(r, 12, 90), k = int(r, 4, 8); return ['gof', `A ${pick(r, ['supplier', 'game maker', 'brewery', 'paper'])} claims that ${k} types occur in stated proportions. You count the types in one random sample of ${n}, and test the claim.`, ['ind', 'z2', 'anova', 'mcnemar', 'one', 'slope', 'welch'], 'Counts of one categorical variable against stated proportions.']; },
  (r) => { const n = 10 * int(r, 20, 120), k = int(r, 3, 5), c = int(r, 3, 5); return ['ind', `${fmt(n)} people drawn at random are classified by region (${k} regions) and by main way of getting to work (${c} ways). You ask whether the two are related.`, ['gof', 'z2', 'anova', 'slope', 'mcnemar', 'paired', 'welch'], 'Two categorical variables on the same people: compare the counts with row total times column total over the grand total.']; },
  (r) => { const n = int(r, 25, 120); return ['slope', `For ${n} ${pick(r, ['houses', 'trees', 'cars', 'cities'])} you have two measurements each, and a scatter plot shows a cloud about a straight line. You ask whether the average of one changes with the other.`, ['paired', 'welch', 'ind', 'gof', 'anova', 'mw', 'one'], 'Two different numeric variables on each unit: test whether the slope is zero. They are not two readings of one thing, so pairing does not apply.']; },
  (r) => { const n = int(r, 12, 45), t = 5 * int(r, 20, 120); return ['one', `Packets are labelled ${t} g. You weigh ${n} at random. The weights look roughly normal, the true SD is not known, and you test the label.`, ['welch', 'paired', 'z2', 'gof', 'anova', 'mw', 'slope'], 'One numeric sample against a fixed value, with the SD estimated from the data.']; },
];
const ch16 = { n: 16, title: 'Formula sheet and decision guide', skills: [
  { id: 'choose-a-test', name: 'Choosing the test', rungs: [
    [1350, 45, (r) => { const [key, ask, wrong, why] = pick(r, DESIGNS)(r); return { kind: 'pick', ask: `${ask} Which test fits best?`, ...choices(r, TESTS[key], wrong.map((w) => TESTS[w])), steps: [why, `${TESTS[key]}.`] }; }],
  ] },
  { id: 'sample-size', name: 'Planning the sample size', lesson: '9.6', rungs: [
    [1500, 80, (r) => {
      const sd = int(r, 4, 40), d = pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), raw = (2 * 7.84 * sd * sd) / (d * d), n = Math.ceil(raw - 1e-9), [thing, unit] = pick(r, THINGS); if (d > sd || raw > 5000 || Math.abs(raw - Math.round(raw)) < 0.02) return null;
      return num(`${thing} have SD ${sd} ${unit} in both of two groups. How many observations per group give 80% power to detect a true difference in means of ${d} ${unit}, in a two-sided 5% test? The true difference must be $1.96 + 0.84 = 2.8$ standard errors. Round up.`, n,
        [`Standard error of the difference: $${sd}\\sqrt{2/n}$.`, `$${d} \\ge 2.8 \\times ${sd}\\sqrt{2/n}$ gives $n \\ge 2 \\times 2.8^2 \\times ${sd}^2 / ${d}^2$.`, `$${X(2 * 7.84 * sd * sd, 2)} / ${d * d} = ${X(raw, 2)}$, so ${fmt(n)} per group.`], { near: Math.max(0.4, n * 0.003) });
    }],
    [1850, 130, (r) => {
      const n1 = pick(r, [40, 50, 60, 80, 90, 100, 120, 150, 200, 300]), n2 = int(r, 20, 600), sd = pick(r, [5, 6, 8, 10, 12, 15, 20]), hm = 1 / n1 + 1 / n2, d = round(2.8 * sd * Math.sqrt(hm) + 0.02, 1), raw = 1 / ((d / (2.8 * sd)) ** 2 - 1 / n1), n = Math.ceil(raw - 1e-9); if (raw < 15 || raw > 900 || n === n1 || Math.abs(raw - Math.round(raw)) < 0.05 || clean((7.84 * sd * sd) / (d * d), 0)) return null; const low = Math.ceil((7.84 * sd * sd) / (d * d)), [thing, unit] = pick(r, THINGS);
      return nums(`${thing} have SD ${sd} ${unit} in both groups. The control group is fixed at ${n1}. A true difference of ${P(d)} ${unit} should be 2.8 standard errors. How many treated units are needed (round up)? And what is the smallest control group for which any number of treated units could be enough?`, [['Treated units', n, Math.max(0.4, n * 0.02)], ['Smallest control group', low]],
        [`Need $${sd}\\sqrt{1/${n1} + 1/m} = ${X(d)} / 2.8 = ${X(d / 2.8)}$.`, `$1/${n1} + 1/m = ${X((d / 2.8 / sd) ** 2, 6)}$, so $1/m = ${X(1 / raw, 6)}$ and $m = ${X(raw, 1)}$, which rounds up to ${n}.`, `With a huge treated group the $1/m$ term vanishes, but $1/n_1$ must still be below $${X((d / 2.8 / sd) ** 2, 6)}$: $n_1 > ${X((7.84 * sd * sd) / (d * d), 2)}$, so at least ${low}.`]);
    }],
  ] },
] };

// ---------- The second pass: more skills for each chapter, kept in ./statistics/. From chapter 6 on, a part can also export
// film (the lesson an older skill goes with) and redone (rungs of the first version it replaces: skill id, then rung number).
const PARTS = [c6, c7, c8, c9, c10, c11, c12, c13, c14, c15, c16], MORE = { 1: more1, 2: more2, 3: more3, 4: more4, 5: more5, ...Object.fromEntries(PARTS.map((c, i) => [i + 6, c.default])) };
const REDONE = Object.assign({ 'design-flaws': { 0: [1500, 70, audit] } }, ...PARTS.map((c) => c.redone ?? {}));
const FILM = Object.assign({ 'density-histogram': '1.1', 'cut-axis': '1', 'sample-variance': '2.1', 'robust-centre': '2', 'squared-loss': '2.1', 'quantile-rule': '3', 'box-plot-fences': '3', correlation: '4.1', 'simpsons-paradox': '4', 'stratified-sampling': '5.1', 'missing-data-bounds': '5', 'design-flaws': '5.2' }, ...PARTS.map((c) => c.film ?? {}));
const deeper = (k) => ({ ...k, ...(FILM[k.id] ? { lesson: FILM[k.id] } : {}), rungs: k.rungs.map((g, i) => REDONE[k.id]?.[i] ?? g).map(([rating, secs, make]) => [rating, secs, ending(make, `${k.id} at ${rating}`)]) });
export default { id: 'statistics', name: 'Statistics', chapters: [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11, ch12, ch13, ch14, ch15, ch16].map((c) => ({ ...c, skills: [...c.skills, ...(MORE[c.n] ?? []), ...(extra[c.n] ?? []), ...(gaps[c.n] ?? []), ...(seen[c.n] ?? []), ...(ideas[c.n] ?? []), ...(practice[c.n] ?? [])].map(deeper) })) };
