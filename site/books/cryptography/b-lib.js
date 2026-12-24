// Helpers for chapters 21 to 41, on top of lib.js.
import { choices, ecAdd, ecPoints, int, mod, pick, range, sample, shuffle, tick } from './lib.js';
export * from './lib.js';

/** One new skill: id, name, the lesson that teaches it, and its levels [rating, seconds, make]. */
export const K = (id, name, lesson, ...rungs) => ({ id, name, lesson: String(lesson), rungs });
export const tab = (head, rows) => ({ table: { head, rows: rows.map((r) => r.map(String)) } });
export const ABC = 'ABCDEFGH';
/** The right-hand side of a short Weierstrass curve, without printing 0 or a coefficient of 1. */
export const wei = (a, b) => `x^3${a ? ` + ${a === 1 ? '' : a}x` : ''}${b ? ` + ${b}` : ''}`;
export const E = (a, b) => `y^2 = ${wei(a, b)}`;
/** kP in words: P for 1, O for 0. */
export const kP = (k, P = 'P') => (k === 0 ? '\\mathcal{O}' : `${k === 1 ? '' : k}${P}`);
/** Every multiple of P, from 0 (null) to its order less one. */
export const walk = (P, a, p) => { const M = [null]; for (let R = P; R; R = ecAdd(R, P, a, p)) M.push(R); return M; };
export const nonsing = (a, b, p) => mod(4 * a ** 3 + 27 * b * b, p) !== 0;
/** A proof to put in order. needs lists, for each line, the lines it must follow. */
export const Ord = (claim, lines, needs, steps, more = {}) => ({ kind: 'order', ask: 'Put the lines in an order that proves the claim.', claim, lines, needs, steps, ...more });
/** A proof or argument with at most one broken line. variants: [{ claim, lines, bad, because: [true, wrong, wrong], steps }]; the ask says what is wanted. */
export const Bad = (r, { claim, lines, bad = -1, because, steps, data = {} }) => { const b = shuffle(r, because); return { kind: 'flaw', ask: 'Find the first line that does not follow from the claim’s assumptions and the lines before it, and say why.', claim, lines, bad, because: b, right: bad < 0 ? -1 : b.indexOf(because[0]), steps, data }; };
/** A pick from things that are built, not listed: options is a list of [text, isRight]. */
export const Pick = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
/** Rows with letters: give the letters of those that hold. rows: [{ s, ok, why, k }]. n of them are kept, in random order. */
export const rowsQ = (r, ask, rows, more = {}) => tick(r, ask, rows, { n: Math.min(4, rows.length), ...more });
/** A mix with at least one of each truth value, when the list allows it. */
export const mixed = (r, list, n = 4) => { const a = shuffle(r, list.filter((x) => x.ok)), b = shuffle(r, list.filter((x) => !x.ok)), k = Math.max(n - b.length, Math.min(a.length, int(r, 0, n))); return shuffle(r, [...a.slice(0, k), ...b.slice(0, n - k)]); };
/** Everything that follows from a set of known things. rules: [[needed, ...], gained]. */
export const close = (start, rules) => { const k = new Set(start); for (let more = true; more;) { more = false; for (const [need, got] of rules) if (!k.has(got) && need.every((x) => k.has(x))) { k.add(got); more = true; } } return k; };
export const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
export const NAMES = ['Asha', 'Ben', 'Chloe', 'Dan', 'Elena', 'Farid', 'Grace', 'Hugo', 'Ines', 'Jonas', 'Kofi', 'Lena', 'Marek', 'Nadia', 'Omar', 'Petra'];
/** Curves with their points and the order of each point worked out once: [{p, a, b, P, n, by: Map(order -> points)}]. */
export const CURVES = (() => { const out = []; for (const p of [11, 13, 17, 19, 23, 29]) for (let a = 1; a < 7; a++) for (let b = 1; b < 11; b++) { if (!nonsing(a, b, p)) continue; const P = ecPoints(a, b, p); out.push({ p, a, b, P, n: P.length + 1, tex: E(a, b) }); } return out; })();
export { range, sample, shuffle, int, pick, mod };
