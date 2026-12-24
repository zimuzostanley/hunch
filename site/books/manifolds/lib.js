// Shared by every chapter of Manifolds: proofs written as plain text, question shapes and small algebra. Builds on base.js.
import { BREAK, choices, choose4, frac, int, pick, proof, proofs, range, red, round, sample, shuffle, tidy } from './base.js';
export * from './base.js';
/** TeX without doubled backslashes: t`$\frac{${a}}{2}$`. */
export const t = String.raw;

// ---------- Proofs as text
const FUN = ['f', 'g', 'h', 'F', 'G', '\\phi', '\\psi'], PT = [...'pqabxyz'], FORM = ['\\omega', '\\eta', '\\alpha', '\\beta', '\\theta', '\\mu', '\\nu'], CURVE = ['\\gamma', '\\alpha', '\\beta', '\\sigma', '\\delta', 'c', 'x'];
const POOL = { ...Object.fromEntries(FUN.map((x) => [x, FUN])), ...Object.fromEntries([...'pqabxyz'].map((x) => [x, PT])), ...Object.fromEntries([...'uvw'].map((x) => [x, [...'uvwabxy']])), ...Object.fromEntries([...'st'].map((x) => [x, [...'stuvq']])), ...Object.fromEntries([...'nmkijl'].map((x) => [x, [...'nmkijl']])), ...Object.fromEntries([...'UVWO'].map((x) => [x, [...'UVWOAB']])), ...Object.fromEntries([...'MNSQL'].map((x) => [x, [...'MNSQLP']])), ...Object.fromEntries([...'XYZ'].map((x) => [x, [...'XYZVWU']])), ...Object.fromEntries([...'ABCDEJKTR'].map((x) => [x, [...'ABCDEPQST']])), ...Object.fromEntries(FORM.map((x) => [x, FORM])), '\\gamma': CURVE, '\\sigma': ['\\sigma', '\\alpha', '\\beta', '\\rho', '\\phi', '\\psi'], '\\tau': ['\\tau', '\\psi', '\\chi', '\\rho', '\\eta'], c: ['c', '\\gamma', '\\sigma', '\\alpha', '\\beta'], r: [...'rs'], '\\lambda': ['\\lambda', '\\mu', '\\nu'], '\\varepsilon': ['\\varepsilon', '\\eta', '\\delta'], '\\rho': ['\\rho', '\\chi', '\\phi', '\\psi', '\\lambda'] };
const TOKEN = /\\(?:text|operatorname|mathrm|begin|end)\{[^{}]*\}|\\math(?:bb|cal|rm|sf|bf)\s*(?:\{[^{}]*\}|[A-Za-z])|\\[a-zA-Z]+|[a-zA-Z]|@\{\w+\}|@\w/g;
/** The letters of a piece of TeX changed by a table, with the braces and spaces that a longer name needs. */
const swap = (m, to) => { let out = '', at = 0; for (const k of m.matchAll(TOKEN)) { const w = to(k[0]); if (w === undefined) throw new Error(`no value for ${k[0]}`); out += m.slice(at, k.index); at = k.index + k[0].length; if (w === k[0]) { out += w; continue; } if (w.length > 1 && /[_^]$/.test(out)) { out += `{${w}}`; continue; } if (/^[a-zA-Z]/.test(w) && /\\[a-zA-Z]+$/.test(out)) out += ' '; out += w; if (/\\[a-zA-Z]+$/.test(w) && /[a-zA-Z@]/.test(m[at] ?? '')) out += ' '; } return out + m.slice(at); };
const letterFor = (r, vars, used, own = {}) => { const to = {}, taken = new Set(used); for (const x of vars) { const free = (own[x] ?? POOL[x]).filter((y) => !taken.has(y)); to[x] = free.length ? pick(r, free) : x; taken.add(to[x]); } return to; };
const strings = (v, f) => (typeof v === 'string' ? f(v) : Array.isArray(v) ? v.map((x) => strings(x, f)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ['data', 'kind', 'answer', 'accept', 'code', 'plot', 'graph'].includes(k) ? x : strings(x, f)])) : v);
/** A question asked with other letters each time: fresh('\\gamma t', maker). Only letters inside TeX change, never to one in use. */
export const fresh = (names, f) => (r) => { const q = f(r); if (!q) return q; const used = new Set(), vars = names.split(' '); strings(q, (s) => { for (const m of s.match(/\$[^$]*\$/g) ?? []) for (const k of m.match(TOKEN) ?? []) used.add(k); return s; }); const here = vars.filter((x) => used.has(x)); here.forEach((x) => used.delete(x)); const to = letterFor(r, here, used); return strings(q, (s) => s.replace(/\$[^$]*\$/g, (m) => swap(m, (k) => to[k] ?? k))); };
/**
 * P('f p M', t`...`, { k: (r, v) => int(r, 2, 9) }) makes a proof for the engine in base.js. The letters named first are drawn
 * afresh each time from letters of the same sort, the same way all through, never one the text already uses. @k is a drawn value.
 * A name list that starts with ! keeps every letter not named. \gamma, \psi, L and \varepsilon are otherwise drawn too.
 * A name may bring its own choices: 'u:u|s|x'. A name list that starts with ! keeps every letter not named.
 *   C claim            > a line of the argument            T tip (may be repeated)
 *   n - 1 1 2,3        for each line, the lines it must follow
 *   x2 wrong ;; why ;; fix ;; later // lines      line 2 goes wrong; what follows may change too
 *   y4 why ;; fix ;; 1=new // 3=new               other lines change, and line 4 is the first that fails
 *   u3 what            line 3 is the first to use it
 *   f a what           a fact with a letter. n - 1,a 2,a lists it wherever it is used, and the first of those lines is worked out
 *   F $i$ $E$          letters that belong to no line, such as a running index, for the checks in test/books/manifolds/guard.js
 *   d hypothesis ;; example ;; no // no // no ;; why         (a hypothesis starting with ? is a whole question)
 */
