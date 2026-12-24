// Checks the number theory book a second way. Each chapter's file (number-theory/t01.js and so on) reads the words of a
// question and works the answer out by brute force or by another method, with its own groups, rings and polynomials.
// A check returns the expected answer (number, list, string), or for a choice a function that is true of the right option only.
// Statements to judge are checked one at a time by `says`, and the claim of every proof by `claims`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import book from '../../site/books/number-theory.js';
import { split } from './number-theory/lib.js';
import { relations } from './number-theory/truth.js';
import broken from './number-theory/broken.js';

const seeds = (process.env.SEEDS ?? '1,2,3').split(',').map(Number), rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const parts = {}, claims = {}; for (const f of readdirSync(new URL('./number-theory/', import.meta.url)).filter((x) => /^t\d+\w*\.js$/.test(x))) { const m = await import(`./number-theory/${f}`); for (const k of Object.keys(m.claims ?? {})) assert.ok(!(k in claims), `two chapters check a claim named ${k}`); Object.assign(parts, m.default); Object.assign(claims, m.claims ?? {}); }
const squash = (s) => String(s).toLowerCase().replace(/[\s{}]/g, ''), near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const settled = {};
/** A proof question: the shape is right, the damage is where it is said to be, and the claim itself holds. */
function proof(q, where) {
  const { sound, mode, proof: id, claim } = q.data; assert.ok(claims[id], `${where}: no check of the claim ${id}`); const verdict = claims[id].length ? claims[id](claim, q) : (settled[id] ??= claims[id]()); assert.equal(verdict, true, `${where}: the claim fails: ${claim}`);
  if (mode === 'order') { assert.deepEqual(q.lines, sound, where); if (q.needs) assert.equal(q.needs.length, sound.length, where); }
  if (mode === 'flaw') { if (q.bad < 0) assert.deepEqual(q.lines, sound, where); else { assert.deepEqual(q.lines.slice(0, q.bad), sound.slice(0, q.bad), where); assert.notEqual(q.lines[q.bad], sound[q.bad], where); assert.ok(!sound.includes(q.lines[q.bad]), `${where}: the broken line is a sound one`); } }
  if (mode === 'next') { const at = q.show.table.rows.length; assert.equal(q.options[q.right], sound[at], where); }
  if (mode === 'use') assert.ok(Number.isInteger(q.answer) && q.answer >= 1 && q.answer <= sound.length, where);
  if (mode === 'place') { const rows = q.show.table.rows.map(([, x]) => x), out = rows.pop(); assert.deepEqual([...rows.slice(0, q.answer), out, ...rows.slice(q.answer)], sound, where); }
}
/** Reads plain arithmetic between dollar signs, such as 3 \cdot 5 = 15; null when there is anything else in it. */
const value = (s) => { if (/\\left\(\\frac/.test(s)) return null; const t = s.replace(/\\left|\\right|\\,/g, '').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '(($1)/($2))').replace(/\\frac(\d)(\d)/g, '($1/$2)').replace(/\\cdot|\\times/g, '*').replace(/\^\{(\d+)\}/g, '**$1').replace(/\^(\d)/g, '**$1').replace(/\s/g, ''); if (!/^[-+*/().\d]+$/.test(t) || /\d\(|\)\d/.test(t)) return null; try { return Function(`return ${t.replace(/(^|\()-(\d+)\*\*(\d+)/g, '$1-1*$2**$3')}`)(); } catch { return null; } };
/** What the reader sees must be typeset well and every printed equation between numbers must be true. */
function reads(q, where) {
  const shown = [q.ask, q.claim, ...(q.steps ?? []), ...(q.options ?? []), ...(q.because ?? []), ...(q.data?.sound ?? []), ...(q.lines ?? []), ...(q.show?.table?.rows.flat() ?? [])].filter((x) => typeof x === 'string');
  for (const s of shown) for (const [i, m] of s.split('$').entries()) if (i % 2) { assert.ok(!/[\^_]-?\d\d/.test(m), `${where}: only the first digit is raised in ${m}`); assert.ok(!/[-+] ?-\s?\d|(?<![\d.}_^])1 ?[a-z](?![a-z])/.test(m.replace(/\\frac(\d)/g, '#').replace(/\\[a-z]+/g, '#')), `${where}: untidy ${m}`); }
  for (const s of [q.ask, ...(q.data?.proof ? q.data.sound : q.steps ?? [])]) for (const [i, m] of s.split('$').entries()) if (i % 2 && m.includes('=')) { const v = m.split('=').map(value); v.forEach((x, k) => { if (k && x !== null && v[k - 1] !== null && Math.abs(x) < 1e15) assert.ok(near(x, v[k - 1], 1e-9 * Math.max(1, Math.abs(x))), `${where}: ${m} is false`); }); }
}
function one(q, check, where) {
  const want = check(q), say = `${where}\n${q.ask}\n${JSON.stringify(q.show ?? '')}\ngave ${JSON.stringify(q.kind === 'pick' ? q.options[q.right] : q.fields?.map((f) => f.answer) ?? q.answer)}, expected ${typeof want === 'function' ? 'another option' : JSON.stringify(want)}`;
  if (q.kind === 'num') assert.ok(near(q.answer, want, Math.max(q.near ?? 0, 1e-6)), say);
  else if (q.kind === 'nums') { assert.equal(q.fields.length, want.length, say); q.fields.forEach((f, i) => assert.ok(near(f.answer, want[i], Math.max(f.near ?? 0, 1e-6)), say)); }
  else if (q.kind === 'text') assert.equal(squash(q.answer), squash(want), say);
  else if (typeof want === 'function') q.options.forEach((o, i) => assert.equal(Boolean(want(o)), i === q.right, `${say}\noption: ${o}`)); else assert.equal(squash(q.options[q.right]), squash(want), say);
}
const only = process.env.ONLY?.split(',');
for (const ch of book.chapters) for (const k of ch.skills) if (!only || only.includes(k.id) || only.includes(`ch${ch.n}`)) test(`${ch.n} ${k.id}`, () => {
  k.rungs.forEach(([, , make], at) => {
    for (const seed of seeds) { const r = rng(seed * 1009 + at * 31), draws = Number(process.env.DRAWS ?? 5); for (let i = 0; i < draws; i++) {
      let q = null; for (let n = 0; n < 5000 && !q; n++) q = make(r); assert.ok(q, `${k.id}[${at}] never makes a problem`); const where = `${k.id}[${at}] seed ${seed}`; reads(q, where);
      if (q.data?.proof) { proof(q, where); continue; }
      const c = parts[k.id]; assert.ok(c, `${k.id} has no check`);
      if (/Type the numbers of all rows that fit/.test(q.ask)) { const right = q.show.table.rows.filter(([, s]) => { const t = c.says(s, q); assert.equal(typeof t, 'boolean', `${where}: cannot judge ${s}`); return t; }).map(([n]) => n).join(' ') || 'none'; assert.equal(q.answer, right, `${where}\n${JSON.stringify(q.show.table.rows)}`); continue; }
      const f = Array.isArray(c) ? c[at] : c[at] ?? c.all; assert.ok(f, `${k.id}[${at}] has no check`);
      if (/\(1\) .* \(2\) /s.test(q.ask) && q.fields?.[0]?.label === '(1)') for (const x of split(q)) one({ ...x, kind: 'num' }, f, where); else one(q, f, where);
    } }
  });
});
test('every skill names a lesson of its own chapter', async () => { const L = (await import('../../site/lessons/number-theory.js')).default; for (const ch of book.chapters) for (const k of ch.skills) { assert.ok(L[k.lesson], `${k.id} names lesson ${k.lesson}`); assert.equal(String(k.lesson).split('.')[0], String(ch.n), k.id); } });
test('every lesson is opened by a skill', async () => { const L = Object.keys((await import('../../site/lessons/number-theory.js')).default), used = new Set(book.chapters.flatMap((ch) => ch.skills.map((k) => String(k.lesson)))); assert.deepEqual(L.filter((x) => !used.has(x)), []); });
/** A bare choice ("Let u be in U.") cannot be false, so it must never be the line marked as broken. */
test('no broken line is only a choice', () => { const bad = []; for (const ch of book.chapters) for (const k of ch.skills) for (const [, , make] of k.rungs) for (const spec of make.specs ?? []) { const r = rng(5); let s = null; for (let i = 0; i < 5000 && !s; i++) s = spec(r); for (const [at, line] of s.faults.filter(Boolean)) if (/^(Let|Take|Choose|Put|Set|Pick|Send|Start|Write|Suppose|Consider|Fix)\b/.test(line) && !/\. |\bso\b|\bthen\b|\bbecause\b|\bwith\b|:/i.test(line)) bad.push(`${s.id} ${at + 1}: ${line}`); } assert.deepEqual([...new Set(bad)], []); });
/** A line marked as broken must be false for every draw. Its own arithmetic shows it (truth.js), or broken.js says why: with a check that runs on each draw, or in words when the numbers don't matter. */
test('every broken line is false', () => { const bad = new Map(), seen = new Set(), ints = (s) => (s.match(/\d+/g) ?? []).map(Number); for (const ch of book.chapters) for (const k of ch.skills) if (!only || only.includes(k.id) || only.includes(`ch${ch.n}`)) for (const [, , make] of k.rungs) for (const spec of make.specs ?? []) {
  const r = rng(Number(seeds[0]) * 7919 + 1), first = new Map(), open = new Map(); let id; for (let i = 0; i < 200; i++) { let s = null; for (let j = 0; j < 20000 && !s; j++) s = spec(r); id = s.id; if (!i && seen.has(id)) break; seen.add(id);
    s.faults.forEach((f, n) => { if (!f) return; const key = `${id} ${n}`, line = f[1]; if (relations(line).includes(false)) return; const why = broken[key]; if (typeof why === 'function') { if (why(ints(line), ints(s.claim), line, s) !== true) bad.set(key, `${key} is true for: ${line} (${s.claim})`); } else if (why === undefined) { const w = line.replace(/\D+/g, ' '); if (!first.has(key)) first.set(key, w); if (first.get(key) !== w || relations(line).length) open.set(key, line); } }); }
  for (const [key, line] of open) bad.set(key, `${key} has no reason in broken.js: ${line}`); }
  assert.equal([...bad.values()].join('\n'), ''); });
