// Chapter 12, first part: smooth and singular cubics, the group law, points of finite order.
import { boxes, chooser, clamp, clock, gcd, hud, inv, isPrime, lerp, leg, math, mod, notes, pm, primesTo, pw, range, slider, vis } from './lib.js';
const { abs, max, min, sqrt, round, log10 } = Math;
/** Axes for a curve: unit sizes sx, sy, and the place of the origin. */
export const frame = (g, { x0 = 200, y0 = 110, sx = 34, sy = 14, l = 14, r = 386, t = 8, b = 212, o = 1 } = {}) => { hud(g); const X = (x) => x0 + sx * x, Y = (y) => y0 - sy * y; if (o > 0) { g.line([[l, y0], [r, y0]], { c: 'faint', w: 1.6, o }); g.line([[x0, t], [x0, b]], { c: 'faint', w: 1.6, o }); } return { X, Y, sx, sy, l, r, t, b, x0, y0 }; };
/** The real points of y^2 = f(x) inside the frame; upto draws them from the left. */
export const cubic = (g, F, f, { c = 'blue', w = 2.8, o = 1, upto = 1 } = {}) => {
  if (o <= 0 || upto <= 0) return; const lo = (F.l - F.x0) / F.sx, hi = lo + ((F.r - F.l) / F.sx) * clamp(upto), top = min(F.y0 - F.t, F.b - F.y0) / F.sy, n = 420, ok = (x) => f(x) >= 0 && f(x) <= top * top, edge = (a, b) => { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; } return a; }; let run = null; const runs = [];
  for (let i = 0; i <= n; i++) { const x = lo + ((hi - lo) * i) / n; if (ok(x)) { if (!run) run = [i ? edge(x, x - (hi - lo) / n) : x]; run.push(x); } else if (run) { run.push(edge(run.at(-1), x)); runs.push(run); run = null; } } if (run) runs.push(run);
  for (const l of runs) { const fine = [...range(12, (i) => l[0] + (l[1] - l[0]) * (i / 12) ** 2), ...l.slice(1, -1), ...range(12, (i) => l.at(-1) - (l.at(-1) - l.at(-2)) * ((11 - i) / 12) ** 2)], y = (x) => sqrt(max(0, f(x))), up = fine.map((x) => [F.X(x), F.Y(y(x))]), dn = fine.map((x) => [F.X(x), F.Y(-y(x))]); g.line(f(l[0]) < 1e-3 ? [...up.reverse(), ...dn] : up, { c, w, o }); if (f(l[0]) >= 1e-3) g.line(dn, { c, w, o }); if (f(l.at(-1)) < 1e-3) g.line([[F.X(l.at(-1)), F.Y(y(l.at(-1)))], [F.X(l.at(-1)), F.Y(-y(l.at(-1)))]], { c, w, o }); }
};
/** A named point. */
export const spot = (g, F, [x, y], name, { c = 'yellow', o = 1, dx = 12, dy = -12, r = 5 } = {}) => { if (o <= 0) return; g.dot([F.X(x), F.Y(y)], { c, r, o }); if (name) math(g, name, F.X(x) + dx, F.Y(y) + dy, { size: 15, c, o }); };
/** A line of slope m through (x, y) from x = a to x = b. */
export const chord = (g, F, [x, y], m, a, b, { c = 'soft', o = 1, w = 2, upto = 1 } = {}) => { if (m) { const e = [F.y0 - F.t, F.y0 - F.b].map((h) => x + (h / F.sy - y) / m); a = max(a, min(...e)); b = min(b, max(...e)); } if (o > 0 && upto > 0 && b > a) g.line([[F.X(a), F.Y(y + m * (a - x))], lerp([F.X(a), F.Y(y + m * (a - x))], [F.X(b), F.Y(y + m * (b - x))], clamp(upto))], { c, w, o }); };
/** Adding on y^2 = x^3 + a x + b mod p; null is the point at infinity. */
export const addM = (p, a, P, Q) => { if (!P) return Q; if (!Q) return P; const [x, y] = P, [u, v] = Q; if (x === u && (y + v) % p === 0) return null; const m = x === u ? mod((3 * x * x + a) * inv(2 * y, p), p) : mod((v - y) * inv(u - x, p), p), z = mod(m * m - x - u, p); return [z, mod(m * (x - z) - y, p)]; };
export const ptsM = (p, f) => range(p).flatMap((x) => range(p).filter((y) => mod(y * y - f(x), p) === 0).map((y) => [x, y]));
/** Dots for pairs mod p in a square of side w. */
export const gridM = (g, p, pts, { x = 95, y = 14, w = 196, o = 1, t = 1, look = () => ({}), faint = true } = {}) => { hud(g); const s = w / p, at = ([a, b]) => [x + s * (a + 0.5), y + w - s * (b + 0.5)]; if (o <= 0) return at; if (faint && p < 24) range(p * p).forEach((i) => g.dot(at([i % p, Math.floor(i / p)]), { c: 'faint', r: 1.5, o })); g.rect(x, y, w, w, { c: 'faint', w: 1.2, fill: 0, o }); pts.forEach((q, i) => { const l = look(q, i) ?? {}; g.dot(at(q), { c: l.c ?? 'blue', r: l.r ?? max(2, min(6.5, s * 0.32)), o: o * (l.o ?? 1) * clamp(t * (pts.length + 2) - i) }); }); return at; };
const tx = (a, b) => `y^2 = x^3${pm(a, 'x')}${pm(b)}`;
// Fractions as pairs of BigInt, for the size of multiples.
const bg = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; }, q = (n, d) => { const e = bg(n, d) * (d < 0n ? -1n : 1n); return [n / e, d / e]; }, qa = (a, b, s = 1n) => q(a[0] * b[1] + s * b[0] * a[1], a[1] * b[1]), qm = (a, b) => q(a[0] * b[0], a[1] * b[1]), qd = (a, b) => q(a[0] * b[1], a[1] * b[0]);
export const addQ = (a, P, Q) => { if (!P) return Q; if (!Q) return P; const [x, y] = P, [u, v] = Q, same = x[0] === u[0] && x[1] === u[1]; if (same && (y[0] !== v[0] || y[0] === 0n)) return null; const m = same ? qd(qa(qm([3n, 1n], qm(x, x)), [BigInt(a), 1n]), qm([2n, 1n], y)) : qd(qa(v, y, -1n), qa(u, x, -1n)), z = qa(qa(qm(m, m), x, -1n), u, -1n); return [z, qa(qm(m, qa(x, z, -1n)), y, -1n)]; };
export const mults = (a, P, n) => { const p = P.map((t) => [BigInt(t), 1n]), o = [p]; while (o.length < n) o.push(addQ(a, o.at(-1), p)); return o; }, digits = ([n]) => String(n[0] < 0n ? -n[0] : n[0]).length;
const T2 = mults(0, [3, 5], 12), T1 = mults(-2, [1, 1], 12), T6 = mults(0, [2, 3], 12);
/** Order of (0, 0) on y^2 + (1 - v)xy - uy = x^3 - ux^2, read off modulo a large prime. */
const tateOrder = (u, v) => { const p = 10007, d = (() => { const a1 = 1 - v, b2 = a1 * a1 - 4 * u, b4 = -a1 * u, b6 = u * u; return 9 * b2 * b4 * b6 - 8 * b4 ** 3 - 27 * b6 * b6 - (b2 * b2 * (b2 * b6 - b4 * b4)) / 4; })(); if (!u || !d) return 0; let P = [0, 0]; const a1 = 1 - v; for (let k = 2; k < 14; k++) { const [x, y] = P; if (x === 0 && y === mod(u, p)) return k; const m = x === 0 ? 0 : mod(y * pw(x, p - 2, p), p), z = mod(m * m + a1 * m + u - x, p), w = k === 2 ? 0 : mod(m * z, p), xx = k === 2 ? mod(u, p) : z; P = [xx, mod(-(k === 2 ? 0 : w) - a1 * xx + u, p)]; } return 99; };

