// Linear algebra from the ground up, chapters 1 to 39. Matrices are built backwards from clean answers.
import { choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, poly, round, sample, shuffle } from '../kit.js';

// ---------- Matrices as arrays of rows, vectors as arrays.
export const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0), sq = (u) => dot(u, u), sum = (u) => u.reduce((s, x) => s + x, 0);
export const T = (A) => A[0].map((_, j) => A.map((row) => row[j]));
export const mul = (A, B) => A.map((row) => T(B).map((c) => dot(row, c)));
export const mv = (A, x) => A.map((row) => dot(row, x));
export const mix = (cs, vs) => vs[0].map((_, i) => cs.reduce((s, c, k) => s + c * vs[k][i], 0));
export const minor = (A, i, j) => A.filter((_, a) => a !== i).map((row) => row.filter((_, b) => b !== j));
export const det = (A) => (A.length === 1 ? A[0][0] : A[0].reduce((s, x, j) => s + (x ? (j % 2 ? -1 : 1) * x * det(minor(A, 0, j)) : 0), 0));
export const adj = (A) => A.map((_, i) => A.map((_, j) => ((i + j) % 2 ? -1 : 1) * det(minor(A, j, i))));
export const inverse = (A) => { const d = det(A); return adj(A).map((row) => row.map((x) => x / d + 0)); };
export const eye = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
export const power = (A, n) => { let P = eye(A.length); for (let i = 0; i < n; i++) P = mul(P, A); return P; };
export const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
export const big = (A) => Math.max(...A.flat().map(Math.abs));
export const vec = (r, n, k) => Array.from({ length: n }, () => int(r, -k, k));
export const full = (r, n, k) => Array.from({ length: n }, () => nonzero(r, -k, k));
export const grid = (r, m, n, k) => Array.from({ length: m }, () => vec(r, n, k));
/** An integer matrix with determinant 1: a random lower times a random upper. */
export const uni = (r, n, k = 2, max = 7) => { for (;;) { const M = mul(eye(n).map((row, i) => row.map((x, j) => (j < i ? int(r, -k, k) : x))), eye(n).map((row, i) => row.map((x, j) => (j > i ? int(r, -k, k) : x)))); if (big(M) <= max && M.flat().filter((x) => !x).length <= n - 1) return M; } };
export const rankOf = (A) => { const M = A.map((row) => [...row]); let k = 0; for (let c = 0; c < M[0].length && k < M.length; c++) { const p = M.findIndex((row, i) => i >= k && Math.abs(row[c]) > 1e-9); if (p < 0) continue; [M[k], M[p]] = [M[p], M[k]]; for (let i = k + 1; i < M.length; i++) { const f = M[i][c] / M[k][c]; M[i] = M[i].map((x, j) => x - f * M[k][j]); } k++; } return k; };
export const wholeRoot = (n) => { const s = Math.round(Math.sqrt(n)); return n >= 0 && s * s === n ? s : null; };
/** Three perpendicular integer vectors of the same length N: N times a rotation matrix, by columns. */
export const frame = (r, sizes = [3, 7, 9]) => { for (;;) { const [a, b, c, d] = vec(r, 4, 3), N = a * a + b * b + c * c + d * d; if (!sizes.includes(N)) continue; const Q = T([[a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c)], [2 * (b * c + a * d), a * a - b * b + c * c - d * d, 2 * (c * d - a * b)], [2 * (b * d - a * c), 2 * (c * d + a * b), a * a - b * b - c * c + d * d]]); if (Q.flat().every((x) => x)) return { N, Q }; } };

