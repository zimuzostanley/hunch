// Chapter 12, checked by sums, by quadrature, and by counting.
import { PROOF, area, assert, ev, grab, range, sum } from './kit.js';
const PI = Math.PI, num1 = (t) => +(t === '-' ? -1 : t || 1), frac = (x) => x + 1e-9 - Math.floor(x + 1e-9), F = (q, i) => q.fields[i].answer;
const like = (x, y, e = 1e-3) => Math.abs(x - y) <= e * Math.max(1, Math.abs(x), Math.abs(y));
/** Integral over a period, cut at 0, where some of the functions have a corner. */
const whole = (f) => area(f, -PI, 0, 600) + area(f, 0, PI, 600);
/** The mean of f against the Poisson kernel at x, for r close to 1. */
const abel = (f, x, h = 1e-4, n = 4000) => { let s = 0; for (let i = 0; i < n; i++) s += f(x - 2 * Math.atan((h / (2 - h)) * Math.tan((PI * (i + 0.5)) / n - PI / 2))); return s / n; };
const wrap = (x) => x - 2 * PI * Math.round(x / (2 * PI));
/** A sum of f(n) with a smooth cut-off, for terms that swing. */
const soft = (f, N = 3000) => sum(N, (n) => f(n) * (1 - (n / N) ** 2) ** 6);
/** The integral of |D_n| over a period, by Fejér's formula with tangents. */
const leb = (n) => 2 * PI * (1 / (2 * n + 1) + (2 / PI) * sum(n, (k) => Math.tan((PI * k) / (2 * n + 1)) / k)), SLOPE = (2 * (leb(8000) - leb(4000)) - leb(4000) + leb(2000)) / Math.log(2);
const wave = (m, x) => (4 / PI) * sum(m, (j) => Math.sin((2 * j - 1) * x) / (2 * j - 1)), PEAK = Math.max(...range(400, (i) => wave(500, (i + 1) * 2e-5)));
const D = (n, x) => Math.sin((n + 0.5) * x) / Math.sin(x / 2), K = (n, x) => (Math.sin((n * x) / 2) / Math.sin(x / 2)) ** 2 / n;
/** Is the family in this row a good kernel? Mean, mass away from 0, and growth of the integral of the size. */
const good = (row) => {
  const box = row.match(/^\$(.*?)\$ for \$(.*?)\$, else 0$/);
  if (box) { const N = 1000, h = ev(box[1], { N }), two = box[2].match(/^(.*?) < x < (.*)$/), [a, b] = two ? [ev(two[1], { N }), ev(two[2], { N })] : [-1, 1].map((s) => s * ev(box[2].replace('|x| < ', ''), { N })); return like((h * (b - a)) / (2 * PI), 1, 1e-6) && Math.max(Math.abs(a), Math.abs(b)) < 0.05; }
  let t = grab(row, /^\$(.*?)\$/)[0]; const parts = []; t = t.replace(/([FD])_\{?(\d*)N\}?\(x\)/g, (_, w, c) => { parts.push([w === 'F' ? K : D, num1(c)]); return 'uvw'[parts.length - 1]; }); const p = row.match(/r = 1 - \\frac\{1\}\{(\d*)N\}/);
  const at = (N) => { let mean = 0, size = 0, far = 0; const n = 20000, w = (2 * PI) / n; for (let i = 0; i < n; i++) { const x = -PI + (i + 0.5) * w, v = { N, x }; let y; if (p) { const r = 1 - 1 / (num1(p[1]) * N); y = (1 - r * r) / (1 - 2 * r * Math.cos(x) + r * r); } else { parts.forEach(([f, c], j) => { v['uvw'[j]] = f(c * N, x); }); y = ev(t, v); } mean += y * w; size += Math.abs(y) * w; if (Math.abs(x) > 0.05) far += Math.abs(y) * w; } return [mean / (2 * PI), size, far]; };
  const [, s] = at(25), [m, S, f] = at(100); return like(m, 1, 0.02) && f < 2 && S / s < 1.08;
};
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0);
/** Coefficients c_-7 to c_7 of a function given in words, relative to the largest. */
const coefs = (row) => {
  const parts = [...row.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]), step = /^\$\d+\$ on \$\(0/.test(row), half = /repeated with period \$\\pi/.test(row), f = step ? (x) => (x > 0 ? 1 : -1) * +parts[0] : half ? (x) => ev(parts[0], { x: x < 0 ? x + PI : x }) : (x) => ev(parts[0], { x }), n = 1024, v = range(n, (i) => f(-PI + ((i + 0.5) * 2 * PI) / n));
  const c = range(15, (k) => { let a = 0, b = 0; v.forEach((y, i) => { const t = (k - 7) * (-PI + ((i + 0.5) * 2 * PI) / n); a += y * Math.cos(t); b -= y * Math.sin(t); }); return [k - 7, a / n, b / n]; }), top = Math.max(...c.map(([, a, b]) => Math.hypot(a, b))); return c.map(([k, a, b]) => [k, Math.abs(a / top) > 1e-4, Math.abs(b / top) > 1e-4]);
};

