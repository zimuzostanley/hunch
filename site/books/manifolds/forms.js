// Differential forms with polynomial coefficients: { '0,1': 3xy } is 3xy dx ^ dy. The coefficients are those of lib.js.
import { add2, det, int, mul2, nonzero, pol, polAdd, polAt, polDiff, polMul, polTex, range, sample } from './lib.js';

const ix = (k) => (k === '' ? [] : k.split(',').map(Number)), put = (o, k, p) => { const s = polAdd(o[k] ?? {}, p); if (Object.keys(s).length) o[k] = s; else delete o[k]; return o; };
/** Indices sorted, with the sign of the sorting: 0 when one is repeated. */
const sorted = (a) => { let s = 1; const b = [...a]; for (let i = 0; i < b.length; i++) for (let j = 0; j + 1 < b.length - i; j++) { if (b[j] === b[j + 1]) return [0, b]; if (b[j] > b[j + 1]) { [b[j], b[j + 1]] = [b[j + 1], b[j]]; s = -s; } } return [s, b]; };
const times = (p, c) => Object.fromEntries(Object.entries(p).map(([k, x]) => [k, x * c]));
export const fAdd = (a, b, s = 1) => { const o = { ...a }; for (const [k, p] of Object.entries(b)) put(o, k, times(p, s)); return o; };
export const fScale = (a, c) => Object.fromEntries(Object.entries(a).map(([k, p]) => [k, times(p, c)]));
export const wedge = (a, b) => { const o = {}; for (const [k, p] of Object.entries(a)) for (const [l, q] of Object.entries(b)) { const [s, m] = sorted([...ix(k), ...ix(l)]); if (s) put(o, m.join(), times(polMul(p, q), s)); } return o; };
/** The exterior derivative in n variables. */
export const ext = (a, n) => { const o = {}; for (const [k, p] of Object.entries(a)) for (let i = 0; i < n; i++) { const [s, m] = sorted([i, ...ix(k)]), q = polDiff(p, i); if (s && Object.keys(q).length) put(o, m.join(), times(q, s)); } return o; };
export const iota = (X, a) => { const o = {}; for (const [k, p] of Object.entries(a)) ix(k).forEach((i, at, all) => { if (Object.keys(X[i]).length) put(o, all.filter((_, j) => j !== at).join(), times(polMul(X[i], p), at % 2 ? -1 : 1)); }); return o; };
export const lieForm = (X, a, n) => fAdd(ext(iota(X, a), n), iota(X, ext(a, n)));
const one = (m) => ({ [range(m, () => 0).join()]: 1 });
/** p(F), where F lists polynomials in m variables. */
export const compose = (p, F, m) => Object.entries(p).reduce((s, [k, c]) => polAdd(s, k.split(',').map(Number).reduce((q, e, i) => { for (let j = 0; j < e; j++) q = polMul(q, F[i]); return q; }, times(one(m), c))), {});
export const pullBy = (a, F, m) => Object.entries(a).reduce((s, [k, p]) => fAdd(s, ix(k).reduce((w, i) => wedge(w, Object.fromEntries(range(m).map((j) => [`${j}`, polDiff(F[i], j)]).filter((x) => Object.keys(x[1]).length))), { '': compose(p, F, m) })), {});
/** The coefficient of one product at a point. */
export const at = (a, k, p) => (a[k] ? polAt(a[k], p) : 0);
/** The value of a form at p on vectors. */
export const on = (a, p, vs) => Object.entries(a).reduce((s, [k, q]) => s + polAt(q, p) * (vs.length ? det(vs.map((v) => ix(k).map((i) => v[i]))) : 1), 0);
export const basis = (k, vars = 'xyzw') => ix(k).map((i) => `d${vars[i]}`).join(' \\wedge ');
/** The form in TeX, with brackets round sums. */
export const formTex = (a, vars = 'xyzw') => { let s = ''; for (const [k, p] of Object.entries(a).sort(([x], [y]) => (x > y ? 1 : -1))) { const e = Object.values(p), f = polTex(p, vars), b = basis(k, vars), neg = e.length === 1 && f[0] === '-', c = !b ? f : e.length > 1 ? `(${f})\\,` : ['1', '-1'].includes(f) ? '' : `${neg ? f.slice(1) : f}\\,`; s += s ? ` ${neg ? '-' : '+'} ${c}${b}` : `${neg && b ? '-' : ''}${c}${b}`; } return s || '0'; };
// ---------- Drawn polynomials, fields and the forms that belong to them
export const MON = { 2: [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [0, 2]], 3: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1], [2, 0, 0], [0, 2, 0], [0, 0, 2]] };
export const small = (r, n = 2, k = 2) => pol(sample(r, MON[n], int(r, 1, k)).map((e) => [nonzero(r, -4, 4), ...e])), pnt = (r, n = 2, m = 3) => range(n, () => int(r, -m, m)), show = (p) => `(${p.join(', ')})`, isZero = (p) => !Object.keys(p).length;
/** P dx + Q dy + R dz, and P dy ^ dz + Q dz ^ dx + R dx ^ dy. */
export const oneOfField = (P) => Object.fromEntries(P.map((p, i) => [`${i}`, p]).filter((x) => !isZero(x[1]))), twoOfField = (P) => ({ ...(isZero(P[0]) ? {} : { '1,2': P[0] }), ...(isZero(P[1]) ? {} : { '0,2': times(P[1], -1) }), ...(isZero(P[2]) ? {} : { '0,1': P[2] }) });
/** Terms [polynomial, letters] as a sum in TeX. */
export const sumTex = (list, vars = 'xyzw') => { let s = ''; for (const [f, b] of list) { if (isZero(f)) continue; const g = polTex(f, vars), many = Object.keys(f).length > 1, neg = !many && g[0] === '-', c = many ? `(${g})\\,` : ['1', '-1'].includes(g) ? '' : `${neg ? g.slice(1) : g}\\,`; s += s ? ` ${neg ? '-' : '+'} ${c}${b}` : `${neg ? '-' : ''}${c}${b}`; } return s || '0'; };
export const oneTex = (P, vars = 'xyzw') => sumTex(P.map((f, i) => [f, `d${vars[i]}`]), vars), twoTex = (P) => sumTex(P.map((f, i) => [f, ['dy \\wedge dz', 'dz \\wedge dx', 'dx \\wedge dy'][i]]));
export const divOf = (X) => X.reduce((s, p, i) => polAdd(s, polDiff(p, i)), {}), curlOf = ([P, Q, R]) => [polAdd(polDiff(R, 1), polDiff(Q, 2), -1), polAdd(polDiff(P, 2), polDiff(R, 0), -1), polAdd(polDiff(Q, 0), polDiff(P, 1), -1)];
/** The integral of a polynomial over a box, as [numerator, denominator]. */
export const polBox = (p, box) => Object.entries(p).reduce((s, [k, c]) => add2(s, k.split(',').map(Number).reduce((f, e, i) => mul2(f, [box[i][1] ** (e + 1) - box[i][0] ** (e + 1), e + 1]), [c, 1])), [0, 1]);
/** A form from a list [coefficient, indices, exponents]. */
export const formOf = (list) => list.reduce((s, [c, k, ...e]) => fAdd(s, { [k]: pol([[c, ...e]]) }), {});
