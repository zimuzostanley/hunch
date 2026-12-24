// node --test test/books/manifolds.test.js   Every answer worked out a second way. The checks are in manifolds/tNN.js.
// CH=3 runs one chapter, SLOW=200 names the checks that take longer than that many milliseconds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import book from '../../site/books/manifolds.js';
import all from './manifolds/all.js';
import { guard } from './manifolds/guard.js';
import { suite } from './manifolds/kit.js';
const chapters = book.chapters.filter((c) => !process.env.CH || String(c.n) === process.env.CH);
suite(chapters, all, { draws: 6, seeds: [1, 7, 23, 91] });
// The proofs: what each line needs, what its faults say, and that every variant written down is really asked.
for (const c of chapters) { const file = new URL(`../../site/books/manifolds/c${String(c.n).padStart(2, '0')}p.js`, import.meta.url); if (existsSync(file)) test(`chapter ${c.n}: its proofs`, async () => { const bad = Object.entries(await import(file)).flatMap(([name, f]) => guard(name, f)); assert.ok(!bad.length, bad.join('\n')); }); }
