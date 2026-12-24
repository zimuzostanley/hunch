// Real analysis. One file per chapter in real-analysis/, listed in part-a.js (chapters 1 to 12) and part-b.js (13 to 22).
// A chapter file is `export default { n, title, skills }`. Shared helpers and the proof engine are in lib.js.
import a from './real-analysis/part-a.js';
import b from './real-analysis/part-b.js';
export default { id: 'real-analysis', name: 'Real analysis', chapters: [...a, ...b].sort((x, y) => x.n - y.n) };
