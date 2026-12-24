// The search: the index matches the books, and the words people type find what they mean.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load as loadBooks, lessons, loadLessons } from '../site/books/index.js';
import { addBook, skills } from '../site/core.js';

import { distance, load } from '../site/search.js';
import { stem, wordsOf } from '../site/words.js';

const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url))), index = read('../site/search.json'), search = load(index), QUERIES = read('./search-queries.json');
const name = (hit) => { const a = search.about(hit); return hit.kind === 'skill' ? [a.id] : hit.kind === 'lesson' ? [a.key, a.key.split('.')[0]] : hit.kind === 'chapter' ? [`chapter:${bookOf(hit.at)}/${a.n}`] : [`subject:${a.sub}`]; };
const bookOf = (c) => (index.lessons.find((l) => l[2] === c)?.[0] ?? index.skills.find((k) => k[2] === c)[0]).split('/')[0];
/** The place of a wanted id in the results, from 1, or 0. */
const placeOf = (hits, id) => hits.findIndex((h) => (/^(chapter|subject):/.test(id) ? name(h)[0] === id : name(h)[0] === id || (h.kind === 'lesson' && !id.includes('.') && name(h)[0] === id))) + 1;

test('the index has every skill and every lesson of the site, and nothing else', async () => {
  await loadBooks(addBook); await loadLessons();
  const ids = Object.keys(skills).sort(), keys = Object.keys(lessons).sort();
  assert.deepEqual(index.skills.map((k) => k[0]).sort(), ids, 'run node tools/search.mjs'); assert.deepEqual(index.lessons.map((l) => l[0]).sort(), keys, 'run node tools/search.mjs');
  for (const [id, title, c, s, , rungs] of index.skills) { const k = skills[id]; assert.equal(title, k.name); assert.equal(index.subjects[s][0], k.subject); assert.equal(c < 0 ? undefined : index.chapters[c][0], k.chapter); assert.deepEqual(rungs, k.rungs.map((r) => r[0])); }
});
// A query marked miss is known to fall a little short. A new miss fails here, and so does a mark that is no longer true.
test('what people type finds what they mean', () => {
  const missed = QUERIES.filter((x) => { const { hits } = search.find(x.q); return x.want.length ? !x.want.every((id) => { const at = placeOf(hits, id); return at && at <= x.top; }) : hits.length; });
  assert.deepEqual(missed.map((x) => x.q), QUERIES.filter((x) => x.miss).map((x) => x.q));
  assert.ok(search.find('bootloader').hits.length > 3);
});
test('every skill, lesson, chapter and subject is found by its own name', () => {
  const some = (list) => list.filter((_, i) => i % 23 === 0).map((x) => x[1]);
  for (const title of [...some(index.skills), ...some(index.lessons), ...index.chapters.filter((_, i) => i % 9 === 0).map((c) => c[0].replace(/^\d+\. /, '')), ...index.subjects.map((s) => s[1])]) {
    if (!wordsOf(title).length) continue; const { hits } = search.find(title), at = hits.findIndex((h) => search.about(h).title.replace(/^\d+\. /, '') === title); assert.ok(at >= 0 && at < 5, `${title}: ${at + 1}`);
  }
});
test('every letter on the way to a word gives an answer, and never an error', () => {
  for (const q of ['djikstra algorithm', 'l’hôpital', 'b-tree', 'c++ templates', '0x7f', '7% of 1200', '$x^2$', '   ', '-', 'constructor', '__proto__', 'x'.repeat(80)]) for (let i = 0; i <= q.length; i++) {
    const { hits, says, why } = search.find(q.slice(0, i)); for (const h of hits.slice(0, 5)) { assert.ok(search.about(h).title); says(search.about(h).title); why(h.p); }
  }
});
test('a reason is given when a result does not show the word', () => {
  const first = search.find('chicken mcnugget'), hit = first.hits[0]; assert.equal(search.about(hit).id, 'number-theory/coin-amounts'); assert.equal(first.why(hit.p).words, 'Chicken McNugget theorem');
  const plain = search.find('eigenvalues'); assert.equal(plain.why(plain.hits[0].p), null);
});
test('words: accents, joined words, endings and slips', () => {
  assert.deepEqual(wordsOf('Möbius'), ['mobius']); assert.ok(wordsOf('C++ templates').includes('c++')); assert.equal(stem('matrices'), stem('matrix')); assert.equal(stem('sorting'), stem('sorts'));
  assert.equal(distance('djikstra', 'dijkstra', 2), 1); assert.ok(distance('cat', 'horse', 1) > 1);
});
