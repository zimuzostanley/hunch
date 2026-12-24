// Helpers shared by every part of the calculus book: tidy TeX, exact fractions, small polynomial tools.
import { choices, choose, fact, frac, gcd, int, pick, poly, round, sample, shuffle } from '../kit.js';
/** A whole number that is not 0. It always ends, whatever r does. */
export const nonzero = (r, lo, hi) => { for (let i = 0; i < 12; i++) { const x = int(r, lo, hi); if (x) return x; } return hi || lo; };
export { choices, choose, fact, frac, gcd, int, pick, poly, round, sample, shuffle };

// ---------- Problems
const OVER1 = /([+-] ?)?\\frac\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}\{1\}/g, TOP = /\{[^{}]*\}|\([^()]*\)/g;
const outer = (a) => { let t = a; for (let i = 0; i < 4; i++) t = t.replace(TOP, 'x'); return t; };
/** Writes a fraction over 1 as its top. A sum keeps brackets where something multiplies it or is taken from it. */
export const flat = (s) => s.replace(OVER1, (m, sign = '', a, at, all) => {
  const left = all.slice(0, at), right = all.slice(at + m.length), minus = a[0] === '-', sum = /.[+-]/.test(outer(a).trim());
  const joins = /[\w)}\]] *$/.test(left) && !/\\(?:to|le|ge|ne|neq|approx|quad|pm) *$/.test(left), after = /^ ?(?:[\w({^]|\\(?!right|to|le|ge|ne|approx|quad|pm|end|[\\ ,;}]))/.test(right);
  if (sign && minus && !sum && joins) return `${sign[0] === '-' ? '+' : '-'}${sign.slice(1)}${a.slice(1).trimStart()}`;
  const before = sign ? minus || sign === '-' || sign === '- ' : joins;
  return sign + ((sum && (before || after)) || (minus && before) ? `(${a})` : !sign && /[A-Za-z]$/.test(left) && /^\w/.test(a) ? ` ${a}` : a);
});
/** 1x becomes x, x^1 becomes x, and a minus after a times sign gets brackets. The 1 of a fraction, a limit or an index stays. */
export const ONES = [
  [/(?<![\d.^_]|frac)1(?=(?:[a-zXYTN]|\\(?:pi|left|ln|sin|cos|tan|arctan|sqrt|theta|lambda|omega))(?![a-zA-Z]))/g, ''],
  [/(?<=[+\-=$(] ?)1\((?!\d)/g, '('],
  [/(?<=[a-zA-Z)\]])(?<!_\w)\^(?:\{1\}|1(?![\d,./]))/g, ''],
  [/(\\times|\\cdot) ?-(\d+(?:\.\d+)?)(?![\d.^])/g, '$1 (-$2)'],
  [/(^\$?|[=({|+] ?)(-?)\\,(?=\\)/g, '$1$2'], [/(?<![\^_{])(\\frac\{[^{}]*\}\{[^{}]*\})(?=\^)/g, '\\left($1\\right)'],
];
/** Tidies generated TeX: a/1 becomes a, 1x becomes x, + -3 becomes - 3, +0 goes, and long decimals are rounded. */
export const TIDY = [
  [/\d+\.\d{9,}/g, (x) => `${round(Number(x), 6)}`],
  [/^.*$/s, flat],
  [/\{\(([xt])\)(?=\^)/g, '{$1'],
  ...ONES,
  [/(?<=[\w)}\]'|!]) ?[+-] ?0(?= ?(?:[$+\-)\]}=<>,|;&]|\\(?:right|to|le|ge|approx|quad|pm|end|\\|,)))/g, ''],
  [/\\left\((-?\d+)\\right\)/g, '($1)'],
  [/(?<![a-zA-Z{}')\]\\])\(([xtnk])\)/g, '$1'],
  [/\+ -(?=[\d\\a-z])/g, '- '], [/- -(?=\d)/g, '+ '],
  [/(= [^=$]+?) \1(?=[$,])/g, '$1'], [/\$([^=$]+?) = \1\$/g, '$$$1$$'],
  [/  +/g, ' '],
];
/** The tests listen here: seen(before, after) hears every text that is tidied. */
export const watch = { seen: null };
export const once = (s) => TIDY.reduce((t, [a, b]) => t.replace(a, b), s), tidyTex = (s) => { const t = s.replace(/\$[^$]*\$/g, (m) => once(once(m))); watch.seen?.(s, t); return t; };
export const num = (ask, answer, steps, more) => ({ kind: 'num', ask: tidyTex(ask), answer: round(answer, 9), steps: steps.map(tidyTex), ...more });
/** fields: [label, answer, near?] */
export const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask: tidyTex(ask), fields: fields.map(([label, x, near]) => ({ label, answer: round(x, 9), ...(near && { near }) })), steps: steps.map(tidyTex), ...more });
export const red = (n, d) => { const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); return [n / g || 0, d / g]; };
export const tidy = (d) => [1, 2, 4, 5, 8, 10, 20, 25].includes(d);
/** n/d as a number when it's a short decimal, otherwise as a numerator and a denominator. */
export const ratio = (ask, n, d, steps, more) => {
  [n, d] = red(n, d); if (tidy(d)) return num(ask, n / d, steps, more);
  return nums(`${ask} Give a fraction in lowest terms${n < 0 ? ', with any minus sign on top' : ''}.`, [['Numerator', n], ['Denominator', d]], steps, more);
};
/** True when n/d is a short decimal, so it can be one of several fields. */
export const clean = (n, d) => tidy(red(n, d)[1]);

// ---------- TeX
export const sg = (n) => (n < 0 ? `-${-n}` : `+${n}`);
export const co = (a) => (a === 1 ? '' : a === -1 ? '-' : `${a}`);
export const pw = (x, n) => (n === 1 ? x : `${x}^{${n}}`);
/** a times s, or nothing when a is 0. */
export const term = (a, s = '') => (!a ? '' : s ? `${co(a)}${s}` : `${a}`);
export const plus = (...t) => t.filter(Boolean).map((x, i) => (i && !x.startsWith('-') ? `+${x}` : x)).join('') || '0';
/** (x - a), or x when a is 0. */
export const off = (a, x = 'x') => (a ? `(${x}${sg(-a)})` : x);
export const bare = (a, x = 'x') => (a ? `${x}${sg(-a)}` : x);
export const par = (n) => (n < 0 || `${n}`[0] === '-' ? `(${n})` : `${n}`);
export const cases = (...rows) => `\\begin{cases} ${rows.map(([f, c]) => `${f} & ${c}`).join(' \\\\ ')} \\end{cases}`;
export const fr = (n, d) => frac(...red(n, d));
export const lim = (to) => `\\lim_{x \\to ${to}}`;

// ---------- Numbers
export const P = (c, x) => c.reduce((s, a) => s * x + a, 0);
export const D = (c) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
export const mul = (a, b) => { const c = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { c[i + j] += x * y; })); return c; };
export const roots = (...rs) => rs.reduce((c, a) => mul(c, [1, -a]), [1]);
export const sum = (n, f, from = 1) => { let s = 0; for (let i = from; i <= n; i++) s += f(i); return s; };
export const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
export const triple = (r, k = 1) => { const [a, b, c] = pick(r, TRIPLES.slice(0, 3)), m = int(r, 1, k); return r() < 0.5 ? [a * m, b * m, c * m] : [b * m, a * m, c * m]; };
export const curve = (f, lo, hi, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const x = lo + ((hi - lo) * i) / n; return [round(x, 3), round(f(x), 3)]; });
export const distinct = (...a) => new Set(a).size === a.length;
export const several = (r, lo, hi, k) => { const s = new Set(); for (let i = 0; i < 60 && s.size < k; i++) s.add(int(r, lo, hi)); for (let x = lo; x <= hi && s.size < k; x++) s.add(x); return [...s]; };
export const inOrder = (a) => [...a].sort((x, y) => x - y);

export const DX = (v = 'x') => `\\,d${v}`;
export const int_ = (a, b) => `\\int_{${a}}^{${b}}`;
export const vec = (...c) => `(${c.join(',\\ ')})`;
