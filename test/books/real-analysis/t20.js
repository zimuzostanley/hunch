// Chapter 20, worked out again: finite or not by comparing far blocks, extremes by search, transforms and sums by adding up.
import { PROOF, area, assert, ev, grab, range } from './kit.js';
import { agrees, close, lettersOf, mid, valueOf, whole } from './kitb.js';
import { judge } from './t17.js';
/** Brackets round the argument of a wave, for the reader of TeX. */
const waves = (s) => s.replace(/\\(sin|cos)(\^2)? ?(\d*\\pi ?\w+)/g, '\\$1$2($3)');
const near = (q, v, e = 1e-3) => { assert.equal(q.fields.length, v.length); q.fields.forEach((f, i) => close(f.answer, v[i], e, f.label)); return true; };
const list = (s) => s.split(',').map(Number), val = (q) => (q.kind === 'num' ? q.answer : valueOf(q));
/** Is the integral of g over (T, oo) finite? Compares two far blocks. */
export const finite = (g, T = 60) => { const a = area(g, T, 2 * T, 400), b = area(g, 2 * T, 4 * T, 800); return !(a > 1e-300) || b < 0.9995 * a; };
/** x = e^u or e^-u: is f^p dx (with r^(n-1)) integrable far out or near 0? */
const tail = (f, p, far, n = 1, T = 60) => finite((u) => { const x = Math.exp(far ? u : -u); return Math.abs(f(x)) ** p * x ** n; }, T);
const cross = (ok, lo, hi) => { for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } return hi; };
/** The largest sum of |U| W c (w/W)^(1/p) over shares w that add up to 1; also the first share. */
export const extreme = (U, W, p, c = 1) => { const v = (w) => w.reduce((s, x, i) => s + Math.abs(U[i]) * W[i] * c * (Math.max(0, x) / W[i]) ** (1 / p), 0), peak = (f, a, b) => { for (let i = 0; i < 70; i++) { const x = a + (b - a) / 3, y = b - (b - a) / 3; if (f(x) < f(y)) a = x; else b = y; } return (a + b) / 2; }, in2 = (x) => peak((y) => v([x, y, 1 - x - y]), 0, 1 - x), x = peak((z) => v([z, in2(z), 1 - z - in2(z)]), 0, 1); return [v([x, in2(x), 1 - x - in2(x)]), c * (x / W[0]) ** (1 / p)]; };
import { more20 } from './thardb.js';

