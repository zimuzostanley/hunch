// Helpers for chapters 13 to 22. Builds on lib.js: proofs written as plain text, and a few question shapes.
import { BREAK, choose4, frac, int, pick, proof, proofs, range, red, round, sample, shuffle, tidy } from './lib.js';
export * from './lib.js';
/** TeX without doubled backslashes: t`$\frac{${a}}{2}$`. */
export const t = String.raw;

// ---------- Proofs as text
/**
 * P({ f: 'fgh', n: ['n', 'k'], c: (r, v) => 2 * v.k }, t`...`) makes a proof for the engine in lib.js.
 * @f stands for a drawn value; two draws never give the same letter. One item to a line, marked by how it starts:
 *   C claim            > a line of the argument            T tip (may be repeated)
 *   n - 1 1 2,3        for each line, the lines it must follow
 *   x2 wrong ;; why ;; fix ;; later // lines      line 2 goes wrong; what follows may change too
 *   y4 why ;; fix ;; 1=new // 3=new               other lines change, and line 4 is the first that fails
 *   u3 what            line 3 is the first to use it
 *   d hypothesis ;; example ;; no // no // no ;; why         (a hypothesis starting with ? is a whole question)
 * Returning null from the draw function (or drawing a null value) means: draw again.
 */
export function P(draw, src) {
  const rows = src.split('\n').map((x) => x.trim()).filter(Boolean), of = (c) => rows.filter((x) => x.startsWith(`${c} `)).map((x) => x.slice(2).trim());
  const cut = (x, by) => x.split(by).map((y) => y.trim()).filter(Boolean), marked = (c) => rows.filter((x) => new RegExp(`^${c}\\d`).test(x)).map((x) => [Number(x[1]) - 1, x.slice(2).trim()]);
  const need = of('n')[0]?.split(/\s+/).map((x) => (x === '-' ? [] : x.split(',').map((y) => Number(y) - 1)));
  const known = rows.every((x) => /^([C>Tnd] |[xyu]\d )/.test(x)); if (!known) throw new Error(`proof text: ${rows.find((x) => !/^([C>Tnd] |[xyu]\d )/.test(x))}`);
  return (r) => {
    const v = {}, used = new Set(); for (const [k, from] of Object.entries(draw)) { let x, i = 0; do x = typeof from === 'function' ? from(r, v) : pick(r, typeof from === 'string' ? [...from] : from); while (typeof from !== 'function' && used.has(x) && i++ < 60); if (x === null) return null; v[k] = x; used.add(x); }
    const s = (x) => x.replace(/@\{(\w+)\}|@(\w)/g, (m, a, b, at, all) => { const k = a ?? b; if (!(k in v)) throw new Error(`proof text: no value for ${m}`); let w = `${v[k]}`; if (w.length > 1 && /[_^]$/.test(all.slice(0, at))) return `{${w}}`; const gap = /\\[a-zA-Z]+$/.test(all.slice(0, at)) && /^[a-zA-Z]/.test(w) ? ' ' : ''; return `${gap}${w}${/\\[a-zA-Z]+$/.test(w) && /[a-zA-Z@]/.test(all[at + m.length] ?? '') ? ' ' : ''}`; }), lines = of('>').map(s);
    const faults = [...marked('x').map(([at, x]) => { const [line, why, fix, then] = cut(s(x), ';;'); return [at, line, why, fix, then && cut(then, '//')]; }), ...marked('y').map(([at, x]) => { const [why, fix, subs] = cut(s(x), ';;'), l = [...lines]; for (const y of cut(subs, '//')) l[Number(y[0]) - 1] = y.slice(2).trim(); return { at, lines: l, why, fix }; })];
    return { fixed: true, claim: s(of('C')[0]), lines, faults, uses: marked('u').map(([i, x]) => [s(x), i]), drops: of('d').map((x) => { const [h, ex, no, why] = cut(s(x), ';;'); return [h, ex, cut(no, '//'), why]; }), ...(need && { needs: need }), tip: of('T').map(s) };
  };
}
export { proof, proofs };
/** The two rungs for a proof that stands alone: never the same lines to put in order again and again. */
export const single = ([a, sa], [b, sb], p) => [[a, sa, proof(['next', 'next', 'use'], p)], [b, sb, proof(BREAK, p)]];
/** Handy letter pools. */
export const FH = ['f', 'g', 'u', 'F', 'G', '\\phi', '\\psi'], FN = ['f', 'g', 'h', 'u', 'F', 'G', '\\phi', '\\psi'], IX = ['n', 'k', 'j', 'm'], EP = ['\\varepsilon', '\\eta'], SET = 'ABEFGS', PT = ['a', 'b', 'c', 'p', 'q', 'x_0', 'y_0'];

