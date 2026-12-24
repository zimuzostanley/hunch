// Abstract algebra: groups, permutations, quotients, actions, Sylow theory, series, free groups, rings. One file per chapter in abstract-algebra/.
import { rare } from './abstract-algebra/lib.js';
import c01 from './abstract-algebra/c01.js'; import c02 from './abstract-algebra/c02.js'; import c03 from './abstract-algebra/c03.js'; import c04 from './abstract-algebra/c04.js'; import c05 from './abstract-algebra/c05.js'; import c06 from './abstract-algebra/c06.js'; import c07 from './abstract-algebra/c07.js'; import c08 from './abstract-algebra/c08.js';
const chapters = [c01, c02, c03, c04, c05, c06, c07, c08];
/** Rungs in which one answer would come up in about half of all questions: skill, rung, that answer, and how often it is drawn again. */
const COMMON = [
  ['products-of-subgroups', 1, ['4,3'], 0.85], ['cyclic-count', 1, ['0'], 0.7], ['count-homs', 0, ['0'], 0.8], ['count-homs', 2, ['1'], 0.8], ['coset-listing', 2, ['1', '2'], 0.8], ['solid-turns', 2, ['2,4'], 0.75], ['derived-series', 0, ['2,2'], 0.93], ['roots-mod-n', 1, ['4,4'], 0.8], ['spectrum', 1, ['1,1', '2,1'], 0.6],
];
for (const [id, at, common, p] of COMMON) { const g = chapters.flatMap((c) => c.skills).find((s) => s.id === id).rungs[at]; g[2] = rare(g[2], common, p); }
export default { id: 'abstract-algebra', name: 'Abstract algebra', chapters };
