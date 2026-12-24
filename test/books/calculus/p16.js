// Checks for chapters 13 to 18, sixth pass: small time steps for the rates, searches for the best shapes, counting on fine
// grids for the families of curves.
import { diff, fun, get, most, near, top, val } from './kit.js';
import { assert, curveFn, numbers, only } from './dkit.js';

const N = (s, re) => get(s, re).map(Number), { PI, sqrt, abs } = Math;
/** How fast the depth grows when the volume V(depth) gains q in one unit of time. */
const rise = (V, h, q) => q / diff(V, h);
/** Volume of water at depth h when the surface at height z has the area A(z). */
const heap = (A, h, n = 400) => { let s = 0; for (let i = 0; i < n; i++) s += (A(((i + 0.5) * h) / n) * h) / n; return s; };
/** Sign changes of g on [a, b]: [from minus to plus, from plus to minus]. */
const turns = (g, a, b, n = 20011) => { let up = 0, down = 0, p = 0; for (let i = 0; i <= n; i++) { const s = Math.sign(g(a + ((b - a) * i) / n)); if (!s) continue; if (p < 0 && s > 0) up++; if (p > 0 && s < 0) down++; p = s; } return [up, down]; };
const share = (ok, a, b, n = 60000) => { let k = 0; for (let i = 0; i < n; i++) if (ok(a + ((b - a) * (i + 0.5)) / n)) k++; return (k * (b - a)) / n; };
const slope = (f, h = 1e-4) => (x) => (f(x + h) - f(x - h)) / (2 * h), bend = (f, h = 1e-3) => (x) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
/** f is the maker's formula with letters; find where it is greatest on [0, hi]. */
const peak = (f, hi) => most(f, 0, hi, 4000);

