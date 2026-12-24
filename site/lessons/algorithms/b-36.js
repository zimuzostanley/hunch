// Chapter 36: what learning means, why k-means stops, how long a step may be, one valley or many, small samples, the perceptron and its proof.
import { axes, bar, curve, frame, say, sq } from './b-draw.js';
import { box, clamp, comma, dp, during, lesson, link, mid, mix, now, plate, seeded, slide, step, total, upto, words } from './b-lib.js';

/** A straight line a·x + b·y + c = 0 across a frame, and an arrow to its plus side. */
const border = (g, F, [a, b, c], o = {}) => { if (!a && !b) return; const P = []; for (const x of [F.x0, F.x1]) if (b) { const y = -(a * x + c) / b; if (y >= F.y0 - 1e-9 && y <= F.y1 + 1e-9) P.push([x, y]); } for (const y of [F.y0, F.y1]) if (a) { const x = -(b * y + c) / a; if (x >= F.x0 - 1e-9 && x <= F.x1 + 1e-9) P.push([x, y]); } if (P.length < 2) return; let best = [P[0], P[1]], d = -1; P.forEach((p) => P.forEach((q) => { const e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e > d) { d = e; best = [p, q]; } })); g.line(best.map((p) => [F.X(p[0]), F.Y(p[1])]), { c: 'yellow', w: 3, ...o }); };
const sign = (g, F, [x, y], s, { r = 11, hot = false, o = 1 } = {}) => { const c = s > 0 ? 'blue' : 'red'; g.circle([F.X(x), F.Y(y)], r, { c: hot ? 'yellow' : c, fill: 0.35, w: hot ? 3.5 : 1.5, o }); mid(g, s > 0 ? '+' : '−', F.X(x), F.Y(y), { size: 17, bold: true, o }); };

// ---------- One number for how wrong a model is
const DATA = [[1, 2.4], [2, 2.6], [3, 4.4], [4, 4.2], [5, 6.1], [6, 6.4]], LF = frame(0, 7, 0, 9);
const costOf = (a, b) => total(DATA.map(([x, y]) => sq(a * x + b - y))) / 6;
const fit = (g, a, b, { squares = 0, sticks = 1, c = 'yellow' } = {}) => { axes(g, LF); DATA.forEach(([x, y]) => { const p = a * x + b, h = Math.abs(LF.Y(p) - LF.Y(y)); if (squares) g.rect(LF.X(x), Math.min(LF.Y(p), LF.Y(y)), h * squares, h, { c: 'red', fill: 0.3, w: 1 }); if (sticks) g.line([[LF.X(x), LF.Y(y)], [LF.X(x), LF.Y(p)]], { c: 'red', w: 3, o: sticks }); }); g.line([[LF.X(0), LF.Y(b)], [LF.X(7), LF.Y(7 * a + b)]], { c, w: 3 }); DATA.forEach(([x, y]) => g.dot([LF.X(x), LF.Y(y)], { c: 'blue', r: 6 })); };
const NUMS = [2, 3, 5, 6, 9];
const wrong = lesson('One number for how wrong a model is', [
  'Six examples, and a line that is to foretell y from x. The line has two numbers one can turn: its slope and its height.',
  'How good is it? For each example, measure how far the line misses. Square these errors and take the average. That is the cost.',
  'Now turn the two numbers and watch the cost. The examples stay as they are. Learning means: find the setting with the smallest cost.',
  'The simplest model says the same number c for everything. With squares the best c is the average of the examples.',
  'Why? Around the average, the errors to the left and to the right cancel out. Going h away from it adds h² for each example.',
  'With plain distances it is the middle example. A step to one side gets nearer to fewer examples than it leaves behind.',
  'Now one example goes wild. The average runs after it, the middle one stays. So how one measures is part of the problem.',
  'Turn the line yourself. How small can you make the cost?',
], [slide('a', 'slope', -0.5, 1.5, 0.3, 0.05, (x) => dp(x, 2)), slide('b', 'height', 0, 5, 3, 0.1, (x) => dp(x, 1))], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k === 0) { const w = Math.sin(t * Math.PI * 2); fit(g, 0.5 + 0.3 * w, 2 - 0.7 * w, { sticks: 0 }); say(g, 'two numbers to turn'); return; }
  if (k === 1) { fit(g, 0.4, 3.6, { squares: during(t, 0.4, 0.8), sticks: during(t, 0, 0.3) }); say(g, `cost: ${dp(costOf(0.4, 3.6), 2)}`, { o: during(t, 0.7, 1) }); return; }
  if (k === 2) { const a = mix(0.4, 0.85, t), b = mix(3.6, 1.37, t); fit(g, a, b, { squares: 1 }); say(g, `cost: ${dp(costOf(a, b), 2)}`); return; }
  if (k < 7) { const F = frame(0, 25, 0, 1, [24, 386, 0, 200]), wild = k === 6 ? 14 * t : 0, z = NUMS.map((x, i) => (i === 4 ? x + wild : x)), m = total(z) / 5, X = (x) => 24 + x * (k === 6 ? 15 : 34); const c = k === 3 ? mix(1, m, t) : k === 4 ? m + 2 * during(t, 0.15, 0.85) : k === 5 ? mix(1, 5, t) : m; g.line([[24, 130], [386, 130]], { c: 'soft', w: 1.5 });
    if (k < 6) z.forEach((x, i) => { const y = 60 + i * 12; g.line([[X(x), y], [X(c), y]], { c: 'red', w: 3 }); }); z.forEach((x, i) => { g.dot([X(x), 130], { c: 'blue', r: 7 }); mid(g, dp(x, 0), X(x), 152, { size: 14 }); }); if (k < 6) { g.line([[X(c), 45], [X(c), 138]], { c: 'yellow', w: 3 }); mid(g, 'c', X(c), 32, { size: 17, c: 'yellow' }); }
    if (k === 3 || k === 4) { const J = total(z.map((x) => sq(x - c))); bar(g, 'sum of squares', 214, J * 2.1, dp(J, 0), { c: 'red', t: 22 }); say(g, k === 3 ? `c = ${dp(c)}` : `${dp(total(z.map((x) => sq(x - m))), 0)} + 5 · ${dp(Math.abs(c - m))}²`); return; }
    if (k === 5) { const J = total(z.map((x) => Math.abs(x - c))); bar(g, 'sum of distances', 214, J * 12, dp(J, 1), { c: 'red', t: 22 }); say(g, `c = ${dp(c)}`); return; }
    g.line([[X(m), 60], [X(m), 122]], { c: 'yellow', w: 3 }); mid(g, `average ${dp(m)}`, X(m), 46, { size: 15, c: 'yellow' }); g.line([[X(5), 168], [X(5), 206]], { c: 'green', w: 3 }); mid(g, 'middle 5', X(5), 220, { size: 15, c: 'green' }); return; }
  fit(g, v.a, v.b, { squares: t }); const J = costOf(v.a, v.b); say(g, `cost: ${dp(J, 2)}`, { c: J < 0.2 ? 'green' : 'yellow' });
});

