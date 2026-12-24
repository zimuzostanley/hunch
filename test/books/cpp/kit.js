// What a compiler's output means for the answer shown, and how a problem is recognised again.
import { createHash } from 'node:crypto';
const norm = (s) => String(s).replace(/\s+/g, ' ').trim(), bare = (s) => norm(s).replace(/`/g, '');
/** Compares what the program printed with what the learner is told. Returns what is wrong, or null. */
export function truth(q, out) {
  const said = (q.data.map ?? {})[out] ?? out;
  if (q.kind === 'num') return Number(said) === q.answer || (q.near && Math.abs(Number(said) - q.answer) <= q.near) ? null : `printed ${out}, answer ${q.answer}`;
  if (q.kind === 'nums') { const n = said.split(' ').map(Number); return n.length === q.fields.length && n.every((x, i) => x === q.fields[i].answer) ? null : `printed ${out}, answers ${q.fields.map((f) => f.answer)}`; }
  if (q.kind === 'text') return norm(said).toLowerCase().replace(/ /g, '') === norm(q.answer).toLowerCase().replace(/ /g, '') ? null : `printed ${out}, answer ${q.answer}`;
  if (q.kind === 'pick') return bare(said) === bare(q.options[q.right]) ? null : `printed ${out}, right option ${q.options[q.right]}`;
  if (q.kind === 'flaw') return Number(said) === q.bad ? null : `printed ${out}, marked ${q.bad}`;
  return null;
}
export const keyOf = (q) => createHash('sha1').update(JSON.stringify([q.ask, q.show, q.options && [...q.options].sort(), q.lines, q.fields?.map((f) => f.label)])).digest('base64').slice(0, 14);
const squeeze = (s) => s.replace(/\/\/.*$/gm, '').replace(/\s+/g, '');
/** Every line of code the learner sees must stand in the source that is compiled. Returns the first that does not. */
export function shownIn(q) {
  if (!q.show?.code || !q.data || q.data.loose) return null; const src = squeeze([...(q.data.runs ?? []), ...(q.data.ok ?? []), ...(q.data.san ?? []), ...(q.data.seq ?? [])].map((x) => x[0]).join('\n'));
  for (const l of q.show.code.split('\n')) { const s = squeeze(l.replace(/^ ?\d+ {2}/, '')); if (s && !src.includes(s)) return l; } return null;
}
