// Lessons on ideas that chapters 12 and 13 of the book lean on: where the slope formula comes from, points that steer the
// line, remedies, the two kinds of interval, and the algebra of several predictors shown as pictures.
import { PIX, range, mean, total, fix, to, ruler, normals, mix, clamp } from './kit.js';
import { tag, word, turn, frame, pct, fit } from './draw.js';

const L = { align: 'left' }, R = { align: 'right' }, S13 = { size: 13 }, dots = (g, X, Y, xs, ys, t = 1, o = {}) => xs.forEach((x, i) => g.dot([X(x), Y(ys[i])], { c: 'blue', r: 4.5, o: turn(t, i, xs.length), ...o })), sxx = (xs) => { const m = mean(xs); return total(xs.map((x) => (x - m) ** 2)); };
// ---------- 12.10  Eight points about a line
const P = { x: [1, 2, 3, 4, 5, 6, 7, 8], y: [2.1, 3.4, 3, 4.9, 4.6, 6.6, 6.1, 7.3] }, [PA, PB] = fit(P.x, P.y), PM = [mean(P.x), mean(P.y)], sse = (a, b) => total(P.x.map((x, i) => (P.y[i] - a - b * x) ** 2)), SMIN = sse(PA, PB);
// ---------- 12.11  Eleven quiet points and one that moves
const Q = { x: [2, 2.5, 3, 3.4, 4, 4.4, 5, 5.5, 6, 6.5, 7], y: [2.3, 2.2, 3, 3, 3.7, 3.4, 4.3, 4.1, 4.9, 4.7, 5.5] }, [QA, QB] = fit(Q.x, Q.y), cook = (x, y) => { const xs = [...Q.x, x], ys = [...Q.y, y], [a, b] = fit(xs, ys), n = 12, h = 1 / n + (x - mean(xs)) ** 2 / sxx(xs), s2 = total(xs.map((u, i) => (ys[i] - a - b * u) ** 2)) / (n - 2), e = y - a - b * x; return { a, b, h, e, d: ((e * e) / (2 * s2)) * (h / (1 - h) ** 2) }; };
// ---------- 12.12  One set of misses, bent, fanned, linked or lopsided
const NOISE = (() => { const z = normals(1212, 40), w = normals(77, 40); let c = 0; return range(0, 39).map((i) => { c = 0.88 * c + 0.48 * w[i]; return { x: i / 39, z: z[i], run: c * 1.25, skew: Math.exp(0.9 * z[i]) - 1.5 }; }); })(), KIND = [({ x, z }) => 0.5 * z + 9 * (x - 0.5) ** 2 - 0.75, ({ x, z }) => z * (0.15 + 1.6 * x), ({ run }) => run, ({ skew }) => 0.75 * skew], NAMES = ['a bend', 'a fan', 'runs', 'lopsided'];
// ---------- 13.12  Two linked predictors: the matrix and the right-hand side
const M = [[10, 4], [4, 8]], RHS = [38, 28], BEST = [3, 2], down = (n, r) => { let b = [-1, 6]; const out = [b]; for (let i = 0; i < n; i++) { const g0 = M[0][0] * b[0] + M[0][1] * b[1] - RHS[0], g1 = M[1][0] * b[0] + M[1][1] * b[1] - RHS[1]; b = [clamp(b[0] - r * g0, -60, 60), clamp(b[1] - r * g1, -60, 60)]; out.push(b); } return out; };
/** A ring of the bowl u'Au = level around a centre, as points. */
const ring = (A, c, level) => { const l11 = Math.sqrt(A[0][0]), l21 = A[0][1] / l11, l22 = Math.sqrt(A[1][1] - l21 * l21), r = Math.sqrt(level); return range(0, 60).map((i) => { const a = (i * Math.PI) / 30, v = (r * Math.sin(a)) / l22, u = (r * Math.cos(a) - l21 * v) / l11; return [c[0] + u, c[1] + v]; }); };
// ---------- 13.13  Six points and their hat matrix
const HX = [1, 2, 3, 4, 5], HY = [2, 3.6, 3.1, 5, 5.2, 6.4], hat = (xs) => { const m = mean(xs), S = sxx(xs); return xs.map((a) => xs.map((b) => 1 / xs.length + ((a - m) * (b - m)) / S)); };
const CLOUD = (() => { const z = normals(1315, 240); return range(0, 119).map((i) => [z[2 * i], z[2 * i + 1]]); })();
// ---------- 13.18  Twelve people, no and yes
const WHO = [[1, 0], [1.8, 0], [2.4, 0], [3.1, 0], [3.7, 0], [4.3, 0], [5.7, 1], [6.3, 1], [6.9, 1], [7.6, 1], [8.2, 1], [9, 1]], logit = (rows) => { let a = 0, b = 0.5, h = [1, 0, 1]; for (let k = 0; k < 40; k++) { let g0 = 0, g1 = 0; h = [0, 0, 0]; rows.forEach(([x, y]) => { const u = x - 5, p = 1 / (1 + Math.exp(-(a + b * u))), w = Math.max(1e-9, p * (1 - p)); g0 += y - p; g1 += (y - p) * u; h = [h[0] + w, h[1] + w * u, h[2] + w * u * u]; }); const D = h[0] * h[2] - h[1] ** 2; if (!(D > 1e-12)) break; a += clamp((h[2] * g0 - h[1] * g1) / D, -1, 1); b += clamp((h[0] * g1 - h[1] * g0) / D, -1, 1); } return [a, b, Math.sqrt(h[0] / (h[0] * h[2] - h[1] ** 2))]; };

