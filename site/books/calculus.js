// Calculus, from functions to systems of differential equations. Every problem is generated.
// The chapters live in ./calculus/: v1a to v1f hold the first pass (mostly computation), and d*.js the deeper pass
// (proofs to order, flawed arguments, graphs to read, methods to choose), keyed by chapter number.
// g*.js hold the third pass: what an independent review found missing, most of it proofs and derivations.
import { seeded } from './kit.js';
import a from './calculus/v1a.js'; import b from './calculus/v1b.js'; import c from './calculus/v1c.js'; import d from './calculus/v1d.js'; import e from './calculus/v1e.js'; import f from './calculus/v1f.js';
import deep from './calculus/deep.js';
import gaps, { fill } from './calculus/gaps.js';

const chapters = [...a, ...b, ...c, ...d, ...e, ...f];
for (const part of deep) for (const [n, skills] of Object.entries(part)) chapters.find((ch) => ch.n === Number(n)).skills.push(...skills);
fill(chapters, gaps);

/** A maker may turn a draw down by returning null, and the app then asks again for ever. So the asking is done here, and
 *  it ends: after 1,000 refusals the draw comes from fixed seeds, and if all of those fail too it is an error, not a freeze. */
const TRIES = 1000;
export const ending = (make, where) => (r) => {
  for (let i = 0; i < TRIES; i++) { const q = make(r); if (q) return q; }
  for (let s = 1; s <= TRIES; s++) { const q = make(seeded(s)); if (q) return q; }
  throw new Error(`${where} turns down every draw`);
};
for (const ch of chapters) for (const s of ch.skills) s.rungs = s.rungs.map(([rating, secs, make]) => [rating, secs, ending(make, `${s.id} at ${rating}`)]);

export default { id: 'calculus', name: 'Calculus', chapters };