export default [
  { rungs: { 'rates-in-shapes': {
    1400: (q) => { const [L, H, w, Q, h] = N(q.ask, /is (\d+) cm long\. .* (\d+) cm high and (\d+) cm wide .* at ([\d.]+) litres .* is (\d+) cm deep/); return { near: rise((z) => heap((y) => ((w * y) / H) * L, z), h, 1000 * Q), tol: 1e-6 }; },
    1450: (q) => { const [H, W, leak, h, v] = N(q.ask, /is (\d+) cm high and (\d+) cm across .* time (\d+) cm³ .* is (\d+) cm deep its level rises by (\d+) cm/), V = (z) => heap((y) => PI * ((W / 2) * (y / H)) ** 2, z); return { near: diff(V, h) * v + leak, tol: 0.06 }; },
    1550: (q) => { const [H, u, x] = N(q.ask, /is (\d+) m above .* in at ([\d.]+) m a minute\. .* still (\d+) m away/), t = 1e-6, L = Math.hypot(H, x) - u * t; return { near: (x - sqrt(L * L - H * H)) / t, tol: 1e-3 }; },
    1750: (q) => { const [len, wid, a, b, Q, h] = N(q.ask, /is (\d+) m long and (\d+) m wide\. .* from (\d+) m below .* to (\d+) m below .* then ([\d.]+) m³ .* is ([\d.]+) m deep/); return { near: rise((z) => { let s = 0; const n = 4000; for (let i = 0; i < n; i++) { const floor = -b + ((b - a) * (i + 0.5)) / n; s += Math.max(0, -b + z - floor) * (len / n) * wid; } return s; }, h, Q), tol: 2e-3 }; },
  } } },
  { rungs: { 'how-wrong-is-the-line': {
    1300: (q) => { const [a] = N(q.ask, /at \$x = (-?\d+)\$/), L = fun(get(q.ask, /L\(x\) = (.*?)\$/)[0]), up = /f''\(x\) >/.test(q.ask) ? 1 : -1, F = [0.1, 3].map((c) => (x) => L(x) + up * c * (x - a) ** 2); return only(q, (o) => { const [p, d, x, s, y] = get(o, /f'\((-?\d+)\) = (-?\d+)\$ and \$f\((-?[\d.]+)\) (.) (-?[\d.]+)\$/); return F.every((f) => near(slope(f)(Number(p)), Number(d), 1e-5) && (s === '<' ? f(Number(x)) < Number(y) - 1e-9 : s === '>' ? f(Number(x)) > Number(y) + 1e-9 : near(f(Number(x)), Number(y), 1e-9))); }); },
  } } },
  { new: {
    'families-of-curves': [
      (q) => { const s = q.ask, g = (a) => (x) => x ** 3 - a * x, info = (a) => { const f = g(a), m = most(f, -Math.max(2, a), 0, 6000); return [2 * abs(m), 2 * f(m)]; }; const w = q.answer; if (/How far apart are their heights/.test(s)) { const d = N(s, /are (\d+) apart/)[0]; return { near: info(3 * (d / 2) ** 2)[1], tol: 1e-5 }; } const D = N(s, /is (\d+) higher/)[0]; const a = /Find \$a\$/.test(s) ? w : 3 * (w / 2) ** 2, [x, y] = info(a); return near(y, D, 1e-5) && (/Find \$a\$/.test(s) || near(x, w, 1e-4)); },
      (q) => { const [t, hi, u, lo] = N(q.ask, /highest at \$t = (\d+)\$, with (\d+) .* lowest at \$t = (\d+)\$, with (\d+) /), f = (x) => (hi + lo) / 2 + ((hi - lo) / 2) * Math.cos((PI * (x - t)) / (u - t)); return { near: top(slope(f), t, t + 2 * (u - t), 500) / PI, tol: 1e-4 }; },
      (q, [a, b]) => { const [H, p] = N(q.ask, /frac\{([\d.]+)\}\{e\}\$, and it is reached at \$t = ([\d.]+)\$/), f = (t) => a * t * Math.exp(-t * b), m = peak(f, 60); return near(m, p, 2e-3) && near(f(m) * Math.E, H, 2e-3); },
      (q, a) => { const f = fun(get(q.ask, /f\(x\) = (.*?)\$\./)[0]), [mn, mx] = turns(slope(f), -16.1, 16.03, 6007), [i, j] = turns(bend(f), -16.1, 16.03, 6007); return a[0] === mn && a[1] === mx && a[2] === i + j; },
      (q, a) => { const f = (c) => fun(get(q.ask, /curve \$y = (.*?)\$/)[0], 'x', { c }), g = q.kind === 'num' ? f(a[0]) : f(0), want = q.kind === 'num' ? N(q.ask, /at \$x = (-?\d+)\$ and \$x = (-?\d+)\$/) : a, k = bend(g, 1e-3); return want[0] < want[1] && want.every((x) => k(x - 0.05) * k(x + 0.05) < 0) && k((want[0] + want[1]) / 2) < 0; },
      (q) => { const [A, s, p, d] = N(q.ask, /close to (\d+) units\. .* by ([\d.]+) units a minute\. .*frac\{(\d+)\}\{(\d+)\}/); let y = 0, t = 0; const h = 1e-4 * (A / s); while (y < (A * p) / d) { const k = (z) => s * (1 - z / A); y += h * k(y + (h / 2) * k(y)); t += h; } return { near: t, tol: 0.012 }; },
      (q, [b]) => { const F = (c) => slope(fun(get(q.ask, /f\(x\) = (.*?)\$ may/)[0], 'x', { b: c })), low = (c) => Math.min(...Array.from({ length: 6001 }, (_, i) => F(c)(-6 + i / 500))); return low(b) > -1e-5 && low(b - 1) < -1e-3; },
      (q, [M, t]) => { const [p, A, s] = N(q.ask, /starts at (\d+), .* close to (\d+)\. .* gains ([\d.]+) hundred users a week/), P = (k) => (x) => A / (1 + M * Math.exp(-k * x)), best = (k) => top(slope(P(k)), 0, 80, 500); let lo = 0.01, hi = 5; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (best(m) < s) lo = m; else hi = m; } return near(P(1)(0), p) && near(most(slope(P(lo)), 0, 80, 3000), t, 0.012); },
    ],
    'speeding-or-slowing': [
      // Build a curve that behaves as told, and read the signs off it.
      (q) => { const up = /still (rises|grows|climbs)/.test(q.ask), quick = /faster and faster|more quickly/.test(q.ask), v = (t) => (up ? 1 : -1) * (quick ? 1 + t : 1 / (1 + t)), a = slope(v)(0.5), s = (x) => (x > 0 ? '>' : '<'); return only(q, (o) => { const m = get(o, /f' (.) 0\$ and \$f'' (.) 0/); return m[0] === s(v(0.5)) && m[1] === s(a); }); },
      (q) => { const [t] = N(q.ask, /after (\d+) seconds/), R = q.show.table.rows, i = R.findIndex((x) => x[0] === t), [p, m, n] = [R[i - 1], R[i], R[i + 1]], c = p[1] / ((p[0] - m[0]) * (p[0] - n[0])) + m[1] / ((m[0] - p[0]) * (m[0] - n[0])) + n[1] / ((n[0] - p[0]) * (n[0] - m[0])); return { near: 2 * c, tol: 1e-9 }; },
      (q) => { const f = curveFn(q), [, a, b] = q.ask.match(/\$f' (.) 0\$ and \$f'' (.) 0\$/); return q.show.plot.points.map(([x, , l]) => { const d = (f(x + 0.16) - f(x - 0.16)) / 0.32, e = (f(x + 0.4) - 2 * f(x) + f(x - 0.4)) / 0.16; return (a === '>' ? d > 0 : d < 0) && (b === '>' ? e > 0 : e < 0) ? l : ''; }).join(''); },
      (q) => { const v = fun(get(q.ask, /v\(t\) = (.*?)\$/)[0], 't'), T = N(q.ask, /and \$t = (\d+)\$/)[0], sp = slope((t) => abs(v(t)), 1e-6); return { near: share((t) => sp(t) < 0, 0, T), tol: 1e-3 }; },
      (q, a) => { const s = fun(get(q.ask, /s\(t\) = (.*?)\$/)[0], 't'), T = N(q.ask, /and \$t = (\d+)\$/)[0], near0 = slope((t) => abs(s(t)), 1e-6), sp = slope((t) => abs(slope(s)(t)), 1e-4); return near(share((t) => near0(t) < 0, 0, T), a[0], 1e-3) && near(share((t) => sp(t) < 0, 0, T), a[1], 1e-3); },
    ],
  }, rungs: { 'slope-signs': {
    1450: (q) => { const d = fun(get(q.ask, /f'\(x\) = (.*?)\$/)[0]), b = N(q.ask, /except \$x = (-?\d+)\$/)[0], [mn, mx] = turns((x) => (abs(x - b) < 1e-9 ? 0 : d(x)), -20.003, b - 1e-4).map((x, i) => x + turns(d, b + 1e-4, 20.003)[i]); return only(q, (o) => (/^No/.test(o) ? !mn && !mx : /^One/.test(o) ? mn && mx : /maximum at/.test(o) ? mx === 1 && !mn : mn === 1 && !mx)); },
  } } },
  { rungs: { 'does-a-best-exist': {
    1600: (q, a) => { const [c, H, L, M] = N(q.ask, /for \$x < (-?\d+)\$ .* = (-?\d+)\$, \$f\(x\) \\to (-?\d+)\$ .* \$f\(x\) \\to (-?\d+)\$ as/), f = (x) => { const u = x - c, e = 1 / (1 + u * u); return x < c ? L + (H - L) * e : M + (H - M) * e; }; assert.equal(/f'\(x\) > 0\$ for \$x </.test(q.ask), H > L); return N(q.ask, /has \$f\(x\) = (-?\d+)\$, and how many has \$f\(x\) = (-?\d+)\$/).every((k, i) => { const g = (x) => f(x) - k, n = k === H ? 1 : turns(g, c - 4000, c, 400001).reduce((x, y) => x + y) + turns(g, c, c + 4000, 400001).reduce((x, y) => x + y); return n === a[i]; }); },
  }, 'best-shape': {
    1600: (q, [w, h]) => { const [A, a, b] = N(q.ask, /holds (\d+) cm² .* of (\d+) cm on .* of (\d+) cm at/), page = (x) => -(x + 2 * a) * (A / x + 2 * b); return near(w * h, A) && near(most(page, 0.5, A, 4000), w, 1e-3); },
    1650: (q, [x, h]) => { const [p, s, C] = N(q.ask, /costs (\d+) pounds per m² and the sides cost (\d+) pounds per m²\. You have (\d+) pounds/), H = (u) => (C - p * u * u) / (4 * s * u); return near(most((u) => u * u * H(u), 0.01, sqrt(C / p), 4000), x, 1e-3) && near(H(x), h, 1e-9); },
    1950: (q) => { const [b, s] = N(q.ask, /bottom (\d+) mm wide and two sides of (\d+) mm/); return { near: Math.cos(most((t) => s * Math.sin(t) * (b + s * Math.cos(t)), 0, PI / 2, 2000)), tol: 1e-5 }; },
  } } },
  { rungs: { 'lhopital-ratios': {
    1250: (q) => { const [a, f, g] = get(q.ask, /At \$x = (-?\d+)\$ .* line \$y = (.*?)\$, .* line \$y = (.*?)\$\./), [F, G] = [f, g].map((s) => fun(s)), x = Number(a) + 1e-7; return { near: (F(x) + 5e-14) / (G(x) - 3e-14), tol: 1e-4 }; },
    1450: (q) => { const [v, d, e] = q.show.table.rows.map((r) => r.slice(1).map((x) => val(String(x).replace('−', '-')))), h = 1e-5, at = (i) => v[i] + d[i] * h + (e[i] * h * h) / 2; return { near: at(0) / at(1), tol: 1e-3 }; },
  } } },
];
void numbers;
