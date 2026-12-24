// Shared helpers for the networking book: shapes of problems, bits and addresses, small graphs.
import { int, pick, shuffle, sample, round, choices } from '../kit.js';
// ---------- Shapes
export const n = (x, d = 2) => (round(x, d) || 0).toLocaleString('en-GB', { maximumFractionDigits: d }).replace('-', '−');
/** "a 80 Mbps link" becomes "an 80 Mbps link". */
export const an = (s) => (Array.isArray(s) ? s.map(an) : s.replace(/\b([Aa]) (?=8[\d,.]*\b|1[18](?:,\d{3})?\b(?![\d,]))/g, '$1n '));
export const N = (ask, answer, steps, o = {}) => ({ kind: 'num', ask: an(ask), answer, steps: an(steps), ...o });
export const F = (ask, fields, steps, o = {}) => ({ kind: 'nums', ask: an(ask), fields: fields.map(([label, answer, near, unit]) => ({ label, answer, ...(near ? { near } : {}), ...(unit ? { unit } : {}) })), steps: an(steps), ...o });
export const T = (ask, answer, hint, steps, o = {}) => ({ kind: 'text', ask: an(ask), answer, hint, steps: an(steps), ...o });
export const tab = (head, rows) => ({ table: { head, rows } });
export const code = (lines) => ({ code: lines.join('\n') });
export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const sum = (l) => l.reduce((a, b) => a + b, 0);
export const by = (f) => (a, b) => f(a) - f(b);
export const uniq = (l) => [...new Set(l)];
export const list = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
export const AZ = 'ABCDEFGHIJ';

// ---------- Bits and addresses
export const hex = (x, w = 4) => x.toString(16).padStart(w, '0');
export const bin = (x, w) => x.toString(2).padStart(w, '0');
export const bytes = (h) => h.match(/../g).join(' ');
export const ip = (x) => [24, 16, 8, 0].map((s) => Math.floor(x / 2 ** s) % 256).join('.');
export const quad = (a, b, c, d) => a * 2 ** 24 + b * 65536 + c * 256 + d;
export const size = (p) => 2 ** (32 - p);
export const net = (x, p) => Math.floor(x / size(p)) * size(p);
export const inside = (x, base, p) => net(x, p) === base;
export const mask = (p) => ip(2 ** 32 - size(p));
export const cidr = (x, p) => `${ip(net(x, p))}/${p}`;
export const fold = (x) => { while (x > 0xffff) x = (x & 0xffff) + Math.floor(x / 65536); return x; };
export const inv = (x) => 0xffff - x;
export const private10 = (r) => quad(10, int(r, 0, 255), int(r, 0, 255), 0);
export const publicIp = (r) => quad(...pick(r, [[203, 0, 113], [198, 51, 100], [192, 0, 2]]), int(r, 1, 254));

/** RFC 5952 text for eight 16-bit fields: longest run of two or more zeros, leftmost on a tie. */
export function six(f) {
  let best = [0, 1]; for (let i = 0; i < 8; i++) { let j = i; while (j < 8 && !f[j]) j++; if (j - i > best[1]) best = [i, j - i]; }
  const h = (l) => l.map((x) => x.toString(16)).join(':'); return best[1] < 2 ? h(f) : `${h(f.slice(0, best[0]))}::${h(f.slice(best[0] + best[1]))}`;
}
export const full6 = (f) => f.map((x) => hex(x)).join(':');

// ---------- Small networks to draw. A on the left, F on the right.
export const SPOT = { A: [0, 0.5], B: [0.3, 0], C: [0.3, 1], D: [0.72, 0], E: [0.72, 1], F: [1, 0.5] };
export const drawn = (ids, edges, directed = false) => ({ graph: { directed, nodes: ids.map((id) => ({ id, x: SPOT[id][0], y: SPOT[id][1] })), edges } });
export function mesh(r, size, count, weigh) {
  const ids = [...AZ.slice(0, size)], cross = pick(r, [['B', 'E'], ['C', 'D']]);
  const all = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'E'], cross, ['D', 'E'], ['D', 'F'], ['E', 'F']].filter((e) => e.every((x) => ids.includes(x)));
  for (;;) { const edges = sample(r, all, count).map(([a, b]) => [a, b, weigh(r)]).sort((x, y) => (x[0] + x[1] < y[0] + y[1] ? -1 : 1)); if (Object.values(paths(ids, edges.map(([a, b]) => [a, b, 1]), 'A').d).every(Number.isFinite)) return { ids, edges }; }
}
export const nextTo = (edges, a) => edges.flatMap(([x, y, w]) => (x === a ? [[y, w]] : y === a ? [[x, w]] : []));
/** Dijkstra: distances, how many cheapest paths, every best previous node, and the order they settle. */
export function paths(ids, edges, from) {
  const d = Object.fromEntries(ids.map((x) => [x, x === from ? 0 : Infinity])), ways = { [from]: 1 }, prev = Object.fromEntries(ids.map((x) => [x, []])), left = new Set(ids), order = [];
  while (left.size) { const u = [...left].sort(by((x) => d[x]))[0]; left.delete(u); if (d[u] === Infinity) break; order.push(u); for (const [v, w] of nextTo(edges, u)) { const t = d[u] + w; if (t < d[v]) { d[v] = t; prev[v] = [u]; ways[v] = ways[u]; } else if (t === d[v] && left.has(v)) { prev[v].push(u); ways[v] += ways[u]; } } }
  return { d, ways, prev, order };
}
export const route = (p, to) => { const out = [to]; while (p.prev[out[0]].length) out.unshift(p.prev[out[0]][0]); return out; };

// ---------- Reasoning problems
/** A choice among four: the right one, and wrong ones that come from real mistakes. Null if the wrong ones collapse. */
export const P = (r, ask, right, wrongs, steps, o = {}) => { const c = choices(r, an(String(right)), wrongs.map((w) => an(String(w)))); return c && { kind: 'pick', ask: an(ask), ...c, steps: an(steps), ...o }; };
/** Events, or the lines of an argument, in their one right order. */
export const O = (claim, lines, steps, o = {}) => ({ kind: 'order', ask: 'Put the lines in order.', claim: an(claim), lines: an(lines), steps: an(steps), ...o });
/**
 * A chain of lines with at most one broken. faults: [{ at, line, why }]; one is used, or none about one time in seven.
 * others: reasons that sound right and aren't. steps: what to say when every line holds.
 */
export function X(r, claim, lines, faults, others, steps, o = {}) {
  const f = !faults.length || r() < 1 / 7 ? null : pick(r, faults), shown = an(lines.map((l, i) => (f && i === f.at ? f.line : l))), why = f && an(f.why);
  const pool = uniq(an([...(f?.others ?? []), ...faults.filter((x) => x !== f).map((x) => x.why), ...others])).filter((w) => w !== why), because = shuffle(r, [...(f ? [why] : []), ...pool.slice(0, f ? 2 : 3)]);
  if (because.length < 3 || uniq(shown).length < shown.length) return null;
  return { kind: 'flaw', ask: 'Find the first line that cannot be right, or say every line holds.', claim: an(claim), lines: shown, bad: f ? f.at : -1, because, right: f ? because.indexOf(why) : -1, steps: an(f ? [`Line ${f.at + 1} is the first that fails. ${f.why}`, `It should read: ${lines[f.at]}`] : ['Every line follows from the ones before it.', ...steps]), ...o, data: { ...(o.data ?? {}), fault: f ? faults.indexOf(f) : -1 } };
}
/** Skills for one chapter, written apart from the main file. */
export const sk = (id, name, ...rungs) => ({ id, name, rungs });
