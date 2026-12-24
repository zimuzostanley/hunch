// Real analysis, chapters 1 to 12. One file per chapter in real-analysis/, listed in part-a.js.
// A chapter file is `export default { n, title, skills }`. Shared helpers and the proof engine are in lib.js.
import a from './real-analysis/part-a.js';
export default { id: 'real-analysis', name: 'Real analysis', chapters: [...a].sort((x, y) => x.n - y.n) };
