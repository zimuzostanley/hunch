// Checks for the deeper pass, chapter 8.
import { TAU, abs, add, assert, bar, bin, cos, firstFlaw, floor, got, last, letters, max, min, mul, near, nu, plot, range, rng, same, size, sqrt, sticksOf, sum, turn } from './tools.js';

const FACT = { pad: false, silence: false, impulse: true, mean: false, hann: false, fit: true, phase: false };
/** A real block of n samples that has nothing special about it. */
const block = (n, seed) => { const r = rng(seed); return range(n).map(() => 2 * r() - 1); };
/** |sum of e^{j 2 pi f n / fs}| over N samples: zero when two tones f apart can be told apart cleanly. */
const overlap = (f, fs, N) => size(range(N).reduce((s, n) => add(s, turn((TAU * f * n) / fs)), [0, 0]));
/** Whether f is the smallest spacing that comes out clean over N samples. */
const smallest = (f, fs, N) => overlap(f, fs, N) < 1e-6 && range(19, 1).every((i) => overlap((f * i) / 20, fs, N) > 0.02);

export default {
  'bins-signed': (p) => {
    const { fs, N, k } = p.data, [gap, rec, f] = got(p); assert.ok(f < 0 && f >= -fs / 2);
    range(N).forEach((n) => { const a = turn((TAU * f * n) / fs), b = turn((TAU * ((k * n) % N)) / N); assert.ok(size([a[0] - b[0], a[1] - b[1]]) < 1e-6); });
    return near(gap * rec, 1000) && near(rec, range(N).reduce((s) => s + 1000 / fs, 0));
  },
  'band-bins': (p) => { const { fs, N, lo, hi, f } = p.data, inside = range(N / 2).filter((k) => (k * fs) / N >= lo && (k * fs) / N <= hi), [a, b, at] = got(p); return a === inside[0] && b === inside.at(-1) && abs(at - f * (N / fs)) < 1e-3; },
  'resolve-plan': (p) => {
    const { fs, D, N2, M } = p.data, [T, n, gap, sep] = got(p); assert.ok(Number.isInteger(n) && near(n / fs, T));
    assert.ok(overlap(D, fs, n) < 1e-6 && [0.25, 0.5, 0.75].every((q) => overlap(D, fs, floor(q * n)) > 0.5), 'record'); return near(gap * M, fs) && smallest(sep, fs, N2);
  },
  'padding-flaw': (p) => { const { fs, N, M } = p.data, truth = [N / fs, fs / N, fs / M, fs / N]; return firstFlaw(p, (i, l) => near(last(l), i === 2 && l.includes('record') ? N / fs : truth[i], 1e-3)); },
  'leak-read': (p) => {
    const { N, A } = p.data, [c, f] = got(p), fs = nu(p.ask)[1], seen = plot(p).points.map((q) => q[1]), miss = (u) => max(...seen.map((v, k) => abs(v - size(bin(range(N).map((n) => A * cos((TAU * u * n) / N)), k)))));
    assert.ok(miss(c) < 2e-3 && range(N - 3, 2).map((i) => i / 2).every((u) => u === c || miss(u) > 0.5)); return near(f / fs, c / N);
  },
  'leak-window': (p) => {
    const kinds = plot(p).curves.map((c) => { const h = sticksOf(c), n = h.filter((v) => v > 0.01 * max(...h)).length; return n === 1 ? 0 : n > 15 ? 1 : n < 10 ? 2 : -1; }); assert.deepEqual([...kinds].sort(), [0, 1, 2]);
    return p.options[p.right] === `Trace ${kinds.indexOf(p.data.q) + 1}`;
  },
  scalloping: (p) => {
    const { N, k0, d, A } = p.data, X = (k) => size(range(N).reduce((s, n) => add(s, turn((TAU * (k0 + 0.5 - k) * n) / N, A)), [0, 0])), [a, b, frac] = got(p); assert.ok(X(k0) > X(k0 + d) && near(X(k0), X(k0 + 1)));
    return near(a, X(k0), 1e-3) && near(b, X(k0 + d), 1e-3) && near(frac, (X(k0) ** 2 + X(k0 + 1) ** 2) / (N * N * A * A), 1e-3);
  },
  'quick-bins': (p) => { const x = p.data.x; return same(p, [bin(x, 0)[0], bin(x, 4)[0], ...bin(x, 2)]); },
  'dft-traps': (p) => letters(p, (k) => ({
    watch: () => smallest(k[2], 40, 40 * k[1]),
    parseval: () => { const x = block(k[1], 7), g = sqrt(k[2] / sum(x.map((v) => v * v))), y = x.map((v) => v * g); return near(sum(range(k[1]).map((j) => size(bin(y, j)) ** 2)), k[3]); },
    indep: () => new Set(range(k[1]).map((j) => min(j, k[1] - j))).size === k[2],
    mirror: () => { const x = block(16, 5), a = bin(x, 13), b = bin(x, 3), same2 = (u, v) => near(u[0], v[0]) && near(u[1], v[1]); return k[1] ? same2(a, bar(b)) : same2(a, b); },
    faster: () => (2 * 100) / 64 > 100 / 64 === !!k[1],
    fact: () => FACT[k[1]],
  }[k[0]]())),
  'shift-twist': (p) => {
    const { N, k, s, X } = p.data, x = range(N).map((n) => mul(X, turn((TAU * k * n) / N, 1 / N))), y = range(N).map((n) => x[(n - s + N) % N]), Y = y.reduce((t, v, n) => add(t, mul(v, turn((-TAU * k * n) / N))), [0, 0]); return same(p, Y);
  },
  'inverse-proof': (p) => {
    const { N, n } = p.data, x = block(N, N + 1), back = range(N).reduce((t, k) => add(t, mul(bin(x, k), turn((TAU * ((k * n) % N)) / N, 1 / N))), [0, 0]), bracket = (m) => size(range(N).reduce((t, k) => add(t, turn((TAU * k * (n - m)) / N, 1 / N)), [0, 0]));
    assert.ok(near(back[0], x[n]) && abs(back[1]) < 1e-6 && near(bracket(n), 1) && bracket((n + 1) % N) < 1e-6); return p.lines.length === 5 && p.lines[3].includes(`m = ${n}$`) && p.lines[4].includes(`x[${n}]`);
  },
};
