// Checks for the deeper pass, chapters 3 and 4.
import { PI, TAU, abs, add, assert, chosen, cos, div, exp, firstFlaw, got, hypot, integral, last, lists, max, min, mul, near, nu, plot, range, same, sin, size, sqrt, sticksOf, sum, turn } from './tools.js';

const dot = (a, b) => sum(a.map((v, i) => v * b[i])), basisOf = (ask) => [...ask.matchAll(/\\tfrac12\(([-\d,]+)\)/g)].map((m) => m[1].split(',').map((v) => Number(v) / 2));
const letters = (p, truth) => { const want = p.data.st.map((s, i) => (truth(s.k, i) ? 'ABCDE'[i] : '')).filter(Boolean).join(' ') || 'none'; assert.equal(p.answer, want, JSON.stringify(p.show.table.rows)); return true; };
/** How far f is from the span of cos(wt) and sin(wt), relative to its own size. */
const offSpan = (f, w) => { const ts = range(4000).map((i) => -6 + i * 0.003), c = ts.map((t) => cos(w * t)), s = ts.map((t) => sin(w * t)), y = ts.map(f), cc = dot(c, c), ss = dot(s, s), cs = dot(c, s), det = cc * ss - cs * cs, a = (dot(y, c) * ss - dot(y, s) * cs) / det, b = (dot(y, s) * cc - dot(y, c) * cs) / det; return sqrt(sum(y.map((v, i) => (v - a * c[i] - b * s[i]) ** 2)) / (dot(y, y) || 1)); };

/** Every signal of four samples with whole values from -3 to 3. */
const GRID = range(2401).map((i) => [i % 7, Math.floor(i / 7) % 7, Math.floor(i / 49) % 7, Math.floor(i / 343)].map((v) => v - 3));
const RULE = { zero: (x, a) => x[a] === 0, total: (x, c) => sum(x) === c, tied: (x, a, b, k) => x[a] === k * x[b], even: (x) => x[0] === x[3] && x[1] === x[2], orth: (x, y) => dot(x, y) === 0, fixed: (x, a, c) => x[a] === c, offset: (x, a, b, c) => x[a] === x[b] + c, positive: (x) => x.every((v) => v >= 0), energy: (x, E) => dot(x, x) <= E, whole: (x) => x.every(Number.isInteger), either: (x, a, b) => x[a] * x[b] === 0 };
/** Brute force: do sums, halves and negatives of members stay in the set? */
const closed = ([name, ...rest]) => { const ok = (x) => RULE[name](x, ...rest), m = GRID.filter(ok), step = max(1, Math.floor(m.length / 60)), few = m.filter((_, i) => i % step === 0); assert.ok(m.length > 1, name); return ok([0, 0, 0, 0]) && m.every((x) => ok(x.map((v) => -v)) && ok(x.map((v) => v / 2)) && ok(x.map((v) => 5 * v))) && few.every((x) => few.every((y) => ok(x.map((v, i) => v + y[i])))); };

