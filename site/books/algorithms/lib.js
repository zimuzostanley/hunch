// Helpers for the second half of the algorithms book: the problems about why things are true.
import { choices, fact, int, pick, round, sample, shuffle } from '../kit.js';
export { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle, texMatrix } from '../kit.js';

export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
/** n different whole numbers from lo to hi, in random order. */
export const some = (r, n, lo, hi) => sample(r, range(lo, hi), n);
export const up = (a) => [...a].sort((x, y) => x - y);
export const down = (a) => [...a].sort((x, y) => y - x);
export const lg = Math.log2;
export const f2 = (x, d = 2) => String(round(x, d));
export const neg = (x) => (x < 0 ? `−${-x}` : `${x}`);
export const L = (a) => `[${a.map(neg).join(', ')}]`;
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map((p) => [x, ...p])));

// ---------- Problems
export const num = (ask, answer, steps, x = {}) => ({ kind: 'num', ask, answer, steps, ...x });
/** A decimal answer, to d places. */
export const dec = (ask, answer, steps, d = 2, x = {}) => num(`${ask} Give your answer to ${d} decimal place${d > 1 ? 's' : ''}.`, round(answer, d + 2), steps, { near: 10 ** -d, raw: answer, ...x });
/** fields as [label, answer, near]. */
export const nums = (ask, fields, steps, x = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, near]) => (near ? { label, answer: round(answer, 4), near, raw: answer } : { label, answer })), steps, ...x });
export const text = (ask, list, hint, steps, x = {}) => ({ kind: 'text', ask, answer: list.join(' '), accept: [list.join(', ')], hint, steps, ...x });
export const word = (ask, answer, hint, steps, x = {}) => ({ kind: 'text', ask, answer, hint, steps, ...x });
/** One right answer and wrong ones that come from real mistakes; null when too few wrong ones are left. */
export const pickOf = (r, ask, right, wrongs, steps, x = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...x }; };
/** A choice among options that keep their order (yes or no, larger or smaller). */
export const fixed = (ask, options, right, steps, x = {}) => ({ kind: 'pick', ask, options, right, steps, ...x });
export const order = (ask, claim, lines, steps, x = {}) => ({ kind: 'order', ask, claim, lines, steps, ...x });
/**
 * An argument with at most one broken line. parts: [good, bad, why]; bad and why are missing on lines that cannot break.
 * `spare` are reasons that sound right and apply to no line. About one time in seven nothing is broken.
 */
export function flawed(r, claim, parts, spare, x = {}, ask = 'Find the first line that does not follow, and say why.') {
  const can = parts.map((p, i) => (p[1] ? i : -1)).filter((i) => i >= 0), bad = r() < 0.14 ? -1 : pick(r, can);
  const lines = parts.map((p, i) => (i === bad ? p[1] : p[0])), whys = [...new Set([...can.map((i) => parts[i][2]), ...spare])];
  const because = bad < 0 ? sample(r, whys, 3) : shuffle(r, [parts[bad][2], ...sample(r, whys.filter((w) => w !== parts[bad][2]), 2)]);
  const steps = bad < 0 ? ['Each line follows from the ones before it.', 'No line fails: the argument is sound as it stands.'] : [`Line ${bad + 1} is the first to fail. ${parts[bad][2]}`, `It should read: ${parts[bad][0]}`];
  return { kind: 'flaw', ask, claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(parts[bad][2]), steps: [...steps, ...(x.moral ? [x.moral] : [])], ...Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'moral')) };
}
export const code = (lines) => ({ show: { code: Array.isArray(lines) ? lines.join('\n') : lines } });
export const table = (head, rows) => ({ show: { table: { head, rows } } });

// ---------- Search trees as { k, l, r }, and how to draw them.
export const put = (t, k) => { if (!t) return { k, l: null, r: null }; if (k < t.k) t.l = put(t.l, k); else t.r = put(t.r, k); return t; };
export const grow = (keys) => keys.reduce(put, null);
export const walk = (t, f, d = 0) => { if (t) { walk(t.l, f, d + 1); f(t, d); walk(t.r, f, d + 1); } };
export const size = (t) => (t ? 1 + size(t.l) + size(t.r) : 0);
export const height = (t) => (t ? 1 + Math.max(height(t.l), height(t.r)) : -1);
export function treeGraph(t, name = (n) => String(n.k)) {
  const nodes = [], edges = [], n = size(t), h = Math.max(1, height(t)); let i = 0;
  walk(t, (x, d) => { nodes.push({ id: name(x), x: n > 1 ? i / (n - 1) : 0.5, y: d / h }); i++; for (const c of [x.l, x.r]) if (c) edges.push([name(x), name(c)]); });
  return { show: { graph: { directed: false, nodes, edges } } };
}
/** A heap or any array as a complete binary tree, labelled by value. Values must differ. */
export function heapGraph(a) {
  const n = a.length, h = Math.max(1, Math.floor(lg(n))), nodes = a.map((v, i) => { const d = Math.floor(lg(i + 1)), at = i + 1 - 2 ** d; return { id: String(v), x: (at + 0.5) / 2 ** d, y: d / h }; });
  return { show: { graph: { directed: false, nodes, edges: a.slice(1).map((v, i) => [String(a[(i - 1 + 1) >> 1]), String(v)]) } } };
}
/** Graphs on a circle, so no edge runs through a third vertex. */
export const ring = (names) => names.map((id, i) => ({ id, x: round(0.5 - 0.5 * Math.cos((2 * Math.PI * i) / names.length), 3), y: round(0.5 - 0.5 * Math.sin((2 * Math.PI * i) / names.length), 3) }));
export const drawn = (names, edges, directed = false) => ({ show: { graph: { directed, nodes: ring(names), edges: edges.map(([a, b, ...w]) => [a, b, ...w.map(neg)]) } } });
export const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

/** A skill: id, name, the lesson that teaches it, then its rungs. */
export const S = (id, name, lesson, ...rungs) => ({ id, name, lesson, rungs });
export const factorial = fact;