// ---------- Why k-means comes to rest
const KP = [[1, 1.2], [1.6, 2.6], [2.6, 1.4], [3.2, 3.2], [6, 5.2], [6.6, 3.8], [7.6, 5.6], [8, 4.2], [4.8, 4]], KF = frame(0, 9, 0, 6.6);
const near = (p, C) => C.reduce((b, c, j) => (Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(p[0] - C[b][0], p[1] - C[b][1]) - 1e-12 ? j : b), 0);
const kCost = (P, C, a) => total(P.map((p, i) => sq(p[0] - C[a[i]][0]) + sq(p[1] - C[a[i]][1])));
const means = (P, a, C) => C.map((c, j) => { const G = P.filter((_, i) => a[i] === j); return G.length ? [0, 1].map((d) => total(G.map((p) => p[d])) / G.length) : c; });
/** All half rounds from a start: [centres, groups, cost]. */
const rounds = (P, C) => { let a = P.map((p) => near(p, C)); const L = [[C, a, kCost(P, C, a)]]; for (let i = 0; i < 9; i++) { C = means(P, a, C); L.push([C, a, kCost(P, C, a)]); const b = P.map((p) => near(p, C)); if (String(b) === String(a)) break; a = b; L.push([C, a, kCost(P, C, a)]); } return L; };
const RUN = rounds(KP, [[1, 5.4], [2.4, 0.6]]);
const PAIR = ['blue', 'pink'];
const cloud = (g, F, P, C, a, { spokes = 0.6 } = {}) => { P.forEach((p, i) => { const c = PAIR[a[i]]; if (spokes) g.line([[F.X(p[0]), F.Y(p[1])], [F.X(C[a[i]][0]), F.Y(C[a[i]][1])]], { c, w: 1.5, o: spokes }); }); P.forEach((p, i) => g.dot([F.X(p[0]), F.Y(p[1])], { c: PAIR[a[i]], r: 7 })); C.forEach((c, j) => { g.rect(F.X(c[0]) - 9, F.Y(c[1]) - 9, 18, 18, { c: PAIR[j], fill: 0.9, w: 2 }); }); };
const SQ = (h) => [[-3, h], [3, h], [-3, -h], [3, -h]];
const rests = lesson('Why k-means comes to rest', [
  'k-means takes turns: each point goes to its nearest centre, then each centre goes to the average of its points. When does this end?',
  'Look at the cost: the squares of all these distances, added up. When a point changes its group, its own distance gets shorter.',
  'When a centre moves to the average, the sum of the squares in its group gets as small as it can. So this never raises the cost either.',
  'So the cost only falls. And no grouping can come back, as it would bring its old cost with it.',
  'There are only so many groupings: k for each point, so at most kⁿ. So the method must stop. One rule matters: with equal distances, a point stays.',
  'But where does it stop? Here nothing moves any more: each point is with its nearest centre, each centre in its middle.',
  'And yet this grouping is far cheaper. No single point and no single centre could find the way there. So try several starts, and keep the cheapest.',
  'Make the rectangle taller. The method stays stuck in the same grouping, but what does that cost?',
], [slide('h', 'height', 2, 12, 4, 1)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k === 0) { const f = t * (RUN.length - 1), i = Math.min(RUN.length - 2, Math.floor(f)), u = during(f - i, 0.2, 0.8), A = RUN[i], B = RUN[i + 1]; const C = A[0].map((c, j) => [mix(c[0], B[0][j][0], u), mix(c[1], B[0][j][1], u)]); cloud(g, KF, KP, C, u > 0.5 ? B[1] : A[1]); say(g, i % 2 ? 'points choose' : 'centres move'); return; }
  if (k === 1) { const C = [[2.4, 3.4], [6.6, 3.4]], p = [5.2, 1.4], F = KF; C.forEach((c, j) => { const on = t < 0.5 ? j === 0 : j === 1; g.line([[F.X(p[0]), F.Y(p[1])], [F.X(c[0]), F.Y(c[1])]], { c: PAIR[j], w: on ? 4 : 1.5, o: on ? 1 : 0.35 }); g.rect(F.X(c[0]) - 11, F.Y(c[1]) - 11, 22, 22, { c: PAIR[j], fill: 0.9, w: 2 }); }); g.dot([F.X(p[0]), F.Y(p[1])], { c: PAIR[t < 0.5 ? 0 : 1], r: 9 }); const d = C.map((c) => sq(p[0] - c[0]) + sq(p[1] - c[1])); say(g, t < 0.5 ? `its share of the cost: ${dp(d[0])}` : `its share of the cost: ${dp(d[1])}`); return; }
  if (k === 2) { const P = [[2, 1.5], [3, 4.5], [5, 5], [6, 2]], C0 = [7.6, 5.4], m = [4, 3.25], C = [mix(C0[0], m[0], t), mix(C0[1], m[1], t)]; const F = KF; P.forEach((p) => { g.line([[F.X(p[0]), F.Y(p[1])], [F.X(C[0]), F.Y(C[1])]], { c: 'blue', w: 2 }); g.dot([F.X(p[0]), F.Y(p[1])], { c: 'blue', r: 7 }); }); g.rect(F.X(C[0]) - 11, F.Y(C[1]) - 11, 22, 22, { c: 'blue', fill: 0.9, w: 2 }); say(g, `cost of this group: ${dp(kCost(P, [C], [0, 0, 0, 0]))}`); return; }
  if (k === 3) { const n = RUN.length, m = RUN[0][2]; RUN.forEach(([, , J], i) => { const o = step(t, i, n), h = (J / m) * 190; g.rect(40 + (i * 330) / n, 232 - h * o, 330 / n - 8, h * o, { c: i % 2 ? 'green' : 'blue', fill: 0.45, w: 1 }); mid(g, dp(J, 0), 40 + (i * 330) / n + (330 / n - 8) / 2, 222 - h, { size: 14, o }); }); g.line([[36, 232], [372, 232]], { c: 'soft', w: 1.5 }); say(g, 'the cost after each half round'); return; }
  if (k === 4) { const n = Math.min(16, 1 + Math.floor(t * 15.99)); upto(16).forEach((i) => { const x = 40 + (i % 4) * 86, y = 28 + Math.floor(i / 4) * 54, on = i < n; g.rect(x, y, 76, 42, { c: on ? 'yellow' : 'faint', w: 1, fill: on ? 0.08 : 0.02 }); if (on) upto(4).forEach((j) => g.dot([x + 14 + j * 16, y + 21], { c: PAIR[(i >> (3 - j)) & 1], r: 6 })); }); say(g, `4 points, 2 groups: 2⁴ = 16`, { o: during(t, 0.7, 1) }); return; }
  const h = k === 7 ? v.h : 8, F = { X: (x) => 200 + x * 18, Y: (y) => 128 - y * 18 }, P = SQ(h / 2), stuckC = [[-3, 0], [3, 0]], bestC = [[0, h / 2], [0, -h / 2]], J1 = kCost(P, stuckC, [0, 1, 0, 1]), J2 = kCost(P, bestC, [0, 0, 1, 1]);
  if (k === 5) { cloud(g, F, P, stuckC, [0, 1, 0, 1], { spokes: 0.3 + 0.7 * Math.abs(Math.sin(t * 9)) }); say(g, `cost: ${J1}, and nothing moves`); return; }
  if (k === 6) { const u = during(t, 0.2, 0.7), C = stuckC.map((c, j) => [mix(c[0], bestC[j][0], u), mix(c[1], bestC[j][1], u)]); cloud(g, F, P, C, u > 0.5 ? [0, 0, 1, 1] : [0, 1, 0, 1]); say(g, u > 0.95 ? `cost: ${J2} instead of ${J1}` : `cost: ${J1}`, { c: u > 0.95 ? 'green' : 'yellow' }); return; }
  cloud(g, F, P, stuckC, [0, 1, 0, 1], { spokes: 0.3 + 0.6 * t }); const good = P.map((p) => near(p, stuckC)).join() === '0,1,0,1'; words(g, 'stuck at', 16, 40, { size: 14, c: 'soft' }); words(g, J1, 16, 62, { size: 20, c: J1 > J2 ? 'red' : 'green' }); words(g, 'other way', 316, 40, { size: 14, c: 'soft' }); words(g, J2, 316, 62, { size: 20, c: J2 < J1 ? 'green' : 'red' }); if (good) say(g, J1 > J2 ? `${dp(J1 / J2, 1)} times the best cost` : 'here it is the best grouping');
});

