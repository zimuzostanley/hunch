// Complex analysis, from the plane of complex numbers on.
// One file per chapter in complex-analysis/. Shared helpers and the proof engine are in lib.js. extra.js holds more levels, put in here by their rating.
import c01 from './complex-analysis/c01.js';
import c02 from './complex-analysis/c02.js';
import c03 from './complex-analysis/c03.js';
import c04 from './complex-analysis/c04.js';
import c05 from './complex-analysis/c05.js';
import c06 from './complex-analysis/c06.js';
import c07 from './complex-analysis/c07.js';
import extra from './complex-analysis/extra.js';
const whole = (c) => ({ ...c, skills: c.skills.map((k) => (extra[k.id] ? { ...k, rungs: [...k.rungs, ...extra[k.id]].sort((a, b) => a[0] - b[0]) } : k)) });
export default { id: 'complex-analysis', name: 'Complex analysis', chapters: [c01, c02, c03, c04, c05, c06, c07].map(whole) };
