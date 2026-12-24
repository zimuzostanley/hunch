// Real analysis lessons. One file per chapter in real-analysis/, listed in part-a.js (chapters 1 to 12) and part-b.js (13 to 22).
// Keys are '3', '3.1', ... '3.10': the part after the dot counts 1, 2, ..., 10.
import a from './real-analysis/part-a.js';
import b from './real-analysis/part-b.js';
const all = Object.assign({}, ...a, ...b), at = (k) => k.split('.').map(Number);
// Whole-number keys come first in an object whatever the order here; the app sorts them itself.
export default Object.fromEntries(Object.keys(all).sort((x, y) => at(x)[0] - at(y)[0] || (at(x)[1] ?? 0) - (at(y)[1] ?? 0)).map((k) => [k, all[k]]));
