// Checks the zeta book a second way. Each chapter's file (zeta/t01.js and so on) exports
//   default  skill id -> one checker per level (a proof level needs none). A checker reads the question's words and returns the
//            expected answer; for a choice, the expected option or a function that is true of the right option only.
//   says     skill id -> judge of one row of a "which rows fit" question.
//   claims   proof id -> a numerical check of the claim (given its words), or a sentence saying why it can only be argued.
//   broken   proof id -> for each written fault, a function that is true when the line is false, or the reason in words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import book from '../../site/books/zeta.js';
import lessons from '../../site/lessons/zeta.js';

const seeds = (process.env.SEEDS ?? '1,2,3').split(',').map(Number), DRAWS = Number(process.env.DRAWS ?? 12), only = process.env.ONLY?.split(',');
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const all = { default: {}, says: {}, claims: {}, broken: {} };
for (const f of readdirSync(new URL('./zeta/', import.meta.url)).filter((x) => /^t\d+\.js$/.test(x))) { const m = await import(`./zeta/${f}`); for (const k of Object.keys(all)) for (const [id, v] of Object.entries(m[k] ?? {})) { assert.ok(!(id in all[k]), `${id} is checked twice`); all[k][id] = v; } }
const draw = (make, r) => { for (let n = 0; n < 5000; n++) { const q = make(r); if (q) return q; } throw new Error('never makes a problem'); };
const squash = (s) => String(s).toLowerCase().replace(/[\s{}]/g, ''), skills = book.chapters.flatMap((ch) => ch.skills.filter((k) => !only || only.includes(k.id) || only.includes(`ch${ch.n}`)).map((k) => [ch, k]));