export default {
  'vector-space': (p) => { p.data.st.forEach(({ k }, i) => { const row = p.show.table.rows[i][1].replace(/−/g, '-'), want = k.slice(1).flat().filter((v) => typeof v === 'number'); if (k[0] !== 'offset') want.forEach((v) => assert.ok(nu(row).includes(v), `${row} ${v}`)); else assert.ok(row.includes(`${k[3] < 0 ? '-' : '+'} ${abs(k[3])}`)); }); return letters(p, closed); },
  'basis-analysis': (p) => { const B = basisOf(p.ask), x = lists(p.ask.split('of $x')[1])[0]; assert.equal(B.length, 4); B.forEach((u, i) => B.forEach((v, j) => assert.ok(near(dot(u, v), i === j ? 1 : 0)))); return same(p, B.map((b) => dot(x, b))); },
  'basis-synthesis': (p) => { const B = basisOf(p.ask), c = lists(p.ask.split('c_3) =')[1])[0], j = nu(p.ask.split('sample $x[')[1])[0], x = range(4).map((n) => sum(c.map((v, k) => v * B[k][n]))); return same(p, [x[j], dot(x, x)]); },
  'basis-best-two': (p) => {
    const B = basisOf(p.ask), x = p.data.x; assert.deepEqual(lists(p.ask.split('approximate')[1])[0], x); let best = Infinity;
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { // least squares on two vectors, from the normal equations
      const [u, v] = [B[i], B[j]], uu = dot(u, u), vv = dot(v, v), uv = dot(u, v), det = uu * vv - uv * uv, a = (dot(x, u) * vv - dot(x, v) * uv) / det, b = (dot(x, v) * uu - dot(x, u) * uv) / det; best = min(best, sum(x.map((t, n) => (t - a * u[n] - b * v[n]) ** 2)));
    }
    return same(p, [best, dot(x, x) - best]);
  },
  'angle-templates': (p) => {
    const t = plot(p).curves.map(sticksOf), y = t[3], stat = /smallest angle/.test(p.ask) ? (a) => dot(a, y) / sqrt(dot(a, a) * dot(y, y)) : /largest inner/.test(p.ask) ? (a) => dot(a, y) : (a) => -dot(a, y) / sqrt(dot(a, a) * dot(y, y)), v = t.slice(0, 3).map(stat), top = v.indexOf(max(...v));
    assert.ok(v.every((s, i) => i === top || s < v[top] - 0.02 * abs(v[top])), `${v}`); return chosen(p) === `Trace ${top + 1}`;
  },
  'angle-cos': (p) => { const [x, y] = lists(p.ask); return same(p, [dot(x, y) / sqrt(dot(x, x) * dot(y, y))], 1e-9); },
  'angle-continuous': (p) => { const { a, b, c, d, k, m } = p.data, x = (t) => a + b * cos(TAU * k * t) + c * cos(TAU * m * t) + d * sin(TAU * k * t), g = (t) => cos(TAU * k * t), I = (f) => integral(f, 0, 1, 2000), xg = I((t) => x(t) * g(t)); assert.ok(p.ask.includes(`g(t) = \\cos(${k === 1 ? '2' : 2 * k}\\pi t)`)); return same(p, [xg, xg / I((t) => g(t) ** 2), I((t) => x(t) ** 2)]); },
  'cauchy-flaw': (p) => {
    const { x, y, q, dir } = p.data, A = dot(x, y), B = dot(y, y), Cc = dot(x, x); assert.ok(A * A <= B * Cc); assert.deepEqual(lists(p.claim), [x, y]);
    assert.ok(range(81, -40).every((i) => near(sum(x.map((v, n) => (v - (i / 4) * y[n]) ** 2)), B * (i / 4) ** 2 - 2 * A * (i / 4) + Cc))); assert.ok(p.lines[1].includes(`${q[0]}t^2 ${q[1] < 0 ? '-' : '+'} ${abs(q[1]) === 1 ? '' : abs(q[1])}t + ${q[2]}`));
    if (p.bad !== 1) assert.ok(p.lines[2].includes(dir === 'le' ? '\\le 0' : '\\ge 0')); return firstFlaw(p, (i) => [true, q[0] === B && q[1] === -2 * A && q[2] === Cc, dir === 'le', !p.lines[3].includes('\\rVert\\lVert') || A * A <= sqrt(B * Cc)][i]);
  },
  'inner-traps': (p) => { const { x, y } = p.data, d = dot(x, y), D = sum(x.map((v, i) => (v - y[i]) ** 2)); assert.deepEqual(lists(p.ask), [x, y]); return letters(p, (k) => ({ t: () => true, f: () => false, dot: () => k[1] === d, orth: () => d === 0, pyth: () => near(sum(x.map((v, i) => (v + y[i]) ** 2)), dot(x, x) + dot(y, y)), obtuse: () => d < 0, dist: () => k[1] === D, mean: () => near(k[1], sum(x) / 4), cs: () => d * d > dot(x, x) * dot(y, y) }[k[0]]())); },
  'roots-partial': (p) => { const { M, c, N } = p.data; assert.ok(p.ask.includes(`first ${N} samples`)); return same(p, range(N).map((n) => turn((TAU * c * n) / M)).reduce(add, [0, 0]), 1e-4); },
  'roots-proof': (p) => { const { N, k, m } = p.data, s = range(N).map((n) => mul(turn((TAU * k * n) / N), turn((-TAU * m * n) / N))).reduce(add, [0, 0]); assert.ok(p.claim.includes(`e_{${k}}`) && p.claim.includes(`e_{${m}}`) && p.claim.includes(`N = ${N}`)); return size(s) < 1e-9 && p.lines.length === 5 && (k - m) % N !== 0; },
  'roots-real-basis': (p) => { const { N, three } = p.data; three.forEach(([f, a, b], i) => assert.equal(p.fields[i].label, `$\\langle ${f[0]}_{${a}}, ${f[1]}_{${b}}\\rangle$`)); return same(p, three.map(([f, a, b]) => sum(range(N).map((n) => (f[0] === 'c' ? cos : sin)((TAU * a * n) / N) * (f[1] === 'c' ? cos : sin)((TAU * b * n) / N)))), 1e-6); },
  'sinusoid-plot': (p) => { const [c, A, f, ph] = got(p); assert.ok(A > 0 && ph >= -90 && ph <= 180); return plot(p).curves[0].every(([t, v]) => abs(v - (c + A * cos(TAU * f * t + (ph * PI) / 180))) < 2e-3); },
  'sinusoid-units': (p) => {
    const { k, ph, A, fs } = p.data, x = (t) => A * cos(k * PI * t + ph), dt = 2 / k / 20000, peaks = []; for (let i = 1; peaks.length < 2; i++) if (x(i * dt) >= x((i - 1) * dt) && x(i * dt) > x((i + 1) * dt)) peaks.push(i * dt);
    const T = peaks[1] - peaks[0]; return same(p, [1 / T, 1000 * T, 1000 * peaks[0], 2 / T / fs], 2e-4);
  },
  'phasor-back': (p) => { const { A, B, R } = p.data, hits = range(18001).map((i) => i / 100).filter((d) => abs(hypot(A + B * cos((d * PI) / 180), B * sin((d * PI) / 180)) - R) < 1e-9); assert.equal(hits.length, 1, `${hits}`); return same(p, hits); },
  'euler-product': (p) => { const { a, b, t } = p.data, S = a + b, D = a - b; assert.ok(p.claim.includes(`${S}\\theta`) && p.lines.length === 4); return range(40).every((i) => { const th = 0.37 + i * 0.211, lhs = [cos(a * th) * cos(b * th), sin(a * th) * sin(b * th), sin(a * th) * cos(b * th)][t], rhs = [cos(D * th) / 2 + cos(S * th) / 2, cos(D * th) / 2 - cos(S * th) / 2, sin(S * th) / 2 + sin(D * th) / 2][t]; return near(lhs, rhs, 1e-9); }) && (t === 0 ? /^\$\\cos.*\\cos/ : t === 1 ? /^\$\\sin.*\\sin/ : /^\$\\sin.*\\cos/).test(p.claim); },
  'euler-ode': (p) => { const { tau, w, A, hp, sn } = p.data, [P, Q, amp] = got(p); assert.ok(near(amp, hypot(P, Q), 1e-6)); return range(20).every((i) => { const t = 0.013 * i, y = P * cos(w * t) + Q * sin(w * t), dy = w * (-P * sin(w * t) + Q * cos(w * t)), x = A * (sn ? sin : cos)(w * t), dx = A * w * (sn ? cos(w * t) : -sin(w * t)); return abs(tau * dy + y - (hp ? tau * dx : x)) < 1e-6 * A; }); },
  'eigen-proof': (p) => {
    const { w, c } = p.data, sys = (f) => (t) => add(mul([2, 0], f(t - 0.3)), mul([-1, 0], f(t - 1.1))), y = sys((t) => turn(w * t)), H = y(0); // one concrete system: the claimed lines must hold for it
    assert.ok(range(12).every((i) => { const t = 0.2 * i - 1, tau = 0.17 * i; return size(add(y(t - tau), mul([-1, 0], mul(turn(-w * tau), y(t))))) < 1e-9 && size(add(y(t), mul([-1, 0], mul(H, turn(w * t))))) < 1e-9; }));
    return p.lines.length === 6 && p.claim.includes(`${c}e^{j${w}t}`) && /Time-invariance/.test(p.lines[0]) && /Linearity/.test(p.lines[2]);
  },
  'eigen-gain-plot': (p) => { const { a, b, i, j, step } = p.data, g = (f) => plot(p).points.find((q) => q[0] === f)[1]; assert.ok(p.ask.includes(`${a}\\cos(2\\pi\\cdot ${i * step}t) + ${b}\\cos(2\\pi\\cdot ${j * step}t)`)); return same(p, [a * g(i * step), b * g(j * step), 0]); },
  'eigen-two-path': (p) => { const { sub, tau, nth, A, f } = p.data, H = (q) => size(add([1, 0], turn((-TAU * q * tau) / 1000, sub ? -1 : 1))), base = 1000 / tau, zeros = range(2400, 1).map((i) => (i * base) / 600).filter((q) => H(q) < 1e-9); return same(p, [zeros[nth - 1], A * H(f)], 1e-4); },
  'eigen-real': (p) => { const { a, b, K, sn, w } = p.data, [P, Q, amp] = got(p); assert.ok(near(amp, K * hypot(a, b))); return range(9).every((i) => { const t = 0.01 * i + 0.003, out = mul([K * a, K * b], turn(w * t))[sn ? 1 : 0]; return near(P * cos(w * t) + Q * sin(w * t), out, 1e-9); }); },
  'eigen-possible': (p) => { const w = p.data.w, R = PI / 180, f = { amp: (k) => (t) => k[1] * cos(w * t + k[2] * R), zero: () => () => 0, cs: (k) => (t) => k[1] * cos(w * t) + k[2] * sin(w * t), freq: (k) => (t) => k[1] * cos(k[2] * w * t), dc: (k) => (t) => k[1] * cos(w * t) + k[2], abs: (k) => (t) => k[1] * abs(cos(w * t)), sq: (k) => (t) => k[1] * cos(w * t) ** 2, decay: (k) => (t) => k[1] * exp(-t) * cos(w * t), gate: (k) => (t) => (t >= 0 ? k[1] * cos(w * t) : 0) }; return letters(p, (k) => offSpan(f[k[0]](k), w) < 1e-6); },
  'eigen-flaw': (p) => { const { a, b, d, e, sign, H, amp2 } = p.data, T = add(turn((-PI * d) / 2, a), turn((-PI * e) / 2, b)); assert.ok(p.claim.includes(`x(t${d ? ` - ${d}` : ''})`)); return firstFlaw(p, (i) => [true, sign === -1, near(H[0], T[0]) && near(H[1], T[1]), near(amp2, H[0] ** 2 + H[1] ** 2)][i]) && p.lines[1].includes(sign === -1 ? 'e^{-j' : 'e^{j') === true; },
};