export default {
  '12.10': {
    title: 'Where the slope formula comes from',
    beats: [
      { say: 'Eight points and a line. The red lines are its misses, and we want the line whose squared misses add up to least.' },
      { say: 'First the height. For any slope, the best line is the one whose misses cancel out: it goes through the middle point $(\\bar x, \\bar y)$. If all misses leaned one way, you would just move the line.' },
      { say: 'So only the tilt is left. Turn the line about that point and plot the sum of squares against the slope. It falls, reaches a lowest point, and rises again.', move: 3 },
      { say: 'Written out, the sum is $S_{yy} - 2b\\,S_{xy} + b^2 S_{xx}$, where $S_{xx}$ adds the squares of $x - \\bar x$, and $S_{xy}$ the products with $y - \\bar y$. That is a parabola in $b$.' },
      { say: 'At its lowest point the curve is level: $-2S_{xy} + 2b\\,S_{xx} = 0$. So $b = \\frac{S_{xy}}{S_{xx}}$. No trying out is needed.' },
      { say: 'Hence squares: they give a smooth bowl with a single bottom and a formula. And if the misses follow a bell, the line with least squares is also the most likely one.' },
      { say: 'Plain sizes of misses would also do. That is sturdier against wild points, as a median is, but there is no formula for it.' },
      { say: 'Set the slope and the height. Can you get below the line’s own minimum?' },
    ],
    controls: [{ id: 'b', label: 'slope', min: 0, max: 1.6, step: 0.05, value: 1.1 }, { id: 'h', label: 'height above the middle', min: -1.5, max: 1.5, step: 0.1, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), t = at(2), b = mix(at(2) === 0 ? 0.35 : t < 1 ? 1.5 * t : mix(1.5, PB, at(4)), v.b, e), h = mix(mix(1.4, 0, at(1)), v.h, e), a = PM[1] - b * PM[0] + h, X = to(0, 9, 26, 206), Y = to(0, 9.5, 210, 30); frame(g, 26, 206, 210, 28, 'x', 'y'); const col = (y) => clamp(y, 0, 9.5), end = (x) => [X(x), Y(col(a + b * x))]; P.x.forEach((x, i) => g.line([[X(x), Y(P.y[i])], [X(x), Y(col(a + b * x))]], { c: 'red', w: 2, o: at(0) })); g.line(range(0, 30).map((i) => (9 * i) / 30).filter((x) => a + b * x >= 0 && a + b * x <= 9.5).map(end), { c: 'yellow', w: 3 }); dots(g, X, Y, P.x, P.y, 1); g.dot([X(PM[0]), Y(PM[1])], { c: 'green', r: 6, o: at(1) }); word(g, 'middle', X(PM[0]) + 8, Y(PM[1]) + 18, 'green', at(1) * (1 - at(2)), { ...L, ...S13 }); word(g, `sum of squares ${fix(sse(a, b), 1)}`, 26, 14, 'red', at(0), { ...L, ...S13 });
      const o = at(2), B = to(0, 1.6, 246, 386), S = to(0, 40, 210, 30), C = (q) => sse(PM[1] - q * PM[0], q), reach = e > 0 || at(3) > 0 ? 1.6 : 1.5 * t; g.line([[246, 210], [386, 210]], { c: 'soft', w: 1.5, o }); [0, 0.5, 1, 1.5].forEach((q) => tag(g, String(q), B(q), 224, { o })); tag(g, 'slope b', 386, 240, { ...R, o }); g.line(range(0, 60).map((i) => (reach * i) / 60).map((q) => [B(q), S(C(q))]), { c: 'pink', w: 2.5, o }); g.dot([B(b), S(Math.min(40, sse(a, b)))], { c: 'yellow', r: 6, o }); g.line([[B(PB) - 34, S(SMIN)], [B(PB) + 34, S(SMIN)]], { c: 'green', w: 2.5, o: at(4) }); word(g, `b = Sxy ÷ Sxx = ${fix(PB)}`, 386, 14, 'green', at(4), { ...R, ...S13 }); word(g, 'Syy − 2b Sxy + b² Sxx', 200, 266, 'pink', at(3) * (1 - at(5))); const q = at(5) * (1 - e), U = to(-1, 1, 30, 130), V = to(0, 1, 292, 246); g.line(range(-20, 20).map((i) => [U(i / 20), V((i / 20) ** 2)]), { c: 'pink', w: 2.5, o: q, upto: at(5) }); word(g, 'squares', 140, 272, 'pink', q, { ...L, ...S13 }); const w = at(6) * (1 - e), U2 = to(-1, 1, 226, 326); g.line([[U2(-1), V(1)], [U2(0), V(0)], [U2(1), V(1)]], { c: 'blue', w: 2.5, o: w, upto: at(6) }); word(g, 'sizes', 336, 272, 'blue', w, { ...L, ...S13 });
    },
  },
  12.11: {
    title: 'Which points steer the line?',
    beats: [
      { say: 'Eleven quiet points and a new one, high above the middle. Its miss is large: an outlier. The line is lifted a little but hardly turns.' },
      { say: 'Now move it far out to the right, on the line. Its miss is small. But it stands alone out there and has a long lever. This is called leverage.' },
      { say: 'Leverage depends on $x$ only: $h = \\frac1n + \\frac{(x - \\bar x)^2}{S_{xx}}$. Twice as far from the middle, about four times the pull. An unused lever does no harm.' },
      { say: 'Now both: far out and off the line. The line swings towards it. A point that changes the answer like this has influence: leverage times miss.' },
      { say: 'And look: its own miss has become small, since it pulled the line close. So a plot of misses may not give it away.' },
      { say: 'So refit without each point and see how far all fitted values move. That is Cook’s distance: $D = \\frac{e^2}{2s^2} \\times \\frac{h}{(1 - h)^2}$. Near 1 or above, look closer.' },
      { say: 'Look closer, not delete. It may be a typing error, a different kind of case, or the most telling point you have. Report the result with it and without it.' },
      { say: 'Move the point. Find a place far out where it does no harm, and a place where it misses by much and still does little.' },
    ],
    controls: [{ id: 'x', label: 'x of the point', min: 1, max: 14, step: 0.5, value: 10 }, { id: 'y', label: 'y of the point', min: 0, max: 11, step: 0.5, value: 9 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), k = at(3), x = mix(mix(4.5, 13, at(1)), v.x, e), y = mix(mix(mix(8.5, QA + QB * 13, at(1)), 2, k), v.y, e), c = cook(x, y), X = to(0, 14.5, 30, 290), Y = to(0, 11, 226, 24), cut = (f) => range(0, 58).map((i) => i / 4).filter((u) => f(u) >= 0 && f(u) <= 11).map((u) => [X(u), Y(f(u))]); frame(g, 30, 290, 226, 20, 'x', 'y'); dots(g, X, Y, Q.x, Q.y, 1); g.line(cut((u) => QA + QB * u), { c: 'soft', w: 2, dash: true }); g.line(cut((u) => c.a + c.b * u), { c: 'yellow', w: 3, o: at(0) }); g.line([[X(x), Y(y)], [X(x), Y(clamp(c.a + c.b * x, 0, 11))]], { c: 'red', w: 2.5, o: at(0) }); g.dot([X(x), Y(y)], { c: 'red', r: 6.5, o: at(0) }); const mx = (total(Q.x) + x) / 12; g.arrow([X(mx), 240], [X(x), 240], { c: 'pink', w: 3, o: at(1) * (Math.abs(x - mx) > 0.6 ? 1 : 0) }); word(g, 'lever', X((mx + x) / 2), 254, 'pink', at(1) * (Math.abs(x - mx) > 2.5 ? 1 : 0), S13);
      tag(g, 'grey: without it', 30, 274, { ...L }); word(g, 'yellow: with it', 134, 274, 'yellow', at(0), { ...L, size: 12 }); const T = (s, yy, col, o, z = {}) => word(g, s, 394, yy, col, o, { ...R, ...S13, ...z }); T('its miss', 40, 'red', at(0)); T(fix(c.e, 1), 60, 'red', at(0), { size: 16 }); T('leverage h', 96, 'pink', at(2)); T(fix(c.h), 116, 'pink', at(2), { size: 16 }); T('slope', 152, 'yellow', at(3)); T(`${fix(QB)} → ${fix(c.b)}`, 172, 'yellow', at(3)); T('Cook’s D', 208, 'ink', at(5)); T(fix(c.d, c.d > 10 ? 0 : 2), 228, c.d >= 1 ? 'red' : 'green', at(5), { size: 16 }); g.dot([X(x), Y(y)], { c: 'ink', r: 6.5 + 14 * at(4), ring: true, o: Math.sin(Math.PI * at(4)) }); word(g, 'look into it, don’t just delete', 384, 292, 'pink', at(6) * (1 - e), { ...R, ...S13 });
    },
  },
  12.12: {
    title: 'What a pattern in the misses means, and what to do',
    beats: [
      { say: 'The misses (residuals) of a fitted line, from left to right. If the line fits, they form an even band without any pattern. Four patterns tell you that something is wrong.' },
      { say: 'A bend: the truth isn’t straight. This is the worst, because then the slope itself is the wrong summary. Change the scale of $x$, or add a term in $x^2$.' },
      { say: 'A fan: the scatter grows. The line itself is still right on average, but its standard error is not. If scatter grows with the size of $y$, model $\\ln y$.' },
      { say: 'Or keep $y$. Weighted least squares lets shaky points count less. Robust standard errors, called sandwich, keep the line and work out its error from the misses as they are.' },
      { say: 'Runs: neighbours miss to the same side, as in data over time. Then you have fewer independent points than you think, and the standard error is far too small. Model the time.' },
      { say: 'Lopsided misses matter least. A slope is a kind of average, so the Central Limit Theorem makes it nearly Normal anyway. They only spoil the range for one new case.' },
      { say: 'So worry in this order: shape, independence, even scatter, bell. Pick a fault, and turn its remedy up.' },
    ],
    controls: [{ id: 'k', label: 'fault', min: 0, max: 3, step: 1, value: 0, format: (x) => NAMES[x] }, { id: 'r', label: 'remedy', min: 0, max: 1, step: 0.1, value: 0.4, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), X = to(0, 1, 40, 380), Y = to(-3, 3, 220, 40), b = [at(1), at(2), at(4), at(5)], k = e > 0 ? v.k : b[3] ? 3 : b[2] ? 2 : b[1] ? 1 : 0, prev = k ? KIND[k - 1] : (q) => 0.75 * q.z, t = e > 0 ? 1 : b[k], keep = e > 0 ? 1 - v.r * e : 1, w = at(3) * (1 - at(4)) * (e ? 0 : 1); g.line([[40, Y(0)], [380, Y(0)]], { c: 'soft', w: 2 }); NOISE.forEach((q, i) => { const y = mix(mix(prev(q), KIND[k](q), t), 0.75 * q.z, 1 - keep), s = k === 1 ? 1 - 0.75 * q.x * w : 1; if (k === 2 && t > 0.5 && i) { const p = NOISE[i - 1], yp = mix(mix(prev(p), KIND[k](p), t), 0.75 * p.z, 1 - keep); g.line([[X(p.x), Y(clamp(yp, -3, 3))], [X(q.x), Y(clamp(y, -3, 3))]], { c: 'faint', w: 1.5, o: t }); } g.dot([X(q.x), Y(clamp(y, -3, 3))], { c: 'blue', r: 5 * s + (w ? 2.5 * (1 - q.x) * w : 0), o: turn(at(0), i, 40) }); });
      const guide = [() => [range(0, 40).map((i) => i / 40).map((x) => [X(x), Y(9 * (x - 0.5) ** 2 - 0.75)])], () => [1, -1].map((s) => [[X(0), Y(0.3 * s)], [X(1), Y(2.9 * s)]]), () => [], () => [[[40, Y(-0.85)], [380, Y(-0.85)]]]][k](); guide.forEach((l) => g.line(l, { c: 'yellow', w: 2.5, dash: true, o: (e > 0 ? 1 : at(1) ? t : 0) * keep })); tag(g, 'fitted value, or time', 380, 238, R); tag(g, 'miss', 40, 26, L); const healthy = at(1) === 0; word(g, healthy ? 'an even band: fine' : NAMES[k], 210, 20, healthy ? 'green' : keep < 0.3 ? 'green' : 'red', 1, { size: 16 }); const hurt = ['the slope itself is wrong', 'slope fine, standard error wrong', 'standard error far too small', 'hardly any harm to the slope'], fix1 = ['change the scale, or add x²', w > 0.5 ? 'weights, or robust errors' : 'model ln y', 'model the time order', 'for the slope, nothing']; if (!healthy) { word(g, hurt[k], 200, 262, 'yellow', t); word(g, `remedy: ${fix1[k]}`, 200, 284, 'green', t); }
    },
  },
  12.13: {
    title: 'Two questions, two widths',
    beats: [
      { say: 'What do flats of 80 m² cost on average? And what will this one flat of 80 m² cost? The best guess is the same, the line. But the doubt is not.' },
      { say: 'Start with the average. In the middle of the data the line’s height is just a mean, so its variance is $\\frac{s^2}{n}$.' },
      { say: 'Away from the middle the slope’s doubt comes in. The line turns about its middle point. So the doubt in height grows with the distance: $\\frac{s\\,|x_0 - \\bar x|}{\\sqrt{S_{xx}}}$.' },
      { say: 'The two doubts are independent, so their variances add. Standard error of the average: $s\\sqrt{\\frac1n + \\frac{(x_0 - \\bar x)^2}{S_{xx}}}$. That is the narrow band, bent like a bow tie.' },
      { say: 'One flat also has its own miss from the line, with variance $s^2$. Add it: $s\\sqrt{1 + \\frac1n + \\frac{(x_0 - \\bar x)^2}{S_{xx}}}$. That is the wide band.' },
      { say: 'With more data the narrow band closes: the average becomes known. The wide one stops at about $\\pm 1.96\\,s$. Flats don’t become alike because you measured more of them.' },
      { say: 'Set the size asked about and the number of flats. Which band can you make narrow?' },
    ],
    controls: [{ id: 'x', label: 'size asked about', min: 20, max: 140, step: 5, value: 110 }, { id: 'n', label: 'flats measured', min: 6, max: 200, step: 2, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), z = normals(1213, 200), n = Math.round(at(5) > 0 ? mix(mix(16, 200, at(5)), v.n, e) : 16), xs = range(1, 200).map((i) => 45 + ((i * 37) % 71)), s = 45, use = xs.slice(0, n), mx = mean(use), S = sxx(use), x0 = mix(80, v.x, e), X = to(15, 145, 40, 384), Y = to(0, 620, 226, 24), f = (x) => 60 + 3 * x, nar = (x) => 1.96 * s * Math.sqrt(1 / n + (x - mx) ** 2 / S), wid = (x) => 1.96 * s * Math.sqrt(1 + 1 / n + (x - mx) ** 2 / S), G = range(0, 60).map((i) => 18 + (124 * i) / 60), band = (h, c, o, fill) => g.poly([...G.map((x) => [X(x), Y(f(x) + h(x))]), ...[...G].reverse().map((x) => [X(x), Y(f(x) - h(x))])], { c, w: 1.5, fill, o }); frame(g, 40, 384, 226, 20, 'size, m²', '£1,000'); [50, 100].forEach((x) => tag(g, String(x), X(x), 240)); band(wid, 'pink', at(4), 0.13); band(nar, 'green', at(3), 0.3); use.forEach((x, i) => g.dot([X(x), Y(f(x) + s * z[i])], { c: 'blue', r: 3.5, o: 0.75 }));
      const wob = at(2) * (1 - at(3)); [-1, 1].forEach((d) => g.line([[X(18), Y(f(18) + d * 0.9 * at(2) * (18 - mx))], [X(142), Y(f(142) + d * 0.9 * at(2) * (142 - mx))]], { c: 'yellow', w: 2, dash: true, o: wob })); g.line([[X(18), Y(f(18))], [X(142), Y(f(142))]], { c: 'yellow', w: 3 }); g.line([[X(mx), Y(f(mx) - nar(mx))], [X(mx), Y(f(mx) + nar(mx))]], { c: 'green', w: 5, o: at(1) * (1 - at(2)) }); const one = Math.max(at(0) * (1 - at(1)), at(3)); g.line([[X(x0), Y(f(x0) - wid(x0))], [X(x0), Y(f(x0) + wid(x0))]], { c: 'pink', w: 3, o: at(4) }); g.line([[X(x0), Y(f(x0) - nar(x0))], [X(x0), Y(f(x0) + nar(x0))]], { c: 'green', w: 6, o: at(3) }); g.dot([X(x0), Y(f(x0))], { c: 'ink', r: 6, o: one }); word(g, `their average: ± ${fix(nar(x0), 0)}`, 40, 262, 'green', at(3), L); word(g, `one flat: ± ${fix(wid(x0), 0)}`, 384, 262, 'pink', at(4), R); word(g, `${n} flats`, 384, 200, 'blue', at(0), R); word(g, `1.96 s = ${fix(1.96 * s, 0)}`, 200, 284, 'ink', at(5), S13);
    },
  },
  13.12: {
    title: 'The bottom of the bowl: solve for it, or walk down',
    beats: [
      { say: 'Two predictors, two slopes $b_1$ and $b_2$. Every point here is one choice of both. The rings join choices with equal sums of squares: you look into a bowl from above.' },
      { say: 'At the bottom the bowl is level in both directions. Level along $b_1$: $10b_1 + 4b_2 = 38$. That holds on a whole line of points, shown in blue.' },
      { say: 'Level along $b_2$: $4b_1 + 8b_2 = 28$, in pink. Only where the two cross is it level both ways. These are the normal equations, $X^TXb = X^Ty$.' },
      { say: 'Solve them: double the first, $20b_1 + 8b_2 = 76$, and take away the second. $16b_1 = 48$, so $b_1 = 3$, and then $b_2 = 2$.' },
      { say: 'The 4 stands off the diagonal because the two predictors move together. It tilts the bowl. With a 0 there, each slope could be found alone.' },
      { say: 'With thousands of slopes solving gets dear. So walk: from anywhere, look which way is steepest and take a step down. Then again. This is gradient descent.', move: 3 },
      { say: 'Set the step length and the number of steps. Too short is slow. What happens when the steps are too long?' },
    ],
    controls: [{ id: 'r', label: 'step length', min: 0.01, max: 0.16, step: 0.005, value: 0.12 }, { id: 'n', label: 'steps', min: 1, max: 25, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), X = to(-2, 8, 40, 340), Y = to(-3, 7, 262, 22), lines = 1 - 0.7 * at(5); [2, 12, 40, 90, 150].forEach((l, i) => g.line(ring(M, BEST, l).filter(([, b]) => b > -3 && b < 7.2).map(([p, q]) => [X(p), Y(q)]), { c: 'soft', w: 1.5, o: turn(at(0), i, 5) * 0.9 })); g.line([[40, 262], [340, 262]], { c: 'soft', w: 1.5 }); g.line([[40, 262], [40, 22]], { c: 'soft', w: 1.5 }); range(-2, 7).forEach((x) => { if (x % 2 === 0) tag(g, String(x).replace('-', '−'), X(x), 276); }); [0, 2, 4, 6].forEach((y) => tag(g, String(y), 32, Y(y), R)); word(g, 'b₁', 352, 262, 'ink', 1, { ...L, size: 13 }); word(g, 'b₂', 40, 10, 'ink', 1, { size: 13 }); const l1 = (y) => (38 - 4 * y) / 10, l2 = (y) => (28 - 8 * y) / 4; g.line([[X(l1(-2.6)), Y(-2.6)], [X(l1(6.6)), Y(6.6)]], { c: 'blue', w: 2.5, o: at(1) * lines, upto: at(1) }); g.line([[X(l2(-0.3)), Y(-0.3)], [X(l2(4.4)), Y(4.4)]], { c: 'pink', w: 2.5, o: at(2) * lines, upto: at(2) }); g.dot([X(3), Y(2)], { c: 'green', r: 6, o: at(3) }); word(g, '(3, 2)', X(3) + 12, Y(2) - 12, 'green', at(3), { ...L, ...S13 }); word(g, '10b₁ + 4b₂ = 38', 392, 24, 'blue', at(1) * lines, { ...R, ...S13 }); word(g, '4b₁ + 8b₂ = 28', 392, 44, 'pink', at(2) * lines, { ...R, ...S13 }); const q = at(4) * (1 - at(5)); word(g, 'linked: 4', 392, 72, 'yellow', q, { ...R, ...S13 }); g.line([[X(3) - 60, Y(2) - 60], [X(3) + 60, Y(2) + 60]], { c: 'yellow', w: 2, dash: true, o: q, upto: at(4) });
      const o = at(5), n = e > 0 ? v.n : Math.max(1, Math.round(12 * o)), r = e > 0 ? mix(0.05, v.r, e) : 0.05, way = down(n, r), into = way.map(([a, b]) => [clamp(a, -2, 8), clamp(b, -3, 7)]); g.line(into.map(([a, b]) => [X(a), Y(b)]), { c: 'yellow', w: 2.5, o }); into.forEach(([a, b], i) => g.dot([X(a), Y(b)], { c: i ? 'yellow' : 'red', r: i ? 3.5 : 6, o })); const [a, b] = way.at(-1), off = Math.hypot(a - 3, b - 2); word(g, off > 8 ? 'off the map' : `at (${fix(a)}, ${fix(b)})`, 392, 72, off > 5 ? 'red' : 'yellow', o, { ...R, ...S13 }); word(g, off > 5 ? 'too long: it climbs' : off < 0.05 ? 'arrived' : 'on its way', 392, 92, off > 5 ? 'red' : off < 0.05 ? 'green' : 'ink', o, { ...R, ...S13 });
    },
  },
  13.13: {
    title: 'The hat matrix: who decides each fitted value?',
    beats: [
      { say: 'Six points and their line. Take the fitted value at the third point. It is not made from that point’s $y$ alone: all six $y$ have a say.' },
      { say: 'It is a weighted sum of them. The bars show the weights. Near points count more, far ones less, and one on the other side can even count negatively.' },
      { say: 'Do this for each point and write its weights as a row. The table is called the hat matrix $H$, since $\\hat y = Hy$: it puts the hat on $y$. In general $H = X(X^TX)^{-1}X^T$.' },
      { say: 'Look along the diagonal: how much each point decides its own fitted value. That is its leverage $h$. The lone point on the right decides most of its own.' },
      { say: 'The leverages always add up to the number of coefficients, here 2. So on average each has $\\frac{p + 1}{n}$. Twice that or more stands out.' },
      { say: 'Fit the fitted values once more and nothing changes, as they already lie on a line. So $HH = H$. A shadow has no other shadow: $H$ casts $y$ onto what the predictors can express.' },
      { say: 'Pick a point and move the last one. $y$ appears nowhere in $H$. So can you know the leverage before you have measured anything?' },
    ],
    controls: [{ id: 'i', label: 'fitted value of point', min: 1, max: 6, step: 1, value: 6 }, { id: 'x', label: 'x of the last point', min: 5.5, max: 12, step: 0.5, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), x6 = mix(9, v.x, e), xs = [...HX, x6], H = hat(xs), row = e > 0.5 ? v.i - 1 : 2, [a, b] = fit(xs, HY), X = to(0, 12.5, 26, 206), Y = to(0, 8, 130, 24); frame(g, 26, 206, 130, 20, 'x', 'y'); g.line([[X(0.3), Y(a + 0.3 * b)], [X(12.3), Y(a + 12.3 * b)]], { c: 'yellow', w: 2.5 }); xs.forEach((x, i) => { const t = at(0) * (at(2) > 0 ? 0 : 1); g.line([[X(x), Y(HY[i])], [X(xs[row]), Y(a + b * xs[row])]], { c: 'green', w: 1.5, o: t * 0.7, upto: at(0) }); g.dot([X(x), Y(HY[i])], { c: i === row ? 'green' : 'blue', r: 5 }); }); g.dot([X(xs[row]), Y(a + b * xs[row])], { c: 'green', r: 6, ring: true, o: at(0) });
      const o = at(1), W = (w) => 210 - 74 * w; g.line([[26, W(0)], [206, W(0)]], { c: 'soft', w: 1.5, o }); xs.forEach((x, i) => { const w = H[row][i] * o, y = Math.min(W(0), W(w)); g.rect(X(x) - 5, y, 10, Math.abs(W(w) - W(0)), { c: w < 0 ? 'red' : i === row ? 'green' : 'blue', w: 0, fill: 0.85, o }); }); tag(g, `weights for point ${row + 1}`, 26, 146, { ...L, o }); const m = at(2), c = 29; H.forEach((r, i) => r.forEach((h, j) => { const t = m * turn(m, i, 6), x = 222 + c * j, y = 44 + c * i, d = i === j; g.rect(x, y, c - 2, c - 2, { c: h < 0 ? 'red' : 'blue', w: d && at(3) ? 2 : 0, fill: Math.min(0.9, 0.08 + Math.abs(h)), o: t }); if (d) g.rect(x, y, c - 2, c - 2, { c: 'yellow', w: 2.5, fill: 0, o: at(3) }); g.text(fix(h, 1), [x + c / 2 - 1, y + c / 2 - 1], { size: 11, bold: d, c: 'ink', o: t }); })); word(g, 'H', 308, 28, 'ink', m, { size: 17 }); g.rect(220, 42 + c * row, 6 * c + 2, c + 2, { c: 'green', w: 2, fill: 0, o: m * (1 - at(3)) + e }); word(g, `leverages: ${H.map((r, i) => fix(r[i])).join(' ')}`, 200, 252, 'yellow', at(3), S13); word(g, 'sum 2, average 2/6 = 0.33', 200, 274, 'yellow', at(4) * (1 - at(5)), S13); const s = at(5) * (1 - e); word(g, 'H H y = H y: the second time nothing moves', 200, 274, 'pink', s, S13); xs.forEach((x, i) => g.dot([X(x), Y(mix(HY[i], a + b * x, at(5)))], { c: 'pink', r: 4, o: s })); if (e) word(g, `point 6 decides ${pct(H[5][5])} of its own`, 200, 274, 'pink', e, S13);
    },
  },
  13.14: {
    title: 'The exact price of leaving a predictor out',
    beats: [
      { say: 'Does tutoring help? True effect: each hour adds 3 points. But weaker pupils get more tutoring, and each level of weakness costs 5 points. Weakness wasn’t recorded.' },
      { say: 'Look at the yellow link. An hour more of tutoring goes with 0.8 levels more weakness. We call this number $\\delta$: the slope of what was left out against what was kept.' },
      { say: 'So comparing pupils who differ by one hour, two things change: the hour itself, $+3$, and 0.8 levels of weakness, at $-5$ each.' },
      { say: 'The simple slope sees both together: $3 + (-5) \\times 0.8 = -1$. Tutoring seems to do harm. This is omitted variable bias, and the rule is exact: simple slope = own effect + other effect $\\times\\ \\delta$.' },
      { say: 'Why exact? Put “weakness $= \\delta \\times$ hours + rest” into the full model and collect the terms with hours. What is left has nothing more to do with hours.' },
      { say: 'So leaving out does no harm in two cases: the other predictor has no effect, or it isn’t linked to yours. A random draw makes $\\delta$ about 0. That is why experiments work.' },
      { say: 'Even unrecorded, you can reason about the sign: effect of the missing one times its link. Set both. When does the simple slope come out right?' },
    ],
    controls: [{ id: 'b', label: 'effect of a level of weakness', min: -8, max: 4, step: 0.5, value: -5 }, { id: 'd', label: 'link δ', min: -1, max: 1, step: 0.1, value: 0.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), b2 = mix(-5, v.b, e), d = mix(mix(0.8, 0, at(5)), v.d, e), sum = 3 + b2 * d, box = (s, x, y, c, dash) => { g.rect(x - 46, y - 16, 92, 32, { c, w: 2, fill: dash ? 0.05 : 0.2 }); word(g, s, x, y, c, 1, S13); }; box('tutoring', 74, 150, 'blue'); box('points', 326, 150, 'green'); box('weakness', 200, 48, 'pink', true); g.arrow([124, 150], [276, 150], { c: 'blue', w: 3, o: at(0) }); word(g, '+3 per hour', 200, 136, 'blue', at(0), S13); g.arrow([224, 68], [310, 130], { c: 'pink', w: 3, o: at(0) }); word(g, `${b2 > 0 ? '+' : ''}${fix(b2, b2 % 1 ? 1 : 0)} per level`, 284, 84, 'pink', at(0), { ...L, ...S13 }); g.line([[92, 132], [176, 66]], { c: 'yellow', w: 3, dash: true, o: at(1) * (Math.abs(d) < 0.03 ? 0.2 : 1) }); word(g, `δ = ${fix(d, 1)}`, 112, 84, 'yellow', at(1), { ...R, ...S13 }); const run = at(2) * (1 - at(3)), dot = (p, q, t, c) => g.dot([mix(p[0], q[0], t), mix(p[1], q[1], t)], { c, r: 7, o: run > 0 && run < 1 ? 1 : 0 }); dot([124, 150], [276, 150], at(2), 'blue'); if (at(2) < 0.5) dot([92, 130], [174, 68], 2 * at(2), 'yellow'); else dot([224, 68], [310, 130], 2 * at(2) - 1, 'pink');
      const X = to(-9, 13, 24, 376), y = 226, o = at(2); g.line([[24, y], [376, y]], { c: 'soft', w: 1.5, o }); [-5, 0, 5, 10].forEach((x) => { tag(g, String(x).replace('-', '−'), X(x), y + 14, { o }); g.line([[X(x), y - 3], [X(x), y + 3]], { c: 'soft', w: 1, o }); }); g.arrow([X(0), y - 14], [X(3 * o), y - 14], { c: 'blue', w: 5, o }); if (Math.abs(b2 * d) > 0.15) g.arrow([X(3), y - 28], [X(3 + b2 * d * o), y - 28], { c: 'pink', w: 5, o }); g.dot([X(sum), y], { c: 'yellow', r: 7, o: at(3) }); word(g, `3 + (${fix(b2, b2 % 1 ? 1 : 0)}) × ${fix(d, 1)} = ${fix(sum, 1)}`, 200, 270, Math.abs(sum - 3) < 0.25 ? 'green' : 'yellow', at(3), { size: 16 }); word(g, 'hours × (3 + (−5) × 0.8) + rest', 200, 292, 'pink', at(4) * (1 - at(5)), S13); word(g, 'no link, no error', 200, 292, 'green', at(5) * (1 - e), S13);
    },
  },
  13.15: {
    title: 'What a twin predictor costs',
    beats: [
      { say: 'Each dot is a flat: size across, number of rooms up. Large flats have more rooms. So the two predictors tell nearly the same story.' },
      { say: 'What is size by itself worth? For that you need flats with the same number of rooms and different sizes. Look along one row: only a short stretch is left.' },
      { say: 'Let $R^2_j$ be the share of size that rooms predict. Only the rest, $1 - R^2_j$, can tell the two apart. Here $R^2_j = 0.81$, so 19% is left.' },
      { say: 'The variance of the slope is $\\frac{\\sigma^2}{S_{xx}(1 - R^2_j)}$. So it grows by $\\frac{1}{1 - R^2_j} = 5.3$. That is the variance inflation factor, VIF.' },
      { say: 'The standard error grows by its root: $\\sqrt{5.3} = 2.3$ times. It is as if you had only a fifth of the data. From a VIF of 5 or 10 on, think about it.' },
      { say: 'Nothing is biased, and predictions are fine. Only the question “size or rooms?” can’t be answered. Drop one, combine the two, or find flats where they differ.' },
      { say: 'Tighten the link. How close must the twins be before the VIF really explodes?' },
    ],
    controls: [{ id: 'r', label: 'correlation of the two', min: 0, max: 0.99, step: 0.01, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), r = mix(0.9, v.r, e), k = Math.sqrt(1 - r * r), pts = CLOUD.map(([a, b]) => [a, r * a + k * b]), X = to(-3, 3, 30, 230), Y = to(-3, 3, 228, 28), vif = 1 / (1 - r * r); frame(g, 30, 230, 228, 24, 'size', 'rooms'); const s = at(1), c = 0.6; g.rect(30, Y(c + 0.22), 200, Y(c - 0.22) - Y(c + 0.22), { c: 'yellow', w: 0, fill: 0.16, o: s }); pts.forEach(([a, b], i) => { if (Math.abs(a) < 3 && Math.abs(b) < 3) { const on = s > 0.4 && Math.abs(b - c) < 0.22; g.dot([X(a), Y(b)], { c: on ? 'yellow' : 'blue', r: on ? 5 : 3.5, o: turn(at(0), i, 120) }); } }); g.line([[X(r * c - 1.96 * k), 244], [X(r * c + 1.96 * k), 244]], { c: 'yellow', w: 5, o: s }); g.line([[X(-1.96), 256], [X(1.96), 256]], { c: 'blue', w: 5, o: s }); tag(g, 'yellow: size within one row    blue: all sizes', 30, 272, { ...L, o: s });
      const T = (t, y, col, o, z = {}) => word(g, t, 388, y, col, o, { ...R, ...S13, ...z }); T(`R² = ${fix(r * r)}`, 40, 'pink', at(2)); g.rect(258, 56, 130, 18, { c: 'pink', w: 0, fill: 0.5, o: at(2) }); g.rect(258 + 130 * r * r, 56, 130 * k * k, 18, { c: 'yellow', w: 0, fill: 1, o: at(2) }); T(`its own: ${pct(k * k)}`, 88, 'yellow', at(2)); T(`VIF ${fix(vif, 1)}`, 124, vif >= 5 ? 'red' : 'green', at(3), { size: 18 }); T(`SE × ${fix(Math.sqrt(vif), 1)}`, 150, vif >= 5 ? 'red' : 'green', at(4), { size: 16 }); const w = Math.min(62, 9 * Math.sqrt(vif) * at(4) + 0.1); g.line([[323 - w, 176], [323 + w, 176]], { c: vif >= 5 ? 'red' : 'green', w: 6, o: at(4) }); g.line([[314, 192], [332, 192]], { c: 'soft', w: 6, o: at(4) }); tag(g, 'grey: no link', 388, 208, { ...R, o: at(4) }); word(g, 'predictions fine, “which of the two?” not', 200, 291, 'pink', at(5) * (1 - e), S13);
    },
  },
  13.16: {
    title: 'How sure is each coefficient?',
    beats: [
      { say: 'Repeat a study many times: the same predictors, new noise in $y$. Each time you get other coefficients. Each dot is one study’s pair $(b_1, b_2)$.' },
      { say: 'Why does a slope wobble so? It is a weighted sum of the $y$: $b = \\sum w_i y_i$, with $w_i = \\frac{x_i - \\bar x}{S_{xx}}$. Each $y$ brings the variance $\\sigma^2$.' },
      { say: 'By the rules for variances: $\\sigma^2 \\sum w_i^2 = \\frac{\\sigma^2}{S_{xx}}$. Noise goes in above, spread of $x$ below. A wide spread of $x$ holds the slope steady.' },
      { say: 'With several predictors $S_{xx}$ becomes the matrix $X^TX$, and dividing becomes its inverse: $\\text{Var}(b) = \\sigma^2(X^TX)^{-1}$.' },
      { say: 'For $\\begin{pmatrix}10&4\\\\4&8\\end{pmatrix}$ the inverse is $\\begin{pmatrix}0.125&-0.063\\\\-0.063&0.156\\end{pmatrix}$. On the diagonal are the variances. So the SEs are $0.35\\,\\sigma$ and $0.40\\,\\sigma$.' },
      { say: 'The entry off the diagonal is negative: if one slope comes out too high, the other tends to come out too low. They share the credit.' },
      { say: '$\\sigma^2$ is unknown, so estimate it from the misses: $s^2 = \\frac{\\text{SSE}}{n - p - 1}$. We divide by $n - p - 1$ since $p + 1$ numbers were already fitted to the data.' },
      { say: 'Set the link and the noise. When do the two slopes wobble independently?' },
    ],
    controls: [{ id: 'c', label: 'link, off the diagonal', min: -8, max: 8, step: 1, value: 0 }, { id: 's', label: 'noise σ', min: 0.5, max: 3, step: 0.1, value: 1.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), c = mix(4, v.c, e), s = mix(2, v.s, e), D = 80 - c * c, V = [8 / D, -c / D, 10 / D], l = Math.sqrt(V[0]), l21 = V[1] / l, l22 = Math.sqrt(V[2] - l21 * l21), X = to(-0.5, 6.5, 30, 250), Y = to(-1.5, 5.5, 246, 26); frame(g, 30, 250, 246, 22, '', ''); word(g, 'b₁', 262, 246, 'ink', 1, S13); word(g, 'b₂', 30, 12, 'ink', 1, S13); [0, 2, 4, 6].forEach((x) => tag(g, String(x), X(x), 260)); [0, 2, 4].forEach((y) => tag(g, String(y), 22, Y(y), R)); CLOUD.forEach(([p, q], i) => g.dot([X(3 + s * l * p), Y(2 + s * (l21 * p + l22 * q))], { c: 'blue', r: 3.2, o: 0.85 * turn(at(0), i, 120) })); g.dot([X(3), Y(2)], { c: 'green', r: 6 }); const se = [s * Math.sqrt(V[0]), s * Math.sqrt(V[2])], q = at(4); g.line([[X(3 - se[0]), 238], [X(3 + se[0]), 238]], { c: 'yellow', w: 5, o: q }); g.line([[38, Y(2 - se[1])], [38, Y(2 + se[1])]], { c: 'pink', w: 5, o: q });
      const w = Math.max(at(1), 0) * (1 - at(3)), W = to(1, 7, 276, 384); g.line([[270, 110], [390, 110]], { c: 'soft', w: 1.5, o: w }); range(1, 7).forEach((x) => { const h = 12 * (x - 4) * at(1); g.rect(W(x) - 6, Math.min(110, 110 - h), 12, Math.abs(h), { c: h < 0 ? 'red' : 'yellow', w: 0, fill: 0.85, o: w }); }); tag(g, 'weights w of each y', 390, 56, { ...R, o: w }); word(g, 'σ² ÷ Sxx', 330, 176, 'yellow', at(2) * (1 - at(3)), { size: 17 }); const T = (t, y, col, o, z = {}) => word(g, t, 392, y, col, o, { ...R, ...S13, ...z }); T('σ² × inverse of', 36, 'soft', at(3)); T(`10    ${fix(c, 0)}`, 58, 'ink', at(3)); T(`${fix(c, 0)}     8`, 78, 'ink', at(3)); T(`SE of b₁ ${fix(se[0])}`, 120, 'yellow', q); T(`SE of b₂ ${fix(se[1])}`, 142, 'pink', q); g.line([[X(3 - 1.9 * se[0]), Y(2 + 1.6 * se[1] * Math.sign(c || 1))], [X(3 + 1.9 * se[0]), Y(2 - 1.6 * se[1] * Math.sign(c || 1))]], { c: 'red', w: 2, dash: true, o: at(5) * (1 - at(6)), upto: at(5) }); T('one up,', 176, 'red', at(5) * (1 - at(6))); T('the other down', 194, 'red', at(5) * (1 - at(6))); word(g, 's² = SSE ÷ (n − p − 1)', 200, 284, 'green', at(6));
    },
  },
  13.17: {
    title: 'With an interaction, “the” effect depends on where you stand',
    beats: [
      { say: 'Response time against the size of a request, for the old version and the new. The new one starts lower but rises faster. That is an interaction.' },
      { say: 'The model: time = $20 + 0.3x - 8d + 0.2\\,x d$, with $d = 1$ for the new version. What is the effect of the new version? Everything with $d$ in it: $-8 + 0.2x$.' },
      { say: 'So the $-8$ in the output holds only at $x = 0$: a request of size 0. Nobody sends that. To report “8 ms faster” would be wrong.' },
      { say: 'So measure $x$ from its mean, here 60. This is called centring. The gap at 60 is $-8 + 0.2 \\times 60 = +4$, and now the output says $+4$: slower for a typical request.' },
      { say: 'The lines haven’t moved, and neither has any prediction. Only the point where you read off the gap has. The interaction itself is 0.2 as before.' },
      { say: 'It also helps the fit. Far from 0, $d$ and $xd$ are near twins, both switched on together. After centring they are much less linked, and the standard error of the effect of $d$ shrinks.' },
      { say: 'Move the point from which $x$ is measured, and the interaction. Where does the new version cost nothing?' },
    ],
    controls: [{ id: 'c', label: 'x measured from', min: 0, max: 100, step: 5, value: 60 }, { id: 'k', label: 'interaction', min: -0.2, max: 0.4, step: 0.05, value: 0.2 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), k = mix(0.2, v.k, e), c = mix(mix(0, 60, at(3)), v.c, e), X = to(0, 105, 44, 380), Y = to(0, 90, 226, 24), old = (x) => 20 + 0.3 * x, neu = (x) => old(x) - 8 + k * x, z = normals(1317, 40); frame(g, 44, 380, 226, 20, 'size x, KB', 'ms'); [0, 20, 40, 60, 80, 100].forEach((x) => { if (x < 90) tag(g, String(x), X(x), 240); }); const o = at(0); range(0, 19).forEach((i) => { const x = 60 + 15 * z[i], w = 60 + 15 * z[i + 20]; g.dot([X(x), Y(old(x) + 2.2 * z[39 - i])], { c: 'blue', r: 3, o: 0.55 * o }); g.dot([X(w), Y(neu(w) + 2.2 * z[(i * 7) % 40])], { c: 'yellow', r: 3, o: 0.55 * o }); }); g.line([[X(0), Y(old(0))], [X(100), Y(old(100))]], { c: 'blue', w: 3 }); g.line([[X(0), Y(neu(0))], [X(100), Y(neu(100))]], { c: 'yellow', w: 3 }); word(g, 'old', X(100) - 4, Y(old(100)) + 16, 'blue', 1, { ...R, ...S13 }); word(g, 'new', X(100) - 4, Y(neu(100)) + (k > 0.08 ? -12 : 30), 'yellow', 1, { ...R, ...S13 }); const gap = neu(c) - old(c), q = at(2); g.line([[X(c), 54], [X(c), 230]], { c: 'ink', w: 1.5, dash: true, o: q }); g.line([[X(c), Y(old(c))], [X(c), Y(neu(c))]], { c: gap > 0 ? 'red' : 'green', w: 6, o: q }); const sw = at(1) * (1 - at(2)), u = 100 * at(1); g.line([[X(u), Y(old(u))], [X(u), Y(neu(u))]], { c: 'pink', w: 5, o: sw }); word(g, `effect ${fix(neu(u) - old(u), 0)} ms`, 60, 40, 'pink', sw, L); word(g, `new version at x = ${fix(c, 0)}: ${gap > 0 ? '+' : ''}${fix(gap, 1)} ms`, 60, 40, Math.abs(gap) < 0.6 ? 'ink' : gap > 0 ? 'red' : 'green', q, L); word(g, `${fix(old(c), 0)} + 0.3(x − ${fix(c, 0)}) ${gap < 0 ? '−' : '+'} ${fix(Math.abs(gap), 1)}d ${k < 0 ? '−' : '+'} ${fix(Math.abs(k), 2)}(x − ${fix(c, 0)})d`, 212, 266, 'ink', Math.max(q, 0), S13); word(g, 'same lines, same predictions', 212, 288, 'green', at(4) * (1 - at(5)), S13); word(g, 'd and xd less linked: smaller errors', 212, 288, 'pink', at(5) * (1 - e), S13);
    },
  },
  13.18: {
    title: 'An interval for an odds ratio, and a split too clean',
    beats: [
      { say: 'Twelve pupils: hours of practice, and passed or not. A few on each side are mixed. The logistic curve gives a slope $b$, with a standard error.' },
      { say: 'The estimate of $b$ is roughly Normal. So the interval is built there: $b \\pm 1.96$ SE, called the Wald interval. A larger study finds $b = 0.7$ with SE 0.25: from 0.21 to 1.19.' },
      { say: 'Then turn both ends into odds ratios with $e^x$. The odds ratio runs from 1.23 to 3.29, around 2.01. So each hour about doubles the odds of passing.' },
      { say: 'Now suppose nobody is mixed: all below 5 hours fail, all above pass. A steeper curve fits better, a still steeper one better still. There is no best slope. This is complete separation.', move: 3 },
      { say: 'The computer stops somewhere, with a huge $b$ and an even larger SE. Then $\\frac{b}{\\text{SE}}$ is near 0, and the best predictor of all looks worthless.' },
      { say: 'So if a coefficient and its SE are both huge, think of separation. More data help, or fewer predictors, or a penalty on large slopes.' },
      { say: 'Swap pupils between fail and pass, and make the curve steeper. When does steeper stop paying?' },
    ],
    controls: [{ id: 'm', label: 'mixed pupils on each side', min: 0, max: 3, step: 1, value: 1 }, { id: 'b', label: 'slope b', min: 0.2, max: 8, step: 0.2, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), mixed = e > 0.5 ? v.m : at(3) > 0 ? 0 : 2, rows = WHO.map(([x, y], i) => [x, mixed && ((i <= 5 && i > 5 - 2 * mixed && (5 - i) % 2 === 1) || (i > 5 && i < 6 + 2 * mixed && (i - 6) % 2 === 1)) ? 1 - y : y]), X = to(0, 10, 40, 380), Y = to(0, 1, 170, 40), [a, bh] = logit(rows), free = at(3) > 0 || e > 0, b = e > 0 ? mix(8, v.b, e) : at(3) > 0 ? mix(0.7, 8, at(3)) : bh, a0 = free ? 0 : a, f = (x) => 1 / (1 + Math.exp(-(a0 + b * (x - 5)))), ll = total(rows.map(([x, y]) => Math.log(Math.max(1e-12, y ? f(x) : 1 - f(x))))); frame(g, 40, 380, 170, 30, 'hours'); tag(g, 'chance to pass', 40, 18, L); [0, 2, 4, 6, 8].forEach((x) => tag(g, String(x), X(x), 184)); g.line(range(0, 100).map((i) => i / 10).map((x) => [X(x), Y(f(x))]), { c: 'yellow', w: 3, o: at(0) }); rows.forEach(([x, y], i) => g.dot([X(x), Y(y)], { c: y ? 'green' : 'red', r: 5.5, o: turn(at(0), i, 12) }));
      const o = at(1) * (1 - at(3)), B = to(-0.2, 1.6, 50, 190), O = to(0, 4, 230, 380); if (o > 0.02) { ruler(g, B, 226, [0, 0.5, 1, 1.5], { o }); word(g, 'b = 0.7, SE 0.25', 50, 208, 'pink', o, { ...L, ...S13 }); g.line([[B(mix(0.7, 0.21, at(1))), 226], [B(mix(0.7, 1.19, at(1))), 226]], { c: 'pink', w: 6, o }); g.dot([B(0.7), 226], { c: 'ink', r: 5, o }); const q = o * at(2); ruler(g, O, 226, [0, 1, 2, 3, 4], { o: q }); word(g, 'odds ratio 2.01', 230, 208, 'green', q, { ...L, ...S13 }); g.line([[O(1.23), 226], [O(3.29), 226]], { c: 'green', w: 6, o: q }); g.dot([O(2.01), 226], { c: 'ink', r: 5, o: q }); word(g, '0.21 to 1.19', 120, 268, 'pink', o, S13); word(g, 'eˣ', 208, 226, 'yellow', q); word(g, '1.23 to 3.29', 304, 268, 'green', q, S13); }
      const w = Math.max(at(3), e); word(g, `slope b = ${fix(b, 1)}`, 40, 210, 'yellow', w, L); word(g, `likelihood per pupil ${fix(Math.exp(ll / 12), 3)}`, 380, 210, 'green', w, R); g.rect(40, 222, 340, 12, { c: 'soft', w: 1, fill: 0, o: w }); g.rect(40, 222, 340 * Math.exp(ll / 12) * w, 12, { c: 'green', w: 0, fill: 0.9, o: w }); word(g, mixed ? `best slope here: ${fix(bh, 1)}` : 'no best slope: steeper is always better', 210, 254, mixed ? 'ink' : 'red', w, S13); word(g, 'b huge, SE larger still: b ÷ SE ≈ 0', 210, 278, 'red', at(4) * (1 - at(5)), S13); word(g, 'more data, fewer predictors, or a penalty', 210, 278, 'pink', at(5) * (1 - e), S13);
    },
  },
};
