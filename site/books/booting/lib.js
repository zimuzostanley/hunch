// Helpers for "How a machine boots". Number and memory tools come from "Binary, hex and memory"; what's here is for hand-offs, tables and claims.
import { choices, int, low, pick, range, sample, shuffle } from '../bits/lib.js';
export * from '../bits/lib.js';
export { ascii, chars, image, noise, put, xxd } from '../bits/mem.js';
export const code = (s) => ({ show: { code: s } }), table = (head, rows) => ({ show: { table: { head, rows } } });
export const text = (ask, answer, hint, steps, more = {}) => ({ kind: 'text', ask, answer, hint, steps, ...more });
/** An answer in hex, printed the way tools print addresses. */
export const hx = (ask, n, steps, more = {}) => ({ kind: 'text', base: 16, ask, answer: low(n), hint: 'in hex', steps, ...more });
export const flaw = (r, ask, claim, lines, bad, right, wrongs, steps) => { const w = [...new Set(wrongs)].filter((x) => x !== right); if (w.length < 2) return null; const because = shuffle(r, bad < 0 ? sample(r, w, 3) : [right, ...sample(r, w, 2)]); if (because.length < 3) return null; return { kind: 'flaw', ask, claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(right), steps }; };
export const pickq = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
export const LET = 'ABCDEFGHIJ', KiB = 1024, MiB = 1048576;
export const size = (n) => { n = Number(n); return n % MiB === 0 && n ? `${n / MiB} MiB` : n % KiB === 0 && n ? `${n / KiB} KiB` : `${n} bytes`; };
/** Statements true or false, lettered; the answer is the letters of the true ones. items: [text, holds]. */
export const letters = (items) => items.map((x, i) => (x[1] ? LET[i] : '')).filter(Boolean).join(' ');
export const LETTERS = 'the letters in order, like A C D';
export const lettered = (ask, items, steps, { head = ['', 'Statement'], rows, ...more } = {}) => { const a = letters(items); return a ? text(ask, a, LETTERS, steps, { ...table(head, rows ?? items.map((x, i) => [LET[i], x[0]])), ...more }) : null; };

// ---------- Orders. D = { id: [words, ids that must come before] }
export const above = (D, id, seen = new Set()) => { for (const p of D[id][1]) if (!seen.has(p)) { seen.add(p); above(D, p, seen); } return seen; };
export const below = (D, id) => new Set(Object.keys(D).filter((k) => above(D, k).has(id)));
/** Some of the ids, in a random order that keeps every rule. */
export const line = (r, D, ids) => { const left = [...ids], out = []; while (left.length) { const ok = left.filter((a) => { const up = above(D, a); return !left.some((b) => b !== a && up.has(b)); }), x = pick(r, ok); out.push(x); left.splice(left.indexOf(x), 1); } return out; };
/** How many orders a needs list allows. */
export const orders = (needs) => { const n = needs.length, go = (done) => { if (done === (1 << n) - 1) return 1; let c = 0; for (let i = 0; i < n; i++) if (!(done >> i & 1) && needs[i].every((j) => done >> j & 1)) c += go(done | 1 << i); return c; }; return go(0); };
export const orderq = (r, D, k, ask, claim, tip, most = 6) => {
  const ids = line(r, D, sample(r, Object.keys(D), k)), needs = ids.map((a) => { const up = above(D, a); return ids.flatMap((b, j) => (up.has(b) ? [j] : [])); }), n = orders(needs); if (n > most || needs.every((x) => !x.length)) return null;
  return { kind: 'order', ask, claim, lines: ids.map((a) => D[a][0]), needs, steps: [...(n > 1 ? ['Some of these can change places. Any order that keeps every need is right.'] : []), ...tip] };
};
export const join = (a, and = 'and') => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${and} ${a.at(-1)}`);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** A step's words inside a sentence: the first letter goes small unless it starts a name like ROM. */
export const uncap = (s) => (/^[A-Z][A-Z0-9]/.test(s) || /^(Linux|Android|Zygote)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
/** The letters as a list with commas. */
export const say = (a) => a.replace(/ /g, ', ');
/** Lettered choice of one: [text, right?] rows in a table, answer one letter. */
export const oneOf = (r, ask, right, wrongs, steps, head = 'Choice', k = 5) => { const w = [...new Set(wrongs)].filter((x) => x !== right); const items = shuffle(r, [right, ...sample(r, w, Math.min(k - 1, w.length))]); return text(ask, LET[items.indexOf(right)], 'one letter', steps, table(['', head], items.map((x, i) => [LET[i], x]))); };
/** Bytes of a big-endian number. */
export const bytesBE = (n, k) => Array.from({ length: k }, (_, i) => Number((BigInt(n) >> BigInt(8 * (k - 1 - i))) & 255n));
/** Different whole numbers from lo to hi, smallest first. */
export const some3 = (r, n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(int(r, lo, hi)); return [...s].sort((a, b) => a - b); };
export { range, sample, shuffle };
