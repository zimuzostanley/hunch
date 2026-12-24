// Checks the topology book a second way. Each chapter's file (topology/tNN.js) reads the words of a question and works the answer out
// by brute force or by another method, with its own spaces, words, matrices and permutations.
// A check returns the expected answer (number, list, string), or for a choice a function that is true of the right option only.
// Statements to judge are checked one at a time by `says`. For proofs the shape is checked, and the claim itself by `claims` where a
// program can settle it (finite spaces, numbers, groups); the proofs listed in `byHand` rest on reading.
// ONLY=ch3 or a skill id runs a part; SEEDS=1,2,3 and DRAWS=20 make a harder run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { askProof, refused, tooLongAsks } from '../../site/books/topology/lib.js';
import { split } from './topology/lib.js';

/** BOOK=<path> tests a book that is not published yet. */
const book = (await import(process.env.BOOK ?? '../../site/books/topology.js')).default;
const seeds = (process.env.SEEDS ?? '1,2,3').split(',').map(Number), rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const parts = {}, claims = {}, lineTrue = {}, byHand = new Set(); for (const f of readdirSync(new URL('./topology/', import.meta.url)).filter((x) => /^t\d+\w*\.js$/.test(x))) { const m = await import(`./topology/${f}`); Object.assign(parts, m.default); Object.assign(claims, m.claims ?? {}); Object.assign(lineTrue, m.lineTrue ?? {}); for (const x of m.byHand ?? []) byHand.add(x); }
const squash = (s) => String(s).toLowerCase().replace(/\s/g, ''), near = (a, b, e = 1e-6) => Math.abs(a - b) <= e, settled = {};
function proof(q, where) {
  const { sound, mode, proof: id } = q.data; assert.ok(claims[id] || byHand.has(id), `${where}: the claim ${id} is neither checked nor listed as read by hand`); if (claims[id]) assert.equal(settled[id] ??= claims[id](q.data.claim), true, `${where}: the claim fails: ${id}`);
  assert.equal(new Set(sound).size, sound.length, where);
  if (mode === 'order') { assert.deepEqual(q.lines, sound, where); if (q.needs) { assert.equal(q.needs.length, sound.length, where); q.needs.forEach((n, i) => n.forEach((j) => assert.ok(j < i, where))); } }
  if (mode === 'flaw') { if (q.bad < 0) assert.deepEqual(q.lines, sound, where); else { assert.deepEqual(q.lines.slice(0, q.bad), sound.slice(0, q.bad), where); assert.notEqual(q.lines[q.bad], sound[q.bad], where); assert.ok(!sound.includes(q.lines[q.bad]), `${where}: the broken line is a sound one`); } }
  if (mode === 'next') { const at = q.show.table.rows.length; assert.equal(q.options[q.right], sound[at], where); }
  if (mode === 'gap') { assert.equal(q.options[q.right], sound[q.data.at], where); q.show.table.rows.forEach(([, x], i) => assert.equal(x, i === q.data.at ? '?' : sound[i], where)); }
  if (mode === 'audit') assert.equal(q.answer, q.show.table.rows.filter(([, x], i) => x !== sound[i]).map(([n]) => n).join(' ') || 'none', where);
  if (mode === 'use')assert.ok(Number.isInteger(q.answer) && q.answer >= 1 && q.answer <= sound.length, where);
}
function one(q, check, where) {
  const want = check(q), say = `${where}\n${q.ask}\n${JSON.stringify(q.show ?? '')}\ngave ${JSON.stringify(q.kind === 'pick' ? q.options[q.right] : q.fields?.map((f) => f.answer) ?? q.answer)}, expected ${typeof want === 'function' ? 'another option' : JSON.stringify(want)}`;
  if (q.kind === 'num') assert.ok(near(q.answer, want, Math.max(q.near ?? 0, 1e-6)), say);
  else if (q.kind === 'nums') { assert.equal(q.fields.length, want.length, say); q.fields.forEach((f, i) => assert.ok(near(f.answer, want[i], Math.max(f.near ?? 0, 1e-6)), say)); }
  else if (q.kind === 'text') assert.equal(squash(q.answer), squash(want), say);
  else if (q.kind === 'pick') { if (typeof want === 'function') q.options.forEach((o, i) => assert.equal(Boolean(want(o, i)), i === q.right, `${say}\nat option ${o}`)); else assert.equal(q.options[q.right], want, say); }
  else assert.fail(`${where}: no way to check a ${q.kind}`);
}
const only = process.env.ONLY?.split(',');
for (const ch of book.chapters) for (const k of ch.skills) if (!only || only.includes(k.id) || only.includes(`ch${ch.n}`)) test(`${ch.n} ${k.id}`, () => {
  k.rungs.forEach(([, , make], at) => {
    for (const seed of seeds) { const r = rng(seed * 1009 + at * 31), draws = Number(process.env.DRAWS ?? 6); for (let i = 0; i < draws; i++) {
      let q = null; for (let n = 0; n < 5000 && !q; n++) q = make(r); assert.ok(q, `${k.id}[${at}] never makes a problem`); const where = `${k.id}[${at}] seed ${seed}`;
      if (q.data?.proof) { proof(q, where); continue; }
      const c = parts[k.id]; assert.ok(c, `${k.id} has no check`);
      if (/Type the numbers of the true ones/.test(q.ask)) { const right = q.show.table.rows.filter(([, s]) => { const t = c.says(s, q); assert.equal(typeof t, 'boolean', `${where}: cannot judge ${s}`); return t; }).map(([n]) => n).join(' ') || 'none'; assert.equal(q.answer, right, `${where}\n${q.ask}\n${JSON.stringify(q.show.table.rows)}`); continue; }
      const f = Array.isArray(c) ? c[at] : c[at] ?? c.all; assert.ok(f, `${k.id}[${at}] has no check`);
      if (/\(1\) .* \(2\) /s.test(q.ask) && q.fields?.[0]?.label === '(1)') for (const x of split(q)) one({ ...x, kind: 'num' }, f, where); else one(q, f, where);
    } }
  });
});
/** Goes through every proof: each kind of question that is written must come out, none is too long, no bare choice is marked as a fault, and needs name earlier lines. */
test('every proof gives every question that was written for it', () => {
  const never = [], r = rng(77); for (const ch of book.chapters) for (const k of ch.skills) for (const [, , make] of k.rungs) for (const s of make.specs ?? []) for (const mode of make.kinds) { let first = null, got = 0; for (let n = 0; n < (got ? 24 : 120); n++) { const q = askProof(r, s, mode); if (q) got++; first ??= typeof s === 'function' ? s(r) : s; } if (!first) continue; if (!got && !(mode === 'use' && !first.uses?.length) && !(mode === 'drop' && !first.drops?.length) && !(mode === 'order' && first.noOrder)) never.push(`${first.id} ${mode}`); }
  assert.deepEqual([...tooLongAsks], []); assert.deepEqual([...refused], []); assert.deepEqual(never, []);
});
/** The marked lines of these proofs were once true in a small case (n = 2, p = 2, rank = index) or only weaker. Each is worked out for many draws. */
test('a line that is marked wrong is wrong in the small cases too', () => {
  const r = rng(91), seen = {}; for (const ch of book.chapters) for (const k of ch.skills) for (const [, , make] of k.rungs) for (const s of make.specs ?? []) { let first = null; for (let n = 0; n < 200 && !first; n++) first = typeof s === 'function' ? s(r) : s; const id = first?.id; if (!lineTrue[id]) continue; seen[id] ??= 0;
    for (let n = 0; n < 600; n++) { const q = askProof(r, s, 'flaw'); if (!q || q.bad < 0) continue; const t = lineTrue[id](q.lines[q.bad], q.data.claim); if (t === undefined) continue; seen[id]++; assert.equal(t, false, `${id}: marked wrong, but true: ${q.lines[q.bad]}\n${q.data.claim}`); } }
  for (const id of Object.keys(lineTrue)) assert.ok(seen[id] > 50, `${id}: only ${seen[id]} marked lines were worked out`);
});
test('every skill names a lesson of its own chapter', async () => { const L = (await import('../../site/lessons/topology.js')).default; for (const ch of book.chapters) for (const k of ch.skills) { assert.ok(L[k.lesson], `${k.id} names lesson ${k.lesson}`); assert.equal(String(k.lesson).split('.')[0], String(ch.n), k.id); } });
