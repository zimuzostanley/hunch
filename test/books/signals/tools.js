// Independent tools for checking the deeper signal processing rungs: nothing here is shared with the book's own helpers.
import assert from 'node:assert/strict';
export { assert };
export const { PI, abs, atan2, cos, exp, floor, ceil, hypot, log, log10, log2, max, min, round, sin, sqrt, tan, sign } = Math, TAU = 2 * PI;
export const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from), sum = (a) => a.reduce((s, x) => s + x, 0);
export const near = (a, b, t = 1e-6) => abs(a - b) <= t * (1 + abs(b));
export const add = ([a, b], [c, d]) => [a + c, b + d], mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], bar = ([a, b]) => [a, -b], size = ([a, b]) => hypot(a, b);
export const div = (p, q) => mul(p, bar(q)).map((v) => v / (q[0] ** 2 + q[1] ** 2)), turn = (t, r = 1) => [r * cos(t), r * sin(t)];
/** One DFT bin by the defining sum. */
export const bin = (x, k, N = x.length) => x.reduce((s, v, n) => add(s, turn((-TAU * k * n) / N, v)), [0, 0]);
export const spectrum = (x) => range(x.length).map((k) => bin(x, k));
export const convolve = (x, h) => { const y = new Array(x.length + h.length - 1).fill(0); x.forEach((a, i) => h.forEach((b, j) => { y[i + j] += a * b; })); return y; };
/** Simulates y[n] = sum b[k] x[n-k] - sum_{k>=1} a[k] y[n-k]. */
export const simulate = (b, a, x) => { const y = []; for (let n = 0; n < x.length; n++) { let v = 0; for (let k = 0; k < b.length; k++) if (n - k >= 0) v += b[k] * x[n - k]; for (let k = 1; k < a.length; k++) if (n - k >= 0) v -= a[k] * y[n - k]; y.push(v); } return y; };
/** Gain and phase at angle w, measured by driving the filter with a complex exponential until it settles. */
export const gainAt = (b, a, w, N = 4000) => { let yr = simulate(b, a, range(N).map((n) => cos(w * n))), yi = simulate(b, a, range(N).map((n) => sin(w * n))); const n = N - 1; return div([yr[n], yi[n]], turn(w * n)); };
export const integral = (f, a, b, n = 4000) => { const w = (b - a) / n; return sum(range(n).map((i) => f(a + (i + 0.5) * w))) * w; };
export const gcd = (a, b) => (b ? gcd(b, a % b) : abs(a));
export const fold = (f, fs) => { let g = abs(f) % fs; return g > fs / 2 ? fs - g : g; };
export const plain = (s) => s.replace(/\{,\}/g, '').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-');
/** Every number in a string, with TeX fractions turned into decimals. */
export const nu = (s) => plain(s).replace(/(-?)\\[dt]?frac\{(-?\d+)\}\{(\d+)\}/g, (_, m, a, b) => `${m}${a / b}`).match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
export const last = (s) => nu(s).at(-1);
/** The answers of a problem as a list. */
export const got = (p) => p.fields?.map((f) => f.answer) ?? [p.answer];
/** The chosen option of a pick. */
export const chosen = (p) => p.options[p.right];
/** Checks typed answers against values worked out here. */
export const same = (p, want, tol = 1e-5) => { const g = got(p); assert.equal(g.length, want.length, p.ask); want.forEach((v, i) => assert.ok(near(g[i], v, tol), `${p.ask}\nfield ${i}: given ${g[i]}, checked ${v}`)); return true; };
/** A pick whose right option must be the only one passing ok(option, index). */
export const only = (p, ok) => { const pass = p.options.map((o, i) => !!ok(o, i)); assert.equal(pass.filter(Boolean).length, 1, `${p.ask}\n${p.options.join(' | ')}\npass: ${pass}`); assert.ok(pass[p.right], `${p.ask}\nright is ${p.options[p.right]}, pass: ${pass}`); return true; };
/** A statement pick: data.st[i].ok must match truth(k, i), and exactly one statement is of the wanted kind. */
export const statements = (p, truth) => { const st = p.data.st; st.forEach((s, i) => { if (truth) assert.equal(!!truth(s.k, i, p.options[i]), s.ok, `${p.ask}\n${p.options[i]}`); }); assert.equal(st.filter((s) => s.ok === p.data.want).length, 1, p.ask); assert.equal(st[p.right].ok, p.data.want); return true; };
/** A flaw: lines before `bad` must pass holds(i), line `bad` must fail it; with bad = -1 all hold. */
export const firstFlaw = (p, holds) => { p.lines.forEach((l, i) => { if (p.bad < 0 || i < p.bad) assert.ok(holds(i, l), `${p.claim}\nline ${i} should hold: ${l}`); else if (i === p.bad) assert.ok(!holds(i, l), `${p.claim}\nline ${i} should fail: ${l}`); }); assert.equal(p.bad < 0, p.right < 0); return true; };
/** Reads the plot of a problem: curves and points. */
export const plot = (p) => p.show.plot;
/** A simple seeded source for simulations inside checks. */
export const rng = (seed) => { let x = seed % 2147483647 || 1; return () => (x = (x * 48271) % 2147483647) / 2147483647; };
/** Lists of numbers written as (1, -2, 3) in a string. */
export const lists = (s) => [...plain(s).matchAll(/\((-?[\d.]+(?:, -?[\d.]+)+)\)/g)].map((m) => m[1].split(', ').map(Number));
/** The stick heights of trace i of a stacked plot, in the plot's own units. */
export const sticksOf = (c) => range(c.length / 3).map((i) => c[3 * i + 1][1] - c[3 * i][1]);
/** A table of statements: the typed letters must be those whose key passes truth(k, i). */
export const letters = (p, truth) => { const want = p.data.st.map((s, i) => (truth(s.k, i) ? 'ABCDE'[i] : '')).filter(Boolean).join(' ') || 'none'; assert.equal(p.answer, want, JSON.stringify(p.show.table.rows)); return true; };
/** Amplitude of a plotted curve at k whole cycles across the plot (k = 0 gives the mean), after taking off a baseline. */
export const cycles = (c, k, base = 0) => { const y = c.slice(0, -1).map((q) => q[1] - base), s = size(bin(y, k)) / y.length; return k ? 2 * s : s; };
