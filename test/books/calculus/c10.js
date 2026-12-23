// Chapter 10, deeper pass. Difference quotients are computed with real steps; plotted curves are differentiated numerically;
// "what must be true" is tried on functions that fit the inequality, smooth and not.
import { diff, fun, get } from './kit.js';
import { assert, curveFn, firstBad, flawIs, near, only, val } from './dkit.js';

const cube = (t) => t.replace(/\\sqrt\[3\]\{([^{}]*)\}/g, 'H($1)'), read = (t) => fun(cube(t), 'x', { H: Math.cbrt });
const starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
/** The difference quotients of f at a, on one side, as h shrinks: a number, 'up', 'down' or 'wild'. */
const slope = (f, a, s) => { const v = []; for (let i = 0; i < 60; i++) { const h = s * 1e-8 * (1 + i * 0.0137); v.push((f(a + h) - f(a)) / h); } const lo = Math.min(...v), hi = Math.max(...v); return lo > 40 ? 'up' : hi < -40 ? 'down' : hi - lo > 1e-2 ? 'wild' : (lo + hi) / 2; };

export default {
  'first-principles': [
    (q) => { const [t, a] = get(q.ask, /s\(t\) = (.*?)\$ metres.* from \$t = (-?\d+)\$/), s = fun(t, 't'), A = Number(a), v = (h) => (s(A + h) - s(A)) / h, B = v(2) - v(1); return [v(1) - B, B]; },
    (q) => { const f = fun(get(q.claim, /f\(x\) = (.*?)\$/)[0]), pts = [[11, 0.5], [13, -0.3], [20, 1]], Q = (x, h) => (f(x + h) - f(x)) / h; const bad = firstBad(q, (l) => { let m; if ((m = l.match(/(?:quotient is|equals) \$(.*?)\$\.$/))) return pts.every(([x, h]) => near(val(m[1], { x, h }), Q(x, h), 1e-9)); if ((m = l.match(/f'\(x\) = (.*?)\$/))) return pts.every(([x]) => near(val(m[1], { x }), diff(f, x), 1e-7)); return !/tends to 0/.test(l); });
      return flawIs(q, bad, bad < 0 ? null : bad === 0 ? /f\(x\) \+ h|multiplies the whole/ : bad === 1 ? /wrong order|has been lost/ : bad === 2 ? /grows without bound/ : /they add/); },
    (q) => { const [a, p, t] = get(q.ask, /f'\((-?\d+)\) = (-?\d+)\$\. Find \$\\lim_\{h \\to 0\} (.*?)\$/), A = Number(a), P = Number(p), v = [(x) => P * (x - A), (x) => 3 + P * Math.sin(x - A) + 2 * (x - A) ** 2].map((f) => val(t, { f, h: 1e-6 })); assert.ok(near(v[0], v[1], 1e-3)); return { near: v[0], tol: 1e-6 }; },
  ],
  'slopes-from-graphs': [
    (q) => { const g = curveFn(q), s = q.show.plot.points.map(([x, , l]) => [l, (g(x + 0.09) - g(x - 0.09)) / 0.18]); return s.sort((a, b) => a[1] - b[1]).map((x) => x[0]).join(' '); },
    (q) => { const P = q.show.plot, C = P.curves.map((_, i) => curveFn(q, i)), name = C.map((g) => P.points.find(([x, y]) => Math.abs(g(x) - y) < 0.05)[2]), xs = Array.from({ length: 25 }, (_, i) => -2.6 + i * 0.217), gap = (i, j) => Math.max(...xs.map((x) => Math.abs((C[i](x + 0.08) - C[i](x - 0.08)) / 0.16 - C[j](x)))), perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], best = perms.map((p) => [gap(p[0], p[1]) + gap(p[1], p[2]), p]).sort((a, b) => a[0] - b[0]); assert.ok(best[0][0] < 0.5 && best[1][0] > 2 * best[0][0]); return best[0][1].map((i) => name[i]).join(' '); },
  ],
  'what-has-a-slope': [
    (q) => { const [t, a] = get(q.ask, /f\(x\) = (.*?)\$.* at \$x = (-?\d+)\$\?/), A = Number(a), v = q.ask.match(/f\(-?\d+\) = (-?\d+)\$/), g = read(t), f = (x) => (x === A && v ? Number(v[1]) : g(x)), jump = Math.abs(f(A + 1e-9) - f(A - 1e-9)) > 0.5, [l, r] = [-1, 1].map((s) => slope(f, A, s)); // the piece may be steep on both sides with either sign
      const inf = (x) => x === 'up' || x === 'down', want = jump ? /not even continuous/ : inf(l) ? (l === r ? /vertical tangent/ : /cusp/) : l === 'wild' ? /swinging/ : near(l, r, 1e-3) || Math.abs(l - r) < 0.02 ? /has a derivative/ : /corner/; return only(q, (o) => want.test(o)); },
    (q) => { const [t, a, m] = get(q.ask, /f\(x\) = (.*?)\$\. The line through \$\((-?\d+), .* with slope \$(-?\d+)\$/), f = fun(t), A = Number(a), p = diff(f, A), h = 1e-3; return { near: [p - m, (f(A + h) + f(A - h) - 2 * f(A)) / (2 * h * h)], tol: 1e-4 }; },
    (q) => { if (/derivative of/.test(q.claim)) { const [f, d] = get(q.claim, /derivative of \$(.*?)\$ is \$(.*?)\$/).map((s) => fun(s)); const [c, n] = get(q.claim, /of \$(\d+)x\^\{(\d+)\}/).map(Number), lead = get(q.lines[1], /is \$(.*?)h \+/)[0]; return near(diff(f, 1.3), d(1.3), 1e-6) && near(val(lead, { x: 1.3 }), c * n * 1.3 ** (n - 1)) && starts(q, ['Expand', 'Subtract', 'Divide', 'Now let', 'What remains']); }
      if (/continuous at \$-?\d+\$\.$/.test(q.claim)) return starts(q, ['looks only at', 'For such $x$', 'first of these', 'product law', 'what continuity means']); const [a, p] = get(q.claim, /at \$(-?\d+)\$ and \$g\(-?\d+\) = (-?\d+)/).map(Number), f = (x) => (x - a) * (p + Math.abs(x - a)); return near((f(a + 1e-6) - f(a)) / 1e-6, p, 1e-4) && near((f(a - 1e-6) - f(a)) / -1e-6, p, 1e-4) && starts(q, [`$f(${a}) = 0$`, 'So for', 'cancels', 'because $g$ is continuous', 'difference quotient']); },
    (q) => { const [L, C, B, e] = get(q.ask, /\|f\(x\) - \((.*?)\)\| \\le (\d*)\|(.*?)\|(.*?)\$/), l = fun(L), a = [...Array(21)].map((_, i) => i - 10).find((x) => fun(B)(x) === 0), c = Number(C || 1), pw = e ? val(e.replace(/^\^/, '').replace(/^\{|\}$/g, '')) : 1, m = l(1) - l(0);
      const F = [() => 0, () => 1, (u) => Math.sign(u), (u) => Math.sin(1 / u), (u) => 0.5 * Math.sign(u)].map((s) => (x) => (x === a ? l(a) : l(x) + c * Math.abs(x - a) ** pw * s(x - a))), S = F.map((f) => [slope(f, a, -1), slope(f, a, 1)]), has = S.map(([u, w]) => typeof u === 'number' && typeof w === 'number' && Math.abs(u - w) < 0.02), cont = F.every((f) => Math.abs(f(a + 1e-9) - f(a)) < 1e-2);
      return only(q, (o) => (/= -?\d+\$$/.test(o) ? cont && has.every((h, i) => h && Math.abs(S[i][0] - m) < 0.02) : /need not have/.test(o) ? cont && has.some((h) => !h) : /exists, but/.test(o) ? has.every(Boolean) && S.some((s) => Math.abs(s[0] - m) > 0.1) : !cont)); },
  ],
};
