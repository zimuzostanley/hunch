// Chapter 10: splitting the variation in an analysis of variance, counting pairs instead of measuring gaps, and removing what the past explains.
import { PIX, range, total, mean, sdOf, fix, to, ruler, post, memo, normals, during, mix, through } from './kit.js';

// ---------- 10.1  Five runs under each of three settings.
const RUNS = [[12, 14, 11, 13, 15], [16, 18, 15, 17, 19], [13, 15, 14, 12, 16]], MID = 44 / 3, MEANS = RUNS.map(mean);
// ---------- 10.2
const FAST = [12, 15, 19, 22, 30], SLOW = [18, 25, 28, 35, 40, 41];
/** How many ways 5 of 11 ranks can win each number of the 30 pairs. */
const DEALS = (() => { let W = new Map([['0,0', 1]]); range(1, 11).forEach((k) => { const N = new Map(W); W.forEach((w, key) => { const [n, u] = key.split(',').map(Number); if (n < 5) { const t = `${n + 1},${u + k - 1 - n}`; N.set(t, (N.get(t) ?? 0) + w); } }); W = N; }); return range(0, 30).map((u) => W.get(`5,${u}`) ?? 0); })();
// ---------- 10.3  Two arms of 24; in each arm the past and the luck average zero, have SD 1 and are unrelated.
const HALF = 24, tidy = (seed) => { const c = (v) => { const m = mean(v); return v.map((x) => x - m); }, x0 = c(normals(seed, HALF)), sx = sdOf(x0), x = x0.map((v) => v / sx), e0 = c(normals(seed + 1, HALF)), b = total(e0.map((v, i) => v * x[i])) / total(x.map((v) => v * v)), e1 = e0.map((v, i) => v - b * x[i]), se = sdOf(e1); return x.map((v, i) => [v, e1[i] / se]); };
const PEOPLE = [tidy(4100), tidy(4204)].flatMap((g, arm) => g.map(([x, e], i) => ({ x, e, arm, i })));
const lifts = memo((rho) => { const k = Math.sqrt(1 - rho * rho); return PEOPLE.map((p) => 3 * (rho * p.x + k * p.e)); });