// ---------- How long a step may be
const VF = frame(-2, 8, 0, 26), bowl = (x) => sq(x - 3);
const path = (t0, eta, n) => { const L = [t0]; upto(n).forEach(() => L.push(L.at(-1) - eta * 2 * (L.at(-1) - 3))); return L; };
const ball = (g, F, f, L, prog, c = 'yellow') => { const m = L.length - 1, q = clamp(prog) * m, i = Math.min(m - 1, Math.floor(q)), u = q - i; const at = (x) => [F.X(x), F.Y(Math.min(F.y1, f(x)))]; upto(i).forEach((j) => { g.line([at(L[j]), at(L[j + 1])], { c, w: 2, o: 0.6 }); g.dot(at(L[j]), { c, r: 4, o: 0.7 }); }); const a = at(L[i]), b = at(L[i + 1]); g.line([a, [mix(a[0], b[0], u), mix(a[1], b[1], u)]], { c, w: 2 }); g.dot([mix(a[0], b[0], u), mix(a[1], b[1], u)], { c, r: 8 }); return L[Math.round(q)]; };
const strides = lesson('How long may a step be?', [
  'A cost over one number θ. You don’t see the whole curve, only the slope under your feet. Where is down?',
  'If the slope is positive, down is to the left. If it is negative, down is to the right. So always go against the sign of the slope.',
  'So the rule is: θ minus η times the slope. In steep places the step is long. Near the bottom it gets short by itself.',
  'Take (θ − 3)² with η = 0.1. The slope is 2(θ − 3), so a step takes away a fifth of the distance to 3. What is left is 0.8 of it.',
  'So the distance is multiplied by 0.8 again and again. It never becomes 0, but it gets as small as you like. Ten steps leave a tenth.',
  'In general the factor is 1 − 2η. Between 0 and 1 we creep down on one side. Below 0 we jump across to the other side.',
  'With η above 1 the factor is below −1. Each jump ends higher than the last one. The direction was right, but the step far too long.',
  'With several coordinates each has its own slope, and they form the gradient. A single η must suit the steepest direction. Try your own η.',
], [slide('e', 'step size', 0.05, 1.1, 0.3, 0.05, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 8), t = at(k), tangent = (x, len, c) => { const s = 2 * (x - 3), F = VF; const dx = len / Math.hypot(F.X(1) - F.X(0), (F.Y(1) - F.Y(0)) * s); g.line([[F.X(x - dx), F.Y(bowl(x) - s * dx)], [F.X(x + dx), F.Y(bowl(x) + s * dx)]], { c, w: 4 }); };
  if (k === 0) { const x = 6.5; axes(g, VF, 'θ', 'cost'); g.line(upto(41).map((i) => { const u = x - 0.9 + i * 0.045; return [VF.X(u), VF.Y(bowl(u))]; }), { c: 'blue', w: 4 }); if (t > 0.6) curve(g, VF, bowl, { o: during(t, 0.6, 1) * 0.4 }); g.dot([VF.X(x), VF.Y(bowl(x))], { c: 'yellow', r: 8 }); tangent(x, 50 * during(t, 0.1, 0.4), 'green'); return; }
  if (k === 1) { axes(g, VF, 'θ', 'cost'); curve(g, VF, bowl); [[6.8, 'green', 'slope above 0', -1], [-0.8, 'pink', 'slope below 0', 1]].forEach(([x, c, s, d], i) => { const o = step(t, i, 2); if (o <= 0) return; tangent(x, 44, c); g.dot([VF.X(x), VF.Y(bowl(x))], { c, r: 8, o }); g.arrow([VF.X(x), 226], [VF.X(x) + d * 70 * o, 226], { c, w: 4 }); }); say(g, 'go against the sign'); return; }
  if (k === 2 || k === 3) { axes(g, VF, 'θ', 'cost'); curve(g, VF, bowl); const L = path(7.6, k === 2 ? 0.15 : 0.1, 5); ball(g, VF, bowl, L, t); if (k === 2) say(g, 'θ − η · slope'); else { const n = Math.min(5, Math.round(t * 5)); say(g, `distance to 3: ${upto(n + 1).slice(-3).map((i) => dp(L[i] - 3, 2)).join(', ')}`); } return; }
  if (k === 4) { const n = Math.min(20, Math.floor(t * 20.99)); upto(n + 1).forEach((i) => g.rect(30 + i * 16.6, 230 - 190 * 0.8 ** i, 13, 190 * 0.8 ** i, { c: i % 10 ? 'blue' : 'yellow', fill: 0.5, w: 1 })); g.line([[28, 230], [380, 230]], { c: 'soft', w: 1.5 }); words(g, 'distance to 3', 120, 34, { size: 15, c: 'soft' }); say(g, `after ${n} ${n === 1 ? 'step' : 'steps'}: ${dp(100 * 0.8 ** n, 1)}%`); return; }
  if (k === 5) { [[0.2, 'η = 0.2: factor 0.6', 'green'], [0.8, 'η = 0.8: factor −0.6', 'pink']].forEach(([eta, s, c], j) => { const F = frame(-2, 8, 0, 26, j ? [215, 385, 50, 225] : [20, 190, 50, 225]); curve(g, F, bowl, { w: 2 }); ball(g, F, bowl, path(7.6, eta, 5), t, c); mid(g, s, (F.L + F.R) / 2, 32, { size: 15, c }); }); say(g, 'factor 1 − 2η'); return; }
  if (k === 6) { const F = frame(-4, 10, 0, 50); axes(g, F, 'θ', 'cost'); curve(g, F, bowl); const x = ball(g, F, bowl, path(5, 1.1, 6), t, 'red'); say(g, `η = 1.1, distance ${dp(Math.abs(x - 3), 1)}`, { c: 'red' }); return; }
  axes(g, VF, 'θ', 'cost'); curve(g, VF, bowl); const L = path(6, v.e, 8), F1 = dp(1 - 2 * v.e, 2); ball(g, VF, bowl, L, t, v.e > 1 ? 'red' : 'yellow'); say(g, `factor ${F1}: ${v.e > 1 ? 'runs away' : Math.abs(v.e - 1) < 1e-9 ? 'to and fro for ever' : Math.abs(v.e - 0.5) < 1e-9 ? 'there in one step' : v.e < 0.5 ? 'creeps down' : 'jumps, but gets there'}`, { c: v.e > 0.999 ? 'red' : 'green' });
});