/** Whatever is written for a proof must be able to appear: a question that is always too long, say, would vanish without a word. */
test('no written proof question is lost', () => { const lost = []; for (const ch of book.chapters) for (const k of ch.skills) if (!only || only.includes(k.id) || only.includes(`ch${ch.n}`)) k.rungs.forEach(([, , make], at) => {
  if (!make.specs) return; const r = rng(4242 + at), want = new Set(), seen = new Set();
  for (const spec of new Set(make.specs)) { let s = null; for (let i = 0; i < 5000 && !s; i++) s = spec(r); assert.ok(s, `${k.id}: a proof that never comes`); const add = (mode, n) => make.kinds.includes(mode) && Array.from({ length: n }, (_, i) => want.add(`${s.id} ${mode} ${i}`)); add('flaw', s.faults.length); add('use', s.uses?.length ?? 0); add('drop', s.drops?.length ?? 0); if (make.kinds.includes('order')) want.add(`${s.id} order 0`); }
  for (let i = 0; i < 30000 && seen.size < want.size; i++) { const q = make(r); if (!q) continue; const key = `${q.data.proof} ${q.data.mode} ${q.data.item}`; if (want.has(key) && !(q.kind === 'flaw' && q.bad < 0)) seen.add(key); }
  lost.push(...[...want].filter((x) => !seen.has(x)).map((x) => `${k.id}[${at}] ${x}`)); }); assert.deepEqual(lost, []); });
void existsSync;
