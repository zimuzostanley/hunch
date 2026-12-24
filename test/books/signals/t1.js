// Checks for the deeper pass, chapters 1 to 4. Each works the answer out again from the problem's picture, wording or raw data.
import { PI, TAU, abs, add, assert, bar, bin, ceil, chosen, cos, div, exp, firstFlaw, floor, gcd, got, hypot, integral, last, log, max, min, mul, near, nu, only, plain, plot, range, round, same, simulate, sin, size, sqrt, statements, sum, turn } from './tools.js';

const truths = (p, t, tol = 1e-6) => firstFlaw(p, (i, l) => (t[i] === null ? i !== p.bad : near(last(l), t[i], tol)));
/** The letters a table of statements should have, from each statement's key. */
const letters = (p, truth) => { const want = p.data.st.map((s, i) => (truth(s.k, i) ? 'ABCDE'[i] : '')).filter(Boolean).join(' ') || 'none'; assert.equal(p.answer, want, `${JSON.stringify(p.show.table.rows)}`); p.data.st.forEach((s, i) => assert.equal(!!truth(s.k, i), s.ok)); return true; };
/** Smallest N up to 600 with x[n+N] = x[n], or 0. */
const period = (x) => { for (let N = 1; N <= 600; N++) if (range(700).every((n) => abs(x(n + N) - x(n)) < 1e-9)) return N; return 0; };
/** Is the point on the piecewise-linear path? */
const onPath = (pts, [x, y], tol = 1e-3) => pts.some((a, i) => { const b = pts[i + 1]; if (!b) return hypot(a[0] - x, a[1] - y) < tol; const L = hypot(b[0] - a[0], b[1] - a[1]) || 1e-12, t = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L / L)); return hypot(a[0] + t * (b[0] - a[0]) - x, a[1] + t * (b[1] - a[1]) - y) < tol; });
/** A smooth pulse on 0 to 1 with energy E. */
const bump = (E) => (t) => (t > 0 && t < 1 ? sqrt(630 * E) * t * t * (1 - t) * (1 - t) : 0);
import more from './t1b.js';

