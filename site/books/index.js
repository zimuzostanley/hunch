// Every book, and the subject it belongs to. Loaded after the first problem is on screen.
const HOME = { calculus: 'algebra', 'linear-algebra': 'linear', 'probability-book': 'chance', 'pure-maths': 'proof' };
export const ids = ['calculus', 'linear-algebra', 'probability-book', 'statistics', 'pure-maths', 'algorithms', 'graphs', 'cryptography', 'signals', 'networking', 'databases', 'languages', 'systems', 'finance', 'music'];
/** Lessons, by "book/chapter number". */
export const lessons = {};
export const loadLessons = () => Promise.all(ids.map((id) => import(`../lessons/${id}.js`).then((m) => { for (const [n, x] of Object.entries(m.default)) lessons[`${id}/${n}`] = x; }).catch((e) => console.error(id, e))));
/** Loads them all and hands each to add(book, subject). A book that fails is left out, not fatal. */
export const load = (add) => Promise.all(ids.map((id) => import(`./${id}.js`).then((m) => add(m.default, HOME[id] ?? id)).catch((e) => console.error(id, e))));
