// Skills for parts of chapters 1, 3, 4, 5, 8 and 15 that an independent reader found missing: pictures to read, tiny samples,
// stable assignment, the returning bombers, double descent and weight decay.
import { int, pick, sample, shuffle, round, P, X, gb, sum, mean, asc, range, list, cap, num, nums, table, code, pickOf, fixed, verdict, plot, histogram, binom, binomUpTo, gauss, median, ord, THINGS, WHAT } from './kit.js';
import { shaped } from './ch01.js';

// ---------- Histograms described in four steps
const NAMES = { sym: 'Symmetric', right: 'Skewed right', left: 'Skewed left', two: 'Two peaks' };
/** A histogram, perhaps with a few values far out, and what the four questions say about it. */
function described(r) {
  const kind = pick(r, Object.keys(NAMES)), H = shaped(r, kind), { w, h } = H, far = r() < 0.5, low = kind === 'left', gap = int(r, 3, 4), few = int(r, 2, 3);
  if (low && H.edges[0] < w * (gap + 2)) return null;
  const n = sum(h), run = (share) => { let best = null; for (let i = 0; i < h.length; i++) for (let j = i, s = 0; j < h.length; j++) { s += h[j]; if (s >= share * n) { if (!best || j - i < best[1] - best[0] || (j - i === best[1] - best[0] && s > best[2])) best = [i, j, s]; break; } } return best; };
  let acc = 0, k = 0; while (acc + h[k] < n / 2) acc += h[k++];
  const at = H.edges[k] + (w * (n / 2 - acc)) / h[k], centre = Math.round(at / w) * w, [i, j] = run(0.8), E = H.edges, pad = range(gap, () => 0);
  const edges = !far ? E : low ? range(gap + 1 + E.length, (m) => E[0] + (m - gap - 1) * w) : range(gap + 1 + E.length, (m) => E[0] + m * w), hs = !far ? h : low ? [few, ...pad, ...h] : [...h, ...pad, few];
  return { kind, w, h, far, low, E, centre, from: E[i], to: E[j + 1], bins: j - i + 1, edges, hs, out: low ? E[0] - (gap + 1) * w : E.at(-1) + gap * w, few, n, i, j };
}
const portrait = (kind, c, a, b, out) => `${NAMES[kind]}; centre near ${gb(c)}; most values from ${gb(a)} to ${gb(b)}; ${out === null ? 'nothing far out' : `a few far out, near ${gb(out)}`}`;

// ---------- Stem-and-leaf plots
/** Values for a small plot: stems s0 on, with some rows perhaps empty. */
const leaves = (r, stems, n) => { const s0 = int(r, 1, 5), v = range(n, () => 10 * (s0 + int(r, 0, stems - 1)) + int(r, 0, 9)); return { s0, v }; };
const drawn = (v) => { const s = asc(v), a = Math.floor(s[0] / 10), b = Math.floor(s.at(-1) / 10); return range(b - a + 1, (i) => [a + i, s.filter((x) => Math.floor(x / 10) === a + i).map((x) => x % 10)]); };
const inked = (rows) => rows.map(([s, l]) => `${s} | ${l.join(' ')}`);

// ---------- Violins
const G = (x, m, s) => Math.exp(-(((x - m) / s) ** 2) / 2) / s;
/** Parts of a density: [weight, centre, spread]. */
const dens = (parts) => (x) => sum(parts.map(([p, m, s]) => p * G(x, m, s))) / Math.sqrt(2 * Math.PI);
/** The median, over a stretch wide enough to hold both tails in full. */
const middle = (parts) => { const f = dens(parts), lo = -100, hi = 200, N = 1800, d = (hi - lo) / N, a = range(N, (i) => f(lo + (i + 0.5) * d)), T = sum(a); let s = 0, i = 0; while (s + a[i] < T / 2) s += a[i++]; return lo + (i + (T / 2 - s) / a[i]) * d; };
/** Violins side by side, each of the same area, with a dot at the median. The x axis runs backwards, from a large number to a small one, because then no numbers are written under it. The groups are named by their place, left to right. */
function violins(list, top) {
  const n = list.length, wide = Math.max(...list.flatMap(([, p]) => range(81, (i) => dens(p)((top * i) / 80))));
  const curves = list.map(([, p], k) => { const c = n - k - 0.5, w = range(161, (i) => [(top * i) / 160, (0.45 * dens(p)((top * i) / 160)) / wide]).filter(([, v]) => v > 0.004); return [...w.map(([y, v]) => [round(c + v, 3), round(y, 2)]), ...w.reverse().map(([y, v]) => [round(c - v, 3), round(y, 2)]), [round(c + w.at(-1)[1], 3), round(w.at(-1)[0], 2)]]; });
  return plot([n, 0], [0, top], curves, list.map(([, p], k) => [n - k - 0.5, round(middle(p), 1)]));
}

// ---------- Four data sets with one summary
/** n points with mean 0, SD 1 on both axes, and correlation exactly rho. */
function sameNumbers(r, kind, n, rho) {
  const norm = (v) => { const m = mean(v), s = Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / (n - 1)); return v.map((x) => (x - m) / s); }, dot = (a, b) => sum(a.map((x, i) => x * b[i]));
  const lone = int(r, 6, n - 3), x = norm(kind === 'lever' ? range(n, (i) => (i === n - 1 ? 1 : 0)) : range(n, (i) => i + (kind === 'line' ? 0.5 * r() : 0)));
  // A loose line must not look bent, nor have a stray point: of 30 tries keep the first with neither, or else the straightest.
  const bent = (v) => { const q = norm(x.map((t) => t * t)), f = norm(v); return Math.abs(dot(q, f)) / (n - 1) + (Math.max(...f.map(Math.abs)) > 2 ? 1 : 0); }, loose = () => { let best = null; for (let i = 0; i < 30; i++) { const v = range(n, () => gauss(r)), b = bent(v); if (!best || b < best[1]) best = [v, b]; if (b < 0.2) break; } return best[0]; };
  const e = kind === 'line' ? loose() : kind === 'curve' ? x.map((v) => -v * v) : kind === 'outlier' ? range(n, (i) => (i === lone ? 1 : 0)) : range(n, (i) => (i === n - 1 ? 0 : gauss(r))), c = norm(e), k = dot(c, x) / dot(x, x), u = norm(c.map((v, i) => v - k * x[i]));
  return x.map((v, i) => [v, rho * v + Math.sqrt(1 - rho * rho) * u[i]]);
}
const MIX = ['line', 'curve', 'outlier', 'lever'];

// ---------- Segmented bars
const SEG = [['Time to an answer', ['fast', 'same day', 'late'], 'FSL', [['Email', 'Chat'], ['Phone', 'Email'], ['Chat', 'Phone']], 'tickets'], ['Result of a visit', ['bought', 'saved', 'left'], 'BSL', [['Phone', 'Laptop'], ['New', 'Returning'], ['Advert', 'Search']], 'visits'], ['State on arrival', ['whole', 'dented', 'broken'], 'WDB', [['Road', 'Rail'], ['Box', 'Tube'], ['Air', 'Sea']], 'parcels'], ['Outcome', ['cured', 'better', 'same'], 'CBS', [['Drug', 'Placebo'], ['Old plan', 'New plan'], ['Home', 'Ward']], 'patients']];
const bar = (name, k, L, w) => `${name.padEnd(w)} ${k.map((c, i) => L[i].repeat(c)).join('')}`;
const bars = (names, ks, L) => code(names.map((n, i) => bar(n, ks[i], L, Math.max(...names.map((x) => x.length)))));
const split20 = (r) => { const a = int(r, 3, 14), b = int(r, 2, 17 - a + 1); return [a, b, 20 - a - b]; };
const segs = (r) => { const [title, seg, L, pairs, things] = pick(r, SEG), names = shuffle(r, pick(r, pairs)); return { title, seg, L, names, things, key: seg.map((s, i) => `${L[i]} ${s}`).join(', ') }; };

