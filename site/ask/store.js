// Every chat, kept in this browser. A chat: { id, title, sub, text, link, screen, turns, t }.
// draft: strokes written but not sent. A turn: { who: 'you' or 'ai', text, ink?, picture? }, ink being the strokes of a page written by hand, and a picture: { title, code, still, rough? }.
const wait = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let db = null;
const chats = new Map();
/** Reads them all once. Without a database, as in some private windows, they last until the page closes. */
export const ready = (async () => {
  try {
    const open = indexedDB.open('overlearn-ask', 1); open.onupgradeneeded = () => open.result.createObjectStore('chats', { keyPath: 'id' });
    db = await wait(open); for (const c of await wait(db.transaction('chats').objectStore('chats').getAll())) if (!chats.has(c.id)) chats.set(c.id, c);
  } catch (e) { console.warn('Chats can’t be kept here:', e); }
})();
const write = (job) => { if (!db) return; try { job(db.transaction('chats', 'readwrite').objectStore('chats')); } catch (e) { console.error(e); } };
export const chat = (id) => chats.get(id);
/** Newest first. */
export const all = () => [...chats.values()].sort((a, b) => b.t - a.t);
/** t: when it was last talked in. Given when only something about it changed. */
export function keep(c, t0 = Date.now()) { c.t = t0; chats.set(c.id, c); const { id, title, sub, text, link, screen, turns, draft, t } = c; write((x) => x.put({ id, title, sub, text, link, screen, turns, draft, t })); }
export function drop(id) { chats.delete(id); write((x) => x.delete(id)); }
