// Abstract algebra: groups, rings, modules, fields, Galois theory, representations. One file per chapter in abstract-algebra/.
import { rare } from './abstract-algebra/lib.js';
import c01 from './abstract-algebra/c01.js'; import c02 from './abstract-algebra/c02.js'; import c03 from './abstract-algebra/c03.js'; import c04 from './abstract-algebra/c04.js'; import c05 from './abstract-algebra/c05.js'; import c06 from './abstract-algebra/c06.js'; import c07 from './abstract-algebra/c07.js'; import c08 from './abstract-algebra/c08.js';
import c09 from './abstract-algebra/c09.js'; import c10 from './abstract-algebra/c10.js'; import c11 from './abstract-algebra/c11.js'; import c12 from './abstract-algebra/c12.js'; import c13 from './abstract-algebra/c13.js'; import c14 from './abstract-algebra/c14.js'; import c15 from './abstract-algebra/c15.js'; import c16 from './abstract-algebra/c16.js';
const chapters = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14, c15, c16];
/** Rungs in which one answer would come up in about half of all questions: skill, rung, that answer, and how often it is drawn again. */
const COMMON = [
  ['products-of-subgroups', 1, ['4,3'], 0.85], ['cyclic-count', 1, ['0'], 0.7], ['count-homs', 0, ['0'], 0.8], ['count-homs', 2, ['1'], 0.8], ['coset-listing', 2, ['1', '2'], 0.8], ['solid-turns', 2, ['2,4'], 0.75], ['derived-series', 0, ['2,2'], 0.93], ['roots-mod-n', 1, ['4,4'], 0.8], ['spectrum', 1, ['1,1', '2,1'], 0.6],
  ['one-generator', 0, ['1,1'], 0.8], ['one-generator', 2, ['0,0'], 0.8], ['two-squares', 2, ['1,1'], 0.8], ['hard-irreducibles', 0, ['0,0'], 0.8], ['extension-degrees', 0, ['8'], 0.4], ['primitive-elements', 2, ['0'], 0.9], ['match-fields', 1, ['2,4'], 0.8], ['match-fields', 2, ['2,3'], 0.8], ['fixed-generators', 0, ['0,0'], 0.8],
];
for (const [id, at, common, p] of COMMON) { const g = chapters.flatMap((c) => c.skills).find((s) => s.id === id).rungs[at]; g[2] = rare(g[2], common, p); }
export default { id: 'abstract-algebra', name: 'Abstract algebra', chapters };