export default {
  ...more,
  'anatomy-count': (p) => { const d = p.data, T = d.T, want = [[1, d.n, d.n * d.fs], [1, 3 * d.parts, 3 * d.parts * d.ifs], [3, 3, 3 * d.W * d.H * d.F], [3, 1, d.W * d.H * d.F], [3, 2, 2 * d.W * d.H * d.F], [4, 1, d.g[0] * d.g[1] * d.g[2] * d.V]][d.k]; assert.ok(p.ask.includes(d.k === 0 ? 'microphones' : d.k === 1 ? 'wrist band' : d.k === 2 ? 'colour video' : d.k === 3 ? 'greyscale video' : d.k === 4 ? 'pair of greyscale' : 'scanner')); return same(p, [want[0], want[1], want[2] * T]); },
  'anatomy-path': (p) => {
    const { a, b, c, d, names } = p.data, f = { sin: (t) => sin(TAU * t), cos: (t) => cos(TAU * t), ncos: (t) => -cos(TAU * t), sin2: (t) => sin(2 * TAU * t), cos2: (t) => cos(2 * TAU * t), tilt: (t) => cos(TAU * t - PI / 4) }, tex = { sin: '\\sin(2\\pi t)', cos: '\\cos(2\\pi t)', ncos: '\\cos(2\\pi t)', sin2: '\\sin(4\\pi t)', cos2: '\\cos(4\\pi t)', tilt: '\\cos(2\\pi t - 45^\\circ)' };
    const pts = plot(p).curves[0], fits = (k) => { const path = range(2001).map((i) => [c + a * cos((TAU * i) / 2000), d + b * f[k](i / 2000)]); return pts.every((q) => onPath(path, q, 5e-3)) && path.filter((_, i) => i % 50 === 0).every((q) => onPath(pts, q, 2e-2)); };
    const write = (n) => { const neg = n === 'ncos', co = b === 1 ? '' : String(b); return `$x_2(t) = ${d ? `${d} ${neg ? '- ' : '+ '}` : neg ? '-' : ''}${co}${tex[n]}$`; };
    return only(p, (o) => { const k = names.find((n) => write(n) === o); assert.ok(k, o); return fits(k); });
  },
  'energy-scale': (p) => { const { k, a, b, E } = p.data, x = bump(E), y = k === 0 ? (t) => a * x(t - 3) : k === 1 ? (t) => a * x(b * t) : (t) => a * x(-t / b); return same(p, [integral((t) => y(t) ** 2, -8, 8, 16000)], 1e-5); },
  'power-proof': (p) => { const { v, A, B, c, f1, f2, ph } = p.data, x = v === 0 ? (t) => c + A * cos(TAU * f1 * t + (ph * PI) / 180) : v === 1 ? (t) => A * cos(TAU * f1 * t) + B * sin(TAU * f1 * t) : (t) => A * cos(TAU * f1 * t) + B * cos(TAU * f2 * t); assert.ok(near(integral((t) => x(t) ** 2, 0, 1, 40000), last(p.claim), 1e-6), p.claim); assert.ok(near(last(p.lines.at(-1)), last(p.claim))); return p.lines.length === 4; },
  'energy-flaw': (p) => { const { a, b, c, E } = p.data, x = bump(E), en = (y) => integral((t) => y(t) ** 2, -2, 14, 32000), t = [en((u) => x(u - c)), en((u) => x(b * u - c)), en((u) => a * x(b * u - c))]; assert.equal(near(last(p.claim), t[2], 1e-3), p.bad < 0); return truths(p, t, 1e-4); },
  'power-class': (p) => {
    const { k, A, B, a, c, w, p: pw, q, te, two } = p.data, x = [(t) => A / (c + t) ** pw, (t) => A * (te ? t : 1) * exp(-a * t), (t) => (two ? A - B * exp(-a * t) : A * (1 - exp(-a * t))), (t) => A * cos(w * t) + B, (t) => A * t ** q + B, (t) => A * exp(-a * t) + B, null][k];
    if (k === 6) { assert.ok(/\{1\/[34]\}/.test(p.data.f)); return chosen(p).startsWith('Infinite energy, zero'); }
    // E(T) by integrating in u = ln(1 + t); its growth rate in ln T decides the class.
    const E = (T) => integral((u) => x(exp(u) - 1) ** 2 * exp(u), 0, log(1 + T), k === 3 ? 40000 : 8000), [T1, T2] = k === 3 ? [20, 200] : [1e5, 1e7], s = log(E(T2) / E(T1)) / log(T2 / T1), cls = s < 0.02 ? 0 : s < 0.9 ? 1 : s < 1.1 ? 2 : 3;
    return chosen(p) === ['Finite energy, zero average power', 'Infinite energy, zero average power', 'Infinite energy, finite average power above zero', 'Infinite energy, infinite average power'][cls];
  },
  'five-questions': (p) => letters(p, (k) => k === p.data.cat) && p.ask.includes(p.data.cat),
  'vocabulary-traps': (p) => letters(p, (k) => (k[0] === 't' ? true : k[0] === 'f' ? false : k[0] === 'rate' ? near(1000 / k[1], k[2]) : k[0] === 'levels' ? 2 ** k[1] === k[2] : k[0] === 'gain' ? k[1] ** 2 === k[2] : assert.fail(k[0]))),
  'steps-read': (p) => { const [A, P, B, Q] = got(p), pts = plot(p).points; assert.ok(P < Q); return pts.every(([n, v]) => v === (n >= P ? A : 0) + (n >= Q ? B : 0)); },
  'running-sum': (p) => { const y = plot(p).points.map((q) => q[1]), [a, b] = nu(p.ask.split('Find')[1]).filter((_, i) => i > 0); return same(p, [y[0], y[a] - y[a - 1], y[b] - y[b - 1]]); },
  'impulse-proofs': (p) => {
    const { t, c, m, a, b } = p.data, u = (n) => (n >= 0 ? 1 : 0), ramp = (n) => n * u(n), dl = (n) => (n === 0 ? 1 : 0), ns = range(121, -60);
    if (t === 0) { assert.ok(p.claim.includes(`${c === 1 ? '' : c === -1 ? '-' : c}r[n ${m > 0 ? `- ${m}` : `+ ${-m}`}]`)); return ns.every((n) => c * ramp(n - m) - c * ramp(n - 1 - m) === c * u(n - m - 1)) && ns.every((n) => ramp(n) === sum(range(200, -100).filter((k) => k <= n).map((k) => u(k - 1)))); }
    if (t === 1) return ns.every((n) => u(n - a) - u(n - b) === sum(range(b - a, a).map((k) => dl(n - k)))) && p.claim.includes(`${b - a} impulses`);
    const x = (n) => ((n * 7 + 3) % 11) - 5; return ns.every((n) => sum(range(300, -150).map((k) => x(k) * c * dl(n - m - k))) === c * x(n - m));
  },
  'sift-integral': (p) => { const { p: P, q, s, a, b, A, B, lo, hi } = p.data, w = 0.01, g = (t) => exp((-t * t) / 2 / w / w) / w / sqrt(TAU); return same(p, [integral((t) => (P * t * t + q * t + s) * (A * g(t - a) + B * g(t - b)), lo, hi, 60000)], 2e-3); },
  'transform-plot': (p) => {
    const { s0, w, h, right, opts } = p.data, x = (t) => (t > s0 && t < s0 + w ? (h * (t - s0)) / w : 0), c = plot(p).curves[0], shown = (t) => { for (let i = 0; i + 1 < c.length; i++) { const [a, b] = [c[i], c[i + 1]]; if (b[0] > a[0] && t >= a[0] && t <= b[0]) return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); } return 0; };
    const fits = ([al, be]) => range(400).every((i) => { const t = plot(p).x[0] + ((plot(p).x[1] - plot(p).x[0]) * (i + 0.37)) / 400, edge = [s0, s0 + w].some((e) => abs(al * t + be - e) < 0.05); return edge || abs(shown(t) - x(al * t + be)) < 1e-6; });
    const all = [right, ...opts], texOf = ([al, be]) => `${{ 1: 't', '-1': '-t', 2: '2t', '-2': '-2t', 0.5: '\\tfrac{t}{2}', '-0.5': '-\\tfrac{t}{2}' }[al]} ${be < 0 ? `- ${-be}` : `+ ${be}`}`;
    return only(p, (o) => { const k = all.find((q) => o === `$x(${texOf(q)})$`); assert.ok(k, o); return fits(k); });
  },
  'transform-back': (p) => { const [a, b] = got(p), { c, d, e } = p.data, ends = [(c - b) / a, (d - b) / a].sort((u, v) => u - v); assert.equal(a < 0, p.ask.includes('backwards')); return near(ends[0], e[0]) && near(ends[1], e[1]); },
  'period-three': (p) => same(p, p.data.seqs.map((s) => period(s.k === 0 ? (n) => cos((PI * s.p * n) / s.q) : s.k === 1 ? (n) => cos(s.a * n) : s.k === 2 ? (n) => (-1) ** n * cos((PI * n) / s.q) : s.k === 3 ? (n) => cos((PI * n) / s.q) ** 2 : (n) => cos(s.dec * PI * n)))),
  'period-flaw': (p) => { const { f, fs } = p.data, N = period((n) => cos((TAU * f * n) / fs)), cyc = (N * f) / fs; assert.equal(last(p.claim) === N, p.bad < 0, p.claim); return truths(p, [fs / f, N / cyc, cyc, N]); },
  'time-traps': (p) => letters(p, (k) => {
    const u = (n) => (n >= 0 ? 1 : 0), ns = range(41, -20);
    return { t: () => true, time: () => near(k[2] / k[1], k[3]), cosint: () => period((n) => cos(k[1] * n)) > 0, cosper: () => period((n) => cos((PI * n) / k[1])) === k[2], du: () => ns.every((n) => (n === 0 ? 1 : 0) === u(n) - u(n - 1)), ud: () => ns.every((n) => u(n) === (n === 0 ? 1 : 0) - (n === 1 ? 1 : 0)),
      sumu: () => ns.every((n) => sum(range(100, -50).filter((j) => j <= n).map(u)) === n * u(n)), altern: () => false, energy: () => sum(range(4000).map((n) => k[1] ** (2 * n))) < 1e6, shift: () => true, scale: () => false, flipshift: () => false, odd0: () => true, stepenergy: () => false }[k[0]]();
  }),
};
