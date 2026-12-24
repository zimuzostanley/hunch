// Levels that ask for a judgement: which way it goes, which is larger, which line fails. Keyed by skill and position.
import a from './think-a.js';
import b from './think-b.js';
import c from './think-c.js';
import d from './think-d.js';
import e from './think-e.js';
// A skill may have levels in more than one file.
const all = {};
for (const group of [a, b, c, d, e]) for (const [id, levels] of Object.entries(group)) all[id] = { ...all[id], ...levels };
export default all;