// ---------- One valley or many
const two = (x) => x ** 4 - 4 * x * x + x, TF = frame(-2.4, 2.4, -7, 8), CF = frame(-3, 3, 0, 9), cup = (x) => 0.8 * x * x + 0.4;
const roll = (x0, n, eta = 0.03) => { const L = [x0]; upto(n).forEach(() => { const x = L.at(-1); L.push(x - eta * (4 * x ** 3 - 8 * x + 1)); }); return L; };
const chord = (g, F, f, a, b, o = {}) => g.line([[F.X(a), F.Y(f(a))], [F.X(b), F.Y(f(b))]], { c: 'pink', w: 3, ...o });
const valleys = lesson('When is walking downhill enough?', [
  'Two walkers start on the same cost, a little apart, and both go downhill. They end in different valleys, and only one is the deepest.',
  'At the bottom of a valley the slope is 0. It is also 0 on the hill between them. So a slope of 0 doesn’t tell you where you are.',
  'When can this not happen? Take any two points of the curve and join them by a straight chord. If no chord runs below the curve, it is convex.',
  'Here a chord cuts below the hill. So this curve isn’t convex.',
  'On a convex curve each valley is the deepest place. Suppose there were a lower one: the chord to it goes down at once.',
  'And the curve isn’t above its chord. So right next to you it would already be lower. Then you aren’t at the bottom of a valley.',
  'Sums of convex curves are convex: each stays below its chord, so the sum stays below the sum of the chords. So an average of convex losses is safe.',
  'Many models aren’t convex. Then the start decides. Choose one and see where it ends.',
], [slide('s', 'start', -2.2, 2.2, 0.4, 0.1, (x) => dp(x))], (g, at, v) => {
  const k = now(at, 8), t = at(k), deep = -1.473;
  const run = (x0, c, p) => { const L = roll(x0, 60), i = p * 59.99, a = Math.floor(i), x = mix(L[a], L[a + 1], i - a); g.dot([TF.X(x), TF.Y(Math.min(8, two(x))) - 8], { c, r: 8 }); return x; };
  if (k === 0) { curve(g, TF, two); run(-0.3, 'green', t); run(0.45, 'red', t); say(g, 'the same rule, two results', { o: during(t, 0.7, 1) }); return; }
  if (k === 1) { curve(g, TF, two); [[deep, 'green', 'deepest'], [0.127, 'pink', 'hilltop'], [1.346, 'red', 'valley']].forEach(([x, c, s], i) => { const o = step(t, i, 3), y = TF.Y(two(x)); g.line([[TF.X(x) - 34 * o, y], [TF.X(x) + 34 * o, y]], { c, w: 4, o }); mid(g, s, TF.X(x), i === 1 ? y - 18 : y + 20, { size: 15, c, o }); }); say(g, 'slope 0 at all three', { o: during(t, 0.8, 1) }); return; }
  if (k === 2) { curve(g, CF, cup); const a = -2.6 + 1.6 * t, b = 2.8 - 1.9 * Math.abs(Math.sin(t * 5)); chord(g, CF, cup, a, b); [a, b].forEach((x) => g.dot([CF.X(x), CF.Y(cup(x))], { c: 'pink', r: 6 })); say(g, 'the chord is never below'); return; }
  if (k === 3) { curve(g, TF, two); const b = mix(-1.2, 1.35, t); chord(g, TF, two, deep, b); [deep, b].forEach((x) => g.dot([TF.X(x), TF.Y(two(x))], { c: 'pink', r: 6 })); const m = (deep + b) / 2; if (two(m) > (two(deep) + two(b)) / 2) g.line([[TF.X(m), TF.Y((two(deep) + two(b)) / 2)], [TF.X(m), TF.Y(two(m))]], { c: 'yellow', w: 4 }); say(g, 'the chord runs below the curve', { c: 'red', o: during(t, 0.8, 1) }); return; }
  if (k === 4 || k === 5) { const F = frame(0, 10, 0, 10), P = [2.4, 6], Q = [8.4, 2]; axes(g, F); g.line([[F.X(1.6), F.Y(6.5)], [F.X(P[0]), F.Y(P[1])], [F.X(3.2), F.Y(6.5)]], { c: 'blue', w: 3, o: k === 4 ? 1 : 1 - during(t, 0.4, 0.8) }); const u = k === 4 ? during(t, 0.3, 1) : 1; g.line([[F.X(P[0]), F.Y(P[1])], [F.X(mix(P[0], Q[0], u)), F.Y(mix(P[1], Q[1], u))]], { c: 'pink', w: 3 }); g.dot([F.X(P[0]), F.Y(P[1])], { c: 'yellow', r: 8 }); mid(g, 'you', F.X(P[0]) - 14, F.Y(P[1]) + 22, { size: 15, c: 'yellow' }); g.dot([F.X(Q[0]), F.Y(Q[1])], { c: 'green', r: 8, o: during(k === 4 ? t : 1, 0, 0.3) }); mid(g, 'lower?', F.X(Q[0]), F.Y(Q[1]) + 22, { size: 15, c: 'green', o: during(k === 4 ? t : 1, 0, 0.3) });
    if (k === 5) { g.line(upto(31).map((i) => { const q = i / 30, x = mix(P[0], Q[0], q); return [F.X(x), F.Y(mix(P[1], Q[1], q) - 5.2 * q * (1 - q))]; }), { c: 'blue', w: 3, upto: during(t, 0.1, 0.8) }); const x = mix(P[0], Q[0], 0.12); g.line([[F.X(x), F.Y(5.1)], [F.X(x), F.Y(3.9)]], { c: 'yellow', w: 2, o: during(t, 0.7, 1) }); mid(g, 'lower at once', F.X(x) + 2, F.Y(3.9) + 14, { size: 15, c: 'yellow', o: during(t, 0.7, 1) }); } return; }
  if (k === 6) { const F = frame(-3, 3, 0, 11), f = (x) => 0.35 * sq(x + 1.6) + 0.3, h = (x) => 1.1 * Math.abs(x - 1) + 0.3, sum = (x) => f(x) + h(x); axes(g, F); curve(g, F, f, { c: 'blue', w: 2 }); curve(g, F, h, { c: 'green', w: 2 }); const u = during(t, 0.2, 0.7); curve(g, F, (x) => f(x) + u * h(x), { c: 'yellow', w: 3 }); if (u === 1) { chord(g, F, sum, -2.4, 2.4, { o: during(t, 0.75, 1) }); } say(g, 'the sum is convex as well', { o: during(t, 0.75, 1) }); return; }
  curve(g, TF, two); g.line([[TF.X(v.s), 24], [TF.X(v.s), 240]], { c: 'faint', w: 2, dash: true }); const x = run(v.s, v.s < 0.127 ? 'green' : 'red', t); say(g, x < 0.1 ? 'to the deepest valley' : 'stuck in the other valley', { c: v.s < 0.127 ? 'green' : 'red', o: during(t, 0.6, 1) });
});

// ---------- Small samples
const rng = seeded(11), VALS = upto(60).map(() => 5 + (rng() + rng() + rng() - 1.5) * 5), BEST = total(VALS) / 60, SF = frame(0, 10, 0, 1, [24, 384, 0, 200]);
const noisy = (b, n, eta, seed, t0 = 9.4) => { const r = seeded(seed), L = [t0]; upto(n).forEach(() => { const m = total(upto(b).map(() => VALS[Math.floor(r() * 60)])) / b; L.push(L.at(-1) - eta * 2 * (L.at(-1) - m)); }); return L; };
const trail = (g, L, prog, c, y0 = 28, y1 = 238) => { const X = (i) => 40 + (i / (L.length - 1)) * 340, Y = (x) => y1 - (x / 10) * (y1 - y0); g.line(L.map((x, i) => [X(i), Y(x)]), { c, w: 2, upto: prog }); return Y; };
const sampling = lesson('A small sample points the way', [
  'The cost is an average over all examples. So one single step downhill has to look at all of them. With a million examples that is slow.',
  'Each example has its own slope: it wants θ nearer to itself. The full gradient is the average of all these wishes.',
  'So take one example at random and follow its wish. It may point the wrong way. But on average over all choices it is exactly the full gradient.',
  'Take a small sample, say 32 examples. Its average is a little off, but much steadier. And it costs the same however many examples there are.',
  'Count it out: a million examples, 100 numbers each. For the same work, one gets 10 full steps, or 312,500 steps with samples of 32.',
  'The full gradient glides down. With samples θ staggers down, but it gets there with a tiny part of the work.',
  'At the bottom it doesn’t rest: the average of all wishes is 0, but a sample still pulls to one side. So the step size is lowered with time.',
  'Choose the size of the sample. How steady is the walk?',
], [slide('b', 'sample', 1, 60, 4)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  const dots = (lit) => VALS.forEach((x, i) => g.dot([SF.X(clamp(x, 0, 10)), 150 + ((i * 7) % 12) * 6], { c: lit(i) ? 'yellow' : 'blue', r: lit(i) ? 6 : 4, o: lit(i) ? 1 : 0.55 }));
  if (k === 0) { const n = t * 60; upto(60).forEach((i) => g.rect(30 + (i % 15) * 23, 60 + Math.floor(i / 15) * 34, 18, 26, { c: i < n ? 'red' : 'faint', fill: i < n ? 0.5 : 0.05, w: 1 })); say(g, t > 0.97 ? 'one step' : 'looking at all of them'); return; }
  if (k === 1) { const th = 8; g.line([[24, 236], [384, 236]], { c: 'soft', w: 1.5 }); dots((i) => i < t * 60 && i > t * 60 - 6); g.line([[SF.X(th), 40], [SF.X(th), 236]], { c: 'green', w: 3 }); mid(g, 'θ', SF.X(th), 26, { size: 18, c: 'green' }); g.arrow([SF.X(th), 70], [SF.X(mix(th, BEST, t)), 70], { c: 'yellow', w: 5 }); mid(g, 'average wish', SF.X(6.4), 52, { size: 15, c: 'yellow', o: during(t, 0.5, 1) }); upto(6).forEach((j) => { const i = Math.floor(t * 59) - j; if (i >= 0) g.arrow([SF.X(th), 92 + j * 9], [SF.X(VALS[i]), 92 + j * 9], { c: 'soft', w: 1.5 }); }); return; }
  if (k === 2) { const th = 6.4, i = Math.min(7, Math.floor(t * 8)), pick = [3, 17, 8, 41, 25, 52, 30, 11], x = VALS[pick[i]], wrong = x > th; g.line([[24, 236], [384, 236]], { c: 'soft', w: 1.5 }); dots((j) => j === pick[i]); g.line([[SF.X(th), 40], [SF.X(th), 236]], { c: 'green', w: 3 }); mid(g, 'θ', SF.X(th), 26, { size: 18, c: 'green' }); g.arrow([SF.X(th), 76], [SF.X(BEST), 76], { c: 'yellow', w: 5 }); words(g, 'full', 24, 76, { size: 15, c: 'yellow' }); g.arrow([SF.X(th), 110], [SF.X(x), 110], { c: wrong ? 'red' : 'blue', w: 4 }); words(g, 'one', 24, 110, { size: 15, c: wrong ? 'red' : 'blue' }); say(g, wrong ? 'the wrong way' : 'the right way', { c: wrong ? 'red' : 'green' }); return; }
  if (k === 3) { [['1', 1, 'red'], ['8', 8, 'pink'], ['32', 32, 'green']].forEach(([s, b, c], j) => { const y = 66 + j * 72, r = seeded(5 + j); words(g, `samples of ${s}`, 24, y - 30, { size: 15, c }); g.line([[24, y], [384, y]], { c: 'soft', w: 1 }); upto(40).forEach((i) => { const m = total(upto(b).map(() => VALS[Math.floor(r() * 60)])) / b; if (i < t * 41) g.dot([SF.X(m), y - ((i * 3) % 5) * 3], { c, r: 4, o: 0.7 }); }); }); g.line([[SF.X(BEST), 40], [SF.X(BEST), 232]], { c: 'yellow', w: 2, dash: true }); say(g, 'yellow: all examples'); return; }
  if (k === 4) { const n = Math.round(during(t, 0.4, 1) * 312500); words(g, 'full: 10 steps', 24, 56, { size: 16, c: 'blue' }); upto(10).forEach((i) => g.rect(24 + i * 36, 72, 32 * step(during(t, 0, 0.4), i, 10), 34, { c: 'blue', fill: 0.45, w: 1 })); words(g, `samples of 32: ${comma(n)} steps`, 24, 146, { size: 16, c: 'green' }); const w = 356 * during(t, 0.4, 1); g.rect(24, 162, w, 34, { c: 'green', fill: 0.3, w: 1 }); upto(Math.floor(w / 4)).forEach((i) => g.line([[26 + i * 4, 163], [26 + i * 4, 195]], { c: 'green', w: 1, o: 0.7 })); say(g, '1,000,000,000 steps of work each'); return; }
  if (k === 5) { axes(g, { L: 40, R: 380, T: 28, B: 238 }, 'steps', 'θ'); const Y = trail(g, noisy(400, 60, 0.05, 3), t, 'blue'); trail(g, noisy(2, 60, 0.05, 6), t, 'green'); g.line([[40, Y(BEST)], [380, Y(BEST)]], { c: 'yellow', w: 1.5, dash: true }); words(g, 'all examples', 250, 52, { size: 15, c: 'blue' }); words(g, 'samples of 2', 250, 74, { size: 15, c: 'green' }); return; }
  if (k === 6) { axes(g, { L: 40, R: 380, T: 28, B: 238 }, 'steps', 'θ'); const r = seeded(9), L = [BEST]; upto(120).forEach((i) => { const e = i < 60 ? 0.2 : 0.2 / (1 + (i - 60) / 4); L.push(L.at(-1) - 2 * e * (L.at(-1) - VALS[Math.floor(r() * 60)])); }); const Y = trail(g, L, t, 'green'); g.line([[40, Y(BEST)], [380, Y(BEST)]], { c: 'yellow', w: 1.5, dash: true }); g.line([[210, 40], [210, 238]], { c: 'soft', w: 1.5, dash: true, o: during(t, 0.4, 0.55) }); mid(g, 'η fixed', 120, 44, { size: 15, c: 'soft' }); mid(g, 'η falls', 300, 44, { size: 15, c: 'soft', o: during(t, 0.5, 0.6) }); return; }
  axes(g, { L: 40, R: 380, T: 28, B: 238 }, 'steps', 'θ'); const Y = trail(g, noisy(v.b, 80, 0.12, 4), t, 'green'); g.line([[40, Y(BEST)], [380, Y(BEST)]], { c: 'yellow', w: 1.5, dash: true }); say(g, `80 steps look at ${comma(80 * v.b)} examples`);
});

