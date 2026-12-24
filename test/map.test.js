import test from 'node:test';
import assert from 'node:assert/strict';
import { addBook, open, skills, subjects } from '../site/core.js';
import { load } from '../site/books/index.js';
import { COUNTS } from '../site/counts.js';
import { AFTER, GROUPS } from '../site/map.js';

await load(addBook);
const order = GROUPS.flatMap(([, list]) => list);

test('every subject stands in exactly one group', () => { for (const sub of open()) assert.equal(order.filter((x) => x === sub).length, 1, sub); });
test('what a subject builds on comes before it', () => { for (const [sub, list] of Object.entries(AFTER)) for (const x of list) { assert.ok(order.includes(x), x); assert.ok(order.indexOf(x) < order.indexOf(sub), `${x} should stand before ${sub}`); } });
test('the saved counts are the real ones', () => { const n = {}; for (const k of Object.values(skills)) n[k.subject] = (n[k.subject] ?? 0) + 1; assert.deepEqual(COUNTS, n); for (const x of Object.keys(COUNTS)) assert.ok(subjects[x], x); });