// ---------- Assignment
const TESTS = ['new checkout', 'dark theme', 'shorter form', 'price page', 'search box', 'welcome tour', 'larger photo', 'one-click button'];

// ---------- Bombers
const ZONES = ['wings', 'tail', 'fuselage', 'engines', 'cockpit', 'fuel tanks'];

export const seen = {
  1: [
    { id: 'describe-histogram', name: 'Shape, centre, spread, surprises', lesson: '1.7', rungs: [
      [1250, 50, (r) => {
        const D = described(r); if (!D) return null;
        const { kind, w, far, centre: c, from: a, to: b, out, bins, E } = D, [thing, unit] = pick(r, THINGS), else_ = pick(r, Object.keys(NAMES).filter((k) => k !== kind)), off = c - E[0] > E.at(-1) - c ? -3 * w : 3 * w, end = far ? out : (E.at(-1) - 0) + 3 * w;
        if (bins < 4) return null;
        const half = Math.floor(bins / 2) * w, narrow = D.low || kind === 'left' ? [a, a + half] : [b - half, b];
        const wrongs = [portrait(else_, c, a, b, far ? out : null), portrait(kind, c + off, a, b, far ? out : null), portrait(kind, c, ...narrow, far ? out : null), portrait(kind, c, a, b, far ? null : end)];
        return pickOf(r, `${thing} (${unit}), as a histogram. Which description is right in all four parts: shape, centre, spread, and anything unusual?`, portrait(kind, c, a, b, far ? out : null), sample(r, wrongs, 3), [
          `Shape: ${{ sym: 'the two sides mirror each other round one peak', right: 'the long thin side reaches towards large values', left: 'the long thin side reaches towards small values', two: 'there are two peaks with a valley between them' }[kind]}.`,
          `Centre: about half the area lies on each side of ${gb(c)}.`,
          `Spread: the bars from ${gb(a)} to ${gb(b)} hold about ${P(100 * sum(D.h.slice(D.i, D.j + 1)) / D.n, 0)}% of the values.`,
          far ? `Unusual: ${D.few} values stand apart near ${gb(out)}, beyond a gap. Look into them before computing anything.` : 'Unusual: no bar stands apart from the rest.',
          'Taking the four in the same order every time makes sure none is forgotten.',
        ], histogram(D.edges, D.hs));
      }],
      [1350, 80, (r) => {
        const w = pick(r, [5, 10, 20, 50]), s = w * int(r, 1, 9), h = [int(r, 2, 9), int(r, 10, 25), int(r, 10, 25), int(r, 2, 9), 0, int(r, 1, 2)], n = sum(h), [thing, unit] = pick(r, THINGS); let acc = 0, k = 0; while (acc + h[k] < n / 2) acc += h[k++];
        if (Math.abs(acc - n / 2) < 1 || Math.abs(acc + h[k] - n / 2) < 1) return null;
        return nums(`${thing} (${unit}) in equal bins. Work through centre, spread and surprises: where does the bin with the median start, how long is the stretch covered by all the bins that hold values, and how long is it without the bin that stands apart?`, [['Median bin starts at', s + k * w], ['Whole stretch', 6 * w], ['Without the odd bin', 4 * w]], [
          `There are ${n} values, so the median has about ${P(n / 2)} on each side. ${acc} lie below ${s + k * w} and ${acc + h[k]} below ${s + (k + 1) * w}.`,
          `All the bins run from ${s} to ${s + 6 * w}: ${6 * w} ${unit}. Without the last one they run from ${s} to ${s + 4 * w}: ${4 * w}.`,
          `${h[5] === 1 ? 'One value' : `${h[5]} values`} out of ${n} made the stretch half as long again, and hardly moved the median. That is why anything unusual is reported on its own.`,
        ], table(['From, to', 'Count'], h.map((c, i) => [`${s + i * w} to ${s + (i + 1) * w}`, c])));
      }],
      [1450, 50, (r) => {
        const D = described(r); if (!D) return null;
        const { kind, far } = D, at = kind === 'two' ? 2 : far ? 3 : kind === 'sym' ? 0 : 1; if (kind === 'two' && far) return null;
        const [thing, unit] = pick(r, THINGS);
        return fixed(`${thing} (${unit}), as a histogram. You have read off its shape, centre, spread and anything unusual. What is the best next step?`, ['Report the mean and the SD', 'Report the median and the quartiles', 'Find out what splits the values, and summarise each group', 'Look into the values that stand apart, then summarise the rest'], at, [
          ['One peak, even sides and nothing far out: here the mean and the SD say nearly everything.', 'One long tail pulls the mean and stretches the SD. The median and the quartiles describe where the values are.', 'With two peaks the centre falls where few values are. No single centre is typical, so look for the two groups first.', 'Values beyond a gap may be slips, or cases of another kind, or the most interesting ones of all. Decide which before they enter any mean.'][at],
          'The picture decides which numbers are worth computing, so it comes first.',
        ], { data: { at }, ...histogram(D.edges, D.hs) });
      }],
    ] },
    { id: 'build-stem-plot', name: 'Building a stem-and-leaf plot', lesson: '1.6', rungs: [
      [1100, 60, (r) => {
        const { v } = leaves(r, 4, int(r, 10, 13)), R = drawn(v), [s, l] = pick(r, R), [thing, unit] = pick(r, THINGS); if (l.length < 3 || new Set(l).size === 1) return null;
        const raw = v.filter((x) => Math.floor(x / 10) === s).map((x) => x % 10);
        return { kind: 'text', ask: `${thing} (${unit}): ${list(v)}. You build a stem-and-leaf plot with the tens as stems. Which leaves go on the row for stem ${s}, in order?`, answer: l.join(' '), hint: 'Digits with spaces, such as 0 3 3 8', steps: [
          `The values from ${10 * s} to ${10 * s + 9} are ${raw.map((x) => 10 * s + x).join(', ')}.`, `Their units digits, smallest first: ${l.join(' ')}.`, new Set(l).size < l.length ? 'A value that occurs twice gets two leaves. Otherwise the length of the row would no longer count the values.' : 'Every value keeps its own leaf, so the row is as long as the number of values in it.'] };
      }],
      [1250, 70, (r) => {
        const { v } = leaves(r, 6, int(r, 9, 12)), R = drawn(v), empty = R.filter(([, l]) => !l.length).length, long = Math.max(...R.map(([, l]) => l.length)), best = R.filter(([, l]) => l.length === long), [thing, unit] = pick(r, THINGS); if (!empty || best.length > 1) return null;
        return nums(`${thing} (${unit}): ${list(v)}. In a stem-and-leaf plot with the tens as stems, how many rows are there from the first to the last, and which stem has the longest row?`, [['Rows', R.length], ['Longest at stem', best[0][0]]], [
          `The smallest value is ${Math.min(...v)} and the largest ${Math.max(...v)}, so the stems run from ${R[0][0]} to ${R.at(-1)[0]}: ${R.length} rows.`,
          `${empty === 1 ? 'One of them is' : `${empty} of them are`} empty and still ${empty === 1 ? 'gets its' : 'get their'} place. Leaving ${empty === 1 ? 'it' : 'them'} out would hide a gap in the data.`,
          `Stem ${best[0][0]} has ${long} leaves. Turned on its side, the plot is a histogram with bins of width 10.`,
        ]);
      }],
      [1400, 70, (r) => {
        const { v } = leaves(r, 4, int(r, 10, 13)), R = drawn(v), [thing] = pick(r, THINGS), how = pick(r, ['twin', 'order', 'moved']); if (R.length !== 4 || R.some(([, l]) => l.length < 2)) return null;
        const can = range(4).filter((i) => { const l = R[i][1]; return how === 'twin' ? new Set(l).size < l.length : how === 'order' ? new Set(l).size > 1 && l.length > 2 : true; }); if (!can.length) return null;
        const k = pick(r, can), l = [...R[k][1]];
        if (how === 'twin') l.splice(l.findIndex((x, i) => l[i + 1] === x), 1); else if (how === 'order') { const i = l.findIndex((x, j) => j < l.length - 1 && l[j + 1] !== x); [l[i], l[i + 1]] = [l[i + 1], l[i]]; } else { const i = int(r, 0, l.length - 1), t = (l[i] + int(r, 1, 9)) % 10; l[i] = t; l.sort((a, b) => a - b); if (l.join() === R[k][1].join()) return null; }
        const shown = R.map((row, i) => (i === k ? [row[0], l] : row));
        return fixed(`${thing}: ${list(v)}. Someone built the plot below, with the tens as stems. One row is wrong. Which?`, R.map(([s]) => `The row for ${s}`), k, [
          `The values in the ${10 * R[k][0]}s are ${v.filter((x) => Math.floor(x / 10) === R[k][0]).join(', ')}, so the row should be ${R[k][1].join(' ')}. It reads ${l.join(' ')}.`,
          { twin: 'A repeated value was written once. Each value needs a leaf of its own.', order: 'The leaves are out of order, so the median can no longer be found by counting along.', moved: 'One leaf shows a digit that is not in the data.' }[how],
          'Counting the leaves and comparing with the number of values catches many slips.',
        ], code(inked(shown)));
      }],
    ] },
  ],
  3: [
    { id: 'compare-violins', name: 'Comparing groups by their violins', lesson: '3.10', rungs: [
      [1250, 45, (r) => {
        const one = [[1, int(r, 35, 60), int(r, 9, 13)]], g = int(r, 23, 27), b0 = int(r, 46, 54), two = [[0.5, b0 - g, int(r, 5, 7)], [0.5, b0 + g, int(r, 5, 7)]], t0 = int(r, 16, 24), tail = [[0.5, t0, 5], [0.3, t0 + 8, 9], [0.2, t0 + 20, 16]], calm = [[1, int(r, 30, 66), int(r, 4, 5)]];
        const what = pick(r, ['two', 'two', 'tail', 'calm', 'top']), none = what === 'two' && r() < 0.35, kinds = shuffle(r, none ? [one, tail, calm] : [[two, one, tail], [two, tail, calm], [two, one, calm]][what === 'tail' ? int(r, 0, 1) : what === 'calm' ? int(r, 1, 2) : int(r, 0, 2)]);
        const L = ['left', 'middle', 'right'], md = kinds.map((p) => middle(p)), high = md.indexOf(Math.max(...md)), next = Math.max(...md.filter((_, i) => i !== high)); if (what === 'top' && md[high] - next < 8) return null;
        const at = none ? 3 : what === 'two' ? kinds.indexOf(two) : what === 'tail' ? kinds.indexOf(tail) : what === 'calm' ? kinds.indexOf(calm) : high, [thing, unit] = pick(r, THINGS);
        return fixed(`${thing} (${unit}) in three groups, as violins. The dot marks the median. Which group ${{ two: 'falls into two separate clusters', tail: 'has one peak and a long tail towards large values', calm: 'has the values packed most closely together', top: 'has the highest median' }[what]}?`, ['The left one', 'The middle one', 'The right one', 'None of them'], at, [
          'A violin is a smoothed histogram turned on its side and mirrored. Where it is wide, values are common; where it is narrow, they are rare.',
          { two: none ? 'Every one of these has a single bulge, so none falls into two clusters.' : `The ${L[at]} one is wide in two places with a narrow waist between them. That is two clusters.`, tail: `The ${L[at]} one is wide low down and thins out slowly towards the top.`, calm: `The ${L[at]} one is short and wide: all its values lie in a small stretch.`, top: `The ${L[at]} dot is highest, near ${P(md[at], 0)}.` }[what],
          what === 'top' ? 'The widest place is where values are most common. It need not be at the median.' : 'A box plot shows the quartiles, and would leave most of this out.',
        ], { data: { at }, ...violins(kinds.map((p, i) => [L[i], p]), 100) });
      }],
      [1450, 60, (r) => {
        const m = int(r, 42, 58), g = int(r, 20, 27), [A, B] = shuffle(r, ['left', 'right']), plainOne = [[1, m, int(r, 10, 13)]], two = [[0.5, m - g, 6], [0.5, m + g, 6]], [thing, unit] = pick(r, THINGS), pair = [[A, plainOne], [B, two]].sort((x, y) => (x[0] < y[0] ? -1 : 1));
        return verdict(r, `${thing} (${unit}) in two groups, as violins of equal area. The dot marks the median. Which statement is right?`, [
          [`The medians are about equal, although the groups are very different`, true, `Both dots are near ${m}. The median is one number, and it cannot carry the shape.`],
          [`Hardly any value in the ${B} group lies close to the median of that group`, true, `The ${B} violin has a narrow waist at its dot. The median lies in the gap between two clusters.`],
          [`A box plot of the ${B} group would show one long box and hide the two clusters`, true, 'A box plot is drawn from five numbers. None of them says that the middle is nearly empty.'],
          [`The ${B} group has more values than the ${A} one, since its violin is longer`, false, 'The length shows how far the values reach. A violin shows shares, not counts, so the size of a group has to be written beside it.'],
          [`The left half of a violin shows one group of values and the right half another`, false, 'The right half is the mirror image of the left. It adds nothing but symmetry.'],
          [`The middle half of the ${B} group is packed around its median`, false, `The middle half of that group reaches from one cluster to the other. Few of its values are near the dot.`],
          [`A typical value in the ${B} group is much higher than one in the ${A} group`, false, `The medians agree. The ${B} group has one cluster above the other group's centre and one below it.`],
        ], { ...violins(pair, 100), flip: true });
      }],
      [1550, 70, (r) => {
        const a = int(r, 18, 34), b = a + int(r, 30, 45), p = pick(r, [0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8]), m = p * a + (1 - p) * b, [thing, unit] = pick(r, THINGS), parts = [[p, a, 4.5], [1 - p, b, 4.5]]; if (Math.min(m - a, b - m) < 9) return null;
        return nums(`${thing} (${unit}), as a violin with its median marked. ${P(100 * p)}% of the values belong to the lower cluster, which averages ${a}; the rest average ${b}. What is the mean of all the values, and how far is it from the average of the nearer cluster?`, [['Mean', m], ['Distance', Math.min(m - a, b - m)]], [
          `Each cluster counts by its share: $${p} \\times ${a} + ${X(1 - p)} \\times ${b} = ${X(m)}$.`,
          `That is ${P(m - a)} above the lower cluster and ${P(b - m)} below the upper one.`,
          `The violin is narrow at ${P(m, 0)}: the mean describes a value that hardly occurs. Report the two clusters and their shares.`,
        ], violins([['', parts]], 100));
      }],
    ] },
  ],
  4: [
    { id: 'same-numbers', name: 'Same numbers, different pictures', lesson: '4.4', rungs: [
      [1300, 50, (r) => {
        const rho = int(r, 70, 88) / 100, n = 11, bad = pick(r, [0, 0, 1, 1, 2, 3]), odd = sample(r, range(4), bad), kinds = shuffle(r, MIX), mx = int(r, 6, 60), my = int(r, 6, 60), sx = int(r, 11, 60) / 10, sy = int(r, 11, 60) / 10, L = 'ABCD', S = 7.2;
        const clouds = kinds.map((k, i) => sameNumbers(r, k, n, rho).map(([a, b]) => [a, odd.includes(i) ? -b : b]));
        const points = clouds.flatMap((c, i) => { const ox = (i % 2) * S + 3.5, oy = (i < 2 ? S : 0) + 3.4; return c.map(([a, b]) => [round(2 * S - (ox + a), 3), round(2 * S - (oy + b), 3)]); }), names = range(4, (i) => [round(2 * S - ((i % 2) * S + 0.25), 3), round(2 * S - ((i < 2 ? S : 0) + 0.3), 3), L[i]]);
        void names;
        // Both axes run backwards, from a large number to a small one: no scale is then written, and the positions are turned round to match.
        return fixed(`Four sets of ${n} points, drawn to one scale. A report says: mean of $x$ ${mx}, mean of $y$ ${my}, SDs ${P(sx)} and ${P(sy)}, $r = ${rho}$. Each square is centred on these two means. How many of the four can have this summary?`, ['One', 'Two', 'Three', 'All four'], 3 - bad, [
          bad ? `In ${bad === 1 ? 'one square' : `${bad} squares`} the points fall from left to right, so $r$ is negative there. ${bad === 1 ? 'That one is' : 'Those are'} ruled out.` : 'In every square the points rise from left to right about equally clearly. Nothing in the summary rules any of them out.',
          bad === 3 ? 'The one that is left has exactly these means, SDs and $r$.' : `${bad ? `The other ${bad === 1 ? 'three' : 'two'}` : 'All four'} have exactly the same means, SDs and $r$, though they look quite different. A loose line, a bend, a tight line with one stray point, and a column with one point far away can all give these numbers.`,
          'A correlation is a sum over all the points. Very different patterns can add up to the same number, so plot the data before you quote it.',
        ], { data: { bad }, ...plot([2 * S, 0], [2 * S, 0], [[[S, 0], [S, 2 * S]], [[0, S], [2 * S, S]]], points) });
      }],
      [1400, 50, (r) => {
        const at = int(r, 0, 3), n = int(r, 11, 16), rho = int(r, 72, 88) / 100, mx = int(r, 20, 60), my = int(r, 20, 60), sx = int(r, 2, 6), sy = int(r, 2, 6), c = sameNumbers(r, MIX[at], n, rho).map(([a, b]) => [round(mx + sx * a, 2), round(my + sy * b, 2)]);
        return fixed(`${n} pairs have $r = ${rho}$. Having seen the plot, what should be said about that number?`, ['It is a fair summary of a straight, evenly scattered trend', 'The trend bends, so a straight-line measure misses its shape', 'All but one of the points follow a much tighter line', 'It rests on one point: without that one there is no trend to see'], at, [
          ['The points scatter evenly about a rising straight line. This is the picture that $r$ was made for.', 'The points follow a smooth curve almost exactly. The relation is nearly perfect, and it is not a line.', 'Without the one point far from the rest, $r$ would be close to 1. Find out what happened there.', 'All the other points share one value of $x$. Only the far one gives $x$ any spread, so it alone decides the slope and $r$.'][at],
          'All four situations can give exactly the same $r$. The number cannot tell you which one you are in.',
        ], { data: { at }, ...plot([mx - 3.9 * sx, mx + 3.9 * sx], [my - 3.6 * sy, my + 3.6 * sy], [], c) });
      }],
      [1600, 90, (r) => {
        const n = int(r, 5, 8), a = int(r, 2, 12), d = pick(r, [2, 4, 5, 8, 10]), y = range(n - 1, () => int(r, 10, 40)), m = mean(y), s = pick(r, [-1, 1]) * int(r, 1, 30) / 10, z = round(m + s * d, 4), w = int(r, 2, 9), s2 = (z + w - m) / d;
        if (Math.abs(m * 2 - Math.round(m * 2)) > 1e-9 || z <= 0) return null;
        return nums(`${n - 1} cases all have $x = ${a}$, with $y$ values ${list(y)}. One more case has $x = ${a + d}$, $y = ${P(z)}$. What is the slope of the least-squares line? And what would it be if that last $y$ had been ${w} larger?`, [['Slope', s], ['Slope after the change', s2, 0.00051]], [
          `At $x = ${a}$ the best height for the line is the mean of the ${n - 1} values, ${P(m)}. The last case has $x$ to itself, so the line goes straight through it.`,
          `Slope: $(${X(z)} - ${X(m)})/${d} = ${X(s)}$. Afterwards: $(${X(z + w)} - ${X(m)})/${d} = ${X(s2, 3)}$.`,
          'One case decides the slope on its own, and nothing in the data can check it. The summary table would not warn you. The plot does.',
        ]);
      }],
    ] },
    { id: 'segmented-bars', name: 'Segmented bar charts', lesson: '4.3', rungs: [
      [1150, 45, (r) => {
        const S = segs(r), k = [split20(r), split20(r)], at = int(r, 0, 2), d = 5 * (k[0][at] - k[1][at]); if (Math.min(...k.flat()) < 1 || d <= 0) return null;
        return nums(`${S.title}: ${S.key}. Each bar is one row of a table, stretched to 100%, and each letter stands for 5%. What percentage of ${S.names[0]} is "${S.seg[at]}", and by how many percentage points is that more than for ${S.names[1]}?`, [['Share, %', 5 * k[0][at]], ['Points more', d]], [
          `${S.names[0]} has ${k[0][at]} letters ${S.L[at]}: $${k[0][at]} \\times 5 = ${5 * k[0][at]}\\%$.`, `${S.names[1]} has ${k[1][at]}, which is ${5 * k[1][at]}%. The gap is ${d} points.`, 'Bars of equal length take the sizes of the groups out of the comparison, so only the shares are left.',
        ], bars(S.names, k, S.L));
      }],
      [1350, 55, (r) => {
        const S = segs(r), same = r() < 0.5, a = split20(r), b = same ? a : split20(r), [m, n] = S.names, at = int(r, 0, 2); if (Math.min(...a, ...b) < 1 || (!same && Math.abs(a[at] - b[at]) < 4)) return null;
        const [hi, lo] = a[at] >= b[at] ? [m, n] : [n, m];
        const common = [
          ['The chart alone does not tell which group is larger', true, 'Both bars are stretched to 100%, so the counts behind them are gone. They have to be written beside the bars.'],
          [`${m} and ${n} have equally many ${S.things}, as the bars are equally long`, false, 'Every bar is drawn to 100%, whatever the size of the group.'],
        ];
        return verdict(r, `${S.title}: ${S.key}. Each bar is stretched to 100% of its group, and each letter stands for 5%. Which statement about these ${S.things} is right?`, same ? [
          ...common,
          ['Knowing the group does not help to guess the result', true, 'The two rows are divided alike, so the shares are the same whichever group a case is from.'],
          ['A bar for both groups together would be divided in the same way', true, 'A mixture of two equal divisions is that same division, whatever the sizes of the groups.'],
          ['The chart shows a clear link between group and result', false, 'A link would show as different divisions. These are the same.'],
          [`More ${S.things} are "${S.seg[at]}" in ${m} than in ${n}`, false, 'The shares are equal. The counts depend on sizes that the chart does not show.'],
        ] : [
          ...common,
          ['Knowing the group helps to guess the result', true, 'The bars are divided differently, so the shares depend on the group. That is what a link means here.'],
          [`The share of "${S.seg[at]}" is larger in ${hi} than in ${lo}`, true, `It is ${5 * Math.max(a[at], b[at])}% against ${5 * Math.min(a[at], b[at])}%.`],
          [`More ${S.things} are "${S.seg[at]}" in ${hi} than in ${lo}, counted one by one`, false, `The share is larger, but the count need not be: ${lo} may be a far bigger group.`],
          [`Moving a case from ${lo} to ${hi} would change its result`, false, 'The chart shows a link, not its cause. The two groups may differ in other ways.'],
        ], { ...bars(S.names, [a, b], S.L), flip: true });
      }],
      [1500, 80, (r) => {
        const S = segs(r), k = [split20(r), split20(r)], at = int(r, 0, 2), N = [int(r, 1, 9) * 20, int(r, 10, 40) * 20], c = N.map((n, i) => (n * k[i][at]) / 20), all = (100 * sum(c)) / sum(N), half = (5 * (k[0][at] + k[1][at])) / 2; if (Math.min(...k.flat()) < 1 || Math.abs(all - half) < 1.5) return null;
        return nums(`${S.title}: ${S.key}. Each letter stands for 5% of its row. There are ${N[0]} ${S.things} in ${S.names[0]} and ${N[1]} in ${S.names[1]}. How many of all these ${S.things} are "${S.seg[at]}", and what percentage of the total is that (1 decimal place)?`, [['Count', sum(c)], ['Percentage', all, 0.051]], [
          `${S.names[0]}: ${5 * k[0][at]}% of ${N[0]} is ${c[0]}. ${S.names[1]}: ${5 * k[1][at]}% of ${N[1]} is ${c[1]}. Together ${sum(c)}.`, `Out of ${sum(N)} that is ${P(all, 1)}%.`, `Halfway between the two shares would be ${P(half)}%, which is wrong here: ${S.names[1]} has far more ${S.things} and pulls the total towards its own share.`,
        ], bars(S.names, k, S.L));
      }],
    ] },
  ],
  5: [
    { id: 'stable-assignment', name: 'Same user, same version', lesson: '5.10', rungs: [
      [1250, 70, (r) => {
        const m = pick(r, [37, 41, 53, 57, 61, 67, 73, 83, 89, 97]), s = int(r, 1, 99), T = pick(r, [10, 20, 25, 30, 40, 50]), u = range(4, () => int(r, 101, 999)), b = u.map((x) => (m * x + s) % 100), k = b.filter((x) => x < T).length; if (new Set(u).size < 4 || !k || k > 3 || b.some((x) => Math.abs(x - T) < 2)) return null;
        return nums(`A test of a ${pick(r, TESTS)} gives a user the bucket $(${m} \\times \\text{ID} + ${s}) \\bmod 100$, the last two digits of the result. Buckets below ${T} get version B. What is the bucket of user ${u[0]}, and how many of the users ${u.join(', ')} get B?`, [['Bucket', b[0]], ['Users with B', k]], [
          `$${m} \\times ${u[0]} + ${s} = ${big2(m * u[0] + s)}$, so the bucket is ${b[0]}.`, `All four buckets: ${b.join(', ')}. Below ${T}: ${k}.`, 'The same ID always gives the same bucket, so a user sees one version on every visit, and nobody has to keep a list. A real system uses a hash such as SHA-256, whose output looks random.',
        ]);
      }],
      [1400, 60, (r) => {
        const t = pick(r, TESTS), T = pick(r, [10, 20, 30, 50]), n = int(r, 4, 60) * 500, coin = r() < 0.4;
        return coin ? verdict(r, `A test of a ${t} throws a fresh random number at every visit, and ${T}% of visits get version B. In one week ${gb(n)} users come, many of them several times. Which statement is right?`, [
          ['Most of the frequent visitors will see both versions', true, 'Each visit is a new draw, so the more visits a user makes, the smaller the chance that all of them agree.'],
          [`About ${T}% of the visits will still get version B`, true, 'The visits are split as planned. It is the users who are not.'],
          ['A purchase on a later visit cannot be credited to one version', true, 'The user has met both by then. The two arms share the same people, and the difference between them is blurred.'],
          ['A user who comes back tomorrow is certain to see the same version', false, 'Nothing links two visits of one user. For that the draw must depend on the user ID alone.'],
          [`The ${gb(n)} users fall into two separate groups that can be compared`, false, 'Many users are in both groups at once.'],
          ['With more users this problem goes away', false, 'More users bring more people who see both versions. The rule has to change, not the numbers.'],
        ], { flip: true }) : verdict(r, `A test of a ${t} hashes the text "${t.replace(/ /g, '-')}:" followed by the user ID, takes the result mod 100, and gives version B if it is below ${T}. In one week ${gb(n)} users come. Which statement is right?`, [
          ['A user who comes back tomorrow is certain to see the same version', true, 'The hash is a fixed function: the same text always gives the same number.'],
          ['A second test, with another name, splits the same users in a fresh way', true, 'The name is part of the text, so changing it scatters the users anew. Without it the same people would get B in every test.'],
          ['No list of who got which version has to be kept', true, 'The version can be worked out again from the ID whenever it is needed.'],
          [`Exactly ${gb((n * T) / 100)} users get version B`, false, `The hash acts like a random draw, so about ${T}% get B, give or take the usual luck.`],
          ['A user with two accounts is certain to see the same version on both', false, 'Two accounts have two IDs, and so two buckets that have nothing to do with each other.'],
          ['Users who signed up recently are more likely to get version B', false, 'A good hash scatters neighbouring IDs all over the range, so the bucket has nothing to do with when a user joined.'],
        ], { flip: true });
      }],
      [1550, 80, (r) => {
        const p = pick(r, [5, 10, 20, 25, 30, 40]), q = pick(r, [20, 30, 40, 50, 60, 75].filter((x) => x > p)), N = int(r, 2, 60) * 2000, keep = (N * (q - p)) / 100, fresh = (N * (p * (100 - q) + (100 - p) * q)) / 1e4;
        return nums(`${gb(N)} users have fixed buckets from 0 to 99, and buckets below ${p} get version B. The share is now raised to ${q}%. How many users change version if the limit moves to ${q} and the buckets stay? And about how many if everyone is also given a new random bucket?`, [['Buckets kept', keep], ['New buckets', fresh]], [
          `With the buckets kept, only those from ${p} to ${q - 1} change, all from A to B: ${q - p}% of ${gb(N)} is ${gb(keep)}.`,
          `With new buckets, ${p}% had B and ${100 - q}% of them lose it; ${100 - p}% had A and ${q}% of them get B: $${X(p / 100)} \\times ${X(1 - q / 100)} + ${X(1 - p / 100)} \\times ${X(q / 100)} = ${X(fresh / N)}$ of all users.`,
          'Moving the limit never takes B away from anybody who already has it. That is why a rollout keeps the hash and raises the limit.',
        ]);
      }],
      [1650, 80, (r) => {
        const k = int(r, 2, 6), T = pick(r, [50, 50, 20, 30, 40, 10]), N = int(r, 2, 80) * 100, p = 1 - (T / 100) ** k - (1 - T / 100) ** k;
        return num(`${gb(N)} users each visit ${k} times in a week. At every visit a new random draw decides the version: B with chance ${T}%, else A. How many users are expected to see both versions? Round to a whole number.`, N * p, [
          `A user sees only one version if all ${k} visits agree: $${X(T / 100)}^{${k}} + ${X(1 - T / 100)}^{${k}} = ${X(1 - p, 4)}$.`, `The others see both: $${big2(N)} \\times ${X(p, 4)} \\approx ${big2(Math.round(N * p))}$.`, 'These users belong to neither arm. If the draw is made from the user ID, there are none.',
        ], { near: 0.51 + N * 0.00006 });
      }],
    ] },
    { id: 'where-to-armour', name: 'The planes that came back', lesson: '5.6', rungs: [
      [1300, 60, (r) => {
        const z = sample(r, ZONES, 4), all = r() < 0.4, share = shuffle(r, pick(r, [[40, 30, 20, 10], [35, 30, 20, 15], [45, 25, 20, 10], [40, 25, 20, 15]])), rate = shuffle(r, [int(r, 2, 4), int(r, 8, 10), int(r, 9, 12), int(r, 10, 13)]).map((x) => (all ? 14 - x : x)), h = share.map((s, i) => Math.round((s * rate[i]) / 5)), per = h.map((x, i) => x / share[i]);
        const best = all ? Math.max(...per) : Math.min(...per), at = per.indexOf(best), rest = per.filter((_, i) => i !== at), trap = all ? h.indexOf(Math.max(...h)) : h.indexOf(Math.min(...h)); if (all ? best < 1.3 * Math.max(...rest) : best > 0.6 * Math.min(...rest)) return null;
        void trap;
        return fixed(all ? `Every bomber lost in ${pick(r, ['one spring', 'one summer', 'one winter'])} is recovered, and for each one the hit that brought it down is found. Assume that shots land evenly over the plane. There is armour for one part only. Which part should get it?` : `${int(r, 80, 400)} bombers came back from ${pick(r, ['a raid', 'a month of raids', 'a week of raids'])}, and their holes are counted. Lost planes cannot be examined. Assume that shots land evenly over the plane. There is armour for one part only. Which part should get it?`, z.map((x) => `The ${x}`), at, all ? [
          `Per 1% of the surface, the fatal hits are ${z.map((x, i) => `${x} ${P(per[i], 2)}`).join(', ')}. A hit on the ${z[at]} is the most likely to be fatal.`, 'Here the planes that were lost are the data, so many hits do mean danger.', 'With holes counted on planes that returned it would be the other way round. Always ask first which planes are in the table.',
        ] : [
          `Shots land evenly, so each 1% of the surface should show equally many holes. It shows ${z.map((x, i) => `${x} ${P(per[i], 2)}`).join(', ')}.`, `Holes in the ${z[at]} are missing. Planes were hit there as often as anywhere, but those planes did not come back to be counted.`, 'The parts full of holes are the parts where a plane can be hit and still fly home.',
        ], table(['Part', 'Surface', all ? 'Fatal hits' : 'Holes'], z.map((x, i) => [x, `${share[i]}%`, h[i]])));
      }],
      [1500, 90, (r) => {
        const [z, safe] = sample(r, ZONES, 2), a = pick(r, [5, 10, 15, 20]), b = pick(r, [20, 30, 40].filter((x) => x > a)), e = int(r, 4, 24) * a, hSafe = (e / a) * b, gone = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), back = e * (1 - gone); if (!Number.isInteger(back) || !Number.isInteger(hSafe)) return null;
        return nums(`Returned planes show ${hSafe} hits on the ${safe} and ${back} on the ${z}. The ${safe} make up ${b}% of the surface and the ${z} ${a}%. Shots land evenly, each plane is hit once, and a hit on the ${safe} never brings a plane down. How many planes were hit on the ${z} in all, and what percentage of those were lost?`.replace(/The (tail|fuselage|cockpit) make up/, 'The $1 makes up'), [['Hit there', e], ['Lost, %', 100 * gone]], [
          `Every plane hit on the ${safe} came back, so ${b}% of the surface took ${hSafe} hits: ${P(hSafe / b)} for each 1%.`, `The ${a}% belonging to the ${z} took $${a} \\times ${X(hSafe / b)} = ${e}$. Only ${back} of those planes returned.`, `Lost: $${e} - ${back} = ${e - back}$, which is ${P(100 * gone)}% of them. The missing holes measure the danger.`,
        ]);
      }],
      [1550, 65, (r) => {
        const n = int(r, 11, 90) * 10, u = int(r, 15, 80), y = int(r, 2, 9), full = r() < 0.5, S = [
          [`Helmets were given to an army. ${full ? `All ${n} men hit in the head since then were traced, the dead on the field included: ${u}% more of them survived than before` : `Field hospitals then treated ${u}% more head wounds than before, ${n} in all`}. What is the most likely reason?`, 'Men who used to die on the spot now reach the count', 'Helmets make head wounds less deadly', ['Men in helmets put their heads up more often', 'Doctors now look at heads more carefully'], 'Hospitals count those who got there alive. Before the helmets, many head wounds never reached them.', 'Every man hit is in the count, alive or dead. So the gain can’t come from who was counted.'],
          [`${full ? `Cameras recorded all ${n} falls of cats in a city, deadly ones included` : `${n} cats were brought to a clinic after falls`}. Those that fell from above the seventh floor were hurt less than the rest, by ${u}% on a scale of injury. What should be looked at first?`, 'Whether cats killed by long falls are in the table at all', 'Whether a longer fall gives a cat time to turn', ['Whether two vets would give the same marks', 'Whether ten times as many cats would show the same'], 'A cat that dies on the pavement is not taken to a clinic. The worst long falls may be missing.', 'No fall is missing, so this is no trick of the table. Now it is worth asking how cats fall.'],
          [`${full ? `The books of a factory follow all ${n} machines sold in ${y * 10 + 1900}, scrapped ones included. In their first ten years they needed` : `${n} machines from ${y * 10 + 1900} are still at work. They need`} ${u}% fewer repairs than new ones do. What is the first thing to say about “they were built better then”?`, 'The bad old machines were scrapped and are not counted', 'The figure bears it out: good and bad ones are counted', [`${n} machines are too few to say anything on repairs`, 'Repairs cost more today than they did then'], 'Only the best of the old machines are left, and they are set against all the new ones, good and bad.', 'The whole year’s output was followed from the start. Nothing was sorted out by failing.'],
          [`${full ? `Everyone who joined a course ${y} years ago is traced, all ${n} of them, whether they finished or not` : `${n} people who finished a course ${y} years ago are traced`}. ${u}% now work in the field. What is the first thing to say about “of those who join, ${u}% end up in the field”?`, 'Those who gave up are left out, so it is probably too high', 'It is a fair figure, since all who joined were counted', [`It is too low, since ${y} years are not enough to find work`, 'It says nothing without a larger sample'], 'Between joining and the table lies a filter: finishing. Those who drop out are less likely to end up in the field.', 'The list was made at the start, and everyone on it was followed. No filter was at work.'],
        ], [ask, filter, plainly, others, why, clear] = pick(r, S);
        return pickOf(r, ask, full ? plainly : filter, [full ? filter : plainly, ...others], [full ? clear : why, 'Ask who could have been in the table, who is, and what decided it. If that has to do with the outcome, the comparison is not to be trusted.']);
      }],
    ] },
  ],
  8: [
    { id: 'tiny-samples', name: 'When the sample is too small', lesson: '8.6', rungs: [
      [1450, 80, (r) => {
        const n = int(r, 4, 10), v = sample(r, range(80, (i) => i + 12), n), s = asc(v), cov = (k) => 100 * (1 - 2 * binomUpTo(n, k - 1, 0.5)), [what, unit] = pick(r, WHAT), none = cov(1) < 95, k = none ? 0 : cov(2) >= 95 ? 2 : 1;
        const o = (j) => `${s[j - 1]} to ${s[n - j]}, with coverage ${P(cov(j), 1)}%`, no = `There is none: even ${s[0]} to ${s[n - 1]} covers only ${P(cov(1), 1)}%`, all = `There is none: ${n} values are too few for any interval`;
        return pickOf(r, `${cap(what)} (${unit}) for ${n} independent cases: ${list(v)}. Nothing is known about the shape. An interval for the population median may leave out some of the values, equally many at each end. Which is the narrowest that covers it at least 95% of the time?`, k ? o(k) : no, [k === 1 ? o(2) : o(1), k ? all : o(2), `The middle 95% of bootstrap medians, which covers 95% at any size`, ...(k === 2 ? [`${s[2]} to ${s[n - 3]}, with coverage 95%`] : [])], [
          `The interval from the smallest to the largest value misses only if all ${n} fall on the same side of the median: $2/2^{${n}} = ${X(100 - cov(1), 2)}\\%$. So it covers ${P(cov(1), 1)}%.`,
          n > 3 ? `One step in from both ends, the coverage is ${P(cov(2), 1)}%.` : '',
          none ? 'The widest possible interval falls short of 95%. The honest report gives the values themselves and says that the sample cannot support such an interval.' : `The narrowest one that reaches 95% runs from ${s[k - 1]} to ${s[n - k]}.`,
          'Resampling cannot help. Every bootstrap median lies between the smallest and the largest value, so its interval is never wider than that.',
        ].filter(Boolean));
      }],
      [1650, 90, (r) => {
        const p = pick(r, [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 85, 90, 95]), c = pick(r, [75, 80, 85, 90, 92, 95, 96, 97, 98, 99, 99.5, 99.9]), q = p / 100, f = (n) => 100 * (1 - q ** n - (1 - q) ** n), [what] = pick(r, WHAT); let n = 2; while (f(n) < c) n++; if (Math.abs(f(n) - c) < 0.01) return null;
        return num(`You want an interval for ${p === 50 ? 'the median' : `the ${ord(p)} percentile`} of ${what} that covers it at least ${c}% of the time, with no assumption about the shape. What is the smallest sample for which even the interval from the smallest to the largest value is enough?`, n, [
          `It misses if all $n$ values lie below the percentile, with chance $${X(q)}^n$, or all above it, with chance $${X(1 - q)}^n$.`, `Together these may be at most ${P(100 - c, 1)}%. With $n = ${n - 1}$ they are ${P(100 - f(n - 1), 3)}%, with $n = ${n}$ they are ${P(100 - f(n), 3)}%.`,
          p === 50 ? 'Below this size no method that uses only the data values can keep the promise, and that includes the bootstrap.' : 'The further out the percentile, the larger the sample has to be before the data reach past it.',
        ]);
      }],
      [1750, 110, (r) => {
        const n = pick(r, [5, 7, 9, 11]), h = (n + 1) / 2, v = sample(r, range(70, (i) => i + 15), n), s = asc(v), low = (j) => 100 * (1 - binomUpTo(n, h - 1, j / n)), j = int(r, 1, 2), [what, unit] = pick(r, WHAT); let e = 1; while (low(e) < 2.5) e++; if (Math.abs(low(e) - 2.5) < 0.1 || (e > 1 && Math.abs(low(e - 1) - 2.5) < 0.1)) return null;
        return nums(`${cap(what)} (${unit}): ${list(v)}. In a bootstrap resample of all ${n}, what is the chance, in percent, that the median is ${s[j - 1]} or less (2 decimal places)? With endless resamples, at which value does the 95% percentile interval for the median start?`, [['Chance, %', low(j), 0.0061], ['Starts at', s[e - 1]]], [
          `The median is ${s[j - 1]} or less when at least ${h} of the ${n} draws are ${j === 1 ? 'the smallest value' : `among the ${j} smallest values`}. Each draw does that with chance ${j}/${n}.`,
          `Adding the binomial chances from ${h} to ${n} gives ${P(low(j), 2)}%.`,
          `The interval starts at the first value where this chance reaches 2.5%. It is ${range(Math.min(e, 3), (i) => `${P(low(e - Math.min(e, 3) + i + 1), 2)}% at ${s[e - Math.min(e, 3) + i]}`).join(', ')}. So it starts at ${s[e - 1]}.`,
          e === 1 ? 'The interval already runs from end to end of the data, and it still covers less than 95%. There is nothing wider left for it to use.' : 'With so few values the interval can only jump from one to the next, so its true coverage may be well off 95%.',
        ]);
      }],
    ] },
  ],
  15: [
    { id: 'double-descent', name: 'Past the point of a perfect fit', lesson: '15.14', rungs: [
      [1600, 70, (r) => {
        const k = pick(r, [4, 5, 10]), n = int(r, 4, 240) * 20, a = (n * (k - 1)) / k, e = int(r, 2, 4);
        return nums(`Linear models with more and more random features, and no penalty, are judged by ${k}-fold cross-validation on ${gb(n)} cases. Counting every coefficient, at about how many should the test error peak? And where would the peak be with ${['twice', 'three times', 'four times'][e - 2]} as many cases and the same folds?`, [['Peak now', a], ['With more cases', e * a]], [
          `Each fit sees ${k - 1} of the ${k} folds: $${big2(n)} \\times ${k - 1}/${k} = ${big2(a)}$ cases.`, `With ${gb(a)} coefficients there is just one way to pass through all ${gb(a)} training cases, noise included, and that one swings wildly between them. The peak is there.`, `With ${['twice', 'three times', 'four times'][e - 2]} the cases it moves to ${gb(e * a)}. A model that was safely past the peak can find itself right on it.`,
        ]);
      }],
      [1700, 70, (r) => {
        const n = int(r, 10, 300) * 10, m = pick(r, [5, 10, 20]);
        return verdict(r, `Linear models with random features are fitted to ${gb(n)} training cases without a penalty. When many coefficient sets fit perfectly, the one with the smallest sum of squares is used. The number of coefficients grows from 10 to ${gb(m * n)}. Which statement is right?`, [
          [`Training error reaches 0 at about ${gb(n)} coefficients and stays there`, true, 'With as many coefficients as cases every case can be matched, and further ones can only be left at 0.'],
          [`Test error is worst near ${gb(n)} coefficients, and falls again after that`, true, 'At the threshold a single wild curve is forced through all the noise. Beyond it there is a choice, and the smallest coefficients give a calmer curve.'],
          [`A ridge penalty would flatten the peak near ${gb(n)} coefficients`, true, 'The peak comes from huge coefficients that match the noise. A penalty makes them expensive.'],
          [`Every model with more than ${gb(n)} coefficients does better than every smaller one`, false, 'The second descent may or may not go below the first low point. That has to be measured on held-out cases.'],
          [`Beyond ${gb(n)} coefficients the training error climbs again`, false, 'More columns can never make the best fit to the training cases worse.'],
          [`Below ${gb(n)} coefficients the usual tradeoff of bias and variance fails`, false, 'That is where the usual U-shaped curve is seen: too stiff at first, too restless as the threshold comes near.'],
          [`Adding training cases would always lower the test error of a model with ${gb(2 * n)} coefficients`, false, `With ${gb(2 * n)} cases that model would sit exactly on the threshold, where the error peaks.`],
        ], { flip: true });
      }],
      [1800, 100, (r) => {
        const a = int(r, 1, 6), b = pick(r, [-1, 1]) * int(r, 1, 6), S = a * a + b * b, t = pick(r, [-1, 1]) * int(r, 1, 12) / 2, y = t * S; if (Math.abs(a) === Math.abs(b) || Math.abs(y) > 200) return null;
        return nums(`A model $\\hat y = \\beta_1 x_1 + \\beta_2 x_2$ has two coefficients but only one training case: $x_1 = ${a}$, $x_2 = ${b}$, $y = ${X(y)}$. Many pairs fit it exactly. Gradient descent from $(0, 0)$ ends at the one with the smallest $\\beta_1^2 + \\beta_2^2$. Which is it?`, [['β₁', t * a], ['β₂', t * b]], [
          `Every pair on the line $${a === 1 ? '' : a}\\beta_1 ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\beta_2 = ${X(y)}$ has zero training error. The one nearest the origin lies straight along the direction $(${a}, ${b})$.`,
          `Put $\\beta = t(${a}, ${b})$: $t(${a}^2 + ${Math.abs(b)}^2) = ${S}t = ${X(y)}$, so $t = ${X(t)}$.`, `That gives $(${X(t * a)}, ${X(t * b)})$.`,
          'Each step of the descent is a multiple of the case itself, so the path never leaves that direction. This is how a model with more coefficients than cases still ends up with modest ones.',
        ]);
      }],
    ] },
    { id: 'weight-decay', name: 'Weight decay is ridge', lesson: '15.14', rungs: [
      [1500, 80, (r) => {
        const w = pick(r, [-1, 1]) * int(r, 2, 40) / 2, g = pick(r, [-1, 1]) * int(r, 1, 30) / 2, h = pick(r, [0.01, 0.02, 0.05, 0.1]), l = pick(r, [0.1, 0.2, 0.5, 1, 2]), next = w - h * (g + 2 * l * w);
        return num(`A weight is $w = ${X(w)}$. The slope of the loss at this point is ${P(g)}. The penalty $${l}w^2$ is added to the loss, and one gradient step is taken with learning rate ${h}. What is the new weight?`, next, [
          `The penalty has slope $2 \\times ${l} \\times ${w < 0 ? `(${X(w)})` : X(w)} = ${X(2 * l * w)}$, so the whole slope is $${X(g + 2 * l * w)}$.`, `New weight: $${X(w)} - ${h} \\times ${g + 2 * l * w < 0 ? `(${X(g + 2 * l * w)})` : X(g + 2 * l * w)} = ${X(next, 5)}$.`,
          `The same step can be read as first multiplying the weight by $1 - 2 \\times ${h} \\times ${l} = ${X(1 - 2 * h * l)}$ and then following the loss. That shrinking is why it is called weight decay.`,
        ], { near: 0.00051 });
      }],
      [1700, 100, (r) => {
        const c = pick(r, [1, 2, 3, 4, 5]), b = pick(r, [-1, 1]) * int(r, 2, 24), l = pick(r, [0.5, 1, 2, 3, 5]), h = pick(r, [0.01, 0.02, 0.05]), k = pick(r, [5, 10, 20, 50]), f = 1 - 2 * h * l, z = (c * b) / (c + l); if (Math.abs(z * 1000 - Math.round(z * 1000)) > 1e-6 && Math.abs(z) < 0.5) return null;
        return nums(`The loss is $${c === 1 ? '' : c}(w ${b < 0 ? '+' : '-'} ${Math.abs(b)})^2$ and weight decay adds $${l === 1 ? '' : l}w^2$. Where does gradient descent settle (3 decimal places)? A second weight has no effect on the loss. By what factor is it multiplied in ${k} steps with learning rate ${h} (3 decimal places)?`, [['Settles at', z, 0.00051], ['Factor', f ** k, 0.00051]], [
          `At the end the slopes cancel: $${2 * c}(w ${b < 0 ? '+' : '-'} ${Math.abs(b)}) + ${X(2 * l)}w = 0$, so $w = ${c * b}/${X(c + l)} = ${X(z, 3)}$.`, `Without the penalty it would settle at ${P(b)}. This is ridge shrinkage, by the factor $${c}/${X(c + l)}$.`,
          `The idle weight feels only the penalty. Each step multiplies it by $1 - 2 \\times ${h} \\times ${l} = ${X(f)}$, and $${X(f)}^{${k}} = ${X(f ** k, 3)}$.`, 'Weights that the data do not need fade away, and those that earn their keep are only held back a little.',
        ]);
      }],
      [1750, 60, (r) => {
        const l = pick(r, [0.001, 0.002, 0.004, 0.005, 0.01, 0.02, 0.05, 0.1]), h = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2, 0.25]), f = P(1 - 2 * h * l, 6), task = pick(r, ['handwritten digits', 'spoken words', 'house prices', 'bird calls', 'skin images', 'road signs', 'crop yields', 'energy use']);
        return verdict(r, `A network for ${task} is trained by plain gradient descent with learning rate ${h}. The penalty $${l}\\lVert w\\rVert^2$ is added to the training loss. Which statement is right?`, [
          [`At each step every weight is first multiplied by ${f}, and then follows the loss`, true, `The slope of the penalty is $2 \\times ${l} \\times w$. Times the learning rate, that takes off the same fraction of every weight.`],
          ['It is ridge regression applied to all the weights of the network', true, 'Ridge adds a multiple of the sum of squared coefficients. This is the same penalty on more coefficients.'],
          ['The training loss without the penalty will probably end up a little higher', true, 'The penalty holds the weights back from the best fit to the training cases. The hope is a lower loss on new ones.'],
          ['Many weights will become exactly 0, so that they can be left out', false, 'Multiplying by a number just under 1 never reaches 0. Exact zeros need a penalty on absolute values, as in the lasso.'],
          ['Large and small weights lose the same amount at each step', false, 'They lose the same fraction, so large ones lose more.'],
          [`Choosing ${l} by the lowest training loss would give the best value`, false, 'The training loss always prefers no penalty at all. The value has to be chosen on held-out cases.'],
          ['It works like a learning rate that shrinks over time', false, 'The learning rate stays the same. What shrinks is the weights.'],
        ], { flip: true });
      }],
    ] },
  ],
};
/** A whole number inside TeX, with thin gaps between the thousands. */
function big2(x) { return String(x).replace(/\B(?=(\d{3})+$)/g, '{,}'); }
void binom; void median;
