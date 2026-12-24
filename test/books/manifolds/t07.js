// Chapter 7 again: exponentials by solving y' = Ay, axes from null vectors, averages by quadrature, weights by peeling.
import { PROOF, area, ev, grab, range } from './kit.js';
import { agrees, flow, matrices, points } from './kitb.js';
import { T, add, box, by, cross, det, dot, inv, len, mul, numbers, parts, tr, which } from './geo.js';

const rnd = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d || 0, gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), rad = Math.PI / 180, pairs = (n) => range(n).reduce((s, i) => s + i, 0);
const hat = ([a, b, c]) => [[0, -c, b], [c, 0, -a], [-b, a, 0]], times = (A, s) => A.map((r) => r.map((x) => s * x)), sum = (A, B, s = 1) => A.map((r, i) => r.map((x, j) => x + s * B[i][j])), app = (A, v) => A.map((r) => dot(r, v)), I3 = range(3, (i) => range(3, (j) => +(i === j)));
/** Dimension, components and centre of a group by its name. */
const info = (s) => { const n = numbers(s)[0]; if (/^Sp/.test(s)) return [3 * n + 4 * pairs(n), 1, 2]; if (/^SO|^O/.test(s)) return [pairs(n), s[0] === 'O' ? 2 : 1, s[0] === 'O' ? 2 : [1, -1].filter((z) => z ** n === 1).length]; if (/^SU/.test(s)) return [n * n - 1, 1, n]; if (/^U/.test(s)) return [n + 2 * pairs(n), 1, 0]; if (/^T/.test(s)) return [n, 1, 0]; const C = s.includes('mathbb C'), S = s.includes('SL'); return [(C ? 2 : 1) * (n * n - (S ? 1 : 0)), !C && !S ? 2 : 1, S ? (C ? n : [1, -1].filter((z) => z ** n === 1).length) : 0]; };
const names = (s) => [...s.matchAll(/(?:Sp|SO|O|SU|U|[SG]L_\{?\d+\}?)\((?:\d+|\\mathbb [RC])\)|T\^\{?\d+\}?/g)].map((m) => m[0]);
/** Axis and angle (0 to pi) of a rotation matrix: the axis is killed by R - I. */
const turnOf = (R) => { const B = sum(R, I3, -1), c = [cross(B[0], B[1]), cross(B[1], B[2]), cross(B[0], B[2])].sort((a, b) => len(b) - len(a))[0], u = by(1 / len(c), c), p = len(cross(u, [1, 0, 0])) > 0.3 ? cross(u, [1, 0, 0]) : cross(u, [0, 1, 0]), v = app(R, p), a = Math.atan2(dot(cross(p, v), u), dot(p, v)); return a < 0 ? [by(-1, u), -a] : [u, a]; };
const axisIn = (s) => { const m = s.match(/(?:\\frac\{1\}\{(\d+)\})?\((-?\d+), (-?\d+), (-?\d+)\)/); return by(1 / (m[1] ?? 1), [+m[2], +m[3], +m[4]]); };
const expm = (A) => flow(A, 1), rowsOf = (q) => matrices(q.show ? q.show.table.rows.map((r) => r[1]).join(' ') : q.ask);
/** How often each V_n occurs, from the multiplicities of the weights 0, 1, 2, ... */
const peel = (w) => { const m = [...w], out = []; for (let n = m.length - 1; n >= 0; n--) { out[n] = m[n]; const k = m[n]; for (let j = n; j >= 0; j -= 2) m[j] -= k; } return out; };
const weights = (list) => { let W = new Map([[0, 1]]); for (const n of list) { const Z = new Map(); for (const [x, c] of W) for (let j = -n; j <= n; j += 2) Z.set(x + j, (Z.get(x + j) ?? 0) + c); W = Z; } return range(list.reduce((a, b) => a + b, 0) + 1, (k) => W.get(k) ?? 0); };

