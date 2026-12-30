// Every book, and the subject it belongs to. Loaded after the first problem is on screen.
const HOME = { calculus: 'algebra', 'linear-algebra': 'linear', 'probability-book': 'chance', 'pure-maths': 'proof' };
export const subjectForBook = id => HOME[id] ?? id;
export const ids = ['bits', 'calculus', 'linear-algebra', 'probability-book', 'statistics', 'pure-maths', 'topology', 'abstract-algebra', 'number-theory', 'real-analysis', 'deep-learning', 'cpp', 'booting', 'complex-analysis', 'manifolds', 'zeta', 'linking', 'algorithms', 'graphs', 'cryptography', 'signals', 'networking', 'databases', 'languages', 'systems', 'finance', 'music'];
// Held back until its book's rebuild fixes a mistake a review found. Remove each one when that book lands.
const HELD = new Set([]);
/** Lessons, by "book/chapter number". */
export const lessons = {};
const lessonsOf = (id) => import(`../lessons/${id}.js`).then((m) => { for (const [n, x] of Object.entries(m.default)) if (!HELD.has(`${id}/${n}`)) lessons[`${id}/${n}`] = x; }).catch((e) => console.error(id, e));
const bookOf = (id) => import(`./${id}.js`).then((m) => ({ ...m.default, chapters: m.default.chapters.map((ch) => ({ ...ch, skills: ch.skills.filter((k) => !HELD.has(`${id}/${k.id}`)) })) })).catch((e) => console.error(id, e));
export const loadLessons = () => Promise.all(['mental', ...ids].map(lessonsOf));
/** Loads them all and hands each to add(book, subject). A book that fails is left out, not fatal. */
export const load = (add) => Promise.all(ids.map((id) => bookOf(id).then((b) => b && add(b, subjectForBook(id)))));

const queue = ['mental', ...ids], out = new Set(queue);
/** Is everything of this book or subject in? */
export const landed = (name) => ![...out].some((id) => id === name || HOME[id] === name);
/** Fetch this one next: a book, or a subject by its own name. */
export const want = (name) => { const at = queue.findIndex((id) => id === name || HOME[id] === name); if (at > 0) queue.unshift(...queue.splice(at, 1)); };
/** Books with their lessons, four at a time, in the order of the queue. arrived() is called after each one. */
export const loadAll = (add, arrived) => Promise.all([0, 1, 2, 3].map(async () => {
  while (queue.length) { const id = queue.shift(), [b] = await Promise.all([id === 'mental' ? null : bookOf(id), lessonsOf(id)]); if (b) add(b, subjectForBook(id)); out.delete(id); arrived(); }
}));
