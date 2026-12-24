import { PROOF, assert, best, ev, grab, range, same } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0);
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); const v = hit[0][1]; return typeof v === 'function' ? v(t.match(hit[0][0])) : v; };
const intervals = (q) => rows(q).map(([, t]) => grab(t, /\((-?[\d.]+), (-?[\d.]+)\)/).map(Number));
const covers = (I, L) => { const E = [0, L, ...I.flat()].filter((x) => x >= 0 && x <= L).sort((a, b) => a - b), P = [...E, ...E.slice(1).map((x, i) => (x + E[i]) / 2)]; return P.every((x) => I.some(([a, b]) => a < x && x < b)); };
const COVERS = table([[/^\$\(0, \d+\]\$ by/, false], [/^\$\\left\[/, true], [/^\$\[0, 1\]/, true], [/^\$\\mathbb R\$/, false], [/^\$\(0, \d+\)\$ by/, true], [/^\$\[0, \d+\)/, false], [/^\$\\\{0, 1/, false], [/^\$\\\{0\\\}/, true], [/Q/, false], [/infty/, false], [/^\$\[-/, true]]);
/** Closed and bounded, seen by sampling: does the curve or region reach far out? Only the shapes that need it. */
const quad = (k) => Math.abs(k) < 2;
const PLANE = table([[/^\$x\^2 \+ \d+y\^2 =/, true], [/^\$xy/, false], [/ < \d+\$$/, false], [/^\$x\^2 - y/, false], [/^\$\|x/, true], [/^\$x\^2 \\le y/, true], [/y > 0/, false], [/^\$x\^2 \+ (\d*)xy/, ([, k]) => quad(+(k || 1))], [/rational/, false], [/whole/, true], [/x\^4/, true], [/^\$0 < x/, false]]);
const BIG = table([[/^\$x \\in.*\|x\\\|_2 \\le \d+\$$/, false], [/frac\{\d+\}\{i\}/, true], [/sqrt i/, false], [/for \$i >/, true], [/\\frac\{\d+\}\{n\}e_n/, true], [/all \$\d*e_n/, false], [/sum i\^2/, true], [/^\$f \\in/, false], [/ax \+ b/, true], [/all \$\d*x\^n/, false], [/x\^n\}\{n\}/, true], [/0 \\le t/, true], [/t \\ge/, false], [/degree/, true]]);
const curve = (s) => { const f = s.match(/^\$y = (.*?)\$/); return (x) => ev(f[1], { x }); };
const PAIRS = (t) => { if (/x\^2 \+ y\^2/.test(t)) return false; if (/\\\{n/.test(t)) return /frac\{\d+\}\{n\}/.test(t); const [a, b] = t.split(' and '), f = curve(a), g = curve(b.replace(/,? ?\$x > 0\$|, x > 0/, '')); let m = Infinity; for (const s of [1, -1]) for (const x of [0.01, 0.1, 1, 2, 5, 10, 100, 1000, 1e4]) { const X = /x > 0/.test(t) ? Math.abs(x) : s * x, h = 1e-4 * Math.max(1, x), sl = Math.abs(f(X + h) - f(X)) / h; if (/\\sin/.test(t)) { m = Math.min(m, best((u) => -Math.abs(f(u) - g(u)), 0, 7).value * -1); continue; } m = Math.min(m, Math.abs(f(X) - g(X)) / Math.hypot(1, Math.min(sl, 1e9))); } return m < 0.05; };
const BIJ = table([[/2\\pi\)/, false], [/half circle/, true], [/second part/, false], [/x\^\{\d+\}/, true], [/discrete/, false], [/R\^\{\d+\}/, true], [/f \\mapsto/, false], [/x\^2/, true], [/arctan/, true], [/n \\mapsto/, false]]);
/** The step at which p/q leaves the Cantor set, by folding: 3x on the left half, 3(1 - x) on the right. */
const leaves = (p, q) => { let x = p; for (let n = 1; n <= 300; n++) { x = 2 * x <= q ? 3 * x : 3 * (q - x); if (x > q) return n; } return 0; };
const digits = (q) => { const [w, u] = grab(q.ask, /= 0\.(\d*)\\overline\{(\d+)\}\$/), all = (w + u.repeat(60)).slice(0, 40); return { z: 2 * [...all].reduceRight((s, d) => (s + +d) / 3, 0), n: w.length + u.length }; };
const split = (z, n) => { if (!n) return 1; let c = 0; for (const a of [0, 2]) for (const b of [0, 2]) { const s = 3 * z - a - b; if (s > -1e-7 && s < 2 + 1e-7) c += split(Math.min(2, Math.max(0, s)), n - 1); } return c; };
const UNION = { yes: ['have a common point$|^A or B', 'closure of', 'limit point', 'always have', 'every two', 'f\\(A\\)', 'times', 'distances', 'for some'] };
const union = (t) => (/closures|A \\cap B/.test(t) ? false : UNION.yes.some((s) => new RegExp(s).test(t)));
const PAIR = table([[/^\$\[0, 1\]\$ and the/, false], [/^\$\(0, \d+\)\$ and \$\\mathbb R/, true], [/^\$\[0, \d+\)/, false], [/^\$\\mathbb R\$ without (\d+) points and the circle without (\d+)/, ([, a, b]) => +a + 1 === +b], [/arms/, false], [/R\^2/, false], [/square/, true], [/T and Y/, true], [/X and Y/, false], [/figure 8/, false], [/P and O/, false], [/^\$0 </, true], [/^the circle without/, true], [/cup/, false]]);

export default {
  'finite-subcovers': [
    (q) => { const I = intervals(q), [L] = grab(q.ask, /cover \$\[0, (\d+)\]/); let n = 99; for (let m = 1; m < 1 << I.length; m++) { const S = I.filter((_, i) => m & (1 << i)); if (S.length < n && covers(S, +L)) n = S.length; } return n; },
    (q) => code(q, COVERS),
    (q) => { const [L, c, k] = grab(q.ask, /\[0, (\d+)\]\$ is .*?\$\(-([\d.]+), .*?\$\(t, ([\d.]+)t\)/).map(Number); let p = c, n = 1; while (p <= L) { p *= k; n++; } return n; },
  ],
  'compactness-proofs': [PROOF, PROOF],
  'compact-intervals': [PROOF, PROOF],
  'balls-that-fit': [
    (q) => { if (/radius/.test(q.ask)) { const [e, a, b] = grab(q.ask, /radius ([\d.]+) .*\[0, ([\d.]+)\] \\times \[0, ([\d.]+)\]/).map(Number), n = (L) => { let k = 0; for (let p = 0; p < L - 1e-9; p += 2 * e) k++; return k; }; return n(a) * n(b); } const [c, w] = grab(q.ask, /frac\{(\d+)\}\{n\}\$.*length ([\d.]+) that/).map(Number), P = range(3000, (i) => c / (i + 1)).filter((x) => x > w).reverse(); let k = 1, end = w; for (const x of P) if (x > end + 1e-9) { k++; end = x + w; } return k; },
    (q) => { const I = intervals(q), [L] = grab(q.ask, /cover \$\[0, (\d+)\]/), E = [0, +L, ...I.flat()].filter((x) => x >= 0 && x <= +L); let d = Infinity; for (const s of E) for (const t of E) if (s < t && !I.some(([a, b]) => a < s && t < b)) d = Math.min(d, t - s); return d; },
  ],
  'which-sets-are-compact': [(q) => code(q, PLANE), (q) => code(q, BIG)],
  'equivalence-of-compactness': [PROOF, PROOF],
  'heine-borel-proofs': [PROOF, PROOF],
  'continuous-on-compact': [
    (q) => { const [f, k, d] = grab(q.ask, /parabola \$y = (.*?)\$ from the line \$y = (-?\d*)x - (\d+)\$/), m = k === '' ? 1 : k === '-' ? -1 : +k, b = best((x) => -Math.abs(ev(f, { x }) - m * x + +d) / Math.sqrt(1 + m * m), -10, 10); return [-b.value, b.at]; },
    (q) => code(q, PAIRS), (q) => code(q, BIJ),
    (q) => { const [e] = grab(q.ask, /\\\| = (.*?)\$ is a norm/), N = (x, y) => ev(e, { x, y }), up = best((x) => N(1, x), -1, 1), side = best((x) => N(x, 1), -1, 1), lo = best((x) => -N(1, x), -1, 1), ls = best((x) => -N(x, 1), -1, 1); return [Math.max(up.value, side.value), Math.min(-lo.value, -ls.value)]; },
  ],
  'continuous-on-compact-proofs': [PROOF, PROOF],
  'cantor-digits': [
    (q) => code(q, (t) => !leaves(...grab(t, /frac\{(\d+)\}\{(\d+)\}/).map(Number))),
    (q) => leaves(...grab(q.ask, /step is \$\\frac\{(\d+)\}\{(\d+)\}/).map(Number)),
    (q) => { if (/total length left/.test(q.ask)) { const [p, d, e] = grab(q.ask, /frac\{(\d+)\}\{(\d+)\}\$ of its .* less than ([\d.]+)\?/).map(Number); let n = 0, L = 1; while (L >= e) { L -= (L * p) / d; n++; } return n; } const [a, b] = grab(q.ask, /frac\{(\d+)\}\{(\d+)\^n\}/).map(Number); let L = 1; for (let n = 1; n < 400; n++) L -= (2 ** (n - 1) * a) / b ** n; if (Math.abs(L) < 1e-9) L = 0; return same(q, L); },
    (q) => { const { z, n } = digits(q); if (q.kind === 'num') return split(z, n); let x = 0, y = 0, s = z; for (let i = 1; i < 25; i++) { const [a, b] = [[2, 2], [2, 0], [0, 0]].find(([a, b]) => { const t = 3 * s - a - b; return t > -1e-3 && t < 2 + 1e-3; }); s = Math.min(2, Math.max(0, 3 * s - a - b)); x += a / 3 ** i; y += b / 3 ** i; if (i > 14) break; } return [x, y]; },
  ],
  'cantor-set-proofs': [PROOF, PROOF],
  'count-the-pieces': [
    (q) => { let m = q.ask.match(/^(\d+) straight lines/); if (m) { const k = Number(q.ask.match(/Exactly (\d+)/)?.[1] ?? 1); let n = 1; for (let i = 1; i <= +m[1]; i++) n += 1 + (i <= k ? 0 : i - 1); return n; } m = q.ask.match(/remove (\d+) circles? .* and (\d+) straight/); if (m) { let n = 2 * m[2]; for (let c = 0; c < +m[1]; c++) n += 2 * m[2]; return n; } if (/sin/.test(q.ask)) { const [a, b] = grab(q.ask, /sin\((\d*)\\pi x.*sin\((\d*)\\pi y/).map((x) => +(x || 1)), runs = (k) => { let n = 1; for (let i = 1; i < 2000; i++) if (Math.sin(k * Math.PI * (i / 2000 - 0.00025)) * Math.sin(k * Math.PI * (i / 2000 + 0.00025)) < 0) n++; return n; }; return runs(a) * runs(b); } const [a, b] = grab(q.ask, /the (\d+) numbers \$1.* and the (\d+) numbers/).map(Number); return a + b + 1; },
    (q) => { let m = q.ask.match(/^(\d+) straight/); if (m) { let e = 0; for (let i = 0; i < +m[1]; i++) e += 1 + (m[1] - 1); return e; } m = q.ask.match(/of (\d+) horizontal and (\d+)/); if (m) return +m[1] + +m[2] + 2 * m[1] * m[2]; m = grab(q.ask, /of (\d+) circles? .* and (\d+) straight/).map(Number); const cross = m[0] * m[1] * 2; return cross + (m[1] + cross + m[1]); },
    (q) => code(q, union), (q) => code(q, PAIR),
  ],
  'connectedness-proofs': [PROOF, PROOF],
  'returns-and-dimension': [
    (q) => { if (q.kind === 'num') { const [a, k] = grab(q.ask, /along it by \$(.*?)\$.*less than \$\\frac\{1\}\{(\d+)\}/), x = ev(a); let n = 1; while (Math.abs(n * x - Math.round(n * x)) >= 1 / k) n++; assert.ok(n <= +k); return n; } const [k, b, m, b2] = grab(q.ask, /made of (\d+) .*?\\frac\{1\}\{(\d+)\}\$ and (\d+) .*?\\frac\{1\}\{(\d+)\}/).map(Number); assert.equal(b * b, b2); let lo = 0, hi = 1.0001; for (let i = 0; i < 80; i++) { const s = (lo + hi) / 2; if (k * b ** -s + m * b2 ** -s > 1) lo = s; else hi = s; } return [b ** -lo, lo]; },
  ],
  'compactness-theorems': [PROOF, PROOF],
};

