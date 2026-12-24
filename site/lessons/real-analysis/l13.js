// Chapter 13: differentiation in several variables.
import { PI, act, blend, clamp, dir, during, each, flat, lerp, math, mix, n1, n2, n3, net, only, oval, pic, range, row, rowR, slider, stretch, t, word } from './libb.js';

const O = [0, 0], add = (p, q) => [p[0] + q[0], p[1] + q[1]], by = (s, p) => [s * p[0], s * p[1]];
const mm = (A) => t`\begin{pmatrix}${A[0].join(' & ')} \\ ${A[1].join(' & ')}\end{pmatrix}`;

export default {
  '13': { title: 'What the norm of a matrix measures', beats: [
    { say: 'All vectors of length 1 end on this circle. A matrix is about to move every one of them.' },
    { say: t`Apply $A$. The circle turns into an ellipse, some vectors longer than others.` },
    { say: t`The longest one has length $\|A\|$. That is the norm: the greatest stretch, so $|Ax| \le \|A\||x|$ for every $x$.` },
    { say: t`The shortest one is the least stretch. Running backwards, it is what $A^{-1}$ stretches most, so its length is $\frac{1}{\|A^{-1}\|}$.` },
    { say: 'Both eigenvalues of this matrix are 1. The norm is larger: eigenvectors are not where the stretch is greatest.' },
    { say: t`Apply $A$ twice. Nothing can be stretched by more than $\|A\|$ each time, so $\|A^2\| \le \|A\|^2$. The new ellipse stays inside that circle.` },
    { say: 'Change the shear. For which $k$ is the norm equal to the largest eigenvalue?' },
  ], controls: [slider('k', '$k$', -2, 2, 0.1, 1, n1)],
  draw(g, at, v) {
    const end = at(6), k = mix(1, v.k, end), A = blend([[1, 0], [0, 1]], [[1, k], [0, 1]], at(1)), s = stretch(A), A2 = [[1, 2 * k], [0, 1]], two = at(5) * (1 - end), n2_ = stretch([[1, k], [0, 1]]).big;
    flat(g, O, mix(2.1, 3, at(5)), () => {
      g.axes({ o: 0.4 }); g.line(oval([[1, 0], [0, 1]]), { c: 'soft', w: 1.5, dash: at(1) > 0, upto: at(0) }); range(12).forEach((i) => g.arrow(O, act(A, dir((i * PI) / 6)), { c: 'blue', w: 1.5, o: 0.55 * at(0) * (1 - 0.6 * at(2)) }));
      g.line(oval(A), { c: 'blue', w: 3, o: at(1) }); g.arrow(O, s.U, { c: 'yellow', w: 4, o: at(2) }); g.arrow(O, s.V, { c: 'green', w: 4, o: at(3) });
      g.arrow(O, [1, 0], { c: 'red', w: 4, o: Math.max(only(at, 4), 0) }); g.circle(O, n2_ ** 2, { c: 'yellow', w: 1.5, dash: true, o: two }); g.line(oval(blend([[1, k], [0, 1]], A2, at(5))), { c: 'pink', w: 3, o: two });
    });
    row(g, 0, t`\|A\| = ${n2(s.big)}`, at(2), 'yellow'); rowR(g, 0, t`\tfrac{1}{\|A^{-1}\|} = ${n2(s.small)}`, at(3), 'green'); math(g, t`A = ${mm([['1', n1(k)], ['0', '1']])}`, 14, 272, { size: 15, o: only(at, 4) + end }); rowR(g, 1, t`\text{eigenvalues } 1,\ 1`, at(4), 'red'); row(g, 1, t`\|A^2\| = ${n2(stretch(A2).big)} \le ${n2(n2_ ** 2)}`, two, 'pink');
  } },
  '13.1': { title: 'The room round an invertible matrix', beats: [
    { say: 'An invertible matrix keeps the circle from going flat. Its shortest axis measures how far from flat it is.' },
    { say: t`Add another matrix $H$. Each point of the ellipse moves, but by no more than $\|H\|$.` },
    { say: t`If $\|H\|$ is less than the shortest axis, the ellipse can not be pressed flat. So $A + H$ is still invertible.` },
    { say: t`With $\|H\|$ equal to the shortest axis it can be done: push along that axis alone. The bound is exact.` },
    { say: t`The proof: $A + H = A(I + A^{-1}H)$, so everything depends on $I - B$ with $\|B\| < 1$.` },
    { say: t`Add the powers of $B$. Their sizes are at most $\|B\|, \|B\|^2, \dots$, which shrink like a geometric series, so the sum $S$ converges.` },
    { say: t`Multiply $S$ by $B$: every term moves one place along. Subtract that from $S$ and only $I$ is left. So $(I - B)S = I$, and $S$ is the inverse of $I - B$.` },
    { say: t`Move the size of $B$ towards 1. How many terms does it now take to use up 99% of the sum?` },
  ], controls: [slider('b', t`$\|B\|$`, 0.1, 0.95, 0.05, 0.6)],
  draw(g, at, v) {
    const end = at(7), A = [[1.8, 0.5], [0.3, 1]], s = stretch(A), proj = (r) => [[-r * s.V[0] * s.v[0], -r * s.V[0] * s.v[1]], [-r * s.V[1] * s.v[0], -r * s.V[1] * s.v[1]]], wob = (q) => [[0.35 * Math.sin(q * 6), -0.3 * q], [0.3 * Math.sin(q * 5), 0.25 * Math.sin(q * 9)]], w1 = at(1) * (1 - at(2)), press = Math.max(0.7 * at(2), 0) * (1 - at(3)) + at(3), H = at(2) > 0 ? proj(press) : wob(w1), B = A.map((r, i) => r.map((x, j) => x + H[i][j])), show = 1 - at(4);
    if (show > 0) flat(g, O, 2.1, () => { g.axes({ o: 0.3 * show }); g.poly(oval(A), { c: 'soft', w: 1.5, fill: 0.06, o: show * at(0) }); g.line([O, s.V], { c: 'green', w: 4, o: show * at(0) }); g.poly(oval(B), { c: at(3) > 0.95 ? 'red' : 'blue', w: 3, fill: 0.15, o: show * Math.max(at(1), 0) }); g.line([O, by(-1, s.V)], { c: 'green', w: 2, dash: true, o: show * at(3) }); });
    const b = mix(0.6, v.b, end), N = 14, p = at(4); if (p > 0) pic(g, [-0.6, N, -0.08, 1.12], () => { g.line([[-0.6, 0], [N, 0]], { c: 'soft', w: 1.5, o: p }); g.tex(t`\|I\|`, [0, 1], { c: 'yellow', dy: -12, size: 13, o: p }); range(N).forEach((i) => g.rect(i - 0.4, 0, 0.8, b ** i * each(Math.max(during(p, 0.5, 1) / N, at(5)), i, N), { c: i ? 'blue' : 'yellow', w: 0, fill: 0.7, o: p * (i ? 1 - during(at(6), 0.6, 1) * (1 - end) : 1) })); const q = during(at(6), 0, 0.6); if (q > 0 && !end) range(N - 1).forEach((i) => g.rect(i + q - 0.4, 0, 0.8, mix(b ** i, b ** (i + 1), q), { c: 'pink', w: 2, o: 1 - during(at(6), 0.7, 1) })); });
    row(g, 0, t`\text{shortest axis } = \tfrac{1}{\|A^{-1}\|} = ${n2(s.small)}`, at(0) * show, 'green'); row(g, 1, t`\|H\| = ${n2(at(2) > 0 ? press * s.small : stretch(H.map((r) => r.map((x) => x + 1e-9))).big)}`, at(1) * show, at(3) > 0.95 ? 'red' : 'blue'); row(g, 2, t`\text{flat: } A + H \text{ is singular}`, during(at(3), 0.8, 1) * show, 'red');
    row(g, 0, t`A + H = A(I - B), \quad B = -A^{-1}H`, p * (1 - end)); row(g, 1, t`\|I\| + \|B\| + \|B\|^2 + \dots = \tfrac{1}{1 - \|B\|} = ${n2(1 / (1 - b))}`, at(5), 'blue'); row(g, 2, t`(I - B)S = I`, at(6) * (1 - end), 'yellow'); const need = Math.ceil(Math.log(0.01) / Math.log(b)); row(g, 0, t`\text{terms for 99\%: } ${need}`, end, 'yellow');
  } },
  '13.2': { title: 'Zooming in until a map looks linear', beats: [
    { say: 'Two surfaces over the plane. Is there a derivative at the middle point? The derivative is a map, so look at the whole picture, not at one slope.' },
    { say: 'Zoom in on the first, magnifying across and up by the same factor.', move: 4 },
    { say: t`It flattens to a plane through the point. That plane is the graph of the linear map $Df_a$, and the error is small compared with $|h|$.` },
    { say: 'Zoom in on the second by the same amount. It does not change at all.', move: 4 },
    { say: t`It scales with the distance, so every zoom shows the same bent surface. No plane fits, although it has a slope in every direction.` },
    { say: t`If two linear maps both fitted, their difference would also scale without changing, while the error shrinks. So there is at most one derivative.` },
    { say: 'Choose the bend and the zoom. The first always gives in. Only a bend of 0 makes the second flat.' },
  ], controls: [slider('z', 'zoom', 1, 12, 0.5, 1, n1), slider('b', 'bend', 0, 1.6, 0.1, 1.2, n1)],
  draw(g, at, v) {
    const end = at(6), z1 = mix(1 + 9 * at(1), v.z, end), z2 = mix(1 + 9 * at(3), v.z, end), b = mix(1.2, v.b, end), f = (x, y) => 0.35 * x + 0.1 * y + 0.55 * x * x - 0.5 * y * y * x, F = (x, y) => { const q = x * x + y * y; return q < 1e-12 ? 0 : (b * x * x * y) / q; };
    pic(g, [-3.3, 3.3, -1.5, 1.3], () => {      const draw = (dx, fn, o, c, up) => { const P = (x, y) => [dx + x + 0.45 * y, 0.42 * y + fn(x, y)]; range(11).forEach((i) => { const u = -1 + i / 5, p = clamp(up * 11 - i) * o; g.line(range(25, (k) => P(u, -1 + k / 12)), { c, o: p, w: 1.2 }); g.line(range(25, (k) => P(-1 + k / 12, u)), { c, o: p, w: 1.2 }); }); g.dot(P(0, 0), { c: 'yellow', r: 5, o }); };
      draw(-1.65, (x, y) => f(x / z1, y / z1) * z1, 1, 'blue', at(0)); draw(-1.65, (x, y) => 0.35 * x + 0.1 * y, 0.8 * at(2) * (1 - end), 'yellow', 1); draw(1.65, (x, y) => F(x / z2, y / z2) * z2, 1, 'pink', at(0)); draw(1.65, () => 0, 0.45 * only(at, 4), 'soft', 1); draw(-1.65, (x, y) => (0.35 - 0.6 * at(5)) * x + 0.1 * y, only(at, 5), 'red', 1);
    });
    word(g, `zoom ${n1(z1)}`, 100, 204, { c: 'blue', align: 'center', o: at(1) }); word(g, `zoom ${n1(z2)}`, 300, 204, { c: 'pink', align: 'center', o: at(3) });
    row(g, 0, t`f(a + h) = f(a) + Df_a\,h + o(|h|)`, at(2) * (1 - end), 'yellow'); row(g, 1, t`F(sx, sy) = s\,F(x, y)`, at(4) * (1 - end), 'pink'); row(g, 2, t`(L - K)h = o(|h|) \ \Rightarrow\ L = K`, at(5) * (1 - end)); row(g, 0, t`\text{largest bend left on the first: } ${n3(0.55 / z1)}`, end, 'blue'); row(g, 1, t`F = \tfrac{${n1(b)}\,x^2y}{x^2 + y^2}`, end, 'pink');
  } },
  '13.3': { title: 'One variable at a time', beats: [
    { say: t`Known: slopes along the axes at every point near $a$. Wanted: the change to a point $a + (h, k)$ off the axes.` },
    { say: t`Walk there in two steps, first up by $k$, then across by $h$. On each step only one variable moves.` },
    { say: t`On each step the mean value theorem gives an exact change: a partial derivative at some point of that step, times its length.` },
    { say: t`But these slopes are read at two points beside $a$, not at $a$.` },
    { say: t`Bring $a + (h, k)$ closer. Both points are squeezed towards $a$. If the partials are continuous, their values there tend to those at $a$.`, move: 4 },
    { say: t`So the change is $f_x(a)h + f_y(a)k$, up to errors small compared with $|(h, k)|$. That is differentiability.` },
    { say: t`Change $h$ and $k$ for $f = \sin x + xy$ at $a = (0.6, 0.4)$. The error shrinks faster than the distance.` },
  ], controls: [slider('h', '$h$', 0.05, 1.6, 0.05, 1.4), slider('k', '$k$', 0.05, 1.2, 0.05, 1)],
  draw(g, at, v) {
    const end = at(6), q = 1 - 0.8 * at(4) * (1 - end), h = mix(1.4 * q, v.h, end), k = mix(1 * q, v.k, end), a = [0.6, 0.4], th = 0.55, ph = 0.4, P = add(a, [h, k]), C = add(a, [0, k]), m1 = add(a, [th * h, k]), m2 = add(a, [0, ph * k]), f = (x, y) => Math.sin(x) + x * y, d = f(...P) - f(...a), lin = (Math.cos(a[0]) + a[1]) * h + a[0] * k, D = Math.hypot(h, k), o = at(0);
    pic(g, [-0.2, 3.15, -0.05, 1.7], () => {
      g.dot(a, { c: 'yellow', r: 6, o }); g.tex('a', a, { c: 'yellow', dx: -12, dy: 10, o }); g.dot(P, { c: 'blue', r: 6, o }); if (q > 0.6 || end) g.tex('a + (h, k)', P, { c: 'blue', dx: 14, dy: -8, align: 'left', size: 14, o }); g.line([a, P], { c: 'soft', w: 1.5, dash: true, o: o * (1 - 0.5 * at(1)) });
      g.arrow(a, C, { c: 'green', w: 3, upto: during(at(1), 0, 0.5) }); g.arrow(C, P, { c: 'pink', w: 3, upto: during(at(1), 0.5, 1) }); g.dot(m2, { c: 'green', r: 6, ring: true, o: at(2) }); g.dot(m1, { c: 'pink', r: 6, ring: true, o: at(2) });
      const big = k > 0.35 && h > 0.5; g.tex('f_y', m2, { c: 'green', dx: -20, size: 14, o: at(2) * (big ? 1 : 0) }); g.tex('f_x', m1, { c: 'pink', dy: -15, size: 14, o: at(2) * (big ? 1 : 0) }); g.arrow(m1, a, { c: 'soft', w: 1.5, o: only(at, 3) * 0.8 }); g.circle(a, 0.07 + 0.9 * D, { c: 'yellow', w: 1, dash: true, o: only(at, 4) });
    });
    row(g, 0, t`f(a + (h,k)) - f(a) = h\,f_x(\text{point 1}) + k\,f_y(\text{point 2})`, at(2) * (1 - at(5)), 'ink', 14); row(g, 1, t`\text{both points within } ${n2(D)} \text{ of } a`, at(4) * (1 - end), 'yellow'); row(g, 0, t`f(a + (h,k)) - f(a) = f_x(a)h + f_y(a)k + o(|(h,k)|)`, at(5) * (1 - end), 'yellow', 14);
    row(g, 0, t`\text{change } ${n3(d)}, \quad \text{linear part } ${n3(lin)}`, end); row(g, 1, t`\text{error} / \text{distance} = ${n3(Math.abs(d - lin) / D)}`, end, 'yellow');
  } },
  '13.4': { title: 'One linear map after another', beats: [
    { say: t`$f$ carries this small patch from the first plane to the second, and $g$ carries it on to the third.` },
    { say: t`Near the point, $f$ acts like its derivative $L$: a step $h$ arrives as $Lh$, plus something small compared with $|h|$.` },
    { say: t`$g$ takes the step $k$ that arrives and acts like its derivative $M$: it sends it to $Mk$, plus something small compared with $|k|$.` },
    { say: t`$k$ is at most a constant times $h$. So what is small compared with $|k|$ is small compared with $|h|$ too.` },
    { say: t`Together the step $h$ becomes $MLh$. The derivative of $g \circ f$ is the product, with the first map on the right.` },
    { say: t`The tempting proof divides by $|k|$. But here $f$ flattens the plane, and this $h$ arrives as $k = 0$. Nothing may be divided by it.` },
    { say: t`Turn the step $h$. Where does $ML$ send it to nothing, and which of the two maps did that?` },
  ], controls: [slider('a', 'direction', 0, 180, 5, 35, (x) => `${x}°`), slider('m', 'squash in the first map', 0, 1, 0.1, 0.6, n1)],
  draw(g, at, v) {
    const end = at(6), nil = only(at, 5), a = (mix(mix(35, 110, nil), v.a, end) * PI) / 180, sq = mix(mix(0.6, 0, nil), v.m, end), L = [[1, 0.364], [sq * 0.3, sq]], M = [[0.7, -0.7], [0.6, 0.8]], h = dir(a, 1), k = act(L, h), w = act(M, k), panes = [[14, 'h', 'blue', (p) => p], [140, 'k', 'green', (p) => act(L, p)], [266, 'Mk', 'pink', (p) => act(M, act(L, p))]], amount = [at(0), Math.max(at(1), 0), at(2)];
    panes.forEach(([x, name, c, F], i) => { flat(g, O, 1.7, () => { const o = i ? 0.25 + 0.75 * at(i) : 1; range(9).forEach((j) => { const u = -1 + j / 4; g.line([F([u, -1]), F([u, 1])], { c: 'soft', w: 1, o: 0.55 * at(0) * o }); g.line([F([-1, u]), F([1, u])], { c: 'soft', w: 1, o: 0.55 * at(0) * o }); }); g.arrow(O, F(h), { c, w: 4, upto: during(amount[i], 0, 1) }); g.dot(O, { c: 'yellow', r: 4 }); if (i === 1) g.circle(O, 1.1, { c: 'yellow', w: 1.2, dash: true, o: only(at, 3) }); }, { x, w: 120, h: 130, y: 20 }); word(g, ['first plane', 'second plane', 'third plane'][i], x + 60, 164, { c: 'soft', size: 12, align: 'center', o: at(0) }); });
    math(g, 'f', 137, 14, { c: 'ink', align: 'center', o: at(0) }); math(g, 'g', 263, 14, { c: 'ink', align: 'center', o: at(0) });
    row(g, 0, t`k = Lh + o(|h|)`, at(1) * (1 - at(4)), 'green'); rowR(g, 0, t`|k| \le (\|L\| + 1)|h|`, only(at, 3), 'yellow'); row(g, 1, t`g(b + k) = g(b) + Mk + |k|\,s(k)`, at(2) * (1 - at(4)), 'pink'); row(g, 0, t`D(g \circ f)_a = M L`, at(4), 'yellow', 17); row(g, 1, t`\text{write the error as } |k|\,s(k) \text{ with } s(0) = 0`, at(5) * (1 - end)); row(g, 1, t`|h| = 1, \quad |Lh| = ${n2(Math.hypot(...k))}, \quad |MLh| = ${n2(Math.hypot(...w))}`, end);
  } },
  '13.5': { title: 'How far can a map move you?', beats: [
    { say: t`A point runs once round a circle, $f(t) = (\cos t, \sin t)$, and comes back. Its total change is 0.`, move: 4 },
    { say: t`In one variable the mean value theorem would now find a moment with $f' = 0$. Here the speed is 1 all the time. There is no such moment.` },
    { say: t`What survives is a bound. Take any two times, and look only in the direction $u$ of the change.` },
    { say: t`The shadow of the point on that direction is a real function, so the old theorem applies to it. The shadow moves no faster than the point.` },
    { say: t`So $|f(b) - f(a)| \le \sup\|Df\|\,|b - a|$. The proof runs along the segment from $a$ to $b$, which must lie in the domain.` },
    { say: t`On a connected open set, $Df = 0$ gives no change across each small ball, and balls link up to every point. So $f$ is constant.` },
    { say: 'Move the end time. The bound is nearly exact for short times and generous for long ones.' },
  ], controls: [slider('b', '$b$', 0.2, 6.2, 0.1, 2, n1)],
  draw(g, at, v) {
    const end = at(6), a = 0.35, run = at(0) * 2 * PI, b = mix(2.6, v.b, end), late = at(2), A = dir(a), B = dir(a + b), D = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(...D), u = by(1 / (L || 1), D), balls = only(at, 5), keep = 1 - balls;
    flat(g, [0, 0], 1.35, () => {
      g.circle(O, 1, { c: 'soft', w: 1.5, o: keep }); g.circle(O, 1, { c: 'blue', w: 4, from: 0, to: (run * 180) / PI, o: (1 - late) * keep }); const P = dir(run); g.dot(P, { c: 'blue', r: 6, o: (1 - late) * keep }); g.arrow(P, add(P, by(0.6, [-P[1], P[0]])), { c: 'green', w: 3, o: (1 - late) * keep * at(0) }); if (at(1) > 0 && !late) range(8).forEach((i) => { const q = dir((i * PI) / 4 + 0.3); g.arrow(q, add(q, by(0.45, [-q[1], q[0]])), { c: 'green', w: 2, o: each(at(1), i, 8) }); });
      g.circle(O, 1, { c: 'blue', w: 4, from: (a * 180) / PI, to: ((a + b) * 180) / PI, o: late * keep }); g.dot(A, { c: 'yellow', r: 6, o: late * keep }); g.dot(B, { c: 'yellow', r: 6, o: late * keep }); g.arrow(A, B, { c: 'yellow', w: 3.5, upto: late, o: keep });
      const s = at(3) * (1 - at(4)); if (s > 0) { const q = dir(a + b * 0.72 * at(3)), d = (q[0] - A[0]) * u[0] + (q[1] - A[1]) * u[1], f = add(A, by(d, u)); g.line([q, f], { c: 'soft', w: 1.5, dash: true, o: s }); g.line([A, f], { c: 'pink', w: 6, o: s }); g.dot(q, { c: 'blue', r: 6, o: s }); g.dot(f, { c: 'pink', r: 6, o: s }); }
      if (balls > 0) { const c = range(7, (i) => [-1.9 + 0.62 * i, 0.45 * Math.sin(i * 0.9)]); c.forEach((p, i) => { const o = each(at(5), i, 7) * balls; g.circle(p, 0.42, { c: 'green', w: 2, fill: 0.15, o }); g.dot(p, { c: 'green', r: 3, o }); }); }
    });
    row(g, 0, t`f(2\pi) - f(0) = 0, \quad |f'(t)| = 1`, at(1) * (1 - at(2)), 'green'); row(g, 0, t`\phi(t) = u \cdot f(t), \quad \phi' = u \cdot f' \le |f'|`, at(3) * (1 - at(5)), 'pink'); row(g, 1, t`|f(b) - f(a)| \le \sup\|Df\|\,|b - a|`, at(4), 'yellow'); row(g, 0, t`\text{no change in one ball, so none in the next}`, balls, 'green'); row(g, 0, t`\text{moved } ${n2(L)}, \quad \text{bound } ${n2(b)}`, end);
  } },
  '13.6': { title: 'Two ways round a rectangle', beats: [
    { say: t`Take four values of $f$ at the corners of a small rectangle, with signs $+$ and $-$ alternating. Call the sum $\Delta$.` },
    { say: t`Pair them left and right: a change in $x$ at the top, minus the same change at the bottom. Two mean values make that $hk$ times $f_{yx}$ at some point inside.` },
    { say: t`Pair them top and bottom instead: a change in $y$ on the right, minus the one on the left. That is $hk$ times $f_{xy}$ at another point.` },
    { say: 'The sum is the same, so the two mixed derivatives agree at two nearby points. Shrink the rectangle: if they are continuous, they agree at the corner.', move: 4 },
    { say: t`Without continuity it fails. For Peano's $f = \frac{xy(x^2 - y^2)}{x^2 + y^2}$ the slope across the $y$-axis at height $y$ is $-y$.` },
    { say: t`The slope across the $x$-axis at distance $x$ is $+x$. So one order gives $-1$ at the origin and the other gives $+1$.` },
    { say: t`Change the shape $h \times k$ of the rectangle at the origin. However small it is, $\frac{\Delta}{hk}$ can be any value between $-1$ and 1, so it has no limit.` },
  ], controls: [slider('r', 'shape $k/h$', 0.1, 5, 0.1, 1, n1)],
  draw(g, at, v) {
    const end = at(6), p = [-1.6, -0.75], q = 1 - 0.75 * at(3), h = 3 * q, k = 1.5 * q, C = [[p[0] + h, p[1] + k], [p[0], p[1] + k], [p[0] + h, p[1]], p], one = 1 - at(4);
    flat(g, [0, 0], 1.25, () => {
      if (one > 0) { g.poly([C[3], C[2], C[0], C[1]], { c: 'soft', w: 1.5, fill: 0.08, o: one * at(0) }); const s1 = only(at, 1), s2 = only(at, 2); g.arrow(C[1], C[0], { c: 'blue', w: 4, o: s1 }); g.arrow(C[3], C[2], { c: 'blue', w: 4, o: s1 }); g.arrow(C[2], C[0], { c: 'pink', w: 4, o: s2 }); g.arrow(C[3], C[1], { c: 'pink', w: 4, o: s2 }); g.dot([p[0] + 0.62 * h, p[1] + 0.35 * k], { c: 'blue', r: 5, o: one * at(1) }); g.dot([p[0] + 0.3 * h, p[1] + 0.7 * k], { c: 'pink', r: 5, o: one * at(2) });
        C.forEach((x, i) => { g.dot(x, { c: 'back', r: 9, o: one * at(0) }); g.text(i % 3 ? '−' : '+', x, { size: 22, c: 'yellow', bold: true, o: one * each(at(0), i, 4) }); }); }
      const two = at(4); if (two > 0) { g.axes({ o: 0.6 * two }); if (!end) { range(5).forEach((i) => { const y = -0.8 + i * 0.4; if (y) g.line([[-0.45, y + 0.45 * y * 0.7], [0.45, y - 0.45 * y * 0.7]], { c: 'pink', w: 3, o: each(two, i, 5) }); }); range(7).forEach((i) => { const x = -2.1 + i * 0.7; if (Math.abs(x) > 0.1) g.line([[x - 0.12, -0.12 * x * 1.6], [x + 0.12, 0.12 * x * 1.6]], { c: 'blue', w: 3, o: each(at(5), i, 7) }); }); } else { const w = Math.min(2, 1.1 / v.r), hh = w * v.r; g.poly([O, [w, 0], [w, hh], [0, hh]], { c: 'yellow', w: 2, fill: 0.2, o: end }); } }
    });
    const val = (1 - v.r * v.r) / (1 + v.r * v.r);
    row(g, 0, t`\Delta = f(\cdot) - f(\cdot) - f(\cdot) + f(\cdot)`, only(at, 0)); row(g, 0, t`\Delta = hk\,f_{yx}(\text{blue point})`, at(1) * one, 'blue'); row(g, 1, t`\Delta = hk\,f_{xy}(\text{pink point})`, at(2) * one, 'pink'); row(g, 0, t`f_x(0, y) = -y \ \Rightarrow\ f_{xy}(0, 0) = -1`, at(4) * (1 - end), 'pink'); row(g, 1, t`f_y(x, 0) = x \ \Rightarrow\ f_{yx}(0, 0) = 1`, at(5) * (1 - end), 'blue'); row(g, 0, t`\tfrac{\Delta}{hk} = \tfrac{h^2 - k^2}{h^2 + k^2} = ${n2(val)}`, end, 'yellow', 17);
  } },
  '13.7': { title: 'Why the second derivative decides', beats: [
    { say: t`At a critical point the linear part is gone. Along each direction $u$, what is left starts with $\frac12\,u \cdot Hu\,s^2$.` },
    { say: t`Draw the number $u \cdot Hu$ for every direction, round the unit circle. Here it is always positive.`, move: 4 },
    { say: t`The circle is compact, so there is a least value $m > 0$. In every direction the quadratic part is at least $\frac m2|h|^2$.` },
    { say: t`The error in Taylor’s formula is $o(|h|^2)$: near enough to the point it is below $\frac m4|h|^2$, in all directions at once. So this is a minimum.` },
    { say: 'Lower one eigenvalue to 0. Then in one direction the quadratic part vanishes, nothing beats the error, and the test is silent.' },
    { say: 'Silence is real: along every line through the point the function may go up, and still go down along a curve between two parabolas.' },
    { say: 'Set the smaller eigenvalue. Where is the bound lost, and when does a saddle appear?' },
  ], controls: [slider('l', 'smaller eigenvalue', -1, 1.5, 0.05, 0.8)],
  draw(g, at, v) {
    const end = at(6), l = mix(mix(0.8, 0, at(4)), v.l, end), Q = (a) => 1.8 * Math.cos(a - 0.6) ** 2 + l * Math.sin(a - 0.6) ** 2, par = only(at, 5), go = at(1), show = 1 - par;
    pic(g, [-0.35, 2 * PI + 0.1, -1.2, 2.3], () => {
      if (show > 0) { g.line([[0, 0], [2 * PI, 0]], { c: 'soft', w: 1.5, o: show }); g.line([[0, -1.2], [0, 2.3]], { c: 'soft', w: 1.5, o: show }); g.plot(Q, 0, 2 * PI, { c: 'blue', upto: go, o: show }); if (go > 0) g.area(Q, 0, 2 * PI * go, { c: 'blue', fill: 0.12, o: show }); if (go < 1) { const a = 2 * PI * go, C = [3.1, 0.85], P = (q) => [C[0] + 1.25 * Math.cos(q), C[1] + 1.25 * Math.sin(q)], o = 1 - during(go, 0.8, 1); g.line(range(61, (i) => P((i * PI) / 30)), { c: 'soft', w: 1.5, dash: true, o }); g.arrow(C, P(a + 0.5 * at(0) * (1 - go)), { c: 'yellow', w: 4, o }); g.tex('u', P(a + 0.5 * at(0) * (1 - go)), { c: 'yellow', dx: 13, dy: -6, o }); }
        g.line([[0, l], [2 * PI, l]], { c: l > 0.01 ? 'green' : 'red', w: 2, dash: true, o: at(2) * show }); g.line([[0, l / 2], [2 * PI, l / 2]], { c: 'pink', w: 2, o: at(3) * show * (l > 0.02 ? 1 : 0) }); }
    });
    if (par > 0) pic(g, [-1.5, 1.5, -0.35, 2], () => { g.axes({ o: 0.5 * par }); g.area((x) => 2 * x * x, -1.45, 1.45, { base: (x) => x * x, c: 'red', fill: 0.4, o: par }); g.plot((x) => x * x, -1.4, 1.4, { c: 'red', w: 2, o: par }); g.plot((x) => 2 * x * x, -1.45, 1.45, { c: 'red', w: 2, o: par }); const a = 0.25 + 0.9 * at(5); g.line([[-1.4 * Math.cos(a), -1.4 * Math.sin(a)], [1.6 * Math.cos(a), 1.6 * Math.sin(a)]], { c: 'green', w: 2.5, o: par }); });
    word(g, 'direction of u, once round', 380, 194, { c: 'soft', size: 12, align: 'right', o: go * show }); row(g, 1, t`\text{below } 0 \text{ only between the parabolas}`, par, 'red');
    row(g, 0, t`f(a + su) - f(a) = \tfrac12\,(u \cdot Hu)\,s^2 + o(s^2)`, at(0) * show); row(g, 1, t`\text{least value } m = ${n2(l)}`, at(2) * show, l > 0.01 ? 'green' : 'red'); rowR(g, 1, t`2 \cdot \text{error}/|h|^2 < \tfrac m2`, at(3) * show * (1 - at(4)), 'pink'); row(g, 0, t`f = (y - x^2)(y - 2x^2)`, par, 'red'); row(g, 2, l > 0.01 ? t`\text{strict minimum}` : l < -0.01 ? t`\text{saddle}` : t`\text{the test says nothing}`, Math.max(at(3) * show, 0), 'yellow');
  } },
  '13.8': { title: 'Linear systems never blow up', beats: [
    { say: t`$y' = A(t)y + b(t)$ says how fast to move from any place at any time. Rewrite it: $y$ is a fixed point of $y \mapsto y_0 + \int(Ay + b)$.` },
    { say: t`Feed two different guesses into the map. This is the gap between them. Afterwards the gap at time $t$ is at most $K$ times the integral of this one up to $t$.` },
    { say: t`In the ordinary maximum norm that is a contraction only on short intervals. The gap can still grow.` },
    { say: t`So measure with a weight: divide by $e^{2Kt}$. A gap that fits under this exponential comes back at half the size.` },
    { say: t`Half each time: a contraction on the whole interval, however long. So there is exactly one solution, and it lives to the end.`, move: 4 },
    { say: t`A solution is therefore the same as its value at one time. $n$ independent starts give all solutions: a space of dimension $n$.` },
    { say: t`For constant $A$ the repeated map builds $I + tA + \frac{t^2A^2}{2} + \dots = e^{tA}$. Add terms and watch the partial sums reach the solution.` },
  ], controls: [slider('n', 'terms', 1, 12, 1, 3, (x) => x.toFixed(0)), slider('w', 'turning speed', 0.5, 2.5, 0.1, 1.5, n1)],
  draw(g, at, v) {
    const end = at(6), one = 1 - end, T = 2, K = 1, env = (s) => (x) => s * Math.exp(2 * K * x) * 0.03;
    if (one > 0) pic(g, [-0.1, T + 0.1, -0.1, 1.75], () => {
      g.axes({ o: 0.7 * one }); let w = at(3); const gap = (x) => 0.55 * Math.sin(1.2 * x) ** 2 + 0.05 + 0.25 * x; g.plot(gap, 0, T, { c: 'blue', upto: at(1), o: one * (1 - at(3)) }); const ret = (x) => { let s = 0; for (let i = 0; i < 20; i++) s += gap((x * (i + 0.5)) / 20); return (s * x) / 20; }; g.plot((x) => 1.35 * ret(x) + 0.0, 0, T, { c: 'pink', upto: at(2), o: one * (1 - at(3)) });
      const st = at(0) * (1 - at(1)), F = (x, y) => 1.2 * Math.cos(2.2 * x) * y + 0.35, sol = (() => { const L = [[0, 0.35]]; for (let i = 0; i < 80; i++) { const [x, y] = L[i], k = F(x, y); L.push([x + 0.025, y + 0.025 * F(x + 0.0125, y + 0.0125 * k)]); } return L; })(); if (st > 0) { range(10).forEach((i) => range(6).forEach((j) => { const x = 0.05 + i * 0.21, y = 0.1 + j * 0.3, d = [0.1 * 186, -0.1 * F(x, y) * 105], n = Math.hypot(...d); g.arrow([x, y], [x + (0.1 * 16) / n, y + (0.1 * F(x, y) * 16) / n], { c: 'soft', w: 1.5, o: 0.6 * st }); })); g.line(sol, { c: 'yellow', w: 3.5, upto: at(0), o: st }); }
      if (w > 0) w *= 1 - at(5); if (w > 0) { g.plot(env(1), 0, T, { c: 'yellow', w: 2, upto: w, o: one }); g.area(env(1), 0, T, { c: 'yellow', fill: 0.1, o: w * one }); range(4).forEach((i) => g.plot(env(0.5 ** (i + 1)), 0, T, { c: i ? 'green' : 'pink', w: 2, upto: i ? each(at(4), i - 1, 3) : during(w, 0.4, 1), o: one })); }
      range(3).forEach((i) => g.plot((x) => 0.35 + 0.42 * i + 0.16 * Math.sin(2 * x + i) + 0.1 * i * x, 0, T, { c: ['blue', 'pink', 'green'][i], w: 3, o: only(at, 5) * 1, upto: at(5) }));
    });
    if (end > 0) flat(g, [0, 0], 1.6, () => { g.axes({ o: 0.5 * end }); const N = v.n, P = (s, m) => { let x = [1, 0], term = [1, 0]; for (let j = 1; j < m; j++) { term = [(-v.w * term[1] * s) / j, (v.w * term[0] * s) / j]; x = add(x, term); } return x; }; g.line(range(81, (i) => P((i / 80) * 3, 40)), { c: 'soft', w: 2, dash: true, o: end }); g.line(range(81, (i) => P((i / 80) * 3, N)).map((p) => [clamp(p[0], -9, 9), clamp(p[1], -9, 9)]), { c: 'yellow', w: 3, o: end }); g.dot([1, 0], { c: 'ink', r: 5, o: end }); });
    row(g, 0, t`y(t) = y_0 + \int_0^t (Ay + b)\,ds`, at(0) * one); row(g, 1, t`\text{gap} \le K\int \text{gap}`, at(1) * (1 - at(3)), 'blue'); rowR(g, 1, t`\text{after one step}`, only(at, 2), 'pink'); row(g, 1, t`\|y\|_* = \max e^{-2Kt}|y(t)|`, at(3) * (1 - at(5)), 'yellow'); row(g, 2, t`\|Ty - Tz\|_* \le \tfrac12\|y - z\|_*`, at(3) * (1 - at(5)), 'green'); row(g, 1, t`y \longleftrightarrow y(t_0) \in \mathbb R^n`, at(5) * one, 'yellow'); row(g, 0, t`\sum_{k < ${v.n}} \tfrac{t^kA^k}{k!}\,y_0, \quad 0 \le t \le 3`, end, 'yellow');
  } },
  '13.9': { title: 'A flow stretches area at the rate of the trace', beats: [
    { say: t`Every point moves by $x' = Ax$. Drop in two solutions $y$ and $z$ and watch the parallelogram they span.` },
    { say: 'Its area is their Wronskian $W$. Let time run.', move: 5 },
    { say: t`In a short time $dt$, $y$ gains $Ay\,dt$. That changes the area by $\det(Ay, z)\,dt$.` },
    { say: t`$z$ gains $Az\,dt$, and that adds $\det(y, Az)\,dt$. The sum is $\operatorname{tr}(A)\det(y, z)$, whatever $y$ and $z$ are.` },
    { say: t`So $W' = \operatorname{tr}(A)W$ and $W(t) = W(0)e^{\int\operatorname{tr}A}$. A disc of starting points swells or shrinks in the same way.` },
    { say: t`An exponential is never 0. So solutions that are independent at one moment are independent at every moment.` },
    { say: 'Set trace and determinant. Trace above 0 swells, below 0 shrinks. Where does the disc spiral, and where is there a saddle?' },
  ], controls: [slider('T', 'trace', -2, 2, 0.1, 0.6, n1), slider('d', 'determinant', -2, 3, 0.1, 1.5, n1)],
  draw(g, at, v) {
    const end = at(6), tr = mix(0.6, v.T, end), d = mix(1.5, v.d, end), A = [[tr / 2, 1], [tr * tr / 4 - d, tr / 2]], step = (p, s) => { let x = p; const h = s / 40; for (let i = 0; i < 40; i++) { const k = act(A, x), m = act(A, add(x, by(h / 2, k))); x = add(x, by(h, m)); } return x; }, time = 1.1 * at(1) + 0.3 * (at(4) - 0), y0 = [0.9, 0.1], z0 = [0.1, 0.8], y = step(y0, time), z = step(z0, time), par = 1 - at(4), D = 0.35, C = [0.5, 0.35], T = 0.8 * at(4), blob = (s) => range(48, (i) => step(add(C, dir((i * PI) / 24, D)), s)), dt = 0.35, R = at(4) ? Math.max(1.6, 1.1 * Math.max(...blob(T).map((p) => Math.max(Math.abs(p[1]), Math.abs(p[0]) / 1.9)))) : 1.85;
    flat(g, O, mix(1.85, R, at(4)), () => {
      g.axes({ o: 0.35 }); range(9).forEach((i) => range(5).forEach((j) => { const p = [-3.2 + 0.8 * i, -1.5 + 0.75 * j], w = act(A, p), n = Math.hypot(...w) || 1; g.arrow(p, add(p, by(0.28 / Math.max(1, n / 1.2) * Math.min(1, n), by(1 / n, w))), { c: 'faint', w: 1.6 }); }));
      g.poly([O, y, add(y, z), z], { c: 'yellow', w: 1.5, fill: 0.2, o: par * at(0) }); g.arrow(O, y, { c: 'blue', w: 4, o: par * at(0) }); g.arrow(O, z, { c: 'pink', w: 4, o: par * at(0) }); g.arrow(y, add(y, by(dt, act(A, y))), { c: 'green', w: 3, upto: at(2), o: par }); g.arrow(z, add(z, by(dt, act(A, z))), { c: 'green', w: 3, upto: at(3), o: par });
      const c = at(4); if (c > 0) { g.circle(C, D, { c: 'soft', w: 1.5, dash: true, o: c }); const path = range(25, (i) => step(C, (T * i) / 24)); g.line(path, { c: 'soft', w: 1.5, o: c }); g.poly(blob(T), { c: 'yellow', w: 2.5, fill: 0.3, o: c }); if (at(5) > 0 && !end) range(3).forEach((i) => g.poly(blob(T * (i + 1) * 0.25), { c: 'green', w: 1.2, fill: 0.05, o: 0.8 * each(at(5), i, 3) })); }
    });
    const W = (y0[0] * z0[1] - y0[1] * z0[0]) * Math.exp(tr * time), kind = Math.abs(d) < 0.01 ? 'a whole line of points at rest' : d < 0 ? 'saddle' : tr * tr < 4 * d ? (Math.abs(tr) < 0.01 ? 'centre' : tr < 0 ? 'stable spiral' : 'unstable spiral') : tr < 0 ? 'stable node' : 'unstable node';
    row(g, 0, t`W = \det(y, z) = ${n2(W)}`, at(1) * par, 'yellow'); row(g, 1, t`\det(Ay, z) + \det(y, Az) = \operatorname{tr}(A)\det(y, z)`, at(3) * (1 - end), 'green'); row(g, 0, t`W(t) = W(0)\,e^{\operatorname{tr}(A)\,t}`, at(4) * (1 - end), 'yellow'); row(g, 2, t`W \text{ is never } 0`, at(5) * (1 - end)); row(g, 0, t`\text{area grows by the factor } e^{${n1(tr)}t}`, end, 'yellow'); row(g, 1, t`\text{${kind}}`, end, 'blue');
  } },
  '13.10': { title: 'Moving the start', beats: [
    { say: t`One solution of $y' = f(t, y)$, and a second one that starts $h$ higher.` },
    { say: t`If $f$ has Lipschitz constant $K$, the gap grows no faster than $he^{Kt}$. That is Grönwall’s inequality, and equal starts give equal solutions.` },
    { say: t`Magnify the gap: divide it by $h$, and let $h$ shrink.`, move: 4 },
    { say: t`If $f$ is $C^1$ in $y$, the quotient settles to a curve $V$. It obeys $V' = f_y(t, y(t))\,V$ with $V(0) = 1$: the equation linearised along the first solution.` },
    { say: t`$V$ is the derivative of the solution in its start. It is a solution of a linear equation, so it lives as long as $y$ does.` },
    { say: t`And how long does $y$ live? A solution can stop at a finite time only by leaving every compact set. Here it shoots to infinity.` },
    { say: t`Move the start of $y' = y - \frac{y^3}{3}$. Where are neighbours pulled together, and where are they pushed apart?` },
  ], controls: [slider('s', 'start', -2.6, 2.6, 0.1, 0.4, n1)],
  draw(g, at, v) {
    const end = at(6), T = 3, f = (y) => y - y ** 3 / 3, sol = (s, F = f, n = 90) => { const h = T / n, out = [[0, s]]; let y = s; for (let i = 0; i < n; i++) { const k = F(y), m = F(y + (h * k) / 2); y += h * m; if (Math.abs(y) > 40) break; out.push([(i + 1) * h, y]); } return out; };
    const s0 = mix(0.3, v.s, end), h = 0.5 * (1 - 0.96 * at(2)), a = sol(s0), b = sol(s0 + h), V = sol(s0 + 1e-4).map((p, i) => [p[0], (p[1] - a[i][1]) / 1e-4]), q = b.map((p, i) => [p[0], (p[1] - a[i][1]) / h]), mag = at(2), blow = only(at, 5), o = 1 - blow;
    pic(g, [-0.1, T + 0.05, -3, 3.4], () => {
      g.axes({ o: 0.6 }); if (o > 0) { if (end > 0) range(13).forEach((i) => g.line(sol(-3 + 0.5 * i), { c: 'soft', w: 1.2, o: 0.6 * end })); g.line(a, { c: 'blue', w: 3, upto: at(0), o }); g.line(b, { c: 'pink', w: 2.5, upto: during(at(0), 0.4, 1), o: o * (1 - end) }); g.line(a.map(([x, y]) => [x, y + 0.5 * Math.exp(x)]).filter((p) => p[1] < 3.6), { c: 'yellow', w: 1.5, dash: true, upto: at(1), o: o * only(at, 1) }); g.line(q, { c: 'green', w: 3, o: o * mag * (1 - end) }); g.line(V, { c: 'yellow', w: 2, dash: true, o: o * at(3) }); g.dot([0, s0], { c: 'blue', r: 5, o }); if (at(4) > 0 && !end) { const i = Math.round(60 * at(4)); g.dot(V[i], { c: 'yellow', r: 6, o }); g.dot(a[i], { c: 'blue', r: 6, o }); } }
      if (blow > 0) { const y = (x) => 0.7 / (1 - 0.7 * x), e = 1 / 0.7; g.line([[e, -3], [e, 3.4]], { c: 'red', w: 1.5, dash: true, o: blow }); g.rect(0, -2.2, e, 4.4, { c: 'soft', w: 1, fill: 0.08, o: blow }); g.plot((x) => (x < e - 0.01 ? y(x) : NaN), 0, e, { c: 'blue', upto: at(5), o: blow, n: 300 }); }
    });
    row(g, 0, t`|\text{gap}(t)| \le |h|\,e^{Kt}`, at(1) * (1 - at(2)), 'yellow'); row(g, 0, t`\tfrac{\text{gap}}{h}, \quad h = ${n2(h)}`, mag * (1 - at(5)), 'green'); row(g, 1, t`V' = f_y(t, y(t))\,V, \quad V(0) = 1`, at(3) * (1 - at(5)), 'yellow'); row(g, 2, t`V = \tfrac{\partial y}{\partial s}`, at(4) * (1 - at(5))); row(g, 0, t`y' = y^2: \text{ it leaves every box before } t = \tfrac{1}{y(0)}`, blow, 'red'); row(g, 0, t`V(${T}) = \tfrac{\partial y(${T})}{\partial s} = ${n2(V.at(-1)[1])}`, end, 'yellow');
  } },
  '13.11': { title: 'Different speeds towards the origin', beats: [
    { say: t`$f = \frac{x^ay^b}{x^c + y^d}$: does it tend to 0 at the origin? Along straight lines it may, and still fail.` },
    { say: t`The two terms below fight. Where they are equal, $x^c = y^d$, neither hides the other. Come in along such curves.` },
    { say: t`Put $x = s^{1/c}$ and $y = s^{1/d}$. The bottom is $2s$, and the top is $s^{a/c + b/d}$.` },
    { say: t`So the value behaves like $s^{\frac ac + \frac bd - 1}$. On this curve it tends to 0 only when $\frac ac + \frac bd > 1$.` },
    { say: t`Then it does so on every path. Put $N = |x|^c + |y|^d$, with $c, d$ even. As $|x| \le N^{1/c}$ and $|y| \le N^{1/d}$, we get $|f| \le N^{\frac ac + \frac bd - 1}$.` },
    { say: t`To be differentiable, it must also be small compared with the distance to the origin, which along the curve is about $s^{1/\max(c, d)}$.` },
    { say: t`So one more $\frac{1}{\max(c, d)}$ is needed. For whole $a, b \ge 1$ this is also enough. Two exponents to compare.` },
    { say: t`Here $b = 1$, $c = 4$, $d = 2$. Change $a$. Which $a$ gives a limit, and which gives a derivative?` },
  ], controls: [slider('a', '$a$', 1, 5, 1, 2, (x) => x.toFixed(0))],
  draw(g, at, v) {
    const end = at(7), a = end > 0.5 ? v.a : 2, e = a / 4 + 0.5 - 1, s = Math.max(0.0005, 1 - at(2)), right = at(3), P = [s ** 0.25, s ** 0.5];
    flat(g, [0.62, 0.42], 0.55, () => { g.axes({ o: 0.7 }); const L = at(0) * (1 - 0.7 * at(1)); range(6).forEach((i) => { const u = 0.12 + i * 0.26; g.arrow(dir(u, 1.1), dir(u, 0.12), { c: 'soft', w: 2, upto: each(at(0), i, 6), o: L }); }); g.plot((x) => x * x, 0, 1, { c: 'yellow', w: 3, upto: at(1) }); g.dot(P, { c: 'pink', r: 6, o: at(1) }); [0.12, 0.35, 0.7].forEach((N) => g.line(range(41, (i) => { const q = (i / 40) * (PI / 2); return [(N * Math.cos(q) ** 2) ** 0.25, (N * Math.sin(q) ** 2) ** 0.5]; }), { c: 'red', w: 2, upto: at(4), o: only(at, 4) })); }, { w: 180 });
    g.panel([206, 12, 180, 194], [-0.12, 1.05, -0.12, 1.25], () => { g.axes({ o: 0.7 * right }); g.plot((q) => 0.5 * q ** e, 0.004, 1, { c: 'blue', upto: right }); g.plot((q) => q ** 0.25, 0, 1, { c: 'green', w: 2, dash: true, upto: at(5) }); }, true);
    word(g, 'x⁴ = y²', 120, 150, { c: 'yellow', size: 12, o: at(1) * (1 - only(at, 4)) }); word(g, 'against s', 384, 194, { c: 'soft', size: 12, align: 'right', o: right }); word(g, 'distance', 384, 22, { c: 'green', size: 12, align: 'right', o: at(5) }); word(g, 'N constant on each red curve', 14, 194, { c: 'red', size: 12, o: only(at, 4) });
    row(g, 0, t`x = s^{1/c}, \ y = s^{1/d}: \quad f = \tfrac12\,s^{\frac ac + \frac bd - 1}`, at(2) * (1 - end)); row(g, 1, t`\text{continuous: } \tfrac ac + \tfrac bd > 1`, at(3) * (1 - end), 'blue'); row(g, 2, t`\text{differentiable: } \tfrac ac + \tfrac bd > 1 + \tfrac{1}{\max(c, d)}`, at(6) * (1 - end), 'green'); rowR(g, 1, t`|f| \le N^{\frac ac + \frac bd - 1}`, only(at, 4), 'red'); rowR(g, 1, t`\text{distance} \approx s^{1/4}`, only(at, 5), 'green');
    row(g, 0, t`\text{value } \tfrac12 s^{${n2(e)}}`, end, 'blue'); rowR(g, 0, t`\text{distance about } s^{0.25}`, end, 'green'); row(g, 1, e > 0.25 + 1e-9 ? t`\text{continuous and differentiable}` : e > 1e-9 ? t`\text{continuous, not differentiable}` : t`\text{no limit at the origin}`, end, 'yellow');
  } },
};
