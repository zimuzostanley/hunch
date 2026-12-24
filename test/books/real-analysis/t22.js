// Chapter 22, worked out again: norms by search, extensions by convex minimisation, sums and integrals by adding up.
import { PROOF, area, assert, best, ev, grab, range } from './kit.js';
import { agrees, close, lettersOf, valueOf, whole } from './kitb.js';
import { judge } from './t17.js';
import { gauss, solve } from './t21.js';
const near = (q, v, e = 2e-3) => { assert.equal(q.fields.length, v.length); q.fields.forEach((f, i) => close(f.answer, v[i], e, f.label)); return true; };
const list = (s) => s.split(',').map(Number), dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0), one = (s) => (s === '' || s === undefined ? 1 : s === '-' ? -1 : +s), signed = (s, k) => (s === '-' ? -1 : 1) * one(k);
const add = (n, f, from = 1) => { let s = 0; for (let i = n; i >= from; i--) s += f(i); return s; };
/** An expression in x_1, x_2, ... at a point. */
const at = (s, x) => ev(s.replace(/x_(\d)/g, (_, i) => `(${'abcd'[i - 1]})`), { a: x[0], b: x[1], c: x[2], d: x[3] }), atXY = (s, z) => ev(s, { x: z[0], y: z[1] });
/** Smallest value of a convex function, by cutting the interval in three. */
const low = (f, a, b, n = 90) => { for (let i = 0; i < n; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (f(u) <= f(v)) b = v; else a = u; } return f((a + b) / 2); };
/** Smallest and largest value at v of extensions F <= N of f(w) = c. */
const ends = (N, w, c, v, R = 400) => { const top = (u) => low((s) => N(w.map((x, i) => s * x + u[i])) - s * c, -R, R); return [-top(v.map((x) => -x)), top(v)]; };
/** Letters from a table [pattern, one 0 or 1 for each question that can be asked]. Exactly one row must fit. */
const bits = (q, T, p) => lettersOf(q, (s) => { const hit = T.filter(([re]) => re.test(s)); assert.equal(hit.length, 1, s); return hit[0][1][p] === '1'; });
const lowest = (n, d) => { let [a, b] = [Math.abs(n), d]; while (b) [a, b] = [b, a % b]; assert.ok(Number.isInteger(n) && d > 0 && a === 1, `${n}/${d}`); return n / d; };
const complex = (s) => { const m = s.match(/^(?:(-?\d+) ([+-]) )?(-?\d*)i$/); return m ? [+(m[1] ?? 0), (m[2] === '-' ? -1 : 1) * one(m[3])] : [ev(s), 0]; };
const divides = (x, y) => y % x === 0;
/** The largest value of (x - a) / d on [a, b] must be 1: only then do the powers have a limit with a jump. */
const jumps = (s, ask) => { const [a, b] = grab(ask, /\$\[(\d+), (\d+)\]\$/).map(Number), m = s.match(/^\$f_n\(x\) = (?:\\left)?\((?:\\frac\{x - (\d+)\}\{(\d+)\}\\right|x - (\d+))\)\^n\$$/); return !!m && +(m[1] ?? m[3]) === a && +(m[2] ?? 1) === b - a; };
const says = (re) => (s) => re.test(s);
const BROKEN = [[/all \$f_n\$ are continuous/, /convergence is uniform/, jumps], [/to 0\$ at each point/, /integrable bound/, /f_n = n\$ on \$\((\d+), \1 \+ \\frac1n\)/], [/uniformly continuous/, /finite limit/, /f\(x\) = \\frac\{1\}\{x - /], [/almost everywhere/, /absolutely/, /^Cantor/], [/convergent part/, /finite dimension/, /= \d+e_n\$ in/], [/are differentiable, then/, /sum f_n'/, /sin n\^2x\}\{n\^2\}/], [/then the norms/, /X\$ is complete/, /= \d+nx_n\$ on the finite/], [/fixed point/, /\\frac12\|x - y\|/, /= x \+ \\frac1x/], [/iterated/, /integrable over/, /\{\(x\^2 \+ y\^2\)\^2\}/], [/closed subsets/, /_1\$ is bounded/, /= \[\d+n, \\infty\)/], [/injective/, /- I\\\| \\le \\frac12/, /cos y/], [/measurable subsets/, /_1\) < \\infty/, /= \[\d+n, \\infty\)/], [/a_nx\^n/, /na_n/, /\(-1\)\^n/], [/linear map/, /finite dimension/, /= f'\(\d+\)\$.*\\sup\|f\|\$$/]];
const repaired = (k) => (q, a) => { const hit = BROKEN.filter((x) => x[0].test(q.ask)); assert.equal(hit.length, 1, q.ask); const fits = typeof hit[0][k] === 'function' ? hit[0][k] : says(hit[0][k]); return fits(a, q.ask) && q.options.filter((o) => fits(o, q.ask)).length === 1; };
import { more22 } from './thardb.js';

export default {
  ...more22,
  'functionals-on-sequences': [
    (q) => { const e = grab(q.ask, /\\infty(.*?)x_k\$/)[0], a = (k) => Math.abs(ev(e, { k })); if (/\\ell\^1/.test(q.ask)) return agrees(q, Math.max(...range(200, (i) => a(i + 1)), a(1e10)), 1e-6); return agrees(q, /c_0/.test(q.ask) ? add(500, a) : add(500, (k) => a(k) ** 2), 1e-9); },
    (q, a) => a === lettersOf(q, judge([/\^\{-n\}x_n\$ on \$\\ell\^\\infty/, /^\$f\(x\) = \\sum_n\\frac\{\d+\}\{n\}x_n/, /^\$F\(f\) = \\int_0\^\{1\/\d\}f\$/, /f\(0\) -/, /L\^\\infty/], [/on \$c_0/, /\(1 - /, /f - \\int/, /L\^1/, /\\lim/])),
    (q, a) => a === lettersOf(q, judge([/^\$C\[0, \d\]\$ with \$\\sup\|f\|\$$/, /of degree at most/, /sup\|f'\|/, /tend to 0/, /bounded continuous/, /with \$f\(1\)/, /e\^\{/], [/\\int/, /^the polynomials on/, /^\$C\^1\[0, \d\]\$ with \$\\sup\|f\|\$$/, /^the finite/, /ell\^1/, /outside some/, /xf\(x\)/])),
    (q, a) => a === lettersOf(q, judge([/from \$C\^1/, /to f\(\\frac.*sup/, /\\int_0.*\\int\|f\|/, /\\sum x_n\$ on.*sum\|/, /x\^\d\)/, /at most/, /\\frac\{\d+x_n\}/, /\{n\^\d\}/], [/on the polynomials, /, /to f\(\\frac.*int/, /\\sum x_n\$ on.*sup/, /in \$\\ell\^2/, /on the polynomials with/, /\\frac\{x_n\}\{n\}\$/])),
  ],
  'complete-space-proofs': [PROOF, PROOF],
  'norms-in-finite-dimension': [
    (q) => { const [f, g] = grab(q.ask, /\\max\(\|(.*?)\|, \|(.*?)\|\)\$/), N = (x) => Math.max(Math.abs(at(f, x)), Math.abs(at(g, x))), sides = [(s) => N([1, s]), (s) => N([s, 1])], [n, d, b] = q.fields.map((z) => z.answer); close(lowest(n, d), Math.min(...sides.map((h) => low(h, -1, 1))), 1e-9); close(b, Math.max(...sides.flatMap((h) => [h(1), h(-1), h(0)])), 1e-9); return true; },
    (q, a) => a === lettersOf(q, judge([/of degree at most/, /\|f\(x\) - f\(y\)\|/, /ell\^2\$ with \$\|x_n\|/, /ell\^\\infty/, /n\^2x_n/, /in the span/, /^\$0\$/], [/^the closed unit ball of \$C/, /closed ball of radius/, /c_0/, /x_1 = /, /^the unit vectors/])),
    (q) => { const u = grab(q.ask, /u\(x\) = (.*?)\$/)[0], k = +grab(q.ask, /1 - \\frac\{1\}\{(\d+)\}/)[0], f = (x) => ev(u, { x }), d = low((c) => Math.max(best((x) => f(x) - c, 0, 1, 200).value, best((x) => c - f(x), 0, 1, 200).value), -60, 60, 40); return near(q, [d, d / (1 - 1 / k)], 1e-4); },
  ],
  'dimension-proofs': [PROOF, PROOF],
  'quotients-and-inverses': [
    (q) => { const [f, x] = grab(q.ask, /subspace \$(.*?) = 0\$ and \$x = \((.*?)\)/), X = list(x), n = X.length, l = range(n, (i) => at(f, range(n, (j) => +(i === j)))), N = /\\max/.test(q.ask) ? (v) => Math.max(...v.map(Math.abs)) : /\\sum\|/.test(q.ask) ? (v) => v.reduce((s, z) => s + Math.abs(z), 0) : (v) => Math.hypot(...v), away = (d) => N(d) * Math.abs(dot(l, X) / dot(l, d)), special = [l, l.map(Math.sign), ...range(n, (i) => range(n, (j) => +(i === j)))], v = Math.min(...special.map(away)); for (let i = 1; i < 300; i++) assert.ok(away(range(n, (j) => Math.sin(i * (j + 1.3) ** 2))) > v - 1e-9); return agrees(q, /square of the norm/.test(q.ask) ? v * v : v, 1e-9); },
    (q) => { const v = list(grab(q.ask, /runs through \$(.*?)\$/)[0]), far = (c) => Math.max(...v.map((x) => Math.abs(x - c))); return near(q, [far(0), Math.min(...range(49, (i) => far(i / 2 - 12)))], 1e-9); },
    (q) => { const m = q.ask.match(/Ax = \((.*?), (.*?)\)\$/); if (m) return agrees(q, Math.min(...[1, -1].map((s) => Math.min(...range(4001, (i) => { const x = [i / 4000, s * (1 - i / 4000)]; return Math.abs(at(m[1], x)) + Math.abs(at(m[2], x)); }), low((z) => Math.abs(at(m[1], [z, s * (1 - z)])) + Math.abs(at(m[2], [z, s * (1 - z)])), 0, 1)))), 1e-9); const [L, g] = grab(q.ask, /C\[0, (\d)\].*?\\left\((.*?)\\right\)f\(x\)/); return agrees(q, Math.min(...range(2001, (i) => Math.abs(ev(g, { x: (L * i) / 2000 })))), 1e-9); },
    (q, a) => { const m = q.ask.match(/by \$\\frac\{(\d+)\}\{n\}\$/); if (m) return a === lettersOf(q, (s) => { if (/i/.test(s)) return false; const l = ev(s.replace(/\$/g, '')); return l === 0 || (l > 0 && Math.abs(m[1] / l - Math.round(m[1] / l)) < 1e-9); }); const c = +grab(q.ask, /= (?:\(0, )?(\d+)x_/)[0], both = /mathbb Z\)/.test(q.ask); return a === lettersOf(q, (s) => { const z = Math.hypot(...complex(s.replace(/\$/g, ''))); return both ? Math.abs(z - c) < 1e-12 : z <= c; }); },
  ],
  'quotient-and-spectrum-proofs': [PROOF, PROOF],
  'maximal-and-greatest': [
    (q) => { const S = list(grab(q.ask, /\\\{(.*?)\\\}/)[0]), up = (x) => S.filter((y) => y !== x && divides(x, y)), long = (x) => 1 + Math.max(0, ...up(x).map(long)); return [S.filter((x) => !up(x).length).length, S.filter((x) => !S.some((y) => y !== x && divides(y, x))).length, Math.max(...S.map(long))]; },
    (q) => { const [N, u, v] = grab(q.ask, /divisors of (\d+).*?\\\{(\d+), (\d+)\\\}/).map(Number), D = range(N, (i) => i + 1).filter((x) => divides(x, N)), next = (x) => D.filter((y) => y > x && divides(x, y) && !D.some((z) => z > x && z < y && divides(x, z) && divides(z, y))), memo = {}, paths = (x) => (x === N ? 1 : (memo[x] ??= next(x).reduce((s, y) => s + paths(y), 0))); return [D.filter((x) => divides(u, x) && divides(v, x)).length, paths(1)]; },
    (q, a) => a === bits(q, [[/^the finite subsets/, '000'], [/^all subsets of \$\\\{1/, '111'], [/with at most \d+ elements/, '011'], [/^the countable/, '000'], [/except \$\\mathbb N/, '010'], [/^the numbers in \$\(0, \d+\)/, '000'], [/\(0, \d+\]/, '111'], [/^the numbers 2 to/, '011'], [/positive integers/, '000'], [/integers \$0, 1/, '111'], [/linearly independent/, '011'], [/subgroups of \$\\mathbb Q/, '000'], [/subgroups of \$\\mathbb Z/, '011'], [/^the finite words/, '000'], [/^the finite and/, '011'], [/^the words with/, '011']], /greatest/.test(q.ask) ? 0 : /maximal/.test(q.ask) ? 1 : 2),
  ],
  'steps-of-zorn': [
    (q, a) => a === lettersOf(q, judge([/linearly independent/, /^the ideals/, /with at most \d+ elements/, /distance less/, /^the open/, /convex/, /is at most \d+$/, /can be compared/, /no value twice/, /mathbb R\$ that do not contain/], [/^the finite subsets/, /subgroups/, /^the bounded/, /^the countable/, /^the closed/, /is finite$/, /finite dimension/, /that are bounded/])),
    (q, a) => { const s = q.show.table.rows.map((x) => x[1]).join(' '), gone = [[/one of them\./, /not empty/], [/nonempty chain/, /every chain/], [/there is a maximal/, /element exists/], [/nothing is missing/, /full solution/]].filter(([re]) => !re.test(s)); assert.equal(gone.length, 1); return gone[0][1].test(a); },
  ],
  'zorn-proofs': [PROOF, PROOF],
  'extend-a-functional': [
    (q) => { const [N, w, c, v] = grab(q.ask, /\\\|\(x, y\)\\\| = (.*?)\$\. On.*?w = \((.*?)\)\$ let \$f\(w\) = (-?\d+)\$.*?v = \((.*?)\)/); return near(q, ends((z) => atXY(N, z), list(w), +c, list(v))); },
    (q) => { const [w, c, v] = grab(q.ask, /w = \((.*?)\)\$ let \$f\(w\) = (\d+)\$.*?v = \((.*?)\)/), N = /\\max/.test(q.ask) ? (z) => Math.max(...z.map(Math.abs)) : (z) => z.reduce((s, x) => s + Math.abs(x), 0), k = c / N(list(w)); return near(q, ends((z) => k * N(z), list(w), +c, list(v), 60), 1e-6); },
    (q) => { const [F, w, c, v] = grab(q.ask, /largest of (.*?)\. On.*?w = \((.*?)\)\$ let \$f\(w\) = (\d+)\$.*?v = \((.*?)\)/), ls = [...F.matchAll(/\|(.*?)\|/g)].map((m) => range(3, (i) => at(m[1], range(3, (j) => +(i === j))))); return near(q, ends((z) => Math.max(...ls.map((l) => Math.abs(dot(l, z)))), list(w), +c, list(v))); },
    (q) => { const [n, w, w2, c, c2, v] = grab(q.ask, /\\\|x\\\| = (.*?)\$\. On.*?w = \((.*?)\)\$ and \$w' = \((.*?)\)\$.*?f\(w\) = (-?\d+)\$, \$f\(w'\) = (-?\d+)\$.*?v = \((.*?)\)/), a = [...n.matchAll(/(\d*)\|x/g)].map((m) => one(m[1])), [W, U, V] = [w, w2, v].map(list), top = (s) => low((x) => low((y) => a.reduce((z, k, i) => z + k * Math.abs(x * W[i] + y * U[i] + s * V[i]), 0) - x * c - y * c2, -60, 60, 60), -60, 60, 60); return near(q, [-top(-1), top(1)]); },
  ],
  'hahn-banach-proofs': [PROOF, PROOF],
  'norming-and-separating': [
    (q) => { const [n, v] = grab(q.ask, /\\\|x\\\| = (.*?)\$ and \$v = \((.*?)\)/), N = (x) => at(n, x), F = q.fields.map((f) => f.answer), V = list(v); close(dot(F, V), N(V), 1e-8); for (let i = 1; i < 400; i++) { const x = range(3, (j) => Math.sin(i * (j + 1.3) ** 2)); assert.ok(dot(F, x) <= N(x) + 1e-9); } return true; },
    (q, a) => a === lettersOf(q, judge([/^\$\\ell\^\{?(\\frac|[2-9])/, /^\$L\^\{?(\\frac|[2-9])/, /mathbb R/, /degree at most/, /Hilbert/], [/^\$\\ell\^1\$/, /^\$c_0/, /^\$C\[/, /^\$L\^1\(/, /^the finite/, /infty/])),
    (q) => { const [A, B, l] = grab(q.ask, /\$A\$ has the corners (.*?), the (?:triangle|solid) \$B\$ has the corners (.*?)\. The (?:line|plane) \$(.*?) = c/), f = (s) => [...s.matchAll(/\((.*?)\)/g)].map((m) => at(l, list(m[1]))), lo = Math.max(...f(A)), hi = Math.min(...f(B)); assert.ok(lo < hi); return [lo, hi]; },
    (q) => { const C = [...grab(q.ask, /with (.*?)\. It is open/)[0].matchAll(/\$([^$]*?) < (\d+)\$/g)].map((m) => [m[1], +m[2]]), z = list(grab(q.ask, /z = \((.*?)\)/)[0]), g = (u) => { let [a, b] = [0, 1e4]; for (let i = 0; i < 80; i++) { const s = (a + b) / 2; if (C.every(([l, k]) => atXY(l, u.map((x) => x / s)) < k)) b = s; else a = s; } return b; }; return near(q, [g(z), g(z.map((x) => -x))], 1e-8); },
  ],
  'separation-proofs': [PROOF, PROOF],
  'bounded-at-each-point': [
    (q, a) => a === bits(q, [[/nx_n\$ on \$\\ell\^1/, '00'], [/nx_n\$ on the finite/, '10'], [/x_n\)\$ on \$\\ell\^1/, '11'], [/x_n\)\$ on \$c_0/, '00'], [/x_n\)\$ on the finite/, '10'], [/\}f\$ on \$C/, '11'], [/\}f\$ on \$L\^1/, '00'], [/sqrt/, '11'], [/f\(0\)\)\$ on \$C\[/, '00'], [/sup\|f\| \+/, '11'], [/C\^1\[0, 1\]\$ with \$\\sup\|f\|\$/, '10'], [/\\cos/, '11']], /the values/.test(q.ask) ? 0 : 1),
    (q) => { const e = grab(q.ask, /\^n\((.*?)\)x_k/)[0], x = grab(q.ask, /for \$x_k = (.*?)\$ with/)[0], n = +q.fields[0].label.match(/\d+/)[0], A = range(n, (i) => ev(e, { k: i + 1 })); return near(q, [/ell\^1/.test(q.ask) ? Math.max(...A.map(Math.abs)) : A.reduce((s, y) => s + Math.abs(y), 0), dot(A, range(n, (i) => ev(x, { k: i + 1 })))], 1e-9); },
    (q) => { const [s, n, m] = grab(q.ask, /n\\left\((.*)\\right\)\$ for large.*?n = (\d+)\$.*?x\^(\d)\$/), P = [...s.matchAll(/([+-]?) ?(\d*)f(?:\\left)?\((.*?)(?:\\right)?\)(?= [+-]|$)/g)].map((z) => [signed(z[1], z[2]), z[3]]), N = 1e6; assert.equal(P.length, 3); assert.equal(new Set(P.map((z) => ev(z[1], { n: +n }))).size, 3); return near(q, [n * P.reduce((t, z) => t + Math.abs(z[0]), 0), N * P.reduce((t, z) => t + z[0] * ev(z[1], { n: N }) ** m, 0)], 1e-3); },
  ],
  'uniform-boundedness-proofs': [PROOF, PROOF],
  'rules-and-partial-sums': [
    (q) => { const x = [...grab(q.ask, /Q\(f\) = (.*?)\$/)[0].matchAll(/f\((.*?)\)/g)].map((m) => ev(m[1])), w = solve(range(3, (j) => x.map((z) => z ** j)), [1, 1 / 2, 1 / 3]).x; return near(q, [w[0], w.reduce((s, z) => s + Math.abs(z), 0)], 1e-7); },
    (q) => { const [L, g, f] = grab(q.ask, /\\int_0\^\{?(\d)\}?f\(x\)\\left\((.*?)\\right\)dx\$.*?for \$f\(x\) = (.*?)\$/), G = (x) => ev(g, { x }); return near(q, [area((x) => Math.abs(G(x)), 0, +L, 4000) / L, area((x) => G(x) * ev(f, { x }), 0, +L, 400) / L], 1e-4); },
    (q, a) => a === lettersOf(q, judge([/^the trapezium rule with/, /Simpson/, /Gauss/, /plus \$\d+\\left\(f\(0\) - 2/, /^the average/, /plus \$\\frac\{\d+\}\{n\}/], [/exact for degree \$n\$/, /plus \$\d+n/, /\\sqrt n/])),
  ],
  'divergence-proofs': [PROOF, PROOF],
  'inverse-and-hypotheses': [
    (q) => { const e = grab(q.ask, /\\left\((.*?)\\right\)x_k/)[0], A = [...range(600, (i) => i + 1), 1e10].map((k) => Math.abs(ev(e, { k }))); return near(q, [Math.max(...A), 1 / Math.min(...A)], 1e-6); },
    (q, a) => a === lettersOf(q, judge([/at most \d+/, /e\^\{-/, /1 \+ \\frac/, /\|f\(0\)\| \+ \\sup\|f'\|\$ and/], [/^\$C\[0, \d\]\$: \$\\\|f\\\| = \\int/, /= \\sup\|f\|\$ and/, /= \\sup\|x_n\|/, /\\frac\{\|x_n\|\}\{n\}/, /\|x\^\d/, /\\int\|f'\|/, /L\^2/])),
    (q, a) => { const hit = [[/= \d*xf\(x\)/, /not onto/], [/\(x \+ \d+\)f/, /nothing/], [/\\frac\{\d+\}\{n\}x_n/, /not onto/], [/1 \+ \\frac/, /nothing/], [/Tx = \(0/, /not onto/], [/Y = C\^1/, /Y\$ is not complete/], [/sup\|F\|/, /Y\$ is not complete/], [/sup\|F'\|/, /nothing/], [/\\int\|f\|/, /Y\$ is not complete/], [/X = Y = C.*\\int_0\^x/, /not onto/], [/unbounded/, /X\$ is not complete/]].filter(([re]) => re.test(q.ask)); assert.equal(hit.length, 1, q.ask); return hit[0][1].test(a); },
    (q, a) => a === lettersOf(q, judge([/^\$Tf = \d+f'\$/, /for all \$x\$ with/, /int_0\^x/, /xf\(x\)\$ in/, /with \$f\(0\) = 0/], [/^\$Tf = f\(0\)/, /nx_n\$ in.*finite/, /^\$Tp/, /C\^2/, /sum x_n/])),
  ],
  'open-mapping-proofs': [PROOF, PROOF],
  'duals-and-weak-limits': [
    (q) => { const [T, y] = grab(q.ask, /\(Tx\)_n = (.*?)\$ for.*?y_n = (.*?)\$ for/), t = (n, k) => ev(T.replace(/x_(?:n|\{(n(?: \+ \d)?)\})/g, (_, i) => `(${+(ev(i ?? 'n', { n }) === k)})`)), j = +q.fields[1].label.match(/\d+/)[0], near3 = (k) => range(3, (i) => k - 2 + i).filter((n) => n > 0); return [Math.max(...range(8, (k) => near3(k + 1).reduce((s, n) => s + Math.abs(t(n, k + 1)), 0))), near3(j).reduce((s, n) => s + ev(y, { n }) * t(n, j), 0)]; },
    (q) => { const [L, sg, c, r, a, b] = grab(q.ask, /f\(x\) = (-?\d*)\\lim x_n ([+-]) (\d*)\\sum_\{n = 1\}\^\\infty(.*?)x_n\$.*?x = \((-?\d+), (-?\d+),/), k = signed(sg, c), l = one(L), w = (n) => k * ev(r, { n }); return near(q, [Math.abs(l) + add(500, (n) => Math.abs(w(n))), l * b + add(500, (n) => w(n) * (n === 1 ? a : b))], 1e-8); },
    (q, a) => a === lettersOf(q, judge([/^\$\d+e_n\$ in \$\\ell\^[2-9]/, /^\$\d+e_n\$ in \$c_0/, /\\frac\{\d+\}\{\\sqrt n\}/, /^\$\\sqrt n\$/, /\\sin \d/, /^\$\d+\(e_n.*c_0/, /^\$\d+nxe/], [/^\$\d+e_n\$ in \$\\ell\^1/, /ne_n/, /^\$\\frac1n/, /^\$e_1/, /^\$n\$ on/, /\\sin\^2/, /^\$\d+\(e_n.*ell/, /^\$n\^2xe/])),
    (q) => { const [p, v, s, a, z, b] = grab(q.ask, /In \$(?:c_0|\\ell\^(\d))\$ let \$x_n = \((.*?), 0, 0, \\dots\) ([+-]) (\d*)e_n ([+-]) (\d*)e_/), x = [...list(v), signed(s, a), signed(z, b)], N = (u) => (p ? u.reduce((t, y) => t + Math.abs(y) ** p, 0) ** (1 / p) : Math.max(...u.map(Math.abs))); return near(q, [N(list(v)), N(x)], 1e-9); },
  ],
  'dual-space-proofs': [PROOF, PROOF],
  'banach-spaces-hard': [
    (q) => { const [e, u] = grab(q.ask, /x_n = u_n ([+-] .*?)\$, where \$u_n\$ runs through \$(.*?)\$/), U = list(u), n0 = 2520 * 400000, m = 2520; return agrees(q, range(m, (i) => U[(n0 + i) % U.length] + ev(`0 ${e}`, { n: n0 + i })).reduce((s, x) => s + x, 0) / m, 1e-5); },
    (q) => { const [P, s1, b, s2, c] = grab(q.ask, /T = (-?\d+) ([+-]) (\d*)S ([+-]) (\d*)S\^2/), B = signed(s1, b), C = signed(s2, c), A = +P, size = (t) => Math.hypot(A + B * Math.cos(t) + C * Math.cos(2 * t), B * Math.sin(t) + C * Math.sin(2 * t)); const turns = range(721, (i) => (i * Math.PI) / 360).map((t) => Math.atan2(B * Math.sin(t) + C * Math.sin(2 * t), A + B * Math.cos(t) + C * Math.cos(2 * t))); let w = 0; for (let i = 1; i < 721; i++) { let d = turns[i] - turns[i - 1]; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; w += d; } close(w, 0, 1e-6, 'zeros inside'); return near(q, [best(size, 0, 6.3).value, -best((t) => -size(t), 0, 6.3).value], 1e-6); },
    (q) => { const [u, F, L] = grab(q.ask, /u = (.*?)\$.*?functions \$(.*?)\$ in \$C\[0, (\d)\]/), fs = F.split(', ').map((s) => (x) => ev(s, { u: ev(u, { x }) })), S = fs.map((f) => area((x) => f(x) ** 2, 0, +L, 200)); for (let i = 1; i < fs.length; i++) close(area((x) => fs[i](x) * fs[i - 1](x), 0, +L, 200), 0, 1e-9); const [n, d, k] = q.fields.map((f) => f.answer); assert.equal(k, fs.length); close(lowest(n, d), best((x) => fs.reduce((s, f, i) => s + f(x) ** 2 / S[i], 0), 0, +L, 1000).value, 1e-6); return true; },
  ],
  'banach-hard-proofs': [PROOF, PROOF],
  'limit-or-error': [
    (q) => { const e = grab(q.ask, /f_n\(x\) = (.*?)\$\. Find/)[0], n = 1e9, f = (x) => ev(e, { x, n }); return near(q, [whole(f, 0, Infinity, 900), whole((x) => (x > 1e-5 && x < 1e5 ? f(x) : 0), 0, Infinity, 900)], 4e-3); },
    (q, a) => a === lettersOf(q, judge([/\\sin\(x\/n\)/, /nx\(1 - x\)/, /\\left\(1 \+/, /1\/n - 1/, /frac\{x\^n\}/, /\\sqrt n/], [/n\^2x\(1/, /on \$\(0, n\)/, /1 \+ n\^2x/, /\(n, n \+ 1\)/])),
  ],
  'missing-hypothesis': [repaired(1), repaired(2)],
  'exact-ranges': [
    (q) => { const [k, b, p] = grab(q.ask, /\\left\((\d)x\^\{-(.*?)\}\\right\)\$ on.*?L\^(\d)\(/), B = ev(b), x = (m) => (k / ((m + 0.5) * Math.PI)) ** (1 / B), [s, t, u] = q.fields.map((f) => f.answer), m = 1e5, slope = (j) => (x(j) ** t + x(j + 1) ** t) / (x(j) - x(j + 1)); close(Math.log(x(2 * m) ** s / x(m) ** s) / Math.log(2), -1, 1e-4); close(slope(2 * m) / slope(m), 1, 1e-4); close(p * u, -1, 1e-7); return true; },
    (q) => { const [e, k] = grab(q.ask, /\{n\^\{?(.*?)\}?\}\$.*?of order (\d)/), E = (s) => ev(e, { s }), [a, b, c] = q.fields.map((f) => f.answer); close(2 * E(a), 1, 1e-6); close(E(b), 1, 1e-6); close(E(c) - k, 1, 1e-6); return true; },
  ],
  'contract-and-bound': [
    (q) => { const [F, H, B] = grab(q.ask, /F\(x, y\) = (.*?)\$.*?\|x\| \\le (\d)\$, \$\|y\| \\le (\d)\$/), f = (x, y) => ev(F, { x, y }), M = Math.max(...range(21, (i) => range(21, (j) => Math.abs(f(H * (i / 10 - 1), B * (j / 10 - 1))))).flat()), h = Math.min(+H, B / M), K = Math.abs(f(0, +B) - f(0, B - 1e-6)) / 1e-6, k = +q.fields[2].label.match(/K\^\{?(\d)/)[1]; return near(q, [h, K, M * K ** k * h ** (k + 1) / range(k + 1).reduce((s, i) => s * (i + 1), 1)], 1e-5); },
    (q) => { const [g, sg, l, K] = grab(q.ask, /f\(x\) = (\d+) ([+-]) (.*?)\\int_0\^1(.*?)f\(y\)/), la = (sg === '-' ? -1 : 1) * ev(l), n = +q.ask.match(/error of \$f_\{(\d)\}/)[1], [y, w] = gauss(0, 1), k = (x) => y.map((z, i) => la * ev(K, { x, y: z }) * w[i]), M = y.map(k), last = k(1), Q = last.reduce((s, z) => s + Math.abs(z), 0), step = (f) => M.map((r) => +g + dot(r, f)), f0 = y.map(() => +g); let f = f0; for (let i = 0; i < 700; i++) f = step(f); const gap = Math.abs(dot(last, f0)); return near(q, [Q, (gap * Q ** n) / (1 - Q), +g + dot(last, f)], 1e-7); },
  ],
  'sums-by-theorem': [
    (q) => { const I = q.ask.match(/\\int_0\^\\infty(.*?)\\,dx\$/); if (I) return Math.abs(whole((x) => ev(I[1], { x }), 0, Infinity, 500) - q.answer) < 5e-5; const [from, e] = grab(q.ask, /\\sum_\{n = (\d)\}\^\\infty ?(.*?)\$ to 4/), f = (n) => ev(e, { n }); let v; if (/\(-1\)/.test(e)) v = add(3000, f, +from) - f(3000) / 2; else if (/e\^/.test(e)) v = add(200, f); else { const c = +e.match(/\d+/)[0], N = 20000; v = add(N, f) + ((/sin/.test(e) ? 0.5 : 1) * c) / (N + 0.5); } return Math.abs(v - valueOf(q)) < 5e-5; },
  ],
  'two-kinds-of-small': [
    (q, a) => a === bits(q, [[/^the rational/, '11'], [/^Cantor/, '11'], [/^a closed set in/, '01'], [/bigcap/, '10'], [/^the irrational/, '00'], [/each digit has/, '01'], [/does not converge/, '10'], [/without the digit/, '11'], [/^the line/, '11'], [/frac pq/, '10'], [/^a union/, '01'], [/^the solutions/, '11'], [/^the interval/, '00']], /measure 0\?/.test(q.ask) ? 0 : 1),
    (q) => { const [r, a] = grab(q.ask, /with radius \$(.*?)\$\. What.*?length \$(.*?)\$ out/), [n, d, m, k] = q.fields.map((f) => f.answer); const s = add(80, (i) => 2 * ev(r, { n: i })); assert.ok(Math.abs(lowest(n, d) / s - 1) < 1e-9); close(lowest(m, k), 1 - add(80, (i) => 2 ** (i - 1) * ev(a, { n: i })), 1e-9); return true; },
  ],
};