export default {
  12: {
    title: 'Smooth cubics and singular ones',
    beats: [
      { say: 'Take the equation $y^2 = x^3 - 3x + 1$. For each $x$ look at the right side. If it is positive, there are two heights, $y$ and $-y$. So the picture is its own mirror image.' },
      { say: 'Where the right side is negative there is no point. It is $0$ at the roots of the cubic, on the axis. With three real roots the curve is an oval and a branch.' },
      { say: 'Now let the last number grow from $1$ to $2$. The two roots on the right come together, and oval and branch touch. The curve crosses itself. This is a node.' },
      { say: 'If all three roots meet, as for $y^2 = x^3$, the curve has a sharp tip, a cusp. At a node or a cusp there is no single tangent. Such a curve is called singular.' },
      { say: 'For $x^3 + ax + b$ the product of the squared differences of the roots is $-(4a^3 + 27b^2)$. So the curve is smooth exactly if $4a^3 + 27b^2 \\ne 0$. Then it is an elliptic curve.' },
      { say: 'The same number decides mod a prime $p > 3$. For $y^2 = x^3 + x + 1$ it is $31$. So mod $31$ this curve is singular, at the red point, and mod the other primes $p > 3$ it is smooth.' },
      { say: 'Choose $a$ and $b$ and look for the moments when the curve becomes singular.' },
    ],
    controls: [slider('a', '$a$', -5, 3, 1, -3), slider('b', '$b$', -6, 6, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, m = vis(at, 5, 6); if (m > 0) { const l = ptsM(31, (x) => x ** 3 + x + 1); gridM(g, 31, l, { o: m, t: at(5) * 1.2, look: ([x, y]) => (x === 14 && y === 0 ? { c: 'red', r: 7 } : {}) }); }
      const o = end ? 1 : vis(at, 0, 5); if (o > 0 && m < 1) { const F = frame(g, { sx: 46, sy: 20, x0: 190, o }), t = at(2) * (1 - at(4)), s = at(3) * (1 - at(4)), a = end ? v.a : -3 * (1 - s), b = end ? v.b : (1 + t) * (1 - s), f = (x) => x ** 3 + a * x + b, D = 4 * a ** 3 + 27 * b * b; cubic(g, F, f, { o, upto: end ? 1 : at(0), c: end && D === 0 ? 'red' : 'blue' });
        if (!end) { const r = [-1.8794, 0.3473, 1.532]; r.forEach((x, i) => spot(g, F, [x, 0], '', { o: o * vis(at, 1, 2) * clamp(at(1) * 4 - i) })); if (t > 0) spot(g, F, [s > 0 ? 1 - s : mix2(0.3473, 1, t), 0], '', { c: 'red', o: o * vis(at, 2, 4) }); if (t > 0 && s <= 0) spot(g, F, [mix2(1.532, 1, t), 0], '', { c: 'red', o: o * t }); }
        if (end) { if (D === 0) spot(g, F, [a ? (-3 * b) / (2 * a) : 0, 0], ''); math(g, tx(a, b), 200, 232, { size: 18 }); math(g, `4a^3 + 27b^2 = ${D}`, 200, 262, { size: 19, c: D ? 'green' : 'red' }); return; } }
      notes(g, at, [[0, 'y^2 = x^3 - 3x + 1', 'blue', 2, 0], [1, '\\text{three roots, three points on the axis}', 'yellow', 2, 1], [2, 'y^2 = x^3 - 3x + 2 = (x - 1)^2(x + 2)', 'red', 3, 0], [3, 'y^2 = x^3', 'red', 4, 0], [4, '4a^3 + 27b^2 \\ne 0', 'green', 5, 0], [5, '4 \\cdot 1^3 + 27 \\cdot 1^2 = 31', 'red', 6, 0]], { y: 234, size: 19 });
    }, fade: [5],
  },
  12.1: {
    title: 'Adding two points with a line',
    beats: [
      { say: 'Take two points $P$ and $Q$ of $y^2 = x^3 - 4x + 1$ and draw the line through them. A line meets a cubic in three points, so there is a third one.' },
      { say: 'Reflect the third point at the axis. The result is called $P + Q$. The third point itself is then $-(P + Q)$.' },
      { say: 'In numbers: put the line $y = mx + c$ into the equation. The three roots of the cubic for $x$ add up to $m^2$. So $x_3 = m^2 - x_1 - x_2$. Here $m = -1$ and $x_3 = 1 + 1 - 0 = 2$.' },
      { say: 'Let $Q$ move to $P$. The line becomes the tangent, with the slope $m = \\frac{3x^2 + a}{2y}$. Now $P$ counts twice, and the reflected third point is $2P$.' },
      { say: 'Here $P = (-1, 2)$ and $m = -\\frac14$, so $2P$ has $x = \\frac{1}{16} + 2 = \\frac{33}{16}$. From whole numbers we get fractions, but always rational numbers.' },
      { say: 'A vertical line meets the curve only twice. So we add one point $O$ that lies on all vertical lines, far up. Then $P + (-P) = O$, and $P + O = P$: $O$ is the zero.' },
      { say: 'Choose the first coordinates of $P$ and $Q$ on this curve.' },
    ],
    controls: [slider('p', '$x_1$', -2, 3, 0.25, -1, (x) => x.toFixed(2)), slider('q', '$x_2$', -2, 3, 0.25, 0, (x) => x.toFixed(2))],
    draw(g, at, v) {
      const F = frame(g, { sx: 42, sy: 14, x0: 170, y0: 112 }), f = (x) => x ** 3 - 4 * x + 1, y = (x) => sqrt(max(0, f(x))), end = at(6) > 0; cubic(g, F, f, { upto: end ? 1 : clamp(at(0) * 2) });
      if (end) { if (f(v.p) < 0 || f(v.q) < 0) { math(g, `\\text{no point has } x = ${(f(v.p) < 0 ? v.p : v.q).toFixed(2)}`, 200, 240, { size: 19, c: 'red' }); return; } const a = v.p, b = v.q, P = [a, y(a)], Q = [b, y(b)], m = a === b ? (3 * a * a - 4) / (2 * y(a)) : (Q[1] - P[1]) / (b - a), x = m * m - a - b, z = P[1] + m * (x - a); chord(g, F, P, m, -4, 5.2, { c: 'soft' }); const inside = abs(z) < 7.4 && x < 5; if (inside) { g.line([[F.X(x), F.Y(z)], [F.X(x), F.Y(-z)]], { c: 'pink', w: 2, dash: [4, 4] }); spot(g, F, [x, z], '', { c: 'soft' }); spot(g, F, [x, -z], '', { c: 'green' }); } spot(g, F, P, 'P', { dy: -14, dx: -8 }); if (a !== b) spot(g, F, Q, 'Q', { dy: -14, dx: 10 }); math(g, `${a === b ? '2P' : 'P + Q'} \\approx (${x.toFixed(2)}, ${(-z).toFixed(2)})`, 200, 240, { size: 19, c: 'green' }); return; }
      const o1 = vis(at, 0, 3), P = [-1, 2], Q = [0, 1]; if (o1 > 0) { chord(g, F, P, -1, -2.6, 4.4, { o: o1, upto: clamp(at(0) * 2 - 1) }); spot(g, F, P, 'P', { o: o1, dx: -10 }); spot(g, F, Q, 'Q', { o: o1, dx: 10, dy: -14 }); spot(g, F, [2, -1], '', { c: 'pink', o: o1 * clamp(at(0) * 5 - 4) }); if (at(1) > 0) { g.line([[F.X(2), F.Y(-1)], [F.X(2), F.Y(-1 + 2 * at(1))]], { c: 'pink', w: 2, o: o1, dash: [4, 4] }); spot(g, F, [2, 1], 'P + Q', { c: 'green', o: o1 * clamp(at(1) * 3 - 2), dx: -30, dy: -6 }); } }
      const o2 = vis(at, 3, 5); if (o2 > 0) { const t = at(3), x = -1.0001 * t + 0 * (1 - t), Qt = [x, y(x)], m = t > 0.995 ? -0.25 : (Qt[1] - 2) / (x + 1), z = m * m + 1 - x, w = 2 + m * (z + 1); chord(g, F, P, m, -2.9, 4.6, { o: o2 }); if (t < 0.97) spot(g, F, Qt, 'Q', { o: o2, dx: 10, dy: -14 }); spot(g, F, P, 'P', { o: o2, dx: -8, dy: -14 }); spot(g, F, [z, w], '', { c: 'pink', o: o2 }); g.line([[F.X(z), F.Y(w)], [F.X(z), F.Y(-w)]], { c: 'pink', w: 2, o: o2 * clamp(t * 4 - 3), dash: [4, 4] }); spot(g, F, [z, -w], '2P', { c: 'green', o: o2 * clamp(t * 4 - 3), dx: -20, dy: 10 + 5 * at(4) }); }
      const o3 = vis(at, 5, 6); if (o3 > 0) { g.line([[F.X(-1), 205], [F.X(-1), 205 - 190 * at(5)]], { c: 'pink', w: 2, o: o3 }); [2.3, 3].forEach((x) => g.line([[F.X(x), 205], [F.X(x), 205 - 190 * at(5)]], { c: 'faint', w: 1.6, o: o3 })); spot(g, F, P, 'P', { o: o3, dx: -12, dy: -8 }); spot(g, F, [-1, -2], '-P', { o: o3, dx: -20, dy: 16 }); g.dot([F.X(-1), 14], { c: 'green', r: 5, o: o3 * clamp(at(5) * 4 - 3) }); math(g, 'O', F.X(-1) + 16, 16, { size: 16, c: 'green', o: o3 * clamp(at(5) * 4 - 3) }); }
      notes(g, at, [[0, 'P = (-1, 2),\\quad Q = (0, 1)', 'yellow', 2, 0], [1, 'P + Q = (2, 1)', 'green', 2, 1], [2, 'x_3 = m^2 - x_1 - x_2', 'yellow', 3, 0], [3, 'm = \\tfrac{3x^2 + a}{2y}', 'yellow', 4, 0], [4, 'x(2P) = \\left(\\tfrac14\\right)^2 - 2 \\cdot (-1) = \\tfrac{33}{16}', 'green', 5, 0], [5, 'P + (-P) = O,\\quad P + O = P', 'green', 6, 0]], { y: 236, size: 19 });
    }, fade: [5],
  },
  12.2: {
    title: 'The same rule modulo a prime',
    beats: [
      { say: 'Mod $11$ the equation $y^2 = x^3 + x + 6$ has $12$ solutions, the blue dots. With the point $O$ there are $13$ points. No curve is seen any more, but the formulas still work.' },
      { say: 'Add $P = (2, 7)$ and $Q = (5, 2)$. The slope is $\\frac{2 - 7}{5 - 2} = \\frac{-5}{3}$. Dividing by $3$ means multiplying by $4$, since $3 \\cdot 4 \\equiv 1$. So $m \\equiv -20 \\equiv 2$.' },
      { say: 'The line $y = 2x + 3$ leaves the square at the top and comes in again below. It meets the curve once more, at $x \\equiv 2^2 - 2 - 5 \\equiv 8$.' },
      { say: 'Reflecting turns $y$ into $-y$, here $8$ into $3$. So $P + Q = (8, 3)$.' },
      { say: 'Add $P$ again and again. The multiples jump about with no visible plan. As there are only finitely many points, they must come back: $13P = O$. The order of $P$ is $13$.' },
      { say: 'So only the remainder of $k$ mod $13$ matters for $kP$. For example $1000 = 76 \\cdot 13 + 12$, so $1000P = 12P = -P$.' },
      { say: 'Choose $k$ and see $kP$. After $13$ steps it starts again.' },
    ],
    controls: [slider('k', '$k$', 1, 40, 1, 5)],
    draw(g, at, v) {
      const p = 11, L = ptsM(p, (x) => x ** 3 + x + 6), M = [null]; for (let i = 1; i <= 13; i++) M.push(addM(p, 1, M.at(-1), [2, 7])); const end = at(6) > 0, big = end || at(4) > 0, is = (a, b) => a && b && a[0] === b[0] && a[1] === b[1], k = end ? v.k % 13 : 0;
      const A = gridM(g, p, L, { t: at(0) * 1.2, x: 102, look: (q0) => ({ c: (!big && (is(q0, [2, 7]) || is(q0, [5, 2]))) && at(1) > 0 ? 'yellow' : !big && is(q0, [8, 8]) && at(2) > 0.8 ? 'pink' : !big && is(q0, [8, 3]) && at(3) > 0 ? 'green' : end && is(q0, M[k]) ? 'green' : 'blue' }) });
      const ln = vis(at, 2, 4); if (ln > 0) { const s = 196 / 11; [[-0.5, 3.75], [3.75, 9.25], [9.25, 10.5]].forEach(([a, b], i) => { const h = (x) => 2 * x + 3 - 11 * i, t = clamp(at(2) * 3 - i); g.line([A([a, h(a)]), lerp(A([a, h(a)]), A([b, h(b)]), t)], { c: 'soft', w: 2, o: ln }); }); void s; }
      if (at(3) > 0 && !big) g.line([A([8, 8]), lerp(A([8, 8]), A([8, 3]), at(3))], { c: 'pink', w: 2, dash: [4, 4], o: 1 }); const nm = vis(at, 1, 4); [['P', 2, 7], ['Q', 5, 2]].forEach(([n, x, y]) => math(g, n, A([x, y])[0] - 14, A([x, y])[1] - 6, { size: 15, c: 'yellow', o: nm }));
      const path = end ? 1 : vis(at, 4, 6); if (path > 0) { const n = end ? min(k || 12, 12) : 12, t = end ? 1 : at(4); range(n - 1).forEach((i) => { const e = clamp(t * n - i); if (e > 0) g.line([A(M[i + 1]), lerp(A(M[i + 1]), A(M[i + 2]), e)], { c: 'yellow', w: 1.4, o: path * 0.6 }); }); range(n).forEach((i) => { if (t * n > i) math(g, String(i + 1), A(M[i + 1])[0] + 11, A(M[i + 1])[1] - 8, { size: 13, c: end && i + 1 === k ? 'green' : 'yellow', o: path }); }); }
      if (end) { math(g, `${v.k} \\equiv ${k} \\pmod{13},\\quad ${v.k}P = ${k ? `(${M[k].join(', ')})` : 'O'}`, 200, 240, { size: 20, c: 'green' }); return; }
      notes(g, at, [[0, 'y^2 = x^3 + x + 6 \\pmod{11}', 'blue', 1, 0], [1, 'm \\equiv (-5) \\cdot 4 \\equiv 2', 'yellow', 2, 0], [2, 'x_3 \\equiv 2^2 - 2 - 5 \\equiv 8', 'pink', 3, 0], [3, '(2, 7) + (5, 2) = (8, 3)', 'green', 4, 0], [4, '13P = O', 'yellow', 5, 0], [5, '1000P = 12P = -P = (2, 4)', 'green', 6, 0]], { y: 238, size: 20 });
    },
  },
  12.3: {
    title: 'Why brackets do not matter',
    beats: [
      { say: 'For a group we need $(P + Q) + R = P + (Q + R)$. Both sides are built with other lines, so this is a surprise. Write $A * B$ for the third point on the line $AB$. Then $A + B = -(A * B)$.' },
      { say: 'It is enough to show $(P + Q) * R = P * (Q + R)$. Put the points into a square of nine places. The middle place has two candidates, one for each side.' },
      { say: 'The points of each row lie on a line: $Q, P, P * Q$, then $R, P + Q$ and the first candidate, then $Q * R, Q + R, O$. Three lines together are one cubic, the red one.' },
      { say: 'The points of each column lie on a line too: $Q, R, Q * R$, then $P, Q + R$ and the second candidate, then $P * Q, P + Q, O$. This is a second cubic, the blue one.' },
      { say: 'Two cubics without a common piece meet in nine points, if one counts well and includes points at infinity such as $O$ (Bézout, told). A cubic through eight of the nine passes through the ninth (told).' },
      { say: 'Our curve passes through all nine places of the red cubic. The blue cubic shares eight of them, so also the ninth: the first candidate. But on the curve its ninth point is the second one. So they are equal.' },
      { say: 'This works if the points are all different. The other cases follow by a limit or by formulas (told). Choose three points of the curve mod $11$ and compare the two sides.' },
    ],
    controls: [slider('p', '$P$: point', 1, 12, 1, 2), slider('q', '$Q$: point', 1, 12, 1, 5), slider('r', '$R$: point', 1, 12, 1, 7)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const L = ptsM(11, (x) => x ** 3 + x + 6), [P, Q, R] = [v.p, v.q, v.r].map((i) => L[i - 1]), a = addM(11, 1, P, Q), b = addM(11, 1, Q, R), l = addM(11, 1, a, R), r = addM(11, 1, P, b), t = (z) => (z ? `(${z.join(', ')})` : 'O'); [['P', P, 'Q', Q, 'R', R]].forEach((u) => range(3).forEach((i) => math(g, `${u[2 * i]} = ${t(u[2 * i + 1])}`, 80 + 120 * i, 40, { size: 17, c: 'yellow' }))); boxes(g, [['P + Q', t(a)], ['(P + Q) + R', t(l)]], { x: 20, y: 80, w: 88, h: 46, size: 12, tex: true, c: 'red' }); boxes(g, [['Q + R', t(b)], ['P + (Q + R)', t(r)]], { x: 204, y: 80, w: 88, h: 46, size: 12, tex: true, c: 'blue' }); math(g, `${t(l)} = ${t(r)}`, 200, 220, { size: 22, c: 'green' }); return; }
      const X = [90, 200, 310], Y = [40, 110, 180], N = [['Q', 'P', 'P * Q'], ['R', '?', 'P + Q'], ['Q * R', 'Q + R', 'O']], s = at(1), same = at(5);
      const first = vis(at, 0, 1); if (first > 0) { const F = frame(g, { sx: 42, sy: 14, x0: 170, y0: 112, o: first }), f = (x) => x ** 3 - 4 * x + 1; cubic(g, F, f, { o: first, upto: at(0) * 2 }); chord(g, F, [-1, 2], -1, -2.6, 4.4, { o: first, upto: clamp(at(0) * 2 - 0.8) }); spot(g, F, [-1, 2], 'A', { o: first, dx: -10 }); spot(g, F, [0, 1], 'B', { o: first, dx: 10, dy: -14 }); spot(g, F, [2, -1], 'A * B', { c: 'pink', o: first * clamp(at(0) * 3 - 2), dx: -30, dy: 12 }); spot(g, F, [2, 1], 'A + B', { c: 'green', o: first * clamp(at(0) * 3 - 2), dx: -30, dy: -8 }); }
      if (s > 0) { range(3).forEach((i) => { const a = clamp(at(2) * 3 - i), b = clamp(at(3) * 3 - i); if (a > 0) g.line([[X[0] - 50, Y[i]], [X[0] - 50 + 320 * a, Y[i]]], { c: 'red', w: 3, o: 0.8 }); if (b > 0) g.line([[X[i], Y[0] - 26], [X[i], Y[0] - 26 + 192 * b]], { c: 'blue', w: 3, o: 0.8 }); }); N.forEach((l, i) => l.forEach((n, j) => { const o = clamp(s * 10 - 3 * i - j), mid = i === 1 && j === 1, lit = at(4) > 0 && !mid; g.dot([X[j], Y[i]], { c: 'back', r: 24, o }); g.dot([X[j], Y[i]], { c: mid ? (same > 0.6 ? 'green' : 'pink') : lit ? 'yellow' : 'soft', r: 24, o: o * (0.18 + 0.2 * (lit ? at(4) : 0)) }); g.dot([X[j], Y[i]], { c: mid ? (same > 0.6 ? 'green' : 'pink') : lit ? 'yellow' : 'soft', r: 24, ring: true, w: 1.8, o }); math(g, n, X[j], Y[i], { size: n.length > 3 ? 14 : 18, o }); })); }
      notes(g, at, [[0, 'A + B = -(A * B)', 'green', 1, 0], [1, '? = (P + Q) * R \\ \\text{ or } \\ P * (Q + R)', 'pink', 2, 0], [2, '\\text{rows: the red cubic}', 'red', 3, 0], [3, '\\text{columns: the blue cubic}', 'blue', 4, 0], [4, '\\text{eight of nine force the ninth}', 'yellow', 5, 0], [5, '(P + Q) * R = P * (Q + R)', 'green', 6, 0]], { y: 240, size: 19 });
    }, fade: [1],
  },
  12.4: {
    title: 'What is left when a cubic is singular',
    beats: [
      { say: 'Chords also add the smooth points of a singular cubic. Take the cusp $y^2 = x^3$ and give each point the number $t = \\frac xy$. Then $x = \\frac{1}{t^2}$ and $y = \\frac{1}{t^3}$. The point $O$ gets $t = 0$.' },
      { say: 'A line that misses the tip is $ux + vy = 1$. Put in the point: $t^3 - ut - v = 0$. There is no $t^2$. So for three points on a line $t_1 + t_2 + t_3 = 0$.' },
      { say: 'So adding points is adding their numbers $t$. The cusp is the ordinary number line, bent. This group is called additive.' },
      { say: 'The node of $y^2 = x^2(x + c^2)$ has two tangents, $y = cx$ and $y = -cx$, here for $c = 1$. Give each point the number $u = \\frac{y + cx}{y - cx}$. Now three points on a line have $u_1u_2u_3 = 1$: points multiply.' },
      { say: 'Mod $p$ write $c$ for what was $c^2$, and count with lines through the node $(0, 0)$ of $y^2 = x^2(x + c)$. The line $y = sx$ meets the curve once more, at $x = s^2 - c$, unless $s^2 = c$.' },
      { say: 'So the $p$ slopes give $p$ points, less those with $s^2 = c$, and $O$ comes on top. That makes $p - 1$ if $c$ is a square mod $p$, and $p + 1$ if not. The cusp $c = 0$ gives $p$.' },
      { say: 'Choose $p$ and $c$ and count the points, with $O$ and without the red one.' },
    ],
    controls: [chooser('p', '$p$', [5, 7, 11, 13, 17, 19, 23], 3), slider('c', '$c$', 0, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const p = [5, 7, 11, 13, 17, 19, 23][round(v.p)], c = v.c, l = ptsM(p, (x) => x * x * (x + c)); gridM(g, p, l, { look: ([x, y]) => (x || y ? {} : { c: 'red' }) }); const e = c ? leg(c, p) : 0; math(g, c ? `${c} \\text{ is ${e > 0 ? 'a' : 'no'} square mod } ${p}` : '\\text{a cusp}', 200, 232, { size: 18, c: 'yellow' }); math(g, `${l.length - 1} + 1 = ${p - e} \\text{ points}`, 200, 260, { size: 19, c: 'green' }); return; }
      const a = vis(at, 0, 3); if (a > 0) { const F = frame(g, { x0: 60, sx: 230, sy: 76, y0: 104, b: 184, o: a }), q0 = (t) => [1 / t ** 2, 1 / t ** 3], P = q0(1), Q = q0(1.25), m = (P[1] - Q[1]) / (P[0] - Q[0]), s = at(1), d = at(2); cubic(g, F, (x) => x ** 3, { o: a, upto: clamp(at(0) * 1.5) }); chord(g, F, Q, m, 0.1, 1.1, { o: a, upto: s }); [[1, 't = 1'], [1.25, 't = 1.25']].forEach(([t, n], i) => spot(g, F, q0(t), n, { o: a * clamp(at(0) * 4 - 2 - i), dx: -40, dy: -8 })); spot(g, F, q0(-2.25), 't = -2.25', { c: 'pink', o: a * clamp(s * 3 - 2), dx: -14, dy: 24 }); spot(g, F, q0(2.25), 't = 2.25', { c: 'green', o: a * clamp(d * 3 - 2), dx: -14, dy: -18 }); if (d > 0) { g.line([[90, 199], [310, 199]], { c: 'soft', w: 1.5, o: a * d }); range(7).forEach((i) => g.line([[200 + 34 * (i - 3), 195], [200 + 34 * (i - 3), 203]], { c: 'soft', w: 1.5, o: a * d })); [[1, 'yellow'], [1.25, 'yellow'], [2.25, 'green']].forEach(([t, c], i) => g.dot([200 + 34 * t, 199], { c, r: 5, o: a * clamp(d * 4 - i) })); } }
      const b = vis(at, 3, 6); if (b > 0) { const F = frame(g, { x0: 200, sx: 78, sy: 46, y0: 110, o: b }); cubic(g, F, (x) => x * x * (x + 1), { o: b, upto: at(3) * 1.3 }); [1, -1].forEach((s) => chord(g, F, [0, 0], s, -1.9 * at(3), 1.9 * at(3), { c: 'red', w: 1.6, o: b * (1 - 0.7 * at(4)) })); spot(g, F, [0, 0], '', { c: 'red', o: b }); if (at(4) > 0) range(5).forEach((i) => { const s = [-1.3, -0.6, 0.3, 0.8, 1.35][i], x = s * s - 1, e = clamp(at(4) * 6 - i), w = max(abs(x), 0.5) * 1.2; chord(g, F, [0, 0], s, -w * e, w * e, { c: 'soft', w: 1.6, o: b }); spot(g, F, [x, s * x], '', { o: b * e }); }); if (at(5) > 0) math(g, 's^2 = 1', 362, 172, { size: 15, c: 'red', o: b * at(5) }); }
      notes(g, at, [[0, 'x = \\tfrac{1}{t^2},\\quad y = \\tfrac{1}{t^3}', 'yellow', 1, 0], [1, 't^3 - ut - v = 0', 'pink', 2, 0], [2, '1 + 1.25 = 2.25', 'green', 3, 0], [3, 'u = \\tfrac{y + cx}{y - cx},\\quad u_1u_2u_3 = 1', 'red', 4, 0], [4, 's^2x^2 = x^2(x + c)', 'yellow', 5, 0], [5, 'p - 1, \\quad p + 1 \\ \\text{ or } \\ p', 'green', 6, 0]], { y: 238, size: 20 });
    }, fade: [3],
  },
  12.5: {
    title: 'Points that come back',
    beats: [
      { say: 'A point has order $2$ if $2P = O$, that is $P = -P$. So $y = 0$: the tangent there is vertical. The rational points of order $2$ are the rational roots of the cubic, at most three.' },
      { say: 'Order $3$ means $2P = -P$. The tangent at $P$ meets the curve three times in $P$ itself, as it does at a point of inflection. On $y^2 = x^3 + 4$ this happens at $(0, 2)$.' },
      { say: 'On $y^2 = x^3 + 1$ start with $P = (2, 3)$. The next points are $(0, 1)$, $(-1, 0)$, $(0, -1)$, $(2, -3)$, and then $O$. So $P$ has order $6$. (If the cubic has a term $cx^2$, use $x_3 = m^2 - c - x_1 - x_2$.)' },
      { say: 'To find all curves with such points, move $P$ to $(0, 0)$ and its tangent to the axis $y = 0$. If $2P$ and $3P$ are not $O$, one can reach $y^2 + (1 - v)xy - uy = x^3 - ux^2$.' },
      { say: 'Here $y = 0$ gives $x^2(x - u) = 0$, so $-2P = (u, 0)$. A vertical line and the next chord give $2P = (u, uv)$, $-3P = (v, v^2)$ and $3P = (v, u - v)$.' },
      { say: 'Order $4$ means $3P = -P$, so $v = 0$. Order $5$ means $3P = -2P$, so $u = v$. Order $6$ means $3P = -3P$, so $u - v = v^2$. Each time a whole family of curves.' },
      { say: 'Choose $u$ and $v$ and read off the order of $P$.' },
    ],
    controls: [slider('u', '$u$', -6, 6, 1, 2), slider('v', '$v$', -4, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); const gen = (F, u, w, o, t = 1) => { const h = (x) => ((1 - w) * x - u) / 2, f = (x) => x ** 3 - u * x * x + h(x) ** 2; if (o <= 0) return; [1, -1].forEach((s) => { let run = []; const put = () => { if (run.length > 1) g.line(run, { c: 'blue', w: 2.6, o }); run = []; }; for (let i = 0; i <= 500 * t; i++) { const x = -5 + i / 45, last = x - 1 / 45, y = f(x) < 0 ? null : -h(x) + s * sqrt(f(x)); if (i && f(x) < 0 !== f(last) < 0) { let [lo, hi] = f(x) < 0 ? [last, x] : [x, last]; for (let k = 0; k < 25; k++) { const m = (lo + hi) / 2; if (f(m) < 0) hi = m; else lo = m; } const e = [F.X(lo), F.Y(-h(lo))]; if (e[1] > 8 && e[1] < 206) run.push(e); } if (y === null || F.Y(y) < 8 || F.Y(y) > 206 || F.X(x) > 390 || F.X(x) < 10) put(); else run.push([F.X(x), F.Y(y)]); } put(); }); };
      if (at(6) > 0) { const { u, v: w } = v, F = frame(g, { sx: 34, sy: 15, x0: 170 }); gen(F, u, w, 1); const n = tateOrder(u, w); spot(g, F, [0, 0], 'P', { dx: -12 }); if (n) { if (abs(u) < 7 && abs(u * w) < 6.5) spot(g, F, [u, u * w], n === 3 ? '' : '2P', { c: 'green', dx: -12, dy: -14 }); } math(g, `u = ${u},\\quad v = ${w}`, 200, 232, { size: 18 }); math(g, !n ? '\\text{this curve is singular}' : n === 99 ? '\\text{infinite order}' : `\\text{order } ${n}`, 200, 262, { size: 21, c: n ? 'green' : 'red' }); return; }
      const a = vis(at, 0, 1); if (a > 0) { const F = frame(g, { sx: 46, sy: 20, x0: 190, o: a }); cubic(g, F, (x) => x ** 3 - 4 * x, { o: a, upto: at(0) * 1.6 }); [-2, 0, 2].forEach((x, i) => { const e = clamp(at(0) * 5 - 2 - i); g.line([[F.X(x), 110 + 60 * e], [F.X(x), 110 - 60 * e]], { c: 'pink', w: 2, o: a }); spot(g, F, [x, 0], '', { o: a * e }); }); }
      const b = vis(at, 1, 2); if (b > 0) { const F = frame(g, { sx: 46, sy: 20, x0: 190, o: b }); cubic(g, F, (x) => x ** 3 + 4, { o: b, upto: at(1) * 1.6 }); chord(g, F, [0, 2], 0, -3.5, 4, { c: 'pink', o: b, upto: clamp(at(1) * 2 - 0.8) }); spot(g, F, [0, 2], 'P', { o: b, dx: 12, dy: -14 }); spot(g, F, [0, -2], '2P = -P', { c: 'green', o: b * clamp(at(1) * 4 - 3), dx: -10, dy: 20 }); }
      const c = vis(at, 2, 3); if (c > 0) { const F = frame(g, { sx: 60, sy: 26, x0: 170, o: c }), L = [[2, 3], [0, 1], [-1, 0], [0, -1], [2, -3]]; cubic(g, F, (x) => x ** 3 + 1, { o: c, upto: at(2) * 2 }); L.forEach((p0, i) => { const e = clamp(at(2) * 7 - 1 - i); if (i && e > 0) g.line([[F.X(L[i - 1][0]), F.Y(L[i - 1][1])], lerp([F.X(L[i - 1][0]), F.Y(L[i - 1][1])], [F.X(p0[0]), F.Y(p0[1])], e)], { c: 'yellow', w: 1.6, o: c * 0.7 }); spot(g, F, p0, `${i ? i + 1 : ''}P`, { o: c * e, dx: [-16, -4, -20, -4, -16][i], dy: [-10, -18, -10, 18, 12][i] }); }); }
      const d = vis(at, 3, 6); if (d > 0) { const F = frame(g, { sx: 46, sy: 20, x0: 150, y0: 130, o: d }), u = 2, w = 1; gen(F, u, w, d, at(3)); chord(g, F, [0, 0], 0, -2.5, 5, { c: 'pink', o: d * vis(at, 3, 5), upto: at(3) }); spot(g, F, [0, 0], 'P', { o: d, dx: -12, dy: -12 }); const e = at(4); if (e > 0) { spot(g, F, [2, 0], '-2P', { o: d * clamp(e * 4), dx: -14, dy: 16 }); spot(g, F, [2, 2], '2P', { c: 'green', o: d * clamp(e * 4 - 1), dx: 18, dy: 2 }); chord(g, F, [0, 0], 1, -0.6, 2.8, { c: 'soft', o: d * clamp(e * 4 - 2) }); spot(g, F, [1, 1], '3P = -3P', { c: 'green', o: d * clamp(e * 4 - 3), dx: -4, dy: -46 }); } }
      notes(g, at, [[0, 'y = 0', 'pink', 1, 0], [1, '2P = -P', 'green', 2, 0], [2, '6P = O', 'yellow', 3, 0], [3, 'y^2 + (1 - v)xy - uy = x^3 - ux^2', 'blue', 4, 0], [4, 'u = 2,\\ v = 1:\\quad 3P = (1, 1)', 'green', 5, 0], [5, 'v = 0,\\qquad u = v,\\qquad u = v^2 + v', 'yellow', 6, 0]], { y: 240, size: 19 });
    }, fade: [1, 2, 3],
  },
  12.6: {
    title: 'A whole point, or never back again',
    beats: [
      { say: 'Take $P = (3, 5)$ on $y^2 = x^3 - 2$. The bars show how many digits the first coordinate of $kP$ has. They grow like $k^2$. Can such a point ever come back to $O$?' },
      { say: 'Look at one prime $p$ in a denominator. If $x$ has $p^m$ below, then $x^3$ has $p^{3m}$, more than the other terms. So $y^2$ has $p^{3m}$ below, and $m$ is even: $x$ has $p^{2k}$ and $y$ has $p^{3k}$.' },
      { say: 'So $t = \\frac xy$ is divisible by $p^k$. In the $p$-adic sense these points lie close to $O$, in rings: $k = 1$ outside, then $k = 2$, and so on.' },
      { say: 'Close to $O$ adding points is almost adding numbers: $t(P + Q) \\equiv t(P) + t(Q)$ mod $p^{5k}$. So $\\ell P$ has $\\ell\\,t(P)$, and a prime $\\ell$ brings in at most one more factor $p$. That is not $0$.' },
      { say: 'So a point with a denominator never returns to $O$. If $a, b$ are whole, points of finite order have whole coordinates.' },
      { say: 'And more: $2P$ is whole too, so the slope is whole. This forces $y = 0$ or $y^2 \\mid 4a^3 + 27b^2$. That is the theorem of Nagell and Lutz. It leaves a short list to try.' },
      { say: 'The list only says what is possible. On $y^2 = x^3 - 2x + 2$ the number is $76$, and $(1, 1)$ is allowed. But $2P$ has $x = -\\frac74$. So $P$ has infinite order after all.' },
      { say: 'Choose a point and how many multiples to look at. Bars that stop growing mean finite order.' },
    ],
    controls: [chooser('c', 'point', ['1', '2', '3'], 0), slider('n', 'multiples', 2, 12, 1, 8)],
    draw(g, at, v) {
      hud(g); const barsOf = (M, n, o, t) => { const h = M.slice(0, n).map((P) => (P ? digits(P) : 0)), top = max(12, ...h), w = 330 / n; h.forEach((d, i) => { const x = 35 + w * i, e = o * clamp(t * (n + 1) - i); if (d) { g.rect(x + 2, 180 - (150 * d) / top, w - 4, (150 * d) / top, { c: 'blue', fill: 0.5, w: 1.2, o: e }); math(g, String(d), x + w / 2, 170 - (150 * d) / top, { size: 13, o: e }); } else math(g, 'O', x + w / 2, 170, { size: 16, c: 'green', o: e }); math(g, String(i + 1), x + w / 2, 196, { size: 13, c: 'soft', o: e }); }); };
      if (at(7) > 0) { const i = round(v.c); barsOf([T2, T1, T6][i], v.n, 1, 1); math(g, ['P = (3, 5),\\quad y^2 = x^3 - 2', 'P = (1, 1),\\quad y^2 = x^3 - 2x + 2', 'P = (2, 3),\\quad y^2 = x^3 + 1'][i], 200, 232, { size: 18 }); math(g, i === 2 ? '\\text{order } 6' : '\\text{infinite order}', 200, 262, { size: 20, c: 'green' }); return; }
      const a = vis(at, 0, 1); barsOf(T2, 10, a, at(0)); const b = vis(at, 1, 2); if (b > 0) { [['x', 2, 'blue'], ['x^3', 6, 'yellow'], ['ax', 2, 'blue'], ['b', 0, 'blue'], ['y^2', 6, 'yellow'], ['y', 3, 'green']].forEach(([n, k, c], i) => { const x = 40 + 56 * i, e = b * clamp(at(1) * 7 - i); range(k).forEach((j) => { g.rect(x, 168 - 24 * j, 40, 21, { c, fill: 0.3, w: 1.2, o: e }); math(g, 'p', x + 20, 178 - 24 * j, { size: 13, o: e }); }); math(g, n, x + 20, 204, { size: 17, c, o: e }); }); }
      const c = vis(at, 2, 5); if (c > 0) { const C = [200, 108]; [94, 62, 34].forEach((R, i) => { g.circle(C, R, { c: 'soft', w: 1.6, o: c * clamp(at(2) * 4 - i) }); math(g, `k = ${i + 1}`, 200, 108 - R + 13, { size: 13, c: 'soft', o: c * clamp(at(2) * 4 - i) }); }); g.dot(C, { c: 'green', r: 5, o: c }); math(g, 'O', 214, 112, { size: 15, c: 'green', o: c }); const dir = [[-70, 22], [-46, 52], [66, 38], [48, -46]]; dir.forEach(([x, y], i) => { const e = clamp(at(3) * 5 - i); if (i === 0 || e > 0) g.dot([200 + x, 108 + y], { c: 'yellow', r: 5, o: c * (i ? e : at(2)) }); if (i && e > 0) g.line([[200 + dir[i - 1][0], 108 + dir[i - 1][1]], lerp([200 + dir[i - 1][0], 108 + dir[i - 1][1]], [200 + x, 108 + y], e)], { c: 'yellow', w: 1.6, o: c * 0.7 }); }); if (at(4) > 0) g.circle(C, 60 - 26 * at(4), { c: 'red', w: 2.6, o: c * at(4) }); }
      const d = vis(at, 5, 6); if (d > 0) { const D = [1, 2], L = [1, 2, 3, 4, 5, 6]; void D; boxes(g, [['y', ...L.map(String)], ['y^2', ...L.map((y) => String(y * y))], ['', ...L.map((y) => (y < 3 ? '\\mid' : '\\nmid'))]], { x: 42, y: 40, w: 45, h: 40, size: 16, tex: true, o: d, look: (i, j) => ({ o: clamp(at(5) * 9 - i - j), c: j && j < 3 ? 'green' : 'soft', fill: j && j < 3 ? 0.35 : 0.06 }) }); math(g, '4a^3 + 27b^2 = 76 = 2^2 \\cdot 19', 200, 184, { size: 17, c: 'yellow', o: d * clamp(at(5) * 3 - 2) }); }
      const e = vis(at, 6, 7); if (e > 0) { const F = frame(g, { sx: 48, sy: 26, x0: 200, o: e }); cubic(g, F, (x) => x ** 3 - 2 * x + 2, { o: e, upto: at(6) * 1.6 }); chord(g, F, [1, 1], 0.5, -3.2, 3.4, { c: 'soft', o: e, upto: clamp(at(6) * 2 - 0.6) }); spot(g, F, [1, 1], 'P', { o: e, dx: 4, dy: -16 }); spot(g, F, [-1.75, 0.375], '2P', { c: 'red', o: e * clamp(at(6) * 3 - 2), dx: -18 }); }
      notes(g, at, [[0, 'y^2 = x^3 - 2', 'blue', 1, 0], [1, '\\text{factors } p \\text{ in the denominators}', 'yellow', 2, 0], [2, 'p^k \\mid t = \\tfrac xy', 'yellow', 3, 0], [3, 't(\\ell P) \\equiv \\ell\\,t(P)', 'yellow', 4, 0], [4, '\\text{finite order} \\;\\Rightarrow\\; \\text{whole}', 'green', 5, 0], [5, 'y^2 \\mid 4a^3 + 27b^2', 'green', 6, 0], [6, 'x(2P) = \\tfrac14 - 2 = -\\tfrac74', 'red', 7, 0]], { y: 238, size: 19 });
    }, fade: [1, 2, 5, 6],
  },
  12.7: {
    title: 'Two primes bound the torsion',
    beats: [
      { say: 'Points of finite order are whole, so they can be read mod $p$. Take $y^2 = x^3 + 1$ with its six points: $O$ and $(2, \\pm 3)$, $(0, \\pm 1)$, $(-1, 0)$. Mod $5$ they land on six different points.' },
      { say: 'This is always so if the curve stays smooth mod $p$ and $p$ is odd. Only $O$ goes to $O$, and points on a line stay on a line. So the points of finite order form a subgroup of the points mod $p$.' },
      { say: 'By Lagrange their number divides the number of points mod $p$. For $y^2 = x^3 + 3$ there are $6$ points mod $5$ and $13$ mod $7$. Only $1$ divides both. So $(1, 2)$ has infinite order.' },
      { say: 'The bound need not be reached. $y^2 = x^3 + x$ has $4, 4, 8, 12$ points mod $3, 5, 7, 11$, always a multiple of $4$. But only $O$ and $(0, 0)$ have finite order.' },
      { say: 'Mazur found all groups that occur over $\\mathbb Q$ (told): cyclic ones with $1$ to $10$ or $12$ points, and four with three points of order $2$, with $4, 8, 12$ or $16$ points.' },
      { say: 'Choose a curve. The bars count its points mod $p$, and the green part shows the number of points of finite order. It fits into each bar a whole number of times.' },
    ],
    controls: [chooser('c', 'curve', ['x³ + 1', 'x³ + 3', 'x³ + x', 'x³ − x', 'x³ + 4', 'x³ + 4x'], 0)],
    draw(g, at, v) {
      hud(g); const C = [[0, 1, 6], [0, 3, 1], [1, 0, 2], [-1, 0, 4], [0, 4, 3], [4, 0, 4]], cnt = ([a, b], p) => 1 + ptsM(p, (x) => x ** 3 + a * x + b).length, show = (c, P, o, t) => { const n = P.map((p) => cnt(c, p)), top = max(...n), w = 320 / P.length; P.forEach((p, i) => { const x = 40 + w * i, h = (n[i] / top) * 150, e = o * clamp(t * (P.length + 1) - i), k = n[i] / c[2]; g.rect(x + 5, 180 - h, w - 10, h, { c: 'blue', fill: 0.35, w: 1.2, o: e }); range(k).forEach((j) => { if (c[2] > 1 || j === 0) g.rect(x + 5, 180 - (h / k) * (j + 1), w - 10, h / k, { c: j ? 'blue' : 'green', fill: j ? 0 : 0.5, w: k > 20 ? 0.4 : 1, o: e }); }); math(g, String(n[i]), x + w / 2, 170 - h, { size: 14, o: e }); math(g, String(p), x + w / 2, 196, { size: 14, c: 'soft', o: e }); }); };
      if (at(5) > 0) { const c = C[round(v.c)], P = primesTo(31).filter((p) => p > 2 && mod(4 * c[0] ** 3 + 27 * c[1] ** 2, p)); show(c, P, 1, 1); math(g, `${tx(c[0], c[1])}\\text{: } ${c[2]} \\text{ of finite order}`, 200, 240, { size: 19, c: 'green' }); return; }
      const a = vis(at, 0, 2); if (a > 0) { const L = [[2, 3], [2, -3], [0, 1], [0, -1], [-1, 0]], A = gridM(g, 5, ptsM(5, (x) => x ** 3 + 1), { x: 200, y: 24, w: 160, o: a, look: () => ({ o: at(0) > 0.5 ? 0.5 : 0.2 }) }); L.forEach(([x, y], i) => { const e = clamp(at(0) * 7 - 1 - i), s = [70, 30 + 32 * i], q0 = A([mod(x, 5), mod(y, 5)]); math(g, `(${x}, ${y})`, s[0], s[1], { size: 15, c: 'yellow', o: a }); if (e > 0) g.line([[s[0] + 32, s[1]], lerp([s[0] + 32, s[1]], q0, e)], { c: 'yellow', w: 1.4, o: a * 0.6 }); g.dot(q0, { c: 'yellow', r: 7, o: a * clamp(e * 2 - 1) }); }); math(g, 'O \\to O', 70, 192, { size: 15, c: 'green', o: a }); if (at(1) > 0) chordM(g, A, a * at(1)); }
      const b = vis(at, 2, 3); show(C[1], [5, 7], b, at(2)); const c = vis(at, 3, 4); show(C[2], [3, 5, 7, 11], c, at(3)); const d = vis(at, 4, 5); if (d > 0) { range(12).forEach((i) => { const n = i + 1, ok = n !== 11, x = 40 + 29 * i; math(g, String(n), x, 190, { size: 13, c: 'soft', o: d }); if (ok) range(n).forEach((j) => g.dot([x, 176 - 13 * j], { c: 'blue', r: 4, o: d * clamp(at(4) * 13 - i) })); }); }
      notes(g, at, [[0, 'y^2 = x^3 + 1 \\pmod 5', 'blue', 1, 0], [1, '\\text{different points stay different}', 'yellow', 2, 0], [2, '\\gcd(6, 13) = 1', 'green', 3, 0], [3, '\\gcd(4, 4, 8, 12) = 4,\\ \\text{ but only } 2', 'red', 4, 0], [4, '\\text{sizes of the cyclic ones}', 'blue', 5, 0]], { y: 236, size: 19 });
    }, fade: [2, 3, 4],
  },
};
function mix2(a, b, t) { return a + (b - a) * t; }
/** The line x + 1 = y mod 5 through (2, 3), (0, 1), (-1, 0). */
function chordM(g, A, o) { g.line([A([-0.5, 0.5]), A([3.5, 4.5])], { c: 'green', w: 2.4, o }); g.line([A([3.5, -0.5]), A([4.5, 0.5])], { c: 'green', w: 2.4, o }); }
void clock; void gcd; void isPrime; void log10;