export function P(names, src, draw = {}) {
  const rows = src.split('\n').map((x) => x.trim()).filter(Boolean), of = (c) => rows.filter((x) => x.startsWith(`${c} `)).map((x) => x.slice(2).trim()), vars = names.replace('!', '').split(' ').filter(Boolean); if (names[0] !== '!') for (const x of ['\\gamma', '\\psi', 'L', '\\varepsilon']) if (!vars.includes(x) && src.includes(x)) vars.push(x);
  const cut = (x, by) => x.split(by).map((y) => y.trim()).filter(Boolean), marked = (c) => rows.filter((x) => new RegExp(`^${c}\\d`).test(x)).map((x) => [Number(x[1]) - 1, x.slice(2).trim()]);
  const wants = of('n')[0]?.split(/\s+/).map((x) => x.split(',')), need = wants?.map((x) => x.filter((y) => /^\d/.test(y)).map((y) => Number(y) - 1)), odd = rows.find((x) => !/^([C>TndfF] |[xyu]\d )/.test(x)); if (odd) throw new Error(`proof text: ${odd}`);
  const facts = of('f').map((x) => [x.slice(1).trim(), (wants ?? []).findIndex((w) => w.includes(x[0]))]); if (facts.some(([, i]) => i < 0)) throw new Error(`a fact that no line uses: ${facts.find(([, i]) => i < 0)[0]}`);
  const own = {}; vars.forEach((x, i) => { const at = x.indexOf(':'); if (at > 0) { vars[i] = x.slice(0, at); own[vars[i]] = x.slice(at + 1).split('|'); } });
  const used = new Set(); for (const m of src.match(/\$[^$]*\$/g) ?? []) for (const k of m.match(TOKEN) ?? []) used.add(k); for (const v of vars) { if (!POOL[v] && !own[v]) throw new Error(`no letters for ${v}`); used.delete(v); }
  return (r) => {
    const v = {}, to = letterFor(r, vars, used, own);
    for (const [k, f] of Object.entries(draw)) { v[k] = f(r, v); if (v[k] === null) return null; }
    const inTex = (m) => { let out = '', at = 0; for (const k of m.matchAll(TOKEN)) { const w = k[0][0] === '@' ? `${v[k[0].replace(/[@{}]/g, '')]}` : to[k[0]] ?? k[0]; if (w === 'undefined') throw new Error(`no value for ${k[0]}`); out += m.slice(at, k.index); at = k.index + k[0].length; if (w === k[0]) { out += w; continue; } if (w.length > 1 && /[_^]$/.test(out)) { out += `{${w}}`; continue; } if (/^[a-zA-Z]/.test(w) && /\\[a-zA-Z]+$/.test(out)) out += ' '; out += w; if (/\\[a-zA-Z]+$/.test(w) && /[a-zA-Z@]/.test(m[at] ?? '')) out += ' '; } return out + m.slice(at); };
    const s = (x) => x.replace(/\$[^$]*\$|@\{\w+\}|@\w/g, inTex), lines = of('>').map(s);
    const faults = [...marked('x').map(([at, x]) => { const [line, why, fix, then] = cut(s(x), ';;'); return [at, line, why, fix, then && cut(then, '//')]; }), ...marked('y').map(([at, x]) => { const [why, fix, subs] = cut(s(x), ';;'), l = [...lines]; for (const y of cut(subs, '//')) l[Number(y[0]) - 1] = y.slice(2).trim(); return { at, lines: l, why, fix }; })];
    return { fixed: true, claim: s(of('C')[0]), lines, faults, uses: [...marked('u').map(([i, x]) => [s(x), i]), ...facts.map(([x, i]) => [s(x), i])], free: of('F').map(s), drops: of('d').map((x) => { const [h, ex, no, why] = cut(s(x), ';;'); return [h, ex, cut(no, '//'), why]; }), ...(need && { needs: need }), tip: of('T').map(s) };
  };
}
/** The two rungs for a proof that stands alone: never the same lines to put in order again and again. */
export const single = ([a, sa], [b, sb], p) => [[a, sa, proof(['next', 'next', 'use'], p)], [b, sb, proof(BREAK, p)]];
export { proof, proofs };

