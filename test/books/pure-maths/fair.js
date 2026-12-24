// Checks on every level of the book at once: the right answer can't be guessed from its length, every skill names a
// lesson that exists, proofs to order accept exactly the orders in which each line follows what it needs, and no level
// keeps the processor busy while it looks for a problem.
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../../site/books/pure-maths.js';
import films from '../../../site/lessons/pure-maths.js';
import { seeded } from '../../../site/books/kit.js';
import { judge } from '../../../site/core.js';

const levels = book.chapters.flatMap((c) => c.skills.flatMap((k) => k.rungs.map(([, , make], at) => ({ name: `${c.n} ${k.id}[${at}]`, make })))), draw = (make, seed) => { const r = seeded(seed); let q = null, n = 0; while (!q && n++ < 5000) q = make(r); assert.ok(q); return [q, n]; };
const size = (s) => s.replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}\\]/g, '').length, perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

test('the length of the right answer says little', () => {
  const bad = []; for (const { name, make } of levels) {
    let n = 0, long = 0, short = 0, all = 0; for (let i = 0; i < 240; i++) { const [q] = draw(make, i * 7919 + 3), o = q.kind === 'pick' ? q.options : q.kind === 'flaw' ? q.because : null; if (!o) break; all = o.length; if (q.right < 0) continue; n++; const L = o.map(size), m = L[q.right]; long += L.every((x, j) => j === q.right || x < m); short += L.every((x, j) => j === q.right || x > m); }
    if (n && Math.max(long, short) / n > (all > 3 ? 0.6 : 0.65)) bad.push(`${name}: longest ${Math.round((100 * long) / n)}%, shortest ${Math.round((100 * short) / n)}%`);
  }
  assert.deepEqual(bad, []);
});
test('every skill names a lesson that exists', () => assert.deepEqual(book.chapters.flatMap((c) => c.skills.filter((k) => !films[k.lesson]).map((k) => `${c.n} ${k.id}`)), []));
test('proofs to order accept the orders in which every line follows what it needs, and no others', () => {
  for (const { name, make } of levels) for (let i = 0; i < 12; i++) { const [q] = draw(make, i * 7919 + 3); if (q.kind !== 'order') break; const needs = q.needs ?? q.lines.map((_, j) => (j ? [j - 1] : [])); for (const p of perms(q.lines.map((_, j) => j))) assert.equal(Boolean(judge(q, p)), needs.every((a, j) => a.every((k) => p.indexOf(k) < p.indexOf(j))), `${name} ${p}`); if (q.lines.length > 5) i += 4; }
});
test('making a problem takes little processor time, and never thousands of tries', () => {
  for (const { name, make } of levels) { const t0 = process.cpuUsage().user; let tries = 0; for (let i = 0; i < 60; i++) tries = Math.max(tries, draw(make, i * 104729 + 7)[1]); const ms = (process.cpuUsage().user - t0) / 1000 / 60; assert.ok(ms < 25, `${name}: ${ms.toFixed(1)} ms each`); assert.ok(tries < 2500, `${name}: ${tries} tries`); }
});
