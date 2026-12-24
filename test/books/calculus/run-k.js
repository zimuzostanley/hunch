// Every proof to put in order has had its possible orders decided in needs.js, and nothing there is left over.
import test from 'node:test';
import assert from 'node:assert/strict';
import { book, seeded } from './kit.js';
import needs from '../../../site/books/calculus/needs.js';

if (process.env.HUNCH_CALCULUS === '1' || process.argv[1]?.includes('/calculus/')) test('every order rung is listed in needs.js', () => {
  const listed = Object.entries(needs).flatMap(([id, by]) => Object.keys(by).map((rating) => `${id} ${rating}`)).sort(), found = [];
  for (const s of book.chapters.flatMap((c) => c.skills)) for (const [rating, , make] of s.rungs) { let order = false; for (let i = 0; i < 60 && !order; i++) order = make(seeded(i * 31 + 7)).kind === 'order'; if (order) found.push(`${s.id} ${rating}`); }
  assert.deepEqual(found.sort(), listed);
});