/** A right-angled triangle [a, b, c] with whole sides, c up to max. */
export const trip = (r, max = 90) => { for (;;) { const m = int(r, 2, max > 200 ? 26 : 14), n = int(r, 1, m - 1); if ((m * n) % 2 || range(n - 1).some((i) => m % (i + 2) === 0 && n % (i + 2) === 0)) continue; const c = m * m + n * n; if (c > max) continue; const k = int(r, 1, Math.min(20, Math.floor(max / c))); const a = [k * (m * m - n * n), 2 * k * m * n]; return r() < 0.5 ? [a[0], a[1], c * k] : [a[1], a[0], c * k]; } };
// ---------- Question shapes
/** A list of claims about drawn objects; the reader types the letters of those that hold. rows: [text, true?, why, data?] */
export function letters(r, ask, rows, tip, { head = 'Object', data } = {}) {
  const L = 'ABCDEF', ok = rows.map((x, i) => (x[1] ? L[i] : '')).join('');
  return { kind: 'text', ask: tidy(ask), answer: ok || 'none', accept: ok ? [ok.split('').join(' '), ok.split('').join(', '), ok.split('').join(' and ')] : ['0', 'no', 'nothing'], hint: 'letters like A C, or none', show: { table: { head: ['', head], rows: rows.map((x, i) => [L[i], tidy(x[0])]) } }, steps: [...rows.map((x, i) => tidy(`${L[i]}: ${x[1] ? 'yes' : 'no'}. ${x[2][0].toUpperCase()}${x[2].slice(1)}`)), ...(tip ? [tidy(tip)] : [])].slice(0, 6), data: data ?? rows.map((x) => x[3]) };
}
/** One question whose answer is one of a fixed set of verdicts, all of them shown (up to four). */
export const verdict = (r, ask, right, all, steps, more) => choose4(r, ask, right, all.filter((x) => x !== right), steps, more);
/** The same with two or three verdicts, always in the order given. */
export const among = (ask, options, right, steps, more) => ({ kind: 'pick', ask: tidy(ask), options: options.map(tidy), right: typeof right === 'number' ? right : options.indexOf(right), steps: steps.map(tidy), ...more });
export const fr = ([a, b]) => frac(a, b);
export const add2 = ([a, b], [c, d]) => red(a * d + c * b, b * d), sub2 = (x, y) => add2(x, [-y[0], y[1]]), mul2 = ([a, b], [c, d]) => red(a * c, b * d), div2 = (x, [c, d]) => mul2(x, c < 0 ? [-d, -c] : [d, c]);
export const M = (rows) => `\\begin{pmatrix}${rows.map((x) => x.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`, V = (...x) => M(x.map((y) => [y])), pt = (...x) => `(${x.join(', ')})`;
export const matmul = (A, B) => A.map((x) => B[0].map((_, j) => x.reduce((s, a, k) => s + a * B[k][j], 0))), det2 = ([[a, b], [c, d]]) => a * d - b * c, tr2 = (A) => A[0][0] + A[1][1], transpose = (A) => A[0].map((_, j) => A.map((x) => x[j]));
export const mat2 = (r, lo = -4, hi = 4) => range(2, () => range(2, () => int(r, lo, hi))), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
export const det = (A) => (A.length === 1 ? A[0][0] : A.length === 2 ? det2(A) : A[0].reduce((s, x, j) => (x ? s + (j % 2 ? -1 : 1) * x * det(A.slice(1).map((y) => y.filter((_, k) => k !== j))) : s), 0));
/** n^2 k with k square-free, as TeX of sqrt(m). */
export const surd = (m) => { let a = 1, b = m; for (let i = 2; i * i <= b; i++) while (b % (i * i) === 0) { b /= i * i; a *= i; } return b === 1 ? `${a}` : `${a === 1 ? '' : a}\\sqrt{${b}}`; };
/** a over b times pi, in TeX: piOver(3, 2) is \frac{3\pi}{2}. */
export const piOver = (a, b = 1) => { const [n, d] = red(a, b); if (!n) return '0'; const top = `${n === 1 ? '' : n === -1 ? '-' : n}\\pi`; return d === 1 ? top : `${n < 0 ? '-' : ''}\\frac{${top.replace('-', '')}}{${d}}`; };
/** A sum of terms [coefficient, letters], in TeX; "0" when all vanish. */
export const terms = (list) => { let s = ''; for (const [a, x = ''] of list) { if (!a) continue; const n = Math.abs(a), k = n === 1 && x ? '' : `${n}`; s += s ? ` ${a < 0 ? '-' : '+'} ${k}${x}` : `${a < 0 ? '-' : ''}${k}${x}`; } return s || '0'; };
/** x^a y^b ... as TeX, leaving out powers 0 and 1. */
export const mono = (e, vars = 'xyzw') => e.map((k, i) => (k ? `${vars[i]}${k > 1 ? `^${k > 9 ? `{${k}}` : k}` : ''}` : '')).join('');
// ---------- Polynomials in several letters: { '2,1': 3 } is 3x^2y.
export const pol = (list) => { const o = {}; for (const [c, ...e] of list) { const k = e.join(','); o[k] = (o[k] ?? 0) + c; if (!o[k]) delete o[k]; } return o; };
export const polAdd = (a, b, s = 1) => { const o = { ...a }; for (const [k, c] of Object.entries(b)) { o[k] = (o[k] ?? 0) + s * c; if (!o[k]) delete o[k]; } return o; };
export const polMul = (a, b) => { const o = {}; for (const [k, c] of Object.entries(a)) for (const [l, d] of Object.entries(b)) { const m = l.split(',').map(Number), e = k.split(',').map((x, i) => Number(x) + m[i]).join(','); o[e] = (o[e] ?? 0) + c * d; if (!o[e]) delete o[e]; } return o; };
export const polDiff = (a, i) => { const o = {}; for (const [k, c] of Object.entries(a)) { const e = k.split(',').map(Number); if (!e[i]) continue; const d = c * e[i]; e[i]--; o[e.join(',')] = (o[e.join(',')] ?? 0) + d; } return o; };
export const polAt = (a, x) => Object.entries(a).reduce((s, [k, c]) => s + c * k.split(',').reduce((p, e, i) => p * x[i] ** Number(e), 1), 0);
export const polTex = (a, vars = 'xyzw') => terms(Object.entries(a).map(([k, c]) => [c, k.split(',').map(Number)]).sort((p, q) => q[1].reduce((s, x) => s + x, 0) - p[1].reduce((s, x) => s + x, 0) || (q[1].join() > p[1].join() ? 1 : -1)).map(([c, e]) => [c, mono(e, vars)]));

