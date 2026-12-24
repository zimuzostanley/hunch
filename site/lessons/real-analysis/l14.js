// Chapter 14: inverse and implicit functions, rank, Lagrange multipliers.
import { PI, act, clamp, dir, during, each, flat, lerp, math, mix, n1, n2, n3, only, oval, pic, range, row, rowR, slider, stretch, t, word } from './libb.js';
const O = [0, 0], add = (p, q) => [p[0] + q[0], p[1] + q[1]], by = (s, p) => [s * p[0], s * p[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], len = (p) => Math.hypot(...p);
/** A curved grid: the image under f of the square of half width s round c. */
const grid = (g, f, c, s, o, n = 8) => { for (let i = 0; i <= n; i++) { const u = -s + (2 * s * i) / n; g.line(range(21, (k) => f([c[0] + u, c[1] - s + (2 * s * k) / 20])), o); g.line(range(21, (k) => f([c[0] - s + (2 * s * k) / 20, c[1] + u])), o); } };
const L = [14, 16, 180, 180], R = [206, 16, 180, 180], id = (p) => p;

export default {
  '14': { title: 'Undoing a map near a point', beats: [
    { say: 'A map takes the left plane to the right one. A patch of points round $a$ lands on this curved patch.' },
    { say: 'Look closer. A small patch lands almost like under a linear map, the derivative, and here that is invertible.' },
    { say: t`So near $a$ the map can be undone: every point near $f(a)$ comes from exactly one point near $a$. Its derivative there is $(Df_a)^{-1}$.` },
    { say: t`But a second patch far away lands on the same place. The map can be undone near each point, and still not as a whole.` },
    { say: t`Move the patch to the origin. There the derivative is 0 and the patch is wrapped round twice. No patch there can be undone, however small.`, move: 4 },
    { say: t`Move $a$ and change the size of the patch. How large may it be before two of its points land together?` },
  ], controls: [slider('x', 'place of $a$', 0, 1.2, 0.05, 0.9), slider('s', 'size', 0.1, 1, 0.05, 0.4)],
  draw(g, at, v) {
    const end = at(5), f = ([x, y]) => [x * x - y * y, 2 * x * y], a = [mix(mix(0.8, 0, at(4)), v.x, end), 0.35 * (1 - at(4)) * (1 - end)], s = mix(mix(0.45, 0.16, at(1) * (1 - at(4))), v.s, end), b = f(a), two = only(at, 3), zero = at(4) * (1 - end);
    g.panel(L, [-1.6, 1.6, -1.6, 1.6], () => { g.axes({ o: 0.5 }); grid(g, id, a, s, { c: 'blue', w: 1.3, o: at(0) }); g.dot(a, { c: 'yellow', r: 5 }); if (two > 0) { grid(g, id, by(-1, a), s, { c: 'pink', w: 1.3, o: two }); g.dot(by(-1, a), { c: 'pink', r: 5, o: two }); } }, true);
    const W = Math.max(1.7, 1.05 * ((Math.abs(a[0]) + s) ** 2 + 0.5 * a[1]));
    g.panel(R, [-W, W, -W, W], () => { g.axes({ o: 0.5 }); grid(g, (p) => lerp(p, f(p), at(0)), a, s, { c: 'blue', w: 1.3, o: during(at(0), 0.1, 0.5) }); if (two > 0) grid(g, f, by(-1, a), s, { c: 'pink', w: 1.3, o: two * 0.8 }); if (at(1) > 0 && !zero && !end) { const J = [[2 * a[0], -2 * a[1]], [2 * a[1], 2 * a[0]]], P = (p) => add(b, act(J, p)); g.poly([[-s, -s], [s, -s], [s, s], [-s, s]].map(P), { c: 'yellow', w: 2, o: only(at, 1, 2) }); } g.dot(b, { c: 'yellow', r: 5, o: at(0) }); }, true);
    word(g, 'yellow: a', 104, 208, { c: 'yellow', size: 12, align: 'center' }); word(g, 'yellow: f(a)', 296, 208, { c: 'yellow', size: 12, align: 'center', o: at(0) });
    row(g, 0, t`f(x, y) = (x^2 - y^2,\ 2xy)`, at(0)); rowR(g, 0, t`\det Df_a = ${n2(4 * (a[0] ** 2 + a[1] ** 2))}`, at(1), 'yellow'); row(g, 1, t`D(f^{-1})_{f(a)} = (Df_a)^{-1}`, at(2) * (1 - at(4)), 'green'); row(g, 1, t`\text{every value but } 0 \text{ is taken twice}`, zero, 'pink'); row(g, 1, a[0] > s + 1e-6 ? t`\text{no two points of the patch land together}` : t`\text{the patch meets its own opposite}`, end, a[0] > s + 1e-6 ? 'green' : 'red');
  } },
  '14.1': { title: 'Correcting a guess by its error', beats: [
    { say: t`Given $y$, find $x$ with $f(x) = y$. There is no formula. All we know is that $f$ is close to the identity near 0.` },
    { say: t`Guess $x_0 = 0$. It lands on 0, and misses $y$ by this arrow.` },
    { say: t`As $f$ is nearly the identity, move the guess by exactly that arrow. The new miss is much shorter.` },
    { say: 'Repeat: move by the miss, look at the new miss. The guesses settle down.', move: 4 },
    { say: t`Why it shrinks: write $f(x) = x + u(x)$. As $Df$ is continuous and $Du_0 = 0$, $\|Du\| \le \frac12$ on some ball $|x| \le r$. So each miss is at most half the last.` },
    { say: t`One step is $T(x) = y - u(x)$. If $|y| \le \frac r2$, then $|T(x)| \le \frac r2 + \frac r2$, so the guesses never leave the ball.` },
    { say: t`$T$ halves distances in a complete ball. So every start leads to one and the same fixed point, the only $x$ in the ball with $f(x) = y$.` },
    { say: t`Bend the map more and move the target. When does correcting stop working?` },
  ], controls: [slider('k', 'bend', 0, 1.6, 0.05, 0.6), slider('y', 'target', 0.1, 1, 0.05, 0.6)],
  draw(g, at, v) {
    const end = at(7), k = mix(0.6, v.k, end), Y = mix(mix(0.6, 0.17, at(4)), v.y, end), y = [Y, 0.55 * Y], f = ([a, b]) => [a + k * b * b - 0.3 * k * a * a, b + k * a * a - 0.5 * k * a * b], X = [O], lim = 3; for (let i = 0; i < 40; i++) { const x = X.at(-1); X.push(add(x, sub(y, f(x))).map((c) => clamp(c, -lim, lim))); }
    const steps = Math.min(8, 1 * during(at(2), 0, 0.6) + 5 * at(3)) + (end ? 2 : 0), show = Math.floor(steps + 1e-6), frac = steps - show, cur = lerp(X[show], X[show + 1], frac), ball = Math.max(only(at, 4, 6), 0), r = 0.42, Z = [[-0.3, 0.25]]; for (let i = 0; i < 6; i++) Z.push(add(Z.at(-1), sub(y, f(Z.at(-1)))));
    g.panel(L, [-1.35, 1.35, -1.35, 1.35], () => { g.axes({ o: 0.5 }); g.circle(O, r, { c: 'green', w: 1.5, dash: true, o: ball }); g.line([...X.slice(0, show + 1), cur], { c: 'blue', w: 2, o: at(1) }); X.slice(0, show + 1).forEach((x, i) => g.dot(x, { c: i === show ? 'yellow' : 'blue', r: i === show ? 5 : 3.5, o: at(1) })); g.dot(cur, { c: 'yellow', r: 5, o: at(1) }); const q = only(at, 6); if (q > 0) { g.line(Z, { c: 'pink', w: 2, upto: at(6), o: q }); g.dot(Z[0], { c: 'pink', r: 4, o: q }); } }, true);
    g.panel(R, [-1.35, 1.35, -1.35, 1.35], () => { grid(g, f, O, 0.9, { c: 'faint', w: 1, o: 0.9 * at(0) }); g.axes({ o: 0.5 }); g.circle(O, r / 2, { c: 'green', w: 1.5, dash: true, o: ball * at(5) }); g.dot(y, { c: 'red', r: 6, ring: true, o: at(0) }); g.arrow(f(cur), y, { c: 'red', w: 3, o: at(1), upto: at(1) }); g.dot(f(cur), { c: 'yellow', r: 5, o: at(1) }); }, true);
    word(g, 'guesses', 104, 208, { c: 'soft', size: 12, align: 'center' }); word(g, 'where they land', 296, 208, { c: 'soft', size: 12, align: 'center' });
    const miss = len(sub(y, f(cur))); row(g, 0, t`\text{miss: } ${n3(miss)}`, at(1), 'red'); rowR(g, 0, t`\text{step } ${show}`, at(2) * (1 - at(4)) + end, 'yellow'); row(g, 1, t`|u(x) - u(z)| \le \tfrac12|x - z| \ \text{ for } |x|, |z| \le r`, ball, 'green'); row(g, 2, t`|T(x)| \le |y| + \tfrac12|x| \le r`, only(at, 5, 6), 'green'); const last = len(sub(y, f(X[39]))); row(g, 1, last < 1e-4 ? t`\text{the guesses reach a solution}` : t`\text{the guesses do not settle}`, end, last < 1e-4 ? 'green' : 'red');
  } },
  '14.2': { title: 'The inverse is as smooth as the map', beats: [
    { say: t`Reflect the graph of $f$ in the diagonal. That is the graph of its inverse $g$.` },
    { say: t`The tangent is reflected too. A slope $L$ becomes a slope $\frac1L$, or in several variables $L$ becomes $L^{-1}$.` },
    { say: t`Proof: take a step $h$ from $a$. The value moves by $Lh + r(h)$ with $r(h)$ small compared with $h$. Apply $L^{-1}$ and solve for $h$.` },
    { say: t`The error is small compared with $h$. We need it small compared with $y - b$. For that, $h$ must be at most a constant times $y - b$.` },
    { say: t`If $L = 0$ this fails: the graph is flat, its reflection is upright, and a small $y - b$ needs a far larger $h$.` },
    { say: t`Now $Dg = (Df \circ g)^{-1}$. If $g$ is $C^1$ and $f$ is $C^2$, the right side is $C^1$, so $g$ is $C^2$. Repeat up to the smoothness of $f$.` },
    { say: t`Move the point and flatten $f$ there. Watch the two slopes: their product is always 1.` },
  ], controls: [slider('a', '$a$', -1, 1, 0.05, 0.6), slider('m', 'least slope', 0, 1, 0.05, 0.4)],
  draw(g, at, v) {
    const end = at(6), m = mix(mix(0.4, 0, only(at, 4)), v.m, end), a = mix(mix(0.6, 0, only(at, 4)), v.a, end), f = (x) => m * x + 0.55 * x ** 3, S = m + 1.65 * a * a, h = 0.5 * (1 - 0.6 * at(3) * (1 - at(4))), b = f(a), up = only(at, 5), o = 1 - up, fl = (s) => (x) => { const p = [x, f(x)], q = [p[1], p[0]]; return lerp(p, q, s); }, T = (d) => [a + d, b + S * d];
    flat(g, O, 1.4, () => { g.axes({ o: 0.5 * o }); g.line([[-1.4, -1.4], [1.4, 1.4]], { c: 'faint', w: 1.5, dash: true, o }); g.line(range(61, (i) => fl(0)(-1.5 + i / 20)), { c: 'blue', w: 3, o }); g.line(range(61, (i) => fl(at(0))(-1.5 + i / 20)), { c: 'pink', w: 3, o }); const d = 0.7 / Math.hypot(1, S); g.line([T(-d), T(d)], { c: 'yellow', w: 2.5, o: at(1) * o }); g.line([T(-d), T(d)].map(([x, y]) => [y, x]), { c: 'yellow', w: 2.5, o: at(1) * o }); g.dot([a, b], { c: 'blue', r: 5, o: at(1) * o }); g.dot([b, a], { c: 'pink', r: 5, o: at(1) * o });
      const w = only(at, 2, 3); if (w > 0) { g.line([[a, b], [a + h, b]], { c: 'green', w: 3, o: w }); g.line([[a + h, b], T(h)], { c: 'yellow', w: 3, o: w }); g.line([T(h), [a + h, f(a + h)]], { c: 'red', w: 4, o: w }); } });
    if (up > 0) ['C^1', 'C^2', 'C^3', 'C^k'].forEach((x, i) => { const p = each(at(5), i, 4) * up, X = 60 + i * 92; g.panel([X - 30, 40, 60, 60], [0, 1, 0, 1], () => g.rect(0, 0, 1, 1, { c: i < 3 ? 'pink' : 'yellow', w: 2, fill: 0.15, r: 6, o: p })); math(g, x, X, 72, { c: 'ink', align: 'center', size: 18, o: p }); if (i) math(g, i < 3 ? t`\to` : t`\cdots`, X - 46, 72, { c: 'ink', align: 'center', size: 18, o: p }); });
    word(g, 'f', 20, 24, { c: 'blue', o }); word(g, 'inverse g', 20, 42, { c: 'pink', o: at(0) * o }); row(g, 0, t`L = ${n2(S)}`, at(1) * o, 'blue'); rowR(g, 0, S > 0.004 ? t`L^{-1} = ${n2(1 / S)}` : t`L^{-1} \text{ does not exist}`, at(1) * o, S > 0.004 ? 'pink' : 'red'); row(g, 1, t`y - b = Lh + r(h) \ \Rightarrow\ h = L^{-1}(y - b) - L^{-1}r(h)`, only(at, 2, 3), 'ink', 15); row(g, 2, t`|h| \le K|y - b| \ \Rightarrow\ r(h) = o(|y - b|)`, only(at, 3), 'yellow'); row(g, 0, t`Dg_y = (Df_{g(y)})^{-1}`, up, 'yellow'); row(g, 1, t`g \in C^j,\ Df \in C^{k - 1} \ \Rightarrow\ Dg \in C^j`, up);
  } },
  '14.3': { title: 'A slope of 1 that does not help', beats: [
    { say: t`This is $f(x) = x + 2x^2\sin\frac1x$. It stays between two parabolas that touch the line $y = x$, so $f'(0) = 1$.` },
    { say: 'Zoom in on 0. The curve comes closer to the line. But its waves only get more crowded, they do not get flatter.', move: 5 },
    { say: t`Between waves the slope goes down to $1 - 2 = -1$ and up to $1 + 2 = 3$, however close to 0.` },
    { say: t`So some values are taken three times, as near to 0 as we like. $f$ has no inverse on any interval round 0.` },
    { say: t`$f$ is differentiable, and $f'(0) \ne 0$. What is missing is that $f'$ is continuous at 0. The proof needed $\|Du\|$ small on a whole ball.` },
    { say: t`Change the strength $c$ in $x + cx^2\sin\frac1x$. From which $c$ on is the inverse lost?` },
  ], controls: [slider('c', '$c$', 0, 3, 0.1, 2, n1), slider('z', 'zoom', 1, 12, 0.5, 6, n1)],
  draw(g, at, v) {
    const end = at(5), c = mix(2, v.c, end), z = mix(1 + 6 * at(1), v.z, end), w = 0.32 / z, f = (x) => (x ? x + c * x * x * Math.sin(1 / x) : 0), N = 1200;
    pic(g, [-w, w, -w * 1.15, w * 1.15], () => { g.axes({ o: 0.5 }); for (const s of [1, -1]) g.plot((x) => x + s * c * x * x, -w, w, { c: 'soft', w: 1.2, dash: true, o: at(0) }); g.line([[-w, -w], [w, w]], { c: 'yellow', w: 1.5, o: 0.7 * at(0) }); g.line(range(N + 1, (i) => { const x = -w + (2 * w * i) / N; return [x, f(x)]; }), { c: 'blue', w: 2.5, upto: at(0) });
      const n = Math.max(1, Math.ceil(1 / (0.62 * w) / (2 * PI))), x = 1 / (2 * PI * n), y = 1 / (PI * (2 * n + 5)), q = 0.09 * w, m = at(2) * (end ? 0 : 1); g.line([[x - q, f(x) - (1 - c) * q], [x + q, f(x) + (1 - c) * q]], { c: 'red', w: 4, o: m }); g.line([[y - q / 2, f(y) - ((1 + c) * q) / 2], [y + q / 2, f(y) + ((1 + c) * q) / 2]], { c: 'green', w: 4, o: m }); g.line([[-w, f(x)], [w, f(x)]], { c: 'pink', w: 1.5, dash: true, o: only(at, 3) }); });
    word(g, `zoom ${n1(z)}`, 20, 24, { c: 'soft', o: at(1) }); row(g, 0, t`f'(0) = 1`, at(0), 'yellow'); rowR(g, 0, t`\text{slopes near } 0 \text{: from } {${n1(1 - c)}} \text{ to } ${n1(1 + c)}`, at(2), 1 - c < -1e-9 ? 'red' : 'green'); row(g, 1, t`\text{one value, three points}`, only(at, 3), 'pink'); row(g, 1, t`f' \text{ is not continuous at } 0`, only(at, 4), 'red'); row(g, 1, c < 0.999 ? t`\text{injective near } 0` : c < 1.001 ? t`\text{the borderline case}` : t`\text{not injective on any interval round } 0`, end, c < 0.999 ? 'green' : 'red');
  } },
  '14.4': { title: 'When an equation defines a function', beats: [
    { say: t`The points with $F(x, y) = 0$ form this curve. Near the marked point, is $y$ a function of $x$?` },
    { say: t`Go up along a vertical line. If $F_y \ne 0$, $F$ is strictly monotone there, so it is 0 only once: one $y$ for each $x$.` },
    { say: t`To get this with its derivative, use $\Phi(x, y) = (x, F(x, y))$. It keeps $x$ and makes the value of $F$ the new height.`, move: 4 },
    { say: t`$\Phi$ straightens the curve to the level line 0. Its determinant is $F_y \ne 0$, so by the inverse function theorem it can be undone.` },
    { say: t`Undo it on the straight line: $(x, 0)$ goes back to $(x, g(x))$. So the curve is the graph of a $C^1$ function $g$.` },
    { say: t`Differentiate $F(x, g(x)) = 0$: $F_x + F_yg' = 0$, so $g' = -\frac{F_x}{F_y}$. With more variables, $Dg = -(D_yF)^{-1}D_xF$.` },
    { say: t`Move the point. Where is $F_y = 0$? There the curve turns back, and $x$ is a function of $y$ instead.` },
  ], controls: [slider('y', 'height', -1.3, 1.3, 0.05, 1.2)],
  draw(g, at, v) {
    const end = at(6), y = mix(1.15, v.y, end), X = (q) => 1.5 * q - q ** 3, P = [X(y), y], Fy = 3 * y * y - 1.5, F = (p) => p[1] ** 3 - 1.5 * p[1] + p[0], s = at(2) * (1 - at(4)), Q = (p) => lerp(p, [p[0], F(p)], s), G = [-0.4, 0.55, 0.85, 1.45];
    flat(g, [0.1, 0], 1.6, () => { g.axes({ o: 0.5 }); const near = 0.75 * (at(2) - at(4)); g.line(range(81, (i) => { const q = -1.6 + i / 25; return [X(q), q]; }), { c: 'blue', w: 3, upto: at(0), o: 1 - 0.75 * at(2) * (1 - at(5)) });
      if (near > 0.01) { range(8).forEach((i) => { const u = G[0] + ((G[1] - G[0]) * i) / 7; g.line(range(13, (k) => Q([u, G[2] + ((G[3] - G[2]) * k) / 12])), { c: 'green', w: 1.2, o: near }); }); range(7).forEach((i) => { const u = G[2] + ((G[3] - G[2]) * i) / 6; g.line(range(13, (k) => Q([G[0] + ((G[1] - G[0]) * k) / 12, u])), { c: 'green', w: 1.2, o: near }); }); }
      g.line(range(31, (i) => { const q = 0.96 + (i / 30) * 0.43; return Q([X(q), q]); }), { c: 'yellow', w: 4, o: at(2) * (1 - end) }); g.line([[P[0], -1.6], [P[0], 1.6]], { c: 'soft', w: 1.5, dash: true, o: only(at, 1) }); if (at(1) && !at(2)) range(4).forEach((i) => { const q = y - 0.6 + i * 0.3, val = F([P[0], q]); g.text(Math.abs(val) < 1e-9 ? '0' : val > 0 ? '+' : '−', [P[0], q], { c: Math.abs(val) < 1e-9 ? 'yellow' : val > 0 ? 'green' : 'red', size: 16, dx: 16, o: each(at(1), i, 4) }); });
      const m = -1 / Fy, d = 0.55 / Math.hypot(1, m), flatT = Math.abs(Fy) < 0.02; g.line(flatT ? [[P[0], y - 0.55], [P[0], y + 0.55]] : [[P[0] - d, y - m * d], [P[0] + d, y + m * d]], { c: 'pink', w: 3, o: at(5) }); g.dot(Q(P), { c: 'yellow', r: 6, o: at(0) }); });
    row(g, 0, t`F(x, y) = y^3 - \tfrac32y + x`, 1 - at(2)); rowR(g, 0, t`F_y = ${n2(Fy)}`, at(1), Math.abs(Fy) < 0.05 ? 'red' : 'yellow'); row(g, 0, t`\Phi(x, y) = (x, F(x, y))`, at(2) * (1 - end), 'green'); math(g, t`\det D\Phi = \det\begin{pmatrix}1 & 0 \\ F_x & F_y\end{pmatrix} = F_y`, 14, 272, { c: 'green', size: 15, o: only(at, 3) }); row(g, 1, t`\Phi^{-1}(x, 0) = (x, g(x))`, only(at, 4), 'yellow'); row(g, 1, t`g' = -\tfrac{F_x}{F_y} = ${Math.abs(Fy) < 0.02 ? t`\text{undefined}` : n2(-1 / Fy)}`, at(5), 'pink'); row(g, 0, t`x = \tfrac32y - y^3`, end);
  } },
  '14.5': { title: 'Constant rank straightens a map', beats: [
    { say: t`A map of the plane whose derivative has rank 1 everywhere. The whole square is pressed onto one curve.` },
    { say: t`Each of these lines goes to a single point. Along them the map does not change: that is the direction the derivative kills.` },
    { say: t`New coordinates on the left: $p$, the first component of $f$, and a second one that runs along the lines.`, move: 4 },
    { say: t`Now $f(p, q) = (p, w(p, q))$. If $w$ still changed with $q$, the rank would be 2. So rank 1 at all points near makes $w$ a function of $p$ alone.` },
    { say: t`On the right, slide each point down by $w(p)$. The curve becomes straight, and the map is $(p, q) \mapsto (p, 0)$.`, move: 4 },
    { say: t`Rank 1 at the single point is not enough. $(x, y^2)$ has rank 1 at 0 and rank 2 nearby, and the square is folded, not flattened.` },
    { say: t`Weaken the fold: $(x, s\,y^2)$. Only $s = 0$ gives constant rank. How much of the plane does the image fill?` },
  ], controls: [slider('s', '$s$', 0, 1, 0.05, 0.5)],
  draw(g, at, v) {
    const last = at(5), end = at(6), s = mix(last, v.s, end), A = at(2) * (1 - last), B = at(4) * (1 - last), C = ['blue', 'pink', 'green', 'yellow', 'red'], w = (p) => 0.7 * Math.sin(1.6 * p), pre = (p, q) => lerp([(p - 0.7 * q) * 0.9, q], [p, q], A), fold = last > 0.5;
    g.panel(L, [-1.35, 1.35, -1.35, 1.35], () => { g.axes({ o: 0.4 }); if (!fold) range(5).forEach((i) => { const p = -0.9 + 0.45 * i; g.line([pre(p, -1), pre(p, 1)], { c: C[i], w: 2.5, o: 0.25 + 0.75 * at(1) }); }); else grid(g, id, O, 1, { c: 'blue', w: 1.3 }); if (!fold) range(5).forEach((i) => { const q = -1 + 0.5 * i; g.line([pre(-0.9, q), pre(0.9, q)], { c: 'faint', w: 1.3 }); }); }, true);
    g.panel(R, [-1.35, 1.35, -1.35, 1.35], () => { g.axes({ o: 0.4 }); if (!fold) { const c = (p) => [p, w(p) * (1 - B)]; g.line(range(41, (i) => c(-1.1 + (2.2 * i) / 40)), { c: 'soft', w: 2, upto: at(0) }); range(5).forEach((i) => { const p = -0.9 + 0.45 * i; if (at(0) < 1) g.line([lerp(pre(p, -1), c(p), at(0)), lerp(pre(p, 1), c(p), at(0))], { c: C[i], w: 2.5 }); g.dot(c(p), { c: C[i], r: 5, o: at(0) }); }); } else grid(g, ([x, y]) => [x, s * y * y], O, 1, { c: 'blue', w: 1.3 }); }, true);
    row(g, 0, t`f = (p, w(p, q)), \quad Df = \begin{pmatrix}1 & 0 \\ w_p & w_q\end{pmatrix}`, only(at, 3), 'ink', 15); row(g, 0, t`\text{one line, one point}`, only(at, 1), 'yellow'); row(g, 2, t`\text{rank } 1 \ \Rightarrow\ w_q = 0`, only(at, 3), 'yellow'); row(g, 0, t`\text{the map only forgets } q`, only(at, 4), 'yellow'); row(g, 0, t`f(x, y) = (x,\ ${s > 0.995 ? '' : n2(s)}y^2)`, last); row(g, 1, t`\text{rank } 1 \text{ on } y = 0, \text{ rank } ${s > 0.001 ? 2 : 1} \text{ elsewhere}`, last, s > 0.001 ? 'red' : 'green');
  } },
  '14.6': { title: 'Directions inside a level set', beats: [
    { say: t`A point moves inside the level set $F = c$. The value of $F$ does not change on the way.` },
    { say: t`So by the chain rule $DF_a$ kills its velocity. Every direction inside the set lies in $\ker DF_a$, at right angles to the gradient.` },
    { say: t`Conversely, take a vector in the kernel. The straight step along it leaves the set, but only slightly.` },
    { say: t`Where $DF_a$ is onto, the set is a graph. Push the straight path onto it: the velocity stays the same. So the kernel is exactly the set of directions.` },
    { say: t`Change the level until the gradient vanishes at a point of the set. There the curve crosses itself: the kernel is everything, the directions are only two lines.`, move: 4 },
    { say: t`Counting: $n$ variables, $m$ independent equations, dimension $n - m$. Orthogonal $2 \times 2$ matrices: $4 - 3 = 1$, a turning angle.` },
    { say: t`Change the level of $F = x^3 - 3x + y^2$. At which two levels is the set not a smooth curve?` },
  ], controls: [slider('c', 'level', -2.6, 3, 0.1, 0, n1)],
  draw(g, at, v) {
    const end = at(6), lev = at(4) * (1 - at(5)), c = mix(mix(1, 2, lev), v.c, end), F = (x) => c - x ** 3 + 3 * x, turn = at(5) * (1 - end), o = 1 - turn, x0 = 0.55 - 1.4 * (1 - at(0)), y0 = Math.sqrt(Math.max(0, F(x0))), gr = [3 * x0 * x0 - 3, 2 * y0], T = [-gr[1], gr[0]].map((z) => z / Math.hypot(...gr)), a = [x0, y0], k = 1.1;
    flat(g, [0.1, 0.15], 2.45, () => { g.axes({ o: 0.4 * o }); if (o > 0) { for (const s of [1, -1]) { let run = []; const flush = () => { if (run.length > 1) g.line(run, { c: 'blue', w: 3, o }); run = []; }; range(521).forEach((i) => { const x = -2.6 + i / 100, q = F(x); if (q >= 0) run.push([x, s * Math.sqrt(q)]); else if (run.length) { run.push([x, 0]); flush(); } else if (F(x + 0.01) > 0) run.push([x, 0]); }); flush(); }
      const e = (1 - at(4)); g.dot(a, { c: 'yellow', r: 6, o: e * o }); g.arrow(a, add(a, by(0.18, gr)), { c: 'red', w: 3, o: at(1) * e * o }); g.arrow(a, add(a, by(-k, T)), { c: 'green', w: 3.5, o: at(1) * e * o }); if (at(2) > 0 && e > 0) { const q = at(2) * 1.1, p = add(a, by(-q, T)), on = [p[0], Math.sqrt(Math.max(0, F(p[0])))]; g.dot(lerp(p, on, at(3)), { c: 'pink', r: 6, o: e }); g.line([p, on], { c: 'pink', w: 2, dash: true, o: e }); }
      const X = lev; if (X > 0.9) for (const s of [1, -1]) g.line([[-1 - 0.8, -s * 0.8 * Math.sqrt(3)], [-1 + 0.8, s * 0.8 * Math.sqrt(3)]], { c: 'green', w: 2, dash: true, o: (X - 0.9) * 10 }); }
      if (turn > 0) { const q = 2.2 * at(5), u = dir(q, 1.6), w = dir(q + PI / 2, 1.6); g.circle(O, 1.6, { c: 'soft', w: 1.5, o: turn }); g.arrow(O, u, { c: 'blue', w: 4, o: turn }); g.arrow(O, w, { c: 'pink', w: 4, o: turn }); } });
    row(g, 0, t`DF_a\,p'(0) = 0`, only(at, 1, 3), 'green'); rowR(g, 0, t`F = x^3 - 3x + y^2`, o * (1 - end), 'blue'); row(g, 1, t`p(t) = (a_1 + th,\ g(a_1 + th))`, only(at, 3), 'pink'); row(g, 0, t`\text{level } 2`, lev, 'yellow'); row(g, 0, t`A^TA = I \text{: two lengths, one right angle}`, turn); row(g, 0, t`x^3 - 3x + y^2 = ${n1(c)}`, end, 'blue'); const sing = Math.abs(Math.abs(c) - 2) < 0.02; row(g, 1, sing ? t`\text{the gradient is } 0 \text{ at a point of the set}` : t`\text{a smooth curve}`, end, sing ? 'red' : 'green');
  } },
  '14.7': { title: 'Why the gradients line up', beats: [
    { say: t`Walk along the constraint curve $g = 0$ and look for the greatest value of $f$. The grey lines are the levels of $f$.` },
    { say: t`While the walk crosses levels, one direction improves $f$. So we are not at the best point yet.`, move: 4 },
    { say: t`At the best point $f$ has slope 0 along the curve: $\nabla f$ is at right angles to the direction of the curve. So is $\nabla g$. They lie on one line.` },
    { say: t`In general: every $v$ orthogonal to all $\nabla g_i$ is the velocity of a curve in the set. So $\nabla f \cdot v = 0$, and $\nabla f$ lies in the span of the $\nabla g_i$.` },
    { say: t`That needs independent gradients. On $x^2 = y^3$ the least $y$ is at the cusp, where $\nabla g = 0$. No curve passes there with a sideways velocity.` },
    { say: 'So collect the solutions of the equations and the singular points of the constraint, and compare the values there. On a compact set a best point exists.' },
    { say: t`Move along the ellipse yourself. The gradients point the same way at the best point, and in opposite ways at the worst.` },
  ], controls: [slider('a', 'place', 0, 360, 5, 90, (x) => `${x}°`)],
  draw(g, at, v) {
    const end = at(6), cusp = only(at, 4, 5), o = 1 - cusp, best = Math.atan2(1.0 * 1, 1.6 * 0.8), th = end ? (v.a * PI) / 180 : mix(2.6, best, at(1)), E = (q) => [1.6 * Math.cos(q), Math.sin(q)], p = E(th), gg = [p[0] / 1.28, 2 * p[1]], G = by(0.62 / len(gg), gg), Fg = [0.8, 1], Fn = by(0.95 / len(Fg), Fg), f = (q) => 0.8 * q[0] + q[1], cos = clamp((gg[0] * Fg[0] + gg[1] * Fg[1]) / len(gg) / len(Fg), -1, 1);
    flat(g, [0, 0], 1.7, () => { if (o > 0) { range(11).forEach((i) => { const c = -2.5 + i * 0.5; g.line([[-3.3, c + 2.64], [3.3, c - 2.64]], { c: 'faint', w: 1.2, o }); }); const c = f(p); g.line([[-3.3, c + 2.64], [3.3, c - 2.64]], { c: 'yellow', w: 2, o: o * at(0) }); g.line(range(73, (i) => E((i * PI) / 36)), { c: 'blue', w: 3, o, upto: at(0) }); g.dot(p, { c: 'yellow', r: 6, o: o * at(0) }); g.arrow(p, add(p, Fn), { c: 'green', w: 3.5, o: o * at(0) }); g.arrow(p, add(p, G), { c: 'blue', w: 3.5, o: o * at(2) }); const d = [-1.6 * Math.sin(th), Math.cos(th)], u = by(0.6 / len(d), d); g.arrow(p, add(p, by(-1, u)), { c: 'pink', w: 3, o: o * only(at, 1) * (1 - during(at(1), 0.8, 1)) }); g.line([add(p, u), add(p, by(-1, u))], { c: 'pink', w: 3, o: o * only(at, 2, 3) }); }
      if (cusp > 0) { g.line(range(81, (i) => { const x = -1.9 + (3.8 * i) / 80; return [x, Math.cbrt(x * x) - 0.6]; }), { c: 'blue', w: 3, o: cusp, upto: at(4) }); if (at(5) > 0) { const x = 1.8 * Math.cos(PI * at(5)); g.dot([x, Math.cbrt(x * x) - 0.6], { c: 'pink', r: 6, o: cusp }); } g.dot([0, -0.6], { c: 'yellow', r: 6, o: cusp }); g.arrow([0, -0.6], [0, 0.35], { c: 'green', w: 3.5, o: cusp }); g.line([[-3.3, -0.6], [3.3, -0.6]], { c: 'faint', w: 1.5, dash: true, o: cusp }); } });
    row(g, 0, t`f = ${n2(f(p))}`, o * at(0), 'yellow'); rowR(g, 0, t`\nabla f \text{ and } \nabla g \text{: } ${((Math.acos(cos) * 180) / PI).toFixed(0)}^\circ`, o * at(2), 'green'); row(g, 1, t`\nabla f = \lambda\nabla g`, only(at, 2), 'yellow', 17); row(g, 1, t`\nabla f \in \big(\text{span}^\perp\big)^\perp = \text{span}(\nabla g_1, \dots, \nabla g_m)`, only(at, 3), 'yellow', 15); row(g, 0, t`\nabla g = 0, \quad \nabla f \ne 0`, cusp, 'red'); row(g, 1, t`\nabla f = \lambda \cdot 0 \text{ has no solution}`, cusp, 'red');
  } },
  '14.8': { title: 'Two theorems from one rule', beats: [
    { say: t`For a symmetric $A$, give each unit vector $x$ the number $x \cdot Ax$, drawn as a length in that direction. The circle is compact, so there is a greatest one.` },
    { say: t`There Lagrange gives $2Ax = \lambda \cdot 2x$. So $x$ is an eigenvector, found without any polynomial.`, move: 4 },
    { say: t`The greatest value is $x \cdot \lambda x = \lambda$. Every other eigenvalue is also a value on the circle, so $\lambda$ is the largest.` },
    { say: t`Second use. Two columns of length 1 span a parallelogram. Its area is the determinant. How large can it be?` },
    { say: t`Keep all columns but one. The determinant is then $a_j \cdot c_j$, linear in $a_j$. On the sphere it is greatest when $a_j$ is parallel to $c_j$.` },
    { say: t`And $c_j$ is orthogonal to the other columns. So at the maximum all columns are orthogonal, and $|\det A| = 1$. That is Hadamard’s inequality.` },
    { say: 'Turn the second column. In three dimensions the same picture shows a box: it is largest when all its angles are right.' },
  ], controls: [slider('a', 'angle', 0, 180, 5, 50, (x) => `${x}°`)],
  draw(g, at, v) {
    const one = 1 - at(3), end = at(6), A = [[1, 0.6], [0.6, 0.3]], q = (a) => { const u = dir(a); const w = act(A, u); return u[0] * w[0] + u[1] * w[1]; }, top = Math.atan2(1.2, 0.7) / 2, th = mix(2.4, top, at(1)), x = dir(th), Ax = act(A, x);
    flat(g, [0, one > 0 ? 0 : 0.35], one > 0 ? 1.55 : 1.1, () => { if (one > 0) { g.axes({ o: 0.4 * one }); g.circle(O, 1, { c: 'soft', w: 1.5, o: one }); const S = range(73, (i) => { const a = (i * PI) / 36; return dir(a, Math.abs(q(a))); }); g.line(S, { c: 'blue', w: 2.5, upto: at(0), o: one }); g.arrow(O, x, { c: 'yellow', w: 3, o: one }); g.arrow(O, Ax, { c: 'pink', w: 4, o: one * at(1) }); if (at(2) > 0) { const y = dir(top + PI / 2), Ay = act(A, y); g.arrow(O, y, { c: 'yellow', w: 2, o: one * at(2) }); g.arrow(O, Ay, { c: 'pink', w: 3, o: one * at(2) }); } }
      const T = at(3); if (T > 0) { const a = [1, 0], b = dir(mix(mix(0.75, PI / 2, at(5)), (v.a * PI) / 180, end)); g.circle(O, 1, { c: 'soft', w: 1, dash: true, o: T * 0.7 }); g.poly([O, a, add(a, b), b], { c: 'green', w: 1.5, fill: 0.2, o: T }); g.arrow(O, a, { c: 'blue', w: 4, o: T }); g.arrow(O, b, { c: 'yellow', w: 4, o: T }); g.arrow(O, [0, 1], { c: 'pink', w: 2.5, o: at(4) }); } });
    const ang = mix(mix(0.75, PI / 2, at(5)), (v.a * PI) / 180, end); row(g, 0, t`x \cdot Ax = ${n2(q(th))}`, one, 'blue'); row(g, 1, t`Ax = \lambda x, \quad \lambda = ${n2(q(top))}`, at(1) * one * during(at(1), 0.8, 1), 'pink'); row(g, 2, t`\text{the other eigenvalue} = ${n2(q(top + PI / 2))}`, at(2) * one); row(g, 0, t`\det A = ${n2(Math.sin(ang))}`, at(3), 'green'); row(g, 1, t`\det A = a_j \cdot c_j`, at(4), 'pink'); row(g, 2, t`|\det A| \le |a_1||a_2| \cdots |a_n|`, at(5), 'yellow');
  } },
  '14.9': { title: 'Following a root', beats: [
    { say: t`A polynomial $p$ with a simple root at 1. Now add a little: $p(t) + s$. The graph moves up, and the root moves.` },
    { say: t`$F(r, s) = p(r) + s = 0$ and $F_r = p'(1) \ne 0$. So the root is a smooth function $r(s)$, although nobody solves the equation.`, move: 4 },
    { say: t`To first order, use the tangent: $p'(1)A + 1 = 0$. So $A = -\frac{1}{p'(1)}$.` },
    { say: t`To second order the curve bends away from the tangent: $p'(1)B + \frac12p''(1)A^2 = 0$. Each coefficient comes from a linear equation.` },
    { say: t`At a double root $p' = 0$ and the theorem is silent. A small $s$ makes the root split in two, or vanish, at speed without bound.`, move: 4 },
    { say: t`The same trick gives square roots of matrices: $X^2 = I + sH$ starts with $X = I + \frac s2H - \frac{s^2}{8}H^2$.` },
    { say: t`Change $s$ and compare. When do the approximations fail, and why there?` },
  ], controls: [slider('s', '$s$', -0.6, 0.4, 0.02, 0.2)],
  draw(g, at, v) {
    const end = at(6), dbl = only(at, 4), s = at(6) ? mix(0.2, v.s, end) : at(5) ? 0.2 * at(5) : dbl ? 0.15 * Math.cos(PI * at(4)) : 0.3 * at(0) - 0.48 * Math.sin(PI * at(1)), p = (x) => 0.5 * (x - 1) * (x + 1.4) * (x + 0.2), d1 = 0.5 * 2.4 * 1.2, d2 = 0.5 * 2 * (2.4 + 1.2), A = -1 / d1, B = (-0.5 * d2 * A * A) / d1, root = (() => { let x = 1; for (let i = 0; i < 60; i++) { const h = 1e-5; x -= (p(x) + s) / ((p(x + h) - p(x - h)) / (2 * h)); } return x; })(), D = (x) => 0.6 * (x - 0.6) ** 2 * (x + 1.5);
    pic(g, [-1.75, 1.75, -0.95, 1.1], () => { g.axes({ o: 0.6 }); if (!dbl) { g.plot(p, -1.75, 1.75, { c: 'soft', w: 1.5, dash: true }); g.plot((x) => p(x) + s, -1.75, 1.75, { c: 'blue', w: 3 }); g.dot([1, 0], { c: 'soft', r: 5 }); if (Math.abs(p(root) + s) < 1e-6 && root > 0.4) g.dot([root, 0], { c: 'yellow', r: 6 }); g.line([[0.3, -0.7 * d1 + s], [1.6, 0.6 * d1 + s]], { c: 'green', w: 2, o: at(2) * (1 - at(5)) + end }); g.dot([1 + A * s, 0], { c: 'green', r: 5, ring: true, o: at(2) * (1 - at(5)) + end }); g.dot([1 + A * s + B * s * s, 0], { c: 'pink', r: 5, ring: true, o: at(3) * (1 - at(5)) + end }); } else { g.plot(D, -1.75, 1.75, { c: 'soft', w: 1.5, dash: true, o: dbl }); g.plot((x) => D(x) + s, -1.75, 1.75, { c: 'red', w: 3, o: dbl }); } });
    row(g, 0, t`p(r) + s = 0, \quad s = ${n2(s)}`, 1 - at(5) + end); rowR(g, 0, root > 0.4 && Math.abs(p(root) + s) < 1e-6 ? t`r = ${n3(root)}` : t`\text{no root left here}`, (1 - at(4)) + end, 'yellow'); row(g, 1, t`1 + As = ${n3(1 + A * s)}`, at(2) * (1 - at(4)) + end, 'green'); rowR(g, 1, t`1 + As + Bs^2 = ${n3(1 + A * s + B * s * s)}`, at(3) * (1 - at(4)) + end, 'pink'); row(g, 1, t`p'(r) = 0`, dbl, 'red'); row(g, 0, t`2S' = H, \quad 2S'' + 2S'^2 = 0`, only(at, 5), 'yellow'); row(g, 1, t`S(s) = I + \tfrac s2H - \tfrac{s^2}{8}H^2 + \dots`, only(at, 5));
  } },
  '14.10': { title: 'From one point to the whole plane', beats: [
    { say: t`Is a map that can be undone near every point a bijection of the plane? The map $(e^{x/2}, y)$ can be undone near each point, but it reaches only a half plane.` },
    { say: t`What went wrong: far away points on the left do not go far away. They pile up at the edge.` },
    { say: t`Hadamard’s theorem, not proved here: if $Df$ is invertible everywhere and $|f(x)| \to \infty$ as $|x| \to \infty$, then $f$ is a bijection with a $C^1$ inverse.` },
    { say: t`Example: $(x + b\sin y,\ y + c\sin x)$ with $|bc| < 1$. The determinant $1 - bc\cos x\cos y$ stays positive, and the change is bounded.`, move: 4 },
    { say: t`The other gap: points with gradient 0. For $y^3 = x^2$ the theorem is silent, yet the set is a graph over $x$.` },
    { say: t`For $y^m = x^n$ take an odd root. If $m$ or $n$ is odd, one variable is a function of the other. If both are even, two branches meet.` },
    { say: 'Choose the exponents and check the rule on the picture.' },
  ], controls: [slider('m', '$m$', 2, 5, 1, 3, (x) => x.toFixed(0)), slider('n', '$n$', 2, 6, 1, 2, (x) => x.toFixed(0))],
  draw(g, at, v) {
    const end = at(6), cur = at(4), m = end > 0.5 ? v.m : at(5) > 0.5 ? 2 : 3, n = end > 0.5 ? v.n : at(5) > 0.5 ? 4 : 2, o = 1 - cur, sn = at(3), rad = mix(1.2, 2.4, at(2)), go = at(4) * (end ? end : at(5) > 0.5 ? during(at(5), 0.5, 1) : 1 - during(at(5), 0, 0.5));
    if (o > 0) { g.panel(L, [-2.6, 2.6, -2.6, 2.6], () => { g.axes({ o: 0.4 * o }); grid(g, id, O, 2.2, { c: 'blue', w: 1.3, o }); g.circle(O, rad, { c: 'yellow', w: 2, dash: true, o: o * at(1) }); }, true); const f = ([x, y]) => (sn > 0 ? [x + 0.8 * sn * Math.sin(y), y + 0.8 * sn * Math.sin(x)] : lerp([x, y], [Math.exp(x / 2), y], at(0))); g.panel(R, [-2.8, 2.8, -2.8, 2.8], () => { g.axes({ o: 0.4 * o }); grid(g, f, O, 2.2, { c: 'blue', w: 1.3, o }); g.line([[0, -2.8], [0, 2.8]], { c: 'red', w: 2.5, o: at(1) * (1 - sn) * o }); g.line(range(73, (i) => f(dir((i * PI) / 36, rad))), { c: 'yellow', w: 2, dash: true, o: o * at(1) }); }, true); }
    if (cur > 0) flat(g, O, 1.3, () => { g.axes({ o: 0.5 * cur }); const pts = (a, b) => range(121, (i) => { const u = -1.3 + (2.6 * i) / 120; const r = u ** b; return [u, r >= 0 ? r ** (1 / a) : a % 2 ? -((-r) ** (1 / a)) : NaN]; }).filter((p) => Number.isFinite(p[1])); if (m % 2) g.line(pts(m, n), { c: 'blue', w: 3, o: cur, upto: go }); else if (n % 2) g.line(range(121, (i) => { const y = -1.3 + (2.6 * i) / 120; return [(y ** m) ** (1 / n), y]; }), { c: 'blue', w: 3, o: cur, upto: go }); else { g.line(pts(m, n), { c: 'blue', w: 3, o: cur, upto: go }); g.line(pts(m, n).map(([x, y]) => [x, -y]), { c: 'pink', w: 3, o: cur, upto: go }); } g.dot(O, { c: 'yellow', r: 6, o: cur }); });
    row(g, 0, t`f(x, y) = (e^{x/2}, y)`, only(at, 0, 2)); row(g, 1, t`|f| \text{ stays small although } x \to -\infty`, only(at, 1, 2), 'red'); row(g, 0, t`f = (x + b\sin y,\ y + c\sin x)`, only(at, 3)); row(g, 1, t`\det Df = 1 - bc\cos x\cos y > 0`, only(at, 3), 'green'); row(g, 0, t`y^${m} = x^${n}`, cur, 'blue', 17); row(g, 1, m % 2 ? t`y \text{ is a function of } x` : n % 2 ? t`x \text{ is a function of } y` : t`\text{two branches: no graph}`, cur, m % 2 || n % 2 ? 'green' : 'red');
  } },
  '14.11': { title: 'Best, worst or neither', beats: [
    { say: t`At $P$ the gradients line up: $\nabla f = \lambda\nabla g$. Blue is the curve $g = 0$, yellow the level of $f$ through $P$. Is $f$ smallest at $P$, greatest, or neither?` },
    { say: t`Walk along the curve and draw the values of $f$ on the right. The slope at $P$ is 0. So the second derivative decides.` },
    { say: t`It has two sources. The function $f$ bends by itself, and the path turns.` },
    { say: t`A trick joins them. On the curve $g = 0$, so $f$ has the same values there as $L = f - \lambda g$. And $L$ has gradient 0 at $P$.` },
    { say: t`So for $L$ the turn of the path does not count. With the unit direction $v$ of the curve, the second derivative is $v \cdot D^2L\,v$.` },
    { say: t`Only this $v$ counts. Here $L$ gets negative in the red part, but near $P$ the curve does not go there. $P$ is still a minimum.` },
    { say: t`In $\mathbb R^n$: if $v \cdot D^2L(P)\,v > 0$ for all $v \ne 0$ at right angles to all $\nabla g_i(P)$, then $P$ is a strict local minimum of $f$ on the set.` },
    { say: t`Change both bends. $P$ is a strict minimum exactly if the curve bends up more than the yellow level does.` },
  ], controls: [slider('a', '$a$', -1, 1, 0.05, 0.4), slider('c', '$c$', -1, 1, 0.05, -0.8)],
  draw(g, at, v) {
    const end = at(7), sp = only(at, 6), o = 1 - at(6) + end, a = mix(0.5, v.a, end), c = mix(0.3, v.c, end), q = at(5) * (1 - end), px = 1.4 * Math.sin(2 * PI * at(1)), V = [-1.6, 1.6, -1.4, 1.8], along = (x) => (a + c) * x * x - q * a * a * x ** 4, lv = 1 - at(3) + end;
    if (o > 0) { g.panel(L, V, () => { g.axes({ o: 0.4 * o }); if (lv > 0) { range(7, (i) => { const s = -1.5 + i / 2; if (s) g.plot((x) => s - c * x * x, -1.6, 1.6, { c: 'soft', w: 1, o: 0.5 * o * lv }); }); g.plot((x) => -c * x * x, -1.6, 1.6, { c: 'yellow', w: 2.5, o: o * lv * during(at(0), 0.6, 1) }); } const lin = only(at, 3, 4); if (lin > 0) for (const x of [-1.4, -1, -0.5, 0.5, 1, 1.4]) g.line([[x, -1.4], [x, 1.8]], { c: 'green', w: 1.2, o: 0.6 * lin }); if (q > 0) { const m = Math.sqrt(Math.max(0.05, a + c)); for (const s of [1, -1]) g.poly([[0, 0], [2 / m, 2 * s], [-2 / m, 2 * s]], { c: 'red', w: 0, fill: 0.2, o: o * q }); } g.plot((x) => a * x * x, -1.6, -1.59 + 3.19 * clamp(1.6 * at(0)), { c: 'blue', w: 3, o }); const dirv = only(at, 4, 5); if (dirv > 0) g.arrow([0, 0], [0.9, 0], { c: 'pink', w: 4, o: dirv }); g.dot([px, a * px * px], { c: 'ink', r: 5, o }); }, true);
      g.panel(R, V, () => { g.axes({ o: 0.4 * o }); const two = only(at, 2); if (two > 0) { g.plot((x) => c * x * x, -1.6, 1.6, { c: 'pink', w: 2, o: two }); g.plot((x) => a * x * x, -1.6, 1.6, { c: 'blue', w: 2, dash: true, o: two }); } g.plot(along, -1.6, 1.6, { c: 'yellow', w: 3, o: o * at(1) }); g.dot([px, along(px)], { c: 'ink', r: 5, o: o * at(1) }); }, true); }
    if (sp > 0) flat(g, [0, 0.2], 1.3, () => { g.line(range(49, (i) => [1.7 * Math.cos((i * PI) / 24), 0.5 * Math.sin((i * PI) / 24)]), { c: 'blue', w: 2, o: sp }); range(8, (i) => { const u = (i * PI) / 4 + 0.2; g.arrow([0, 0], [1.4 * Math.cos(u), 0.41 * Math.sin(u)], { c: 'pink', w: 2.5, o: sp * each(at(6), i, 8) }); }); g.arrow([0, 0], [0, 1.2], { c: 'green', w: 3.5, o: sp }); g.tex(t`\nabla g`, [0.22, 1.1], { c: 'green', size: 15, o: sp }); });
    row(g, 0, t`f = y + ${n1(c)}\,x^2, \quad g = y - ${n1(a)}\,x^2, \quad \lambda = 1`, 1 - at(2)); row(g, 0, t`\text{pink: } f \text{ bends, } 2 \cdot 0.3`, only(at, 2), 'pink'); row(g, 1, t`\text{blue: the path turns, } 2 \cdot 0.5`, only(at, 2), 'blue'); row(g, 2, t`\text{together } f'' = 1.6`, only(at, 2), 'yellow'); row(g, 0, t`L = f - \lambda g = 0.8\,x^2`, only(at, 3, 4), 'green'); row(g, 1, t`v = (1, 0): \quad v \cdot D^2L\,v = 1.6`, only(at, 4), 'pink'); row(g, 0, t`L = 0.8\,x^2 - y^2`, only(at, 5), 'green'); row(g, 1, t`\text{on the curve: } 0.8\,x^2 - 0.25\,x^4`, only(at, 5), 'yellow'); row(g, 0, t`\nabla g_i(P) \text{ independent}, \quad \nabla L(P) = 0`, sp, 'green'); row(g, 1, t`v \perp \nabla g_i(P), \; v \ne 0 \implies v \cdot D^2L(P)\,v > 0`, sp, 'pink');
    if (end) { const b = Math.round((a + c) * 100) / 100; row(g, 0, t`\text{blue } y = ax^2, \quad \text{yellow } y = -cx^2`, end); row(g, 1, t`f'' = 2(a + c) = ${n2(2 * b)}`, end, 'yellow'); row(g, 2, b > 0 ? t`\text{strict minimum}` : b < 0 ? t`\text{strict maximum}` : t`f \text{ is constant on the curve}`, end, b > 0 ? 'green' : 'red'); }
  } },
};
