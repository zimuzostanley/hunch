// Real analysis lessons, chapters 1 to 12. One file per chapter in real-analysis/, listed in part-a.js.
// Keys are '3', '3.1', ... '3.10': the part after the dot counts 1, 2, ..., 10.
import a from './real-analysis/part-a.js';
const all = Object.assign({}, ...a), at = (k) => k.split('.').map(Number);
// Whole-number keys come first in an object whatever the order here; the app sorts them itself.
export default Object.fromEntries(Object.keys(all).sort((x, y) => at(x)[0] - at(y)[0] || (at(x)[1] ?? 0) - (at(y)[1] ?? 0)).map((k) => [k, all[k]]));
