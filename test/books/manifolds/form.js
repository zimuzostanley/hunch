// Forms as things that eat arrows: read from TeX, differentiated by differences, multiplied by summing over orders.
import { ev, range } from './kit.js';
import { add, d1, det, dot, jac } from './geo.js';

export const unit = (n) => range(n, (i) => range(n, (j) => +(i === j)));
/** The degree of a form written in TeX. */
export const degree = (s) => Math.max(0, ...[...s.matchAll(/d[a-z](?: \\wedge d[a-z])*/g)].map((m) => m[0].split('\\wedge').length));
/** A form from its TeX: f(p, vectors). Each product dx ^ dy becomes one letter, whose value is a determinant. more: values of other letters. */
export const formFn = (s, vars = 'xyz') => { const chains = [], src = s.replace(/d[a-z](?: \\wedge d[a-z])*/g, (m) => { chains.push(m.split('\\wedge').map((x) => vars.indexOf(x.trim()[1]))); return `(${'ABCDEFGHIJKLMNOP'[chains.length - 1]})`; }); return (p, vs = [], more = {}) => { const v = { ...more }; [...vars].forEach((c, i) => { v[c] = p[i] ?? 0; }); chains.forEach((c, i) => { v['ABCDEFGHIJKLMNOP'[i]] = det(vs.map((w) => c.map((j) => w[j] ?? 0))); }); return ev(src, v); }; };
/** d of a form, on arrows that are kept constant. */
export const dForm = (w) => (p, vs) => vs.reduce((s, v, i) => s + (i % 2 ? -1 : 1) * d1((h) => w(add(p, v, h), vs.filter((_, j) => j !== i)), 0), 0);
const splits = (n, k) => { const out = []; for (let m = 0; m < 1 << n; m++) { const a = range(n).filter((i) => (m >> i) & 1), b = range(n).filter((i) => !((m >> i) & 1)); if (a.length !== k) continue; let s = 1; for (const i of a) for (const j of b) if (i > j) s = -s; out.push([a, b, s]); } return out; };
/** The product of a form of degree k with another one. */
export const wedgeFn = (a, k, b) => (p, vs) => splits(vs.length, k).reduce((s, [I, J, e]) => s + e * a(p, I.map((i) => vs[i])) * b(p, J.map((j) => vs[j])), 0);
/** The Lie derivative: the coefficients move along X, and each arrow is carried along to first order. */
export const lieFn = (X, w) => (p, vs) => { const A = jac(X, p), mv = (v) => A.map((r) => dot(r, v)); return d1((h) => w(add(p, X(p), h), vs), 0) + vs.reduce((s, v, i) => s + w(p, vs.map((u, j) => (i === j ? mv(v) : u))), 0); };
// ---------- Forms with constant coefficients on R^n: a table from sets of indices, written as bits, to numbers.
export const times = (a, b) => { const o = new Map(); for (const [k, x] of a) for (const [l, y] of b) { if (k & l) continue; let s = 1; for (let i = 0; i < 12; i++) if ((k >> i) & 1) for (let j = 0; j < i; j++) if ((l >> j) & 1) s = -s; o.set(k | l, (o.get(k | l) ?? 0) + s * x * y); } return o; };
export const equal = (a, b) => [...new Set([...a.keys(), ...b.keys()])].every((k) => Math.abs((a.get(k) ?? 0) - (b.get(k) ?? 0)) < 1e-9);
export const generic = (n, k) => { const o = new Map(); let c = 1; for (let m = 0; m < 1 << n; m++) { let b = 0; for (let i = 0; i < n; i++) b += (m >> i) & 1; if (b === k) { c = (c * 7 + 3) % 31; o.set(m, c - 15.5); } } return o; };
