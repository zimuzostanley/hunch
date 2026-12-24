// Tools for checking "Linking and loading" a second way. Nothing here comes from the book's own helpers.
// A chapter's checks are `export default { 'skill-id': [check, ...] }`, one per rung. A check reads the question's own words and pictures
// and returns the answer: a number or BigInt, a list of them, a string, for a pick the words of the right option or a test (option) => boolean
// that only the right option passes, and for an order or a flaw `true` after its own assertions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../../site/books/kit.js';
export { assert };
export const plain = (s) => String(s).replace(/−/g, '-').replace(/[$`\u200b]/g, '');
export const grab = (t, re) => { const m = plain(t).match(re); assert.ok(m, `no ${re} in "${plain(t)}"`); return m.slice(1); };
export const hexes = (t) => [...plain(t).matchAll(/0x[0-9a-fA-F]+/g)].map((m) => BigInt(m[0]));
export const ints = (t) => [...plain(t).matchAll(/(?<![\w.])-?\d+(?![\w])/g)].map((m) => Number(m[0]));
export const H = (s) => BigInt(`0x${s}`);
/** Bytes of an xxd -c 8 dump: [{ at, b }] flattened to a map from address to byte, and the list in order. */
export const unxxd = (dump) => { const mem = new Map(), all = []; let first = null; for (const l of dump.split('\n')) { const m = l.match(/^([0-9a-f]{8}): ((?:[0-9a-f]{2,4} ?)+)/); if (!m) continue; const at = H(m[1]); first ??= at; m[2].replace(/ /g, '').match(/../g).forEach((x, i) => { mem.set(at + BigInt(i), parseInt(x, 16)); all.push(parseInt(x, 16)); }); } return { mem, all, first }; };
export const leAt = (mem, at, k) => { let v = 0n; for (let i = k - 1; i >= 0; i--) v = v * 256n + BigInt(mem.get(BigInt(at) + BigInt(i)) ?? assert.fail(`no byte at ${at}`)); return v; };
export const strAt = (mem, at) => { let s = ''; for (let a = BigInt(at); mem.get(a); a++) s += String.fromCharCode(mem.get(a)); return s; };
export const rows = (q) => q.show.table.rows, lines = (q) => q.show.code.split('\n');
const digits = (s) => s.replace(/^0[xbo]/, '').replace(/ /g, '');
const bare = (x) => (typeof x === 'string' ? x.replace(/`/g, '') : Array.isArray(x) ? x.map(bare) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'show' || k === 'data' ? v : bare(v)])) : x);
/** Every order of the lines that respects needs, counted (to catch an order question with more than one answer when none is declared). */
export function suite(chapters, checks, { seeds = [1, 2, 3], draws = Number(process.env.DRAWS) || 25 } = {}) {
  for (const ch of chapters) for (const s of ch.skills) test(`${ch.n} ${s.id}`, () => {
    const list = checks[s.id]; assert.ok(list, `no check for ${s.id}`); assert.equal(list.length, s.rungs.length, `${s.id} has ${s.rungs.length} rungs and ${list.length} checks`);
    s.rungs.forEach(([, , make], at) => { const rightLongest = []; for (const seed of seeds) for (let i = 0; i < draws; i++) {
      const r = seeded(seed * 100003 + i * 131 + at); let q = null, n = 0; while (!q && n++ < 5000) q = make(r); assert.ok(q, `${s.id}[${at}] made nothing`); q = bare(q);
      const want = list[at](q), where = `${s.id}[${at}] ${plain(q.ask)}\n${q.show ? q.show.code ?? JSON.stringify(q.show) : ''}\n`;
      if (q.kind === 'num') assert.equal(q.answer, Number(want), where);
      else if (q.kind === 'nums') assert.deepEqual(q.fields.map((f) => f.answer), want.map(Number), where);
      else if (q.kind === 'pick') { const ok = typeof want === 'function' ? want : (o) => plain(o) === plain(want); assert.ok(ok(plain(q.options[q.right])), `${where}keyed: ${q.options[q.right]}`); assert.equal(q.options.filter((o) => ok(plain(o))).length, 1, `${where}more than one option passes: ${q.options.join(' | ')}`); const len = q.options.map((o) => o.length); rightLongest.push(len[q.right] === Math.max(...len) && len.filter((x) => x === len[q.right]).length === 1); }
      else if (q.kind === 'text' && q.bytes) assert.equal(digits(q.answer), digits(String(want)), where);
      else if (q.kind === 'text' && q.base) assert.equal(BigInt(q.answer), BigInt(want), `${where}want 0x${BigInt(want).toString(16)}`);
      else if (q.kind === 'text') assert.equal(plain(q.answer).toLowerCase(), plain(String(want)).toLowerCase(), where);
      else assert.equal(want, true, where);
    } if (rightLongest.length > 20) assert.ok(rightLongest.filter(Boolean).length < 0.6 * rightLongest.length, `${s.id}[${at}]: the right option is the longest in ${rightLongest.filter(Boolean).length} of ${rightLongest.length}`); });
  });
}
