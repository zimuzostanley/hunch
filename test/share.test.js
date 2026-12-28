// The text copied for an AI: complete for every kind of problem, and silent about the answer until it has been answered.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../site/core.js';
import { lessons, load, loadLessons } from '../site/books/index.js';
import { typeset } from '../site/mathify.js';
import { forAI, lessonForAI } from '../site/share.js';

await load(core.addBook);
const where = { subject: 'Subject', chapter: 'Chapter', skill: 'Skill', rating: 1500, last: [1, 0, 0] }, start = { done: false, given: null, right: false, hints: 0 };
// A right answer in the form each kind of problem hands over, where that is simple to write down.
const good = (q) => ({ num: () => q.answer, nums: () => q.fields.map((f) => f.answer), pick: () => q.right, text: () => q.answer, flaw: () => ({ line: q.bad, because: q.bad < 0 ? null : q.right }), next: () => q.right, order: () => q.lines.map((_, i) => i), forge: () => q.m, aim: () => ({ angle: q.answers[0], range: q.range }), bet: () => 0.1, cards: () => [0] })[q.kind]();

// Found as it stands, and not as a part of a longer number: 150 isn't in 1500.
const whole = (text, x) => { for (let i = text.indexOf(x); i >= 0; i = text.indexOf(x, i + 1)) if (!/[\d.]/.test(text[i - 1] ?? '') && !/^\.?\d/.test(text.slice(i + x.length))) return true; return false; };

test('every level of every skill', () => {
  let n = 0;
  for (const id of Object.keys(core.skills)) for (let r = 0; r < core.skills[id].rungs.length; r++) {
    const q = typeset(core.make(id, r)), before = forAI(q, where, start), given = good(q), name = `${id}[${r}]`; n++;
    for (const x of [before, forAI(q, where, { done: true, given, right: true, hints: 0 }), forAI(q, where, { done: true, given: null, right: false, hints: 0 })]) { assert.ok(!/\bundefined\b|\[object|\bNaN\b/.test(x.replace(JSON.stringify(q), '').replaceAll(q.show?.code ?? '\0', '')) || /undefined|NaN/.test(JSON.stringify(q)), `${name}\n${x}`); assert.ok(x.length < 9000, `${name} is ${x.length} long`); }
    // Nothing of the solution, unless the question itself already says it.
    const open = JSON.stringify([q.ask, q.claim, q.lines, q.show, q.options, q.opts, q.because]);
    for (const s of q.steps) if (s.length > 25 && !open.includes(JSON.stringify(s).slice(1, -1))) assert.ok(!before.includes(s), `${name} gives a step away: ${s}`);
    assert.ok(!/^The right answer:|^## The site's solution|^My answer:/m.test(before), name);
    if (q.kind === 'aim') for (const x of ['target', 'image', 'from', 'beacon', 'lines', 'answers', 'range']) if (q[x] !== undefined) assert.ok(!whole(before, JSON.stringify(q[x])) || whole(String(q.ask), JSON.stringify(q[x])), `${name} gives ${x} away`);
    if (q.kind === 'order') { const at = q.mix.map((i) => before.indexOf(`- ${q.lines[i]}`)); assert.ok(at.every((x, i) => x > 0 && (!i || x > at[i - 1])), `${name}: the lines stand as they were mixed`); }
    for (const x of [q.claim, ...(q.lines ?? []), ...(q.options ?? []), ...(q.fields ?? []).map((f) => f.label)]) if (typeof x === 'string') assert.ok(before.includes(x), `${name} leaves out: ${x}`);
  }
  assert.ok(n > 1500);
});

test('every lesson, at its first and last step', async () => {
  await loadLessons(); assert.ok(Object.keys(lessons).length > 1000);
  for (const [key, L] of Object.entries(lessons)) for (const beat of [0, L.beats.length - 1]) {
    const t = lessonForAI(L, { subject: 'Subject', chapter: 'Chapter' }, { beat, sliders: (L.controls ?? []).map((k) => [k.label, String(k.value)]) });
    assert.ok(!/\bundefined\b|\[object|\bNaN\b/.test(t) || /undefined|NaN/.test(JSON.stringify(L)), key); assert.ok(t.includes(L.title) && L.beats.every((b) => t.includes(b.say)), key); assert.ok(t.length < 9000, `${key} is ${t.length} long`);
  }
});

test('an AI is given the site’s lesson on a question, where there is one', async () => {
  const { problemNow } = await import('../site/share.js'), q = typeset(core.make('algorithms/floyd-warshall', 0)), film = { title: 'A title', beats: [{ say: 'First this.' }, { say: 'Then that.' }] };
  assert.match(problemNow(q, { ...where, film }, start).join('\n'), /own lesson on this idea: A title[^]*1\. First this\.\n2\. Then that\./);
  assert.doesNotMatch(problemNow(q, where, start).join('\n'), /own lesson/);
});
