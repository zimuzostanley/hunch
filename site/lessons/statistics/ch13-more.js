// Chapter 13, more lessons: the design matrix, dummies and interactions, choosing among models, a regression table, fitting and using a logistic model.
import { PIX, range, mean, total, normals, fix, to, ruler, during, mix, memo, tShare, tReach } from './kit.js';
import { tag, sheet, turn, frame, curve, pct } from './draw.js';

const HOMES = [[1, 60, 2], [1, 80, 2], [1, 100, 3], [1, 120, 4]], COEF = [20, 2, 10], NAMES = ['ones', 'size', 'rooms'];
const DX = range(0, 11).map((i) => 1 + 0.75 * i), D0 = normals(13501, 12), D1 = normals(13502, 12);
// SSE after 0, 1, 2 ... 12 predictors: two that matter, then ten columns of pure noise.
const LADDER = memo((n) => { const cols = range(0, 12).map((k) => (k ? normals(13600 + k, n) : Array(n).fill(1))), z = normals(13703, n), Q = []; let r = z.map((e, i) => 0.55 * cols[1][i] + 0.45 * cols[2][i] + e); const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0); return cols.map((c) => { let u = c; Q.forEach((q) => { const w = dot(u, q); u = u.map((x, i) => x - w * q[i]); }); const len = Math.sqrt(dot(u, u)); u = u.map((x) => x / len); Q.push(u); const w = dot(r, u); r = r.map((x, i) => x - w * u[i]); return dot(r, r); }); });
const TAB = [['size', 1.8, 0.4], ['age', -0.9, 0.3], ['noise', -0.2, 0.25]];
const LG = [[1, 0], [2, 0], [3, 0], [4, 1], [5, 0], [6, 1], [7, 1], [8, 1]], S = (z) => 1 / (1 + Math.exp(-z));
const WALK = range(0, 8).reduce((w) => { const b = w.at(-1); return [...w, b - 0.12 * total(LG.map(([x, y]) => (S(b * (x - 4.5)) - y) * (x - 4.5))) / 2]; }, [0.05]);
/** Slope and bend of the average log loss at steepness b, and three jumps of Newton's method from the same start. */
const bend = (b) => [mean(LG.map(([x, y]) => (S(b * (x - 4.5)) - y) * (x - 4.5))), mean(LG.map(([x]) => { const p = S(b * (x - 4.5)); return p * (1 - p) * (x - 4.5) ** 2; }))];
const LEAP = range(0, 2).reduce((w) => { const b = w.at(-1), [s, h] = bend(b); return [...w, b - s / h]; }, [0.05]);
const CUTS = normals(13901, 40).map((z, i) => { const bad = i < 14; return [S((bad ? 0.5 : -1.3) + 1.1 * z), bad]; });

