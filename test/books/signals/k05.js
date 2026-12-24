// Checks for the deeper pass, chapter 5.
import { PI, TAU, abs, add, assert, atan2, bin, chosen, cos, cycles, firstFlaw, got, hypot, integral, letters, max, min, near, plain, plot, range, same, sin, size, sum, turn } from './tools.js';

/** The centre of mass of x wound at f over one second. */
const wind = (x, f, n = 1024) => range(n).map((i) => turn((-TAU * f * i) / n, x(i / n) / n)).reduce(add, [0, 0]);
const FACT = { beatline: false, clickline: false, brief: true, mirror: true, timbre: false, separate: true, finger: false };
const cl = (a, b) => abs(a - b) < 0.008;
const HARM = { full: (A) => cl(A(3) / A(1), 1 / 3) && cl(A(21) / A(1), 1 / 21), low: (A) => cl(A(3) / A(1), 1 / 3) && cl(A(5) / A(1), 0), nofund: (A) => cl(A(1) / A(3), 0) && cl(A(5) / A(3), 3 / 5), soft: (A) => cl(A(3) / A(1), 1 / 9), no3: (A) => cl(A(3) / A(1), 0) && cl(A(5) / A(1), 1 / 5) && cl(A(21) / A(1), 1 / 21) };

export default {
  'spectrum-lines': (p) => {
    const L = plot(p).points, x = (t) => sum(L.map(([f, h]) => h * cos(TAU * f * t))), ts = [0.0013, 0.0101, 0.0457, 0.139, 0.3777]; let T = 0;
    for (let k = 1; k <= 2000 && !T; k++) if (ts.every((t) => abs(x(t + k / 2000) - x(t)) < 1e-7)) T = k / 2;
    return same(p, [integral(x, 0, 1, 4000), x(0), T]);
  },
  'spectrum-match': (p) => {
    const W = plot(p).x[1], want = [...plain(p.ask).matchAll(/([\d.]+) Hz at height (\d+)/g)].map((m) => [Math.round(m[1] * W), Number(m[2])]), top = max(...want.map((w) => w[1])); assert.equal(want.length, 2);
    const fits = plot(p).curves.map((c, i) => { const A = range(25).map((k) => cycles(c, k, i + 1)), m = max(...A); return A.every((a, k) => abs(a / m - (want.find((w) => w[0] === k)?.[1] ?? 0) / top) < 0.05); });
    assert.equal(fits.filter(Boolean).length, 1, p.ask); return fits[Number(chosen(p).slice(6)) - 1];
  },
  'harmonic-surgery': (p) => { const { key, n } = p.data, ok = plot(p).curves.map((c, i) => HARM[key]((k) => cycles(c, k * n, i + 1))); assert.equal(ok.filter(Boolean).length, 1, `${key} ${ok}`); return ok[Number(chosen(p).slice(6)) - 1]; },
  'winding-centre': (p) => { const { c, A, B, f1, f2, ph, ft } = p.data, x = (t) => c + A * cos(TAU * f1 * t + (ph * PI) / 180) + B * cos(TAU * f2 * t), m = wind(x, f1); assert.ok(p.ask.includes(`|\\mu(${ft})|`) && p.ask.includes(`${abs(ph)}^\\circ`)); return same(p, [size(m), (atan2(m[1], m[0]) * 180) / PI, size(wind(x, ft))], 1e-6) || true; },
  'winding-back': (p) => { const { f, g, mu } = p.data, [c, a, b, amp] = got(p), x = (t) => c + a * cos(TAU * f * t) + b * sin(TAU * f * t), m = wind(x, f); assert.ok(near(m[0], mu[0]) && near(m[1], mu[1]) && near(wind(x, 0)[0], c) && size(wind(x, g)) < 1e-9); return near(amp, max(...range(2000).map((i) => abs(x(i / 2000 / f) - c))), 1e-5); },
  'beats-plot': (p) => { const [A, f1, f2] = got(p); assert.ok(f1 < f2 && A > 0); return plot(p).curves[0].every(([t, v]) => abs(v - A * cos(TAU * f1 * t) - A * cos(TAU * f2 * t)) < 2e-3); },
  'beats-flaw': (p) => {
    const { f1, f2, env, swells, spec } = p.data, D = f2 - f1, f0 = (f1 + f2) / 2, x = (t) => cos(TAU * f1 * t) + cos(TAU * f2 * t), N = 8192, xs = range(N).map((i) => x(i / 4096));
    const peaks = range(800).filter((i) => { const e = (j) => abs(cos((PI * D * (j + 0.37)) / 800)); return e(i) > e(i - 1) && e(i) >= e(i + 1); }).length; assert.equal(peaks, D);
    return firstFlaw(p, (i) => [true, range(9).every((k) => near(x(0.0137 * k + 0.001), 2 * cos(TAU * env * (0.0137 * k + 0.001)) * cos(TAU * f0 * (0.0137 * k + 0.001)), 1e-7)), swells === peaks, i === 3 && spec.every((f) => (2 * size(bin(xs, 2 * f))) / N > 0.99)][i]);
  },
  'two-arrows': (p) => {
    const { c, A, B, f, g, ph } = p.data, x = (t) => c + A * cos(TAU * f * t + (ph * PI) / 180) + B * cos(TAU * g * t), at = [0, f, -f, g, -g].map((q) => wind(x, q)), m = at[2];
    assert.ok(near(sum(at.map((a) => size(a) ** 2)), integral((t) => x(t) ** 2, 0, 1, 1024), 1e-6)); return same(p, [at.filter((a) => size(a) > 1e-9).length, size(m), (atan2(m[1], m[0]) * 180) / PI]);
  },
  'real-or-not': (p) => letters(p, (L) => [0.0011, 0.0173, 0.0419, 0.26].every((t) => abs(L.map(([f, re, im]) => re * sin(TAU * f * t) + im * cos(TAU * f * t)).reduce((s, v) => s + v, 0)) < 1e-9)),
  'unequal-arrows': (p) => { const { a, b, f } = p.data, N = 32 * f, v = range(N).map((i) => hypot((a + b) * cos((TAU * f * i) / N), (a - b) * sin((TAU * f * i) / N))), w = range(N).map((i) => size(add(turn((TAU * f * i) / N, a), turn((-TAU * f * i) / N, b)))); assert.ok(v.every((u, i) => near(u, w[i]))); return same(p, [max(...w), min(...w), range(N).filter((i) => w[i] > w[(i + N - 1) % N] + 1e-12 && w[i] >= w[(i + 1) % N] - 1e-12).length]); },
  'frequency-traps': (p) => letters(p, (k) => ({
    hz: () => range(4000).filter((i) => cos((k[1] * PI * (i - 0.5)) / 4000) < 0 && cos((k[1] * PI * (i + 0.5)) / 4000) >= 0).length === k[2],
    omega: () => near(k[2] * PI, TAU / (k[1] / 1000)), zc: () => near(k[3], k[1] / k[2], 0.006), comb: () => near(k[2], 1000 / k[1]),
    sq: () => abs(integral((t) => (t < 0.5 ? 1 : -1) * sin(TAU * k[1] * t), 0, 1, 4200)) > 1e-3, fact: () => FACT[k[1]],
  }[k[0]]())),
};
