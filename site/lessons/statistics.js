import { clamp, during, mix } from './stage.js';
import { seeded } from '../books/kit.js';
import l1 from './statistics/ch01.js';
import m1 from './statistics/ch01-more.js';
import l2 from './statistics/ch02.js';
import m2 from './statistics/ch02-more.js';
import l3 from './statistics/ch03.js';
import m3 from './statistics/ch03-more.js';
import l4 from './statistics/ch04.js';
import m4 from './statistics/ch04-more.js';
import l5 from './statistics/ch05.js';
import m5 from './statistics/ch05-more.js';
import l6 from './statistics/ch06.js';
import m6 from './statistics/ch06-more.js';
import l7 from './statistics/ch07.js';
import m7 from './statistics/ch07-more.js';
import l8 from './statistics/ch08.js';
import m8 from './statistics/ch08-more.js';
import l9 from './statistics/ch09.js';
import m9 from './statistics/ch09-more.js';
import l10 from './statistics/ch10.js';
import m10 from './statistics/ch10-more.js';
import l11 from './statistics/ch11.js';
import m11 from './statistics/ch11-more.js';
import l12 from './statistics/ch12.js';
import m12 from './statistics/ch12-more.js';
import l13 from './statistics/ch13.js';
import m13 from './statistics/ch13-more.js';
import l14 from './statistics/ch14.js';
import m14 from './statistics/ch14-more.js';
import l15 from './statistics/ch15.js';
import m15 from './statistics/ch15-more.js';
import l16 from './statistics/ch16.js';
import m16 from './statistics/ch16-more.js';
import ideas from './statistics/ideas.js';

