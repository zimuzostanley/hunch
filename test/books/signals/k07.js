// Checks for the deeper pass, chapter 7.
import { PI, TAU, abs, add, assert, atan2, chosen, cos, exp, got, integral, letters, max, min, near, plot, range, same, sin, size, sqrt, sum, turn } from './tools.js';

const FACT = { delaymag: false, halve: false, impulse: true, samemag: false, evenodd: true, gaussripple: false, cosine: true, brick: true, fastdecay: false };
/** Simpson's rule. */
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
/** One line of a signal sampled over one second, as [re, im]. */
const line = (x, f, n = 2048) => range(n).map((i) => turn((-TAU * f * i) / n, x(i / n) / n)).reduce(add, [0, 0]);
/** The spread in frequency of a Gaussian whose energy has spread s in time, found from its numerical transform. */
const spreadOf = (s) => { const X = (w) => integral((t) => exp(-(t * t) / (4 * s * s)) * cos(w * t), -8 * s, 8 * s, 240), ws = range(161).map((i) => ((i - 80) * 4) / (80 * s)), P = ws.map((w) => X(w) ** 2); return sqrt(sum(P.map((v, i) => v * ws[i] ** 2)) / sum(P)); };

export default {
  'pulse-train-limit': (p) => {
    const { tau, m, A } = p.data, T = tau * m, c = (k) => size([cos, sin].map((g) => integral((t) => A * g((TAU * k * t) / T), 0, tau, 400) / T));
    return same(p, [1000 / T, c(0), range(3 * m, 1).filter((k) => k / T < 1 / tau - 1e-9 && c(k) > 1e-7).length], 1e-4);
  },
  'spectrum-shapes': (p) => {
    const kinds = plot(p).curves.map((c, i) => { const y = c.map((q) => (q[1] - i - 1) / (c[0][1] - i - 1)), nulls = range(y.length - 2, 1).filter((j) => y[j] < 0.03 && y[j] <= y[j - 1] && y[j] < y[j + 1]).length; return min(...y) > 0.98 ? ['flat', 0] : nulls ? ['rect', nulls] : y.at(-1) < 0.03 ? ['gauss', 0] : ['decay', 0]; });
    const rects = kinds.filter((k) => k[0] === 'rect').map((k) => k[1]), mine = kinds[Number(chosen(p).slice(6)) - 1], key = p.data.key; assert.equal(rects.length, 2); assert.ok(rects[0] !== rects[1]);
    return key === 'long' ? mine[0] === 'rect' && mine[1] === max(...rects) : key === 'short' ? mine[0] === 'rect' && mine[1] === min(...rects) : mine[0] === key && kinds.filter((k) => k[0] === key).length === 1;
  },
  'transform-traps': (p) => letters(p, (k) => ({
    area: () => near(k[3], integral(() => k[1], 0, k[2] / 1000, 10)), corner: () => near(k[1] / sqrt(k[1] ** 2 + k[2] ** 2), 1 / sqrt(2)),
    null: () => { const X = (f) => size([cos, sin].map((g) => integral((t) => g(TAU * f * t), 0, k[1] / 1000, 400))); return X(k[2]) < 1e-9 && range(20, 1).every((i) => X((k[2] * i) / 21) > 1e-9); },
    fact: () => FACT[k[1]],
  }[k[0]]())),
  'conjugate-delay': (p) => {
    const { a, b, f, t0 } = p.data, x = (t) => 2 * (a * cos(TAU * f * t) - b * sin(TAU * f * t)), neg = line(x, -f), was = line(x, f), now = line((t) => x(t - t0 / 1000), f), [re, im, m, d] = got(p), turned = ((atan2(now[1], now[0]) - atan2(was[1], was[0])) * 180) / PI;
    assert.ok(near(was[0], a) && near(was[1], b)); return near(re, neg[0]) && near(im, neg[1]) && near(m, size(now)) && abs((((d - turned) % 360) + 540) % 360 - 180) < 1e-6;
  },
  'sinc-pulse': (p) => {
    const { A, B } = p.data, x = (t) => integral((f) => A * cos(TAU * f * t), -B, B, 400), t = 0.37 / B; assert.ok(p.ask.includes(`\\sin(2\\pi\\cdot ${B}t)`) && near(x(t), (A * sin(TAU * B * t)) / (PI * t), 1e-4));
    return same(p, [x(0), B, integral(() => A * A, -B, B, 10)]);
  },
  'gated-tone': (p) => {
    const { f0, c, q, A } = p.data, [lo, hi, peak, gate] = got(p), X = (f, tau) => simpson((t) => A * cos(TAU * f0 * t) * cos(TAU * f * t), -tau / 2, tau / 2, 6000), tau = c / f0, D = f0 / q, big = A * tau;
    assert.ok(abs(X(lo, tau)) < 1e-6 * big && abs(X(hi, tau)) < 1e-6 * big && range(9, 1).every((i) => X(lo + ((hi - lo) * i) / 10, tau) > 1e-3 * big), 'nulls'); assert.ok(near(peak, 1000 * X(f0, tau), 1e-6));
    return abs(X(f0 - D / 2, gate / 1000)) < 1e-6 * big && abs(X(f0 + D / 2, gate / 1000)) < 1e-6 * big && X(f0 - D / 4, gate / 1000) > 0;
  },
  'uncertainty-budget': (p) => { const { dt, R } = p.data, [w, t] = got(p); return abs(spreadOf(dt / 1000) - w) < 1e-3 * w + 1e-4 && near(spreadOf(t / 1000), R, 1e-3); },
  'uncertainty-proof': (p) => {
    const E = p.data.E, raw = (t) => (1 + 0.5 * t * t) * exp(-t * t), k = sqrt(E / integral((t) => raw(t) ** 2, -7, 7, 1400)), x = (t) => k * raw(t), dx = (t) => (x(t + 1e-5) - x(t - 1e-5)) / 2e-5, I = (f) => integral(f, -7, 7, 1400);
    assert.ok(near(I((t) => t * x(t) * dx(t)), -E / 2, 1e-5) && I((t) => t * x(t) * dx(t)) ** 2 <= I((t) => (t * x(t)) ** 2) * I((t) => dx(t) ** 2)); return p.lines.length === 5 && p.lines[1].replace(/\{,\}/g, '').includes(`-${E / 2}$`) && p.lines[4].replace(/\{,\}/g, '').includes(`${(E * E) / 4} \\le ${E * E}`);
  },
  'decay-band-energy': (p) => { const { A, a, wide } = p.data, E = integral((t) => (A * exp(-a * t)) ** 2, 0, 20 / a, 4000), band = (W) => integral((w) => (A * A) / (a * a + w * w), -W, W, 2000) / TAU / E; return same(p, [E, band(a), band(wide ? a * sqrt(3) : a / sqrt(3))], 1e-4); },
};
