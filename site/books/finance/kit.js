// Helpers shared by the finance chapters.
export * from '../kit.js';
import { fmt, pick, round, sample, shuffle } from '../kit.js';

export const P = (x, d = 4) => String(round(x, d)).replace('-', '−'); // plain text
export const X = (x, d = 4) => String(round(x, d)); // inside TeX
export const big = (x) => X(x, 2).replace(/^(-?\d+)/, (n) => n.replace(/\B(?=(\d{3})+$)/g, '{,}')); // inside TeX, with commas
export const gbp = (x) => (x < 0 ? '−£' : '£') + fmt(Math.abs(x)).replace('−', '');
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const clean = (x, d = 2) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
export const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const distinct = (a) => new Set(a).size === a.length;
/** A question may be [words, rows]: the rows become a table of facts. */
export const facts = (ask) => (Array.isArray(ask) ? { ask: ask[0], ...table(['Item', 'Value'], ask[1].filter(Boolean)) } : { ask });
export const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ...facts(ask), answer: round(answer, 6), steps, ...more, ...(more.near ? { near: round(more.near, 5) } : {}) });
export const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ...facts(ask), fields: fields.map(([label, answer, near]) => ({ label, answer: round(answer, 6), ...(near ? { near: round(near, 5) } : {}) })), steps, ...more });
export const table = (head, rows) => ({ show: { table: { head, rows } } });
export const par = (x) => (x < 0 ? `(${X(x)})` : X(x));

export function flawed(r, ask, claim, parts, spare) {
  const can = parts.map((p, i) => (p[1] ? i : -1)).filter((i) => i >= 0), bad = r() < 0.2 ? -1 : pick(r, can);
  const lines = parts.map((p, i) => (i === bad ? p[1] : p[0])), whys = [...new Set([...can.map((i) => parts[i][2]), ...spare])];
  const because = bad < 0 ? sample(r, whys, 3) : shuffle(r, [parts[bad][2], ...sample(r, whys.filter((w) => w !== parts[bad][2]), 2)]);
  return { kind: 'flaw', ask, claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(parts[bad][2]), steps: bad < 0 ? ['Each line follows from the ones before it, and the arithmetic checks.', 'No line fails.'] : [`Line ${bad + 1} is the first to fail. ${parts[bad][2]}`, `It should read: ${parts[bad][0]}`] };
}
export const PLACES = ['Goma', 'Kisangani', 'Accra', 'Lusaka', 'Kampala', 'Dakar', 'Mwanza', 'Blantyre'];
export const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// ---------- Added in the second pass
import { choices } from '../kit.js';
/** A choice question, or null when the wrong answers are not all different. */
export const pickq = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ...facts(ask), ...c, steps, ...more }; };
/** Lines to put in order. Only the claim is shown above them, so it carries the whole question. */
export const orderq = (claim, lines, steps, more = {}) => ({ kind: 'order', ask: claim, claim, lines, steps, ...more });
/** A flaw question whose claim carries the whole question (the ask is not shown for this kind). */
export const flawq = (r, claim, parts, spare = [], more = {}) => ({ ...flawed(r, claim, claim, parts, spare), ...more });
/** Signed money in words: "up £300", "down £40", "unchanged". */
export const moved = (x, unit = '') => (x ? `${x > 0 ? 'up' : 'down'} ${gbp(Math.abs(x))}${unit}` : 'unchanged');
export const signed = (x, d = 2) => (x < 0 ? '-' : '+') + X(Math.abs(x), d);
export const pct = (x, d = 1) => `${P(x, d)}%`;
/** One of four lettered rows is the answer: good is a row (or a string), bads are at least three more. */
export function lettered(r, ask, head, good, bads, steps, more = {}) {
  const wrong = sample(r, bads, 3); if (wrong.length < 3) return null; const rows = shuffle(r, [[good, 1], ...wrong.map((b) => [b, 0])]), right = rows.findIndex((x) => x[1]), L = 'ABCD';
  return { kind: 'pick', ask, show: { table: { head: ['', ...head], rows: rows.map(([x], i) => [L[i], ...(Array.isArray(x) ? x : [x])]) } }, options: [...L], right, steps: typeof steps === 'function' ? steps(L[right], rows.map((x) => x[0])) : steps, ...more };
}
/** A working with one bad line that later lines inherit. build(bad) gives the lines; why[i] says what is wrong with line i when it is the bad one.
 * clash lists pairs of lines whose reasons say nearly the same: one of a pair is never offered beside the other, whichever line is bad. */
export function chainFlaw(r, claim, can, why, build, spare = [], { clash = [], ...more } = {}) {
  const bad = r() < 0.18 ? -1 : pick(r, can), lines = build(bad), good = build(-1), out = clash.filter((p) => p.every((i) => can.includes(i))).map((p) => (p.includes(bad) ? p.find((i) => i !== bad) : pick(r, p)));
  const whys = [...new Set([...can.filter((i) => !out.includes(i)).map((i) => why[i]), ...spare])];
  const because = bad < 0 ? sample(r, whys, 3) : shuffle(r, [why[bad], ...sample(r, whys.filter((w) => w !== why[bad]), 2)]);
  return { kind: 'flaw', ask: claim, claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(why[bad]), steps: bad < 0 ? ['Each line follows from the ones before it, and the arithmetic checks.', 'No line fails.'] : [`Line ${bad + 1} is the first to fail. ${why[bad]}`, `It should read: ${good[bad]}`, `The right working ends: ${good.at(-1)}`], ...more };
}
