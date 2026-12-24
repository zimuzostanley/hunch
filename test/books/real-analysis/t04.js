import { PROOF, assert, ev, gcd, grab, math, nums, range } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0);
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); return typeof hit[0][1] === 'function' ? hit[0][1](t.match(hit[0][0])) : hit[0][1]; };
const lp = (p, v) => (p === Infinity ? Math.max(...v.map(Math.abs)) : v.reduce((s, x) => s + Math.abs(x) ** p, 0) ** (1 / p)), index = (t) => (/infty/.test(t) ? Infinity : ev(t.replace('/', ' / ')));
const vectors = (t) => [...t.matchAll(/\((-?\d+(?:, -?\d+)+)\)/g)].map((m) => m[1].split(', ').map(Number)), which = (t) => index(grab(t, /\\\|\\cdot\\\|_(\d|\\infty)/)[0]);
/** Directions in 2 or 3 dimensions, dense and with all corners. */
const DIRS = [null, null, range(7200, (i) => [Math.cos((i * Math.PI) / 3600), Math.sin((i * Math.PI) / 3600)]), range(181, (i) => range(360, (j) => [Math.sin((i * Math.PI) / 180) * Math.cos((j * Math.PI) / 180), Math.sin((i * Math.PI) / 180) * Math.sin((j * Math.PI) / 180), Math.cos((i * Math.PI) / 180)])).flat()];
DIRS[2].push([1, 1], [1, -1], [1, 0], [0, 1]); DIRS[3].push(...range(27, (i) => [(i % 3) - 1, (Math.floor(i / 3) % 3) - 1, Math.floor(i / 9) - 1]).filter((v) => v.some(Boolean)));
/** The largest value of f over directions, sharpened around the best one. */
const top = (n, f) => { let b = null, m = -Infinity; for (const d of DIRS[n]) { const y = f(d); if (y > m) { m = y; b = d; } } for (let h = 0.02; h > 1e-6; h /= 1.6) for (let k = 0; k < 60; k++) { const d = b.map((x, i) => x + h * Math.sin(12.9898 * k + 78.233 * i + 1)), y = f(d); if (y > m) { m = y; b = d; } } return m; };
const PTS = [-3, -2, -1, -0.5, 0, 0.1, 0.5, 1, 2, 3, 10, ...range(9, (i) => Math.PI / (i + 1))];
const metric = (t) => { const f = math(t)[0], d = (x, y) => ev(f, { x, y }), z = 1e-9; for (const x of PTS) for (const y of PTS) { const a = d(x, y); if (x === y ? Math.abs(a) > z : a < z) return false; if (Math.abs(a - d(y, x)) > z) return false; for (const w of PTS) if (a > d(x, w) + d(w, y) + z) return false; } return true; };
const v = (p, n) => { let k = 0; while (n && n % p === 0) { n /= p; k++; } return k; };
const SUB = table([ // [open, closed] in the space
  [/^\$\[(-?\d+), .*\)\$ in \$\[\1, \\infty\)\$/, [true, false]], [/\) \\cup \(/, [true, true]], [/mathbb Z/, [true, true]], [/sqrt/, [true, true]], [/Q \\cap \[/, [false, true]], [/^\$\(-?\d+, -?\d+\)\$ in \$\\mathbb R\$$/, [true, false]], [/^\$\(-?\d+, -?\d+\]\$/, [false, false]], [/times/, [false, false]], [/n \\ge 1\\\}\$ in \$\(0/, [false, true]], [/n \\ge 1\\\}\$ in \$\\mathbb R/, [false, false]], [/discrete/, [true, true]], [/^\$\[-?\d+, \\infty\)\$ in \$\\mathbb R\$/, [false, true]],
]);
const IDENT = table([[/^\$\\overline\{A \\cup B\}/, true], [/^\$\\overline\{A \\cap B\}/, false], [/^\$\(A \\cap B\)/, true], [/^\$\(A \\cup B\)/, false], [/X \\setminus A\)\$$/, true], [/^\$\\overline\{A\^\\circ\}/, false], [/partial\(\\partial A\)/, false], [/partial\(A \\cup B\)/, true], [/^\$X \\setminus \\overline A/, true], [/closure of/, false], [/are dense, /, false], [/\$A\$ is open/, true], [/infinitely many sets/, false], [/^If \$A \\subset B/, false], [/^\$A \\cup \\partial A/, true]]);
/** Pieces of the set as [left, right, left in, right in, kind], kind 'all' or 'Q'. */
const pieces = (s) => [...s.matchAll(/(\(?\\mathbb Q \\cap )?([[(])(-?\d+), (-?\d+)([\])])|\\\{([-\d, ]+)\\\}/g)].flatMap((m) => (m[6] ? m[6].split(', ').map((x) => [+x, +x, true, true, 'all']) : [[+m[3], +m[4], !m[1] && m[2] === '[', !m[1] && m[5] === ']', m[1] ? 'Q' : 'all']]));
const kuratowski = (P) => { const E = [...new Set(P.flatMap(([a, b]) => [a, b]))].sort((a, b) => a - b), cell = (x) => { let q = false; for (const [a, b, l, r, k] of P) { const isEnd = E.includes(x); if ((x > a && x < b) || (x === a && l) || (x === b && r)) { if (k === 'all') return 'RI'; if (!isEnd || Number.isInteger(x)) q = true; } } return q ? 'R' : ''; };
  const line = range(2 * E.length + 1, (i) => (i % 2 ? (cell(E[(i - 1) / 2]) ? 'RI' : '') : cell(i === 0 ? E[0] - 1 : i === 2 * E.length ? E.at(-1) + 1 : (E[i / 2 - 1] + E[i / 2]) / 2)));
  const shut = (L) => L.map((c, i) => (c || (i % 2 && (L[i - 1] || L[i + 1])) ? 'RI' : '')), not = (L) => L.map((c) => ({ '': 'RI', RI: '', R: 'I', I: 'R' })[c]), seen = new Set([line.join()]), todo = [line]; while (todo.length) { const L = todo.pop(); for (const M of [shut(L), not(L)]) if (!seen.has(M.join())) { seen.add(M.join()); todo.push(M); } } return seen.size; };
const small = (f) => { const n = 1e8, u = [...range(400, (i) => i / 40), ...range(100, (i) => 10 + i), ...range(60, (i) => 110 * 1.2 ** i)].filter((x) => x < n / 2), X = [...u.map((x) => x / n), ...range(1501, (i) => 0.02 + (0.96 * i) / 1500 + 1e-9 * i * i), ...u.map((x) => 1 - x / n)].sort((a, b) => a - b).filter((x) => x >= 0 && x <= 1), Y = X.map((x) => Math.abs(ev(f, { x, n }))), one = X.slice(1).reduce((s, x, i) => s + ((x - X[i]) * (Y[i] + Y[i + 1])) / 2, 0); return { sup: Math.max(...Y) < 0.02, one: one < 0.02 }; };
const ELL2 = table([[/^\$\d*e_n\$/, [true, false]], [/^\$\\frac\{\d+\}\{\\sqrt n\}e_n/, [true, true]], [/^\$\\frac\{\d+\}\{\\sqrt n\}\(/, [true, false]], [/^\$\\frac\{\d+\}\{n\}\(e_1/, [true, true]], [/^\$e_1/, [false, false]], [/^\$\\frac\{1\}\{n\^2\}/, [true, true]], [/^\$\\frac1n\(/, [true, false]]]);
const EQUIV = table([[/min/, [true, true, true]], [/arctan/, [true, false, true]], [/^\$\\frac/, [true, true, true]], [/discrete/, [false, true, true]], [/x\^\{\d\} - y/, [true, true, false]], [/\|e\^/, [true, false, false]], [/\|\^\{0/, [true, true, false]]]);
const SEPA = table([[/with values/, false], [/that tend to 0$/, true], [/convergent/, true], [/\\le/, true], [/divides/, false], [/at most/, true], [/periodic/, true], [/increasing/, true], [/averages/, false], [/n > /, true]]);

export default {
  'norms-at-work': [
    (q) => { const [x, y] = vectors(q.ask), d = x.map((a, i) => a - y[i]); return [1, 2, Infinity].map((p) => lp(p, d)); },
    (q) => code(q, metric),
    (q) => { if (/Find/.test(q.ask)) { const [x, y] = vectors(q.ask), p = which(q.ask), f = (s) => lp(p, x.map((a, i) => a + s * y[i])) ** 2; return f(1) + f(-1) - 2 * lp(p, x) ** 2 - 2 * lp(p, y) ** 2; } const [f, n, p] = grab(q.ask, /value of \$(.*?)\$ over .*R\^\{(\d)\}\$ with .*_\{(.*?)\}/), g = f.replace(/_(\d)/g, (_, i) => `_${i}`).replace(/x_1/g, 'x').replace(/x_2/g, 'y').replace(/x_3/g, 'z'), k = index(p); return top(+n, ([x, y, z]) => ev(g, { x, y, z }) / lp(k, z === undefined ? [x, y] : [x, y, z])); },
  ],
  'holder-and-minkowski': [PROOF, PROOF],
  'distances-that-are-not-lengths': [
    (q) => { const [p, x, y] = grab(q.ask, /\$p = (\d)\$, \$x = (.*?)\$ and \$y = (.*?)\$/), d = Math.round((ev(x) - ev(y)) * 2520); return v(+p, Math.abs(d)) - v(+p, 2520); },
    (q) => { if (/Words/.test(q.ask)) { const [n, m, R] = grab(q.ask, /length (\d+) over (\d+) .*distance (\d+) of/).map(Number); let c = [1]; for (let i = 0; i < n; i++) c = range(c.length + 1, (k) => (c[k] ?? 0) + (m - 1) * (c[k - 1] ?? 0)); return c.slice(0, R + 1).reduce((a, b) => a + b); } if (/whole coordinates/.test(q.ask)) { const [R] = grab(q.ask, /at most (\d+)/), p = which(q.ask), [[a, b]] = vectors(q.ask); let c = 0; for (let x = a - 13; x <= a + 13; x++) for (let y = b - 13; y <= b + 13; y++) c += lp(p, [x - a, y - b]) <= +R + 1e-9; return c; } const [N, p, d, a] = grab(q.ask, /1 to (\d+) lie within (\d)-adic distance \$(.*?)\$ of (\d+)\?/); let c = 0; for (let x = 1; x <= +N; x++) c += x === +a || (+p) ** -v(+p, Math.abs(x - a)) <= ev(d) + 1e-12; return c; },
    (q) => { if (/pairs/.test(q.ask)) { const [N, p, d] = grab(q.ask, /dots, (\d+)\$, how many pairs have (\d)-adic distance exactly \$(.*?)\$/); let c = 0; for (let k = 1; k < +N; k++) if (Math.abs((+p) ** -v(+p, k) - ev(d)) < 1e-12) c += N - k; return c; } if (/least number/.test(q.ask)) { const [p, d] = grab(q.ask, /closed (\d)-adic balls of radius \$(.*?)\$/), L = nums(q.ask.split('contain ')[1]); let left = L, c = 0; while (left.length) { left = left.filter((x) => x !== left[0] && (+p) ** -v(+p, Math.abs(x - left[0])) > ev(d) + 1e-12); c++; } return c; } const [p, a, b] = grab(q.ask, /In the (\d).* = \d+(?:\^\{(-?\d+)\})?\$ and .* = \d+(?:\^\{(-?\d+)\})?\$/).map((x) => Number(x ?? 1)); return v(p, p ** (8 - a) + p ** (8 - b)) - 8; },
  ],
  'room-inside-a-set': [
    (q) => { const [a, b] = grab(q.ask, /\(0, (\d+)\) \\times \(0, (\d+)\)/).map(Number), [, , Q, P] = vectors(q.ask), p = which(q.ask), edge = [Q]; for (let i = 0; i <= a; i++) edge.push([i, 0], [i, b]); for (let i = 0; i <= b; i++) edge.push([0, i], [a, i]); return Math.min(...edge.map((e) => lp(p, [e[0] - P[0], e[1] - P[1]]))); },
    (q) => { const o = /are open|both open/.test(q.ask), c = /are closed|both open/.test(q.ask), no = /neither/.test(q.ask); return code(q, (t) => { const [a, b] = SUB(t); return no ? !a && !b : (!o || a) && (!c || b); }); },
    (q) => { if (/components/.test(q.ask)) { const [f] = grab(q.ask, /with \$(.*) > 0\$/), sg = (x) => ev(f, { x }) > 1e-9, on = range(81, (i) => i / 2 - 20).map((x) => (Number.isInteger(x) ? sg(x) : sg(x))), runs = []; on.forEach((y, i) => { if (y && !on[i - 1]) runs.push([i, i]); else if (y) runs.at(-1)[1] = i; }); return [runs.length, runs.filter(([a, b]) => a > 0 && b < 80).reduce((s, [a, b]) => s + (b - a + 2) / 2, 0)]; } const [f, c] = grab(q.ask, /with \$(.*) < (-?\d+)\$/), p = which(q.ask), [P] = vectors(q.ask.split('B(')[1]), g = (x, y) => ev(f, { x, y }); return (c - g(...P)) / top(2, (d) => (g(P[0] + d[0], P[1] + d[1]) - g(...P)) / lp(p, d)); },
  ],
  'open-set-proofs': [PROOF, PROOF],
  'closure-and-interior': [
    (q) => { const P = pieces(q.ask.split('$ in ')[0]), len = (k) => P.filter((x) => x[4] === 'all' || k).reduce((s, [a, b]) => s + b - a, 0); return [len(false), len(true), P.filter(([a, b]) => a === b).length]; },
    (q) => code(q, IDENT),
    (q) => kuratowski(pieces(grab(q.ask, /A = (.*?)\$ in/)[0])),
  ],
  'closure-proofs': [PROOF, PROOF],
  'convergence-depends-on-the-metric': [
    (q) => code(q, (t) => { const { sup, one } = small(math(t)[0]); return /in the sup norm\?/.test(q.ask) ? sup : /but not/.test(q.ask) ? one && !sup : !one && !sup; }),
    (q) => code(q, (t) => { const [co, no] = ELL2(t); return /but not/.test(q.ask) ? co && !no : no; }),
    (q) => { const [p] = grab(q.ask, /In the (\d+)-adic/).map(BigInt), [a, k] = [...grab(q.ask, /sums of \$(-?\d+)/), ...grab(q.ask, /is \$(-?\d+)\$ times/)].map(BigInt), [n, d] = (q.fields ? q.fields.map((f) => f.answer) : [Math.round(q.answer * 40), 40]).map((x) => BigInt(x)); let s = 0n, t = a; for (let i = 1; i < 40; i++) { s += t; t *= k; if ((s * d - n) % p ** BigInt(i)) return false; } return !q.fields || gcd(Number(n), Number(d)) === 1; },
  ],
  'metric-convergence-proofs': [PROOF, PROOF],
  'comparing-metrics': [
    (q) => { const [p, k, n] = grab(q.ask, /\\\|x\\\|_\{(.*?)\} \\le C\\\|x\\\|_\{(.*?)\}\$ for all \$x \\in \\mathbb R\^\{(\d+)\}/); return Math.max(...range(+n, (m) => { const u = range(m + 1, () => 1); return lp(index(p), u) / lp(index(k), u); })); },
    (q) => { const f = /but make/.test(q.ask) ? ([s, c]) => s && !c : /bounded\?/.test(q.ask) ? ([, , b]) => b : ([s]) => s; return code(q, (t) => f(EQUIV(t))); },
    (q) => { const [f] = grab(q.ask, /sqrt\{(.*?)\}\$/), n = /z/.test(f) ? 3 : 2, len = ([x, y, z]) => Math.sqrt(ev(f, { x, y, z })); return /least \$C/.test(q.ask) ? top(n, (d) => lp(1, d) / len(d)) : 1 / top(n, (d) => len(d) / lp(Infinity, d)); },
  ],
  'subspace-and-equivalence-proofs': [PROOF, PROOF],
  'which-sets-are-separable': [(q) => code(q, SEPA)],
  'metric-theorems': [PROOF, PROOF],
};
