// Checks the deep learning book a second way. Each chapter's file (deep-learning/tNN.js) reads the words of a question and works
// the answer out by brute force, by simulation, or with its own small automatic differentiation.
// A check returns the expected answer (number, list, string), or for a choice a function that is true of the right option only.
// Statements to judge go through `judge`: a number in them is recomputed; the rest stand word for word in statements.js, where they were read one by one.
// ONLY=ch3 or a skill id runs a part; SEEDS=1,2,3 and DRAWS=20 make a harder run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
const book = (await import('../../site/books/deep-learning.js')).default;
const seeds = (process.env.SEEDS ?? '1,2,3').split(',').map(Number), rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const parts = {}, judges = [], claims = {}; for (const f of readdirSync(new URL('./deep-learning/', import.meta.url)).filter((x) => /^t\d+\w*\.js$/.test(x))) { const m = await import(`./deep-learning/${f}`); Object.assign(parts, m.default); judges.push(...(m.judge ?? [])); Object.assign(claims, m.claims ?? {}); }
const squash = (s) => String(s).toLowerCase().replace(/[\s,]+/g, ' ').trim(), close = (a, b, e) => Math.abs(a - b) <= e, unknown = new Map();
function one(q, check, where) {
  const want = check(q), say = `${where}\n${q.ask}\n${JSON.stringify(q.show ?? '')}\ngave ${JSON.stringify(q.kind === 'pick' ? q.options[q.right] : q.fields?.map((f) => f.answer) ?? q.answer)}, expected ${typeof want === 'function' ? 'another option' : JSON.stringify(want)}`;
  for (const { near } of q.fields ?? [q]) if (near) { const d = Math.round(-Math.log10(near / 1.1)); assert.ok(q.ask.includes(d ? `${d} decimal place` : 'nearest whole number'), `${say}\nthe rounding is not stated: ${d} places`); }
  if (q.kind === 'num') assert.ok(typeof want === 'number' && close(q.answer, want, Math.max((q.near ?? 0) * 0.5, 1e-6)), say);
  else if (q.kind === 'nums') { assert.equal(q.fields.length, want.length, say); q.fields.forEach((f, i) => assert.ok(typeof want[i] === 'number' && close(f.answer, want[i], Math.max((f.near ?? 0) * 0.5, 1e-6)), `${say}\nfield ${f.label}`)); }
  else if (q.kind === 'text') assert.equal(squash(q.answer), squash(Array.isArray(want) ? want.join(', ') : want), say);
  else if (q.kind === 'pick') { if (typeof want === 'function') q.options.forEach((o, i) => assert.equal(Boolean(want(o, i)), i === q.right, `${say}\nat option ${o}`)); else assert.equal(q.options[q.right], want, say); }
  else assert.fail(`${where}: no way to check a ${q.kind}`);
}
function proof(q, where) {
  const { sound, mode, faults, proof: id } = q.data; assert.ok(claims[id], `${where}: the claim of ${id} is not checked`); assert.equal(claims[id](), true, `${where}: the claim of ${id} fails`);
  assert.equal(new Set(sound).size, sound.length, where); for (const [at, line] of faults) assert.ok(!sound.includes(line) && at < sound.length, `${where}: a broken line that is a sound one: ${line}`);
  if (mode === 'order') { assert.deepEqual(q.lines, sound); q.needs?.forEach((n, i) => n.forEach((j) => assert.ok(j < i, where))); }
  if (mode === 'flaw') { if (q.bad < 0) assert.deepEqual(q.lines, sound); else q.lines.forEach((l, i) => assert.equal(l === sound[i], i !== q.bad, where)); }
  if (mode === 'next') assert.equal(q.options[q.right], sound[q.show.table.rows.length], where);
  if (mode === 'audit') assert.equal(q.answer, q.show.table.rows.filter(([, x], i) => x !== sound[i]).map(([n]) => n).join(' ') || 'none', where);
}
function statements(q, where) {
  const right = q.show.table.rows.filter(([, s]) => { for (const [re, f] of judges) { const m = s.match(re); if (m) { const t = typeof f === 'function' ? f(m) : f; assert.equal(typeof t, 'boolean', `${where}: ${s}`); return t; } } const t = q.data.says.find((x) => x[0] === s)[1]; unknown.set(s, t); return t; }).map(([n]) => n).join(' ') || 'none';
  assert.equal(q.answer, right, `${where}\n${JSON.stringify(q.show.table.rows)}`);
}
const only = process.env.ONLY?.split(',');
for (const ch of book.chapters) for (const k of ch.skills) if (!only || only.includes(k.id) || only.includes(`ch${ch.n}`)) test(`${ch.n} ${k.id}`, () => {
  k.rungs.forEach(([, , make], at) => { for (const seed of seeds) { const r = rng(seed * 1009 + at * 31), draws = Number(process.env.DRAWS ?? 12); for (let i = 0; i < draws; i++) {
    let q = null; for (let n = 0; n < 5000 && !q; n++) q = make(r); assert.ok(q, `${k.id}[${at}] never makes a problem`); const where = `${k.id}[${at}] seed ${seed}`;
    if (q.data?.proof) proof(q, where); else if (q.data?.says) statements(q, where);
    else { const c = parts[k.id], f = Array.isArray(c) ? c[at] : c; assert.ok(f, `${k.id}[${at}] has no check`); one(q, f, where); }
  } } });
});
/** Statements with no number to recompute are read by hand; each stands here with its truth value, so a new or changed one fails until it is read. */
test('every statement without a check has been read', async () => { if (only) return; const { read } = await import('./deep-learning/statements.js'); const missing = [...unknown].filter(([s, t]) => read[s] !== t); assert.deepEqual(missing, []); });