// ---------- Question shapes
/** A list of claims about drawn objects; the reader types the letters of those that hold. rows: [text, true?, why, data?] */
export function letters(r, ask, rows, tip, { head = 'Object', data } = {}) {
  const L = 'ABCDEF', ok = rows.map((x, i) => (x[1] ? L[i] : '')).join('');
  return { kind: 'text', ask: tidy(ask), answer: ok || 'none', accept: ok ? [ok.split('').join(' '), ok.split('').join(', '), ok.split('').join(' and ')] : ['0', 'no', 'nothing'], hint: 'letters like A C, or none', show: { table: { head: ['', head], rows: rows.map((x, i) => [L[i], tidy(x[0])]) } }, steps: [...rows.map((x, i) => tidy(`${L[i]}: ${x[1] ? 'yes' : 'no'}. ${x[2][0].toUpperCase()}${x[2].slice(1)}`)), ...(tip ? [tidy(tip)] : [])].slice(0, 6), data: data ?? rows.map((x) => x[3]) };
}
/** One question about a drawn object whose answer is one of a fixed set of verdicts. */
export const verdict = (r, ask, right, all, steps, more) => choose4(r, ask, right, all.filter((x) => x !== right), steps, more);
export const fr = ([a, b]) => frac(a, b);
export const add2 = ([a, b], [c, d]) => red(a * d + c * b, b * d), sub2 = (x, y) => add2(x, [-y[0], y[1]]), mul2 = ([a, b], [c, d]) => red(a * c, b * d), div2 = (x, [c, d]) => mul2(x, c < 0 ? [-d, -c] : [d, c]);
/** A matrix in TeX from rows. */
export const M = (rows) => `\\begin{pmatrix}${rows.map((x) => x.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`;
export const V = (...x) => M(x.map((y) => [y]));
export const matmul = (A, B) => A.map((x) => B[0].map((_, j) => x.reduce((s, a, k) => s + a * B[k][j], 0)));
export const det2 = ([[a, b], [c, d]]) => a * d - b * c, tr2 = (A) => A[0][0] + A[1][1];
export const mat2 = (r, lo = -4, hi = 4) => range(2, () => range(2, () => int(r, lo, hi)));
/** n^2 k with k square-free, as TeX of sqrt(m). */
export const surd = (m) => { let a = 1, b = m; for (let i = 2; i * i <= b; i++) while (b % (i * i) === 0) { b /= i * i; a *= i; } return b === 1 ? `${a}` : `${a === 1 ? '' : a}\\sqrt{${b}}`; };
/** Rows for a table numbered 1, 2, ... */
export const listed = (rows) => rows.map((x, i) => [i + 1, x]);
/** n of the pool with at least `least` true and `most` false ones where that can be done. */
export const blend = (r, pool, n = 4) => { const all = shuffle(r, pool), yes = all.filter((x) => x[1]), no = all.filter((x) => !x[1]), k = int(r, Math.max(0, n - no.length), Math.min(n, yes.length)); return shuffle(r, [...yes.slice(0, k), ...no.slice(0, n - k)]); };
/** A coefficient 1 in front of a letter goes, inside TeX only: 1s becomes s, but x_1, 11s and \frac1s stay. A hat at the very end hangs over the edge of its box, so it gets a little room. */
const plain = (x) => x.replace(/\$[^$]*\$/g, (m) => tidy(m.replace(/(\\hat ?(?:\{[^{}]*\}|\\[a-zA-Z]+|[a-zA-Z]))\$$/, '$1\\,$').replace(/(\d)1_\{/g, '$1 \\cdot 1_{').replace(/(^|[^\w.}\\]|\\[a-z]+ )1(?=[a-zA-Z](?![a-z])|\\(?:sqrt|sin|cos|pi|log|ln|int|sum)(?![a-z])|\(|\\left\()/g, (all, a, at, whole) => (/(_\{?|\^)$/.test(whole.slice(0, at + a.length)) ? all : a))));
const deep = (v) => (typeof v === 'string' ? plain(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'data' || k === 'accept' ? x : deep(x)])) : v);
/** How long a string looks once typeset, roughly. */
const looks = (x) => x.replace(/\\(?:frac|mathbb|mathcal|operatorname|text|left|right|quad|,|;)/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\]/g, '').length;
/** Finishes a chapter: every string tidied, and choices where the right one stands out as the longest mostly drawn again. */
export const chapter = (n, title, skills) => ({ n, title, skills: skills.map((s) => ({ ...s, rungs: s.rungs.map(([a, b, f]) => [a, b, Object.assign((r, ...more) => { const q = f(r, ...more); if (!q) return null; if (q.kind === 'pick') { const L = q.options.map(looks), top = Math.max(...L); if (L[q.right] === top && L.filter((x) => x > top - 4).length === 1 && r() < 0.65) return null; } q.steps = q.steps.map((x) => x.replace(/^Without that (.*), that line has nothing to stand on\.$/, 'This line rests on the fact that $1.')); return deep(q); }, { specs: f.specs })]) })) });
/** An upper limit that tidy() leaves alone: ^1 rather than ^{1}. */
export const up = (x) => (`${x}`.length === 1 ? `^${x}` : `^{${x}}`);
/** A TeX factor in front of something: 1 disappears. */
export const cof = (x) => (`${x}` === '1' ? '' : `${x}` === '-1' ? '-' : `${x}`);
export { sample, shuffle, round };