// ---------- The perceptron
const PF = frame(-4, 4, -3, 3, [40, 360, 16, 246]), PTS = [[[-0.5, -2], -1], [[-1, 1.5], 1], [[2, -2.5], -1], [[1, -0.5], -1], [[-2.5, -1.5], 1], [[-3, 1.5], 1]];
const TRACE = (() => { let w = [0, 0, 0]; const L = [[w, -1]]; for (let p = 0; p < 20; p++) { let bad = false; PTS.forEach(([[x, y], s], i) => { if (s * (w[0] * x + w[1] * y + w[2]) <= 0) { w = [w[0] + s * x, w[1] + s * y, w[2] + s]; bad = true; L.push([w, i]); } }); if (!bad) break; } return L; })();
const XOR = [[[0, 0], -1], [[1, 1], -1], [[1, 0], 1], [[0, 1], 1]], XF = frame(-0.7, 1.7, -0.6, 1.6, [80, 320, 20, 240]);
const mistakes = lesson('A line that learns from its mistakes', [
  'Points of two kinds. We look for a straight border: plus on one side, minus on the other. A new point then gets the sign of its side.',
  'The border comes from weights w. A point x gets the score w · x + b. On the border the score is 0, and w points to the plus side.',
  'To save the b, give each point one more coordinate that is always 1. Then b is just one more weight, and the score is w · x.',
  'Now learn. Look at the points one by one. If the score has the right sign, do nothing. If not, add the point to w, or subtract it for a minus.',
  'Why does that help? The score of this point changes by x · x, always the right way. One step may not be enough, but it is never the wrong way.',
  'So the border swings from mistake to mistake. After a pass without a mistake it stops.',
  'But look at these four points. Adding the scores of both pluses gives the same as adding both minuses. One should be above 0, the other below.',
  'So no line can do it, and the rule goes on for ever. Turn the border yourself: at least one point is always on the wrong side.',
], [slide('a', 'turn', 0, 350, 40, 10, (x) => `${x}°`), slide('d', 'shift', -8, 8, 3, 1, (x) => dp(x / 10))], (g, at, v) => {
  const k = now(at, 8), t = at(k), W = TRACE.at(-1)[0];
  const pts = (hot = -1) => PTS.forEach(([p, s], i) => sign(g, PF, p, s, { hot: i === hot }));
  if (k === 0) { const u = Math.min(1, t * 1.4); border(g, PF, [mix(0.2, W[0], u), mix(3, W[1], u), W[2]]); pts(); const q = during(t, 0.75, 1); if (q) { mid(g, '?', PF.X(0.4), PF.Y(2.3), { size: 24, c: 'green', o: q }); } return; }
  if (k === 1) { border(g, PF, W); const n = Math.hypot(W[0], W[1]), foot = [-(W[0] * W[2]) / (n * n), -(W[1] * W[2]) / (n * n)]; g.arrow([PF.X(foot[0]), PF.Y(foot[1])], [PF.X(foot[0] + (1.2 * W[0]) / n), PF.Y(foot[1] + (1.2 * W[1]) / n)], { c: 'green', w: 4 }); mid(g, 'w', PF.X(foot[0] + (1.5 * W[0]) / n), PF.Y(foot[1] + (1.5 * W[1]) / n), { size: 18, c: 'green' }); const x = [mix(-3, 3, t), mix(-1.5, 1.8, t)], s = W[0] * x[0] + W[1] * x[1] + W[2]; g.dot([PF.X(x[0]), PF.Y(x[1])], { c: s > 0 ? 'blue' : 'red', r: 8 }); say(g, `score ${dp(s)}`, { c: s > 0 ? 'blue' : 'red' }); return; }
  if (k === 2) { const o = during(t, 0.3, 0.6), o2 = during(t, 0.7, 1); [['x', ['2', '1', '1'], 100, 'blue'], ['w', ['w₁', 'w₂', 'b'], 210, 'green']].forEach(([s, L, x, c]) => { mid(g, s, x, 40, { size: 20, c }); L.forEach((e, i) => box(g, [x, 80 + i * 48], 60, 40, e, { c: i === 2 ? 'yellow' : c, size: 18, o: i === 2 ? o : 1 })); }); words(g, '2w₁ + w₂ + b', 268, 128, { size: 17, o: o2 }); return; }
  if (k === 3 || k === 5) { const n = TRACE.length - 1, f = k === 3 ? t * 2 : t * n, i = Math.min((k === 3 ? 2 : n) - 1, Math.floor(f)), u = during(f - i, 0.35, 0.9), a = TRACE[i][0], b = TRACE[i + 1][0], w = a.map((x, j) => mix(x, b[j], u)); const end = k === 5 && t > 0.99; border(g, PF, w); pts(end ? -1 : TRACE[i + 1][1]); say(g, end ? 'a clean pass' : u < 0.5 ? 'wrong side' : `w = (${b.map((x) => dp(x)).join(', ')})`, { c: end ? 'green' : u < 0.5 ? 'red' : 'yellow' }); return; }
  if (k === 4) { const n = Math.min(3, Math.floor(t * 4)), X = (s) => 200 + s * 22; g.line([[30, 140], [370, 140]], { c: 'soft', w: 2 }); g.line([[200, 110], [200, 170]], { c: 'yellow', w: 3 }); mid(g, '0', 200, 186, { size: 16, c: 'yellow' }); mid(g, 'score below 0', 100, 90, { size: 15, c: 'red' }); mid(g, 'above 0', 300, 90, { size: 15, c: 'blue' }); const s0 = -6.5; upto(n).forEach((i) => g.arrow([X(s0 + i * 3), 122], [X(s0 + i * 3 + 3), 122], { c: 'green', w: 3 })); const s = s0 + n * 3; g.dot([X(s), 140], { c: s > 0 ? 'blue' : 'red', r: 10 }); mid(g, '+', X(s), 162, { size: 20 }); say(g, `score ${dp(s)}, each step adds x · x = 3`); return; }
  const four = () => XOR.forEach(([p, s]) => sign(g, XF, p, s, { r: 15 }));
  if (k === 6) { four(); const c = [XF.X(0.5), XF.Y(0.5)]; XOR.forEach(([p, s], i) => { const o = i < 2 ? during(t, 0.5, 0.75) : during(t, 0.1, 0.4), q = [XF.X(p[0]), XF.Y(p[1])], d = Math.hypot(c[0] - q[0], c[1] - q[1]); g.line([[mix(q[0], c[0], 17 / d), mix(q[1], c[1], 17 / d)], [mix(q[0], c[0], mix(17 / d, 1, o)), mix(q[1], c[1], mix(17 / d, 1, o))]], { c: s > 0 ? 'blue' : 'red', w: 3, o }); }); g.dot(c, { c: 'yellow', r: 7, o: during(t, 0.7, 0.9) }); say(g, 'both pairs have the same middle', { o: during(t, 0.7, 1) }); return; }
  const a = (v.a * Math.PI) / 180, w = [Math.cos(a), Math.sin(a), -(0.5 * Math.cos(a) + 0.5 * Math.sin(a)) - v.d / 10]; border(g, XF, w); g.arrow([200 + (XF.X(1) - XF.X(0)) * (v.d / 10) * w[0], 130 - (XF.Y(0) - XF.Y(1)) * (v.d / 10) * w[1]], [200 + 100 * (v.d / 10) * w[0] + 40 * t * w[0], 130 - 100 * (v.d / 10) * w[1] - 40 * t * w[1]], { c: 'green', w: 3 }); four(); const bad = XOR.filter(([p, s]) => s * (w[0] * p[0] + w[1] * p[1] + w[2]) <= 1e-9).length; say(g, `${bad} on the wrong side`, { c: 'red' });
});

