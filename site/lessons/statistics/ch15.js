// Chapter 15: many fits of one curve, a budget with corners, the direction of greatest spread, and probabilities that mean what they say.
import { PIX, range, total, fix, to, ruler, post, normals, uniforms, clamp, during, mix, swing, through, memo } from './kit.js';

// ---------- 15.1  Twelve samples of twelve points from one curve, fitted by polynomials.
const N = 12, SIG = 0.35, XS = range(1, N).map((i) => 0.5 - 0.5 * Math.cos((Math.PI * (i - 0.5)) / N)), truth = (x) => 0.9 * Math.sin(2 * Math.PI * x) + 0.6 * x, FINE = range(0, 80).map((i) => XS[0] + ((XS[N - 1] - XS[0]) * i) / 80);
const Q = (() => { const out = []; for (let k = 0; k < 10; k++) { let a = XS.map((x) => (2 * x - 1) ** k), b = FINE.map((x) => (2 * x - 1) ** k); for (let again = 0; again < 2; again++) out.forEach(([u, w]) => { const c = total(u.map((v, i) => v * a[i])); a = a.map((v, i) => v - c * u[i]); b = b.map((v, i) => v - c * w[i]); }); const s = Math.sqrt(total(a.map((v) => v * v))); out.push([a.map((v) => v / s), b.map((v) => v / s)]); } return out; })();
const NOISE = normals(1509, N * N), DATA = range(0, N - 1).map((s) => XS.map((x, i) => truth(x) + SIG * NOISE[s * N + i])), COEF = [...DATA, XS.map(truth)].map((y) => Q.map(([u]) => total(u.map((v, i) => v * y[i])))), wt = (k, d) => clamp(d - k + 1);
const curve = (c, d) => FINE.map((_, j) => total(Q.map(([, w], k) => wt(k, d) * c[k] * w[j])));
const parts = (d) => { const c = COEF[N]; return [total(c.map((v, k) => ((1 - wt(k, d)) * v) ** 2)) / N + total(XS.map((x, i) => (truth(x) - total(Q.map(([u], k) => c[k] * u[i]))) ** 2)) / N, (SIG * SIG * total(range(0, 9).map((k) => wt(k, d) ** 2))) / N]; };

// ---------- 15.2  Smallest loss inside a budget region: a disc (m = 0) that turns into a diamond (m = 1).
const C = 0.3, loss = (u, v) => u * u + v * v + 2 * C * u * v, TURN = range(0, 720).map((i) => (i * Math.PI) / 360), reachOf = (a, t, m) => t * mix(1, 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))), m);
const best = memo((bx, by, t, m) => { const a = Math.atan2(by, bx); if (Math.hypot(bx, by) <= reachOf(a, t, m)) return [bx, by]; let p, L = Infinity; for (const u of TURN) { const k = reachOf(u, t, m), q = [k * Math.cos(u), k * Math.sin(u)], l = loss(bx - q[0], by - q[1]); if (l < L) { L = l; p = q; } } return p.map((x) => (Math.abs(x) < 1e-9 ? 0 : x)); });

// ---------- 15.3  Thirty-six cases, made exactly standard and uncorrelated, then tilted together.
const [ZA, ZB] = (() => { const n = 36, a = normals(1531, n), b = normals(1532, n), mid = (v) => { const m = total(v) / n; return v.map((x) => x - m); }, unit = (v) => { const s = Math.sqrt(total(v.map((x) => x * x)) / (n - 1)); return v.map((x) => x / s); }, A = unit(mid(a)), B0 = mid(b), c = total(A.map((x, i) => x * B0[i])) / (n - 1); return [A, unit(B0.map((x, i) => x - c * A[i]))]; })();

// ---------- 15.5  Sixty cases; the model gets case i right if its number is below the accuracy that this much training gives.
const LUCK = uniforms(1554, 60), rightAt = (k) => LUCK.map((u) => u < 0.88 - 0.3 / k);

