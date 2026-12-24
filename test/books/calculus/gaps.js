// Checks for the third pass, one g*.js for each chapter: { new: { 'skill-id': [a check for each rung] },
// rungs: { 'skill-id': { rating: check } } }. `slot` puts the checks of added rungs in their places among the older ones.
import { book } from './kit.js';
import v1 from './v1.js'; import deep from './deep.js';
import g02 from './g02.js'; import g04 from './g04.js'; import g08 from './g08.js'; import g09 from './g09.js'; import g10 from './g10.js'; import g16 from './g16.js'; import g20 from './g20.js'; import g25 from './g25.js'; import g28 from './g28.js'; import g29 from './g29.js'; import g30 from './g30.js'; import g32 from './g32.js'; import g35 from './g35.js'; import g41 from './g41.js';
import h01 from './h01.js'; import h06 from './h06.js'; import h11 from './h11.js'; import h18 from './h18.js'; import h24 from './h24.js'; import h27 from './h27.js'; import h35 from './h35.js';
import i26 from './i26.js'; import j08 from './j08.js'; import j15 from './j15.js'; import k01 from './k01.js';
import p from './p.js';

const all = { ...v1, ...deep }, skills = Object.fromEntries(book.chapters.flatMap((c) => c.skills).map((s) => [s.id, s]));
const added = {};
for (const g of [g02, g04, g08, g09, g10, ...g16, g20, g25, g28, g29, g30, g32, g35, g41, h01, h06, h11, h18, h24, h27, h35, i26, j08, j15, k01, ...p]) {
  Object.assign(all, g.new);
  for (const [id, more] of Object.entries(g.rungs ?? {})) added[id] = { ...added[id], ...more };
}
for (const [id, more] of Object.entries(added)) {
  const old = [...all[id]], used = new Set(); all[id] = skills[id].rungs.map(([rating]) => { if (!more[rating]) return old.shift(); used.add(rating); return more[rating]; }); for (const k of Object.keys(more)) if (!used.has(Number(k))) throw new Error(`${id} has no rung ${k}`); if (old.length) throw new Error(`${id}: ${old.length} checks left over`);
}
export default all;
