// The picture has to agree with the sum: what it draws adds up to the answer, for every form it claims to read.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../site/core.js';
import { kinds, long, plan } from '../site/sketch.js';

const mine = Object.values(c.skills).filter((k) => k.subject === 'mental' || k.subject === 'words'), used = new Set(), drawn = new Map();
test('pictures agree with the answer', () => {
  for (const k of mine) k.rungs.forEach((_, at) => { for (let j = 0; j < 120; j++) {
    const q = c.make(k.id, at), p = plan(q), seen = drawn.get(k.id) ?? [0, 0]; seen[1]++; drawn.set(k.id, seen); if (!p) continue; seen[0]++; used.add(p.kind);
    const want = q.kind === 'nums' ? q.fields.map((f) => f.answer) : q.kind === 'pick' ? q.right : q.answer, got = p.ans;
    if (Array.isArray(want)) assert.deepEqual(got, want, `${k.id}: ${q.ask}`); else assert.ok(Math.abs(got - want) <= Math.max(0.0051, q.near ?? 0), `${k.id}: ${q.ask}: drew ${got}, answer ${want}`);
    assert.ok(long(p) > 300 && long(p) < 9000, `${k.id} takes ${long(p)}`);
  } });
  assert.deepEqual(kinds.filter((x) => !used.has(x)), [], 'every kind of picture is reached');
});
test('most mental maths and word problems have a picture', () => {
  const none = [...drawn].filter(([, [a]]) => !a).map(([id]) => id), some = drawn.size - none.length; console.log(`${some} of ${drawn.size}; none: ${none.join(' ')}`); assert.ok(some >= 55, String(some));
});
