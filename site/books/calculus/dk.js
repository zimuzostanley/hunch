// Builders for the deeper pass: choices, proofs to order, arguments with one planted fault, and plots to read.
import { choices, int, pick, round, sample, shuffle } from './lib.js';

export const pickQ = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
export const textQ = (ask, answer, hint, steps, more = {}) => ({ kind: 'text', ask, answer, hint, steps, ...more });
export const orderQ = (claim, lines, steps, more = {}) => ({ kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim, lines, steps, ...more });
/**
 * An argument with at most one planted fault. `lines` is the sound argument. Each fault is
 * { at, line, why, fix, then? }: line replaces lines[at], `then` replaces the lines after it (so that they follow from
 * the faulty one), or `all` gives every line when the set-up differs too; why is the true reason and fix says what the line should have been. `decoys` are plausible wrong reasons.
 */
/** About how long a text looks when it is set. */
export const wide = (s) => String(s).replace(/\\(?:text|operatorname|mathbf|mathrm)\{([^}]*)\}/g, '$1').replace(/\\(?:left|right|quad|[dt]?frac|[,;!])/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\]/g, '').trim().length;
/** Two wrong reasons to stand beside the right one. Now it is the longest of the three, now the shortest, now neither, so that length tells nothing. */
function beside(r, why, decoys) { const w = wide(why), all = shuffle(r, decoys.filter((d) => d !== why)), more = all.filter((d) => wide(d) >= w), less = all.filter((d) => wide(d) < w), n = int(r, 0, 2); return [...more.slice(0, n), ...less.slice(0, 2 - n), ...more.slice(n), ...less.slice(2 - n)].slice(0, 2); }
export function flawQ(r, { claim, lines, faults, decoys, steps = [], sound = 0.12, show, data, ask = 'Find the first line that does not follow.' }) {
  const more = { ...(show && { show }), ...(data && { data }) }, f = r() < sound ? null : pick(r, faults);
  if (!f) return { kind: 'flaw', ask, claim, lines, bad: -1, because: sample(r, decoys, 3), right: -1, steps: [...steps, 'Every line follows from the ones before it.'].slice(-6), ...more };
  const out = f.all ?? [...lines.slice(0, f.at), f.line, ...(f.then ?? lines.slice(f.at + 1))], because = shuffle(r, [f.why, ...beside(r, f.why, decoys)]);
  return { kind: 'flaw', ask, claim, lines: out, bad: f.at, because, right: because.indexOf(f.why), steps: [...steps, `Line ${f.at + 1} is where it fails. ${f.why}.`, f.fix].filter(Boolean).slice(-6), ...more };
}
/** Points along y = f(x), leaving out anything not finite or far outside [lo, hi] in height. */
export const trace = (f, a, b, n = 60, lo = -1e3, hi = 1e3) => { const out = []; for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = f(x); if (Number.isFinite(y) && y >= lo && y <= hi) out.push([round(x, 3), round(y, 3)]); } return out; };
/** A plot of several functions on [a, b], with heights from lo to hi. points are [x, y, label]. */
export const plotOf = (fs, [a, b], [lo, hi], points = [], n = 60) => ({ plot: { x: [a, b], y: [lo, hi], curves: fs.map((f) => (Array.isArray(f) ? f : trace(f, a, b, n, lo - (hi - lo), hi + (hi - lo)))), points } });
/** The letters A, B, C, ... */
export const AZ = 'ABCDEFGH';
/** A permutation of 0..n-1. */
export const perm = (r, n) => shuffle(r, Array.from({ length: n }, (_, i) => i));
export const signed = (x) => (x < 0 ? `-${-x}` : `+${x}`);
/** x - a as TeX, or x + 3, or just x. */
export const xm = (a, x = 'x') => (a === 0 ? x : a > 0 ? `${x} - ${a}` : `${x} + ${-a}`);
export const paren = (a) => (a < 0 ? `(${a})` : `${a}`);
/** k times a symbol: 1 gives s, -1 gives -s, 0 gives nothing. */
export const times = (k, s) => (k === 0 ? '' : k === 1 ? s : k === -1 ? `-${s}` : `${k}${s}`);
/** Joins signed terms: join(['2x', '-3', '']) is 2x - 3. */
export const join = (...t) => t.flat().filter(Boolean).map((x, i) => (i ? (String(x).startsWith('-') ? ` - ${String(x).slice(1)}` : ` + ${x}`) : `${x}`)).join('') || '0';
export const yesNo = (b) => (b ? 'Yes' : 'No');
export { int, pick, sample, shuffle, round, choices };
/** Like plotOf for one function that breaks at the given poles: each piece is its own curve. */
export const brokenPlot = (f, [a, b], [lo, hi], poles, points = []) => { const cuts = [a, ...poles.filter((p) => p > a && p < b).sort((x, y) => x - y), b], h = (b - a) / 4000, far = 3 * (hi - lo); return { plot: { x: [a, b], y: [lo, hi], points, curves: cuts.slice(1).map((c, i) => trace(f, cuts[i] + h, c - h, 90, lo - far, hi + far)).filter((c) => c.length > 1) } }; };