export default {
  'matrix-groups': [
    (q) => { const S = names(q.ask.split('times')[0] + q.ask.split('times')[1]).reduce((s, x) => s + info(x)[0], 0), m = q.ask.match(/real (\d) by/), e = q.ask.match(/times \$\\mathbb R(?:\^(\d))?\$/); return S + (m ? +m[1] + pairs(+m[1]) : +(e[1] ?? 1)); },
    (q) => { const g = names(q.ask).map(info), n = +grab(q.ask, /real (\d) by/)[0]; return [g[0][1] * g[1][1] * [1, 2, 4, 8, 16, 32][n], g[0][0] + g[1][0] + n + (q.ask.includes('triangular') ? pairs(n) : 0)]; },
    (q, a) => a === which(q, (row) => { if (/permutation/.test(row)) return true; if (/^the complex|keep the form|mathbb [RCZ]\)|times \\mathbb R\$/.test(row)) return false; return /O\(|U\(|A\^TA = I/.test(row); }),
    (q, a) => { const M = rowsOf(q), so = q.ask.includes('SO('); return a === (M.map((A, i) => ((so ? A.every((r, j) => r.every((x, k) => x === -A[k][j])) : tr(A) === 0) ? 'ABCD'[i] : '')).join('') || 'none'); },
    (q) => names(q.ask).reduce((s, x) => s * info(x)[2], 1),
  ],
  'matrix-exponentials': [
    (q) => { const E = expm(matrices(q.ask)[0]).flat(); return E.slice(0, q.fields.length); },
    (q) => { const [A, B] = matrices(q.ask), k = +grab(q.ask, /\(e\^A\)\^(\d)/)[0]; return rnd(k * Math.log(det(expm(A))) + Math.log(det(expm(B))), 3); },
    (q) => { const u = axisIn(q.ask.split('where')[1]), v = points(q.ask).at(-1), s = +grab(q.ask, /s = (\d+)°/)[0] * rad; return app(expm(times(hat(u), s)), v); },
    (q) => { const n = +grab(q.ask, /frac\{1\}\{(\d+)\}/)[0], [u, a] = turnOf(times(matrices(q.ask)[0], 1 / n)); return [a / rad, a * u[2]]; },
    // An exponential has a square root in the group: (M + I) over the root of tr M + 2.
    (q, a) => a === (rowsOf(q).map((M, i) => { const s = tr(M) + 2; if (s < 0 || Math.abs(det(M) - 1) > 1e-9) return ''; if (!s) return M[0][1] || M[1][0] ? '' : 'ABCD'[i]; const R = times(sum(M, [[1, 0], [0, 1]]), 1 / Math.sqrt(s)), Q = mul(R, R); return Q.flat().every((x, j) => Math.abs(x - M.flat()[j]) < 1e-7) ? 'ABCD'[i] : ''; }).join('') || 'none'),
  ],
  'lie-brackets': [
    (q) => { const [a, b] = points(q.ask), A = hat(a), B = hat(b), C = sum(mul(A, B), mul(B, A), -1); return [C[2][1], C[0][2], C[1][0]]; },
    (q) => { const B = matrices(q.ask), [x, y] = grab(q.ask, /Write \$\[(.*?),\\ (.*?)\]\$/).map((s) => range(3, (i) => ev(s, { H: +(i === 0), E: +(i === 1), F: +(i === 2), e: 0 })).reduce((M, c, i) => sum(M, B[i], c), [[0, 0], [0, 0]])), C = sum(mul(x, y), mul(y, x), -1); return [C[0][0], C[0][1], C[1][0]]; },
    (q) => { const [A, B] = matrices(q.ask), four = q.ask.includes('^{-sA}'), h = 5e-4, f = (s) => (four ? sum(mul(mul(flow(A, s), flow(B, s)), mul(flow(A, -s), flow(B, -s))), [[1, 0], [0, 1]], -1) : sum(mul(flow(A, s), flow(B, s)), flow(sum(A, B), s), -1)), P = f(h), Q = f(-h); return P.flat().map((x, i) => Math.round((x + Q.flat()[i]) / (h * h)) / 2); },
    (q) => { const [A, B] = matrices(q.ask), k = +grab(q.ask, /\(e\^A\)\^(\d)/)[0], E = (X) => sum(sum(I3, X), mul(X, X), 0.5); let P = E(B); for (let i = 0; i < k; i++) P = mul(E(A), P); const N = sum(P, I3, -1), L = sum(N, mul(N, N), -0.5); return [L[0][1], L[1][2], L[0][2]]; },
  ],
  'torus-maps': [
    (q) => { const [u, v] = points(q.ask), [m, n] = [...q.ask.matchAll(/m = (-?\d+)/g)].map((x) => +x[1]); for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (a * u[0] + b * u[1] === m && a * v[0] + b * v[1] === n) return [a, b]; return []; },
    (q) => { const A = parts(grab(q.ask, /mapsto \((.*?)\)\$\?/)[0]).map((s) => ['x', 'y', 'z'].map((c) => { const m = s.match(new RegExp(`${c}(?:\\^\\{(-?\\d+)\\})?`)); return m ? +(m[1] ?? 1) : 0; })), D = Math.abs(Math.round(det(A))); if (D > 24) return D; let n = 0; for (let x = 0; x < D; x++) for (let y = 0; y < D; y++) for (let z = 0; z < D; z++) if (A.every((r) => (r[0] * x + r[1] * y + r[2] * z) % D === 0)) n++; return n; },
    (q) => { const [a, b, c] = [...grab(q.ask, /F\(z\) = \((.*?)\)\$/)[0].matchAll(/\{(\d+)\}/g)].map((m) => +m[1]), k = +grab(q.ask, /< (\d+)\\pi/)[0] / 2, n = range(a).filter((j) => (j * b) % a === 0 && (j * c) % a === 0).length; return [n, n * k]; },
  ],
  'adjoint-action': [
    (q) => { const [g, B] = matrices(q.ask); return mul(mul(g, B), inv(g)).flat().map((x) => rnd(x)); },
    (q) => { const d = grab(q.ask, /entries \$(.*?)\$/)[0].split(', ').map(Number); let s = 0; for (const x of d) for (const y of d) s += (x - y) ** 2; return s; },
    (q) => { const [a, b] = points(q.ask), s = +grab(q.ask, /, \$s = ([\d.]+)\$/)[0], R = flow(hat(a), s), C = mul(mul(R, hat(b)), T(R)); return [C[2][1], C[0][2], C[1][0]]; },
  ],
  'quaternion-turns': [
    (q) => { const f = (s) => ['', 'i', 'j', 'k'].map((c, n) => ev(s, { i: +(n === 1), j: +(n === 2), k: +(n === 3) }) - (n ? ev(s, { i: 0, j: 0, k: 0 }) : 0)), Q = f(grab(q.ask, /q = (.*?)\$/)[0]), v = f(grab(q.ask, /v = (.*?)\$/)[0]).slice(1), w = Q.slice(1), a = 2 * Math.atan2(len(w), Q[0]); return app(expm(times(hat(by(1 / len(w), w)), a)), v); },
    (q) => { const [x, y] = q.ask.split('and then'), R = [x, y].map((s) => expm(times(hat(axisIn(s)), +grab(s, /by (\d+)°/)[0] * rad))); return Math.acos((tr(mul(R[1], R[0])) - 1) / 2) / rad; },
    (q, a) => a === which(q, (row) => [...row.matchAll(/\$(\d+)°\$/g)].reduce((s, m) => s + +m[1], 0) % 720 === 0),
    (q) => { const n = +grab(q.ask, /frac\{1\}\{(\d+)\}/)[0], w = +grab(q.ask, /quaternion \$(\d+) \+ bi/)[0], [u, a] = turnOf(times(matrices(q.ask)[0], 1 / n)); return u.map((x) => rnd(w * Math.tan(a / 2) * x, 3)); },
  ],
  orbits: [
    (q) => { const p = grab(q.ask, /dimensions \$(.*?)\$/)[0].split(', ').map(Number); let s = 0; p.forEach((x, i) => p.forEach((y, j) => { if (i < j) s += x * y; })); return q.ask.includes('mathbb C') ? 2 * s : s; },
    (q) => { const [a, b] = grab(q.ask, /\(z(?:\^\{(\d+)\})?u, z(?:\^\{(\d+)\})?v/).map((x) => Number(x ?? 1)); return [range(a).length, range(b).length, range(a).filter((k) => (k * b) % a === 0).length]; },
    (q, a) => a === which(q, (row) => !(/sqrt|mathbb Q|z\$-axis|2\^\{-m\}y/.test(row) || (/mathbb R\^/.test(row) && !/without 0|Z\^/.test(row)))),
  ],
  'group-averages': [
    (q) => { const [v, w] = points(q.ask), p = q.ask.includes(')^4') ? 4 : 2; return agrees(q, box((a, b) => (len(v) * dot([Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)], w)) ** p * Math.sin(a), [0, Math.PI], [0, 2 * Math.PI], 12) / (4 * Math.PI), 1e-6); },
    (q) => { const f = grab(q.ask, /average of \$(.*?)\$ over/)[0]; return rnd((2 / Math.PI) * area((x) => ev(f, { T: 2 * Math.cos(x) }) * Math.sin(x) ** 2, 0, Math.PI, 400), 5); },
    (q) => { const f = grab(q.ask, /average of \$(.*?)\$\./)[0].replace(/\\chi_(\d)/g, (_, n) => `(${'ABCDFGH'[n]})`); return rnd((2 / Math.PI) * area((x) => ev(f, Object.fromEntries(range(7, (n) => ['ABCDFGH'[n], Math.sin((n + 1) * x)]))), 1e-12, Math.PI, 400), 5); },
  ],
  'su2-representations': [
    (q) => { const [m, n] = grab(q.ask, /V_\{(\d+)\} \\otimes V_\{(\d+)\}/).map(Number), j = +grab(q.ask, /number (\d+)\?/)[0], p = peel(weights([m, n])), list = []; p.forEach((k, i) => { for (let c = 0; c < k; c++) list.unshift(i); }); return [list.length, list[j - 1] + 1]; },
    (q) => { const k = +grab(q.ask, /How often does \$V_\{(\d+)\}/)[0], l = [...q.ask.split('occur in')[1].matchAll(/V_\{(\d+)\}/g)].map((m) => +m[1]); return peel(weights(l))[k]; },
    (q) => { const w = grab(q.ask, /multiplicities \$(.*?)\$/)[0].split(', ').map(Number), k = +grab(q.ask, /How often does \$V_\{(\d+)\}/)[0], p = peel(w); return [p[k], p.reduce((a, b) => a + b, 0)]; },
  ],
  'hard-lie-groups': [
    (q) => { const m = grab(q.ask, /occur \$(.*?)\$ times/)[0].split(', ').map(Number), e = m.flatMap((k, i) => range(k, () => i)); let s = 0; e.forEach((x) => e.forEach((y) => { if (x === y) s++; })); return [s - (q.ask.includes('SU(') ? 1 : 0), e.length ** 2 - s]; },
    (q) => { if (q.kind === 'nums') { const n = +grab(q.ask, /regular (\d+)-gon/)[0], el = []; for (let k = 0; k < 2 * n; k++) { const a = (Math.PI * k) / n; el.push([Math.cos(a), 0, 0, Math.sin(a)], [0, Math.cos(a), Math.sin(a), 0]); } return [el.length, el.filter((x) => Math.abs(x[0]) < 1e-9).length]; } const f = grab(q.ask, /group of \$(.*?)\$\?/)[0].split('\\times'); return f.reduce((s, x) => s * (x.includes('centre') ? numbers(x)[0] : x.includes('/C') ? numbers(x)[1] : x.includes('SO') ? 2 : 1), 1); },
    (q) => { const A = matrices(q.ask)[0]; let Q = A; for (let i = 0; i < 60; i++) Q = times(sum(Q, T(inv(Q))), 0.5); const P = mul(T(Q), A), t = tr(P); return [t, t / 2 + Math.sqrt((P[0][0] - P[1][1]) ** 2 / 4 + P[0][1] ** 2)]; },
  ],
  'connected-proofs': [PROOF, PROOF], 'subgroup-proofs': [PROOF, PROOF], 'exponential-proofs': [PROOF, PROOF], 'product-proofs': [PROOF, PROOF], 'homomorphism-proofs': [PROOF, PROOF], 'double-cover-proofs': [PROOF, PROOF], 'quotient-proofs': [PROOF, PROOF], 'averaging-proofs': [PROOF, PROOF], 'hard-group-proofs': [PROOF, PROOF],
};
void add; void gcd;