/** Rows for a table numbered 1, 2, ... */
export const listed = (rows) => rows.map((x, i) => [i + 1, x]);
/** n of the pool, with the number of true ones itself drawn. */
export const blend = (r, pool, n = 4) => { const all = shuffle(r, pool), yes = all.filter((x) => x[1]), no = all.filter((x) => !x[1]), k = int(r, Math.max(0, n - no.length), Math.min(n, yes.length)); return shuffle(r, [...yes.slice(0, k), ...no.slice(0, n - k)]); };
/** One maker of several, asked until it gives something. */
export const oneOf = (...fs) => (r) => pick(r, fs)(r);
/** A coefficient 1 in front of a letter goes, inside TeX only: 1s becomes s, but x_1, 11s and \frac1s stay. */
const plain = (x) => x.replace(/\$[^$]*\$/g, (m) => tidy(m.replace(/(\d)1_\{/g, '$1 \\cdot 1_{').replace(/(^|[^\w.}\\]|\\[a-z]+ )1(?=[a-zA-Z](?![a-z])|\\(?:sqrt|sin|cos|pi|log|ln)\b)/g, (all, a, at, whole) => (/(_\{?|\^)$/.test(whole.slice(0, at + a.length)) ? all : a))));
const deep = (v) => (typeof v === 'string' ? plain(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'data' || k === 'accept' || k === 'code' ? x : deep(x)])) : v);
/** How long a string looks once typeset, roughly. */
const looks = (x) => x.replace(/\\(?:frac|mathbb|mathcal|operatorname|text|left|right|quad|,|;)/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\]/g, '').length;
/** Finishes a chapter: every string tidied, and choices where the right one stands out as the longest mostly drawn again. */
export const chapter = (n, title, skills) => ({ n, title, skills: skills.map((s) => ({ ...s, rungs: s.rungs.map(([a, b, f]) => [a, b, (r, ...more) => { const q = f(r, ...more); if (!q) return null; if (q.kind === 'pick' && q.options.length > 3) { const L = q.options.map(looks), top = Math.max(...L); if (L[q.right] === top && L.filter((x) => x > top - 4).length === 1 && r() < 0.85) return null; } q.steps = q.steps.map((x) => x.replace(/^Without that (.*), that line has nothing to stand on\.$/, 'This line rests on the fact that $1.')); return deep(q); }]) })) });
export const cof = (x) => (`${x}` === '1' ? '' : `${x}` === '-1' ? '-' : `${x}`);
export { choices, sample, shuffle, round };
