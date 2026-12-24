// Every book, and the subject it belongs to. Loaded after the first problem is on screen.
const HOME = { calculus: 'algebra', 'linear-algebra': 'linear', 'probability-book': 'chance', 'pure-maths': 'proof' };
export const ids = ['bits', 'calculus', 'linear-algebra', 'probability-book', 'statistics', 'pure-maths', 'topology', 'abstract-algebra', 'number-theory', 'real-analysis', 'deep-learning', 'cpp', 'algorithms', 'graphs', 'cryptography', 'signals', 'networking', 'databases', 'languages', 'systems', 'finance', 'music'];
// Held back until its book's rebuild fixes a mistake a review found. Remove each one when that book lands.
const HELD = new Set(['cryptography/which-goals', 'cryptography/27']);
/** Lessons, by "book/chapter number". */
export const lessons = {};
export const loadLessons = () => Promise.all(['mental', ...ids].map((id) => import(`../lessons/${id}.js`).then((m) => { for (const [n, x] of Object.entries(m.default)) if (!HELD.has(`${id}/${n}`)) lessons[`${id}/${n}`] = x; }).catch((e) => console.error(id, e))));
/** Loads them all and hands each to add(book, subject). A book that fails is left out, not fatal. */
export const load = (add) => Promise.all(ids.map((id) => import(`./${id}.js`).then((m) => add({ ...m.default, chapters: m.default.chapters.map((ch) => ({ ...ch, skills: ch.skills.filter((k) => !HELD.has(`${id}/${k.id}`)) })) }, HOME[id] ?? id)).catch((e) => console.error(id, e))));