// ---------- How many mistakes there can be
const SG = (g, k, slope, root, { K = 20, F = frame(0, 20, 0, 24) } = {}) => { axes(g, F, 'mistakes', ''); g.line([[F.X(0), F.Y(0)], [F.X(k), F.Y(slope * k)]], { c: 'green', w: 3 }); g.line(upto(61).map((i) => [F.X((i / 60) * k), F.Y(root * Math.sqrt((i / 60) * k))]), { c: 'red', w: 3 }); return F; };
const squeeze = lesson('How many mistakes can there be?', [
  'If a border exists, the perceptron finds it after a limited number of mistakes. Here is why. Say some u of length 1 parts the points.',
  'Each point then keeps a distance from the border of u. Call the smallest one γ, the gap. And let R be the length of the longest point.',
  'Follow how far w points in the direction of u. A mistake adds a point, or subtracts it, and that adds at least γ. So after k mistakes it is γk or more.',
  'But maybe w just gets long? Its squared length grows by x · x and by a mixed part. At a mistake the mixed part isn’t above 0.',
  'So the squared length grows by at most R² each time. After k mistakes, the length of w is at most R√k.',
  'Now put both together. In the direction of u, w can’t reach further than its own length. But a line overtakes a root. So k can’t go on.',
  'From γk ≤ R√k we get k ≤ (R/γ)². It doesn’t matter how many points there are, or how many coordinates. Only the gap and the size count.',
  'Choose the gap, with R = 5. Half the gap allows four times as many mistakes. Without any gap the proof promises nothing.',
], [slide('g', 'gap', 1, 5, 2, 0.5, (x) => dp(x))], (g, at, v) => {
  const k = now(at, 8), t = at(k), F = frame(-4, 4, -3, 3, [40, 360, 16, 246]), u = [0.8, 0.6], P = [[[2.6, 0.9], 1], [[0.9, 2.2], 1], [[3.2, -1.2], 1], [[-1.4, 0.4], -1], [[-2.6, -1.4], -1], [[-0.2, -2.4], -1]], S = (p) => p[0] * u[0] + p[1] * u[1];
  if (k < 2) { border(g, F, [u[0], u[1], 0]); const grow = k ? 1 : during(t, 0.2, 0.6); if (grow > 0) g.arrow([200, 131], [200 + 60 * grow, 131 - 45 * grow], { c: 'green', w: 4 }); mid(g, 'u', 268, 74, { size: 18, c: 'green', o: k ? 1 : during(t, 0.5, 0.8) });
    if (k === 1) { const gmin = Math.min(...P.map(([p]) => Math.abs(S(p)))); P.forEach(([p]) => { const d = S(p), hot = Math.abs(Math.abs(d) - gmin) < 1e-9; g.line([[F.X(p[0]), F.Y(p[1])], [F.X(p[0] - d * u[0]), F.Y(p[1] - d * u[1])]], { c: hot ? 'yellow' : 'soft', w: hot ? 4 : 1.5, upto: during(t, 0, 0.4) }); }); const far = P.map((p) => p[0]).sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0]; g.line([[200, 131], [F.X(far[0]), F.Y(far[1])]], { c: 'red', w: 3, o: during(t, 0.5, 0.8) }); plate(g, 'R', (200 + F.X(far[0])) / 2, (131 + F.Y(far[1])) / 2, { size: 17, c: 'red', o: during(t, 0.6, 0.9) }); say(g, 'yellow: the gap γ', { o: during(t, 0.3, 0.5) }); }
    P.forEach(([p, s]) => sign(g, F, p, s, { o: k ? 1 : during(t, 0, 0.4) })); return; }
  if (k === 2 || k === 3) { if (k === 2) { let p = [40, 210]; g.line([[40, 210], [380, 210]], { c: 'green', w: 2 }); words(g, 'u', 370, 226, { size: 17, c: 'green' }); const V = [[62, -40], [48, 26], [70, -52], [44, 18], [66, -30]]; V.forEach((d, i) => { const o = step(t, i, 5), q = [p[0] + d[0], p[1] + d[1]]; if (o > 0) { g.arrow(p, [mix(p[0], q[0], o), mix(p[1], q[1], o)], { c: 'blue', w: 3 }); g.line([[p[0], 218], [mix(p[0], q[0], o), 218]], { c: i % 2 ? 'yellow' : 'pink', w: 5 }); g.line([q, [q[0], 210]], { c: 'faint', w: 1.5, dash: true, o }); } p = q; }); words(g, 'each at least γ', 40, 240, { size: 15, c: 'yellow' }); say(g, 'progress: γ for each mistake'); return; }
    const w = [150, 0], ang = mix(0.35, 1.05, Math.sin(t * Math.PI * 0.9)), x = [70 * -Math.sin(ang - 0.35), -70 * Math.cos(ang - 0.35)], O = [90, 200], E = [O[0] + w[0], O[1]], N = [E[0] + x[0], E[1] + x[1]]; g.arrow(O, E, { c: 'blue', w: 4 }); mid(g, 'w', 165, 218, { size: 18, c: 'blue' }); g.arrow(E, N, { c: 'yellow', w: 4 }); words(g, 'x', E[0] + 12, (E[1] + N[1]) / 2, { size: 18, c: 'yellow' }); g.arrow(O, N, { c: 'green', w: 4 }); mid(g, 'new w', (O[0] + N[0]) / 2 - 26, (O[1] + N[1]) / 2 - 14, { size: 16, c: 'green' }); g.line([[E[0], 40], [E[0], 200]], { c: 'faint', w: 2, dash: true }); say(g, 'at a mistake x leans back, never forward'); return; }
  if (k === 4) { const n = Math.min(9, Math.floor(t * 9.99)); words(g, 'squared length', 24, 28, { size: 15, c: 'red' }); upto(n).forEach((i) => g.rect(24 + i * 38, 44, 35, 26, { c: 'red', fill: 0.45, w: 1 })); upto(n).forEach((i) => mid(g, 'R²', 41 + i * 38, 57, { size: 14 })); words(g, 'so its length', 24, 104, { size: 15, c: 'red' }); const L = Math.sqrt(n) * 42; g.rect(24, 118, Math.max(1, L), L, { c: 'red', fill: 0.18, w: 2 }); if (n) words(g, `${n === 1 ? 'R' : `${n === 4 ? 2 : n === 9 ? 3 : `√${n}`} · R`}`, 36 + L, 118 + L / 2, { size: 17 }); return; }
  if (k === 5) { const q = 20 * t, G = SG(g, q, 1, 3.6); words(g, 'progress of w', 196, 40, { size: 15, c: 'green', o: during(t, 0.3, 0.5) }); words(g, 'length of w', 90, 88, { size: 15, c: 'red', o: during(t, 0.3, 0.5) }); if (t > 0.65) { g.line([[G.X(12.96), G.Y(12.96)], [G.X(12.96), G.B]], { c: 'yellow', w: 3, dash: true }); say(g, 'no further than here'); } return; }
  if (k === 6) { ['γk ≤ R√k', 'γ√k ≤ R', '√k ≤ R/γ', 'k ≤ (R/γ)²'].forEach((s, i) => mid(g, s, 200, 46 + i * 54, { size: 24, c: i === 3 ? 'yellow' : 'ink', o: step(t, i, 4) })); return; }
  const m = sq(5 / v.g), KK = Math.max(4, m * 1.4), G = frame(0, KK, 0, 5 * Math.sqrt(KK) * 1.45); SG(g, KK * t, v.g, 5, { F: G }); if (t > 0.72) g.line([[G.X(m), G.Y(v.g * m)], [G.X(m), G.B]], { c: 'yellow', w: 3, dash: true }); say(g, `at most ${Math.floor(m + 1e-9)} ${Math.floor(m + 1e-9) === 1 ? 'mistake' : 'mistakes'}`, { o: during(t, 0.7, 0.9) });
});

