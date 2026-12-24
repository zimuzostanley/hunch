// Lessons for chapters 35 to 39 added in the third pass.
import { O, V, add, ap, area, by, clamp, dot, during, grab, grip, hud, len, mix, mm, n1, n2, note, ray, rot, slider, sub, through } from './lib.js';
import { during2, mulM, sheet, words } from './kit3.js';

const deg = (x) => `${x}°`, Q = (x) => String(Math.round(x * 100) / 100), sum = (a) => a.reduce((s, x) => s + x, 0), last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const tick = (o) => Math.min(1, Math.max(0, o));

export default {
  35.2: {
    title: 'A network as a table of differences', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Four points and four links. Give every link a direction, any you like, only to keep the bookkeeping straight.', move: 4 },
      { say: 'Write one row for each link: $-1$ where it starts, $+1$ where it ends. This is the incidence matrix $B$, links by points.', move: 5 },
      { say: 'Put a height on every point. Then $B\\vec x$ lists the climb along each link: end minus start.', move: 4 },
      { say: 'The nullspace of $B$: no climb anywhere means equal heights within each connected piece. So its dimension counts the pieces.', move: 5 },
      { say: 'Now form $B^{\\mathsf T}B$. On the diagonal, each point gets 1 for every link it has. Off it, $-1$ for every pair that is linked. That is the Laplacian $L$.', move: 5 },
      { say: 'So $\\vec x \\cdot L\\vec x = \\|B\\vec x\\|^2$, the sum of squared climbs. It is never negative, and so neither is any eigenvalue of $L$.' },
      { say: 'Change two heights. Turning a link round changes a sign in $B\\vec x$, but never the energy.' },
    ],
    controls: [slider('a', 'height of 1', -3, 3, 1, 2), slider('d', 'height of 4', -3, 3, 1, -1)],
    draw(g, at, v) {
      const end = at(6), P = [[50, 60], [150, 50], [150, 150], [50, 160]], E = [[0, 1], [1, 2], [2, 0], [2, 3]], flat = at(3) * (1 - at(4)), h0 = [1, 3, 0, 2], x = h0.map((h, i) => mix(mix(h, 1, flat), i === 0 ? v.a : i === 3 ? v.d : h, end)), B = E.map(([a, b]) => [0, 1, 2, 3].map((j) => (j === a ? -1 : j === b ? 1 : 0))), L = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => sum(B.map((r) => r[i] * r[j])))), cs = ['blue', 'pink', 'yellow', 'green'], now = at(1) > 0 && at(1) < 1 ? Math.floor(at(1) * 3.99) : -1;
      E.forEach(([a, b], i) => { const d = sub(P[b], P[a]), u = by(17 / len(d), d); g.arrow(add(P[a], u), sub(P[b], u), { c: cs[i], w: i === now ? 5 : 3, upto: during(at(0), i / 6, i / 6 + 0.4) }); }); P.forEach((p, i) => { g.node(String(i + 1), p, { r: 14, c: 'soft' }); g.text(Q(x[i]).replace('-', '−'), [p[0] + (i === 1 || i === 2 ? 27 : -30), p[1]], { size: 16, c: 'ink', o: at(2) }); });
      const o = Math.min(1, at(1) * 4); sheet(g, B, 214, 34, { w: 30, t: 30, size: 16, o, each: (i, j) => ({ c: cs[i], o: B[i][j] ? during(at(1), i / 4, i / 4 + 0.25) : 0.35 }) }); g.tex('B', [274, 18], { c: 'soft', o }); sheet(g, E.map(([a, b]) => [Math.round((x[b] - x[a]) * 10) / 10]), 346, 34, { w: 34, t: 30, size: 16, o: at(2), each: (i) => ({ c: cs[i] }) }); g.tex('B\\vec x', [363, 18], { c: 'soft', o: at(2) });
      const l = at(4); sheet(g, L, 214, 172, { w: 30, t: 26, size: 16, o: l, each: (i, j) => ({ c: i === j ? 'yellow' : L[i][j] ? 'ink' : 'soft', o: during(l, (i + j) / 9, (i + j + 3) / 9) }) }); g.tex('B^{\\mathsf T}B', [366, 226], { c: 'soft', size: 14, o: l }); const e = E.map(([a, b]) => (x[b] - x[a]) ** 2); g.tex(`\\|B\\vec x\\|^2 = ${e.map((q) => Q(q)).join(' + ')} = {${Q(sum(e))}}`, [10, 214], { align: 'left', size: 13, c: 'yellow', o: at(5) * (e.every((q) => Q(q).length < 3) ? 1 : 0) }); g.tex(`\\vec x \\cdot L\\vec x = {${Q(sum(e))}}`, [10, 246], { align: 'left', size: 15, o: at(5) });
    },
  },
  35.3: {
    title: 'Two traps, and the jump that fixes them', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'A surfer follows links between four pages for ever. The share of time on each page should rank it. But two things can go wrong.', move: 4 },
      { say: 'The first trap: a group with no way out. Pages C and D link only to each other, so in the end they hold everything, and A and B hold nothing.', move: 7 },
      { say: 'The second: C and D swap the crowd for ever if it starts on one side. The shares needn’t settle at all. That is an eigenvalue $-1$.', move: 6 },
      { say: 'The repair: at each step, with a small chance, forget the links and jump to any page at random. Now every page can be reached from every other.', move: 5 },
      { say: 'All entries of the matrix are positive, so there is just one steady state, and every start leads to it. That is Perron and Frobenius.', move: 6 },
      { say: 'The jump also sets the speed. With an 85% chance of following a link, every other eigenvalue is at most 0.85 in size, so the error shrinks at least that fast.' },
      { say: 'Set the chance of a jump and the number of steps. What does a jump every time do to the ranking?' },
    ],
    controls: [slider('p', 'chance of a jump', 0, 1, 0.05, 0.4, n2), slider('n', 'steps', 0, 30, 1, 12)],
    draw(g, at, v) {
      const end = at(6), P = [[80, 60], [200, 40], [90, 170], [210, 180]], LK = [[0, 1], [1, 0], [1, 2], [0, 2], [2, 3], [3, 2]], M = [[0, 0.5, 0, 0], [0.5, 0, 0, 0], [0.5, 0.5, 0, 1], [0, 0, 1, 0]], k = last(at, 7), p = end > 0 ? mix(0.15, v.p, end) : k >= 3 ? 0.15 : 0, G = M.map((r) => r.map((x) => (1 - p) * x + p / 4)), n = end > 0 ? v.n : [0, 16, 9, 4, 24, 24][k], t = end > 0 ? n * end : n * at(k), s0 = k === 2 ? [0, 0, 1, 0] : [0.5, 0.5, 0, 0]; let s = s0.map((x) => [x]); const st = [s]; for (let i = 0; i < 31; i++) { s = mulM(G, s); st.push(s); } const i = Math.min(30, Math.floor(t)), f = during(t - i, 0.2, 0.9), x = st[i].map((q, j) => mix(q[0], st[Math.min(31, i + 1)][j][0], f));
      LK.forEach(([a, b], q) => { const d = sub(P[b], P[a]), u = by(1 / len(d), d), w = by(6, [-u[1], u[0]]); g.arrow(add(add(P[a], by(24, u)), w), add(sub(P[b], by(24, u)), w), { c: 'blue', w: 2.5, upto: during(at(0), q / 9, q / 9 + 0.3), o: k === 1 && q > 3 ? 1 : 0.75 }); }); const j = p > 0 ? (k === 3 ? at(3) : 1) : 0; if (j > 0) for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) g.line([P[a], P[b]], { c: 'pink', w: 1.2, dash: true, o: 0.6 * j });
      P.forEach((q, a) => { g.circle(q, 21, { c: 'back', fill: 1, w: 0 }); g.circle(q, 21, { c: 'soft', w: 1.5 }); g.circle(q, 21 * Math.sqrt(x[a]), { c: 'yellow', w: 0, fill: 0.85 }); g.text('ABCD'[a], [q[0] + (a % 2 ? 32 : -32), q[1] - 12], { size: 15 }); g.rect(290, 50 + 44 * a, 90, 20, { c: 'faint', w: 1, fill: 0.2 }); g.rect(290, 50 + 44 * a, 90 * x[a], 20, { c: 'yellow', w: 0, fill: 0.85 }); g.text('ABCD'[a], [276, 60 + 44 * a], { size: 14 }); g.text(`${Math.round(100 * x[a])}%`, [386, 80 + 44 * a], { size: 12, align: 'right', c: 'soft' }); }); if (k === 1) g.circle([150, 175], 96, { c: 'red', w: 0, o: 0 });
      words(g, `step ${Math.floor(t)}`, 290, 26, { c: 'soft', o: at(1) }); words(g, k === 1 ? 'everything ends up in C and D' : k === 2 ? 'back and forth, never settling' : p > 0 ? `jump with chance ${n2(p)}` : '', 20, 262, { size: 15, c: k < 3 ? 'red' : 'pink', o: at(1) }); g.tex('|\\lambda_2| \\le 0.85', [290, 262], { align: 'left', c: 'yellow', o: during2(at, 5, 6) });
    },
  },
  36.2: {
    title: 'What a flat spot looks like up close', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'A landscape with height $f(x, y)$. Where the ground is level, the gradient is $\\vec 0$. But level ground may be a valley floor, a hilltop or a pass.', move: 4 },
      { say: 'Zoom in on such a point. The slopes are gone, so what remains is the curving: $f \\approx f(p) + \\frac12\\vec s \\cdot H\\vec s$.', move: 5 },
      { say: '$H$, the Hessian, holds the second derivatives. It is symmetric, because the order of differentiating doesn’t matter.', move: 3 },
      { say: 'So it has perpendicular eigenvectors, and along each the ground is a plain parabola: up if $\\lambda > 0$, down if $\\lambda < 0$.', move: 4 },
      { say: 'All eigenvalues positive: up in every direction, a minimum. All negative: a maximum. Mixed signs: a saddle.', move: 6 },
      { say: 'If an eigenvalue is 0, the zoomed picture is flat that way and says nothing. $x^4$ and $x^3$ both look flat, but only one has a minimum.' },
      { say: 'Set the two curvatures and the twist. For two variables, $\\det H > 0$ and $f_{xx} > 0$ means a minimum.' },
    ],
    controls: [slider('a', '$f_{xx}$', -2, 2, 0.1, 1, n1), slider('b', '$f_{xy}$', -2, 2, 0.1, 0.8, n1), slider('d', '$f_{yy}$', -2, 2, 0.1, -0.6, n1)],
    draw(g, at, v) {
      const end = at(6), H4 = at(4), base = [1.6, 0.4, 0.9], H = mix(H4 < 0.34 ? mix(base, [-1.6, -0.4, -0.9], during(H4, 0, 0.33)) : mix([-1.6, -0.4, -0.9], [1.5, 0.4, -1.2], during(H4, 0.45, 0.85)), [v.a, v.b, v.d], end), m = (H[0] + H[2]) / 2, r = Math.hypot((H[0] - H[2]) / 2, H[1]), l = [m + r, m - r], th = 0.5 * Math.atan2(2 * H[1], H[0] - H[2]), e = [[Math.cos(th), Math.sin(th)], [-Math.sin(th), Math.cos(th)]], z = 1 - at(1), f = (x, y) => 0.5 * (H[0] * x * x + 2 * H[1] * x * y + H[2] * y * y) + z * 0.22 * (x ** 3 - 1.5 * y ** 3 + x * x * y), S = (x, y) => [120 + 52 * (0.9 * x - 0.55 * y), 160 - 32 * f(x, y) - 20 * (0.5 * x + 0.8 * y)], A = Math.max(at(0), 0.02);
      for (let i = -4; i <= 4; i++) { const t = (i / 4) * 1.35, c = (p, q) => S(p * A, q * A); g.line(Array.from({ length: 25 }, (_, k) => c(-1.35 + (2.7 * k) / 24, t)), { c: 'blue', w: 1.6, o: 0.75 }); g.line(Array.from({ length: 25 }, (_, k) => c(t, -1.35 + (2.7 * k) / 24)), { c: 'blue', w: 1.6, o: 0.45 }); } e.forEach((u, i) => g.line(Array.from({ length: 25 }, (_, k) => { const t = -1.35 + (2.7 * k) / 24; return S(u[0] * t, u[1] * t); }), { c: l[i] > 0.02 ? 'green' : l[i] < -0.02 ? 'red' : 'soft', w: 4, o: at(3) })); g.dot(S(0, 0), { c: 'yellow', r: 6 });
      const kind = l[1] > 0.02 ? 'minimum' : l[0] < -0.02 ? 'maximum' : l[0] > 0.02 && l[1] < -0.02 ? 'saddle' : 'can’t tell'; g.tex(`H = \\begin{pmatrix}${n1(H[0])} & ${n1(H[1])}\\\\ ${n1(H[1])} & ${n1(H[2])}\\end{pmatrix}`, [242, 60], { align: 'left', size: 14, o: at(2) }); g.tex(`\\lambda = ${n1(l[0])},\\ ${n1(l[1])}`, [242, 106], { align: 'left', size: 15, o: at(3) }); g.text(kind, [242, 140], { align: 'left', size: 17, c: 'yellow', o: Math.max(at(4), 0) }); g.tex(`\\det H = {${n2(l[0] * l[1])}}`, [242, 172], { align: 'left', size: 15, c: 'soft', o: end });
      const q = during2(at, 5, 6); g.panel([256, 170, 60, 80], [-1.2, 1.2, -1.2, 1.2], () => { g.axes({ step: 0, o: 0.5 * q }); g.plot((x) => x ** 4, -1.05, 1.05, { c: 'green', w: 2.5, o: q }); }); g.panel([326, 170, 60, 80], [-1.2, 1.2, -1.2, 1.2], () => { g.axes({ step: 0, o: 0.5 * q }); g.plot((x) => x ** 3, -1.05, 1.05, { c: 'red', w: 2.5, o: q }); }); hud(g); g.tex('x^4', [286, 262], { c: 'green', size: 14, o: q }); g.tex('x^3', [356, 262], { c: 'red', size: 14, o: q });
    },
  },
  36.3: {
    title: 'Why a bowl has only one bottom', view: [-3.2, 3.2, -1, 3.8],
    beats: [
      { say: 'A curve is convex if every straight line between two of its points runs above it, or on it.', move: 4 },
      { say: 'Suppose such a curve had two separate low points, with a hump between them. Then the line between them would run below the hump.', move: 5 },
      { say: 'That can’t be. So in a convex landscape, wherever the ground is level you have reached the lowest height there is.', move: 5 },
      { say: 'How to check it? Look at curvature: a second derivative that is never negative means the slope only ever grows, so the curve can’t bend over.', move: 5 },
      { say: 'In more dimensions, cut along any line. The curvature there is $\\vec u \\cdot H\\vec u$. Never negative, for any $\\vec u$, means $H$ is positive semidefinite everywhere.' },
      { say: 'So $\\frac12\\vec x \\cdot A\\vec x - \\vec b \\cdot \\vec x$ with $A$ positive definite has exactly one minimum, at $A\\vec x = \\vec b$. That is why least squares never gets stuck.', move: 4 },
      { say: 'Bend the curve and move the two ends. When does the line dip below?' },
    ],
    controls: [slider('h', 'hump', 0, 2, 0.05, 1.3, n2), slider('a', 'left end', -2, -0.2, 0.1, -1.2, n1), slider('b', 'right end', 0.2, 2, 0.1, 1.5, n1)],
    draw(g, at, v) {
      const end = at(6), hump = mix(during(at(1), 0, 0.6) * (1 - at(2)), v.h / 1.2, end), f = (x) => mix(0.42 * x * x + 0.35, 0.32 * (x * x - 2.4) ** 2 / 1.6 + 0.15, Math.min(hump, 1.67)) + 0.1 * x * (1 - end), A = [mix(mix(-1.9, -1.55, at(1) * (1 - at(2))), v.a, end), 0], B = [mix(mix(1.6, 1.5, at(1) * (1 - at(2))), v.b, end), 0]; A[1] = f(A[0]); B[1] = f(B[0]); const cut = (x) => (f(x) > 3.7 ? NaN : f(x)); let low = false; for (let i = 1; i < 40; i++) { const t = i / 40; if (mix(A[1], B[1], t) < f(mix(A[0], B[0], t)) - 0.005) low = true; }
      g.axes({ step: 0, o: 0.5, x: [-3, 3], y: [-0.7, 3.7] }); if (low) g.poly([...Array.from({ length: 41 }, (_, i) => { const x = mix(A[0], B[0], i / 40), l = mix(A[1], B[1], i / 40); return [x, Math.max(f(x), l)]; }), B, A], { c: 'red', fill: 0.35, w: 0 }); g.plot(cut, -3, 3, { c: 'blue', w: 3.5 }); g.line([A, B], { c: low ? 'red' : 'yellow', w: 3, upto: at(0) }); g.dot(A, { c: 'yellow', r: 6, o: at(0) }); g.dot(B, { c: 'yellow', r: 6, o: at(0) });
      const s = at(3) * (1 - at(4)); if (s > 0) { const x = mix(-2.4, 2.2, at(3)), k = 0.84 * x + 0.1; g.line([[x - 0.8, f(x) - 0.8 * k], [x + 0.8, f(x) + 0.8 * k]], { c: 'green', w: 3.5, o: s }); g.dot([x, f(x)], { c: 'green', r: 5, o: s }); note(g, `\\text{slope } {${n1(k)}}`, 14, 280, 80, { c: 'green', o: s }); } g.view([-3.2, 3.2, -1, 3.8]); const x0 = -0.119; g.dot([x0, f(x0)], { c: 'pink', r: 7, o: Math.max(at(2) * (1 - at(3)), at(5) * (1 - end)) }); note(g, '\\vec u \\cdot H\\vec u \\ge 0', 272, 34, 100, { align: 'center', c: 'yellow', o: during2(at, 4, 6) }); note(g, low ? '\\text{not convex}' : '\\text{line above the curve}', 200, 284, 170, { align: 'center', c: low ? 'red' : 'yellow', o: at(1) });
    },
  },
  36.4: {
    title: 'A bound from below: duality', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Minimise $f(x) = x^2$ with the rule $x \\ge 1$. The answer is plainly 1, at the wall. How could you prove that nothing does better?', move: 4 },
      { say: 'Replace the wall by a price: $L(x, \\mu) = x^2 + \\mu(1 - x)$. Allowed points get a discount, so on them this curve lies below $f$.', move: 5 },
      { say: 'Now drop the rule and find the lowest point of the priced curve. Its height $g(\\mu) = \\mu - \\frac{\\mu^2}4$ can’t be above the true answer.', move: 4 },
      { say: 'That holds for every price $\\mu \\ge 0$. So each price gives a lower bound. The best of them, the highest, is the dual problem.', move: 6 },
      { say: 'Here $\\mu = 2$ gives $g = 1$, exactly the answer. No gap: the bound proves the optimum. And 2 is the slope of $f$ at the wall, the pressure on it.' },
      { say: 'When is there no gap? For convex problems it is enough that some point obeys the rules with room to spare. That is Slater’s condition.' },
      { say: 'Without it, the gap may stay or no best price may exist: for $x$ with the rule $x^2 \\le 0$ no price reaches the bound. Move the wall and set the price.' },
    ],
    controls: [slider('m', 'price', 0, 5, 0.05, 1.2, n2), slider('w', 'wall', 0.2, 1.8, 0.05, 1.3, n2)],
    draw(g, at, v) {
      const end = at(6), w = mix(1, v.w, end), mu = mix(mix(1.2 * at(1), 3.6, during(at(3), 0, 0.5)) - 1.6 * during(at(3), 0.55, 1), v.m, end), f = (x) => x * x, L = (x) => x * x + mu * (w - x), G = (m) => m * w - (m * m) / 4;
      g.panel([10, 14, 230, 262], [-1.3, 2.5, -1.4, 4], () => { g.rect(-1.3, -1.4, 1.3 + w, 5.4, { c: 'red', w: 0, fill: 0.13, o: at(0) }); g.axes({ step: 1, o: 0.6 }); g.plot(f, -1.3, 2.5, { c: 'blue', w: 3, upto: at(0) }); g.line([[w, -1.4], [w, 4]], { c: 'red', w: 2.5, o: at(0) }); g.line([[w - 0.7, w * w - 1.4 * w], [w + 0.7, w * w + 1.4 * w]], { c: 'green', w: 3, upto: at(4), o: during2(at, 4, 5) }); g.dot([w, w * w], { c: 'blue', r: 6, o: at(0) }); g.plot(L, -1.3, 2.5, { c: 'yellow', w: 3, o: at(1) }); g.line([[-1.3, G(mu)], [2.5, G(mu)]], { c: 'yellow', w: 1.5, dash: true, o: at(2) }); g.dot([mu / 2, G(mu)], { c: 'yellow', r: 6, o: at(2) }); });
      g.panel([262, 60, 128, 150], [-0.3, 5, -1.4, 3.6], () => { const o = at(3); g.axes({ step: 0, o: 0.6 * o }); g.line([[0, w * w], [5, w * w]], { c: 'blue', w: 1.5, dash: true, o }); g.plot(G, 0, 5, { c: 'yellow', w: 3, upto: Math.max(at(3), 0) }); g.dot([mu, G(mu)], { c: 'yellow', r: 6, o }); }); hud(g); g.text('bound for each price', [326, 48], { size: 12, c: 'soft', o: at(3) }); g.tex(`g(${n2(mu)}) = {${n2(G(mu))}}`, [262, 234], { align: 'left', size: 15, c: 'yellow', o: at(2) }); g.tex(`\\text{best allowed } {${n2(w * w)}}`, [262, 260], { align: 'left', size: 15, c: 'blue', o: at(2) }); g.text('room to spare: x = 2', [262, 284], { align: 'left', size: 12, c: 'green', o: during2(at, 5, 6) });
    },
  },
  37.2: {
    title: 'A group that acts through matrices', view: V,
    beats: [
      { say: 'A triangle can be turned by $120^\\circ$ or $240^\\circ$, or flipped, and it looks the same. With doing nothing, that makes six moves: a group.', move: 6 },
      { say: 'Lay it on a grid with its centre at the origin. Now each move is a matrix. Call the matrix of a move $\\rho(m)$.', move: 4 },
      { say: 'One move after another is again one of the six. Do $g$, then $h$: the matrix is the product $\\rho(hg) = \\rho(h)\\rho(g)$. That rule is what makes $\\rho$ a representation.', move: 7 },
      { say: 'So questions about the group become questions about matrices, and those we can answer. A turn has determinant 1, a flip $-1$: this alone is a representation, by numbers.', move: 3 },
      { say: 'Order matters. Turn then flip is not flip then turn, and the matrices know: $\\rho(g)\\rho(h) \\ne \\rho(h)\\rho(g)$.', move: 6 },
      { say: 'No line stays put under all six moves, so this action can’t be cut into smaller pieces. Such pieces, the irreducible ones, are the atoms: every other action is built from them.' },
      { say: 'Choose two moves and follow the dot. The third triangle is the product.' },
    ],
    controls: [slider('g', 'first move', 0, 5, 1, 1), slider('h', 'second move', 0, 5, 1, 4)],
    draw(g, at, v) {
      const end = at(6), R = (k) => rot(120 * k), F = (t) => [Math.cos((2 * t * Math.PI) / 180), Math.sin((2 * t * Math.PI) / 180), Math.sin((2 * t * Math.PI) / 180), -Math.cos((2 * t * Math.PI) / 180)], M = [R(0), R(1), R(2), F(90), F(210), F(330)], nm = ['stay', 'turn 120°', 'turn 240°', 'flip 90°', 'flip 30°', 'flip 150°'], T = [90, 210, 330].map((t) => ray(t, 1)), cs = ['yellow', 'green', 'pink'], tri = (c, s, m, o) => { const p = T.map((q) => add(c, by(s, ap(m, q)))); g.poly(p, { c: 'soft', w: 2, fill: 0.12, o }); p.forEach((q, i) => g.dot(q, { c: cs[i], r: 6, o })); }, part = (a, s) => (a === 0 ? M[0] : a < 3 ? rot(120 * a * s) : mix(M[0], M[a], s)), k = last(at, 7), i0 = [1, 0, 0, 1];
      if (k < 2 || k === 3 || k === 5) { const s = k === 0 ? at(0) : 0, m = k === 0 ? (s < 0.5 ? rot(120 * during(s, 0, 0.45)) : mm(part(3, during(s, 0.55, 1)), rot(120))) : i0; g.grid(undefined, { c: 'faint', o: 0.7 * at(1) }); tri(O, 2.3, m, 1); if (k === 3) { for (const t of [90, 210, 330]) g.line([ray(t + 180, 2.6), ray(t, 2.9)], { c: 'blue', w: 1.5, dash: true, o: at(3) }); } if (k === 5) through(g, O, ray(360 * at(5) + 15), { c: 'red', w: 2.5 }); }
      else { const a = k === 4 ? 1 : k === 2 ? 1 : v.g, b = k === 4 ? 3 : k === 2 ? 4 : v.h, s = at(k), y = k === 4 ? 1.2 : 0, one = (A, B, yy) => { const c = [[-3.5, yy], [0, yy], [3.5, yy]], q = 0.95; tri(c[0], q, i0, 1); g.arrow([-2.4, yy], [-1.15, yy], { c: 'soft', w: 3, o: during(s, 0, 0.2) }); tri(c[1], q, part(A, during(s, 0.1, 0.45)), during(s, 0, 0.2)); g.arrow([1.15, yy], [2.4, yy], { c: 'soft', w: 3, o: during(s, 0.45, 0.6) }); tri(c[2], q, mm(part(B, during(s, 0.55, 0.95)), M[A]), during(s, 0.45, 0.6)); g.text(nm[A], [-1.75, yy], { dy: -14, size: 12, o: during(s, 0, 0.2) }); g.text(nm[B], [1.75, yy], { dy: -14, size: 12, o: during(s, 0.45, 0.6) }); }; one(a, b, y); if (k === 4) one(b, a, -1.8); const P = mm(M[b], M[a]), w = M.findIndex((m) => m.every((x, i) => Math.abs(x - P[i]) < 1e-6)); if (k !== 4) { words(g, `together: ${nm[w]}`, 200, 236, { align: 'center', size: 15, c: 'yellow', o: during(s, 0.9, 1) }); } }
      const mt = (m) => `\\begin{pmatrix}${m.map((x) => n2(x).replace('0.00', '0').replace('1.00', '1').replace('0.50', '0.5')).map((x, i) => x + (i === 1 ? '\\\\' : i % 2 ? '' : '&')).join(' ')}\\end{pmatrix}`; note(g, `\\rho(\\text{turn}) = ${mt(M[1])}`, 14, 30, 195, { t: 44, size: 14, o: at(1) * (k === 1 ? 1 : 0) }); note(g, `\\rho(\\text{flip}) = ${mt(M[3])}`, 250, 30, 150, { t: 44, size: 14, o: at(1) * (k === 1 ? 1 : 0) }); if (k === 2 || k === 6) note(g, '\\rho(hg) = \\rho(h)\\rho(g)', 200, 30, 170, { align: 'center', c: 'yellow', o: at(2) }); if (k === 3) note(g, '\\det: \\text{ turns } 1,\\ \\text{flips } {-1}', 200, 24, 210, { align: 'center', c: 'yellow', o: at(3) });
    },
  },
  37.3: {
    title: 'The tensor product is a table of products', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Two vectors, one with 2 entries, one with 3. Multiply every entry of the first by every entry of the second.', move: 5 },
      { say: 'The table of all products is $\\vec u \\otimes \\vec v$. It lives in a space with $2 \\times 3 = 6$ dimensions: the sizes multiply, they don’t add.', move: 3 },
      { say: 'Every such table has rank 1. But the space holds all tables, also those of rank 2. They are sums of products and not one product.', move: 5 },
      { say: 'In physics such a table is a pair of entangled particles: no separate state for each one can describe it. The test: in a single product $2 \\cdot 6$ would equal $5 \\cdot 4$.', move: 3 },
      { say: 'Matrices do it too. $A \\otimes B$ puts a copy of $B$ in every place of $A$, scaled by that entry. It acts on each side alone: $(A \\otimes B)(\\vec u \\otimes \\vec v) = A\\vec u \\otimes B\\vec v$.', move: 6 },
      { say: 'And here is the trouble: 50 particles with 2 states each need $2^{50}$ numbers, about a million billion. That is why quantum computers are hard to imitate.' },
      { say: 'Change the entries. When does the table lose a row?' },
    ],
    controls: [slider('a', 'first of u', -3, 3, 1, 1), slider('b', 'second of u', -3, 3, 1, -2)],
    draw(g, at, v) {
      const end = at(6), u = [mix(2, v.a, end), mix(3, v.b, end)], w = [1, 2, 4], X = 110, Y = 80, W = 48, T = 42, e = during2(at, 2, 4) * (1 - at(4)), k = at(4) * (1 - end), main = 1 - k, extra = [[0, 1, 0], [1, 0, 1]];
      if (main > 0) { u.forEach((x, i) => { g.rect(X - 56, Y + i * T + 2, 40, T - 4, { c: 'green', w: 1.5, fill: 0.2, o: main }); g.text(Q(x).replace('-', '−'), [X - 36, Y + i * T + T / 2], { size: 18, o: main }); }); w.forEach((x, j) => { g.rect(X + j * W + 2, Y - 50, W - 4, 36, { c: 'pink', w: 1.5, fill: 0.2, o: main }); g.text(String(x), [X + j * W + W / 2, Y - 32], { size: 18, o: main }); }); u.forEach((x, i) => w.forEach((y, j) => { const o = during(at(0), (i * 3 + j) / 8, (i * 3 + j + 2) / 8) * main; g.rect(X + j * W + 2, Y + i * T + 2, W - 4, T - 4, { c: 'yellow', w: 1.5, fill: 0.18, o }); g.text(Q(x * y + e * extra[i][j]).replace('-', '−'), [X + j * W + W / 2, Y + i * T + T / 2], { size: 18, c: e * extra[i][j] > 0.01 ? 'red' : 'ink', o }); })); }
      g.tex('\\vec u', [X - 36, Y - 32], { c: 'green', o: main }); g.tex('2 \\times 3 = 6', [320, 110], { c: 'yellow', o: at(1) * main * (1 - end) }); g.tex('2 \\cdot 6 \\ne 5 \\cdot 4', [320, 150], { c: 'red', o: during2(at, 3, 4) }); const zero = u.some((x) => Math.abs(x) < 0.05); g.text(e > 0.3 ? 'rank 2: not one product' : zero ? 'a row of zeros' : 'every row a multiple of v: rank 1', [X - 56, 200], { align: 'left', size: 15, c: e > 0.3 ? 'red' : 'ink', o: at(2) * main * (e > 0.3 || end > 0 ? 1 : 0) });
      if (k > 0) { const A = [[1, 2], [3, 0]], B = [[1, 1], [0, 2]], KR = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => A[i >> 1][j >> 1] * B[i % 2][j % 2])), cs = [['green', 'pink'], ['blue', 'soft']]; sheet(g, A, 24, 70, { w: 34, t: 34, size: 18, o: k, each: (i, j) => ({ fill: cs[i][j], deep: 0.35 }) }); hud(g); g.tex('\\otimes', [106, 104], { o: k }); sheet(g, B, 124, 70, { w: 34, t: 34, size: 18, o: k }); g.tex('=', [208, 104], { o: k }); sheet(g, KR, 230, 36, { w: 38, t: 34, size: 18, o: k, each: (i, j) => ({ fill: cs[i >> 1][j >> 1], deep: 0.35, o: during(at(4), ((i >> 1) * 2 + (j >> 1)) / 6, ((i >> 1) * 2 + (j >> 1) + 2) / 6) }) }); g.tex('2^{50} \\approx 1.1 \\times 10^{15}', [200, 240], { size: 20, c: 'red', o: at(5) * k }); }
    },
  },
  37.4: {
    title: 'Why infinite dimensions need completeness', view: [-0.15, 1.2, -0.25, 1.35], stretch: true,
    beats: [
      { say: 'Continuous functions on an interval, with the size of $f - g$ measured by $\\int(f - g)^2$. Here is one that climbs from 0 to 1 in the middle.', move: 3 },
      { say: 'Make the climb steeper, again and again. The functions get closer and closer to one another: the area between them shrinks to 0.', move: 6 },
      { say: 'So they are heading somewhere. But the only possible goal jumps from 0 to 1, and that is not a continuous function. The space has a hole there.', move: 4 },
      { say: 'It is the same with fractions: 1.4, 1.41, 1.414 close in on $\\sqrt2$, which isn’t a fraction. The repair is to add all such goals.' },
      { say: 'A space with a dot product and no holes is a Hilbert space. In finite dimensions that comes for free. Here it has to be asked for.' },
      { say: 'Why it matters: a Fourier series is an endless sum. The nearest point of a subspace is found as a limit. Without completeness, that point might not exist.', move: 5 },
      { say: 'Set two steepnesses. How close together are two very steep ones?' },
    ],
    controls: [slider('a', 'first', 1, 40, 1, 4), slider('b', 'second', 1, 40, 1, 12)],
    draw(g, at, v) {
      const end = at(6), F = (n) => (x) => clamp(0.5 + n * (x - 0.5)), n = mix(1.5 * 20 ** at(1), v.a, end), m = mix(1.5 * 20 ** Math.min(1, at(1) * 1.15), v.b, end), f = F(n), h = F(m); let d = 0; for (let i = 0; i < 400; i++) { const x = (i + 0.5) / 400; d += (f(x) - h(x)) ** 2 / 400; }
      g.axes({ step: 0, o: 0.6, x: [0, 1.15], y: [-0.15, 1.3] }); const s4 = during2(at, 5, 6); g.area(f, 0, 1, { c: 'red', base: h, fill: 0.5, o: Math.max(at(1) * (1 - at(2)), end) }); if (end === 0) for (const q of [1.5, 3, 6, 12]) if (n > q * 1.05) g.plot(F(q), 0, 1, { c: 'blue', w: 1.5, o: 0.35 * (1 - s4) }); g.plot(f, 0, 1, { c: 'blue', w: 3.5, upto: at(0), o: 1 - 0.8 * s4 }); g.plot(h, 0, 1, { c: 'pink', w: 2.5, o: end }); const j = at(2) * (1 - end); g.line([[0, 0], [0.5, 0]], { c: 'yellow', w: 4, o: j }); g.line([[0.5, 1], [1, 1]], { c: 'yellow', w: 4, o: j }); g.dot([0.5, 0], { c: 'yellow', r: 5, ring: true, o: j }); g.dot([0.5, 1], { c: 'yellow', r: 5, o: j });
      if (s4 > 0) { const K = Math.round(1 + 14 * at(5)); g.plot((x) => { let y = 0.5; for (let i = 1; i <= K; i += 2) y -= (2 / (i * Math.PI)) * Math.sin(2 * Math.PI * i * x); return y; }, 0, 1, { c: 'green', w: 2.5, o: s4, n: 300 }); } note(g, `\\int(f - g)^2 = {${d.toFixed(4)}}`, 386, 24, 170, { align: 'right', c: 'red', o: Math.max(at(1) * (1 - at(2)), end) }); note(g, '1.4,\\ 1.41,\\ 1.414,\\ \\ldots \\to \\sqrt2', 386, 24, 210, { align: 'right', c: 'yellow', o: during2(at, 3, 5) }); note(g, '\\text{dot product} + \\text{no holes}', 386, 286, 220, { align: 'right', o: during2(at, 4, 5) });
    },
  },
  37.5: {
    title: 'Three rules that leave only one determinant', view: V,
    beats: [
      { say: 'Forget formulas. Ask only what a signed area $D(\\vec u, \\vec v)$ ought to do. Rule 1: it is linear in each side. Double a side, double the area.', move: 6 },
      { say: 'Rule 2: two equal sides give 0, because there is no area. Rule 3: the unit square has area 1.', move: 4 },
      { say: 'Rules 1 and 2 already force the sign: $0 = D(\\vec u + \\vec v, \\vec u + \\vec v) = D(\\vec u, \\vec v) + D(\\vec v, \\vec u)$. So a swap changes the sign. That is “alternating”.', move: 4 },
      { say: 'Now expand. With $\\vec u = (a, c)$ and $\\vec v = (b, d)$ split into steps along the axes, linearity gives four terms.', move: 5 },
      { say: 'Two of them have equal sides and vanish. What is left is $ad\\,D(\\vec e_1, \\vec e_2) + cb\\,D(\\vec e_2, \\vec e_1) = ad - bc$. There was no choice anywhere.', move: 5 },
      { say: 'In $n$ dimensions the same expansion leaves one term for each way to use every axis once: the permutations, each with its sign. So the determinant is the only such rule.', move: 3 },
      { say: 'Drag the two sides. The four pieces always add up to the area.' },
    ],
    state: { u: [2.6, 0.8], v: [0.9, 2.2] }, drag: [grab('u', [-3, 3, -2.4, 2.4]), grab('v', [-3, 3, -2.4, 2.4])],
    draw(g, at, v) {
      const end = at(6), ug = 1 + 0.6 * Math.sin(Math.PI * at(0)), eq = Math.sin(Math.PI * at(1)), sw = Math.sin(Math.PI * at(2)), u = by(ug, v.u), w0 = mix(v.v, v.u, eq), w = w0, d = area(u, w); void sw;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.poly([O, u, add(u, w), w], { c: d < 0 ? 'red' : 'yellow', fill: 0.25, w: 1.5, o: 1 - 0.5 * at(3) }); const s = at(3); if (s > 0) { g.line([O, [u[0], 0], u], { c: 'green', w: 2.5, dash: true, upto: s }); g.line([O, [w[0], 0], w], { c: 'pink', w: 2.5, dash: true, upto: s }); } g.arrow(O, u, { c: 'green', w: 5, upto: at(0) > 0 ? 1 : 0.99 }); g.arrow(O, w, { c: 'pink', w: 5 }); if (at(2) > 0 && at(3) === 0) g.arrow(O, add(u, w), { c: 'ink', w: 3, upto: at(2) });
      grip(g, u, end, 'green'); grip(g, w, end, 'pink'); note(g, `D = {${n2(Math.abs(d) < 0.005 ? 0 : d)}}`, 14, 24, 90, { c: d < 0 ? 'red' : 'yellow', o: 1 }); note(g, 'D(\\vec v, \\vec u) = -D(\\vec u, \\vec v)', 386, 276, 170, { align: 'right', o: during2(at, 2, 3) });
      note(g, '\\det A = \\sum_\\sigma \\operatorname{sgn}(\\sigma)\\,a_{1\\sigma(1)} \\cdots a_{n\\sigma(n)}', 386, 176, 170, { align: 'right', t: 40, size: 14, c: 'yellow', o: during2(at, 5, 6) });
      const T = [[`${n1(u[0])} \\cdot ${n1(w[0])}`, '(\\vec e_1, \\vec e_1)', 0], [`${n1(u[0])} \\cdot ${n1(w[1])}`, '(\\vec e_1, \\vec e_2)', 1], [`${n1(u[1])} \\cdot ${n1(w[0])}`, '(\\vec e_2, \\vec e_1)', -1], [`${n1(u[1])} \\cdot ${n1(w[1])}`, '(\\vec e_2, \\vec e_2)', 0]]; T.forEach(([a, b, k], i) => note(g, `${a}\\,D${b}${at(4) > 0.5 ? ` = ${k === 0 ? '0' : n2(k * [0, u[0] * w[1], u[1] * w[0]][i])}` : ''}`, 14, 206 + 24 * i, 200, { size: 14, c: k ? (k > 0 ? 'ink' : 'red') : 'soft', o: during(s, i / 6, i / 6 + 0.4) * (k ? 1 : 1 - 0.5 * at(4)) }));
    },
  },
  38.2: {
    title: 'Sets: and, or, not', view: [-4.6, 4.6, -3.3, 3.6],
    beats: [
      { say: 'A set is a collection with a clear answer to one question: is this in it, or not? Twelve numbers, and two sets among them.', move: 4 },
      { say: 'The intersection $A \\cap B$ holds what is in both: here, the multiples of 2 and of 3. Think “and”.', move: 3 },
      { say: 'The union $A \\cup B$ holds what is in at least one. Think “or”, and note that both is allowed.', move: 3 },
      { say: 'To count a union, add the sizes and take away what you counted twice: $|A \\cup B| = |A| + |B| - |A \\cap B|$. Here $6 + 4 - 2 = 8$.', move: 5 },
      { say: 'The complement of $A$ is everything else. And here is a rule worth seeing: outside of both means not in $A$ and not in $B$. So “not (A or B)” is “not A and not B”.', move: 5 },
      { say: '$A \\subseteq B$ means every member of $A$ is in $B$. To show two sets equal, show both inclusions. That is how most proofs about subspaces go.', move: 4 },
      { say: 'Choose the two multiples. When is one set inside the other?' },
    ],
    controls: [slider('a', 'multiples of', 1, 6, 1, 2), slider('b', 'and of', 1, 6, 1, 4)],
    draw(g, at, v) {
      const end = at(6), a = end > 0.5 ? v.a : 2, b = end > 0.5 ? v.b : 3, k = last(at, 7), pos = (n) => { const A = n % a === 0, B = n % b === 0, all = Array.from({ length: 12 }, (_, i) => i + 1), same = all.filter((m) => (m % a === 0) === A && (m % b === 0) === B), i = same.indexOf(n), C = A && B ? [0, 0] : A ? [-2.05, 0] : B ? [2.05, 0] : null, r = same.length; if (!C) return [-3.9 + (7.8 * i) / Math.max(r - 1, 1), -2.8]; return r === 1 ? C : add(C, A && B ? [r > 3 && i % 2 ? 0.35 : r > 3 ? -0.35 : 0, 1.1 - (2.2 * i) / (r - 1)] : ray((360 * i) / r + 20, Math.min(0.75, 0.3 * r))); };
      const cA = [-1.05, 0], cB = [1.05, 0], R = 2.05, lens = (o, c) => { const h = Math.sqrt(R * R - 1.05 * 1.05), pts = []; const t = (Math.atan2(h, 1.05) * 180) / Math.PI; for (let i = 0; i <= 30; i++) pts.push(add(cA, ray(-t + (2 * t * i) / 30, R))); for (let i = 0; i <= 30; i++) pts.push(add(cB, ray(180 - t + (2 * t * i) / 30, R))); g.poly(pts, { c, w: 0, fill: 0.5, o }); }; if (k === 4) g.rect(-4.5, -3.2, 9, 6.7, { c: 'green', w: 0, fill: 0.3, o: at(4) }); if (k === 4) for (const c of [cA, cB]) g.circle(c, R, { c: 'back', w: 0, fill: 1, o: at(4) }); g.circle(cA, R, { c: 'blue', w: 2.5, fill: k === 2 ? 0.1 + 0.4 * at(2) : k === 3 ? 0.35 * during(at(3), 0, 0.3) : 0.1, o: at(0) }); g.circle(cB, R, { c: 'pink', w: 2.5, fill: k === 2 ? 0.1 + 0.4 * at(2) : k === 3 ? 0.35 * during(at(3), 0.3, 0.6) : 0.1, o: at(0) }); if (k === 1) lens(at(1), 'yellow'); if (k === 3) lens(during(at(3), 0.6, 1), 'red');
      if (k === 5) lens(0.5 + 0.5 * Math.sin(Math.PI * at(5)), 'blue'); for (let n = 1; n <= 12; n++) g.text(String(n), pos(n), { size: 16, o: during(at(0), n / 16, n / 16 + 0.2) }); g.text(`A: multiples of ${a}`, [-2.7, 2.55], { size: 14, c: 'blue', o: at(0) }); g.text(`B: multiples of ${b}`, [2.7, 2.55], { size: 14, c: 'pink', o: at(0) }); const n = (f) => Array.from({ length: 12 }, (_, i) => i + 1).filter(f).length, A = n((x) => x % a === 0), B = n((x) => x % b === 0), I = n((x) => x % a === 0 && x % b === 0); const msg = ['', 'A \\cap B', 'A \\cup B', '6 + 4 - 2 = 8', '\\text{outside both}', '\\{6, 12\\} \\subseteq A', `${A} + ${B} - ${I} = ${A + B - I}`][k]; if (msg) note(g, msg, 200, 20, 130, { align: 'center', c: k === 1 ? 'yellow' : k === 3 ? 'red' : k === 4 ? 'green' : 'ink', o: at(k) }); if (end > 0.5 && (I === A || I === B)) note(g, `\\text{${I === A && I === B ? 'A and B are equal' : I === A ? 'A lies inside B' : 'B lies inside A'}}`, 200, 250, 130, { align: 'center', c: 'yellow', size: 14, t: 20 });
    },
  },
  38.3: {
    title: 'If, only if, and turning it round', view: [-4.6, 4.6, -3.4, 3.5],
    beats: [
      { say: '“If P then Q” is a promise: wherever P holds, Q holds. Draw it as one region inside another.', move: 4 },
      { say: 'The promise breaks in just one way: a point with P but not Q. Where P fails, it says nothing, so it counts as kept.', move: 5 },
      { say: 'So the opposite of “if P then Q” is not another “if”. It is “P, and yet not Q”: a counterexample. Push P out of Q and one appears.', move: 5 },
      { say: 'Stand outside Q. Then you are outside P as well. So “if not Q then not P” says exactly the same thing. This is the contrapositive.', move: 5 },
      { say: 'The converse, “if Q then P”, is something else. The point here has Q without P. Invertible matrices are square, but square ones needn’t be invertible.', move: 5 },
      { say: '“P if and only if Q” makes both promises, so the two regions are the same. It takes two proofs, one for each direction.', move: 5 },
      { say: 'Drag the point and move the inner region. Which statements does the point break?' },
    ],
    controls: [slider('c', 'place of P', -2, 3, 0.1, 1.6, n1)], state: { p: [2.2, 0.6] }, drag: [grab('p', [-4.2, 4.2, -2.2, 2.6])],
    draw(g, at, v) {
      const end = at(6), k = last(at, 7), same = at(5) * (1 - end), c = [mix(mix(-0.5, 0, same) + 2.3 * at(2) * (1 - at(3)), v.c, end), 0], r = mix(mix(1.1, 2.2, same), 1.1, end), R = 2.2, way = [[-0.4, 0.2], mix([-0.4, 0.2], [-3.3, 1.6], at(1)), mix([-3.3, 1.6], [2.5, 0.4], at(2)), mix([2.5, 0.4], [3.4, -1.4], at(3)), mix([3.4, -1.4], [1.5, 0.6], at(4)), mix([1.5, 0.6], [0.8, 0.5], at(5))], p = mix(way[Math.min(k, 5)], v.p, end), P = len(sub(p, c)) < r, Qq = len(p) < R; if (k === 3) g.rect(-4.5, -2.5, 9, 5.2, { c: 'pink', w: 0, fill: 0.2, o: at(3) }); if (k === 3) g.circle(O, R, { c: 'back', w: 0, fill: 1, o: at(3) });
      g.circle(O, R, { c: 'pink', w: 2.5, fill: 0.12, o: at(0) }); g.circle(c, r, { c: 'blue', w: 2.5, fill: 0.2, o: at(0) }); g.text('Q', ray(50, R), { dx: 12, dy: -8, size: 17, c: 'pink', o: at(0) }); g.text('P', add(c, ray(200, r)), { dx: -12, size: 17, c: 'blue', o: at(0) }); g.dot(p, { c: 'yellow', r: 8, o: during(at(0), 0.5, 1) });
      const y = (b) => (b ? 'green' : 'red'), row = (s, ok, i, o) => words(g, `${s}: ${ok ? 'kept' : 'broken'}`, [16, 212][i % 2], 268 + 18 * (i >> 1), { size: 13, c: y(ok), o }); row('if P then Q', !P || Qq, 0, at(1)); row('if not Q then not P', Qq || !P, 1, at(3)); row('if Q then P', !Qq || P, 2, at(4)); row('P if and only if Q', P === Qq, 3, at(5)); words(g, `here ${P ? 'P' : 'not P'}, ${Qq ? 'Q' : 'not Q'}`, 200, 16, { align: 'center', c: 'yellow', o: at(1) });
    },
  },
  38.4: {
    title: 'Four ways to prove something', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Direct proof: start from what you are given and step to what you want. “The sum of two odd numbers is even”: $(2a + 1) + (2b + 1) = 2(a + b + 1)$.', move: 5 },
      { say: 'Contrapositive: to show “if P then Q”, show “if not Q then not P”. “If $n^2$ is even, $n$ is even” is hard to start. From $n$ odd it is one line.', move: 5 },
      { say: 'Contradiction: suppose the claim is false and follow that until two things clash. “A matrix can’t have two inverses”: if $B \\ne C$ were both, then $B = BAC = C$.', move: 5 },
      { say: 'Induction: a row of dominoes. Show that the first one falls, and that each one knocks over the next. Then all of them fall.', move: 6 },
      { say: 'Both parts are needed. If the first doesn’t fall, nothing happens. If one is too far from the next, the rest stay up.', move: 5 },
      { say: 'And to show that a claim is false, one counterexample is enough. $n^2 + n + 41$ is prime for $n = 0$ to 39, forty times in a row. And $n = 40$ gives $41^2$.', move: 5 },
      { say: 'Set the gap that is too wide. How far does the fall get?' },
    ],
    controls: [slider('g', 'broken gap after', 1, 9, 1, 5)],
    draw(g, at, v) {
      const end = at(6), k = last(at, 7), A = [['given', 'step', 'step', 'claim'], ['not Q', 'step', 'step', 'not P'], ['not the claim', 'step', 'step', 'clash']], cs = ['green', 'pink', 'red'], tex = [['m = 2a + 1,\\ n = 2b + 1', 'm + n = 2(a + b + 1)'], ['n = 2k + 1', 'n^2 = 2(2k^2 + 2k) + 1'], ['AB = BA = I,\\ AC = CA = I', 'B = B(AC) = (BA)C = C']];
      if (k < 3) { const s = at(k); [0, 1, 2, 3].forEach((i) => { const x = 16 + 96 * i, o = during(s, i / 5, i / 5 + 0.3); g.rect(x, 90, 80, 44, { c: i === 3 ? cs[k] : i === 0 ? 'blue' : 'soft', w: 2, fill: 0.18, o }); g.text(A[k][i], [x + 40, 112], { size: 13, o }); if (i) g.arrow([x - 14, 112], [x - 2, 112], { c: 'ink', w: 2.5, o }); }); g.tex(tex[k][0], [200, 180], { size: 17, c: 'blue', o: during(s, 0.1, 0.4) }); g.tex(tex[k][1], [200, 216], { size: 17, c: cs[k], o: during(s, 0.6, 1) }); if (k === 2) { g.rect(300, 86, 88, 52, { c: 'red', w: 3, o: during(s, 0.8, 1) }); } g.text(['direct', 'contrapositive', 'contradiction'][k], [200, 52], { size: 18, c: 'yellow' }); }
      else if (k === 5) { for (let i = 0; i <= 40; i++) { const x = 30 + 34 * (i % 11), y = 90 + 32 * Math.floor(i / 11); g.dot([x, y], { c: i < 40 ? 'green' : 'red', r: i < 40 ? 7 : 11, o: during(at(5), i / 45, i / 45 + 0.1) }); } g.text('counterexample', [200, 52], { size: 18, c: 'yellow' }); g.tex('40^2 + 40 + 41 = 41 \\cdot 41', [200, 240], { size: 17, c: 'red', o: during(at(5), 0.9, 1) }); }
      else { const gap = k === 3 ? 99 : k === 6 ? v.g : 4, s = at(k), n = 11, X = (i) => 30 + 29 * i + (i >= gap ? 30 : 0), stop = Math.min(n, gap); g.line([[14, 200], [390, 200]], { c: 'soft', w: 2 }); for (let i = 0; i < n; i++) { const last2 = i === stop - 1, f = i < stop ? during(s, (i / n) * 0.8, (i / n) * 0.8 + 0.2) : 0, t = 90 - (last2 ? 88 : 62) * f, q = [X(i), 200], tp = [q[0] + 62 * Math.cos((t * Math.PI) / 180), q[1] - 62 * Math.sin((t * Math.PI) / 180)]; if (X(i) < 392) g.line([q, tp], { c: i < stop && f > 0.5 ? 'yellow' : 'blue', w: 7 }); } g.text('induction', [200, 52], { size: 18, c: 'yellow' }); g.tex('P(1) \\text{ and } P(n) \\Rightarrow P(n + 1)', [200, 240], { size: 17, o: 1 }); g.text(gap > n ? 'all fall' : gap === 1 ? 'only the first falls' : `only the first ${gap} fall`, [200, 274], { size: 15, c: gap > n ? 'green' : 'red', o: during(s, 0.8, 1) }); }
    },
  },
  39.2: {
    title: 'Sums you can see', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Add $1 + 2 + 3 + 4 + 5 + 6$. Draw it as a staircase of squares.', move: 4 },
      { say: 'Put a second, upside-down copy on top. Together they fill a rectangle, $n$ by $n + 1$. So the sum is half of it: $\\frac{n(n+1)}2$.', move: 5 },
      { say: 'Next the odd numbers $1 + 3 + 5 + \\cdots$. Each one is a corner piece that turns a square into the next square. So the first $n$ odd numbers add up to $n^2$.', move: 6 },
      { say: 'Squares: $1^2 + 2^2 + \\cdots + n^2 = \\frac{n(n+1)(2n+1)}6$. For large $n$ that is about $\\frac{n^3}3$, which is why elimination costs $\\frac{n^3}3$.', move: 5 },
      { say: 'The geometric sum $S = 1 + r + \\cdots + r^n$: multiply by $r$ and everything moves one place along. Subtract, and only the ends survive: $S - rS = 1 - r^{n+1}$.', move: 5 },
      { say: 'So $S = \\frac{1 - r^{n+1}}{1 - r}$. If $|r| < 1$ the last piece dies out and the endless sum is $\\frac1{1 - r}$. The matrix version is $(I - A)^{-1}$.', move: 3 },
      { say: 'Choose $r$ and the number of terms. Which $r$ make the bar settle?' },
    ],
    controls: [slider('r', '$r$', 0, 1.1, 0.01, 0.9, n2), slider('n', 'terms', 1, 20, 1, 12)],
    draw(g, at, v) {
      const end = at(6), k = last(at, 7), n = 6, u = 26, X = 110, Y = 230, sq = (i, j, c, o, dx = 0, dy = 0) => g.rect(X + i * u + 1 + dx, Y - (j + 1) * u + 1 + dy, u - 2, u - 2, { c, w: 0, fill: 0.75, o });
      if (k < 2) { for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { sq(i, j, 'blue', during(at(0), (i * 0.13), (i * 0.13) + 0.3)); const s = at(1); if (s > 0) sq(n - 1 - i, n - j, 'pink', s, (1 - s) * 70, -(1 - s) * 60); } g.tex(k ? '2S = 6 \\cdot 7' : 'S = 1 + 2 + \\cdots + 6', [200, 266], { o: 1 }); }
      else if (k === 2) { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const m = Math.max(i, j); sq(i, j, m % 2 ? 'pink' : 'blue', during(at(2), m / 7, m / 7 + 0.18)); } g.tex('1 + 3 + 5 + 7 + 9 + 11 = 6^2', [200, 266], {}); }
      else if (k === 3) { let x = 20; for (let q = 1; q <= 6; q++) { for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) g.rect(x + i * 14, 200 - (j + 1) * 14, 13, 13, { c: q % 2 ? 'blue' : 'pink', w: 0, fill: 0.75, o: during(at(3), q / 9, q / 9 + 0.25) }); x += q * 14 + 14; } g.tex('1 + 4 + 9 + 16 + 25 + 36 = \\frac{6 \\cdot 7 \\cdot 13}{6} = 91', [200, 250], {}); }
      else { const r = mix(0.7, v.r, end), N = Math.round(mix(8, v.n, end)), sc = Math.min(84, 322 / Math.max(1, sum(Array.from({ length: N + 1 }, (_, i) => r ** i)))), s = at(4), cs = ['blue', 'pink', 'green', 'yellow']; let x = 34; for (let i = 0; i < N; i++) { const w = r ** i * sc; g.rect(x, 70, Math.max(w - 1, 0.5), 34, { c: cs[i % 4], w: 0, fill: 0.8 }); x += w; } let y = 34 + sc * mix(0, 1, s); for (let i = 1; i <= N; i++) { const w = r ** i * sc; g.rect(y, 120, Math.max(w - 1, 0.5), 34, { c: cs[i % 4], w: 0, fill: 0.8, o: s }); y += w; } hud(g); g.tex('S', [17, 87], {}); g.tex('rS', [17, 137], { o: s }); g.text('only the first piece and the last have no partner', [200, 180], { size: 13, c: 'soft', o: during(s, 0.6, 1) }); const S = Math.abs(r - 1) < 1e-9 ? N : (1 - r ** N) / (1 - r); g.tex(`S = {${n2(S)}}`, [70, 226], { c: 'yellow', o: at(5) }); g.tex(r < 0.999 ? `\\frac{1}{1 - r} = {${n2(1 / (1 - r))}}` : '\\text{no limit}', [230, 226], { c: r < 0.999 ? 'green' : 'red', o: at(5) }); }
    },
  },
  39.3: {
    title: 'The derivative: a curve that looks straight', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'How steep is a curve at one point? Take a second point a step $h$ away and measure the slope of the line through both.', move: 4 },
      { say: 'Bring the second point closer. The line turns and settles down. The slope it settles on is the derivative.', move: 6 },
      { say: 'For $f(x) = x^2$: $\\frac{(x + h)^2 - x^2}{h} = 2x + h$, which tends to $2x$. A square of side $x$ grows by two strips $xh$ and a tiny corner. In the same way $x^n$ gives $nx^{n-1}$.', move: 4 },
      { say: 'Another way to see it: zoom in on the point. The closer you look, the straighter the curve. The derivative is the slope of that straight line.', move: 6 },
      { say: 'So near $a$ the curve is almost $f(a) + f\'(a)(x - a)$, the best linear stand-in. The error is like the square of the step: ten times closer, a hundred times better.', move: 4 },
      { say: 'That explains the chain rule. Straight on straight: the inner map stretches a tiny step by $g\'$, the outer one by $f\'$. Together $f\'(g(x))\\,g\'(x)$, a product of 1 by 1 matrices.', move: 5 },
      { say: 'Choose the place and the zoom. Where is this curve level?' },
    ],
    controls: [slider('a', 'place', -1.6, 1.8, 0.05, -0.8, n2), slider('z', 'zoom', 0, 3, 0.05, 0.8, n2)],
    draw(g, at, v) {
      const end = at(6), f = (x) => 0.35 * x ** 3 - 0.8 * x + 0.6, d = (x) => 1.05 * x * x - 0.8, a = mix(1.2, v.a, end), z = 2 ** mix(3.2 * at(3) - 2.4 * at(4), v.z * 1.4, end), hh = mix(0.7, 0.02, at(1)), c = [mix(0, a, at(3)), mix(0.6, f(a), at(3))], W = 2.6 / z, T = 2.1 / z, chain = during2(at, 5, 6);
      g.panel([10, 10, 380, 280], [c[0] - W, c[0] + W, c[1] - T, c[1] + T], () => { const o = 1 - chain; g.line([[-9, 0], [9, 0]], { c: 'soft', w: 1.5, o: 0.6 * o }); g.line([[0, -9], [0, 9]], { c: 'soft', w: 1.5, o: 0.6 * o }); g.plot(f, c[0] - W, c[0] + W, { c: 'blue', w: 3.5, o }); const t = Math.max(at(1) >= 1 ? 1 : 0, at(2)), s = at(2) > 0 ? d(a) : (f(a + hh) - f(a)) / hh; g.line([[a - 9, f(a) - 9 * s], [a + 9, f(a) + 9 * s]], { c: 'yellow', w: 2.5, o: at(0) * o }); if (at(2) === 0) { g.dot([a + hh, f(a + hh)], { c: 'pink', r: 6, o: at(0) }); g.line([[a, f(a)], [a + hh, f(a)], [a + hh, f(a + hh)]], { c: 'pink', w: 2, dash: true, o: at(0) }); } void t; g.dot([a, f(a)], { c: 'yellow', r: 7, o }); if (at(4) > 0) { const x = a + 0.5 * W; g.line([[x, f(x)], [x, f(a) + d(a) * (x - a)]], { c: 'red', w: 4, o: at(4) * o }); } });
      const s = at(2) > 0 || end > 0 ? d(a) : (f(a + hh) - f(a)) / hh; note(g, `\\text{slope } {${n2(s)}}`, 24, 30, 100, { c: 'yellow', o: at(0) * (1 - chain) }); note(g, '\\text{error} \\approx \\tfrac12 f\'\'(a)\\,h^2', 24, 270, 160, { c: 'red', o: during2(at, 4, 5) }); const sqr = during2(at, 2, 3); if (sqr > 0) { hud(g); const q = 22 * at(2); g.rect(288, 190, 98, 98, { c: 'back', w: 0, fill: 0.95, o: sqr }); g.rect(292, 212, 70, 70, { c: 'blue', w: 1.5, fill: 0.4, o: sqr }); g.rect(292, 212 - q, 70, q, { c: 'yellow', w: 1, fill: 0.6, o: sqr }); g.rect(362, 212, q, 70, { c: 'yellow', w: 1, fill: 0.6, o: sqr }); g.rect(362, 212 - q, q, q, { c: 'red', w: 1, fill: 0.7, o: sqr }); g.tex('x^2', [327, 247], { size: 15, o: sqr }); g.tex('xh', [327, 201], { size: 12, o: at(2) * sqr }); } if (chain > 0) { hud(g); const y = [70, 150, 230], w = [20, 60, 120], cc = ['green', 'yellow', 'pink'], lb = ['x', 'g(x)', 'f(g(x))']; y.forEach((q, i) => { const o = during(at(5), i / 4, i / 4 + 0.4) * chain; g.line([[40, q], [340, q]], { c: 'soft', w: 1.5, o }); g.line([[120, q], [120 + w[i], q]], { c: cc[i], w: 7, o }); g.tex(lb[i], [370, q], { size: 14, c: cc[i], o }); if (i) { g.arrow([120 + w[i - 1] / 2, y[i - 1] + 10], [120 + w[i] / 2, q - 12], { c: 'ink', w: 2, o }); g.tex(['', "\\times g' = 3", "\\times f' = 2"][i], [240, q - 40], { align: 'left', size: 15, o }); } }); g.tex("\\text{together } \\times 6", [200, 270], { c: 'yellow', o: during(at(5), 0.8, 1) * chain }); }
    },
  },
  39.4: {
    title: 'Integration: adding up thin strips', view: [-0.5, 4.5, -0.6, 3.15], stretch: true,
    beats: [
      { say: 'What is the area under this curve from 0 to $x$? Cover it with strips: width times height, added up.', move: 4 },
      { say: 'Thinner strips fit better. The number they tend to is the integral, written $\\int_0^x f(t)\\,dt$: a sum with infinitely thin terms.', move: 6 },
      { say: 'Now move the right-hand edge a tiny step $h$. The area grows by a strip of width $h$ and height $f(x)$. So area grows at the rate $f(x)$.', move: 5 },
      { say: 'In other words, the slope of the area is the curve itself. To find an integral, look for a function whose slope is $f$. That is the fundamental theorem.' },
      { say: 'Since $x^3$ has slope $3x^2$, the integral of $x^2$ from 0 to 1 is $\\frac13$. In general $\\int_0^1x^n\\,dx = \\frac1{n+1}$.' },
      { say: 'An integral is linear: of a sum it is the sum, and factors come out. That is why $\\int fg$ can serve as a dot product of functions.', move: 4 },
      { say: 'Move the edge and choose the number of strips. How big is the error with twice as many?' },
    ],
    controls: [slider('x', 'edge', 0.2, 4, 0.05, 2.4, n2), slider('n', 'strips', 1, 40, 1, 6)],
    draw(g, at, v) {
      const end = at(6), f = (x) => 0.5 + 0.9 * x - 0.2 * x * x + 0.25 * Math.sin(2 * x), F = (x) => 0.5 * x + 0.45 * x * x - (0.2 * x ** 3) / 3 + 0.125 * (1 - Math.cos(2 * x)), x = mix(3 + 0.7 * Math.sin(Math.PI * at(2)), v.x, end), n = Math.round(mix(4 * 12 ** at(1), v.n, end)), w = x / n; let S = 0;
      g.axes({ step: 1, o: 0.6, x: [0, 4.4], y: [0, 3] }); const st = at(2) > 0 && end === 0 ? 1 - at(2) : 1; for (let i = 0; i < n; i++) { const h = f(i * w); S += h * w; g.rect(i * w, 0, w, h, { c: 'blue', w: n > 20 ? 0.5 : 1.2, fill: 0.35, o: during(at(0), (i / n) * 0.6, (i / n) * 0.6 + 0.4) * Math.max(st, 0) }); } g.area(f, 0, x, { c: 'blue', fill: 0.35, o: 1 - Math.max(st, 0) }); if (at(2) > 0 && at(3) === 0) g.rect(x, 0, 0.14, f(x), { c: 'yellow', w: 1.5, fill: 0.7, o: at(2) }); g.plot(f, 0, 4.3, { c: 'ink', w: 3.5 }); g.line([[x, 0], [x, f(x)]], { c: 'yellow', w: 3, o: Math.max(at(2), end) });
      const cv = during2(at, 3, 4), k5 = during2(at, 5, 6); note(g, `\\text{strips } {${n2(S)}}`, 60, 24, 110, { c: 'blue', o: Math.max(at(0) * (1 - at(2)), end) }); note(g, `\\text{area } {${n2(F(x))}}`, 190, 24, 100, { c: 'yellow', o: at(1) }); note(g, "\\text{(area)}' = f(x)", 386, 24, 100, { align: 'right', size: 14, o: cv }); note(g, '\\int_0^1x^2\\,dx = \\tfrac13', 386, 282, 130, { align: 'right', t: 30, size: 15, c: 'green', o: during2(at, 4, 5) }); note(g, '\\int(af + bg) = a\\!\\int\\!f + b\\!\\int\\!g', 386, 282, 200, { align: 'right', t: 30, size: 15, c: 'green', o: k5 });
    },
  },
  39.5: {
    title: 'The gradient collects all the slopes', view: [-3.6, 3.6, -2.7, 2.7],
    beats: [
      { say: 'A function of two variables, $f(x, y) = x^2 + xy + y^2$, drawn by its level rings. Stand at the yellow point.', move: 3 },
      { say: 'Hold $y$ fixed and move only $x$. What you feel is an ordinary slope, the partial derivative $2x + y$.', move: 5 },
      { say: 'Hold $x$ and move $y$: $x + 2y$. Put the two into a list and you have the gradient $\\nabla f = (2x + y,\\ x + 2y)$.', move: 5 },
      { say: 'Look closer. $f = \\vec x \\cdot A\\vec x$ with $A = \\begin{pmatrix}1 & 0.5\\\\ 0.5 & 1\\end{pmatrix}$, and the gradient is $2A\\vec x$. The same as $x^2 \\to 2x$, only with a matrix.' },
      { say: 'Why? Take a small step $\\vec h$ and multiply out: $(\\vec x + \\vec h) \\cdot A(\\vec x + \\vec h) = \\vec x \\cdot A\\vec x + 2A\\vec x \\cdot \\vec h + \\cdots$. The part linear in $\\vec h$ is the derivative.', move: 4 },
      { say: 'For a list of functions, stack the gradients as rows: the Jacobian matrix. (Some books lay it on its side, so check before you copy a formula.)', move: 3 },
      { say: 'Drag the point. The gradient always stands square on the ring, and it vanishes only at the bottom.' },
    ],
    state: { p: [1.6, -0.4] }, drag: [grab('p', [-2.4, 2.4, -1.9, 1.9])],
    draw(g, at, v) {
      const end = at(6), p0 = [1.2, 0.5], w = [Math.sin(2 * Math.PI * at(1)) * 0.6, Math.sin(2 * Math.PI * at(2)) * 0.6], p = mix(add(p0, w), v.p, end), G = [2 * p[0] + p[1], p[0] + 2 * p[1]], s = 0.42, T = (r, t) => { const a = ray(t); return by(r / Math.sqrt(a[0] * a[0] + a[0] * a[1] + a[1] * a[1]), a); };
      g.axes({ step: 1, o: 0.5, x: [-3.5, 3.5], y: [-2.6, 2.6] }); for (const h of [0.5, 1, 1.5, 2, 2.5, 3]) g.line(Array.from({ length: 73 }, (_, i) => T(h, 5 * i)), { c: 'blue', w: 1.4, o: 0.6 * at(0) }); const cur = Math.sqrt(p[0] ** 2 + p[0] * p[1] + p[1] ** 2); g.line(Array.from({ length: 73 }, (_, i) => T(cur, 5 * i)), { c: 'yellow', w: 1.8, o: 0.7 * Math.max(at(5), 0) });
      g.line([[-3.5, p[1]], [3.5, p[1]]], { c: 'green', w: 1.5, dash: true, o: during2(at, 1, 2) }); g.line([[p[0], -2.6], [p[0], 2.6]], { c: 'pink', w: 1.5, dash: true, o: during2(at, 2, 3) }); g.arrow(p, add(p, [s * G[0], 0]), { c: 'green', w: 4, o: at(1) }); g.arrow(p, add(p, [0, s * G[1]]), { c: 'pink', w: 4, o: at(2) }); g.arrow(p, add(p, by(s, G)), { c: 'yellow', w: 5, upto: during(at(2), 0.6, 1), o: at(2) > 0.6 ? 1 : 0 }); g.dot(p, { c: 'yellow', r: 7 }); const hs = during2(at, 4, 5); g.arrow(p, add(p, by(0.7, ray(120))), { c: 'ink', w: 3, upto: at(4), o: hs }); g.tex('\\vec h', add(p, by(0.7, ray(120))), { dx: -10, dy: -8, o: hs });
      note(g, `\\nabla f = (${n1(G[0])},\\ ${n1(G[1])})`, 14, 24, 140, { c: 'yellow', o: at(2) }); note(g, '\\nabla f = 2A\\vec x', 14, 280, 100, { c: 'yellow', o: at(3) }); note(g, 'J = \\begin{pmatrix}\\nabla f_1^{\\mathsf T}\\\\ \\nabla f_2^{\\mathsf T}\\end{pmatrix}', 386, 266, 100, { align: 'right', t: 48, size: 15, o: during2(at, 5, 6) });
    },
  },
};
void [dot, tick, deg];
