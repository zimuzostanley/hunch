// The levels of moreb.js, worked out again: paths on curves and surfaces, shooting, sums over sign patterns, quadrature.
import { PROOF, assert, best, ev, grab, range } from './kit.js';
import { agrees, close, lettersOf, solveAll, valueOf, whole } from './kitb.js';
import { judge } from './t17.js';
const near = (q, v, e = 2e-3) => { assert.equal(q.fields.length, v.length); q.fields.forEach((f, i) => close(f.answer, v[i], e, f.label)); return true; };
const one = (s) => (s === '' || s === undefined ? 1 : s === '-' ? -1 : +s), dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0), signed = (s, k) => (s === undefined ? 0 : (s === '-' ? -1 : 1) * one(k));
/** 3 - 2i as [3, -2]. */
const complex = (s) => { const m = s.match(/^(?:(-?\d+) ([+-]) )?(-?\d*)i$/); return m ? [+(m[1] ?? 0), (m[2] === '-' ? -1 : 1) * one(m[3])] : [+s, 0]; };
const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], plus = (...z) => z.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
const line = (s, x) => ev(s.replace(/x_(\d)/g, (_, i) => `(${'abcd'[i - 1]})`), { a: x[0], b: x[1], c: x[2], d: x[3] });

export const more14 = {
  'second-order-on-a-constraint': [
    (q) => { const [G, F] = grab(q.ask, /g\(x, y\) = (.*?)\$ the point.*?f\(x, y\) = (.*?)\$/), g = (x, y) => ev(G, { x, y }), f = (x, y) => ev(F, { x, y }), d = 1e-6, n = [(g(d, 0) - g(-d, 0)) / (2 * d), (g(0, d) - g(0, -d)) / (2 * d)], N = Math.hypot(...n), h = 1e-3, on = (s) => { let x = (-n[1] / N) * s, y = (n[0] / N) * s; for (let i = 0; i < 6; i++) { const e = g(x, y) / (N * N); x -= e * n[0]; y -= e * n[1]; } return f(x, y); }; return agrees(q, (on(h) + on(-h) - 2 * f(0, 0)) / (h * h), 2e-3); },
    (q) => { const [G, F] = grab(q.ask, /g\(x, y, z\) = (.*?)\$ the origin.*?f\(x, y, z\) = (.*?)\$\. For/), s = valueOf(q), h = 1e-5, low = (c) => -best((w) => { const x = h * Math.cos(w), y = h * Math.sin(w); let z = 0; for (let k = 0; k < 8; k++) z -= ev(G, { x, y, z }); return -ev(F, { x, y, z, c }) / (h * h); }, 0, Math.PI, 700).value, d = 0.02 * (1 + Math.abs(s)); assert.ok(low(s + d) > 0, 'no minimum above s'); assert.ok(low(s - d) < 0, 'a minimum below s'); if (q.kind === 'nums') agrees(q, s); return true; },
  ],
};
export const more16 = {
  'completion-of-a-measure': [
    (q) => { const B = [...q.ask.matchAll(/\\\{([\d, ]+)\\\}\$ of measure (\d+)/g)].map((m) => [m[1].split(',').map(Number), +m[2]]), N = Math.max(...B.flatMap((b) => b[0])); let before = 0, after = 0; for (let e = 0; e < 2 ** N; e++) { const part = (b) => b.filter((x) => (e >> (x - 1)) & 1).length, whole = ([b]) => [0, b.length].includes(part(b)); if (B.every(whole)) before++; if (B.every((b) => whole(b) || b[1] === 0)) after++; } return near(q, [before, after], 1e-9); },
    (q, a) => { const k = +grab(q.ask, /A \\cap \[(-?\d+), \\infty\)/)[0]; return a === lettersOf(q, (s) => { if (/rational numbers below|not Lebesgue/.test(s)) return true; if (/rational numbers above/.test(s)) return false; let m = s.replace('−', '-').match(/without the point (-?\d+)/), has; if (m) has = (x) => x !== +m[1]; else { m = s.match(/^\$([[(])(.+), (.+)([\])])\$$/); assert.ok(m, s); const l = /infty/.test(m[2]) ? -Infinity : ev(m[2]), r = /infty/.test(m[3]) ? Infinity : ev(m[3]); has = (x) => (m[1] === '[' ? x >= l : x > l) && (m[4] === ']' ? x <= r : x < r); } return range(15, (i) => k + i).every((n) => new Set([0, 0.01, 0.3, 0.6, 0.99].map((d) => has(n + d))).size === 1); }); },
  ],
};
export const more19 = {
  'lebesgue-points': [
    (q, a) => a === lettersOf(q, judge([/^\$\d+\|x\|\^/, /^\$x\\sin/, /at the points/, /at rational/, /\^\{-2n\}/, /^\$\d+n\$ on/], [/^\$\\sin/, /for \$x > 0/, /2 \\cdot/, /^\$\|x\|\^\{-1/])),
    (q) => { const [e, c] = grab(q.ask, /f\(x\) = (.*?)\$ for.*?f\(0\) = (-?\d+)\$/), k = +e.match(/frac\{(\d)\}/)[1], n = 20000, mean = (g) => range(n, (i) => g(ev(e, { x: k / (((i + 0.5) * 2 * Math.PI) / n + 2 * Math.PI * 50) }))).reduce((s, x) => s + x, 0) / n; return near(q, [mean((y) => y), mean((y) => Math.abs(y - c))], 1e-5); },
  ],
};
/** Mass of p-th powers over pieces [length, value]. */
const mass = (P, p) => P.reduce((s, [l, v]) => s + l * Math.abs(v) ** p, 0);
export const more20 = {
  'schwartz-functions': [
    (q, a) => a === lettersOf(q, judge([/^\$x\^/, /cosh/, /sqrt/, /\\left\(e\^\{?\d*x\}?\\right/, /^\$e\^\{-1\//, /\\cos(?!h)/], [/^\$e\^\{-\d*\|x\|/, /^\$\\frac\{1\}\{\(/, /e\^\{x\^2\}\\right/, /^\$\|x\|/, /^\$e\^\{-\d*x\}\$/, /frac\{\\sin/])),
    (q) => { const e = grab(q.ask, /d?x = \\left\((.*?)\\right\)e/)[0], w = 240, X = range(w + 1, (i) => -6 + (12 * i) / w), h = 12 / w, F = X.map((z) => ev(e.replaceAll('\\xi', 'z'), { z }) * Math.exp(-Math.PI * z * z)), f = X.map((x) => h * dot(F, X.map((z) => Math.cos(2 * Math.PI * x * z)))); return near(q, [h * f.reduce((s, y) => s + y, 0), h * dot(f, X.map((x) => x * x)), f[w / 2]], 1e-4); },
  ],
  'sharp-hardy-constants': [
    (q) => { const [c, p, a] = grab(q.ask, /\\frac\{(\d)\}\{x\}\\int_0\^xf.*?with \$p = (.*?)\$, \$a = (.*?)\$/), s = q.fields[1].answer; close(ev(a) - s * ev(p), -1, 1e-6); return near(q, [c * whole((t) => Math.exp(-(1 - s) * t)), s], 1e-6); },
    (q) => { const [p, k] = grab(q.ask, /with \$p = (.*?)\$ let.*?\\int_0\^1(.*)f\(xu\)/); return near({ fields: [{ answer: q.answer }] }, [whole((t) => ev(k, { u: Math.exp(-t) }) * Math.exp(-t * (1 - 1 / ev(p))))], 1e-5); },
  ],
  'exponents-by-scaling': [
    (q) => { const [n, a, p] = grab(q.ask, /\\mathbb R(?:\^(\d))?\$ let.*?with \$a = (.*?)\$\..*?with \$p = (.*?)\$/), N = +(n ?? 1), r = valueOf(q); assert.ok(r > ev(p)); close(ev(a) - N - N / r, -N / ev(p), 1e-9); return agrees(q, r); },
    (q) => { const [n, p, s, r] = grab(q.ask, /R\^(\d)\$.*?p = (.*?)\$, \$q = (.*?)\$, \$r = (.*?)\$/), h = valueOf(q); assert.ok(h > 0 && h < 1 && ev(p) < +n); close(-n / ev(r), h * (1 - n / ev(p)) - ((1 - h) * n) / ev(s), 1e-9); return agrees(q, h); },
    // Rows of ones of length N against each other: the sides grow like N^(1 + 1/r) and N^(1/p + 1/q). Long ones exist on the line and on the whole numbers, short ones on the line and on the circle.
    (q, a) => { const circle = /period 1/.test(q.ask), whole = /whole numbers/.test(q.ask); return a === lettersOf(q, (s) => { const [p, u, r] = grab(s, /p = (.*?), .*?q = (.*?), .*?r = (.*?)\$/).map((x) => (/infty/.test(x) ? Infinity : ev(x))), d = 1 + 1 / r - 1 / p - 1 / u; assert.ok(p >= 1 && u >= 1 && r >= 1); return (circle || d < 1e-9) && (whole || d > -1e-9); }); },
  ],
  'products-of-weak-limits': [
    (q) => { const [f, g] = grab(q.ask, /f_n\(x\) = (.*?)\$ and \$g_n\(x\) = (.*?)\$\. The/), n = 3, N = 4096; return agrees(q, range(N, (i) => ({ x: ((i + 0.5) * 2 * Math.PI) / N, n })).reduce((s, v) => s + ev(f, v) * ev(g, v), 0) / N, 1e-6); },
    (q) => { const [a, p, s, b, u] = grab(q.ask, /f_n\(x\) = (-?\d*)\\\{(\d*)nx\\\}(?: ([+-]) (\d+))?\$ and \$g_n\(x\) = \\\{(\d*)nx\\\}/), P = one(p), Q = one(u), cut = [...new Set([...range(P + 1, (i) => i / P), ...range(Q + 1, (i) => i / Q)])].sort((x, y) => x - y); let v = 0; for (let i = 1; i < cut.length; i++) { const l = cut[i - 1], h = cut[i] - l; if (h < 1e-12) continue; const g = (x) => (one(a) * (P * x - Math.floor(P * (l + h / 2))) + signed(s, b)) * (Q * x - Math.floor(Q * (l + h / 2))); v += (h / 6) * (g(l) + 4 * g(l + h / 2) + g(l + h)); } return agrees(q, v, 1e-6); },
  ],
  'mass-lost-in-the-limit': [
    (q) => { const [c, L, b, p, d, m, e, w, on] = grab(q.ask, /f = (-?\d+)\$ on \$\(0, (\d)\).*?of \$(-?\d*)n\^\{1\/(\d)\}\$ on.*?of \$(-?\d+)\$ on \$\(n, n \+ (\d)\)\$, and of \$(-?\d*)n\^\{(-?1\/\d+)\}\$ on \$\(0, (.*?)\)\$/), n = 1e64, E = one(e) * n ** eval2(w), B = one(b) * n ** (1 / p), flat = on === 'n', run = (C) => mass([[1 / n, C + B + E], [+L, C + (flat ? E : 0)], [flat ? n : 0, E], [+m, +d]], p); return near(q, [run(+c), run(0)], 1e-6); },
    (q) => { const [c, s, w, b, p, L] = grab(q.ask, /f_n\(x\) = (-?\d+) ([+-]) (\d*)s_n.*?add \$(-?\d*)n\^\{1\/(\d)\}\$.*?L\^\d\(0, (\d)\)/), n = 1e64, W = signed(s, w), B = one(b) * n ** (1 / p), run = (C) => mass([[1 / n, C + W + B], [L / 2, C + W], [L / 2, C - W]], p), all = run(+c), rest = run(0); return near(q, [all, rest, all - rest - mass([[+L, +c]], p)], 1e-6); },
  ],
};
const eval2 = (s) => { const [a, b] = s.split('/').map(Number); return a / b; };
export const more21 = {
  'polarisation': [
    (q) => { const [A, B, X] = grab(q.ask, /= (\d+)\$, \$\\\|x - y\\\|\^2 = (\d+)\$ and \$\\\|x\\\|\^2 = (\d+)/).map(Number), [i, Y] = q.fields.map((f) => f.answer); assert.ok(i * i <= X * Y); return X + Y + 2 * i === A && X + Y - 2 * i === B; },
    // With x = u e_1 + ..., in the plane spanned by the two: |x + wy|^2 = |x|^2 + |y|^2 + 2 Re(conj(w) <x, y>).
    (q) => { const [a, b] = q.fields.map((f) => f.answer), S = [...q.ask.matchAll(/\|x ([+-]) (i?)y\\\|\^2 = (\d+)/g)].map((m) => { const w = m[1] === '-' ? -1 : 1; return +m[3] - 2 * w * (m[2] ? b : a); }); assert.equal(S.length, 3); return S[0] === S[1] && S[1] === S[2] && S[0] >= 2 * Math.hypot(a, b); },
    (q) => { const [qx, qy, S, R] = grab(q.ask, /q\(x\) = (.*?)\$, \$q\(y\) = (.*?)\$, \$q\(x \+ y\) = (.*?)\$ and \$q\(x \+ iy\) = (.*?)\$/).map(complex), u = q.fields.map((f) => f.answer), v = plus(S, times([-1, 0], plus(qx, qy, u))), form = (z) => { const T = [[qx, v], [u, qy]], w = T.map((r) => plus(times(r[0], z[0]), times(r[1], z[1]))); return plus(...w.map((y, i) => times(y, [z[i][0], -z[i][1]]))); }; assert.deepEqual(form([[1, 0], [1, 0]]), S); assert.deepEqual(form([[1, 0], [0, 1]]).map((x) => x + 0), R); return true; },
  ],
  'greens-functions-with-potential': [
    (q) => { const [s, k, L, x, y] = grab(q.ask, /-u'' ([+-]) (.*?)u = f\$ on \$\(0, (\d)\)\$.*?Find \$G\((.*?), (.*?)\)\$ to/), K = (s === '-' ? -1 : 1) * (k ? ev(k) : 1), f = (_, u) => [u[1], K * u[0]], run = (jump) => { const go = (a) => { const m = solveAll(f, [0, a], 0, +y); return solveAll(f, [m[0], m[1] - jump], +y, +L)[0]; }, z = go(0), o = go(1); return -z / (o - z); }, a = run(1), v = +x <= +y ? solveAll(f, [0, a], 0, +x)[0] : (() => { const m = solveAll(f, [0, a], 0, +y); return solveAll(f, [m[0], m[1] - 1], +y, +x)[0]; })(); return near({ fields: [{ answer: q.answer }] }, [v], 1e-6); },
    (q) => { const [w, e, L, d] = grab(q.ask, /-u'' - (.*?)u = (.*?) \+ c\$ on \$\(0, (\d)\)\$.*?and \$(u'?)\(/), W = ev(w), end = solveAll((x, u) => [u[1], -W * u[0] - ev(e, { x }) - q.answer], [0, 0], 0, +L, 4000); close(end[d === 'u' ? 0 : 1], 0, 1e-5, 'end'); return true; },
  ],
  'sharp-stability-constants': [
    (q) => { const e = grab(q.ask, /a\(x, y\) = (.*?)\$\. Find/)[0], a = (x, y) => ev(e.replace(/x_(\d)y_(\d)/g, (_, i, j) => `(${(x[i - 1] * y[j - 1]).toFixed(14)})`)), unit = (s) => [Math.cos(s), Math.sin(s)]; return near(q, [-best((s) => -a(unit(s), unit(s)), 0, 3.2, 700).value, 1 / -best((s) => -Math.hypot(a(unit(s), [1, 0]), a(unit(s), [0, 1])), 0, 3.2, 700).value], 1e-6); },
    (q) => { const [al, b, s, m] = grab(q.ask, /\\int_0\^\{2\\pi\}(\d*)u'\\bar v' \+ (\d*)u'\\bar v(?: ([+-]) (\d*)u\\bar v)?\$/), A = one(al), B = one(b), M = signed(s, m), S = range(4000, (i) => i + 1).map((n) => { const z = 1 + n * n; return [(A * n * n + M) / z, Math.hypot(A * n * n + M, B * n) / z]; }); return near(q, [Math.min(...S.map((z) => z[0])), 1 / Math.min(...S.map((z) => z[1]))], 1e-5); },
  ],
};
export const more22 = {
  'closed-graph-at-work-proofs': [PROOF, PROOF],
  'nearest-points-in-banach-spaces': [
    (q) => { const [N, h, c, y] = grab(q.ask, /norm \$(.*?)\$\. Let \$H\$ be the set \$(.*?) = (-?\d+)\$ and \$y = \((.*?)\)/), Y = y.split(',').map(Number), gap = c - line(h, Y), corners = /max/.test(N) ? range(16, (i) => range(4, (j) => ((i >> j) & 1 ? 1 : -1))) : range(8, (i) => range(4, (j) => (j === i >> 1 ? (i & 1 ? 1 : -1) : 0))), size = (x) => (/max/.test(N) ? Math.max(...x.map(Math.abs)) : x.reduce((s, z) => s + Math.abs(z), 0)), top = Math.max(...corners.map((x) => line(h, x))), d = Math.abs(gap) / top, near0 = corners.filter((x) => line(h, x) === top); return near(q, [d, d * Math.max(...near0.flatMap((x) => near0.map((z) => size(x.map((t, i) => t - z[i])))))], 1e-6); },
    (q, a) => { const none = [/c_0\$: \$\\sum/, /ell\^1.*frac\{n\}\{n/, /- \\int/, /L\^1.*xf/, /f\(0\) = 0/], single = [/ell\^\\infty/, /ell\^1.*frac\{x_n\}/, /C\[0, 1\]\$: \$\\int_0\^1f = \d+\$$/, /ell\^2/, /L\^\\infty/], many = [/ell\^1\$: \$\\sum x_n/, /f\(0\) - f/, /L\^1\(0, 1\)\$: \$\\int_0\^1f/, /c_0\$: \$\d*x_1/]; return a === lettersOf(q, /several/.test(q.ask) ? judge(many, [...none, ...single]) : judge(none, [...many, ...single])); },
  ],
  'spaces-not-seen-before': [
    (q, a) => a === lettersOf(q, judge([/\\sup\|f'\|/, /^the sequences/, /of degree at most/, /plus the smallest/, /to 0\$ for/, /^the \$f \\in L\^2\(\d/, /^\$\(0, 1\]/, /x\^3/], [/^\$C\[\d+, \d+\]\$ with \$\\int/, /^\$C\^1\[\d+, \d+\]\$ with \$\\sup\|f\|\$$/, /xf\(x\)/, /^the finite/, /^all polynomials/, /with \$\\sup\|f\|\$$(?<=some \$L\$, with \$\\sup\|f\|\$)/, /are 0 outside/, /\\cap/, /^\$\(0, 1\)/, /arctan/, /e\^x/])),
    (q, a) => a === lettersOf(q, judge([/f\(x\) - f\(y\)/, /\\int_0\^1g\^2/, /\\le \\frac\{\d+\}\{n\}\$/, /\\sum n\|/, /by at most/, /^in \$L\^\d\(0, 1\)\$: the functions \$x\^n/, /^in \$L\^1\(0, \d+\)/, /with \$\|f\| \\le \d+\$$(?<=increasing \$f\$ with \$\|f\| \\le \d+\$)/, /of degree at most/], [/\\sin/, /\\int_0\^1\|g\|/, /sqrt n/, /all shifts/, /^in \$C\[0, 1\]\$: the functions \$x\^n/, /^in \$L\^\\infty/, /increasing \$f\$ with \$\\int/, /all polynomials/])),
  ],
  'new-spaces-proofs': [PROOF, PROOF],
};
