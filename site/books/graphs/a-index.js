// Chapters 1 to 21: skills added to the ones in ../graphs.js, as { chapter: [skill, ...] },
// extra levels for skills that exist already, and the lesson each older skill goes with.
import * as a01 from './a-01.js';
import * as a02 from './a-02.js';
import * as a03 from './a-03.js';
import * as a04 from './a-04.js';
import * as a05 from './a-05.js';
import * as a06 from './a-06.js';
import * as a07 from './a-07.js';
import * as a08 from './a-08.js';
import * as a09 from './a-09.js';
import * as a10 from './a-10.js';

const all = { 1: a01, 2: a02, 3: a03, 4: a04, 5: a05, 6: a06, 7: a07, 8: a08, 9: a09, 10: a10 }, files = Object.values(all), gather = (k) => Object.assign({}, ...files.map((m) => m[k] ?? {}));
export const skills = Object.fromEntries(Object.entries(all).map(([n, m]) => [n, m.skills ?? []]));
export const levels = gather('levels');
export const lessons = gather('lessons');

/** Levels that keep giving one answer: { skill: { level: [answer, share of the draws with it that are kept, and a second pair if needed] } }. */
const rarely = { walks: { 2: ['2', 0.4, '3', 0.45] }, 'tree-proofs': { 1: ['line 2', 0.5, 'line 1', 0.75] }, 'odd-cycles': { 1: ['2', 0.25, '3', 0.5], 2: ['line 2', 0.5] }, 'walk-to-path': { 4: ['6', 0.75] }, ...gather('rarely') };
/** More problems of the same rank for an older level: { skill: { level: [how many kinds the new ones are, make] } }. */
const also = gather('also');
const said = (q) => (q.kind === 'pick' ? q.options[q.right] : q.kind === 'nums' ? q.fields.map((f) => f.answer).join() : q.kind === 'flaw' ? `line ${q.bad}` : String(q.answer ?? ''));
export function shape(id, at, f) {
  const [common, share, next, part] = rarely[id]?.[at] ?? [], [n, g] = also[id]?.[at] ?? [], both = g ? (r) => (r() < n / (n + 1) ? g(r) : f(r)) : f;
  return common === undefined ? both : (r, ...x) => { const q = both(r, ...x), a = q && said(q); return (a === common && r() > share) || (next !== undefined && a === next && r() > part) ? null : q; };
}