export default {
  ...more20,
  'powers-in-lp': [
    (q) => { const n = +(q.ask.match(/mathbb R\^(\d)/)?.[1] ?? 1), [a, c] = grab(q.ask, /\|x\|\^\{-(.*?)\}\$ for \$0.*?\|x\|\^\{-(.*?)\}\$ for \$\|x\| > 1/).map((s) => ev(s)); return near(q, [cross((p) => tail((x) => x ** -c, p, true, n, 25), 0, 90), cross((p) => !tail((x) => x ** -a, p, false, n, 25), 0, 90)], 2e-2); },
    (q, a) => { const p = +grab(q.ask, /L\^(\d)/)[0]; return a === lettersOf(q, (s) => { if (/sin/.test(s)) return false; const [f, l, h] = grab(s, /^\$(.*)\$ on \$\((\d), (.*)\)\$$/), g = (x) => ev(f, { x }); return (l !== '0' || tail(g, p, false)) && (h !== '\\infty' || tail(g, p, true)); }); },
  ],
  'lp-inclusion-proofs': [PROOF, PROOF],
  'holder-and-extremes': [
    (q) => { const [w, f, g, p] = grab(q.ask, /lengths \$(.*?)\$ let \$f\$ have the values \$(.*?)\$ and \$g\$ the values \$(.*?)\$.*?p = (.*?)\$/), [W, F, G] = [w, f, g].map(list), P = ev(p), at = (V) => (x) => { let s = 0; for (let i = 0; i < 3; i++) { s += W[i]; if (x < s) return Math.abs(V[i]); } }, L = W[0] + W[1] + W[2], I = (h) => mid(h, 0, L, L * 10); const Q = 1 / (1 - 1 / P); return near(q, [I((x) => at(F)(x) * at(G)(x)), I((x) => at(F)(x) ** P) ** (1 / P) * I((x) => at(G)(x) ** Q) ** (1 / Q)], 1e-6); },
    (q) => { const [w, g, c, p] = grab(q.ask, /lengths \$(.*?)\$ let \$g\$ have the values \$(.*?)\$.*?\\le (\d+)\$ and \$p = (.*?)\$/), U = list(g), [m, f] = extreme(U, list(w), ev(p), +c); return near(q, [m, Math.sign(U[0]) * f], 1e-3); },
    (q, a) => { const [f, p] = grab(q.ask, /values \$(.*?)\$\. For.*?\\\|f\\\|_(\d)/), F = list(f), P = +p, Q = P / (P - 1); return a === lettersOf(q, (s) => { const G = list(s.replace(/\$/g, '')).map(Math.abs), l = F.reduce((t, x, i) => t + x * G[i], 0), h = F.reduce((t, x) => t + x ** P, 0) ** (1 / P) * G.reduce((t, x) => t + x ** Q, 0) ** (1 / Q); return Math.abs(l - h) < 1e-9 * h; }); },
  ],
  'holder-minkowski-proofs': [PROOF, PROOF],
  'interpolate-between-norms': [
    (q) => { const [p, z, s] = grab(q.ask, /L\^\{?(\d+)\}? \\cap L\^\{?(\\infty|\d+)\}?\$.*?\\\|f\\\|_\{(\d+)\}/), N = (e, M) => (e === '\\infty' ? 0 : Math.log(M) / e); return agrees(q, cross((h) => h * N(p, 7) + (1 - h) * N(z, 7) >= N(s, 7), 0, 1), 1e-7); },
    (q) => { const [p, A, s, B, u] = grab(q.ask, /_\{(\d+)\} = (\d+)\$ and \$\\\|f\\\|_\{(\d+)\} = (\d+)\$.*?_\{(\d+)\}/).map(Number), line = (x0, y0, x1, y1, x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); close(q.answer, Math.exp(line(1 / p, Math.log(A), 1 / s, Math.log(B), 1 / u)), 1e-6); return true; },
  ],
  'interpolation-proof': [PROOF, PROOF],
  'completeness-proof': [PROOF, PROOF],
  'distance-to-continuous': [
    (q) => { const m = grab(q.ask, /f\(x\) = (.*?)\$ for \$x < (\d+)\$, \$f\(x\) = (.*?)\$ for .*? x < (\d+)\$ and \$f\(x\) = (.*?)\$/), f = (e, x) => ev(e, { x: +x }); return near(q, [Math.max(Math.abs(f(m[0], m[1]) - f(m[2], m[1])), Math.abs(f(m[2], m[3]) - f(m[4], m[3]))) / 2, 0], 1e-9); },
    (q) => { const [a, b, p, e] = grab(q.ask, /f = (-?\d+)\$ on.*?f = (-?\d+)\$ on.*?\|\^(\d) = (.*?)\$/), w = val(q), g = (x) => +a + (b - a) * (x / w + 0.5); close(mid((x) => Math.abs((x < 0 ? a : b) - g(x)) ** p, -w / 2, w / 2, 4000), ev(e), 1e-4); return true; },
    (q, a) => a === lettersOf(q, judge([/frac\{1\}\{\d+ \+ x\^2\}/, /\\sin (\d*)x\$/, /max/, /finitely many values/, /have a limit/], [/^\$\d*(?: \\cdot )?1_\{\[0/, /^the constant/, /f = 1_/, /sin\(x\^2\)/, /countable set/])),
  ],
  'density-and-shift-proofs': [PROOF, PROOF],
  'mollify-a-corner': [
    (q) => { const [f, e, c, s] = grab(q.ask, /f\(x\) = (.*?)\$, and.*?with \$\\varepsilon = (.*?)\$\. Find.*?at \$x = (-?\d+)\$ and at \$x = -?\d+ \+ (.*?)\$/), E = ev(e), av = (x) => mid((y) => ev(f, { x: x + y }), -E, E, 6000) / (2 * E); return near(q, [av(+c), av(+c + ev(s))], 1e-4); },
    (q) => { const [J, a, b, e, k] = grab(q.ask, /f = (-?\d*)(?: \\cdot )?1_\{\[(-?\d+), (-?\d+)\]\}\$ and \$\\varepsilon = (.*?)\$.*?phi_\\varepsilon\(x\) = (.*?)\$ for/), j = J === '' ? 1 : J === '-' ? -1 : +J, E = ev(e), n = 200, ker = range(n, (i) => { const y = -E + ((i + 0.5) * 2 * E) / n; return [y, (ev(k, { x: y, varepsilon: E }) * 2 * E) / n]; }), f = (x) => (x > +a && x < +b ? j : 0), err = (x) => Math.abs(ker.reduce((s, [y, w]) => s + w * f(x - y), 0) - f(x)), at = (z) => (p) => mid((x) => err(x) ** p, z - E, z + E, 400); return near(q, [at(+a)(1) + at(+b)(1), at(+a)(2) + at(+b)(2), err(+a + 1e-6)], 2e-2); },
  ],
  'mollifier-proofs': [PROOF, PROOF],
  'norms-of-functionals': [
    (q) => { const [w, g, p] = grab(q.ask, /lengths \$(.*?)\$ let \$g\$ have the values \$(.*?)\$.*?L\^\{?(.*?)\}?\(\\mathbb/); close(q.answer, extreme(list(g), list(w), ev(p))[0], 1e-5); return true; },
    (q) => { const Q = 1 / (1 - 1 / ev(grab(q.ask, /p = (.*?)\$/)[0])), m = q.ask.match(/int_0\^1(.*?)f\(x\)/); if (m) { const c = +(q.ask.match(/= (\d*)\\int/)[1] || 1); close(q.answer, c * whole((u) => ev(m[1], { x: u ** 20 }) ** Q * 20 * u ** 19, 0, 1) ** (1 / Q), 1e-4); return true; } const [c, k] = grab(q.ask, /= (\d*)\\sum_\{k \\ge 1\}(\d)/).map((x) => +(x || 1)); close(q.answer, c * range(60, (i) => k ** (-(i + 1) * Q)).reduce((s, x) => s + x, 0) ** (1 / Q), 1e-6); return true; },
    (q, a) => { const p = +grab(q.ask, /L\^(\d)/)[0], Q = p / (p - 1); return a === lettersOf(q, (s) => { let m; if (/^\$f\(|\|f\(x\)\||, dx - |\\,dx - /.test(s)) return false; if (/\\ln|\\sin|1\/\d/.test(s)) return true; m = s.match(/int_0\^1(.*?)f\(x\)/); return tail((x) => ev(m[1].replace('(1 - x)', 'x'), { x }), Q, false); }); },
  ],
  'duality-proofs': [PROOF, PROOF],
  'weak-limits': [
    (q) => { const s = q.ask, [L, w] = grab(s, /int_0\^(\d)(x(?:\^\d)?)?\\,h/), step = s.match(/h = (-?\d+)\$ on \$\[0, (.*?)\)\$ and \$h = (-?\d+)\$/), e = step ? null : waves(grab(s, /h\(x\) = (.*?)\$\. Find/)[0]), h = step ? (x) => (x < ev(step[2]) ? +step[1] : +step[3]) : (x) => ev(e, { x }), H = range(12, (i) => h((i + 0.5) / 12)), n = 400, N = n * L * 12; let t = 0; for (let i = 0; i < N; i++) { const x = ((i + 0.5) * L) / N; t += (w ? ev(w, { x }) : 1) * H[i % 12]; } return Math.abs(val(q) - (t * L) / N) < 2e-2 * Math.max(1, Math.abs(val(q)), 6 * L ** 3); },
    (q) => { const [f, g] = grab(waves(q.ask), /f_n\(x\) = (.*?)\$ and \$g_n\(x\) = (.*?)\$/), av = (h) => range(64, (i) => h((i + 0.5) / 64)).reduce((s, x) => s + x, 0) / 64, F = (x) => ev(f, { x, n: 1 }), G = (x) => ev(g, { x, n: 1 }), m = av(F); return near(q, [av((x) => F(x) * G(x)), av((x) => F(x) ** 2), av((x) => (F(x) - m) ** 2)], 1e-9); },
    (q, a) => { const p = +grab(q.ask, /L\^(\d)/)[0], strong = /in the norm of/.test(q.ask); return a === lettersOf(q, (s) => { let m = s.match(/^\$n(?:\^\{?(.*?)\}?)? \\cdot 1_/); if (m) { const h = m[1] ? ev(m[1]) : 1, N = (n) => n ** (h * p - 1), test = (n) => n ** (h - 1); return (strong ? N(1e6) < N(1e3) - 1e-9 : N(1e6) < 1.001 * N(1e3)) && test(1e6) < test(1e3); } const e = waves(s.replace(/\$/g, '')), f = (n) => (x) => ev(e, { x, n }); const nrm = mid((x) => Math.abs(f(200)(x)) ** p, 0, 1, 8001), mean = [0.37, 0.5, 1].map((b) => Math.abs(mid(f(200), 0, b, 8001))); return strong ? nrm < 0.3 * mid((x) => Math.abs(f(4)(x)) ** p, 0, 1, 8001) : Math.max(...mean) < 0.16 && nrm < 1e9 && !/ - |\+/.test(e) || (/ - /.test(e) && Math.max(...mean) < 0.02 * +e.match(/^\d+/)[0]); }); },
  ],
  'weak-convergence-proofs': [PROOF, PROOF],
  'coefficients-and-energy': [
    (q) => { const m = q.ask.match(/c_k = (?:(-?\d*) \\cdot |(-))?(\d)\^\{-\|k\|\}/), N = +grab(q.ask, /\|k\| \\le (\d+)/)[0]; if (m) { const A = m[2] ? -1 : +(m[1] ?? 1), c = (k) => (A * m[3] ** -Math.abs(k)) ** 2, K = range(121, (i) => i - 60); return near(q, [K.reduce((s, k) => s + c(k), 0), K.filter((k) => Math.abs(k) > N).reduce((s, k) => s + c(k), 0)], 1e-4); } const e = waves(grab(q.ask, /f\(x\) = (.*?)\$/)[0]), n = 64, F = range(n, (i) => ev(e, { x: i / n })), hat = (k) => Math.hypot(F.reduce((s, y, i) => s + y * Math.cos((2 * Math.PI * k * i) / n), 0), F.reduce((s, y, i) => s + y * Math.sin((2 * Math.PI * k * i) / n), 0)) / n; return near(q, [F.reduce((s, y) => s + y * y, 0) / n, range(20).filter((k) => k > N).reduce((s, k) => s + 2 * hat(k) ** 2, 0)], 1e-9); },
    (q, a) => a === lettersOf(q, (s) => { if (/\^\{-\|k\|\}/.test(s)) return true; if (/\(-1\)/.test(s)) return false; const e = grab(s, /^\$(.*?)\$/)[0].replace(/\|k\|/g, ' k'), c = (u) => ev(e, { k: Math.exp(u) }); return /L\^2/.test(s) ? finite((u) => c(u) ** 2 * Math.exp(u), 25) : finite((u) => c(u) * Math.exp(u * (/C\^2/.test(s) ? 3 : 1)), 25); }),
  ],
  'fourier-series-l2-proofs': [PROOF, PROOF],
  'transform-rules': [
    (q) => { const [c, a, d, b, x] = grab(q.ask, /f = (-?\d+)\$ on \$\[-(\d+), \d+\]\$ plus \$(-?\d+)\$ on \$\[-(\d+), .*?Find \$\\hat f\(0\)\$ and \$\\hat f\((.*?)\)\$, to/), X = ev(x), F = (z) => 2 * c * area((y) => Math.cos(2 * Math.PI * z * y), 0, +a, 400) + 2 * d * area((y) => Math.cos(2 * Math.PI * z * y), 0, +b, 800); return near(q, [F(0), F(X)], 1e-4); },
    (q) => { const e = grab(q.ask, /f\(x\) = (.*?)\$, and/)[0], [amp, k] = grab(e, /^(.*)e\^\{(-?\d*)\\pi ix\}$/), x1 = ev(grab(q.ask, /at \$\\xi = (.*?)\$/)[0]), w = k === '' ? 1 : k === '-' ? -1 : +k, F = (z) => { const h = 0.02; let a = 0, b = 0; for (let i = -700; i <= 700; i++) { const x = i * h, y = ev(amp, { x }), t = Math.PI * x * (w - 2 * z); a += y * Math.cos(t); b += y * Math.sin(t); } return Math.hypot(a, b) * h; }; const p = q.fields[0].answer; assert.ok(F(p) > F(p + 0.05) && F(p) > F(p - 0.05)); return near(q, [p, F(p), F(x1)], 1e-3); },
    (q, a) => a === lettersOf(q, judge([/^\$e\^\{-\d*\|x\|\}\$$/, /^\$e.*x\^2\}\$$/, /max/, /- x\^2\$ for/, /\+ x\^2\}\$$/], [/1_/, /for \$x > 0/, /^\$x\$ for/, /^\$\|x\|\$ for/])),
  ],
  'transform-proofs': [PROOF, PROOF],
  'integrals-by-plancherel': [
    (q) => { const [A, a, b] = grab(q.ask, /frac\{(\d*)\\sin\((\d*)x\)\\sin\((\d*)x\)/).map((x) => +(x || 1)), X = 150; close(q.answer * Math.PI, 2 * A * (a * b * 1e-9 + area((x) => (Math.sin(a * x) * Math.sin(b * x)) / (x * x), 1e-9, X, 60000)) + (a === b ? A / X : 0), 1e-2); return true; },
    (q) => { const e = grab(q.ask, /infty(\\frac.*?)\\,dx/)[0]; close(val(q) * Math.PI, 2 * whole((x) => ev(e, { x })), 1e-5); return true; },
    (q) => { const [A, a, b] = grab(q.ask, /frac\{(\d*)\\sin\^2\((\d*)x\)\\sin\^2\((\d*)x\)/).map((x) => +(x || 1)); close(val(q) * Math.PI, 2 * A * area((x) => (Math.sin(a * x) ** 2 * Math.sin(b * x) ** 2) / x ** 4, 1e-4, 40, 30000), 5e-3); return true; },
  ],
  'inversion-plancherel-proofs': [PROOF, PROOF],
  'poisson-and-uncertainty': [
    (q) => { const [A, l] = grab(q.ask, /Find \$(\d*)\\sum.*?\\pi n \\cdot (.*?)\)\}/), L = ev(l), N = 40000; let s = 0; for (let n = N; n > 0; n--) s += (Math.sin(Math.PI * L * n) / (Math.PI * L * n)) ** 2; close(val(q), (A || 1) * (1 + 2 * s), 5e-3); return true; },
    (q) => { const f = grab(q.ask, /f\(x\) = (.*?)\$\. Find/)[0], a = +(f.match(/e\^\{-(\d*)/)?.[1] || f.match(/0, (\d+)/)?.[1] || 1), R = /e\^/.test(f) ? 24 / a : /- x\^2/.test(f) ? Math.sqrt(a) : a, F = (x) => ev(f, { x }), h = 1e-5, I = (g) => area(g, -R, -2e-5, 1500) + area(g, 2e-5, R, 1500), D = I((x) => ((F(x + (x > 0 ? -h : h)) - F(x)) / h) ** 2), V = I((x) => x * x * F(x) ** 2), E = I((x) => F(x) ** 2); return near(q, [V, D, (4 * V * D) / E ** 2], 4e-3); },
  ],
  'poisson-uncertainty-proofs': [PROOF, PROOF],
  'lp-spaces-hard': [
    (q) => { if (/Schur/.test(q.ask)) { const K = [...q.ask.matchAll(/\((\d(?:, \d)+)\)/g)].map((m) => list(m[1])); let v = [1, 1, 1]; const mul = (M, x) => M.map((r) => r.reduce((s, a, j) => s + a * x[j], 0)), T = range(3, (i) => K.map((r) => r[i])); for (let i = 0; i < 200; i++) { v = mul(T, mul(K, v)); const l = Math.hypot(...v); v = v.map((x) => x / l); } assert.ok(Math.hypot(...mul(K, v)) <= q.answer + 1e-6); close(q.answer ** 2, Math.max(...mul(K, [1, 1, 1])) * Math.max(...mul(T, [1, 1, 1])), 1e-6); return true; } const [s, p] = grab(q.ask, /x\^\{-(.*?)\}\$ on .*?F\^(\d)/), S = ev(s), P = +p, F = (x) => (x < 1 ? x ** -S : 1 / x) / (1 - S), sub = 1 / (1 - S * P), top = mid((u) => F(u ** sub) ** P * sub * u ** (sub - 1), 0, 1, 4000) + mid((u) => F(1 / u) ** P / (u * u), 0, 1, 4000), bot = mid((u) => u ** (sub * -S * P) * sub * u ** (sub - 1), 0, 1, 4000); return near(q, [top / bot, (1 - 1 / P) ** -P], 3e-3); },
    (q) => { if (/Young/.test(q.ask)) { const [A, p, B, z] = grab(q.ask, /= (\d+)\$ with \$p = (.*?)\$ and .*? = (\d+)\$ with \$q = (.*?)\$/), R = q.fields[0].answer, l = 1e3; close(l ** (1 + 1 / R), l ** (1 / ev(p) + 1 / ev(z)), 1e-5); return near(q, [R, A * B]); } const n = +(q.ask.match(/mathbb R\^(\d)/)?.[1] ?? 1), [s, k] = grab(q.ask, /\|x\|\^\{-(.*?)\}\\left\(.*?\\right\)\^\{-(\d*)t\}/), S = ev(s), K = +(k || 1), p = q.fields[0].answer, t = q.fields[1].answer, ok = (P, T) => [1, -1].every((d) => finite((u) => Math.exp(d * u * (n - S * P)) * (1 + u) ** (-K * T * P))); return ok(n / S, t * 1.03) && !ok(n / S, t * 0.97) && !ok(p * 1.05, 5 * t) && !ok(p * 0.95, 5 * t) && Math.abs(p - n / S) < 1e-6; },
    (q) => { const e = grab(q.ask, /(?:infty|1|Z)\}?(\\frac.*|e\^.*?)\$,? to/)?.[0], all = /mathbb Z\}e/.test(q.ask), A = +(q.ask.match(/Find \$(\d*)\\sum/)[1] || 1); let s = 0; const theta = /e\^/.test(e), N = theta ? 200 : 20000; for (let n = N; n > 0; n--) s += ev(e, { n }); if (!theta) s += ev(e, { n: 0.5 }) && +grab(e, /frac\{(\d)\}/)[0] / (N + 0.5); close(q.answer, A * (all ? 1 + 2 * s : s), 1e-6); return true; },
  ],
  'lp-hard-proofs': [PROOF, PROOF],
};