export default {
  13.4: {
    title: 'All the equations in one block',
    beats: [
      { say: 'Four houses. A model gives a price to each: $20 + 2 \\times \\text{size} + 10 \\times \\text{rooms}$. That is four sums of the same kind.' },
      { say: 'Write each house as a row of numbers: 1, size, rooms. The rows together are the design matrix $X$. Its first column is all ones, for the intercept.' },
      { say: 'Stand the coefficients up in a column $b$. Row times column gives a prediction: $1 \\times 20 + 60 \\times 2 + 2 \\times 10 = 160$. Go down row by row.', move: 4 },
      { say: 'So $\\hat y = Xb$, however many houses there are. The shapes must fit: $4 \\times 3$ times $3 \\times 1$ gives $4 \\times 1$.' },
      { say: 'Now multiply columns with columns. $X^\\top X$ has one entry for each pair. Its corner is $n = 4$, next to it the sum of the sizes.' },
      { say: 'Least squares solves $X^\\top X\\,b = X^\\top y$. With a million houses, $X^\\top X$ is still $3 \\times 3$.' },
      { say: 'For a richer model add a column: a square, a 0/1, a product. The solving stays the same, as long as the coefficients only multiply and add.' },
      { say: 'Choose two columns and watch their entry being made. When you swap the two, why does nothing change?' },
    ],
    controls: [{ id: 'i', label: 'first column', min: 1, max: 3, step: 1, value: 2 }, { id: 'j', label: 'second column', min: 1, max: 3, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), x = (j) => 58 + 48 * j, y = (i) => 48 + 26 * i, t = at(2), run = t * 4, extra = at(6) * (1 - e), I = v.i - 1, J = v.j - 1;
      NAMES.forEach((n, j) => tag(g, n, x(j), 24, { o: at(1), c: 'soft' })); HOMES.forEach((r, i) => { const on = at(2) > 0.01 && at(3) < 0.5 && (run >= i && run < i + 1 || (i === 0 && run >= 4)); if (on) g.rect(34, y(i) - 12, 144, 24, { c: 'yellow', w: 2, fill: 0.12 }); r.forEach((q, j) => { const col = e > 0.02 && (j === I || j === J); g.text(String(q), [x(j), y(i)], { size: 15, bold: col, c: col ? (j === I ? 'yellow' : 'green') : j ? 'ink' : 'soft', o: j ? at(0) : at(1) }); }); });
      const br = (a, b, y0, y1, o) => { g.line([[a + 6, y0], [a, y0], [a, y1], [a + 6, y1]], { c: 'soft', w: 1.5, o }); g.line([[b - 6, y0], [b, y0], [b, y1], [b - 6, y1]], { c: 'soft', w: 1.5, o }); }; br(32, 184 + 46 * extra, 34, 140, at(1)); g.text('X', [16, 87], { size: 17, bold: true, o: at(1) });
      if (extra > 0) { tag(g, 'size²', 204, 24, { c: 'pink', o: extra }); HOMES.forEach((r, i) => g.text(String(r[1] ** 2), [204, y(i)], { size: 13, c: 'pink', o: turn(at(6), i, 4) * extra })); }
      const bx = 256, hid = 1 - extra; br(bx - 22, bx + 22, 47, 127, at(2) * hid); COEF.forEach((c, j) => g.text(String(c), [bx, 61 + 26 * j], { size: 15, bold: true, c: 'pink', o: at(2) * hid })); tag(g, 'b', bx, 24, { o: at(2) * hid, c: 'pink' }); g.text('=', [297, 87], { size: 18, o: at(2) * hid }); br(314, 366, 34, 140, at(2) * hid); tag(g, 'prediction', 340, 24, { c: 'blue', o: at(2) * hid }); HOMES.forEach((r, i) => g.text(String(total(r.map((q, j) => q * COEF[j]))), [340, y(i)], { size: 15, bold: true, c: 'blue', o: during(run, i + 0.4, i + 0.9) * hid })); g.text('one more column,', [318, 76], { size: 14, bold: true, c: 'pink', o: extra }); g.text('one more coefficient', [318, 96], { size: 14, bold: true, c: 'pink', o: extra });
      ['4 × 3', '3 × 1', '4 × 1'].forEach((s, k) => g.text(s, [[106, bx, 340][k], 154], { size: 14, bold: true, c: 'green', o: turn(at(3), k, 3) * (1 - at(4)) }));
      const o = at(4) * hid, gx = (j) => 68 + 60 * j, gy = (i) => 196 + 30 * i; g.text('XᵀX', [20, gy(1)], { size: 13, bold: true, o }); br(42, 216, 180, 272, o); range(0, 8).forEach((k) => { const a = Math.floor(k / 3), b = k % 3, s = total(HOMES.map((r) => r[a] * r[b])), on = e > 0.02 && ((a === I && b === J)); if (on) g.rect(gx(b) - 26, gy(a) - 13, 52, 26, { c: 'yellow', w: 2, fill: 0.15, o: e }); g.text(String(s), [gx(b), gy(a)], { size: 14, bold: on, c: on ? 'yellow' : a === b ? 'blue' : 'ink', o: turn(o, k, 9) }); });
      g.text('XᵀX b = Xᵀy', [306, 196], { size: 17, bold: true, c: 'yellow', o: at(5) * (1 - e) }); g.text(extra > 0.5 ? 'now 4 × 4, solved as before' : '3 × 3, for any number of houses', [306, 222], { size: 11, c: 'soft', o: at(5) * (1 - e) }); if (e > 0) HOMES.forEach((r, i) => g.text(`${r[I]} × ${r[J]} = ${r[I] * r[J]}`, [306, 180 + 22 * i], { size: 14, o: turn(e, i, 5) })); g.text(`sum ${total(HOMES.map((r) => r[I] * r[J]))}`, [306, 272], { size: 15, bold: true, c: 'yellow', o: turn(e, 4, 5) });
    },
  },
  13.5: {
    title: 'A yes or no shifts the line, a product tilts it',
    beats: [
      { say: 'Rent against size, for flats with a balcony (yellow) and without (blue). One line for both would miss the difference.' },
      { say: 'Add a dummy variable $d$: 1 with a balcony, 0 without. The model is $\\hat y = b_0 + b_1x + b_2d$. Where $d = 0$ the last part is gone.' },
      { say: 'Where $d = 1$ it adds $b_2$, the same at every size. The line moves up in parallel. So $b_2$ is the jump at equal size.', move: 3 },
      { say: 'Perhaps a balcony is worth more in a large flat. Then add the product $xd$, with its own coefficient $b_3$.' },
      { say: 'Now the slope is $b_1$ without and $b_1 + b_3$ with a balcony. The product tilts one line: $b_3$ is the difference between the slopes.', move: 3 },
      { say: 'Careful: $b_2$ is now the jump at $x = 0$, where no flat is. At another size it is $b_2 + b_3x$.' },
      { say: 'A label with three values, such as north, south and west, needs two such columns. The third is the baseline: all zeros. Three columns would repeat the ones.' },
      { say: 'With only $d$ and no $x$, $b_0$ is one group’s mean and $b_2$ the gap between means. Its $t$ is the pooled two-sample $t$.' },
      { say: 'Move the jump and the tilt. Can you make the lines cross in the middle of the data?' },
    ],
    controls: [{ id: 'b', label: 'jump b₂', min: -6, max: 6, step: 0.5, value: 4 }, { id: 'c', label: 'tilt b₃', min: -1.5, max: 1.5, step: 0.1, value: -0.8 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(8), three = at(6) * (1 - at(7)), flat = at(7) * (1 - e), b2 = mix(mix(3, 0.5, at(4)), v.b, e), b3 = mix(mix(0, 0.7, at(4)), v.c, e), X = to(0, 10, 40, 380), Y = to(-3, 24, 252, 14), f0 = (x) => 4 + mix(1.1 * x, 5.7, flat), f1 = (x) => f0(x) + mix(b2 + b3 * x, 4.2, flat), move = at(2), out = 1 - during(three, 0, 0.5);
      frame(g, 40, 380, 252, 14, 'size', 'rent', out); DX.forEach((x, i) => { g.dot([X(x), Y(f0(x) + 0.9 * D0[i])], { c: 'blue', r: 3.6, o: turn(at(0), i, 12) * out }); g.dot([X(x + 0.2), Y(f1(x) + 0.9 * D1[i])], { c: 'yellow', r: 3.6, o: turn(at(0), i, 12) * out }); });
      g.line([[X(0), Y(f0(0))], [X(10), Y(f0(10))]], { c: 'blue', w: 3, o: at(1) * out, upto: at(1) }); g.line([[X(0), Y(mix(f0(0), f1(0), move))], [X(10), Y(mix(f0(10), f1(10), move))]], { c: 'yellow', w: 3, o: during(move, 0, 0.3) * out }); const xs = mix(mix(5, 0.12, at(5)), 5, at(7)); g.line([[X(xs), Y(f0(xs))], [X(xs), Y(f1(xs))]], { c: 'pink', w: 4, o: Math.max(during(move, 0.6, 1) * (1 - at(3)), at(5)) * out }); g.text(flat > 0.5 ? 'gap between the means' : at(5) > 0.5 ? 'b₂, at size 0' : 'b₂', [X(xs) + (flat > 0.5 ? -40 : 10), flat > 0.5 ? Y(5) : at(5) > 0.5 ? Y(1.6) : Y(f0(xs)) + 26], { size: 15, bold: true, c: 'pink', align: 'left', o: Math.max(during(move, 0.6, 1) * (1 - at(3)), at(5)) * out * (1 - e) });
      const y1 = 270; g.text(flat > 0.5 ? 'ŷ = b₀ + b₂d' : `ŷ = b₀ + b₁x + b₂d${at(3) > 0.3 ? ' + b₃xd' : ''}`, [40, y1 + 14], { size: 15, bold: true, align: 'left', o: at(1) * out }); g.text(`slopes 1.1 and ${fix(1.1 + b3, 1)}`, [380, y1 + 14], { size: 14, bold: true, c: 'yellow', align: 'right', o: at(4) * out * (1 - flat) }); g.text(`gap at size 5: ${fix(b2 + 5 * b3, 1)}`, [380, Y(-1.4)], { size: 14, bold: true, c: 'pink', align: 'right', o: e });
      if (three > 0) { sheet(g, 70, 50, [90, 60, 60, 60], 34, [['side', 'ones', 'south', 'west'], ['north', '1', '0', '0'], ['south', '1', '1', '0'], ['west', '1', '0', '1']], { size: 16, o: three, cell: (i, j) => ({ c: !i || !j ? 'soft' : j === 1 ? 'blue' : 'yellow', o: turn(three, i, 4) }) }); g.text('north is the baseline', [205, 214], { size: 15, bold: true, c: 'green', o: three }); g.text('a north column would be ones − south − west', [205, 240], { size: 13, c: 'red', o: during(three, 0.6, 1) }); }
    },
  },
  13.6: {
    title: 'More predictors always fit better. So charge for them',
    beats: [
      { say: 'Forty cases, and a model that grows. The first two predictors matter. $R^2$, the share of the variation explained, climbs quickly.' },
      { say: 'Now add ten columns of pure noise. $R^2$ still climbs. It can never fall: the fit may always set a useless coefficient near 0.', move: 3 },
      { say: 'Adjusted $R^2$ divides each sum of squares by its degrees of freedom: $1 - \\frac{\\text{SSE}/(n-p-1)}{\\text{SST}/(n-1)}$. A predictor must earn its place, or it falls.' },
      { say: 'AIC starts from the likelihood $L$ of the data: $2k - 2\\log L$ for $k$ parameters. Smaller is better, and each parameter costs 2.' },
      { say: 'BIC charges $\\ln n$ instead of 2. For $n = 40$ that is 3.7, so it leans to smaller models. The rings mark the lowest: 3 predictors for AIC, one of them noise, and 2 for BIC.' },
      { say: 'Only differences count, and only on the same data. An AIC of 380 says nothing alone. And the lowest of a bad bunch may still be bad.' },
      { say: 'Set the size of the model and the number of cases. Do the two criteria always agree?' },
    ],
    controls: [{ id: 'k', label: 'predictors', min: 0, max: 12, step: 1, value: 7 }, { id: 'n', label: 'cases', min: 20, max: 200, step: 20, value: 80 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = e > 0.5 ? v.n : 40, L = LADDER(n), R = L.map((s) => 1 - s / L[0]), A = L.map((s, p) => 1 - (s / (n - p - 1)) / (L[0] / (n - 1))), aic = L.map((s, p) => n * Math.log(s / n) + 2 * (p + 2)), bic = L.map((s, p) => n * Math.log(s / n) + Math.log(n) * (p + 2)), rel = (q) => q.map((x) => x - Math.min(...q)), X = to(0, 12, 46, 330), Y = to(0, 0.8, 138, 24), top = Math.max(...rel(bic), ...rel(aic)) * 1.05, Z = to(0, top, 256, 170), up = 2 * at(0) + 10 * at(1);
      frame(g, 46, 340, 138, 20); [0, 0.4, 0.8].forEach((q) => tag(g, pct(q), 40, Y(q), { align: 'right' })); const k = e > 0.5 ? v.k : null; range(0, 12).forEach((p) => { tag(g, String(p), X(p), 270, { o: at(0), c: p > 0 && p < 3 ? 'green' : 'soft' }); }); tag(g, 'predictors', 188, 286, { o: at(0) });
      const path = (q, W, c, o, u = 1) => { g.line(q.map((s, p) => [X(p), W(s)]), { c, w: 2.5, o, upto: u }); q.forEach((s, p) => g.dot([X(p), W(s)], { c, r: p === k ? 6 : 3, o: o * (u >= p / 12 - 0.01 ? 1 : 0) })); }; path(R, Y, 'blue', 1, up / 12); g.text('R²', [340, Y(R[12]) - 4], { size: 15, bold: true, c: 'blue', align: 'left', o: at(1) }); path(A, Y, 'yellow', at(2), at(2)); g.text('adjusted', [338, Y(A[12]) + 6], { size: 13, bold: true, c: 'yellow', align: 'left', o: at(2) });
      const lab = (Math.abs(Z(rel(aic)[12]) - Z(rel(bic)[12])) < 16); frame(g, 46, 340, 256, 166, '', '', at(3)); path(rel(aic), Z, 'green', at(3), at(3)); path(rel(bic), Z, 'pink', at(4), at(4)); g.text('AIC', [340, Z(rel(aic)[12]) + (lab ? 9 : 0)], { size: 14, bold: true, c: 'green', align: 'left', o: at(3) }); g.text('BIC', [340, Z(rel(bic)[12]) - (lab ? 9 : 0)], { size: 14, bold: true, c: 'pink', align: 'left', o: at(4) }); [[aic, 'green', 8], [bic, 'pink', 11]].forEach(([q, c, r]) => g.dot([X(q.indexOf(Math.min(...q))), 256], { c, r, ring: true, o: at(4) })); tag(g, 'above the lowest', 52, 158, { align: 'left', o: at(3) }); g.text('differences only', [200, 178], { size: 13, bold: true, c: 'red', o: at(5) * (1 - e) });
      if (k !== null) g.text(`R² ${pct(R[k])}, adjusted ${pct(A[k])}`, [60, 12], { size: 13, bold: true, align: 'left', o: e });
    },
  },
  13.7: {
    title: 'Reading a regression table',
    beats: [
      { say: 'Software prints one row per predictor. Here is rent for 40 flats, on size, age and street noise. Read each row from left to right.' },
      { say: 'The coefficient: with age and noise held fixed, 1 m² more goes with 1.8 more rent on average. The words “held fixed” belong to every row.' },
      { say: 'The standard error: how much this coefficient would swing from sample to sample. Draw one of them to each side.' },
      { say: '$t$ is the first divided by the second: $\\frac{1.8}{0.4} = 4.5$. So many standard errors away from 0.' },
      { say: 'With $n - p - 1 = 40 - 3 - 1 = 36$ degrees of freedom, $t$ gives the p-value for “this coefficient is 0”. Size and age pass, noise does not.' },
      { say: 'The interval is $b \\pm 2.03$ standard errors. For noise it covers 0. That is not proof of no effect: the interval also holds −0.7.' },
      { say: 'The $F$ below asks something else: are all three coefficients 0 at once? And $R^2$ says how much of the variation is explained, not whether the model is right.' },
      { say: 'Set a coefficient and its standard error. How small must the error be before 0.5 counts as clear?' },
    ],
    controls: [{ id: 'b', label: 'coefficient of noise', min: -2, max: 2, step: 0.1, value: 0.5 }, { id: 's', label: 'its standard error', min: 0.05, max: 1, step: 0.05, value: 0.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), rows = TAB.map(([w, b, s], i) => (i === 2 ? [w, mix(b, v.b, e), mix(s, v.s, e)] : [w, b, s])), rt = tReach(0.95, 36), cx = [44, 122, 196, 262, 338], y = (i) => 56 + 28 * i; ['', 'coefficient', 'std error', 't', 'p'].forEach((s, j) => tag(g, s, cx[j], 26, { o: at(0) })); g.line([[14, 40], [386, 40]], { c: 'soft', w: 1.5, o: at(0) });
      rows.forEach(([w, b, s], i) => { const t = b / s, p = 1 - tShare(Math.abs(t), 36), o = turn(at(0), i, 3), ps = p < 0.001 ? '< 0.001' : fix(p, 3), sig = p < 0.05, hot = (k) => at(k) * (1 - at(k + 1)); g.text(w, [cx[0], y(i)], { size: 15, o }); g.text(fix(b, 1), [cx[1], y(i)], { size: 15, bold: hot(1) > 0.3, c: hot(1) > 0.3 ? 'yellow' : 'ink', o }); g.text(fix(s, 2), [cx[2], y(i)], { size: 15, bold: hot(2) > 0.3, c: hot(2) > 0.3 ? 'pink' : 'ink', o }); g.text(fix(t, 1), [cx[3], y(i)], { size: 15, bold: hot(3) > 0.3, c: hot(3) > 0.3 ? 'yellow' : 'ink', o: o * Math.max(0.25, turn(at(3), i, 3)) }); g.text(ps, [cx[4], y(i)], { size: 15, bold: true, c: at(4) < 0.3 ? 'ink' : sig ? 'green' : 'red', o: o * Math.max(0.25, turn(at(4), i, 3)) }); });
      const X = to(-3, 3, 70, 380), q = (i) => 164 + 24 * i; g.line([[X(0), 150], [X(0), 232]], { c: 'ink', w: 1.5, dash: true, o: at(1) }); ruler(g, X, 236, [-3, -2, -1, 0, 1, 2, 3], { o: at(1) }); rows.forEach(([w, b, s], i) => { const r = mix(at(2), rt, at(5)) * s; tag(g, w, 60, q(i), { align: 'right', o: at(1) }); g.line([[X(b - r), q(i)], [X(b + r), q(i)]], { c: at(5) > 0.5 ? 'blue' : 'pink', w: 5, o: at(2) }); g.dot([X(b), q(i)], { c: 'yellow', r: 5.5, o: turn(at(1), i, 3) }); });
      g.text('F = 11.2 on 3 and 36,  p < 0.001,  R² = 48%', [200, 278], { size: 14, bold: true, c: 'green', o: at(6) * (1 - e) }); const t = rows[2][1] / rows[2][2]; g.text(`t = ${fix(rows[2][1], 1)} / ${fix(rows[2][2])} = ${fix(t, 2)}: ${Math.abs(t) > rt ? 'clear of 0' : 'not clear of 0'}`, [200, 278], { size: 15, bold: true, c: Math.abs(t) > rt ? 'green' : 'red', o: e });
    },
  },
  13.8: {
    title: 'How a logistic curve is fitted',
    beats: [
      { say: 'Eight visitors: minutes on the page, and whether they bought. The curve gives each a chance of buying. Which curve is best?' },
      { say: 'For each visitor, take the chance the curve gave to what in fact happened. For those who bought it is $p$, for the others $1 - p$.' },
      { say: 'Turn it into a loss: $-\\ln$ of that chance. At 1 it is nothing. At 0.5 it is 0.69. Near 0 it shoots up: sure and wrong is punished hard.' },
      { say: 'The average of the eight is the log loss. Least log loss is the same as greatest likelihood.' },
      { say: 'Try every steepness, and plot the loss for each. It is a bowl, with one lowest point.' },
      { say: 'No formula gives that point. So walk downhill: the slope of the loss is an average of $(p - y)\\,x$. Step against it until it is flat: gradient descent.', move: 4 },
      { say: 'Libraries take longer steps. Lay a parabola on the bowl where you stand, and jump to its lowest point: Newton’s method. Each jump is a least squares fit with weights $p(1 - p)$.', move: 3 },
      { say: 'If yes and no were split perfectly by $x$ (complete separation), a steeper curve would always be better. The bowl would have no bottom, and the coefficient would run away.' },
      { say: 'Set the steepness and the middle yourself. How low can you get the loss?' },
    ],
    controls: [{ id: 'b', label: 'steepness', min: 0, max: 3, step: 0.1, value: 2 }, { id: 'a', label: 'middle', min: 1, max: 8, step: 0.25, value: 5.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(8), w = at(5) * 8, k = Math.min(7, Math.floor(w)), sep = at(7) * (1 - e), jump = at(6) * 3, j = Math.min(2, Math.floor(jump)), nw = at(6) * (1 - at(7)), b = mix(at(6) > 0 ? mix(LEAP[j], LEAP[j + 1], during(jump - j, 0.5, 1)) : at(4) > 0.02 ? mix(WALK[k], WALK[k + 1], w - k) : 0.6, v.b, e), a = mix(4.5, v.a, e), D = sep > 0.5 ? LG.map(([x]) => [x, x > 4.5 ? 1 : 0]) : LG, lo = (q, m = a) => mean(D.map(([x, y]) => Math.log1p(Math.exp(-(y ? 1 : -1) * q * (x - m))))), X = to(0, 9, 34, 236), Y = to(0, 1, 130, 24); frame(g, 34, 240, 130, 18, 'minutes', ''); tag(g, '1', 26, Y(1)); tag(g, '0', 26, Y(0));
      curve(g, X, Y, (x) => S(b * (x - a)), 0, 9, { c: 'yellow', w: 2.5, o: at(0) }); D.forEach(([x, y], i) => { const p = S(b * (x - a)), o = turn(at(1), i, 8); g.line([[X(x), Y(p)], [X(x), Y(1 - y)]], { c: y ? 'green' : 'red', w: 4, o: o * 0.8 }); g.dot([X(x), Y(y)], { c: y ? 'green' : 'red', r: 5, o: turn(at(0), i, 8) }); const l = -Math.log(Math.max(1e-9, y ? p : 1 - p)), h = Math.min(74, 34 * l), q = turn(at(2), i, 8); g.rect(X(x) - 8, 252 - h * q, 16, h * q, { c: y ? 'green' : 'red', w: 0, fill: 0.8, o: at(2) }); });
      g.line([[34, 252], [240, 252]], { c: 'soft', w: 1.5, o: at(2) }); tag(g, 'loss of each: −ln(chance)', 34, 270, { align: 'left', o: at(2) }); const m = lo(b); g.line([[34, 252 - 34 * m], [240, 252 - 34 * m]], { c: 'blue', w: 2, dash: true, o: at(3) }); g.text(`log loss ${fix(m, 3)}`, [240, 288], { size: 15, bold: true, c: 'blue', align: 'right', o: at(3) });
      const Bx = to(0, 3, 272, 386), By = to(0, 1.6, 200, 40), o = at(4); frame(g, 272, 388, 200, 36, 'steepness', '', o); tag(g, 'log loss', 330, 22, { o, c: 'blue' }); g.line(range(0, 60).map((i) => i / 20).map((q) => [Bx(q), By(Math.min(1.6, lo(q)))]), { c: 'blue', w: 2.5, o, upto: o }); g.dot([Bx(b), By(Math.min(1.6, m))], { c: 'yellow', r: 6.5, o }); range(0, k).forEach((i) => g.dot([Bx(WALK[i]), By(lo(WALK[i], 4.5))], { c: 'pink', r: 3, o: at(5) * (1 - at(6)) })); if (nw > 0) { const q0 = LEAP[j], [s1, s2] = bend(q0), h0 = lo(q0, 4.5); g.line(range(0, 60).map((i) => i / 20).map((q) => [q, h0 + s1 * (q - q0) + (s2 * (q - q0) ** 2) / 2]).filter((p) => p[1] < 1.6 && p[1] > 0).map(([q, y]) => [Bx(q), By(y)]), { c: 'green', w: 2, dash: true, o: nw * during(jump - j, 0, 0.4) }); range(0, j).forEach((i) => g.dot([Bx(LEAP[i]), By(lo(LEAP[i], 4.5))], { c: 'green', r: 3.5, o: nw })); g.text(`Newton, jump ${j + 1}`, [330, 236], { size: 13, bold: true, c: 'green', o: nw }); } g.text('no bottom', [330, 120], { size: 14, bold: true, c: 'red', o: sep });
    },
  },
  13.9: {
    title: 'From a chance to a decision',
    beats: [
      { say: 'A model gives forty loans a chance of default. Red ones did default, blue ones did not. The model is done. But whom do you turn down?' },
      { say: 'Choose a cut-off: turn down every loan above it. At 0.5 you miss the red ones on the left, and turn down the blue ones on the right.' },
      { say: 'Lower the cut-off. You catch more red ones, and turn away more blue ones. One kind of error is traded for the other.', move: 3.4 },
      { say: 'What does each error cost? Say a missed default costs 5, and a good customer turned away costs 1. Add up the cost at every cut-off.' },
      { say: 'In theory, turn down when $p \\times 5 > (1 - p) \\times 1$. That is when $p > \\frac{1}{1 + 5} = 0.17$. Only the costs decide. It need not be 0.5.' },
      { say: 'With two predictors the cut-off is a straight line across the map, the decision boundary: $b_0 + b_1x_1 + b_2x_2 = \\ln\\frac{p}{1-p}$. Another cut-off shifts it in parallel.' },
      { say: 'Set the cut-off and the cost of a miss. Where is the total cheapest, and how close is that to the rule?' },
    ],
    controls: [{ id: 'c', label: 'cut-off', min: 0.02, max: 0.98, step: 0.02, value: 0.3 }, { id: 'm', label: 'cost of a miss', min: 1, max: 20, step: 1, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), map = at(5) * (1 - e), one = 1 - during(map, 0, 0.5), M = mix(5, v.m, e), c = mix(mix(0.5, 0.24, at(2)), v.c, e), X = to(0, 1, 36, 384), ruled = 1 / (1 + M), miss = CUTS.filter(([p, b]) => b && p <= c).length, hit = 14 - miss, turned = CUTS.filter(([p, b]) => !b && p > c).length; const cost = (q) => CUTS.reduce((s, [p, b]) => s + (b && p <= q ? M : !b && p > q ? 1 : 0), 0);
      if (one > 0) { ruler(g, X, 112, [0, 0.2, 0.4, 0.6, 0.8, 1], { o: one }); tag(g, 'chance of default', 384, 142, { align: 'right', o: one }); g.rect(X(c), 30, 384 - X(c), 82, { c: 'pink', w: 0, fill: 0.14, o: at(1) * one }); g.line([[X(c), 24], [X(c), 112]], { c: 'pink', w: 3, o: at(1) * one }); g.text(`turn down above ${fix(c)}`, [X(c) + (c > 0.6 ? -4 : 4), 14], { size: 13, bold: true, c: 'pink', align: c > 0.6 ? 'right' : 'left', o: at(1) * one }); CUTS.forEach(([p, b], i) => { const wrong = b ? p <= c : p > c; g.dot([X(p), (b ? 50 : 84) + ((i * 7) % 5) * 4 - 8], { c: b ? 'red' : 'blue', r: 5, o: one * turn(at(0), i, 40) }); if (wrong) g.dot([X(p), (b ? 50 : 84) + ((i * 7) % 5) * 4 - 8], { c: 'ink', r: 8, ring: true, o: one * at(1) }); });
        g.text(`caught ${hit} of 14`, [36, 166], { size: 13, bold: true, c: 'green', align: 'left', o: at(1) * one }); g.text(`missed ${miss}`, [176, 166], { size: 13, bold: true, c: 'red', align: 'left', o: at(1) * one }); g.text(`good turned away ${turned}`, [384, 166], { size: 13, bold: true, c: 'blue', align: 'right', o: at(1) * one });
        const o = at(3) * one, all = range(1, 49).map((i) => i / 50), top = Math.max(...all.map(cost)), Z = to(0, top, 278, 196); g.line([[36, 278], [384, 278]], { c: 'soft', w: 1.5, o }); g.line(all.map((q) => [X(q), Z(cost(q))]), { c: 'yellow', w: 2.5, o, upto: at(3) }); g.dot([X(c), Z(cost(c))], { c: 'pink', r: 6, o }); g.text(`cost ${fix(cost(c), 0)}`, [384, 188], { size: 14, bold: true, c: 'yellow', align: 'right', o }); g.line([[X(ruled), 190], [X(ruled), 278]], { c: 'green', w: 2.5, dash: true, o: at(4) * one }); g.text(`rule ${fix(ruled)}`, [X(ruled) + 6, 194], { size: 13, bold: true, c: 'green', align: 'left', o: at(4) * one }); }
      if (map > 0) { const o = map, A = to(0, 10, 40, 380), B = to(0, 10, 258, 20), z = normals(13951, 90); frame(g, 40, 380, 258, 20, 'debt', '', o); tag(g, 'income', 46, 10, { align: 'left', o }); range(0, 44).forEach((i) => { const bad = i % 5 < 2, x = Math.min(9.8, Math.max(0.2, (bad ? 6.3 : 4) + 1.7 * z[2 * i])), y = Math.min(9.8, Math.max(0.2, (bad ? 3.8 : 6) + 1.7 * z[2 * i + 1])); g.dot([A(x), B(y)], { c: bad ? 'red' : 'blue', r: 4, o }); }); const sh = mix(0, 2.4, during(map, 0.5, 1)), ln = (s, col, dash) => { g.line([[A(0), B(Math.max(0, 0.2 + s))], [A(10 - Math.max(0, 0.2 + s) - 0.2), B(Math.min(10, 10))]], { c: col, w: 3, dash, o }); }; ln(0, 'soft', true); ln(sh, 'pink', false); g.text('cut-off 0.5', [392, 10], { size: 13, c: 'soft', bold: true, align: 'right', o }); g.text('lower cut-off', [300, 10], { size: 13, c: 'pink', bold: true, align: 'right', o: during(map, 0.8, 1) }); }
    },
  },
  '13.10': {
    title: 'One umbrella over three regressions',
    beats: [
      { say: 'Every one of these models starts alike: a weighted sum of the predictors, $z = b_0 + b_1x$. It can be any number, from very negative to very large.' },
      { say: 'For a measured amount, such as a weight, use $z$ as it is. The noise around it is Normal. This is ordinary regression.' },
      { say: 'For a yes or no you need a chance between 0 and 1. Squash $z$ with the S curve. The response is a coin with that chance: logistic regression.' },
      { say: 'For a count you need a mean above 0. Take $e^z$. The response is a Poisson count, whose spread grows with its mean: Poisson regression.' },
      { say: 'The link function runs the other way, from mean to $z$: none, $\\ln\\frac{p}{1-p}$, or $\\ln$ of the mean. Together with the noise it makes a generalised linear model.' },
      { say: 'So read a coefficient by its link. One more $x$ adds $b$ to an amount, multiplies the odds by $e^b$, or multiplies the mean count by $e^b$.' },
      { say: 'Move $z$ along. Which of the three means changes fastest at the right, and which hardly at all?' },
    ],
    controls: [{ id: 'z', label: 'weighted sum z', min: -3, max: 3, step: 0.25, value: 1.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), z = mix(0, v.z, e), T = [['an amount', 'z', (q) => q, -3, 3, 'blue', 'Normal', 'adds b'], ['a yes or no', 'chance', S, 0, 1, 'yellow', 'coin', 'odds × eᵇ'], ['a count', 'mean', Math.exp, 0, 20, 'green', 'Poisson', 'mean × eᵇ']]; const Z = to(-3, 3, 60, 340); ruler(g, Z, 50, [-3, -2, -1, 0, 1, 2, 3]); tag(g, 'z = b₀ + b₁x', 200, 14, { size: 14, c: 'ink', o: at(0) }); g.dot([Z(mix(-3, z, at(0))), 50], { c: 'pink', r: 8 });
      T.forEach(([w, u, f, lo, hi, c, noise, read], i) => { const x0 = 26 + 128 * i, o = at(i + 1), X = to(-3, 3, x0, x0 + 100), Y = to(lo, hi, 196, 112); tag(g, w, x0 + 50, 92, { c, size: 13, o }); g.line([[x0, 196], [x0 + 100, 196]], { c: 'soft', w: 1.5, o }); g.line([[x0, 112], [x0, 196]], { c: 'soft', w: 1.5, o }); tag(g, i === 1 ? '1' : i ? '20' : '3', x0 - 7, 112, { align: 'right', o }); tag(g, i ? '0' : '−3', x0 - 7, 196, { align: 'right', o }); g.line(range(0, 48).map((k) => -3 + k / 8).map((q) => [X(q), Y(f(q))]), { c, w: 3, o, upto: o }); g.dot([X(z), Y(f(z))], { c: 'pink', r: 6, o }); g.text(`${u} ${fix(f(z), i === 1 ? 2 : 1)}`, [x0 + 50, 214], { size: 14, bold: true, c: 'pink', o }); g.text(noise, [x0 + 50, 236], { size: 13, c: 'soft', o }); g.text(['link: none', 'link: log odds', 'link: ln'][i], [x0 + 50, 256], { size: 13, bold: true, o: turn(at(4), i, 3) }); g.text(read, [x0 + 50, 278], { size: 14, bold: true, c, o: turn(at(5), i, 3) }); });
    },
  },
  '13.11': {
    title: 'Softmax: scores into shares',
    beats: [
      { say: 'A picture could be a cat, a dog or a bird. The model gives each a score, a weighted sum: 1, 2 and −1. Scores are not chances: one is negative.' },
      { say: 'Raise $e$ to each score. Now all are above 0: 2.72, 7.39 and 0.37. A higher score still means more.', move: 3 },
      { say: 'Divide each by their total, 10.48. The shares are 26%, 71% and 4%. They add up to 1, so they can serve as chances. That is softmax.' },
      { say: 'Raise only the bird’s score. Bird takes from both others, in proportion. The ratio of cat to dog stays $e^{1-2} = 0.37$.', move: 3.4 },
      { say: 'Add the same number to all scores, and nothing changes at all: every $e$ power grows by the same factor. Only differences between scores matter.', move: 3.4 },
      { say: 'With two classes this is the logistic curve: $\\frac{e^z}{e^z + 1}$ is the S. To decide, take the largest share, or weigh the costs of the errors.' },
      { say: 'Set two scores. How large a lead does the dog need over the cat for a share above 90%?' },
    ],
    controls: [{ id: 'd', label: 'score of dog', min: -2, max: 5, step: 0.25, value: 3 }, { id: 'c', label: 'score of cat', min: -2, max: 5, step: 0.25, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), add = Math.sin(Math.PI * during(at(4), 0, 1)) * 1.2, bird = mix(mix(-1, 1.5, Math.sin((Math.PI / 2) * at(3))), -1, Math.max(e, during(at(4), 0, 0.2))), sc = [mix(1, v.c, e) + add, mix(2, v.d, e) + add, bird + add], ex = sc.map(Math.exp), T = total(ex), sh = ex.map((q) => q / T), N = ['cat', 'dog', 'bird'], C = ['blue', 'yellow', 'green'];
      const Y0 = 116; tag(g, 'scores', 24, 20, { align: 'left' }); g.line([[24, Y0], [186, Y0]], { c: 'soft', w: 1.5 }); sc.forEach((s, i) => { const h = 16 * s * turn(at(0), i, 3); g.rect(20 + 56 * i + 10, Math.min(Y0, Y0 - h), 34, Math.max(1.5, Math.abs(h)), { c: C[i], w: 0, fill: 0.85 }); g.text(fix(s, 1), [47 + 56 * i, s >= 0 ? Y0 - h - 10 : Y0 - h + 11], { size: 13, bold: true }); tag(g, N[i], 47 + 56 * i, 158); });
      const o1 = at(1), top = Math.max(8, ...ex); tag(g, 'e to the score', 214, 20, { align: 'left', o: o1 }); g.line([[214, Y0 + 26], [386, Y0 + 26]], { c: 'soft', w: 1.5, o: o1 }); ex.forEach((s, i) => { const h = (92 * s) / top * o1; g.rect(222 + 58 * i, Y0 + 26 - h, 36, h, { c: C[i], w: 0, fill: 0.85, o: o1 }); g.text(fix(s, 2), [240 + 58 * i, Y0 + 26 - h - 9], { size: 13, bold: true, o: o1 }); tag(g, N[i], 240 + 58 * i, 158, { o: o1 }); });
      let x = 24; const W = 352, o2 = at(2); tag(g, `shares of the total, ${fix(T, 2)}`, 24, 190, { align: 'left', o: o2 }); sh.forEach((q, i) => { g.rect(x, 202, W * q * o2, 36, { c: C[i], w: 0, fill: 0.85, o: o2 }); if (q > 0.12) { g.text(`${N[i]} ${pct(q)}`, [x + (W * q) / 2, 220], { size: 14, bold: true, c: 'back', o: during(o2, 0.7, 1) }); } x += W * q * o2; }); g.text(`cat : dog = ${fix(ex[0] / ex[1], 2)}`, [24, 262], { size: 15, bold: true, c: 'pink', align: 'left', o: at(3) }); g.text(`dog leads by ${fix(sc[1] - sc[0], 1)}`, [376, 262], { size: 15, bold: true, c: 'pink', align: 'right', o: at(4) }); g.text('two classes: the S curve', [200, 286], { size: 13, bold: true, c: 'soft', o: at(5) * (1 - e) });
    },
  },
};
