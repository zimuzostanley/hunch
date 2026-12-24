import { PROOF, area, assert, ev, gcd, grab, math, nums, range, sum } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0), val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); const v = hit[0][1]; return typeof v === 'function' ? v(t.match(hit[0][0])) : v; };
const N = (t) => Number(`${t}`.replaceAll('$', '')), close = (q, x, e = 1e-6) => Math.abs(val(q) - x) <= e * Math.max(1, Math.abs(x));
/** Integral over pieces between the given points. */
const over = (f, pts, n = 400) => pts.slice(1).reduce((s, b, i) => s + area(f, pts[i], b, n), 0);
const RI = table([[/^1 for rational/, false], [/\{q\}\$ for/, true], [/^\$\\sin/, true], [/^\$\\frac\{1\}\{x\^/, false], [/whole part/, true], [/\^\{-n\}/, true], [/^\$x\^/, false], [/^the sign/, true], [/for irrational \$x\$, \$-/, false], [/divided by/, true], [/frac1x\\sin/, false]]);
const COMP = table([[/g\(0\) = 0\$ and \$g\(y\) = \d+\$ .*T\$$/, false], [/y\^\{1/, true], [/y \\ge/, true], [/frac\{1\}\{y\}/, false], [/cos/, true], [/\|y\|/, true], [/x\\sin/, true], [/whole part/, true], [/for rational \$y\$, else 0, after \$(x|\\frac)/, false], [/for rational \$y\$, else 0, after \$\d*T/, true], [/y < 1/, true]]);
const SETS = table([[/^the Cantor set$/, true], [/middle part/, false], [/^the rational numbers below/, false], [/^the numbers \$\\frac\{1\}\{n/, true], [/at most/, true], [/m, n/, false], [/without the digit/, true], [/rational points of the Cantor/, true], [/^the union of the intervals of length/, false], [/irrational numbers above/, false], [/2n - 1/, true]]);
const PARTS = table([[/^\$-/, 'i'], [/sin\\frac\{\d+\}\{x\^2\}/, 'a'], [/^\$e/, 'ia'], [/^\d+ for rational/, ''], [/sin\\frac\{\d+\}\{x\}/, 'ia'], [/Thomae/, 'i'], [/^\$\|/, 'ia'], [/^\$x\^2 \+/, 'i'], [/^\$\\cos/, 'ia']]);
const IMP = table([[/\\int_1\^\\infty\\frac\{\\sin \d*x\}/, 'c'], [/\\int_1\^\\infty\\frac\{\\cos/, 'ca'], [/infty\\cos/, ''], [/sin\(\d*x\^2/, 'c'], [/int_\{-1\}/, ''], [/frac\{1\}\{x\}\\sin/, 'c'], [/int_\{-\\infty/, ''], [/x\\log x/, ''], [/log\^2x/, 'ca'], [/dx\}\{x/, 'ca'], [/int_0\^1\\log/, 'ca'], [/sin\^2/, '']]);
const BVS = table([[/^\$x(?:\^\{(\d+)\})?\\(?:sin|cos)\\frac\{(?:1|\\pi)\}\{x(?:\^\{(\d+)\})?\}/, (m) => +(m[1] ?? 1) > +(m[2] ?? 1)], [/^\$x\^\{1\//, true], [/^1 for rational/, false], [/^\$\|/, true], [/\{n\^/, true], [/\}\{n\}\$ at/, false], [/whole part/, true], [/\{q\}/, false]]);
/** The power of x that s behaves like near 0 and near infinity, for p given. */
const order = (f, x) => Math.log(Math.abs(f(x * 2) / f(x))) / Math.log(2);


export default {
  'upper-and-lower-sums': [
    (q) => { const M = math(q.ask), f = M[0].replace(/^f\(x\) = /, ''), xs = M.slice(2, -2).map(Number), F = (x) => ev(f, { x }); let U = 0, L = 0; for (let i = 1; i < xs.length; i++) { const y = range(1001, (k) => F(xs[i - 1] + ((xs[i] - xs[i - 1]) * k) / 1000)); let hi = -1e9, lo = 1e9; for (const v of y) { hi = Math.max(hi, v); lo = Math.min(lo, v); } for (let k = xs[i - 1]; k <= xs[i]; k++) { hi = Math.max(hi, F(k)); lo = Math.min(lo, F(k)); } U += hi * (xs[i] - xs[i - 1]); L += lo * (xs[i] - xs[i - 1]); } return [U, L]; },
    (q) => { const [a, b] = grab(q.ask, /\[(-?\d+), (-?\d+)\]/).map(Number), T = +grab(q.ask, /frac\{1\}\{(\d+)\}\$/)[0]; let c; let m = q.ask.match(/f\(-?\d+\) = (-?\d+)\$ and \$f\(-?\d+\) = (-?\d+)/); if (m) c = m[2] - m[1]; else if ((m = q.ask.match(/\\le (\d*)\|x - y/))) c = (m[1] || 1) * (b - a); else c = 2 * grab(q.ask, /grows by (\d+)/)[0]; let n = 1; const U = (n) => ((b - a) / n) * c; while (U(n) > 1 / T + 1e-12) n = n < 20 ? n + 1 : Math.max(n + 1, Math.floor(U(1) * T * (1 - 1e-9))); return n; },
    (q) => { const [f, g, b] = grab(q.ask, /f\(x\) = (.*?)\$ for rational .*f\(x\) = (.*?)\$ for irrational.*\[0, (\d+)\]/), P = range(2 * b + 1, (i) => i / 2); return [over((x) => Math.max(ev(f, { x }), ev(g, { x })), P, 40), over((x) => Math.min(ev(f, { x }), ev(g, { x })), P, 40)]; },
  ],
  'riemann-criterion-proofs': [PROOF, PROOF],
  'integrable-or-not': [
    (q) => code(q, RI),
    (q) => { const [k, w, Q, T] = grab(q.ask, /frac\{(\d+)\}\{q\}.*\[0, (\d+)\].*\\ge \\frac\{1\}\{(\d+)\}\$\?.*frac\{1\}\{(\d+)\}\$\. How/).map(Number); let n = 0; for (let d = 1; d <= k * Q; d++) for (let p = 0; p <= w * d; p++) if (gcd(p, d) === 1) n++; return [n, n * T]; },
    (q) => code(q, COMP),
  ],
  'integrability-proofs': [PROOF, PROOF],
  'null-sets': [
    (q) => code(q, SETS),
    (q) => { let m = q.ask.match(/s\\cdot (\d+)\^\{-n\}.*add up to \$(.*?)\$/); if (m) { const s = ev(m[2]) / sum(60, (n) => m[1] ** -n), k = q.ask.match(/x_\{(\d)\}/); return close(q, k ? s / m[1] ** k[1] : s); } m = q.ask.match(/frac\{1\}\{n(?:\^\{?(\d)\}?)?\}.*\[0, \\frac\{1\}\{(\d+)\}\].*frac\{(\d+)\}\{\d+\}/); if (m) { let n = 0; for (let i = 1; i < 500; i++) if (i ** (m[1] ?? 1) < +m[2]) n++; return [n, n / ((m[3] - 1) / m[2])]; } const [s, k] = grab(q.ask, /length \$(.*?)\$ from .* after (\d) step/); let left = 1; for (let n = 1; n <= +k; n++) left -= 2 ** (n - 1) * ev(s.replace('{-n}', `{0-n}`), { n }); return close(q, left); },
    (q) => { const [s, A, B] = grab(q.ask, /length \$(.*?)\$ from .* \$f = (-?\d+)\$ on \$K\$ and \$f = (-?\d+)\$/); const K = 1 - sum(400, (n) => 2 ** (n - 1) * ev(s.replace('{-n}', '{0-n}'), { n })), mix = A * K + B * (1 - K); return +A > +B ? [mix, +B] : [+B, mix]; },
  ],
  'lebesgue-criterion-proofs': [PROOF, PROOF],
  'the-fundamental-theorem': [
    (q) => { const [lo, hi, , g] = grab(q.ask, /\\int_(\{.*?\}|\w)\^(\{.*?\}|\w)(\(x - t\))?(.*?)\\,dt/), inner = q.ask.includes('(x - t)'), [d, a] = grab(q.ask, /F('+)\((\d+)\)\$/), G = (t) => ev(g, { t }), s = +a; if (inner) return close(q, G(s)); assert.equal(d, "'"); const u = (e) => (x) => ev(e.replace(/^\{|\}$/g, ''), { x }), L = u(lo), H = u(hi), near = (e, f) => area(G, e(s - 1e-3), e(s + 1e-3), 20) * f; return Math.abs(val(q) - (near(H, 1) - near(L, 1)) / 2e-3) < 1e-3 * Math.max(1, Math.abs(val(q))); },
    (q) => { const w = /but are not the derivative/.test(q.ask) ? 'i' : /do both exist/.test(q.ask) ? 'ia' : 'a'; return code(q, (t) => PARTS(t) === w); },
    (q) => { const x = q.show.table.head.slice(1).map(N), y = rows(q)[1].slice(1).map(N); let F = 0, top = [0, x[0]], c = 0; for (let i = 0; i < x.length; i++) for (let k = 0; k < 10; k++) { F += y[i] / 10; if (F > top[0] + 1e-9) top = [F, x[i] + (k + 1) / 10]; } for (let i = 1; i < y.length; i++) c += y[i] !== y[i - 1]; return [...top, c]; },
  ],
  'main-theorem-proofs': [PROOF, PROOF],
  'means-and-remainders': [
    (q) => { const [b, f, g] = grab(q.ask, /\[0, (\d+)\].*f\(x\) = (.*?)\$ and \$g\(x\) = (.*?)\$\. Give/), F = (x) => ev(f, { x }), G = (x) => ev(g, { x }), m = area((x) => F(x) * G(x), 0, +b) / area(G, 0, +b); let lo = 0, hi = +b; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; if (F(c) < m) lo = c; else hi = c; } return lo; },
    (q) => { let m = q.ask.match(/f\(0\) = (-?\d+)\$, \$f'\(0\) = (-?\d+)\$.*\\le (\d+)\$ on \$\[0, (\d+)\]\$ and \$f'' \\le (\d+)\$ on \$\[\d+, (\d+)\]/); if (m) { const [, a, d, M, c, W, h] = m.map(Number); let y = a, v = d; y += v * c + (M * c * c) / 2; v += M * c; const e = h - c; return y + v * e + (W * e * e) / 2; } m = grab(q.ask, /degree (\d) .*\^\{(\d+)\}\|.*\\le (\d+)\$/).map(Number); let k = 1; for (let i = 2; i <= m[0]; i++) k *= i; return close(q, (m[1] ** m[0] / k) * m[2]); },
    (q) => { const [x, y, b] = grab(q.ask, /f\(t\) = \((.*?), (.*?)\)\$ for .*b = (.*?)\$\./), B = ev(b), I = [x, y].map((s) => area((t) => ev(s, { t }), 0, B)); return [Math.hypot(...I), area((t) => Math.hypot(ev(x, { t }), ev(y, { t })), 0, B, 200)]; },
  ],
  'integral-tools-proofs': [PROOF, PROOF],
  'improper-integrals': [
    (q) => { const [s] = grab(q.ask, /integral \$\\int_0\^\\infty(.*?)\\,dx\$/), at = (p) => (x) => { let t = s; if (/log/.test(t) && x < 1) t = t.replace(/\\log\(1 \+ (.*?)\)\}\{/, '($1)}{'); if (/1 - \\cos/.test(t)) return x < 1 ? ev(t, { x, p }) : x ** -p; if (/sin/.test(t)) return x < 1 ? ev(t, { x, p }) : x ** (-p - 1); return ev(t, { x, p }); }, slowLog = /log/.test(s), ok = (p) => order(at(p), /cos|sin/.test(s) ? 1e-4 : 1e-7) > -1 && (slowLog ? p > 1 : order(at(p), 1e7) < -1); const pts = q.kind === 'num' ? [q.answer] : q.fields.map((f) => f.answer); const e = 0.06; return ok(pts[0] + e) && !ok(pts[0] - e) && (pts.length < 2 ? ok(pts[0] + 9) : ok(pts[1] - e) && !ok(pts[1] + e)); },
    (q) => code(q, (t) => (/not absolutely/.test(q.ask) ? IMP(t) === 'c' : IMP(t) !== '')),
    (q) => { let m = q.ask.match(/height \$(?:n(?:\^\{(\d+)\})?|1)\$/); if (m && /least whole/.test(q.ask)) { const p = /height \$1\$/.test(q.ask) ? 0 : +(m[1] ?? 1), k = +(q.ask.match(/f\(x\)\^\{(\d)\}/)?.[1] ?? 1); let e = 0; while (p * k - e >= -1) e++; return e; } m = q.ask.match(/height \$(\d+)\^n\$ and base width \$(\d+)\^/); if (m) { const v = [sum(4000, (n) => 0.5 * (m[1] / m[2]) ** n), sum(4000, (n) => ((m[1] * m[1]) / m[2]) ** n / 3)]; return q.kind === 'num' ? v[0] : v; } const [f, a, b, c] = grab(q.ask, /f\(x\) = (.*?)\$ on \$\[(-?\d+), (-?\d+)\]\$.*leave out \$\((-?\d+) - s/), F = (u) => ev(f, { x: +c + u }) * u, C = F(1), I = (l, r) => C * (Math.log(b - c) - Math.log(r) + Math.log(l) - Math.log(c - a)); return [I(1e-3, 1e-3), I(1e-3, 2e-3)]; },
  ],
  'improper-integral-proofs': [PROOF, PROOF],
  'total-variation': [
    (q) => { const [f, a, b] = grab(q.ask, /f\(x\) = (.*?)\$ on \$\[(-?\d+), (-?\d+)\]/); let V = 0; const n = (b - a) * 20; for (let i = 0; i < n; i++) V += Math.abs(ev(f, { x: +a + (i + 1) / 20 }) - ev(f, { x: +a + i / 20 })); return V; },
    (q) => { const P = nums(grab(q.ask, /are (.*?)\. Find/)[0].replaceAll('$', '')), way = [P[0]]; rows(q).forEach(([, a, b], i) => way.push(N(a), N(b), P[i + 1])); return way.slice(1).reduce((s, y, i) => s + Math.abs(y - way[i]), 0); },
    (q) => code(q, BVS),
  ],
  'variation-proofs': [PROOF, PROOF],
  'stieltjes-integrals': [
    (q) => { const [al, n, f] = grab(q.ask, /alpha\(x\) = (.*?)\$ plus.*\\int_0\^\{(\d+)\}(.*?)\\,d\\alpha/), X = q.show.table.head.slice(1).map(N), H = rows(q)[0].slice(1).map(N), A = (x) => ev(al, { x }) + X.reduce((s, p, i) => s + (x >= p ? H[i] : 0), 0), k = 40000, F = (x) => ev(f, { x }); let s = 0; for (let i = 1; i <= k; i++) { const l = ((i - 1) * n) / k, r = (i * n) / k; s += ((F(l) + F(r)) / 2) * (A(r) - A(l)); } return Math.abs(s - q.answer) < 0.02 + 1e-3 * Math.abs(s); },
    (q) => { if (q.show) { const a = rows(q)[0].slice(1).map(N); let A = 0, s = 0; for (let n = 1; n < a.length; n++) { A += a[n - 1]; s += A * (1 / n - 1 / (n + 1)); } return s; } const [M, g] = grab(q.ask, /\\int_1\^\{(\d+)\}(.*?)\\,dx/), G = g.startsWith('[x]') ? grab(q.ask, /g\(x\) = (.*?)\$\./)[0] : g.replace('[x]', '\\cdot 1'); let s = 0; for (let n = 1; n < +M; n++) s += n * area((x) => ev(G, { x }), n, n + 1, 40); return Math.abs(s - q.answer) < 2e-4 + 1e-6 * Math.abs(s); },
  ],
  'stieltjes-proofs': [PROOF, PROOF],
  'sums-in-disguise': [
    (q) => { const [s] = grab(q.ask, /of \$(.*)\$\. Give/), dbl = /\\sum_\{i/.test(s), S = (n) => { const m = s.match(/^(.*?)\\sum_\{(?:k|i) = (.*?)\}\^(\{.*?\}|n)(.*)$/), un = (t) => t.replace(/^\{|\}$/g, ''), lead = m[1] ? ev(m[1], { n }) : 1; let t = 0; if (!dbl) { const lo = ev(m[2], { n }), hi = ev(un(m[3]), { n }); for (let k = lo; k <= hi; k++) t += ev(m[4], { n, k }); return lead * t; } const top = ev(un(m[3]), { n }), body = m[4].replace(/^\\sum_\{k = 1\}\^(\{.*?\}|n)/, ''); for (let i = 1; i <= top; i++) for (let k = 1; k <= top; k++) t += ev(body, { n, i, k }); return lead * t; }; const n = dbl ? 10 : 100, v = dbl ? (8 * S(4 * n) - 6 * S(2 * n) + S(n)) / 3 : (8 * S(4 * n) - 6 * S(2 * n) + S(n)) / 3; return Math.abs(v - q.answer) < 2e-3 * Math.max(0.2, Math.abs(v)); },
    (q) => { const [f, body] = grab(q.ask, /f\(x\) = (.*?)\$\. Find the limit of \$(.*?)\$ as/), F = (x) => ev(f, { x }), I = (g) => area(g, 0, 1, 4000), at = (n) => { const [, e] = body.match(/x\)?\^(\{.*?\}|n)\\,dx/), w = ev(e.replace(/[{}]/g, ''), { n }); if (body.startsWith('n^2')) return n * n * I((x) => (F(1) - F(x)) * x ** w); if (body.startsWith('n\\left')) return n * (F(1) - n * I((x) => F(x) * x ** w)); return n * I((x) => F(x) * (body.includes('(1 - x)') ? 1 - x : x) ** w); }, v = (at(20) - 6 * at(40) + 8 * at(80)) / 3; return Math.abs(v - val(q)) < 0.02 * Math.max(1, Math.abs(v)); },
    (q) => { let m = q.ask.match(/Divide \$\[(\d+), (\d+)\]\$.*f\(x\) = (.*?)\$ with/); if (m) { const [a, b] = [+m[1], +m[2]], F = (x) => ev(m[3], { x }), I = area(F, a, b), R = (n) => n * (sum(n, (i) => (F(a + ((b - a) * i) / n) * (b - a)) / n) - I); return 2 * R(4000) - R(2000); } m = q.ask.match(/frac\{(\d+)\}\{(\d*)n \+ k\}/); if (m) { const B = +(m[2] || 1), S = (n) => sum(n, (k) => m[1] / (B * n + k)), a = 2 * S(20000) - S(10000), b = (S(1000) - a) * 1000; assert.ok(Math.abs(b - q.fields[1].answer) < 2e-3); return [a, q.fields[1].answer]; } m = q.ask.match(/frac\{(\d*)(\\\{nx\\\}(?:\^2)?|\[nx\])\}\{(\d+)\^n\}/); if (m) { const k = 5040, f = (x, n) => (m[2][0] === '[' ? Math.floor(n * x) : (n * x - Math.floor(n * x)) ** (m[2].includes('^2') ? 2 : 1)); let s = 0; for (let n = 1; n <= 60; n++) { let t = 0; for (let i = 0; i < k; i++) t += f((i + 0.5) / k, n); s += t / k / m[3] ** n; } return Math.abs(s * (m[1] || 1) - val(q)) < 1e-3; } m = grab(q.ask, /f\(x\) = (.*?)\$ is increasing.*int_\{(\d+)\}\^\{(\d+)\}/); const F = (x) => ev(m[0], { x }), inv = (y) => { let lo = 0, hi = 20; for (let i = 0; i < 50; i++) { const c = (lo + hi) / 2; if (F(c) < y) lo = c; else hi = c; } return lo; }, v = area(inv, +m[1], +m[2], 200); return Math.abs(v - val(q)) < 0.01 * Math.max(1, Math.abs(v)); },
  ],
  'integral-theorems': [PROOF, PROOF],
};