// ---------- Writing. V is a vector, M a matrix, L a combination of letters.
export const V = (v) => `(${v.join(', ')})`;
export const M = (A) => `\\begin{bmatrix}${A.map((row) => row.join(' & ')).join(' \\\\ ')}\\end{bmatrix}`;
export const L = (cs, names) => cs.map((c, i) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 && names[i] ? '' : Math.abs(c)}${names[i]}` : '')).filter(Boolean).join(' ').replace(/^\+ /, '').replace(/^- /, '-') || '0';
export const P = (n) => (n < 0 ? `(${n})` : `${n}`);
export const J = (a, b) => `${P(a)}${b < 0 ? '' : ' \\cdot '}${P(b)}`; // a product of two numbers
export const D = (u, v) => u.map((x, i) => J(x, v[i])).join(' + ');
export const X = ['x_1', 'x_2', 'x_3', 'x_4', 'x_5'], XYZ = ['x', 'y', 'z'];
export const system = (A, b, names = XYZ, rel = '=') => A.map((row, i) => `$${L(row, names)} ${rel} ${b[i]}$`).join(', ');
export const An = (n) => ([8, 11, 18].includes(n) ? 'An' : 'A');
export const C = (a, b) => L([a, b], ['', 'i']), d2 = (x) => String(round(x, 2));
export const nth = (n) => ['', 'first', 'second', 'third', 'fourth', 'fifth'][n];

// ---------- Problems. Answers that aren't exact to 2 decimal places say so.
export const exact = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;
export const tidy = (x) => (exact(x) ? round(x, 2) : x);
/** How many decimal places to ask for: 2, and more when an answer is so small that 2 would let a wrong one pass. */
export const places = (xs) => { const low = Math.min(...xs.filter((x) => !exact(x)).map(Math.abs)); let k = 2; while (k < 7 && low < 10 ** (1 - k)) k++; return k; };
const margin = (k) => Number(`1.5e-${k}`), sharp = (steps, k, said) => { const say = said.filter(([, x]) => !steps.some((s) => s.includes(x))).map(([label, x]) => `${label}${x}`); return k < 3 || !say.length ? steps : [...steps.slice(0, 5), ...(steps.length > 5 ? [`${steps.slice(5).join('. ')}. To ${k} decimal places: ${say.join(', ')}`] : [`To ${k} decimal places: ${say.join(', ')}`])]; };
export const N = (ask, answer, steps, more = {}) => { if (more.near || exact(answer)) return { kind: 'num', ask, answer: more.near ? answer : tidy(answer), steps, ...more }; const k = places([answer]); return { kind: 'num', ask: `${ask} Give your answer to ${k} decimal places.`, answer, near: margin(k), steps: sharp(steps, k, [['', answer.toFixed(k)]]), ...more }; };
export const F = (ask, fields, steps, more = {}) => { const ok = fields.every(([, x]) => exact(x)), k = ok ? 2 : places(fields.map(([, x]) => x)); return { kind: 'nums', ask: ask + (ok ? '' : ` Give each answer to ${k} decimal places.`), fields: fields.map(([label, x]) => ({ label, answer: tidy(x), ...(exact(x) ? {} : { near: Math.abs(x) < 1 ? margin(k) : 0.015 }) })), steps: ok ? steps : sharp(steps, k, fields.filter(([, x]) => !exact(x)).map(([label, x]) => [`${label} is `, x.toFixed(Math.abs(x) < 1 ? k : 2)])), ...more }; };
export const xs = (x, names = X) => x.map((a, i) => [`$${names[i]}$`, a]);

// ---------- Chapters 1 to 5: vectors and machines
export const MOVES = [['rotate $90^\\circ$ anticlockwise', [[0, -1], [1, 0]]], ['rotate $90^\\circ$ clockwise', [[0, 1], [-1, 0]]], ['rotate $180^\\circ$', [[-1, 0], [0, -1]]], ['reflect in the $x$-axis', [[1, 0], [0, -1]]], ['reflect in the $y$-axis', [[-1, 0], [0, 1]]], ['reflect in the line $y = x$', [[0, 1], [1, 0]]], ['reflect in the line $y = -x$', [[0, -1], [-1, 0]]]];
export const TRIPLES = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [6, 6, 7], [3, 4, 12], [2, 5, 14], [2, 10, 11]];
export const turned = (r, v) => shuffle(r, v).map((x) => (r() < 0.5 ? -x : x));

// ---------- Reasoning problems. A statement is { s, ok, why, k, p }: k and p let the test work its truth out again.
export { choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, poly, round, sample, shuffle };
export const plus = (u, v) => u.map((x, i) => x + v[i]), minus = (u, v) => u.map((x, i) => x - v[i]), by = (k, u) => u.map((x) => k * x), par = (u, v) => rankOf([u, v]) < 2;
export const co = (k) => (k === 1 ? '' : k === -1 ? '-' : k), sg = (k) => `${k < 0 ? '-' : '+'} ${Math.abs(k)}`, mT = '^{\\mathsf T}', Rn = (n) => `\\mathbb{R}^{${n}}`;
export const eqM = (A, B) => A.every((w, i) => w.every((x, j) => Math.abs(x - B[i][j]) < 1e-9)), addM = (A, B, t = 1) => A.map((w, i) => w.map((x, j) => x + t * B[i][j]));
/** Forward elimination that stays in whole numbers: rows are cross-multiplied, then divided by their common factor. */
export const staircase = (A) => { const E = A.map((w) => [...w]); let k = 0; for (let c = 0; c < E[0].length && k < E.length; c++) { const p = E.findIndex((w, i) => i >= k && w[c]); if (p < 0) continue; [E[k], E[p]] = [E[p], E[k]];
  for (let t = k + 1; t < E.length; t++) if (E[t][c]) { const f = E[t][c], row = E[t].map((x, s) => E[k][c] * x - f * E[k][s]), g = row.reduce((a, b) => gcd(a, Math.abs(b)), 0) || 1; E[t] = row.map((x) => x / g * (row.find((x) => x) < 0 ? -1 : 1) + 0); } k++; } return E; };
export const CAPS =['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'M', 'N', 'P', 'Q', 'R', 'S', 'W'];
export const S = (s, ok, why, k, p) => ({ s, ok: !!ok, why, k, p });
const ABCD = '1234', mark = (st) => st.map(({ s, k, p, ok }) => ({ s, k, p, ok }));
/** One statement of the wanted kind among three of the other. */
export const which = (r, ask, st, { want = true, lead = [], q, ...more } = {}) => {
  const a = shuffle(r, st.filter((x) => x.ok === want))[0], b = shuffle(r, st.filter((x) => x.ok !== want)).slice(0, 3); if (!a || b.length < 3) return null;
  const all = shuffle(r, [a, ...b]); if (new Set(all.map((x) => x.s)).size < 4) return null;
  return { kind: 'pick', ask: `${ask} ${q ?? `Which statement is ${want ? 'true' : 'false'}?`}`, options: all.map((x) => x.s), right: all.indexOf(a), steps: [...lead, `${want ? 'True' : 'False'}: ${a.s} ${a.why}`, ...b.map((x) => `${want ? 'False' : 'True'}: ${x.s} ${x.why}`)], data: { st: mark(all), want }, ...more };
};
/** Type the letters of the true ones. */
export const tick = (r, ask, st, { n = 4, lead = [], head = 'Statement', words = ['true', 'false'], ...more } = {}) => {
  const all = sample(r, st, n); if (all.length < n || new Set(all.map((x) => x.s)).size < n) return null;
  return { kind: 'text', ask: `${ask} Type the numbers of the right ones in order, or the word none.`, show: { table: { head: ['', head], rows: all.map((x, i) => [ABCD[i], x.s]) } }, answer: all.map((x, i) => (x.ok ? ABCD[i] : '')).filter(Boolean).join(' ') || 'none', hint: 'like 1 3, or none', steps: [...lead, ...all.map((x, i) => `${ABCD[i]} is ${words[x.ok ? 0 : 1]}. ${x.why}`)], data: { st: mark(all) }, ...more };
};
/** A choice among values: the right one and wrong ones from real mistakes. */
export const K = (r, ask, right, wrongs, steps, more = {}) => { const w = [...new Set(wrongs.map(String))].filter((x) => x !== String(right)); if (w.length < 3) return null; const options = shuffle(r, [String(right), ...sample(r, w, 3)]); return { kind: 'pick', ask, options, right: options.indexOf(String(right)), steps, ...more }; };
/** Find the first line that fails. reasons[0] is the true one; bad is -1 when every line holds. */
export const Fl = (r, claim, lines, bad, reasons, steps, more = {}) => { const because = shuffle(r, reasons); return { kind: 'flaw', ask: 'Find the first line that does not follow, and say why.', claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(reasons[0]), steps, ...more }; };
/** Put a proof in order. */
export const Or = (claim, lines, steps, more = {}) => ({ kind: 'order', ask: 'Put the lines in the order that proves the claim.', claim, lines, steps, ...more });
/** The same when some lines may change places: for each line the lines it must follow, like '- 0 0 12'. */
export const By = (code) => (claim, lines, steps, more = {}) => Or(claim, lines, steps, { needs: code.split(' ').map((x) => (x === '-' ? [] : [...x].map(Number))), ...more });
export const skill = (id, name, lesson, rungs) => ({ id, name, ...(lesson ? { lesson: String(lesson) } : {}), rungs });
