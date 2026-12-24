// The second pass on the networking book, one file per chapter: mostly reasoning and diagnosis.
// Each file gives new skills, extra rungs for skills of the first pass (more), and the lesson that teaches each skill (film).
import c01 from './ch01.js';
import c02 from './ch02.js';
import c03 from './ch03.js';
import c04 from './ch04.js';
import c05 from './ch05.js';
import c06 from './ch06.js';
import c07 from './ch07.js';
import c08 from './ch08.js';
import c09 from './ch09.js';
const all = [c01, c02, c03, c04, c05, c06, c07, c08, c09];
const deep = {};
export const FILM = {}, MORE = {};
for (const c of all) { deep[c.n] = c.skills; Object.assign(FILM, c.film); Object.assign(MORE, c.more ?? {}); }
export default deep;