// ---------- The best groups on a line
const ROW = [3, 8, 9, 10, 14, 15], RX = (x) => 20 + x * 22, cost1 = (L) => total(L.map(sq)) - sq(total(L)) / L.length, cutCost = (i) => cost1(ROW.slice(0, i)) + cost1(ROW.slice(i));
const groups = (g, y, cuts, { o = 1, r = 8 } = {}) => { const e = [0, ...cuts, ROW.length], hue = ['blue', 'pink', 'green']; e.slice(1).forEach((b, j) => { const L = ROW.slice(e[j], b), m = total(L) / L.length; g.rect(RX(L[0]) - 13, y - 14, RX(L.at(-1)) - RX(L[0]) + 26, 28, { c: hue[j], fill: 0.15, w: 1.5, o }); L.forEach((x) => g.dot([RX(x), y], { c: hue[j], r, o })); g.line([[RX(m), y - 20], [RX(m), y + 20]], { c: hue[j], w: 3, o }); }); };
const cuts = lesson('The best groups on a line', [
  'k-means may get stuck. But if the points lie on a line, one can find the very best groups. Here are six points for two groups.',
  'There are $2^6 = 64$ ways to choose. But in the best one each point is with its nearer centre. So the border is halfway between the centres.',
  'So the groups can’t be mixed: all points left of the border belong together. Only the cut between two neighbours is open. That is 5 cases, not 64.',
  'What does a group cost? Its sum of squares, minus its sum squared and divided by its size. For 8, 9 and 10: $245 - 27^2/3 = 2$.',
  ['Try each cut. The widest gap is after 3, but the best cut is after 10: 29.5 instead of 38.8. A look at the gaps isn’t enough.', 4],
  'Now three groups. The last one begins somewhere. The points before it are to be put into two groups, as cheaply as possible.',
  'That is the smaller problem again. So first find the best two groups for the first 2, 3, 4 and 5 points, and write them down. Then try each last group.',
  'Move the cut yourself. The bars show what each group costs.',
], [slide('c', 'cut after point', 1, 5, 1)], (g, at, v) => {
  const k = now(at, 8), t = at(k), base = (y) => { g.line([[20, y], [384, y]], { c: 'soft', w: 1.5 }); };
  const nums = (y) => ROW.forEach((x) => mid(g, x, RX(x), y, { size: 14 }));
  if (k === 0) { base(120); ROW.forEach((x, i) => { const q = step(t, i, 6); g.dot([RX(x), 120], { c: 'blue', r: 8, o: q }); mid(g, x, RX(x), 146, { o: q }); }); return; }
  if (k === 1) { const c = [mix(5, 7.5, t), mix(12, 14.5, t)], b = (c[0] + c[1]) / 2; g.rect(20, 60, RX(b) - 20, 120, { c: 'blue', fill: 0.1, w: 0 }); g.rect(RX(b), 60, 384 - RX(b), 120, { c: 'pink', fill: 0.1, w: 0 }); base(120); g.line([[RX(b), 56], [RX(b), 184]], { c: 'yellow', w: 3 }); c.forEach((x, j) => { g.rect(RX(x) - 7, 84, 14, 14, { c: j ? 'pink' : 'blue', fill: 0.9, w: 1 }); }); ROW.forEach((x) => g.dot([RX(x), 120], { c: x < b ? 'blue' : 'pink', r: 8 })); nums(146); mid(g, 'squares: the centres', 200, 206, { c: 'soft' }); say(g, 'the border is halfway'); return; }
  if (k === 2) { base(120); ROW.forEach((x) => g.dot([RX(x), 120], { c: 'blue', r: 8 })); nums(146); ROW.slice(1).forEach((x, i) => { const m = (x + ROW[i]) / 2, o = step(t, i, 5); g.line([[RX(m), 80], [RX(m), 160]], { c: 'yellow', w: 2, dash: true, o }); }); say(g, '5 cuts', { o: during(t, 0.8, 1) }); return; }
  if (k === 3) { const L = [8, 9, 10], X = (x) => 40 + x * 20; g.line([[40, 70], [360, 70]], { c: 'soft', w: 1.5 }); L.forEach((x) => { g.dot([X(x), 70], { c: 'blue', r: 8 }); mid(g, x, X(x), 94); }); ['64 + 81 + 100 = 245', '8 + 9 + 10 = 27', '27² / 3 = 243', '245 − 243 = 2'].forEach((s, i) => mid(g, s, 200, 130 + i * 28, { size: 17, c: i === 3 ? 'yellow' : 'ink', bold: i === 3, o: step(t, i, 4) })); say(g, 'check: 1² + 0² + 1² = 2', { c: 'green', o: during(t, 0.85, 1) }); return; }
  if (k === 4 || k === 7) { const i = k === 7 ? Math.round(v.c) : Math.min(5, 1 + Math.floor(t * 4.999)); groups(g, 50, [i]); nums(86); const upTo = k === 7 ? 5 : i; upto(5).forEach((j) => { const J = cutCost(j + 1), on = j + 1 === i, o = j < upTo ? 1 : 0; words(g, `after ${ROW[j]}`, 24, 122 + j * 26, { size: 14, c: on ? 'yellow' : 'soft', o }); const a = cost1(ROW.slice(0, j + 1)), s = 2.4 * (k === 7 ? t : 1); g.rect(96, 113 + j * 26, Math.max(0.5, a * s), 18, { c: 'blue', fill: 0.5, w: 1, o }); g.rect(96 + a * s, 113 + j * 26, Math.max(0.5, (J - a) * s), 18, { c: 'pink', fill: 0.5, w: 1, o }); words(g, dp(J, 1), 104 + J * s, 122 + j * 26, { size: 14, c: on ? 'yellow' : 'ink', bold: on, o }); }); say(g, `${dp(cost1(ROW.slice(0, i)), 1)} + ${dp(cost1(ROW.slice(i)), 1)} = ${dp(cutCost(i), 1)}`, { c: i === 4 ? 'green' : 'yellow' }); return; }
  if (k === 5) { const e = 5 - Math.min(3, Math.floor(t * 3.999)), L = ROW.slice(e), F = ROW.slice(0, e); base(120); F.forEach((x) => g.dot([RX(x), 120], { c: 'soft', r: 8 })); L.forEach((x) => g.dot([RX(x), 120], { c: 'green', r: 8 })); g.rect(RX(L[0]) - 13, 104, RX(15) - RX(L[0]) + 26, 32, { c: 'green', fill: 0.15, w: 1.5 }); g.rect(RX(3) - 13, 104, RX(F.at(-1)) - RX(3) + 26, 32, { c: 'yellow', fill: 0.08, w: 1.5, dash: true }); nums(154); mid(g, 'two groups, at best', (RX(3) + RX(F.at(-1))) / 2, 84, { size: 15, c: 'yellow' }); mid(g, 'last', (RX(L[0]) + RX(15)) / 2, 184, { size: 15, c: 'green' }); say(g, 'the last group begins somewhere'); return; }
  const best2 = (n) => Math.min(...upto(n - 1).map((i) => cost1(ROW.slice(0, i + 1)) + cost1(ROW.slice(i + 1, n)))), all = [2, 3, 4, 5].map((n) => [n, best2(n), cost1(ROW.slice(n))]), low = Math.min(...all.map((x) => x[1] + x[2])); [['points', 60], ['two groups', 145], ['last group', 245], ['together', 340]].forEach(([s, x]) => mid(g, s, x, 40, { size: 14, c: 'soft' })); all.forEach(([n, a, b], i) => { const o = step(during(t, 0, 0.5), i, 4), q = step(during(t, 0.5, 1), i, 4), y = 74 + i * 38, hit = a + b === low; mid(g, `first ${n}`, 60, y, { size: 15, o }); mid(g, dp(a, 1), 145, y, { size: 17, c: 'yellow', o }); mid(g, dp(b, 1), 245, y, { size: 17, c: 'green', o: q }); mid(g, dp(a + b, 1), 340, y, { size: 17, bold: hit, c: hit ? 'yellow' : 'ink', o: q }); }); say(g, `best with three groups: ${dp(low, 1)}`, { o: during(t, 0.9, 1) });
});

