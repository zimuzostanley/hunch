// Checks the abstract algebra book a second way. Each chapter's file (abstract-algebra/t01.js and so on) reads the words of a
// question and works the answer out by brute force or by another method, with its own groups, rings and polynomials.
// A check returns the expected answer (number, list, string), or for a choice a function that is true of the right option only.
// Statements to judge are checked one at a time by `says`, and the claim of every proof by `claims`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import book from '../../site/books/abstract-algebra.js';
import { lost } from '../../site/books/abstract-algebra/lib.js';
import { split } from './abstract-algebra/lib.js';

const seeds = (process.env.SEEDS ?? '1,2,3').split(',').map(Number), rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const parts = {}, claims = {}; for (const f of readdirSync(new URL('./abstract-algebra/', import.meta.url)).filter((x) => /^t\d+\w*\.js$/.test(x))) { const m = await import(`./abstract-algebra/${f}`); Object.assign(parts, m.default); Object.assign(claims, m.claims ?? {}); }
const squash = (s) => String(s).toLowerCase().replace(/[\s{}]/g, ''), near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
/** "Let g act on X." can not be wrong: a damaged line that starts with a choice must go on to say something about it. */
const onlyChoice = (line) => { const s = line.replace(/\$[^$]*\$/g, 'x'); return /^(Let|Take|Choose|Put|Send|Pick|Suppose|Look|Use|Start|Call|Fix|Draw|Colour)\b/.test(s) && !/[.:;] \S|, (so|and|as|because|which|then)\b/.test(s); };
const settled = {};
/** A proof question: the shape is right, the damage is where it is said to be, and the claim itself holds. */
function proof(q, where) {
  const { sound, mode, proof: id, claim } = q.data; assert.ok(claims[id], `${where}: no check of the claim ${id}`); const verdict = claims[id].length ? claims[id](claim, q) : (settled[id] ??= claims[id]()); assert.equal(verdict, true, `${where}: the claim fails: ${claim}`);
  if (mode === 'order') { assert.deepEqual(q.lines, sound, where); if (q.needs) assert.equal(q.needs.length, sound.length, where); }
  if (mode === 'flaw') { if (q.bad < 0) assert.deepEqual(q.lines, sound, where); else { assert.deepEqual(q.lines.slice(0, q.bad), sound.slice(0, q.bad), where); assert.notEqual(q.lines[q.bad], sound[q.bad], where); assert.ok(!sound.includes(q.lines[q.bad]), `${where}: the broken line is a sound one`); assert.ok(!onlyChoice(q.lines[q.bad]), `${where}: ${id} marks a line that only chooses something: ${q.lines[q.bad]}`); } }
  if (mode === 'next') { const at = q.show.table.rows.filter(([n]) => n !== 'Claim').length; assert.equal(q.options[q.right], sound[at], where); }
  if (mode === 'use') assert.ok(Number.isInteger(q.answer) && q.answer >= 1 && q.answer <= sound.length, where);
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
      let q = null; for (let n = 0; n < 5000 && !q; n++) q = make(r); assert.ok(q, `${k.id}[${at}] never makes a problem`); const where = `${k.id}[${at}] seed ${seed}`;
      if (q.data?.proof) { proof(q, where); continue; }
      const c = parts[k.id]; assert.ok(c, `${k.id} has no check`);
      if (/Type the numbers of the true ones/.test(q.ask)) { const right = q.show.table.rows.filter(([, s]) => { const t = c.says(s, q); assert.equal(typeof t, 'boolean', `${where}: cannot judge ${s}`); return t; }).map(([n]) => n).join(' ') || 'none'; assert.equal(q.answer, right, `${where}\n${JSON.stringify(q.show.table.rows)}`); continue; }
      const f = Array.isArray(c) ? c[at] : c[at] ?? c.all; assert.ok(f, `${k.id}[${at}] has no check`);
      if (/\(1\) .* \(2\) /s.test(q.ask) && q.fields?.[0]?.label === '(1)') for (const x of split(q)) one({ ...x, kind: 'num' }, f, where); else one(q, f, where);
    } }
  });
});
// One letter must not stand for two things. Two draws of one template that differ only in their letters must use equally many different ones.
const GREEK = 'alpha|beta|gamma|delta|varepsilon|epsilon|zeta|eta|vartheta|theta|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|varphi|phi|chi|psi|omega|Lambda|Omega|Phi|Psi|ell', SIGN = new RegExp(`\\\\(?:${GREEK})(?![a-zA-Z])|\\\\[a-zA-Z]+|[a-zA-Z]`, 'g'), LETTER = new RegExp(`^(?:\\\\(?:${GREEK})|[a-zA-Z])$`);
const letters = (t) => { const used = new Set(), form = t.replace(/\$([^$]*)\$/g, (_, m) => `$${m.replace(/P?[SG]L_?/g, '@').replace(/\\(?:operatorname|text|mathbb|mathcal|mathrm|begin|end)\{[^}]*\}/g, '@').replace(/\s+/g, '').replace(SIGN, (x) => (LETTER.test(x) ? (used.add(x), '*') : x)).replace(/\d+/g, '#')}$`); return { n: used.size, form }; };
for (const ch of book.chapters) if (!only || only.includes(`ch${ch.n}`)) test(`${ch.n} no letter stands for two things in a proof`, () => {
  const bad = []; for (const k of ch.skills) k.rungs.forEach(([, , make], at) => { const r = rng(ch.n * 7919 + at), forms = new Map(); for (let i = 0; i < Number(process.env.LETTERS ?? 300); i++) { const q = make(r); if (!q) continue; if (!q.data?.proof) break; const t = [q.data.claim, ...(q.kind === 'flaw' ? q.lines : q.data.sound)].join(' | '), { n, form } = letters(t), key = q.data.proof + form; forms.set(key, [...(forms.get(key) ?? []), [n, t]]); } for (const g of forms.values()) { const top = Math.max(...g.map(([n]) => n)), low = g.find(([n]) => n < top); if (low) bad.push(`${k.id}[${at}] ${low[1]}`); } });
  assert.deepEqual(bad.slice(0, 5), []);
});
test('no written proof question is thrown away for its length', () => assert.deepEqual([...lost], []));
test('every skill names a lesson of its own chapter', async () => { const L = (await import('../../site/lessons/abstract-algebra.js')).default; for (const ch of book.chapters) for (const k of ch.skills) { assert.ok(L[k.lesson], `${k.id} names lesson ${k.lesson}`); assert.equal(String(k.lesson).split('.')[0], String(ch.n), k.id); } });
void existsSync;
