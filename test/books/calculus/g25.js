// Chapters 25 to 27, third pass. Areas by quadrature, convergence by looking far out, and the program's test carried out.
import { fun, get, quad } from './kit.js';
import { near, only, val } from './dkit.js';
import { range, seq } from './gkit.js';

const num = Number, slope = (f, x = 1e6) => Math.log(f(2 * x) / f(x)) / Math.log(2);
/** Area between two edges x = p(y), x = q(y) between their crossings, found by scanning. */
const cross = (h, lo = -12, hi = 12, n = 24000) => { const out = []; for (let i = 0; i < n; i++) { const a = lo + ((hi - lo) * i) / n, b = lo + ((hi - lo) * (i + 1)) / n; if (h(a) === 0) out.push(a); else if (h(a) * h(b) < 0) { let [u, v] = [a, b]; for (let k = 0; k < 60; k++) { const m = (u + v) / 2; if (h(u) * h(m) <= 0) v = m; else u = m; } out.push(u); } } return out; };

export default {
  new: { 'slicing-either-way': [
    (q) => {
      if (/outside the circle/.test(q.ask)) { const [R, a] = get(q.ask, /= (\d+)\$ and outside .* = (\d+)\$/).map(num), pieces = (x) => { let n = 0, was = false; for (let y = -41.003; y < 41.003; y += 0.011) { const s = x * x + y * y, is = s < R && s > a; if (is && !was) n++; was = is; } return n; }; return pieces(0) === 2 && pieces((Math.sqrt(R) + Math.sqrt(a)) / 2) === 1 && only(q, (o) => /neither/.test(o)); }
      const [v, p, l] = get(q.ask, /between \$([xy]) = (.*?)\$ and \$[xy] = (.*?)\$/), w = v === 'x' ? 'y' : 'x', P = fun(p, w), L = fun(l, w); let lo = 1, hi = -1; for (let t = -40; t <= 40; t += 0.001) if (P(t) < L(t) - 1e-9) { if (hi < lo) lo = t; hi = t; } if (hi < lo) return false;
      /* along w every strip runs from P to L; the other way it is one piece with fixed edges only if P keeps one direction */ const turns = P(lo) > P(lo + 0.02) && P(hi) > P(hi - 0.02);
      return only(q, (o) => (turns ? (v === 'x' ? /dy/ : /dx/) : /both/).test(o)); },
    (q, z) => { const [p, l] = get(q.ask, /by \$x = (.*?)\$ and \$x = (.*?)\$/), P = fun(p, 'y'), L = fun(l, 'y'), h = (y) => L(y) - P(y), c = cross(h, -12.0003, 12); return c.length === 2 && near(quad(h, c[0], c[1]), z.length === 2 ? z[0] / z[1] : z[0], 1e-6); },
    (q, z) => { const [l, e, X, Y] = get(q.ask, /left edge \$x = (.*?)\$ and the right edge \$x = (.*?)\$.*meet at \$\((\d+), (\d+)\)\$/), P = fun(l, 'y'), R = fun(e, 'y'), c = num(Y); return near(P(c), num(X)) && near(R(c), num(X)) && near(quad((y) => R(y) - P(y), 0, c), z.length === 2 ? z[0] / z[1] : z[0]); },
  ] },
  rungs: {
    'does-it-converge': {
      1450: (q) => { const [a, f, g, M] = get(q.claim, /^\$\\int_\{(\d+)\}\^\{\\infty\} (.*?)\\,dx\$ is finite\. \(Known: \$\\int_\{\d+\}\^\{\\infty\} (.*?)\\,dx = (.*?)\$/), F = fun(f), G = fun(g), A = num(a); return range(60, (i) => A + 0.001 + i * 0.3).every((x) => F(x) >= 0 && F(x) <= G(x)) && near(quad(G, A, Infinity), val(M), 1e-5) && seq(q, [/^For/, /^Let \$A/, /^The area under/, /^As the lower/, /^Something/]); },
      1800: (q) => { const [f, yes] = get(q.claim, /\\infty\} (.*?)\\,dx\$ (is finite|has no bound)/), F = fun(f), [g, L] = get(q.lines[0], /g\(x\) = (.*?)\$: .* tends to \$(.*?)\$/), G = fun(g), [lo, hi] = get(q.lines[1], /between \$(.*?)\$ and \$(.*?)\$/).map((x) => val(x)), v = val(L); return near(F(1e7) / G(1e7), v, 1e-4) && near(lo, v / 2) && near(hi, 2 * v) && (slope(F) < -1.01) === (yes === 'is finite') && seq(q, [/^Far out/, /^So from/, /^For/, /^The integral/, /^So by/]); },
    },
    'tails-and-ends': { 1600: (q) => { const [f] = get(q.ask, /y = (.*?)\$, from/), F = fun(f), s = slope(F), horn = /horn/.test(q.ask), one = horn ? 2 * s < -1.001 : s < -1.001, two = horn && s < -1.001; return only(q, (o) => { const w = o.match(/is (finite|infinite), .* is (finite|infinite)/); return (w[1] === 'finite') === one && (w[2] === 'finite') === two; }); } },
    'lengths-and-chances': { 1750: (q) => { const [f, a, b, d] = get(q.claim, /y = (.*?)\$ from \$x = (\d+)\$ to \$x = (\d+)\$.*\\sqrt\{1 \+ \((.*?)\)\^2\}/), F = fun(f), D = fun(d); return num(a) < num(b) && [0.1, 0.23].every((x) => near((F(x + 1e-5) - F(x - 1e-5)) / 2e-5, D(x), 1e-4)) && seq(q, [/^Mark/, /^Each piece/, /^By the Mean/, /^Add up/, /^Let the/]); } },
    'design-a-rule': {
      1450: (q) => { const tol = num(get(q.ask, /at most ([\d.]+) on each/)[0]), bad = q.show.table.rows.filter((w) => Math.abs(w[2] - w[1]) / 15 > tol); return bad.length === 1 && only(q, (o) => o === `From ${bad[0][0]}`); },
      1700: (q, z) => { const T = get(q.ask, /gives (-?[\d.]+), (-?[\d.]+) and (-?[\d.]+)\. Halving/).map(num); /* fit I + a/n^2 + b/n^4 to the three values */ const S = [0, 1].map((i) => T[i + 1] + (T[i + 1] - T[i]) / 3); const I = S[1] + (S[1] - S[0]) / 15; return near(z[0], S[0], 1e-6) && near(z[1], S[1], 1e-6) && near(z[2], I, 1e-6); },
    },
  },
};