export default {
  'fourier-coefficients': [
    (q) => { const f = grab(q.ask, /f\(x\) = (.*?)\$ on/)[0], n = num1(grab(q.ask, /a\\cos (\d*)x/)[0]), c = (g) => whole((x) => ev(f, { x }) * g(n * x)) / PI; return [c(Math.cos), c(Math.sin)]; },
    (q) => { const [A, B] = grab(q.ask, /\(n \+ (\d+)\)\\,(\d)\^\{-\|n\|\}/).map(Number), [m, d, two, sh] = grab(q.ask, /g\(x\) = (?:e\^\{(-?\d*)ix\})?f('?)\\left\((2?)x(?: - (.*?))?\\right\)/), k = +grab(q.ask, /c_\{(-?\d+)\}\(g\)/)[0], M = m === undefined ? 0 : num1(m), s = sh ? ev(sh) : 0; let re = 0, im = 0; const n = 256; for (let i = 0; i < n; i++) { const x = (2 * PI * i) / n, y = num1(two) * x - s; let a = 0, b = 0; for (let j = -30; j <= 30; j++) { const c = (j + A) * B ** -Math.abs(j), p = j * y; if (d) { a -= c * j * Math.sin(p); b += c * j * Math.cos(p); } else { a += c * Math.cos(p); b += c * Math.sin(p); } } const t = (M - k) * x; re += (a * Math.cos(t) - b * Math.sin(t)) / n; im += (a * Math.sin(t) + b * Math.cos(t)) / n; } return [re, im]; },
    (q) => { const t = q.ask, ok = /every odd/.test(t) ? ([k, a, b]) => k % 2 === 0 || !(a || b) : /every even/.test(t) ? ([k, a, b]) => k % 2 !== 0 || !(a || b) : /a real/.test(t) ? ([, , b]) => !b : ([, a]) => !a; return code(q, (s) => coefs(s).every(ok)); },
  ],
  'bessel-proofs': [PROOF, PROOF],
  'value-of-the-series': [
    (q) => { const [l, r, x] = grab(q.ask, /f\(x\) = (.*?)\$ on .*? and \$f\(x\) = (.*?)\$ on .*? and at \$(.*?)\$\?/), f = (t) => { const x = wrap(t); return ev(x < 0 ? l : r, { x }); }; return [0, PI, ev(x)].every((p, i) => like(abel(f, p), F(q, i), 0.02)); },
    (q) => { const [A, t] = grab(q.ask, /Find \$(\d*)\\sum_\{n = 1\}\^\\infty (.*?)\$ to/); return num1(A) * soft((n) => ev(t, { n })); },
  ],
  'dirichlet-kernel-proofs': [PROOF, PROOF],
  'gibbs-and-kernel-size': [
    (q) => { const [a, b] = grab(q.ask, /from ([-−]?\d+) \(limit from the left\) to ([-−]?\d+)/).map((x) => +x.replace('−', '-')), h = (Math.abs(a - b) / 2) * PEAK; assert.ok(Math.abs(PEAK - 1.179) < 1e-3); return [(a + b) / 2, (a + b) / 2 + h, (a + b) / 2 - h]; },
    (q) => { const [A, L] = grab(q.ask, /is (\d+) on \$\(0, (\d*)\\pi/).map(num1), m = +grab(q.ask, /first (\d) terms/)[0], f = (x) => A * wave(m, x / L); let x = 0; const h = 1e-3; while (f(x + h) > f(x)) x += h; let [a, b] = [x - h, x + h]; for (let i = 0; i < 60; i++) { const p = a + (b - a) / 3, r = b - (b - a) / 3; if (f(p) < f(r)) a = p; else b = r; } return like(F(q, 0), a, 1e-5) && like(F(q, 1), f(a), 1e-7); },
    (q) => { const [front, a, b] = grab(q.ask, /limit of \$(.*?)\\left\(.*?\|D_\{(.*?)\}\(t\)\|.*?\|D_\{(.*?)\}\(t\)\|.*?\\right\)\$/); if (/log/.test(front)) { const e = (t) => +(t.match(/\{(\d+)\}/)?.[1] ?? 1); return +grab(front, /\\frac\{(\d+)\}/)[0] * SLOPE * (e(a) - e(b)); } const gap = (N) => leb(num1(a.replace('N', '')) * N) - leb(num1(b.replace('N', '')) * N); return like(q.answer, num1(front) * (2 * gap(800) - gap(400)), 2e-4); },
  ],
  'dirichlet-jordan-proofs': [PROOF, PROOF],
  'good-kernels': [
    (q) => code(q, good),
    (q) => { const [f, x, n, N] = grab(q.ask, /f\(x\) = (.*?)\$\. Find at \$x = (.*?)\$ the partial sum \$S_\{(\d+)\}f\$ and the mean \$\\sigma_\{(\d+)\}/), p = ev(x), c = range(9, (k) => { let a = 0, b = 0; for (let i = 0; i < 64; i++) { const t = (PI * i) / 32, y = ev(f, { x: t }) / 64; a += y * Math.cos(k * t); b += y * Math.sin(k * t); } return (k ? 2 : 1) * (a * Math.cos(k * p) + b * Math.sin(k * p)); }), S = (m) => c.slice(0, m + 1).reduce((s, y) => s + y, 0); return [S(+n), sum(+N, (m) => S(m - 1)) / N]; },
    (q) => { const K0 = num1(grab(q.ask, /\\le (\d*)\|x - y\|/)[0]), e = ev(grab(q.ask, /at most \$(.*?)\$\?/)[0]), g = (N) => (K0 / PI) * (area((t) => N * t, 0, PI / N, 4) + area(() => (PI * PI) / N, Math.log(PI / N), Math.log(PI), 4)); return g(q.answer) <= e && g(q.answer - 1) > e; },
  ],
  'fejer-proofs': [PROOF, PROOF],
  'parseval-sums': [
    (q) => { const N = 20000; if (/a_n\^2/.test(q.ask)) { const t = grab(q.ask, /f\(x\) = (.*?)\$ on/)[0], f = (x) => ev(t, { x }), a = (f(1) + f(-1)) / 2 - f(0), b = (f(1) - f(-1)) / 2; return sum(N, (n) => (16 * a * a) / n ** 4 + (4 * b * b) / (n * n)) + (4 * b * b) / (N + 0.5); } let m = q.ask.match(/Find \$(\d*)\\sum_\{n = 1\}\^\\infty\\frac\{\\sin\^2 ?([\d.]*)n\}/); if (m) return num1(m[1]) * (sum(N, (n) => (Math.sin(num1(m[2]) * n) / n) ** 2) + 0.5 / N); m = grab(q.ask, /Find \$(\d*)\\sum_\{n = (1|-\\infty)\}\^\\infty\\frac\{1\}\{n\^2 \+ ([\d.]+)\}/); const s = sum(N, (n) => 1 / (n * n + +m[2])) + 1 / (N + 0.5); return num1(m[0]) * (m[1] === '1' ? s : 2 * s + 1 / m[2]); },
    (q) => { const t = grab(q.ask, /f\(x\) = (.*?)\$ on/)[0], j = +grab(q.ask, /Find \$u_\{?(\d)/)[0], m = +(q.ask.match(/\\sum_\{n = 1\}\^\{(\d)\}/)?.[1] ?? 1), f = (x) => ev(t, { x }), mean = whole(f) / (2 * PI), u = range(m, (k) => whole((x) => f(x) * Math.cos((k + 1) * x)) / PI), v = range(m, (k) => whole((x) => f(x) * Math.sin((k + 1) * x)) / PI); return [u[j - 1], v[j - 1], whole((x) => (f(x) - mean - range(m, (k) => u[k] * Math.cos((k + 1) * x) + v[k] * Math.sin((k + 1) * x)).reduce((a, b) => a + b, 0)) ** 2) / (2 * PI)]; },
  ],
  'mean-square-fourier-proofs': [PROOF, PROOF],
  'smoothness-and-decay': [
    (q) => { const t = grab(q.ask, /c_n = (.*?)\$ for/)[0], b = q.ask.match(/for \$n = (\d+)\^j\$/), most = (ok) => { let k = -1; while (k < 15 && ok(k + 1)) k++; return k; }; if (b) { const u = (k, j) => b[1] ** (j * k) * ev(t, { j }), ok = (k) => u(k, 2) / u(k, 1) < 1 - 1e-9; return [most(ok), most(ok)]; } const c = (j) => ev(t, { n: 2 ** j }), slope = (f) => Math.log(f(40) / f(20)) / Math.log(2); return [most((k) => slope((j) => 2 ** (j * (k + 1)) * c(j)) < -1.02), most((k) => slope((j) => 2 ** (j * k) * c(j)) < -0.02)]; },
    (q) => { const [f, x, t] = grab(q.ask, /u\(x, 0\) = (.*?)\$\. Find \$u\\left\((.*?), ([\d.]+)\\right\)/), R = 9 * Math.sqrt(2 * t), p = ev(x); return area((y) => (ev(f, { x: p - y }) * Math.exp((-y * y) / (4 * t))) / Math.sqrt(4 * PI * t), -R, R, 400); },
    (q) => { const N = 20160, m = q.ask.match(/\\frac\{(\d+)\}\{N\}.*?\\left\\\{(.*?)n\\right\\\}(?:\^(\d))?\$/); if (m) { const a = ev(m[2]); return like(q.answer, (m[1] / N) * sum(N, (n) => frac(a * n) ** (m[3] ?? 1)), 3e-3 * Math.max(1, m[1] / 3)); } const [u, a, , c, v] = grab(q.ask, /satisfies \$([\d.]+) \\le \\left\\\{(.*?)n( \+ (\d+))?\\right\\\} < ([\d.]+)\$/), al = ev(a); return like(q.answer, sum(N, (n) => { const y = frac(al * n + +(c ?? 0)); return y >= +u && y < +v ? 1 : 0; }) / N, 3e-3); },
    (q) => { const [a, s0, sg, b, n] = grab(q.ask, /z\(t\) = (\d+)e\^\{(-?)it\} ([+-]) (\d*)e\^\{(-?\d+)it\}/), k1 = s0 ? -1 : 1, B = (sg === '-' ? -1 : 1) * num1(b), M = 4096, z = range(M + 1, (i) => { const t = (2 * PI * i) / M; return [a * Math.cos(k1 * t) + B * Math.cos(n * t), a * Math.sin(k1 * t) + B * Math.sin(n * t)]; }); let A = 0, E = 0; for (let i = 0; i < M; i++) { const [x, y] = z[i], [X, Y] = z[i + 1]; A += (x * Y - X * y) / 2; E += (((X - x) ** 2 + (Y - y) ** 2) * M) / (4 * PI); } return like(Math.abs(A), F(q, 0), 1e-4) && like(E, F(q, 1), 1e-4); },
  ],
  'decay-proofs': [PROOF, PROOF],
  'isoperimetric-and-weyl-proofs': [PROOF, PROOF],
  'cotangents-digits-and-rates': [
    (q) => { const [t, Q, P] = grab(q.ask, /\\infty\\frac\{(.*?)\}\{(\d+)n\^2 - (\d+)\}/), alt = /\(-1\)/.test(t), A = num1((t.match(/^\d+/) ?? [''])[0]), N = 20000; return sum(N, (n) => ((alt && n % 2 ? -1 : 1) * A) / (Q * n * n - P)) + (alt ? 0 : A / (Q * (N + 0.5))); },
    (q) => { const N = 100800, t = q.ask, base = +(t.match(/in base (\d+)/)?.[1] ?? 10), [c, k] = /second digit/.test(t) ? grab(t, /digit of \$(?:(\d)\\cdot )?(\d+)\^n/) : [1, grab(t, /does \$(\d+)\^n/)[0]], w = +grab(t, /(?:equal to|digits?|the value) (\d+)(?:\?|,| \(dec)/)[0], a = Math.log(k) / Math.log(base), s = Math.log(c ?? 1) / Math.log(base), long = base === 10 && w > 9 ? 10 : 1; /* weighted by a hump, which evens out powers whose logarithm is almost a simple fraction */ const second = /second digit/.test(t), hits = sum(N, (n) => { const lead = base ** frac(a * n + s); return (second ? Math.floor(lead * 10) % 10 === w : Math.floor(lead * long + 1e-7) === w) ? 1 - Math.cos((2 * PI * n) / N) : 0; }); return like(q.answer, hits / N, 5e-3); /* log 7 is very close to 431/510, so up to 9/510 of the windows' edges can be missed */ },
    (q) => { const o = /f''\$ jumps, by/.test(q.ask) ? 2 : /f'\$ jumps, by/.test(q.ask) ? 1 : 0, J = [...grab(q.ask, /by (.*?)\. /)[0].matchAll(/\$(-?\d+)\$/g)].map((m) => +m[1]), x = [0.3, 1.9, 4.4], T = (N) => { let s = 0; for (let n = 12000; n > N; n--) { let a = 0, b = 0; J.forEach((j, i) => { a += j * Math.cos(n * x[i]); b += j * Math.sin(n * x[i]); }); s += (2 * (a * a + b * b)) / (2 * PI * n ** (o + 1)) ** 2; } return Math.sqrt(s + (o ? 0 : (2 * J.reduce((u, j) => u + j * j, 0)) / (4 * PI * PI * 12000))); }; const s = Math.round((Math.log(T(500) / T(1000)) / Math.log(2)) * 2) / 2; return s === F(q, 0) && like(1000 ** s * T(1000), F(q, 1), 1e-2); },
  ],
  'fourier-theorems': [PROOF, PROOF],
};