// ---------- One step size for a steep and a flat direction
const EF = frame(-4.2, 4.2, -2.4, 2.4, [16, 384, 20, 230]), ring = (g, h, b) => g.line(upto(61).map((i) => { const a = (i * Math.PI) / 30; return [EF.X(Math.sqrt(h) * Math.cos(a)), EF.Y(Math.sqrt(h / b) * Math.sin(a))]; }), { c: 'soft', w: 1.5, o: 0.7 });
const slopeWalk = (g, b, eta, t, n = 12, c = 'yellow') => { [1, 4, 9, 14].filter((h) => h < 9.6 * b).forEach((h) => ring(g, h, b)); g.dot([EF.X(0), EF.Y(0)], { c: 'green', r: 5 }); const L = [[3.4, 1.5]]; upto(n).forEach(() => { const [x, y] = L.at(-1); L.push([x * (1 - 2 * eta), y * (1 - 2 * b * eta)]); }); const P = L.map(([x, y]) => [EF.X(x), EF.Y(clamp(y, -2.4, 2.4))]), q = t * n, m = Math.min(n, Math.floor(q)); g.line([...P.slice(0, m + 1), ...(m < n ? [[mix(P[m][0], P[m + 1][0], q - m), mix(P[m][1], P[m + 1][1], q - m)]] : [])], { c, w: 2.5 }); P.slice(0, m + 1).forEach((p) => g.dot(p, { c, r: 4 })); };
const HF = frame(0, 0.3, 0, 1.45, [40, 380, 24, 226]);
const oneStep = lesson('One step for steep and flat', [
  'A cost with two numbers: $x^2 + 4y^2$. Seen from above, each ring has the same cost. In y the valley is steep, in x it is flat.',
  'The slopes are $2x$ and $8y$. So one step multiplies x by $1 - 2\\eta$ and y by $1 - 8\\eta$. The same η, but two different factors.',
  'The steep direction sets the limit. At $\\eta = 1/4$ the factor of y is $-1$: y jumps to and fro for ever. Beyond that it runs away.',
  'So take a tiny η? Then y is soon done, but x hardly moves. The slower one of the two decides how long it takes.',
  'Plot how large both factors are. The upper line counts. It is lowest where they cross: $1 - 2\\eta = 8\\eta - 1$, so $\\eta = 0.2$. Both are 0.6 there.',
  'For $ax^2 + by^2$ with $a < b$, the best η is $1/(a + b)$, and the factor is $(b - a)/(b + a)$. For $b = 100a$ that is 0.98. Very slow.',
  'What helps is another unit for y. If both numbers in front are the same, the rings are circles, and one step leads straight to the bottom.',
  'Choose η. Where is the walk quickest?',
], [slide('e', 'step size', 0.02, 0.26, 0.2, 0.01, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 8), t = at(k), F2 = (e) => `x: ${dp(1 - 2 * e, 2)}   y: ${dp(1 - 8 * e, 2)}`;
  if (k === 0) { [1, 4, 9, 14].forEach((h, i) => { if (step(t, i, 4) > 0) ring(g, h, 4); }); g.dot([EF.X(0), EF.Y(0)], { c: 'green', r: 5 }); g.arrow([200, 125], [EF.X(3.4), 125], { c: 'blue', w: 3, o: during(t, 0.5, 0.8) }); g.arrow([200, 125], [200, EF.Y(1.9)], { c: 'pink', w: 3, o: during(t, 0.5, 0.8) }); plate(g, 'x: flat', EF.X(2.6), 143, { c: 'blue', size: 15, o: during(t, 0.6, 1) }); plate(g, 'y: steep', 238, EF.Y(1.5), { c: 'pink', size: 15, o: during(t, 0.6, 1) }); return; }
  if (k === 1) { slopeWalk(g, 4, 0.1, t, 4); say(g, `η = 0.1, factors  ${F2(0.1)}`); return; }
  if (k === 2) { slopeWalk(g, 4, 0.25, t, 10, 'red'); say(g, `η = 0.25, factors  ${F2(0.25)}`, { c: 'red' }); return; }
  if (k === 3) { slopeWalk(g, 4, 0.03, t, 12); say(g, `η = 0.03, factors  ${F2(0.03)}`); return; }
  if (k === 4) { axes(g, HF, 'η', 'size of the factor'); curve(g, HF, (e) => Math.abs(1 - 2 * e), { c: 'blue', w: 2.5 }); curve(g, HF, (e) => Math.abs(1 - 8 * e), { c: 'pink', w: 2.5 }); words(g, 'x', HF.X(0.285), HF.Y(0.52), { size: 17, c: 'blue' }); words(g, 'y', HF.X(0.05), HF.Y(0.42), { size: 17, c: 'pink' }); const e = mix(0.02, 0.2, t), h = Math.max(Math.abs(1 - 2 * e), Math.abs(1 - 8 * e)); g.line([[HF.X(e), HF.B], [HF.X(e), HF.Y(h)]], { c: 'yellow', w: 2, dash: true }); g.dot([HF.X(e), HF.Y(h)], { c: 'yellow', r: 7 }); say(g, `η = ${dp(e, 2)}: the slower factor is ${dp(h, 2)}`); return; }
  if (k === 5) { [2, 4, 10, 30, 100].forEach((q, i) => { const o = step(t, i, 5), f = (q - 1) / (q + 1); bar(g, `b = ${q}a`, 52 + i * 46, 280 * f * o, dp(f, 2), { t: 16, c: f > 0.9 ? 'red' : 'blue', o }); }); return; }
  if (k === 6) { const b = mix(4, 1, during(t, 0, 0.6)); slopeWalk(g, b, 1 / (1 + b), during(t, 0.6, 1), b < 1.01 ? 1 : 10); say(g, b < 1.01 ? 'one step' : 'another unit for y', { c: b < 1.01 ? 'green' : 'yellow' }); return; }
  slopeWalk(g, 4, v.e, t, 12, v.e >= 0.25 ? 'red' : 'yellow'); const h = Math.max(Math.abs(1 - 2 * v.e), Math.abs(1 - 8 * v.e)); say(g, h >= 1 ? `the factor of y is ${dp(1 - 8 * v.e, 2)}: it never settles` : `slower factor ${dp(h, 2)}: ${Math.ceil(Math.log(0.01) / Math.log(h))} steps to a hundredth`, { c: h >= 1 ? 'red' : h < 0.61 ? 'green' : 'yellow' });
});

export default { 36.8: cuts, 36.9: oneStep, 36.1: wrong, 36.2: rests, 36.3: strides, 36.4: valleys, 36.5: sampling, 36.6: mistakes, 36.7: squeeze };
