// "How a machine boots": every rung is worked out a second way, from the words and pictures of the question alone.
import book from '../../site/books/booting.js';
import test from 'node:test';
import { seeded } from '../../site/books/kit.js';
import { assert, rows, suite } from './booting/kit.js';
import t1 from './booting/t1.js';
import t2 from './booting/t2.js';
import t3 from './booting/t3.js';
import t4, { CLAIMS, lastLine } from './booting/t4.js';
import t5 from './booting/t5.js';
import t6 from './booting/t6.js';
import t7 from './booting/t7.js';
suite(book.chapters.filter((c) => !process.env.CH || String(c.n) === process.env.CH), { ...t1, ...t2, ...t3, ...t4, ...t5, ...t6, ...t7 });

test('last-proof: every claim is asked after every line that can carry it, with the right key', () => {
  const make = book.chapters[3].skills.find((s) => s.id === 'last-proof').rungs[0][2], seen = new Set(), r = seeded(77);
  for (let i = 0; i < 6000; i++) { const q = make(r); if (!q) continue; const k = lastLine(q); for (const [l, s] of rows(q)) { const c = CLAIMS.findIndex((x) => x[0].test(s)); assert.equal(q.answer.includes(l), CLAIMS[c][1][k] === '1', `${s} after line ${k}`); assert.notEqual(CLAIMS[c][1][k], 'x'); seen.add(`${c} ${k}`); } }
  // Line 0 is never the last one asked about. Every proved claim must turn up after each of the other six.
  CLAIMS.forEach((c, i) => { for (let k = 1; k < 7; k++) if (c[1][k] === '1') assert.ok(seen.has(`${i} ${k}`), `never asked: ${c[0]} after line ${k}`); });
});