/** Plain arithmetic, or null when there is a letter in it. */
const value = (s) => { const t = s.replace(/\\left|\\right|\\,|\\bigl|\\bigr/g, '').replace(/\\sqrt\{([\d.]+)\}/g, '($1**0.5)').replace(/\\frac\{([-+\d.]+)\}\{([-+\d.]+)\}/g, '(($1)/($2))').replace(/\\frac(\d)(\d)/g, '($1/$2)').replace(/\\cdot|\\times/g, '*').replace(/\^\{([-+\d.]+)\}/g, '**($1)').replace(/\^(\d)/g, '**$1').replace(/\s/g, ''); if (!/^[-+*/().\d]+$/.test(t) || /\d\(|\)\d|\)\(/.test(t)) return null; try { return Function(`return ${t.replace(/(^|\()-([\d.]+)\*\*/g, '$1-1*$2**')}`)(); } catch { return null; } };
/** What the reader sees is typeset well, and every printed equation between plain numbers is true. */
function reads(q, where) {
  const shown = [q.ask, q.claim, ...(q.steps ?? []), ...(q.options ?? []), ...(q.because ?? []), ...(q.lines ?? []), ...(q.show?.table?.rows.flat() ?? [])].filter((x) => typeof x === 'string');
  for (const s of shown) for (const [i, m] of s.split('$').entries()) if (i % 2) { assert.ok(!/[\^_]-?\d\d/.test(m), `${where}: only the first digit is raised in ${m}`); assert.ok(!/[-+] ?-\s?\d|(?<![\d.,}_^\\])1 ?[a-z](?![a-z])/.test(m.replace(/\\frac(\d)/g, '#').replace(/\\[a-z]+/g, '#')), `${where}: untidy ${m}`); } else assert.ok(!/(^|[\s(])-\d/.test(m), `${where}: a hyphen for a minus sign in ${m}`);
  const sound = q.data?.proof ? [q.claim ?? '', ...q.data.sound] : [q.ask, ...(q.steps ?? [])];
  for (const s of sound) for (const [i, m] of s.split('$').entries()) if (i % 2 && m.includes('=')) for (const part of m.replaceAll('\\,', '').split(/\\le|\\ge|<|>|\\approx|,|;|\\quad/)) { const v = part.split('=').map(value); v.forEach((x, k) => { if (k && x !== null && v[k - 1] !== null && Math.abs(x) < 1e15) assert.ok(Math.abs(x - v[k - 1]) <= 1e-9 * Math.max(1, Math.abs(x)), `${where}: ${part} is false`); }); }
}
function one(q, check, where) {
  const want = check(q), say = `${where}\n${q.ask}\n${JSON.stringify(q.show ?? '')}\ngave ${JSON.stringify(q.kind === 'pick' ? q.options[q.right] : q.fields?.map((f) => f.answer) ?? q.answer)}, expected ${typeof want === 'function' ? 'another option' : JSON.stringify(want)}`, close = (a, b, e) => assert.ok(Math.abs(a - b) <= Math.max(e ?? 0, 1e-6) * 0.7 + 1e-7, say);
  if (q.kind === 'num') close(q.answer, want, q.near); else if (q.kind === 'nums') { assert.equal(q.fields.length, want.length, say); q.fields.forEach((f, i) => close(f.answer, want[i], f.near)); }
  else if (q.kind === 'text') assert.equal(squash(q.answer), squash(want), say);
  else if (q.kind === 'order' || q.kind === 'flaw') assert.equal(want, true, say);
  else if (typeof want === 'function') q.options.forEach((o, i) => assert.equal(Boolean(want(o)), i === q.right, `${say}\noption: ${o}`)); else assert.equal(squash(q.options[q.right]), squash(want), say);
}
function proof(q, where) {
  const { sound, mode, proof: id, claim } = q.data, c = all.claims[id]; assert.ok(c, `${where}: no check of the claim ${id}`); if (typeof c === 'function') assert.equal(c(claim, sound), true, `${where}: the claim fails: ${claim}`); else assert.ok(c.length > 20, id);
  if (mode === 'order') { assert.deepEqual(q.lines, sound, where); if (q.needs) assert.equal(q.needs.length, sound.length, where); }
  if (mode === 'flaw') { if (q.bad < 0) assert.deepEqual(q.lines, sound, where); else q.lines.forEach((x, i) => assert.equal(x === sound[i], i !== q.bad, where)); }
  if (mode === 'next') assert.equal(q.options[q.right], sound[q.show.table.rows.length], where);
}
for (const [ch, k] of skills) test(`${ch.n} ${k.id}`, () => k.rungs.forEach(([, , make], at) => {
  for (const seed of seeds) { const r = rng(seed * 1009 + at * 31); for (let i = 0; i < DRAWS; i++) {
    const q = draw(make, r), where = `${k.id}[${at}] seed ${seed}`; reads(q, where); if (q.data?.proof) { proof(q, where); continue; }
    if (/Type the numbers of all rows that fit/.test(q.ask)) { const f = all.says[k.id]; assert.ok(f, `${where}: no judge`); const right = q.show.table.rows.filter(([, s]) => { const t = f(s, q); assert.equal(typeof t, 'boolean', `${where}: cannot judge ${s}`); return t; }).map(([n]) => n).join(' ') || 'none'; assert.equal(q.answer, right, `${where}\n${q.ask}\n${JSON.stringify(q.show.table.rows)}`); continue; }
    const f = all.default[k.id]?.[at]; assert.ok(f, `${where} has no check`); one(q, f, where);
  } }
}));
test('every skill names a lesson of its chapter, and every lesson is opened by a skill', () => { const used = new Set(); for (const ch of book.chapters) for (const k of ch.skills) { assert.ok(lessons[k.lesson], `${k.id} names lesson ${k.lesson}`); assert.equal(k.lesson.split('.')[0], String(ch.n), k.id); used.add(k.lesson); } if (!only) assert.deepEqual(Object.keys(lessons).filter((x) => !used.has(x)), []); });
/** The first zeros as printed at lmfdb.org/zeros/zeta (read on 24 December 2026), and two further down the list. */
const TABLE = [[1, 14.134725], [2, 21.022040], [3, 25.010858], [4, 30.424876], [5, 32.935062], [6, 37.586178], [7, 40.918719], [8, 43.327073], [9, 48.005151], [10, 49.773832], [50, 143.111846], [100, 236.524230]];
test('the zeros and the values of zeta behind the lessons', async () => {
  const { ZEROS, zeta, hardy } = await import('../../site/books/zeta/num.js'), { zetaC, zetaReal } = await import('./zeta/lib.js');
  for (const [n, t] of TABLE) assert.ok(Math.abs(ZEROS[n - 1] - t) < 6e-7, `zero ${n}: ${ZEROS[n - 1]}`);
  ZEROS.slice(0, 20).forEach((t, i) => assert.ok(Math.hypot(...zetaC(0.5, t, 90)) < 1e-8, `zero ${i + 1} is not one`)); ZEROS.forEach((t, i) => { assert.ok(hardy(t - 1e-6) * hardy(t + 1e-6) < 0, `no change of sign at zero ${i + 1}`); if (i) assert.ok(t > ZEROS[i - 1]); });
  // Exact values. At -7 the terms of the sum reach 5 million, so doubles leave 6e-9; the book prints 5 decimals at most here.
  for (const [n, v] of [[-7, 1 / 240], [-6, 0], [-5, -1 / 252], [-3, 1 / 120]]) assert.ok(Math.abs(zeta([n, 0])[0] - v) < 1e-8, `zeta(${n})`);
  for (const s of [-1, 0, 0.5, 2, 3, 7.5]) assert.ok(Math.abs(zeta([s, 0])[0] - zetaReal(s)) < 1e-9, `zeta(${s})`);
  for (const [a, b] of [[0.5, 3], [0.1, 20], [1, 14], [2, 30], [0.7, 41]]) { const p = zeta([a, b]), q = zetaC(a, b, 90); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-8, `zeta(${a} + ${b}i)`); }
});
const specs = [...new Set(skills.flatMap(([, k]) => k.rungs.flatMap(([, , make]) => make.specs ?? [])))];
test('every broken line is false or does not follow, and is no bare choice', () => { const bad = new Set(); for (const spec of specs) { const r = rng(seeds[0] * 7919 + 1); for (let i = 0; i < 200; i++) { const s = draw(spec, r), why = all.broken[s.id]; if (!why) { bad.add(`${s.id}: nothing in broken`); break; } if (why.length !== s.faults.length) bad.add(`${s.id}: ${why.length} reasons for ${s.faults.length} faults`);
  s.faults.forEach((f, n) => { if (!f) return; if (typeof why[n] === 'function' ? why[n](f[1], s) !== true : !(why[n]?.length > 15)) { if (![...bad].some((b) => b.startsWith(`${s.id} ${n}: not`))) bad.add(`${s.id} ${n}: not shown to be false: ${f[1]} IN ${s.claim}`); } if (/^(Let|Take|Choose|Put|Set|Suppose|Fix)\b[^.:]*\.?$/.test(f[1])) bad.add(`${s.id} ${n}: only a choice`); if (f[1] === s.lines[f[0]]) bad.add(`${s.id} ${n}: the same as the sound line`); }); if (new Set(s.faults.filter(Boolean).map((f) => f[2])).size < 3) bad.add(`${s.id}: fewer than three reasons`); } } assert.deepEqual([...bad], []); });
