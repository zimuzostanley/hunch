// Checks for the deeper pass, chapter 6.
import { PI, TAU, abs, assert, bin, chosen, cos, cycles, firstFlaw, got, integral, last, letters, max, near, plot, range, same, sin, size, sum } from './tools.js';

const avg = (f, n = 512) => sum(range(n).map((i) => f((i + 0.5) / n))) / n;

export default {
  'harmonics-fit': (p) => letters(p, (f) => abs((f * p.data.T) / 1000 - Math.round((f * p.data.T) / 1000)) < 1e-9),
  'symmetry-plot': (p) => {
    const c = plot(p).curves[0].slice(0, 200), co = (k, g) => (2 / 200) * sum(c.map(([t, v]) => v * g(TAU * k * t))), ks = range(8, 1), a = ks.map((k) => co(k, cos)), b = ks.map((k) => co(k, sin)), z = (v) => abs(v) < 2e-3;
    assert.ok(plot(p).curves[0].every(([t, v], i, all) => i < 200 || abs(v - all[i - 200][1]) < 1e-3));
    const want = [a.every(z), b.every(z), ks.every((k, i) => k % 2 || (z(a[i]) && z(b[i]))), ks.every((k, i) => k % 2 === 0 || (z(a[i]) && z(b[i])))].map((v, i) => (v ? 'ABCD'[i] : '')).filter(Boolean).join(' ') || 'none';
    assert.equal(p.answer, want); return true;
  },
  'decay-pair': (p) => {
    const { n, slow } = p.data, jumpy = plot(p).curves.map((c, i) => { const y = c.slice(0, -1).map((q) => q[1] - i - 1), m = sum(y) / y.length, E = sum(y.map((v) => (v - m) ** 2)) / y.length, low = sum(range(20 * n - 1, 1).map((k) => cycles(c, k, i + 1) ** 2 / 2)); return 1 - low / E > 3e-3; });
    assert.equal(jumpy.filter(Boolean).length, 2, `${jumpy}`); return chosen(p) === `Traces ${jumpy.map((j, i) => (j === slow ? i + 1 : 0)).filter(Boolean).join(' and ')}`;
  },
  'cross-orthogonal': (p) => { const { m, n } = p.data; assert.ok(p.claim.includes(`\\sin(${m === 1 ? '' : m}\\omega_0 t)`) && p.lines.length === 4 && p.lines[0].includes(`${m + n}\\omega_0 t`)); return abs(avg((t) => sin(TAU * m * t) * cos(TAU * n * t))) < 1e-9; },
  'projection-proof': (p) => {
    const { n, T } = p.data, cs = p.claim.includes('\\cos('), w = TAU / T, x = (t) => 1.3 + 0.7 * cos(w * (n + 1) * t) - 2.2 * sin(w * (n + 2) * t) + 4.1 * (cs ? cos : sin)(w * n * t) + 0.9 * (cs ? sin : cos)(w * n * t);
    assert.ok(p.claim.includes(`\\tfrac{1}{${T / 2}}`) && p.lines.length === 5); return near((1 / (T / 2)) * integral((t) => x(t) * (cs ? cos : sin)(w * n * t), 0, T, 1024), 4.1, 1e-7);
  },
  'coefficients-to-signal': (p) => { const { c0, c1, c2, k2 } = p.data, x = (t) => c0 + 2 * (c1[0] * cos(TAU * t) - c1[1] * sin(TAU * t)) + 2 * (c2[0] * cos(TAU * k2 * t) - c2[1] * sin(TAU * k2 * t)), xs = range(256).map((i) => x(i / 256)); return same(p, [x(0), (2 * size(bin(xs, 1))) / 256, sum(xs.map((v) => v * v)) / 256]); },
  'calculus-on-coefficients': (p) => {
    const { w0, k, c } = p.data, g = k * w0, [yr, yi, zr, zi] = got(p), term = (re, im) => (t) => 2 * (re * cos(g * t) - im * sin(g * t)), d = (f) => (t) => (f(t + 1e-5) - f(t - 1e-5)) / 2e-5, x = term(...c);
    return range(7).every((i) => near(d(x)(0.11 * i + 0.03), term(yr, yi)(0.11 * i + 0.03), 1e-5) && near(d(term(zr, zi))(0.11 * i + 0.03), x(0.11 * i + 0.03), 1e-5));
  },
  'gibbs-jump': (p) => { const { lo, hi } = p.data, J = hi - lo, x = (t) => (lo + hi) / 2 + ((2 * J) / PI) * sum(range(200).map((i) => sin(TAU * (2 * i + 1) * t) / (2 * i + 1))), [mid, top] = got(p); assert.ok(near(mid, x(0)) && near(mid, x(0.5))); return abs(top - max(...range(300, 1).map((i) => x(i * 1e-5)))) < 0.004 * J; },
  'gibbs-peak': (p) => {
    const { f, N, A } = p.data, T = 1e6 / f, S = (t) => ((4 * A) / PI) * sum(range((N + 1) / 2).map((i) => sin((TAU * (2 * i + 1) * t) / T) / (2 * i + 1))), ts = range(1500, 1).map((i) => (i * T) / (N + 1) / 1500), vs = ts.map(S), top = max(...vs), [t, h] = got(p);
    assert.ok(abs(h - top / A) < 0.012, `${top / A}`); return abs(ts[vs.indexOf(top)] - t) < 0.002 * t;
  },
  'parseval-back': (p) => { const { c, rr, h1, h2, P } = p.data, [C, P2] = got(p); return near(avg((t) => (c + C * cos(TAU * h1 * t) + (C / rr) * sin(TAU * h2 * t)) ** 2), P, 1e-9) && near(avg((t) => (c + C * cos(TAU * h1 * t)) ** 2), P2, 1e-9) && C > 0; },
  'parseval-flaw': (p) => {
    const { c, A, B, k, v } = p.data, cross = avg((t) => 2 * A * cos(TAU * t) * B * sin(TAU * k * t)) + avg((t) => 2 * c * A * cos(TAU * t)) + avg((t) => 2 * c * B * sin(TAU * k * t)), total = avg((t) => (c + A * cos(TAU * t) + B * sin(TAU * k * t)) ** 2);
    return firstFlaw(p, (i, l) => [true, near(v[0], cross, 1e-9), near(v[1], c * c), near(v[2], avg((t) => (A * cos(TAU * t)) ** 2)) && near(v[3], avg((t) => (B * sin(TAU * k * t)) ** 2)), near(last(l), total)][i]);
  },
};