// ---------- Shared by the lessons
const PIX = [0, 400, 300, 0], range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), total = (xs) => xs.reduce((a, b) => a + b, 0), mean = (xs) => total(xs) / xs.length;
const T2 = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d), fix = (x, d = 2) => T2(x, d).replace('-', '−');
/** A scale from [a, b] to [p, q]. */
const to = (a, b, p, q) => (x) => p + ((x - a) / (b - a)) * (q - p);
const normals = (seed, n) => { const r = seeded(seed); return range(1, n).map(() => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())); };
const uniforms = (seed, n) => { const r = seeded(seed); return range(1, n).map(() => r()); };
const bell = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const Phi = (z) => { let s = 0; const n = 120, h = z / n; for (let i = 0; i < n; i++) s += bell((i + 0.5) * h); return 0.5 + s * h; };
const shuffled = (seed, n) => { const r = seeded(seed), xs = range(0, n - 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
/** Goes through a list of states: steps[i] is how far the move from state i to i + 1 has got. */
const through = (states, steps) => steps.reduce((s, t, i) => mix(s, states[i + 1], t), states[0]);
const slope = (ps) => { const mx = mean(ps.map((p) => p[0])), my = mean(ps.map((p) => p[1])); return total(ps.map(([x, y]) => (x - mx) * (y - my))) / total(ps.map(([x]) => (x - mx) ** 2)); };
/** Out and back again: the last beat swings a control to show what it does. */
const swing = (t) => Math.sin(Math.PI * t ** 1.5) ** 2;
/** A number line with marks. */
const ruler = (g, X, y, marks, { o = 1, unit = '' } = {}) => { g.line([[X(marks[0]), y], [X(marks.at(-1)), y]], { c: 'soft', w: 1.5, o }); marks.forEach((m) => { g.line([[X(m), y - 3], [X(m), y + 3]], { c: 'soft', w: 1, o }); g.text(`${m}${unit}`.replace('-', '−'), [X(m), y + 14], { size: 12, c: 'soft', o }); }); };
/** The point a two-sided t interval reaches, by adding up the density. */
const tReach = (conf, df) => { const f = (t) => (1 + (t * t) / df) ** (-(df + 1) / 2), h = 0.01; let all = 0; for (let t = h / 2; t < 60; t += h) all += f(t); let s = 0, t = 0; while (s < conf * all && t < 60) { s += f(t + h / 2); t += h; } return t; };

// ---------- 1
const JOURNEYS = (() => { const a = normals(8, 22).map((z) => [27 + 5 * z, 0]), b = normals(31, 18).map((z) => [50 + 5 * z, 1]); return [...a, ...b].map(([x, k]) => [Math.round(clamp(x, 11, 69) * 10) / 10, k]).sort((p, q) => p[0] - q[0]); })();
const binned = (w, s) => { const seen = {}; return JOURNEYS.map(([x]) => { const k = Math.floor((x - s) / w + 1e-9), n = (seen[k] = (seen[k] ?? 0) + 1); return [s + k * w, n - 1, w, 56 / w]; }); };
// ---------- 3
const LOADS = [210, 160, 370, 120, 280, 560, 180, 230, 150, 330, 200, 260];
// ---------- 4
const GROUPS = range(0, 2).map((k) => { const a = normals(40 + k, 14), b = normals(60 + k, 14); return a.map((x, i) => [0.62 * x, -0.55 * x + 0.32 * b[i]]); });
// ---------- 5
const TOWN = (() => { const easy = [], hard = []; range(0, 399).forEach((i) => (i % 25 >= 17 ? easy : hard).push(i)); const yes = new Set(); shuffled(3, easy.length).slice(0, 92).forEach((k) => yes.add(easy[k])); shuffled(4, hard.length).slice(0, 108).forEach((k) => yes.add(hard[k])); return { yes, easy: shuffled(12, easy.length).map((k) => easy[k]), all: shuffled(23, 400) }; })();
const asked = (n, fair) => { const a = TOWN.all.slice(0, Math.round(n * fair)), seen = new Set(a); for (const i of TOWN.easy) { if (seen.size >= n) break; seen.add(i); } return [...seen]; };
// ---------- 6
const NOISE = range(0, 69).map((i) => normals(200 + i, 16));
const SPIRAL = (() => { const out = [[1, 0]]; let t = 0; for (let n = 1; n < 16; n++) { t += Math.atan(1 / Math.sqrt(n)); out.push([Math.sqrt(n + 1) * Math.cos(t), Math.sqrt(n + 1) * Math.sin(t)]); } return out; })();
// ---------- 7
const SAMPLES = range(0, 19).map((i) => normals(820 + i, 40));
const interval = (z, n, t) => { const x = z.slice(0, n), m = mean(x), s = Math.sqrt(total(x.map((q) => (q - m) ** 2)) / (n - 1)); return [m, (t * s) / Math.sqrt(n)]; };
// ---------- 8
const DAYS = [2, 3, 3, 4, 5, 6, 8, 11], AGAIN = (() => { const r = seeded(19); return range(0, 499).map(() => range(0, 7).map(() => Math.floor(r() * 8))); })();
// ---------- 9
const PLANTS = [3, 7, 5, 9, 10, 6, 12, 8], FED = [1, 3, 4, 6], DEALS = range(0, 255).filter((m) => total(range(0, 7).map((i) => (m >> i) & 1)) === 4).map((m) => range(0, 7).filter((i) => (m >> i) & 1));
// ---------- 11
const NULLS = [0.03, ...uniforms(5, 19).map((u, i) => 0.06 + 0.94 * ((i + 0.15 + 0.7 * u) / 19))], ORDER = shuffled(9, 20), HITS = [0.0002, 0.012, 0.001, 0.021, 0.004, 0.008, 0.0005, 0.003, 0.015, 0.006, 0.03, 0.0015];
// ---------- 12
const FLATS = [[1, 1.4], [2, 1.2], [3, 3.1], [4.4, 2.3], [5.6, 4.6], [7, 4.2]], CENTRE = [0, 1].map((k) => mean(FLATS.map((p) => p[k])));
// ---------- 14
const READ = [3.2, 4.6, 5, 5.9, 7.3], like = (m, s) => READ.reduce((a, x) => a * bell(x, m, s), 1), BESTSD = Math.sqrt(mean(READ.map((x) => (x - 5.2) ** 2)));

const FIRST = {
  1: {
    title: 'A histogram is a choice',
    beats: [
      { say: 'Forty journeys to work, in minutes. Each mark is one journey. What shape do they make?' },
      { say: 'Sort them into bins 20 minutes wide and stack each bin. One broad lump, so one typical journey?', move: 3.6 },
      { say: 'The same forty journeys in bins 5 wide. Now there are two humps, with a gap between them.', move: 3.6 },
      { say: 'Go down to 1 minute and the shape breaks up. Every spike is just a handful of journeys.', move: 3.6 },
      { say: 'Back to 5, and colour each journey by how the person travelled. The two humps were car and bus.', move: 3.6 },
      { say: 'Every block keeps the same area, one journey. Only the arrangement was ours to choose.' },
      { say: 'Change the width of the bins and where they start. At what width does the second hump disappear?' },
    ],
    controls: [{ id: 'w', label: 'bin width', min: 1, max: 20, step: 1, value: 5 }, { id: 's', label: 'first bin starts at', min: 0, max: 10, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 80, 24, 376), base = 262, k = X(1) - X(0), five = binned(5, 10), line = JOURNEYS.map(([x]) => [x - 0.25, 0, 0.5, 16]);
      const all = [line, binned(20, 0), five, binned(1, 0), five, binned(14, 10), binned(v.w, v.s)].map((s) => s.map(([x, n, w, h]) => [X(x), base - (n + 1) * h * 1.02, w * k, h])), now = through(all, [at(1), at(2), at(3), at(4), during(at(6), 0, 0.5), during(at(6), 0.5, 1)]), tint = at(4);
      now.forEach(([x, y, w, h], i) => { const o = during(at(0), (i / 40) * 0.6, (i / 40) * 0.6 + 0.4), gap = Math.min(1, w * 0.1); g.rect(x + gap / 2, y, w - gap, Math.max(1, h - 1), { c: 'soft', w: 0, fill: 0.9, o: o * (1 - tint) }); g.rect(x + gap / 2, y, w - gap, Math.max(1, h - 1), { c: JOURNEYS[i][1] ? 'yellow' : 'blue', w: 0, fill: 0.9, o: o * tint }); });
      ruler(g, X, base, [0, 20, 40, 60, 80]); const w = at(6) > 0.75 ? v.w : at(6) > 0.25 ? 14 : at(4) > 0.5 ? 5 : at(3) > 0.5 ? 1 : at(2) > 0.5 ? 5 : 20;
      g.text(`bins ${w} minute${w > 1 ? 's' : ''} wide`, [24, 22], { align: 'left', size: 14, o: at(1) }); g.text('car', [300, 22], { c: 'blue', bold: true, o: tint }); g.text('bus', [350, 22], { c: 'yellow', bold: true, o: tint });
      const u = during(at(5), 0, 0.5); const shape = through([[22, 11.2], [44, 5.6], [8, 30.8], [15.7, 15.7]], [during(at(5), 0.3, 0.5), during(at(5), 0.55, 0.75), during(at(5), 0.8, 1)]); g.text('one journey', [262, 56], { align: 'right', size: 12, o: u }); g.rect(272, 56 - shape[1] / 2, shape[0], shape[1], { c: 'soft', fill: 0.9, w: 0, o: u });
    },
  },
  2: {
    title: 'What the mean and the median are best at',
    beats: [
      { say: 'Five houses along a road. Where should a shop go, to be close to all of them?' },
      { say: 'Try 9 km. The bars below are the five distances. Together they come to 25 km.' },
      { say: 'Slide the shop left. The total falls until the shop reaches the middle house, at 5.', move: 4.2 },
      { say: 'Take a small step from there and you’re nearer to two houses but further from the other three. So the median is best.' },
      { say: 'Now charge for the square of each distance instead. The far house suddenly matters most.', move: 3.4 },
      { say: 'The best place moves towards it, to 6. That’s the mean, the point with the least total of squares.', move: 3.6 },
      { say: 'Two ideas of “close”, two different centres. Move the far house. Which centre follows it?' },
    ],
    controls: [{ id: 'f', label: 'far house, km', min: 6, max: 16, step: 0.5, value: 14 }],
    draw(g, at, { f }) {
      g.view(PIX, true); const X = to(0, 16, 28, 372), xs = [2, 3, 5, 6, f], m = mean(xs), sq = at(4), c = at(5) > 0 ? mix(5, m, at(5)) : mix(9, 5, at(2)), road = 152, L = (c) => total(xs.map((x) => Math.abs(x - c))), S = (c) => total(xs.map((x) => (x - c) ** 2)), K = 6.4;
      ruler(g, X, road, [0, 4, 8, 12, 16]); xs.forEach((x, i) => { g.dot([X(x), road - 8], { c: 'blue', r: 6, o: during(at(0), i * 0.12, 0.4 + i * 0.12) }); });
      const yl = to(0, 60, 132, 14), ys = to(0, 620, 132, 14), show = at(1), trace = at(2);
      g.plot((q) => yl(L((q - 28) / 21.5)), X(mix(9, 0.5, trace)), X(9), { c: 'blue', w: 2.5, o: trace }); g.plot((q) => yl(L((q - 28) / 21.5)), X(9), X(mix(9, 14.5, trace)), { c: 'blue', w: 2.5, o: trace });
      g.plot((q) => ys(S((q - 28) / 21.5)), X(0), X(16), { c: 'yellow', w: 2.5, o: sq });
      g.text('total distance', [24, 18], { c: 'blue', size: 13, align: 'left', o: trace }); g.text('total of squares', [24, 38], { c: 'yellow', size: 13, align: 'left', o: sq });
      g.line([[X(c), 12], [X(c), road]], { c: 'ink', w: 2, dash: true, o: show }); g.dot([X(c), yl(L(c))], { c: 'blue', o: show }); g.dot([X(c), ys(S(c))], { c: 'yellow', o: sq });
      xs.forEach((x, i) => { const d = Math.abs(x - c) * K, mid = 52 + i * 74, w = mix(7, d, sq); g.rect(mid - w / 2, 180, w, d, { c: sq > 0.5 ? 'yellow' : 'blue', fill: 0.75, w: 0, o: show }); g.text(fix(sq > 0.5 ? (x - c) ** 2 : Math.abs(x - c), 1).replace('.0', ''), [mid, 192 + d], { size: 12, c: 'soft', o: show }); });
      g.text(sq > 0.5 ? `total ${fix(S(c), 1)}` : `total ${fix(L(c), 1)} km`, [28, 283], { align: 'left', size: 15, bold: true, c: sq > 0.5 ? 'yellow' : 'blue', o: show });
      const step = 4 * during(at(3), 0, 0.5) * (1 - sq); [-1, 1].forEach((s) => { g.arrow([X(5), road - 26], [X(5) + s * 34, road - 26], { c: 'green', o: Math.min(1, step), w: 2.5 }); }); g.text('either way: nearer 2, further from 3', [388, 283], { size: 12, c: 'green', align: 'right', o: Math.min(1, step) });
      const e = at(6); g.text(`median ${fix(5, 1)}`, [215, 283], { size: 13, c: 'blue', o: e }); g.text(`mean ${fix(m, 1)}`, [330, 283], { size: 13, c: 'yellow', o: e }); g.line([[X(5), road - 16], [X(5), road]], { c: 'blue', w: 4, o: e }); g.line([[X(m), road - 16], [X(m), road]], { c: 'yellow', w: 4, o: e });
    },
  },
  3: {
    title: 'Quantiles: line them up and walk along',
    beats: [
      { say: 'Twelve page loads in the order they happened. The taller the bar, the longer the wait.' },
      { say: 'Forget the order they came in. Line them up from fastest to slowest.', move: 3.6 },
      { say: 'Walk along the tops. Halfway from the first to the last, the height is the median.' },
      { say: 'A quarter and three quarters of the way give the quartiles. Read all three heights across to the right.' },
      { say: 'Those heights make a box, holding the middle half of the loads. The very slow one is marked on its own.' },
      { say: 'Now the slowest load gets far worse. The box doesn’t move at all, but the average climbs.', move: 3.6 },
      { say: 'Walk to any place $p$ along the line. Which quantiles notice when the slowest load changes?' },
    ],
    controls: [{ id: 'p', label: 'place $p$', min: 0, max: 1, step: 0.01, value: 0.9, format: (x) => x.toFixed(2) }, { id: 's', label: 'slowest load, ms', min: 380, max: 950, step: 10, value: 900 }],
    draw(g, at, v) {
      g.view(PIX, true); const slow = at(5) > 0 ? mix(560, v.s, at(5)) : 560, xs = LOADS.map((x) => (x === 560 ? slow : x)), sorted = [...xs].sort((a, b) => a - b), base = 268, Y = to(0, 1000, base, 28), X = (i) => 34 + i * 20, rank = xs.map((x) => sorted.indexOf(x));
      const Q = (p) => { const h = 11 * p, i = Math.min(10, Math.floor(h)); return sorted[i] + (h - i) * (sorted[i + 1] - sorted[i]); };
      xs.forEach((x, i) => { const px = X(mix(i, rank[i], at(1))), h = during(at(0), i * 0.05, 0.4 + i * 0.05); g.rect(px - 7, mix(base, Y(x), h), 14, (base - Y(x)) * h, { c: 'blue', fill: 0.55, w: 0 }); });
      g.line([[20, base], [382, base]], { c: 'soft', w: 1.5 }); g.line(sorted.map((x, i) => [X(i), Y(x)]), { c: 'soft', w: 1.5, o: at(2) });
      const bx = 330, bars = [[0.5, 2, 'median'], [0.25, 3, ''], [0.75, 3, '']]; bars.forEach(([p, b]) => { const o = at(b) * (1 - 0.6 * at(6)), q = [X(11 * p), Y(Q(p))]; g.dot(q, { c: 'yellow', r: 5, o }); g.line([q, [bx - 18, q[1]]], { c: 'yellow', w: 1.5, dash: true, o, upto: during(at(b), 0.4, 1) }); g.line([[q[0], base], q], { c: 'yellow', w: 1.5, dash: true, o }); });
      g.text('¼', [X(2.75), base + 15], { size: 13, c: 'yellow', o: at(3) * (1 - at(6)) }); g.text('½', [X(5.5), base + 15], { size: 13, c: 'yellow', o: at(2) * (1 - at(6)) }); g.text('¾', [X(8.25), base + 15], { size: 13, c: 'yellow', o: at(3) * (1 - at(6)) });
      const o = at(4), [a, m, b] = [0.25, 0.5, 0.75].map(Q), lim = b + 1.5 * (b - a), top = Math.max(...sorted.filter((x) => x <= lim)); g.rect(bx - 16, Y(b), 32, Y(a) - Y(b), { c: 'yellow', fill: 0.2, o }); g.line([[bx - 16, Y(m)], [bx + 16, Y(m)]], { c: 'yellow', w: 4, o }); g.line([[bx, Y(b)], [bx, Y(top)]], { c: 'yellow', o }); g.line([[bx, Y(a)], [bx, Y(sorted[0])]], { c: 'yellow', o }); sorted.filter((x) => x > lim).forEach((x) => g.dot([bx, Y(x)], { c: 'yellow', r: 4, ring: true, o }));
      g.text(`median ${fix(m, 0)} ms`, [24, 20], { align: 'left', c: 'yellow', size: 13, o: at(2) }); g.text(`mean ${fix(mean(xs), 0)} ms`, [24, 40], { align: 'left', c: 'red', size: 13, o: at(5) }); g.line([[20, Y(mean(xs))], [270, Y(mean(xs))]], { c: 'red', w: 2, o: at(5) * (1 - 0.5 * at(6)) });
      const e = at(6), q = [X(11 * v.p), Y(Q(v.p))]; g.line([[q[0], base], q], { c: 'green', w: 2.5, o: e }); g.dot(q, { c: 'green', r: 7, o: e }); g.text(`${Math.round(100 * v.p)}% along: ${fix(Q(v.p), 0)} ms`, [24, 60], { align: 'left', c: 'green', size: 13, bold: true, o: e });
    },
  },
  4: {
    title: 'A trend that turns round inside every group',
    beats: [
      { say: 'Forty-two people. Hours of exercise go across, cholesterol goes up. Exercise ought to help.' },
      { say: 'Yet the line that fits them best climbs. More exercise, more cholesterol?' },
      { say: 'Colour the dots by age: thirties, fifties and seventies.' },
      { say: 'Inside every age group the line goes down. The people haven’t changed, only the comparison.' },
      { say: 'Slide the three groups on top of each other, so that age no longer counts. Now everyone agrees.', move: 3.8 },
      { say: 'Slide them back. Older people here exercise more and have higher cholesterol. That alone tilts the whole cloud up. A trend that turns round like this is called Simpson’s paradox.', move: 3.4 },
      { say: 'Change how much cholesterol rises with age. When does the white line agree with the coloured ones?' },
    ],
    controls: [{ id: 'k', label: 'rise with age', min: -0.5, max: 2, step: 0.1, value: 1.5, format: (x) => x.toFixed(1).replace('-', '−') }],
    draw(g, at, v) {
      g.view(PIX, true); const k = v.k - 2 * swing(at(6)); const join = at(4) * (1 - at(5)), cols = ['blue', 'green', 'pink'], centres = [-1, 0, 1].map((i) => [1.75 * i * (1 - join), k * i * (1 - join)]), X = to(-3.6, 3.6, 30, 384), Y = to(-2.9, 3.2, 262, 18);
      g.arrow([24, 270], [388, 270], { c: 'soft', w: 1.5 }); g.arrow([24, 270], [24, 14], { c: 'soft', w: 1.5 }); g.text('exercise', [384, 285], { c: 'soft', size: 12, align: 'right' }); g.text('cholesterol', [34, 18], { c: 'soft', size: 12, align: 'left' });
      const pts = GROUPS.map((ps, i) => ps.map(([x, y]) => [x + centres[i][0], y + centres[i][1]])), all = pts.flat(); pts.forEach((ps, i) => { ps.forEach((p, j) => { const o = during(at(0), ((j * 3 + i) / 42) * 0.6, ((j * 3 + i) / 42) * 0.6 + 0.4); g.dot([X(p[0]), Y(p[1])], { c: 'soft', r: 4.5, o: o * (1 - at(2)) }); g.dot([X(p[0]), Y(p[1])], { c: cols[i], r: 4.5, o: o * at(2) }); }); });
      const fit = (ps, c, o, w, up, pad) => { const s = slope(ps), mx = mean(ps.map((p) => p[0])), my = mean(ps.map((p) => p[1])), a = Math.min(...ps.map((p) => p[0])) - pad, b = Math.max(...ps.map((p) => p[0])) + pad; g.line([[X(a), Y(my + s * (a - mx))], [X(b), Y(my + s * (b - mx))]], { c, w, o, upto: up }); return s; };
      pts.forEach((ps, i) => fit(ps, cols[i], at(3), 3, during(at(3), i * 0.15, 0.7 + i * 0.15), 0.1)); const s = fit(all, 'ink', at(1) * (1 - 0.75 * at(4) * (1 - at(5))), 3, at(1), 0.1);
      ['thirties', 'fifties', 'seventies'].forEach((t, i) => g.text(t, [60 + i * 72, 285], { c: cols[i], size: 13, bold: true, o: at(2) }));
      g.text(`overall slope ${fix(s, 2)}`, [384, 18], { align: 'right', size: 13, o: at(1) }); if (at(5) > 0) { const c = centres.map(([x, y]) => [X(x), Y(y)]); c.forEach((p, i) => g.dot(p, { c: cols[i], r: 11, ring: true, w: 3, o: at(5) })); }
    },
  },
  5: {
    title: 'A bigger sample can’t fix a crooked one',
    beats: [
      { say: 'A town of 400 people. The 200 yellow ones will vote yes, so the truth is 50%. A pollster can’t see that.' },
      { say: 'The people inside the frame are the easiest to reach. As it happens, far more of them say yes.' },
      { say: 'Ask 20 of the easy ones. The estimate comes out too high, but the interval is wide enough to look honest.' },
      { say: 'So ask more of them: 100. The interval shrinks, confidently, around the wrong answer.', move: 3.4 },
      { say: 'Now pick 20 people from the whole town at random. It’s a rough answer, but not one that leans to one side.' },
      { say: 'Ask 100 at random and the interval closes in on the truth. Size cures luck. It doesn’t cure bias.', move: 3.4 },
      { say: 'Set the size of the sample, and how much of it is chosen at random. Which one repairs the estimate?' },
    ],
    controls: [{ id: 'n', label: 'people asked', min: 10, max: 120, step: 5, value: 100 }, { id: 'r', label: 'chosen at random, %', min: 0, max: 100, step: 10, value: 100 }],
    draw(g, at, v) {
      g.view(PIX, true); const P = (i) => [32 + (i % 25) * 14, 20 + Math.floor(i / 25) * 11.4], sets = [asked(20, 0), asked(100, 0), asked(20, 1), asked(100, 1), asked(v.n, v.r / 100)], on = [at(2), at(3), at(4), at(5), at(6)];
      range(0, 399).forEach((i) => g.dot(P(i), { c: TOWN.yes.has(i) ? 'yellow' : 'blue', r: 2.6, o: during(at(0), ((i % 25) / 25) * 0.6, ((i % 25) / 25) * 0.6 + 0.4) * (1 - 0.55 * at(2)) }));
      g.rect(P(17)[0] - 7, 12, 14 * 8, 188, { c: 'pink', fill: 0, w: 2, o: at(1) }); g.text('easy to reach', [384, 211], { c: 'pink', size: 12, align: 'right', o: at(1) });
      sets.forEach((s, k) => { const o = on[k] * (1 - (on[k + 1] ?? 0)); if (o > 0) s.forEach((i, j) => { const q = during(o, (j / s.length) * 0.5, (j / s.length) * 0.5 + 0.5); g.dot(P(i), { c: TOWN.yes.has(i) ? 'yellow' : 'blue', r: 2.6, o: q }); g.dot(P(i), { c: 'ink', r: 5, ring: true, w: 1.5, o: q }); }); });
      const X = to(0, 100, 40, 360), y = 262; ruler(g, X, y, [0, 25, 50, 75, 100], { unit: '%' }); g.line([[X(50), 222], [X(50), y]], { c: 'green', w: 2.5 }); g.text('truth', [X(50) - 8, 224], { c: 'green', size: 12, align: 'right' });
      const est = sets.map((s) => { const p = s.filter((i) => TOWN.yes.has(i)).length / s.length; return [100 * p, 196 * Math.sqrt((p * (1 - p)) / s.length)]; }), k = on.findLastIndex((t) => t > 0); if (k < 0) return;
      const [m, w] = k ? mix(est[k - 1], est[k], on[k]) : est[0], o = k ? 1 : on[0]; g.line([[X(m - w), 246], [X(m + w), 246]], { c: 'ink', w: 5, o }); g.dot([X(m), 246], { c: 'red', r: 6, o }); g.text(`${fix(m, 0)}% ± ${fix(w, 0)}`, [32, 224], { size: 14, bold: true, align: 'left', o });
    },
  },
  6: {
    title: 'Why four times the data halves the error',
    beats: [
      { say: 'Each dot is one measurement of the same thing. A single one is typically off by 1. What happens if you average 16?' },
      { say: 'Draw one error as a step of length 1. A second, unrelated error is as likely to undo it as to add to it.' },
      { say: 'So it goes neither with nor against the first, but at a right angle. Together they’re $\\sqrt{2}$ long, not 2.' },
      { say: 'The third is at a right angle to the total so far. Pythagoras again: $\\sqrt{2 + 1} = \\sqrt{3}$.' },
      { say: 'Keep going. After 16 errors the total is only 4 long, not 16.', move: 5 },
      { say: 'The average divides that by 16, so it’s typically off by $\\frac{4}{16} = \\frac{1}{4}$. Each dot is now an average of 16.', move: 3.6 },
      { say: 'In general, $\\frac{\\sqrt{n}}{n} = \\frac{1}{\\sqrt{n}}$. How large must $n$ be to halve the error that 4 measurements give?' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 16, step: 1, value: 16 }],
    draw(g, at, v) {
      g.view(PIX, true); const S = 25, O = [140, 118], P = (p) => [O[0] + S * p[0], O[1] - S * p[1]], end = at(6), grown = 1 + at(2) + at(3) + 13 * at(4), now = Math.max(1, Math.round(mix(v.n, 4, swing(end)))), n = end > 0 ? now : grown;
      const zoom = mix(2.4, 1, at(4)), Q = (p) => [O[0] + (P(p)[0] - O[0]) * zoom - 40 * (zoom - 1) / 1.4, O[1] + (P(p)[1] - O[1]) * zoom + 30 * (zoom - 1) / 1.4];
      const len = (k) => Math.sqrt(k), full = Math.floor(n + 1e-9), part = n - full; g.line([Q([0, 0]), Q([1, 0])], { c: 'blue', w: 3, upto: at(1) });
      range(2, 16).forEach((k) => { const o = k <= full ? 1 : k === full + 1 ? part : 0; if (o <= 0) return; g.line([Q(SPIRAL[k - 2]), Q(mix(SPIRAL[k - 2], SPIRAL[k - 1], o))], { c: 'blue', w: 3 }); g.line([Q([0, 0]), Q(SPIRAL[k - 1])], { c: k === full ? 'yellow' : 'soft', w: k === full ? 3.5 : 1, o: k === full ? 1 : 0.6 * o }); });
      g.dot(Q([0, 0]), { c: 'ink', r: 4, o: at(1) }); const side = 246; g.text(`${full} error${full > 1 ? 's' : ''}`, [side, 40], { align: 'left', size: 15, bold: true, c: 'blue', o: at(1) }); g.tex(`\\text{total } \\sqrt{${full}} = ${T2(len(full))}`, [side, 72], { align: 'left', size: 15, c: 'yellow', o: at(2) });
      g.tex(`\\text{average } \\frac{${T2(len(full))}}{${full}} = ${T2(len(full) / full)}`, [side, 112], { align: 'left', size: 14, c: 'red', o: at(5) });
      const X = to(-3, 3, 30, 370), one = 1 - at(5), avg = (z, m) => mean(z.slice(0, m)); g.line([[30, 270], [370, 270]], { c: 'soft', w: 1.5 }); g.line([[X(0), 240], [X(0), 276]], { c: 'green', w: 2 }); g.text('truth', [X(0), 286], { c: 'green', size: 12 });
      NOISE.forEach((z, i) => { const x = mix(avg(z, end > 0 ? now : 16), z[0], one); g.dot([X(clamp(x, -3, 3)), 263 - (i % 5) * 5], { c: 'red', r: 3, o: 0.85 * during(at(0), (i / 70) * 0.6, (i / 70) * 0.6 + 0.4) }); }); const r = end > 0 ? 1 / Math.sqrt(now) : mix(0.25, 1, one); g.line([[X(-r), 233], [X(r), 233]], { c: 'red', w: 3, o: at(0) }); g.text(`typical error ${fix(r)}`, [384, 216], { size: 13, c: 'red', align: 'right', o: at(0) });
    },
  },
  7: {
    title: 'What the 95% in a 95% interval means',
    beats: [
      { say: 'The green line is the true mean, which nobody gets to see. Below is one sample of 10, with its average.' },
      { say: 'Go 2.26 standard errors each way from the average. With 10 values, 95% of averages land no farther than that from the truth, and lesson 7.9 shows why that is enough. This one catches the line.' },
      { say: 'Take another sample. The truth stays where it is. It’s the interval that jumps about.' },
      { say: 'Do the whole thing 20 times. Every sample gives its own centre and its own width.', move: 4.2 },
      { say: 'Most of them catch the line. The red one missed, through nothing but an unlucky sample.' },
      { say: 'In real life you hold just one, and see no green line. The 95% is how often the method works, not a fact about yours.' },
      { say: 'Change the confidence and the sample size. How do you get narrow intervals that rarely miss?' },
    ],
    controls: [{ id: 'c', label: 'confidence, %', min: 50, max: 99, step: 1, value: 95 }, { id: 'n', label: 'sample size', min: 3, max: 40, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(-2.6, 2.6, 20, 380), t = tReach(v.c / 100, v.n - 1), Y = (i) => (i < 2 ? mix(90 + 80 * i, 40 + i * 11.6, during(at(3), 0, 0.4)) : 40 + i * 11.6), hide = at(5) * (1 - at(6)), one = 7;
      g.line([[X(0), 28], [X(0), 272]], { c: 'green', w: 2.5, o: 1 - hide }); g.text('true mean', [X(0), 16], { c: 'green', size: 13, o: 1 - hide }); let missed = 0;
      SAMPLES.forEach((z, i) => {
        const [m, w] = interval(z, v.n, t), miss = Math.abs(m) > w, o = i === 0 ? 1 : i === 1 ? at(2) : during(at(3), ((i - 2) / 18) * 0.75, ((i - 2) / 18) * 0.75 + 0.25), wide = i === 0 ? at(1) : 1, y = Y(i), dim = i === one ? 1 : 1 - 0.85 * hide; if (miss) missed++;
        if (i < 2) z.slice(0, v.n).forEach((q) => g.dot([X(clamp(q, -2.6, 2.6)), y], { c: 'soft', r: 3, o: 0.75 * o * (1 - at(3)) * (i ? 1 : at(0)) }));
        const col = miss && at(4) > 0.3 && hide < 0.5 ? 'red' : 'blue'; g.line([[X(m - w * wide), y], [X(m + w * wide), y]], { c: col, w: miss ? 5 : 3.5, o: o * dim * (i ? 1 : at(1)) }); g.dot([X(m), y], { c: 'yellow', r: 4, o: o * dim * at(0) });
      });
      g.text(`${20 - missed} of 20 caught it`, [24, 287], { align: 'left', size: 14, bold: true, o: at(4) * (1 - hide) }); g.text(`${missed} missed`, [376, 287], { align: 'right', size: 14, bold: true, c: 'red', o: at(4) * (1 - hide) }); g.text('all you ever see', [200, Y(one) - 16], { size: 13, c: 'ink', o: hide });
    },
  },
  8: {
    title: 'Learning the error from the sample itself',
    beats: [
      { say: 'Eight delivery times, in days. Their mean is 5.25. How different might it have been with another eight?' },
      { say: 'There are no more deliveries. So let these eight stand in for the world (the plug-in principle), and draw one of them at random.' },
      { say: 'Put it back and draw again, eight times in all. Some come up twice, some not at all.', move: 4 },
      { say: 'The mean of that pretend sample goes on the line below. Draw another eight, and get another mean.' },
      { say: 'Do it 500 times. This pile, the bootstrap distribution, shows how much a mean of eight moves about from luck alone.', move: 4.5 },
      { say: 'Cut 2.5% off each end. What’s left is a 95% bootstrap interval, found without any formula.' },
      { say: 'Make the slowest delivery slower. Does the interval stretch by the same amount on both sides?' },
    ],
    controls: [{ id: 'm', label: 'slowest, days', min: 8, max: 20, step: 1, value: 11 }],
    draw(g, at, v) {
      g.view(PIX, true); const days = [...DAYS.slice(0, 7), Math.round(v.m + 7 * swing(at(6)))], X = to(0, 14, 24, 376), base = 266, pick = at(3) > 0 ? AGAIN[at(3) < 0.55 ? 0 : 1] : AGAIN[0], slot = (i) => 62 + i * 40, means = AGAIN.map((r) => mean(r.map((i) => days[i])));
      const card = (x, y, d, o, c) => { g.rect(x - 15, y - 14, 30, 28, { c, fill: 0.25, w: 1.5, o }); g.text(String(d), [x, y], { size: 14, bold: true, o }); };
      days.forEach((d, i) => card(slot(i), 30, d, during(at(0), i * 0.07, 0.4 + i * 0.07), 'blue')); g.text(`mean ${fix(mean(days))}`, [24, 60], { size: 13, c: 'blue', align: 'left', o: at(0) });
      const fade = 1 - at(4); pick.forEach((k, i) => { const t = at(3) > 0 ? during(at(3), 0.5 + i * 0.03, 0.75 + i * 0.03) * (at(3) < 0.55 ? 0 : 1) + (at(3) < 0.55 ? 1 : 0) : i === 0 ? at(1) : during(at(2), (i / 8) * 0.8, (i / 8) * 0.8 + 0.2), [x, y] = mix([slot(k), 30], [slot(i), 100], t); card(x, y, days[k], (t > 0 ? 1 : 0) * fade, 'yellow'); });
      const H = to(0, 1, 0, 1), bin = 0.25, count = {}, lo = [...means].sort((a, b) => a - b)[12], hi = [...means].sort((a, b) => a - b)[487], big = at(4), n = 2 + 498 * big;
      means.slice(0, Math.round(n)).forEach((m) => { const b = Math.floor(m / bin); count[b] = (count[b] ?? 0) + 1; }); const tall = Math.max(...Object.values(means.reduce((c, m) => { const b = Math.floor(m / bin); c[b] = (c[b] ?? 0) + 1; return c; }, {})));
      Object.entries(count).forEach(([b, k]) => { const mid = (Number(b) + 0.5) * bin, out = mid < lo || mid > hi, h = H((k / tall) * 130); g.rect(X(b * bin) + 0.5, base - h, X(bin) - X(0) - 1, h, { c: 'yellow', fill: out ? mix(0.9, 0.2, at(5)) : 0.9, w: 0, o: big }); });
      [0, 1].forEach((i) => { const t = i ? during(at(3), 0.8, 1) : during(at(3), 0, 0.35), p = mix([200, 118], [X(means[i]), base - 7], t); g.dot(p, { c: 'yellow', r: 6, o: (t > 0 ? 1 : 0) * (1 - big) }); });
      ruler(g, X, base, [0, 2, 4, 6, 8, 10, 12, 14]); const o = at(5); [lo, hi].forEach((x) => g.line([[X(x), 118], [X(x), base]], { c: 'red', w: 2, o })); g.line([[X(lo), 118], [X(hi), 118]], { c: 'red', w: 3, o }); g.text(`${fix(lo, 1)} to ${fix(hi, 1)} days`, [(X(lo) + X(hi)) / 2, 104], { c: 'red', bold: true, size: 14, o }); g.line([[X(mean(days)), 122], [X(mean(days)), base]], { c: 'blue', w: 2, dash: true, o });
    },
  },
  9: {
    title: 'A p-value counts what luck could do',
    beats: [
      { say: 'Eight plants. The four blue ones got plant food, and grew 4 cm taller on average. Was it the food, or luck?' },
      { say: 'Suppose the food does nothing. Then each plant would have grown the same anyway, and the labels are only luck.' },
      { say: 'So deal the four labels again. Another split of the same heights, and another difference.', move: 3.4 },
      { say: 'There are only 70 ways to deal them. Do them all, and pile up the differences. This is a permutation test.', move: 5 },
      { say: 'Now find the real one: 4 cm. Only 2 of the 70 deals do as well or better.' },
      { say: 'That share, $\\frac{2}{70} = 0.029$, is the p-value: how often luck alone would look this good.' },
      { say: 'Change how much the fed plants grew. How small can the p-value get with only eight plants?' },
    ],
    controls: [{ id: 'e', label: 'extra growth, cm', min: -5, max: 5, step: 1, value: 0, format: (x) => String(x).replace('-', '−') }],
    draw(g, at, v) {
      g.view(PIX, true); const e = Math.round(v.e - 4 * swing(at(6))); const h = PLANTS.map((p, i) => p + (FED.includes(i) ? e : 0)), diff = (d) => (2 * total(d.map((i) => h[i])) - total(h)) / 4, real = diff(FED), other = [0, 2, 3, 6], swap = at(2) * (1 - at(4)), forget = at(1), base = 96, X = (i) => 36 + i * 28;
      g.line([[20, base], [262, base]], { c: 'soft', w: 1.5 }); h.forEach((q, i) => { const fed = FED.includes(i), now = other.includes(i), grown = during(at(0), i * 0.05, 0.45 + i * 0.05), back = at(4), blue = Math.max(fed ? 1 - forget : 0, fed ? back : 0, now ? swap : 0), t = Math.max(0, q) * 4.4 * grown; g.line([[X(i), base], [X(i), base - t]], { c: 'green', w: 4 }); g.dot([X(i), base - t], { c: 'soft', r: 8 }); g.dot([X(i), base - t], { c: 'blue', r: 8, o: blue }); });
      const D = (x) => 200 + x * 23, floor = 262, seen = {}, dots = DEALS.map((d) => { const x = diff(d), k = Math.round(x * 2); seen[k] = (seen[k] ?? 0) + 1; return [x, seen[k]]; }), tall = Math.max(...Object.values(seen)), step = Math.min(15, 128 / tall), hits = dots.filter(([x]) => x >= real - 1e-9).length;
      const shown = diff(other), one = during(at(2), 0.6, 1) * (1 - at(3)); g.text(at(2) > 0.5 && at(4) < 0.5 ? `difference ${fix(shown, 1)} cm` : `difference ${fix(real, 1)} cm`, [388, 40], { align: 'right', size: 14, bold: true, c: 'blue', o: at(0) * (1 - forget * (1 - at(2))) }); g.text('labels: only luck', [388, 40], { align: 'right', size: 14, o: forget * (1 - at(2)) });
      ruler(g, D, floor, [-6, -4, -2, 0, 2, 4, 6], { o: at(2) }); g.text('fed minus unfed, cm', [200, 290], { size: 12, c: 'soft', o: at(2) }); g.dot([D(shown), floor - 8], { c: 'yellow', r: 6, o: one });
      dots.forEach(([x, k], i) => { if (Math.abs(x) > 7.9) return; const o = during(at(3), (i / 70) * 0.8, (i / 70) * 0.8 + 0.2), hit = x >= real - 1e-9; g.dot([D(x), floor - 2 - (k - 0.5) * step], { c: 'yellow', r: Math.min(5, step * 0.46), o: o * (hit ? 1 - at(4) : 1 - 0.55 * at(4)) }); if (hit) g.dot([D(x), floor - 2 - (k - 0.5) * step], { c: 'red', r: Math.min(5.6, step * 0.5), o: at(4) }); });
      const cut = D(clamp(real, -7.5, 7.5)) - 6; g.line([[cut, 128], [cut, floor]], { c: 'red', w: 2, dash: true, o: at(4) }); g.text(`${hits} of 70`, [14, 128], { c: 'red', bold: true, align: 'left', size: 15, o: at(4) }); g.text(`p = ${fix(hits / 70, 3)}`, [14, 150], { c: 'red', bold: true, align: 'left', size: 15, o: at(5) });
    },
  },
  10: {
    title: 'Chi-squared: how far from level?',
    beats: [
      { say: 'Two designs of a shop page. The width shows how many people saw each one. Yellow is the share who bought.' },
      { say: 'If the design made no difference, both would stand at the same level: 28%, the rate for everyone together.' },
      { say: 'That level says how many buyers to expect: 22.4 for A and 33.6 for B.' },
      { say: 'The red gaps are the evidence. A has 9.6 buyers too many, and B has 9.6 too few.' },
      { say: 'A gap of 9.6 is more surprising where little was expected. So square it, and divide by what was expected in that box.' },
      { say: 'Stack up all four boxes: $\\chi^2 = 9.5$. Luck alone gets past 3.84 only 1 time in 20.', move: 3.4 },
      { say: 'Change how many bought. How close must the two levels be before luck could explain it?' },
    ],
    controls: [{ id: 'a', label: 'A: buyers out of 80', min: 5, max: 60, step: 1, value: 32 }, { id: 'b', label: 'B: buyers out of 120', min: 5, max: 90, step: 1, value: 24 }],
    draw(g, at, v) {
      g.view(PIX, true); const a = Math.round(mix(v.a, 24, swing(at(6)))), b = Math.round(mix(v.b, 32, swing(at(6)))), N = [80, 120], got = [a, b], p = (a + b) / 200, x0 = [30, 122], w = [88, 132], top = 34, H = 210, base = top + H, name = ['A', 'B'], up = at(0);
      [0, 1].forEach((i) => { const q = got[i] / N[i], y = base - H * q * up, e = base - H * p; g.rect(x0[i], top, w[i], H, { c: 'soft', fill: 0.18, w: 0 }); g.rect(x0[i], y, w[i], base - y, { c: 'yellow', fill: 0.8, w: 0 }); g.text(`${name[i]}: ${N[i]} people`, [x0[i] + w[i] / 2, 20], { size: 13, bold: true }); g.text(`${got[i]} bought`, [x0[i] + w[i] / 2, base + 15], { size: 13, c: 'yellow', o: up }); g.text(`expect ${fix(N[i] * p, 1)}`, [x0[i] + w[i] / 2, base + 34], { size: 13, c: 'ink', o: at(2) }); g.rect(x0[i], Math.min(y, e), w[i], Math.abs(y - e), { c: 'red', fill: 0.75, w: 0, o: at(3) }); const gap = got[i] - N[i] * p; g.text(`${gap >= 0 ? '+' : ''}${fix(gap, 1)}`, [x0[i] + w[i] / 2, Math.min(y, e) - 10], { size: 13, bold: true, c: 'red', o: at(3) }); });
      g.line([[24, base - H * p], [260, base - H * p]], { c: 'ink', w: 2.5, dash: true, o: at(1) }); g.text(`${fix(100 * p, 0)}%`, [264, base - H * p], { align: 'left', size: 13, o: at(1) * (1 - at(4)) });
      const cells = [[a, 80 * p, 'A buys'], [80 - a, 80 * (1 - p), 'A leaves'], [b, 120 * p, 'B buys'], [120 - b, 120 * (1 - p), 'B leaves']].map(([o, e, t]) => [((o - e) ** 2) / e, t]), chi = total(cells.map((c) => c[0])), k = Math.min(15, 200 / Math.max(chi, 1)); let sum = 0;
      cells.forEach(([c, t], i) => { const flat = [292, 66 + i * 50, 88, c * k], pile = [320, base - (sum + c) * k, 36, c * k], [x, y, W, h] = mix([flat[0], flat[1], c * k * 1.2 + 0.01, 16], pile, at(5)); sum += c; g.rect(x, y, W, h, { c: 'red', fill: i % 2 ? 0.55 : 0.85, w: 0, o: at(4) }); g.text(`${t}: ${fix(c, 1)}`, [292, 54 + i * 50], { align: 'left', size: 12, o: during(at(4), 0, 0.5) * (1 - during(at(5), 0, 0.4)) }); });
      const y = base - 3.84 * k, o = at(5); g.line([[308, base], [380, base]], { c: 'soft', w: 1.5, o }); g.line([[308, y], [368, y]], { c: 'green', w: 2.5, o }); g.text('3.84', [386, y - 9], { c: 'green', size: 12, align: 'right', o }); g.tex(`\\chi^2 = ${T2(chi, 1)}`, [338, base + 18], { c: 'red', size: 16, o });
    },
  },
  11: {
    title: 'Twenty tests, and one lucky winner',
    beats: [
      { say: 'Twenty tests of changes that do nothing at all. Each p-value is as likely to land in one place as another.' },
      { say: 'Below 0.05 counts as a finding, and one got in by luck. With 20 tests, at least one does 64% of the time: the family-wise error rate.' },
      { say: 'Sort them from smallest to largest. With nothing real going on, they climb in a straight line.', move: 3.6 },
      { say: 'Now let 6 of the 20 changes really work. Their p-values drop to the floor.', move: 3.4 },
      { say: 'Zoom in. Bonferroni’s flat bar at $\\frac{0.05}{20}$ lets little luck through, but finds only 2 of the 6. Holm’s dashed bar divides by 20, 19, 18 and so on, and stops at the first that fails: still 2.', move: 3.4 },
      { say: 'Benjamini and Hochberg’s sloping bar holds down the share of false findings, the false discovery rate. Keep everything up to the last dot under it: now it’s 5.' },
      { say: 'Set how many changes work, and the share of false findings you’ll accept. When do the two bars agree?' },
    ],
    controls: [{ id: 'r', label: 'changes that work', min: 0, max: 12, step: 1, value: 6 }, { id: 'q', label: 'accepted share', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const work = Math.round(v.r * (1 - swing(at(6)))), ps = NULLS.map((p, i) => { const k = 19 - i; return { p: k < work ? HITS[k] : p, old: p, real: k < work, i }; }), was = [...ps].sort((a, b) => a.old - b.old), now = [...ps].sort((a, b) => a.p - b.p), top = through([1, 1, 0.075], [0, at(4)]), base = 258, Y = to(0, top, base, 26), X = (k) => 52 + (k + 1) * 16;
      g.line([[46, base], [386, base]], { c: 'soft', w: 1.5 }); g.line([[46, base], [46, 22]], { c: 'soft', w: 1.5 }); (top > 0.5 ? [0.5, 1] : [0.02, 0.04, 0.06]).forEach((t) => g.text(String(t), [40, Y(t)], { size: 12, c: 'soft', align: 'right' })); g.text('p-value', [52, 14], { size: 12, c: 'soft', align: 'left' }); g.text('smallest to largest', [386, 270], { size: 12, c: 'soft', align: 'right', o: at(2) });
      g.line([[46, Y(0.05)], [386, Y(0.05)]], { c: 'red', w: 2, dash: true, o: at(1) * (1 - at(4)) }); g.text('0.05', [386, Y(0.05) - 9], { size: 12, c: 'red', align: 'right', o: at(1) * (1 - at(2)) }); g.line([[X(-1), base], [X(19), Y(1)]], { c: 'soft', w: 1.5, dash: true, o: at(2) * (1 - at(4)) });
      const bon = v.q / 20, line = (k) => ((k + 1) * v.q) / 20, last = now.findLastIndex((t, k) => t.p <= line(k)), flat = now.filter((t) => t.p <= bon).length;
      ps.forEach((t) => { const p = mix(t.old, t.p, at(3)), place = through([ORDER[t.i], was.indexOf(t), now.indexOf(t)], [at(2), at(3)]), y = Y(p); if (y < 18) return; const k = now.indexOf(t), kept = k <= last ? at(5) : 0, real = t.real ? at(3) : 0; g.dot([X(place), y], { c: 'blue', r: 5, o: at(0) * (1 - real) }); g.dot([X(place), y], { c: 'yellow', r: 5, o: real }); g.dot([X(place), y], { c: 'green', r: 9, ring: true, w: 2.5, o: kept }); if (t.old < 0.05) g.dot([X(place), y], { c: 'red', r: 9, ring: true, w: 2.5, o: at(1) * (1 - at(3)) }); });
      const a = at(4), b = at(5); g.line(range(0, 19).map((k) => [X(k), v.q / (20 - k)]).filter(([, y]) => y <= top).map(([x, y]) => [x, Y(y)]), { c: 'red', w: 2, dash: true, o: a * (1 - 0.6 * b) }); g.line([[46, Y(bon)], [386, Y(bon)]], { c: 'red', w: 2.5, o: a }); g.line([[X(-1), base], [X(Math.min(19, top / (v.q / 20) - 1)), Y(Math.min(v.q, top))]], { c: 'green', w: 2.5, o: b, upto: b }); g.text(`flat bar keeps ${flat}`, [52, 288], { size: 13, c: 'red', align: 'left', bold: true, o: a }); g.text(`sloping bar keeps ${last + 1}`, [386, 288], { size: 13, c: 'green', align: 'right', bold: true, o: b }); g.text('really works', [386, 14], { size: 13, c: 'yellow', align: 'right', o: at(3) }); g.dot([298, 14], { c: 'yellow', r: 5, o: at(3) });
    },
  },
  12: {
    title: 'The line with the least square area',
    view: [-0.9, 9.1, -1.2, 6.3],
    beats: [
      { say: 'Six flats, with size across and rent up. Which straight line tells you most about the rent?' },
      { say: 'Start with a flat line. Each miss is measured straight up or down, because it’s the rent we want to predict.' },
      { say: 'Build a square on every miss. The total area is one number for how bad the line is.' },
      { say: 'Tilt the line about the average point. The area shrinks, but tilt too far and it grows again.', move: 5 },
      { say: 'Tilt it back to where the area is least. That’s the least squares line.', move: 3.4 },
      { say: 'Here the misses above and below cancel exactly, and the line goes through the average point.' },
      { say: 'And if size were measured as roughly as rent? Then measure each miss at right angles to the line. That is total least squares, and its line (green) is a little steeper.', move: 3 },
      { say: 'Back to rent alone. Drag either end of the line and try to beat it. How much can you move it before the area doubles?' },
    ],
    state: { l: [0.3, 1.02], r: [7.7, 4.76] },
    drag: [{ at: (v) => v.l, set: (v, p) => { v.l = [0.3, clamp(p[1], -0.5, 6)]; } }, { at: (v) => v.r, set: (v, p) => { v.r = [7.7, clamp(p[1], -0.5, 6)]; } }],
    draw(g, at, v) {
      const best = slope(FLATS), [mx, my] = CENTRE, b = through([0, 0.92, best], [at(3), at(4)]), e = at(7), film = (x) => my + b * (x - mx), user = (x) => v.l[1] + ((x - 0.3) / 7.4) * (v.r[1] - v.l[1]), f = (x) => mix(film(x), user(x), e), area = total(FLATS.map(([x, y]) => (y - f(x)) ** 2)), least = total(FLATS.map(([x, y]) => (y - my - best * (x - mx)) ** 2));
      g.arrow([0, 0], [8.8, 0], { c: 'soft', w: 1.5 }); g.arrow([0, 0], [0, 6], { c: 'soft', w: 1.5 }); g.text('size', [8.8, -0.35], { c: 'soft', size: 12, align: 'right' }); g.text('rent', [0.15, 5.95], { c: 'soft', size: 12, align: 'left' });
      const tls = at(6) * (1 - e), dv = total(FLATS.map(([x, y]) => (y - my) ** 2 - (x - mx) ** 2)), k = 2 * total(FLATS.map(([x, y]) => (x - mx) * (y - my))), steep = (dv + Math.hypot(dv, k)) / k;
      FLATS.forEach(([x, y]) => { const d = y - f(x), s = Math.abs(d) * at(2); g.rect(d > 0 === b > 0 ? x - s : x, Math.min(y, f(x)), s, Math.abs(d), { c: 'red', fill: 0.4, w: 1, o: at(2) * (1 - tls) }); g.line([[x, y], [x, f(x)]], { c: 'red', w: 2.5, o: at(1) * (1 - tls) }); const t = (x - mx + steep * (y - my)) / (1 + steep * steep); g.line([[x, y], [mx + t, my + steep * t]], { c: 'green', w: 3, o: tls, upto: tls }); });
      g.line([[0.3, my + steep * (0.3 - mx)], [7.7, my + steep * (7.7 - mx)]], { c: 'green', w: 3, dash: true, o: tls });
      g.line([[0.3, f(0.3)], [7.7, f(7.7)]], { c: 'yellow', w: 3.5, o: at(1), upto: at(1) }); FLATS.forEach((p, i) => g.dot(p, { c: 'blue', r: 6, o: during(at(0), i * 0.1, 0.45 + i * 0.1) }));
      g.dot([mx, my], { c: 'green', r: 8, ring: true, w: 3, o: at(5) }); g.text('average point', [mx + 0.3, my - 0.75], { c: 'green', size: 12, align: 'left', o: at(5) * (1 - e) }); g.text(`total area ${fix(area)}`, [0, -0.85], { c: 'red', size: 15, bold: true, align: 'left', o: at(2) }); g.text(`least possible ${fix(least)}`, [8.8, -0.85], { c: 'yellow', size: 13, align: 'right', o: at(4) });
    },
  },
  13: {
    title: 'Logistic regression is a straight line underneath',
    beats: [
      { say: 'Hours of study across. Each student either passed, at the top, or failed, at the bottom.' },
      { say: 'Fit a straight line for the chance of passing and it runs out of room: over 100% on the right, below 0 on the left.' },
      { say: 'So bend it into an S that never leaves the space between 0 and 1. This S is called the sigmoid.', move: 3.4 },
      { say: 'One more hour doesn’t always add the same: from 1 to 2 hours it adds 3 points, from 5 to 6 it adds 23.' },
      { say: 'Look at the odds instead, passes for each fail. Every extra hour multiplies them by 2.7.' },
      { say: 'Equal multiples become equal steps on a log scale. Stretch the axis that way, and the S is a straight line. The log of the odds is called the logit.', move: 5 },
      { say: 'So $\\ln\\frac{p}{1-p} = a + bx$. Change the slope $b$ and the halfway point. What does $b = 0$ mean?' },
    ],
    controls: [{ id: 'b', label: '$b$', min: 0, max: 2, step: 0.1, value: 1, format: (x) => x.toFixed(1) }, { id: 'm', label: 'halfway at, hours', min: 2, max: 8, step: 0.5, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 10, 58, 384), logit = (p) => Math.log(p / (1 - p)), y0 = to(0, 1, 232, 48), y1 = to(-5, 5, 254, 26), log = at(5), Y = (p) => mix(y0(p), y1(logit(p)), log), slant = v.b * (1 - swing(at(6))), pr = (x) => 1 / (1 + Math.exp(-slant * (x - v.m)));
      const levels = [0.01, 0.1, 0.5, 0.9, 0.99]; levels.forEach((p, i) => { const o = i === 2 ? 1 : log; g.line([[58, Y(p)], [384, Y(p)]], { c: 'faint', w: 1.5, o }); g.text(`${p * 100}%`, [52, Y(p)], { size: 12, c: 'soft', align: 'right', o }); }); [0, 1].forEach((p) => { g.line([[58, y0(p)], [384, y0(p)]], { c: 'soft', w: 1.5, o: 1 - log }); g.text(p ? '100%' : '0%', [52, y0(p)], { size: 12, c: 'soft', align: 'right', o: 1 - log }); });
      range(0, 5).forEach((k) => g.text(String(2 * k), [X(2 * k), 272], { size: 12, c: 'soft' })); g.text('hours of study', [384, 289], { size: 12, c: 'soft', align: 'right' });
      [[1, 0], [1.8, 0], [2.6, 0], [3.1, 0], [3.7, 1], [4.2, 0], [4.7, 0], [5.2, 1], [5.6, 0], [6.1, 1], [6.8, 1], [7.4, 1], [8.3, 1], [9.1, 1]].forEach(([x, k], i) => g.dot([X(x), y0(k)], { c: k ? 'green' : 'red', r: 5.5, o: during(at(0), i * 0.04, 0.4 + i * 0.04) * (1 - during(log, 0, 0.3)) }));
      const bend = at(2), straight = (x) => 0.5 + 0.16 * (x - 5), curve = (x) => (log > 0 ? Y(clamp(pr(x), 1e-6, 1 - 1e-6)) : y0(mix(straight(x), pr(x), bend))), lo = mix(0, 0.05, log), hi = mix(10, 9.95, log);
      const run = range(0, 160).map((i) => lo + ((hi - lo) * i) / 160).map((x) => [X(x), curve(x)]).filter((p) => p[1] > 16 && p[1] < 262); if (run.length > 1) g.line(run, { c: 'yellow', w: 3.5, o: at(1), upto: at(1) });
      const steps = at(3) * (1 - at(4)), jump = (a) => { const [p, q] = [curve(a), curve(a + 1)]; g.line([[X(a), p], [X(a + 1), p]], { c: 'blue', w: 2, o: steps }); g.line([[X(a + 1), p], [X(a + 1), q]], { c: 'blue', w: 3.5, o: steps }); g.text(`+${fix(100 * (pr(a + 1) - pr(a)), 0)}`, [X(a + 1) + 6, a === 1 ? q - 12 : (p + q) / 2], { size: 13, c: 'blue', align: 'left', bold: true, o: steps }); }; jump(1); jump(5);
      const od = at(4) * (1 - at(5)); [3, 4, 5, 6, 7].forEach((x) => { if (curve(x) < 262 && curve(x) > 14) g.dot([X(x), curve(x)], { c: 'pink', r: 4.5, o: at(4) }); const p = pr(x); g.text(fix(p / (1 - p), 2), [X(x), 18], { size: 13, c: 'pink', bold: true, o: od }); }); g.text('odds', [X(1.9), 18], { size: 13, c: 'pink', o: od });
      g.text(`odds × ${fix(Math.exp(slant), 1)} an hour`, [58, 289], { size: 13, c: 'pink', align: 'left', bold: true, o: at(4) });
    },
  },
  14: {
    title: 'Which curve makes the data least surprising?',
    beats: [
      { say: 'Five measurements, taken from some bell curve. Where is its centre?' },
      { say: 'Guess 4.4. The height of the curve above each dot says how likely a reading there would be.' },
      { say: 'Multiply the five heights, and the guess has a score. Plot it below, under the centre we guessed.' },
      { say: 'Slide the curve along. The dots stay where they are, and the score traces out a curve of its own.', move: 5 },
      { say: 'It peaks at 5.2, where the dots as a whole are least surprising. That’s also their average.', move: 3.2 },
      { say: 'Judge the width the same way. Too wide, and every height is low. Too narrow, and the outer dots are nearly impossible.', move: 4.5 },
      { say: 'Set the centre and the width. The best score is 100. What width reaches it?' },
    ],
    controls: [{ id: 'm', label: 'centre', min: 2, max: 8, step: 0.1, value: 5.2, format: (x) => x.toFixed(1) }, { id: 's', label: 'width $\\sigma$', min: 0.5, max: 3, step: 0.05, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 10, 24, 376), t = at(5), e = at(6), m = mix(through([4.4, 7.6, 5.2], [at(3), at(4)]), v.m, e), s = mix(t < 0.45 ? mix(1, 2.6, during(t, 0, 0.45)) : mix(2.6, 0.55, during(t, 0.45, 1)), v.s, e), base = 158, Y = (h) => base - h * 175, f = (x) => bell(x, m, s), best = like(5.2, BESTSD), score = (100 * like(m, s)) / best, low = 270, S = (q) => low - q * 0.72;
      ruler(g, X, base, [0, 2, 4, 6, 8, 10]); g.plot((q) => Y(f(((q - 24) / 352) * 10)), 24, 376, { c: 'blue', w: 3, o: at(1) });
      READ.forEach((x, i) => { g.line([[X(x), base], [X(x), Y(f(x))]], { c: 'yellow', w: 3.5, o: at(1), upto: during(at(1), 0.3, 1) }); g.dot([X(x), base], { c: 'yellow', r: 6, o: during(at(0), i * 0.12, 0.45 + i * 0.12) }); });
      const seen = at(3); g.line([[24, low], [376, low]], { c: 'soft', w: 1.5, o: at(2) }); g.plot((q) => S((100 * like(((q - 24) / 352) * 10, s)) / best), X(mix(4.4, 1, seen)), X(mix(4.4, 9.4, seen)), { c: 'red', w: 2.5, o: at(3) * 0.75 });
      g.line([[X(m), base + 24], [X(m), low]], { c: 'red', w: 1.5, dash: true, o: at(2) }); g.dot([X(m), S(Math.min(score, 100))], { c: 'red', r: 6, o: at(2) }); g.text(`score ${fix(score, score < 1 ? 2 : 0)}`, [24, 286], { c: 'red', bold: true, size: 14, align: 'left', o: at(2) }); g.text(`centre ${fix(m, 1)}`, [376, 286], { c: 'blue', size: 13, align: 'right', o: at(1) }); g.text(`width ${fix(s, 2)}`, [230, 286], { c: 'blue', size: 13, o: at(5) });
    },
  },
  15: {
    title: 'Every threshold at once: the ROC curve',
    beats: [
      { say: 'A filter gives every email a score. Good mail is blue, spam is red, and the two overlap.' },
      { say: 'Pick a cut. Everything to its right goes in the bin: most of the spam, but some good mail too.' },
      { say: 'Two shares matter: spam caught (the true positive rate), and good mail lost (the false positive rate). Plot them as one point.' },
      { say: 'Move the cut from right to left. The point starts by catching nothing, ends by binning everything, and draws a curve.', move: 5 },
      { say: 'The area under it is the chance that a random spam scores higher than a random good email.' },
      { say: 'Push the two humps together. The curve sags to the diagonal and the area to 0.5: no better than a coin.', move: 4 },
      { say: 'Set the cut and how far apart the humps are. Can you catch 90% of spam and lose under 10% of good mail?' },
    ],
    controls: [{ id: 'c', label: 'cut', min: -2, max: 4, step: 0.1, value: 1, format: (x) => x.toFixed(1).replace('-', '−') }, { id: 'd', label: 'apart', min: 0, max: 4, step: 0.1, value: 1.7, format: (x) => x.toFixed(1) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), d = mix(mix(1.7, 0.05, at(5)), v.d, e), sweep = at(3), cut = e > 0 ? mix(1, v.c, e) : at(3) > 0 ? (at(4) > 0 ? mix(-3, 1, at(4)) : sweep < 0.2 ? mix(1, 5, during(sweep, 0, 0.2)) : mix(5, -3, clamp((sweep - 0.2) / 0.8))) : 1;
      const X = to(-3, 6, 14, 196), base = 200, H = 340, up = at(0), hum = (m, col) => { const f = (q) => base - H * up * bell(((q - 14) / 182) * 9 - 3, m); g.plot(f, 14, 196, { c: col, w: 2.5 }); g.area(f, X(clamp(cut, -3, 6)), 196, { base, c: col, fill: 0.4, o: at(1) }); }; hum(0, 'blue'); hum(d, 'red'); g.line([[14, base], [196, base]], { c: 'soft', w: 1.5 }); g.text('score', [196, 215], { size: 12, c: 'soft', align: 'right' });
      g.text('good mail', [14, 24], { size: 13, c: 'blue', align: 'left', o: up }); g.text('spam', [196, 24], { size: 13, c: 'red', align: 'right', o: up }); if (cut > -3 && cut < 6) g.line([[X(cut), 44], [X(cut), 208]], { c: 'ink', w: 3, o: at(1) });
      const fp = 1 - Phi(cut), tp = 1 - Phi(cut - d), A = to(0, 1, 232, 384), B = to(0, 1, 200, 48), o = at(2); g.rect(232, 48, 152, 152, { c: 'soft', fill: 0, w: 1.5, o }); g.line([[232, 200], [384, 48]], { c: 'soft', w: 1.5, dash: true, o }); g.text('good mail lost', [308, 215], { size: 12, c: 'blue', o }); g.text('spam caught', [232, 36], { size: 12, c: 'red', align: 'left', o });
      const from = at(4) > 0 ? -4 : sweep < 0.2 ? 5 : cut, path = range(0, 90).map((i) => 6 + ((from - 6) * i) / 90).map((c) => [A(1 - Phi(c)), B(1 - Phi(c - d))]); if (at(4) > 0) g.poly([...path, [A(1), B(1)], [A(1), B(0)], [A(0), B(0)]], { c: 'yellow', fill: 0.22, w: 0, o: at(4) }); if (sweep > 0.2 || at(4) > 0) g.line(path, { c: 'yellow', w: 3 });
      g.line([[A(fp), 200], [A(fp), B(tp)]], { c: 'blue', w: 2, o }); g.line([[232, B(tp)], [A(fp), B(tp)]], { c: 'red', w: 2, o }); g.dot([A(fp), B(tp)], { c: 'ink', r: 6, o });
      g.text(`spam caught ${fix(100 * tp, 0)}%`, [14, 246], { size: 14, c: 'red', bold: true, align: 'left', o: at(1) }); g.text(`good mail lost ${fix(100 * fp, 0)}%`, [14, 270], { size: 14, c: 'blue', bold: true, align: 'left', o: at(1) }); g.text(`area ${fix(Phi(d / Math.SQRT2))}`, [384, 258], { size: 16, c: 'yellow', bold: true, align: 'right', o: at(4) });
    },
  },
};

// The second pass adds lessons chapter by chapter, kept in ./statistics/.
export default { ...FIRST, ...l1, ...m1, ...l2, ...m2, ...l3, ...m3, ...l4, ...m4, ...l5, ...m5, ...l6, ...m6, ...l7, ...m7, ...l8, ...m8, ...l9, ...m9, ...l10, ...m10, ...l11, ...m11, ...l12, ...m12, ...l13, ...m13, ...l14, ...m14, ...l15, ...m15, ...l16, ...m16, ...ideas };