/** Whatever is written must be able to appear. */
test('no written proof question is lost', () => { const lost = []; for (const [, k] of skills) k.rungs.forEach(([, , make], at) => { if (!make.specs) return; const r = rng(4242 + at), want = new Set(), seen = new Set();
  for (const spec of make.specs) { const s = draw(spec, r); if (make.kinds.includes('flaw')) s.faults.forEach((f, i) => f && want.add(`${s.id} flaw ${i}`)); if (make.kinds.includes('use')) (s.uses ?? []).forEach((_, i) => want.add(`${s.id} use ${i}`)); if (make.kinds.includes('next')) new Set(s.faults.filter(Boolean).map((f) => f[0]).filter(Boolean)).forEach((i) => want.add(`${s.id} next ${i}`)); if (make.kinds.includes('order')) want.add(`${s.id} order 0`); }
  for (let i = 0; i < 20000 && seen.size < want.size; i++) { const q = make(r); if (q && !(q.kind === 'flaw' && q.bad < 0)) { const key = `${q.data.proof} ${q.data.mode} ${q.data.item}`; if (want.has(key)) seen.add(key); } } lost.push(...[...want].filter((x) => !seen.has(x)).map((x) => `${k.id}[${at}] ${x}`)); }); assert.deepEqual(lost, []); });
/** The right option is neither nearly always nor nearly never the longest, over a level. */
test('length does not give the answer away', () => { const bad = [], size = (s) => String(s).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\ ]/g, '').length; for (const [, k] of skills) k.rungs.forEach(([, , make], at) => { const r = rng(99 + at); let n = 0, top = 0; for (let i = 0; i < 150; i++) { const q = draw(make, r); if (q.kind !== 'pick') continue; n++; const s = q.options.map(size); if (s.every((x, j) => j === q.right || x < s[q.right])) top++; } if (n > 60 && top / n > 0.5) bad.push(`${k.id}[${at}] longest ${top} of ${n}`); }); assert.deepEqual(bad, []); });