export default {
  '10.1': {
    title: 'Further apart than luck would put them?',
    beats: [
      { say: 'Five timed runs under each of three settings. The bars mark the averages: 13, 17 and 14 ms. Do the settings really differ?' },
      { say: 'If they did not, all fifteen runs would scatter around one level: the overall average, 14.7.' },
      { say: 'Take one run. Its distance from that level has two parts: how far its setting stands off, and how far the run is from its own setting.' },
      { say: 'Split every run like that. Yellow is what the settings could explain. Blue is plain scatter inside a setting.', move: 3.4 },
      { say: 'Square and average each kind, allowing for degrees of freedom. If the settings were alike, both would measure the same scatter.' },
      { say: 'They do not: 21.7 against 2.5. The ratio is $F = 8.7$, and luck alone gets past 3.89 only 1 time in 20.' },
      { say: 'Change the gaps between settings and the scatter inside them. Can you hide the same three averages completely? For unequal scatter see lesson 10.14.' },
    ],
    controls: [{ id: 'g', label: 'gaps', min: 0, max: 1.5, step: 0.05, value: 1 }, { id: 's', label: 'scatter', min: 0.4, max: 3, step: 0.05, value: 2.6 }],
    draw(g, at, v) {
      g.view(PIX, true); const G = mix(1, v.g, at(6)), S = mix(1, v.s, at(6)), Y = to(4, 25.5, 268, 24), M = MEANS.map((m) => MID + G * (m - MID)), X = (k, i) => 40 + k * 78 + i * 13, one = during(at(2), 0, 0.4), all = at(3);
      g.line([[30, Y(MID)], [252, Y(MID)]], { c: 'ink', w: 2, dash: true, o: at(1) }); g.text('overall', [256, Y(MID)], { align: 'left', size: 12, o: at(1) * (1 - at(4)) });
      RUNS.forEach((row, k) => { g.line([[X(k, -0.8), Y(M[k])], [X(k, 4.8), Y(M[k])]], { c: 'green', w: 3, o: during(at(0), 0.4, 1) }); g.text('ABC'[k], [X(k, 2), 286], { size: 14, bold: true }); g.text(fix(M[k], 1), [X(k, 2), 12], { size: 12, c: 'green', o: during(at(0), 0.4, 1) });
        row.forEach((x, i) => { const y = M[k] + S * (x - MEANS[k]), mine = k === 1 && i === 4, o = mine ? Math.max(one, all) : during(all, 0.1 + 0.05 * (k * 5 + i) * 0.6, 0.5 + 0.03 * (k * 5 + i)); g.line([[X(k, i) - 2, Y(MID)], [X(k, i) - 2, mix(Y(MID), Y(M[k]), mine ? during(at(2), 0.2, 0.6) : 1)]], { c: 'yellow', w: 3.5, o }); g.line([[X(k, i) + 2, Y(M[k])], [X(k, i) + 2, mix(Y(M[k]), Y(y), mine ? during(at(2), 0.6, 1) : 1)]], { c: 'blue', w: 3.5, o }); g.dot([X(k, i), Y(y)], { c: 'ink', r: mine ? mix(4, 6, one) : 4, o: during(at(0), i * 0.08, i * 0.08 + 0.4) }); }); });
      const B = (65 / 3) * G * G, W = 2.5 * S * S, k = Math.min(8, 170 / Math.max(B, W)), o = at(4), F = B / W; g.line([[284, 230], [392, 230]], { c: 'soft', w: 1.5, o });
      [[296, B, 'yellow', 'between'], [348, W, 'blue', 'within']].forEach(([x, h, c, t]) => { g.rect(x, 230 - h * k * o, 36, h * k * o, { c, w: 0, fill: 0.8, o }); g.text(fix(h, 1), [x + 18, 220 - h * k], { size: 12, bold: true, c, o }); g.text(t, [x + 18, 243], { size: 11, c, o }); });
      g.text(`F = ${fix(F, 1)}`, [340, 266], { size: 15, bold: true, c: F > 3.89 ? 'green' : 'red', o: at(5) }); g.text('luck: under 3.89', [340, 284], { size: 11, c: 'soft', o: at(5) });
    },
  },
  '10.2': {
    title: 'Count the wins, ignore the margins',
    beats: [
      { say: 'Loading times from two servers, five from A and six from B. Does A tend to be faster? One freak value can wreck an average.' },
      { say: 'So do not average. Make a square for each A time paired with each B time: 5 by 6, thirty small contests.' },
      { say: 'Colour the squares where A was slower. That happens in only 5 of the 30.', move: 3.2 },
      { say: 'If the servers were alike, A would lose about half, 15. Deal the eleven places at random, and this pile shows what luck does.', move: 3.4 },
      { say: 'Five or fewer comes up in 19 of the 462 deals, and as many at the other end: 8.2%. A hint, not proof.' },
      { say: 'Now the slowest B time goes wrong and shoots off the scale. The average jumps. The grid does not even notice.', move: 3.2 },
      { say: 'Slow every A time by the same amount. Where do the contests come out even, and where is A clearly the slower one?' },
    ],
    controls: [{ id: 'd', label: 'A slowed by, ms', min: 0.5, max: 26.5, step: 1, value: 9.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const d = v.d * at(6), a = FAST.map((x) => x + d), far = through([0, 34, 0], [at(5), at(6)]), b = SLOW.map((x, i) => (i === 5 ? x + far : x)), X = to(8, 78, 28, 384);
      g.line([[24, 40], [388, 40]], { c: 'soft', w: 1.5 }); a.forEach((x, i) => g.dot([X(x), 28], { c: 'blue', r: 5, o: during(at(0), i * 0.08, i * 0.08 + 0.4) })); b.forEach((x, i) => g.dot([X(x), 52], { c: 'yellow', r: 5, o: during(at(0), 0.4 + i * 0.06, 0.7 + i * 0.05) })); g.text('A', [12, 28], { size: 13, bold: true, c: 'blue' }); g.text('B', [12, 52], { size: 13, bold: true, c: 'yellow' });
      const mb = X(mean(b)); g.line([[mb, 60], [mb, 72]], { c: 'yellow', w: 3, o: at(5) * (1 - at(6)) }); g.text(`B average ${fix(mean(b), 1)}`, [mb + 6, 70], { align: 'left', size: 12, c: 'yellow', o: at(5) * (1 - at(6)) });
      const x0 = 44, y0 = 104, w = 24, h = 26, slower = a.map((x) => b.map((y) => x > y)), U = total(slower.map((r) => r.filter(Boolean).length));
      a.forEach((x, i) => { g.text(String(Math.round(x)), [x0 - 14, y0 + i * h + 13], { size: 12, c: 'blue', o: at(1) }); b.forEach((y, j) => { const o = during(at(1), (i * 6 + j) * 0.02, (i * 6 + j) * 0.02 + 0.35); g.rect(x0 + j * w, y0 + i * h, w - 2, h - 2, { c: 'soft', w: 1, fill: 0.12, o }); if (slower[i][j]) g.rect(x0 + j * w, y0 + i * h, w - 2, h - 2, { c: 'red', w: 0, fill: 0.8, o: during(at(2), i * 0.12, i * 0.12 + 0.4) }); }); });
      b.forEach((y, j) => g.text(j === 5 && far > 1 ? `${Math.round(y)}` : String(SLOW[j]), [x0 + j * w + 11, y0 - 10], { size: 12, c: 'yellow', o: at(1) }));
      g.text(`A slower in ${U} of 30`, [x0 + 70, y0 + 5 * h + 14], { size: 13, bold: true, c: 'red', o: at(2) });
      const L = 216, step = 5.6, base = 232, top = Math.max(...DEALS), low = Math.min(U, 30 - U), edge = at(4) > 0.4 ? low : -1; g.line([[L - 4, base], [L + 31 * step + 2, base]], { c: 'soft', w: 1.5, o: at(3) });
      DEALS.forEach((n, u) => { const hh = ((n * 118) / top) * during(at(3), u * 0.015, u * 0.015 + 0.5); g.rect(L + u * step, base - hh, step - 1, hh, { c: u <= edge || u >= 30 - edge ? 'red' : 'blue', w: 0, fill: 0.75, o: at(3) }); });
      [0, 15, 30].forEach((u) => g.text(String(u), [L + (u + 0.5) * step, base + 13], { size: 12, c: 'soft', o: at(3) })); const px = L + (U + 0.5) * step; g.line([[px, base - 128], [px, base]], { c: 'green', w: 2, dash: true, o: at(3) }); g.text('here', [px, base - 136], { size: 12, c: 'green', o: at(3) });
      const p = Math.min(1, (2 * total(DEALS.slice(0, low + 1))) / 462); g.text(`p = ${fix(100 * p, 1)}%`, [L + 15.5 * step, 266], { size: 14, bold: true, c: p < 0.05 ? 'green' : 'red', o: at(4) });
    },
  },
  '10.3': {
    title: 'Take away what you already knew',
    beats: [
      { say: 'Spending of 48 people in a trial. The new page, in yellow, is ahead by £1.20 on average. But people differ so much that the interval includes zero.' },
      { say: 'Most of that difference is old news. Spread the same people out by what they spent last month, before the trial began.', move: 3.6 },
      { say: 'Big spenders stay big spenders. The slope of the line says how much of this month last month could have told us.' },
      { say: 'So take away what the line predicts. This is called CUPED. Each person drops to the surprise that is left. The gap between the pages is untouched.', move: 3.8 },
      { say: 'With correlation $\\rho$ between the two months, the line explains a share $\\rho^2$ of the variance. Only $1 - \\rho^2$ is left, so the average has a smaller error too. The new interval leaves out zero.' },
      { say: 'It works because last month cannot depend on which page you were given. Never adjust for something the page could have changed.' },
      { say: 'Set how strongly the past is linked to the present. How strong must it be to halve the width of the interval?' },
    ],
    controls: [{ id: 'r', label: 'link with last month', min: 0, max: 0.98, step: 0.02, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const rho = mix(0.8, v.r, at(6)), y = lifts(Math.round(rho * 100) / 100), apart = at(1), flat = at(3), X = to(-3, 3, 50, 384), Y = to(-8, 9, 196, 14), L = to(-2, 4.5, 60, 370);
      g.line([[44, 196], [388, 196]], { c: 'soft', w: 1.5 }); g.line([[44, 196], [44, 14]], { c: 'soft', w: 1.5 }); g.text('this month', [50, 10], { align: 'left', size: 12, c: 'soft', o: 1 - flat }); g.text('left over', [50, 10], { align: 'left', size: 12, c: 'soft', o: flat }); g.text('last month', [386, 208], { align: 'right', size: 12, c: 'soft', o: apart });
      PEOPLE.forEach((p, k) => { const x0 = 130 + p.arm * 160 + ((p.i * 7) % 24) * 2 - 24, x = mix(x0, X(p.x), apart), yy = y[k] + 1.2 * p.arm - 3 * rho * p.x * flat; g.dot([x, Y(yy)], { c: p.arm ? 'yellow' : 'blue', r: 4, o: during(at(0), p.i * 0.02, p.i * 0.02 + 0.4) }); });
      [0, 1].forEach((arm) => { const c = arm ? 'yellow' : 'blue', s = 3 * rho * (1 - flat), f = (x) => Y(1.2 * arm + s * x); g.line([[X(-2.4), f(-2.4)], [X(2.4), f(2.4)]], { c, w: 2.5, o: at(2) }); g.line([[130 + arm * 160 - 34, Y(1.2 * arm)], [130 + arm * 160 + 34, Y(1.2 * arm)]], { c, w: 4, o: at(0) * (1 - apart) }); });
      g.text('old page', [130, 208], { size: 12, c: 'blue', o: 1 - apart }); g.text('new page', [290, 208], { size: 12, c: 'yellow', o: 1 - apart });
      const err = 1.96 * 3 * Math.sqrt(2 / HALF), h = err * Math.sqrt(1 - rho * rho), bar = (half, yy, c, o, grow) => { g.line([[L(1.2 - half * grow), yy], [L(1.2 + half * grow), yy]], { c, w: 5, o }); g.dot([L(1.2), yy], { c: 'ink', r: 4, o }); };
      ruler(g, L, 266, [-2, -1, 0, 1, 2, 3, 4], {}); g.line([[L(0), 222], [L(0), 266]], { c: 'ink', w: 1.5, dash: true }); bar(err, 232, 'red', 1, at(0)); g.text('plain', [54, 232], { align: 'right', size: 11, c: 'red' }); bar(h, 250, 'green', at(4), at(4)); g.text('adjusted', [54, 250], { align: 'right', size: 11, c: 'green', o: at(4) });
      g.text('lift, £', [386, 291], { align: 'right', size: 12, c: 'soft' }); g.text(`${fix(100 * Math.sqrt(1 - rho * rho), 0)}% as wide`, [304, 250], { align: 'left', size: 13, bold: true, c: 'green', o: at(4) });
      const lock = Math.sin(Math.PI * at(5)); g.line([[X(-2.4), 202], [mix(X(-2.4), X(2.4), at(5)), 202]], { c: 'green', w: 3, o: lock }); void post;
    },
  },
};
