// What's on screen after an answer has to be right itself: typing back the number shown must be accepted, in every book.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../site/core.js';
import { load } from '../site/books/index.js';
import { deep } from '../site/deep.js';

await load(c.addBook);
const read = (s) => Number(s.replaceAll(',', '').replace('−', '-'));
test('the answer shown would be marked right', () => {
  let n = 0;
  for (const k of Object.values(c.skills)) k.rungs.forEach((_, at) => { const q = c.make(k.id, at); if (q.frac) return; // shown as a fraction
    if (q.kind === 'num') { n++; assert.ok(c.judge(q, read(c.exact(q.answer, q.near))), `${k.id}: ${c.exact(q.answer, q.near)} for ${q.answer}`); }
    if (q.kind === 'nums') { n++; assert.ok(c.judge(q, q.fields.map((f) => read(c.exact(f.answer, f.near ?? 1e-6)))), `${k.id}: ${JSON.stringify(q.fields)}`); } });
  assert.ok(n > 1000, `${n}`);
});
test('the never-runs-out list only names skills that exist', () => { for (const id of deep) assert.ok(c.skills[id], id); assert.ok(deep.size > 1000); });
test('powers and indices of more than one digit keep their brackets', () => {
  const bad = new Set(), walk = (v, id) => { if (typeof v === 'string') v.split('$').forEach((t, i) => { if (i % 2 && /[\^_](?:\d{2,}|[-−]\d)/.test(t)) bad.add(`${id}: ${t.slice(0, 60)}`); }); else if (v && typeof v === 'object') Object.entries(v).forEach(([key, x]) => { if (key !== 'code') walk(x, id); }); }; // code is shown as it is: a $ there is a prompt
  for (const k of Object.values(c.skills)) k.rungs.forEach((_, at) => { for (let j = 0; j < 4; j++) walk(c.make(k.id, at), k.id); });
  assert.deepEqual([...bad], []);
});