// ---------- 15.4  Seven groups of cases: evidence, and how many cases of a thousand.
const EVID = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((k) => k * Math.log(3)), HOW = [180, 160, 110, 100, 110, 160, 180], sig = (z) => 1 / (1 + Math.exp(-z));

// ---------- 15.6  Sixty steps down a bowl that is three times as steep one way as the other, with noise s in each slope.
const WALK = 60, JOLT = normals(1562, 2 * WALK), height = ([a, b]) => (a * a + 3 * b * b) / 2;
const descent = (e, s) => { const P = [[-3.4, 2]]; for (let i = 0; i < WALK; i++) { const [a, b] = P[i]; P.push([a - e * (a + 2.4 * s * JOLT[2 * i]), b - e * (3 * b + 2.4 * s * JOLT[2 * i + 1])].map((x) => Math.max(-1e6, Math.min(1e6, x)))); } return P; };

export default {
  15.1: {
    title: 'Too stiff, too loose, about right',
    beats: [
      { say: 'The green curve is the truth. In real life you never see it. You get twelve noisy points.' },
      { say: 'Fit a straight line to them. It cannot bend, so it cannot follow the hump and the dip.' },
      { say: 'Take twelve fresh samples and fit a line to each. The lines agree, and all miss in the same places. That is bias.', move: 3.2 },
      { say: 'Now one sample again, but let the curve bend freely, with degree 9. It chases the points, noise and all. That is overfitting.', move: 3.6 },
      { say: 'Twelve fresh samples, twelve different curves. Their average is right, yet each one strays. That is variance.', move: 3.2 },
      { say: 'Degree 3 is enough for this truth. The curves stay together and stay close to it, and the two errors add up to less.', move: 3.6 },
      { say: 'Set how far the curve may bend. Watch the red bar shrink, the blue bar grow, and the total find its lowest point. New noise comes on top: lesson 15.17.' },
    ],
    controls: [{ id: 'd', label: 'degree', min: 0, max: 9, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const d = through([1, 9, 3, v.d], [at(3), at(5), at(6)]), X = to(0, 1, 24, 380), Y = to(-1.3, 2.1, 208, 12), pts = (f) => FINE.map((x, j) => [X(x), Y(clamp((f[j] + 1.3) / 3.4) * 3.4 - 1.3)]);
      g.line(pts(FINE.map(truth)), { c: 'green', w: 4, upto: at(0) });
      const many = Math.max(at(2) * (1 - during(at(3), 0, 0.3)), at(4)); for (let s = 1; s < N; s++) { const o = during(many, (s - 1) / 14, s / 14 + 0.2); if (o > 0) g.line(pts(curve(COEF[s], d)), { c: 'blue', w: 1.3, o: 0.65 * o }); }
      DATA[0].forEach((y, i) => g.dot([X(XS[i]), Y(y)], { c: 'yellow', r: 4.5, o: during(at(0), i / 16, i / 16 + 0.25) * (1 - 0.75 * many) }));
      g.line(pts(curve(COEF[0], d)), { c: 'blue', w: mix(3, 1.3, many), upto: at(1) }); g.text('green: the truth', [24, 206], { size: 12, c: 'green', align: 'left', o: at(0) });
      const [b, w] = parts(d), o = at(2), W = to(0, 0.45, 0, 270), x0 = 30, y = 236; g.rect(x0, y, W(b) * o, 14, { c: 'red', w: 1, fill: 0.7, o }); g.rect(x0 + W(b) * o, y, W(w) * at(4), 14, { c: 'blue', w: 1, fill: 0.7, o: at(4) });
      g.text(`bias² ${fix(b, 3)}`, [30, 270], { size: 13, c: 'red', align: 'left', o }); g.text(`variance ${fix(w, 3)}`, [130, 270], { size: 13, c: 'blue', align: 'left', o: at(4) }); g.text(`together ${fix(b + w, 3)}`, [380, 270], { size: 14, bold: true, align: 'right', o: at(4) }); g.text(`degree ${Math.round(d)}`, [380, 26], { size: 13, bold: true, align: 'right', o: at(1) });
    },
  },
  15.2: {
    title: 'Why a budget with corners gives zeros',
    beats: [
      { say: 'Each place on this map is a pair of coefficients. The dot fits the data best. All along one ring, the fit is equally bad.' },
      { say: 'To regularise is to set a budget. For ridge the pair must stay inside this disc. The best fit is outside, so it is not allowed.' },
      { say: 'Let a ring grow until it first touches the disc. That point is the answer. Both coefficients shrink, and neither is zero.', move: 3.2 },
      { say: 'The lasso has another budget: the sizes, added up. That region is a diamond, with its corners on the axes.', move: 3 },
      { say: 'Grow the ring again. The corner sticks out, so it is met first. There the second coefficient is exactly 0.', move: 3.2 },
      { say: 'Allow a larger budget. Now the ring meets a flat side, and both coefficients survive.', move: 3 },
      { say: 'Set the lasso budget, and how much the second feature matters. When does it drop out altogether?' },
    ],
    controls: [{ id: 't', label: 'budget', min: 0.2, max: 2.6, step: 0.1, value: 1.6 }, { id: 'b', label: 'second, best fit', min: 0, max: 1.8, step: 0.1, value: 0.7 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), t = through([1.2, 2.3, v.t], [at(5), e]), m = at(3), by = mix(1.2, v.b, e), bx = 2.6, X = (x) => 125 + 45 * x, Y = (y) => 160 - 45 * y;
      g.line([[10, Y(0)], [390, Y(0)]], { c: 'faint', w: 1.5 }); g.line([[X(0), 14], [X(0), 286]], { c: 'faint', w: 1.5 }); g.text('first', [390, Y(0) + 13], { size: 12, c: 'soft', align: 'right' }); g.text('second', [X(0) - 6, 18], { size: 12, c: 'soft', align: 'right' });
      const ring = (L, st) => g.line(range(0, 72).map((i) => { const a = (i * Math.PI) / 36, p = Math.sqrt(L / (1 + C)) * Math.cos(a), q = Math.sqrt(L / (1 - C)) * Math.sin(a); return [X(bx + (p + q) / Math.SQRT2), Y(by + (p - q) / Math.SQRT2)]; }), st);
      [0.15, 0.6].forEach((L) => ring(L * Math.max(0.01, at(0)), { c: 'blue', w: 1, o: 0.6 * at(0) }));
      g.poly(range(0, 180).map((i) => { const a = (i * Math.PI) / 90, k = reachOf(a, t * at(1), m); return [X(k * Math.cos(a)), Y(k * Math.sin(a))]; }), { c: 'yellow', w: 2, fill: 0.22, o: at(1) });
      const p = best(Math.round(bx * 100) / 100, Math.round(by * 100) / 100, Math.round(t * 100) / 100, Math.round(m * 100) / 100), L = loss(bx - p[0], by - p[1]), grow = at(4) > 0 ? at(4) : at(2) * (1 - during(m, 0, 0.3)), hit = during(grow, 0.8, 1);
      if (grow > 0) ring(Math.max(1e-4, L * grow * grow), { c: 'blue', w: 2.5 }); g.dot([X(bx), Y(by)], { c: 'blue', r: 6, o: at(0) }); g.text('best fit', [X(bx) + 40, Y(by) - 16], { size: 12, c: 'blue', align: 'left', o: at(0) * (1 - during(grow, 0, 0.2)) });
      g.dot([X(p[0]), Y(p[1])], { c: 'red', r: 6.5, o: hit }); g.text(`first ${fix(p[0])}`, [286, 246], { size: 14, bold: true, c: 'red', align: 'left', o: hit }); g.text(`second ${fix(p[1])}`, [286, 268], { size: 14, bold: true, c: 'red', align: 'left', o: hit }); g.text(m > 0.5 ? 'lasso' : 'ridge', [12, 284], { size: 13, bold: true, c: 'yellow', align: 'left', o: at(1) * Math.abs(1 - 2 * m) });
    },
  },
  15.3: {
    title: 'Turn the axis to follow the cloud',
    beats: [
      { say: 'Each dot is a case with two features, both scaled to variance 1. They rise together, with covariance 0.8.' },
      { say: 'Suppose you may keep only one number per case. Drop every dot onto a line through the middle, and keep its place there.' },
      { say: 'How much spread survives? Along the first feature alone, a variance of 1. The whole cloud has 2, so half is lost.' },
      { say: 'Turn the line, and the shadows spread out. They are widest at 45°, with variance 1.8. That is the first principal component, and 1.8 its eigenvalue.', move: 4 },
      { say: 'Turn on to the crosswise direction, and the shadows huddle: 0.2. The two directions always share out the full 2.', move: 4 },
      { say: 'So go back and keep the first. One number per case instead of two, and 90% of the spread is still there.', move: 4 },
      { say: 'Set the covariance and the angle. When does the best direction flip over, and when is no direction better than another?' },
    ],
    controls: [{ id: 'r', label: 'covariance', min: -0.9, max: 0.9, step: 0.1, value: -0.6, format: (x) => fix(x, 1) }, { id: 'a', label: 'angle, °', min: 0, max: 180, step: 5, value: 100 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), r = mix(0.8, v.r, e), deg = through([0, 45, 135, 45, v.a], [at(3), at(4), at(5), e]), a = (deg * Math.PI) / 180, S = 37, P = ([x, y]) => [122 + S * x, 150 - S * y], c = Math.cos(a), s = Math.sin(a), w = Math.sqrt(1 - r * r), drop = at(5) * (1 - e), show = at(1), V = (u) => 1 + r * Math.sin((2 * u * Math.PI) / 180);
      g.line([[8, 150], [236, 150]], { c: 'faint', w: 1.2 }); g.line([[122, 34], [122, 266]], { c: 'faint', w: 1.2 }); g.text('first', [236, 164], { size: 12, c: 'soft', align: 'right' }); g.text('second', [116, 28], { size: 12, c: 'soft', align: 'right' });
      const along = ZA.map((z, i) => z * c + (r * z + w * ZB[i]) * s), lo = (Math.min(-2.4, ...along) - 0.25) * show, hi = (Math.max(2.4, ...along) + 0.25) * show; g.line([P([lo * c, lo * s]), P([hi * c, hi * s])], { c: 'yellow', w: 2.5, o: show });
      ZA.forEach((z, i) => { const p = [z, r * z + w * ZB[i]], k = p[0] * c + p[1] * s, q = [k * c, k * s]; g.line([P(p), P([mix(p[0], q[0], show), mix(p[1], q[1], show)])], { c: 'soft', w: 1, o: 0.5 * show * (1 - drop) }); g.dot(P([mix(p[0], q[0], drop), mix(p[1], q[1], drop)]), { c: 'blue', r: 3.6, o: during(at(0), i / 50, i / 50 + 0.25) * (1 - drop * 0.5) }); g.dot(P([mix(p[0], q[0], show), mix(p[1], q[1], show)]), { c: 'yellow', r: 3, o: show }); });
      const o = at(2), X = to(0, 180, 276, 386), Y = to(0, 2, 214, 74); ruler(g, X, 214, [0, 90, 180], { o, unit: '°' }); post(g, Y, 276, [0, 1, 2], { o }); g.text('variance of the shadows', [390, 48], { size: 12, c: 'soft', align: 'right', o });
      const seen = e > 0 || at(4) > 0 ? 180 : 45 * at(3), far = at(4) > 0 ? mix(45, 180, Math.min(1, at(4))) : seen; g.line(range(0, 60).map((i) => { const u = (far * i) / 60; return [X(u), Y(V(u))]; }), { c: 'yellow', w: 2.5, o }); g.dot([X(deg), Y(V(deg))], { c: 'ink', r: 5.5, o });
      g.text(`${fix(V(deg))} of 2`, [390, 252], { size: 16, bold: true, align: 'right', o }); g.text(`${Math.round(50 * V(deg))}% kept`, [390, 274], { size: 13, c: 'soft', align: 'right', o });
    },
  },
  15.4: {
    title: 'When it says 90%, is it right 90% of the time?',
    beats: [
      { say: 'Gather all the cases where a model said “90% sure”. Then count how many really were positive. Here it is 75%.' },
      { say: 'On the diagonal, claims come true. This dot hangs below it, by a gap of 0.15.' },
      { say: 'Do it for every level. High claims come true too seldom, low ones too often. This model is overconfident at both ends.', move: 3.2 },
      { say: 'This is a reliability diagram, and the bars count the cases at each level. Average the gaps by those counts, and you have the expected calibration error.' },
      { say: 'To mend it, soften the claims (temperature scaling). The dots slide sideways onto the diagonal. They keep their order, so the AUC stays the same.', move: 4 },
      { say: 'Set how boldly the model speaks, and which way it leans. What does a timid model look like?' },
    ],
    controls: [{ id: 'c', label: 'boldness', min: 0.2, max: 3, step: 0.1, value: 0.5, format: (x) => x.toFixed(1) }, { id: 'l', label: 'lean', min: -1.5, max: 1.5, step: 0.1, value: 0.4, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true); const bold = through([2, 1, v.c], [at(4), at(5)]), lean = mix(0, v.l, at(5)), X = to(0, 1, 44, 244), Y = to(0, 1, 214, 14), claim = EVID.map((z) => sig(bold * z + lean)), real = EVID.map(sig);
      ruler(g, X, 214, [0, 0.25, 0.5, 0.75, 1]); post(g, Y, 44, [0, 0.25, 0.5, 0.75, 1]); g.text('claimed', [252, 214], { size: 12, c: 'soft', align: 'left' }); g.text('came true', [54, 12], { size: 12, c: 'soft', align: 'left' });
      g.line([[X(0), Y(0)], [mix(X(0), X(1), at(1)), mix(Y(0), Y(1), at(1))]], { c: 'green', w: 2, dash: true, o: at(1) });
      claim.forEach((p, i) => { const o = i === 5 ? 1 : during(at(2), i / 9, i / 9 + 0.3), q = real[i] * (i === 5 ? at(0) : 1), seen = i === 5 ? at(1) : o; g.line([[X(p), Y(q)], [X(p), mix(Y(q), Y(p), seen)]], { c: 'red', w: 3, o: seen }); g.dot([X(p), Y(q)], { c: 'blue', r: 6, o }); g.rect(X(p) - 5, 282 - (HOW[i] / 180) * 38 * at(3), 10, (HOW[i] / 180) * 38 * at(3), { c: 'blue', w: 1, fill: 0.4, o: at(3) }); });
      g.text('cases', [252, 270], { size: 12, c: 'soft', align: 'left', o: at(3) }); const gap = total(claim.map((p, i) => HOW[i] * Math.abs(p - real[i]))) / 1000; g.text('average gap', [390, 60], { size: 13, c: 'red', align: 'right', o: at(3) }); g.text(fix(gap, 3), [390, 84], { size: 20, bold: true, c: gap < 0.005 ? 'green' : 'red', align: 'right', o: at(3) }); g.text('order kept:', [390, 126], { size: 13, c: 'soft', align: 'right', o: at(4) }); g.text('same AUC', [390, 144], { size: 13, c: 'soft', align: 'right', o: at(4) });
      const one = at(0) * (1 - at(2)); g.text('said 0.90', [390, 60], { size: 13, c: 'soft', align: 'right', o: one }); g.text('came true 0.75', [390, 80], { size: 13, bold: true, c: 'blue', align: 'right', o: one });
    },
  },
  15.5: {
    title: 'Every case takes a turn as the test',
    beats: [
      { say: 'Sixty cases with known answers, one strip each. Fit a model to all of them, and it gets nearly all of them right.' },
      { say: 'That score flatters: the model has seen the answers. So hold out a part, in yellow, and fit on the blue part only.' },
      { say: 'Now score the held-out cases. Green is right, red is wrong. This score is honest, but it rests on only twelve cases.' },
      { say: 'Let the next part be held out, with a fresh fit on the rest. Then the next, until every part has had its turn.', move: 5 },
      { say: 'Five rounds, five scores. Their average is the estimate, and every case was scored once by a model that never saw it.' },
      { say: 'Compare the first two rounds. The marked parts are used for fitting in both. So the scores are related, not five separate studies.' },
      { say: 'Set the number of parts. With more parts each fit sees more cases, but there are more fits to do. As many parts as cases is called leave-one-out.' },
    ],
    controls: [{ id: 'k', label: 'parts', min: 2, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), k = e < 0.5 ? 5 : v.k, vis = e > 0 && e < 1 ? Math.abs(1 - 2 * e) : 1, x0 = 24, w = 290, X = (i) => x0 + (w * i) / 60, H = 24, y = (i) => 34 + i * (k > 5 ? 33 : 38), size = 60 / k, ok = rightAt(k), split = at(1), mark = at(2), turn = at(3), related = at(5) * (1 - during(e, 0, 0.4));
      const strip = (i, yy, c, o, top = 0) => g.rect(X(i) + 0.6, yy + top, w / 60 - 1.2, H - top, { c, w: 0, fill: 0.9, o });
      g.text('sixty cases', [x0, 18], { size: 12, c: 'soft', align: 'left', o: at(0) }); g.text('score', [380, 18], { size: 12, c: 'soft', align: 'right', o: at(0) });
      const scores = range(0, k - 1).map((j) => range(j * size, (j + 1) * size - 1).filter((i) => ok[i]).length / size);
      range(0, k - 1).forEach((j) => { const o = (j === 0 ? 1 : during(turn, (j - 1) / 4.4, (j - 1) / 4.4 + 0.12)) * vis, seen = j === 0 ? mark : during(turn, (j - 1) / 4.4 + 0.1, (j - 1) / 4.4 + 0.24); if (o <= 0) return;
        range(0, 59).forEach((i) => { const held = Math.floor(i / size) === j, born = j === 0 ? during(at(0), i / 90, i / 90 + 0.3) : 1; if (!held) strip(i, y(j), 'blue', 0.6 * o * born); else { strip(i, y(j), 'blue', 0.6 * o * born * (1 - (j === 0 ? split : 1))); strip(i, y(j), 'yellow', o * (j === 0 ? split : 1) * (1 - seen)); strip(i, y(j), ok[i] ? 'green' : 'red', o * seen); } });
        g.rect(X(j * size), y(j) - 2, w / k, H + 4, { c: 'yellow', w: 1.5, fill: 0, o: o * (j === 0 ? split : 1) }); g.text(fix(scores[j]), [380, y(j) + H / 2], { size: 15, bold: true, align: 'right', o: o * seen }); });
      g.text('0.98', [380, y(0) + H / 2], { size: 15, bold: true, c: 'red', align: 'right', o: during(at(0), 0.7, 1) * (1 - during(split, 0, 0.4)) });
      if (related > 0) [0, 1].forEach((j) => g.rect(X(2 * size), y(j) - 3, (w * 3) / 5, H + 6, { c: 'pink', w: 2.5, fill: 0, o: related }));
      const avg = total(scores) / k, a = at(4) * vis; g.line([[330, 250], [380, 250]], { c: 'soft', w: 1.5, o: a }); g.text(fix(avg), [380, 268], { size: 18, bold: true, c: 'green', align: 'right', o: a }); g.text('average', [320, 268], { size: 13, c: 'green', align: 'right', o: a }); g.text(`${k} fits, each on ${60 - size} cases`, [x0, 268], { size: 13, align: 'left', o: a });
    },
  },
  15.6: {
    title: 'Downhill, with or without all the data',
    beats: [
      { say: 'Two parameters, one map. All along a ring the training loss is the same, and it is least at the green dot.' },
      { say: 'Start at the white dot. The gradient points uphill, so take a step the other way: gradient descent. The learning rate sets its length.' },
      { say: 'Then look again from there, and step again. The ground flattens near the bottom, so the steps shrink by themselves.', move: 3.6 },
      { say: 'Now judge each slope from a single example: stochastic gradient descent. It points downhill only on average, and the path never settles.', move: 3.6 },
      { say: 'Average sixteen examples for each step instead. That leaves a quarter of the noise, and a calmer path.', move: 3 },
      { say: 'Set the learning rate and the batch. What overshoots, and what are the two ways to calm the end?' },
    ],
    controls: [{ id: 'e', label: 'learning rate', min: 0.02, max: 0.7, step: 0.02, value: 0.3 }, { id: 'b', label: 'examples a step', min: 1, max: 64, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true); const s = through([0, 1, 0.25, 1 / Math.sqrt(v.b)], [at(3), at(4), at(5)]), e = mix(0.12, v.e, at(5)), X = to(-4, 4, 20, 380), Y = to(-2.8, 2.8, 262, 10), in2 = ([a, b]) => [X(clamp((a + 4) / 8) * 8 - 4), Y(clamp((b + 2.8) / 5.6) * 5.6 - 2.8)];
      [0.15, 0.6, 1.35, 2.4, 3.75].forEach((L, i) => { const k = during(at(0), i / 8, i / 8 + 0.45); if (k > 0) g.line(range(0, 72).map((j) => { const t = (j * Math.PI) / 36; return in2([Math.sqrt(2 * L) * k * Math.cos(t), Math.sqrt((2 * L) / 3) * k * Math.sin(t)]); }), { c: 'soft', w: 1.2, o: 0.6 }); });
      const P = descent(e, s), n = at(1) + at(2) * (WALK - 1), m = Math.min(WALK - 1, Math.floor(n)), f = n - m, tip = P[m].map((x, i) => mix(x, P[m + 1][i], f)), way = [...P.slice(0, m + 1), tip], noisy = at(3);
      if (noisy > 0) g.line(descent(e, 0).map(in2), { c: 'blue', w: 2, o: 0.7 * noisy });
      if (n > 0) { g.line(way.map(in2), { c: 'blue', w: 2.4, o: 1 - noisy }); g.line(way.map(in2), { c: 'red', w: 1.8, o: noisy }); way.slice(1).forEach((p, i) => i < 12 && g.dot(in2(p), { c: noisy > 0.5 ? 'red' : 'blue', r: 3, o: 0.9 })); }
      g.dot([X(0), Y(0)], { c: 'green', r: 5.5, o: at(0) }); g.dot(in2(P[0]), { c: 'ink', r: 5.5, o: at(0) });
      const late = P.slice(-20), rest = total(late.map(height)) / late.length; g.text('extra loss at the end, on average', [20, 288], { size: 12, c: 'soft', align: 'left', o: at(2) }); g.text(rest > 99 ? 'running away' : fix(rest, 3), [380, 288], { size: 14, bold: true, c: rest > 0.05 ? 'red' : 'green', align: 'right', o: at(2) });
      g.text('all the data', [380, 20], { size: 12, c: 'blue', align: 'right', o: noisy }); g.text(at(5) > 0.5 ? `${v.b} a step` : at(4) > 0.5 ? '16 a step' : '1 a step', [380, 36], { size: 12, c: 'red', align: 'right', o: noisy });
    },
  },
};
