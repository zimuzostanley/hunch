// node --test test/books/complex-analysis.test.js   Every answer worked out a second way, from the question's own words.
// Each chapter's checks are in complex-analysis/tNN.js: `default` has a check per level, `claims` settles the statements of the proofs
// by numbers, and `byHand` lists the proofs whose claim no program can settle, which rest on reading.
// ONLY=ch3 or a skill id runs a part; SEEDS=4,5,6 and DRAWS=30 make a harder run.
import { readdirSync } from 'node:fs';
import book from '../../site/books/complex-analysis.js';
import lessons from '../../site/lessons/complex-analysis.js';
import { suite } from './complex-analysis/kit.js';
const checks = {}, claims = {}, hand = [];
for (const f of readdirSync(new URL('./complex-analysis/', import.meta.url)).filter((x) => /^t\d+\w*\.js$/.test(x))) { const m = await import(`./complex-analysis/${f}`); const named = { ...checks.named, ...m.default.named }; Object.assign(checks, m.default, { named }); Object.assign(claims, m.claims ?? {}); hand.push(...(m.byHand ?? [])); }
suite(book.chapters, checks, claims, hand, lessons);

// Three levels once gave data that no function or domain can have. 300 draws each, read from the question alone.
const { joined } = await import('./complex-analysis/t04.js'), { seeded } = await import('../../site/books/kit.js'), { strictEqual, ok } = await import('node:assert'), { test } = await import('node:test');
const level = (id, words) => { const found = []; for (const s of book.chapters.flatMap((c) => c.skills)) if (s.id === id) for (const [, , make] of s.rungs) { const r = seeded(5), some = []; for (let i = 0; i < 60000 && some.length < 300; i++) { const q = make(r); if (q && words.test(q.ask)) some.push(q); else if (i > 900 && !some.length) break; } if (some.length === 300) found.push(...some); } strictEqual(found.length, 300, `${id}: the level was not found`); return found; };
if (!process.env.ONLY) test('data that can exist: essential, schwarz-reflection, general-cauchy', () => {
  for (const q of level('essential', /How many solutions of \$e\^\{2\/z\}/)) { const [, a, c] = q.ask.replace(/ /g, '').match(/-(\d*)e\^\{1\/z\}=(-?\d+)/); ok(1 - Number(a || 1) !== Number(c), `1/z = 0 is counted: ${q.ask}`); }
  for (const q of level('schwarz-reflection', /continuous up to the edge.*mirror point/)) { const S = Number(q.ask.match(/\|f\| = (\d+)/)[1]), w = q.ask.match(/f\([^)]*\) = ([^$]*)\$/)[1].replace(/ /g, ''), im = w.match(/([+-]?\d*)i$/), y = im ? Number(/\d/.test(im[1]) ? im[1] : `${im[1]}1`) : 0, x = Number(im ? w.slice(0, im.index) || 0 : w); ok(x * x + y * y < S * S, `too large inside: ${q.ask}`); }
  for (const q of level('general-cauchy', /In which rows is the rest simply connected/)) for (const i of String(q.answer || '')) ok(joined(q.show.table.rows[i - 1][1].split(', ')), `in several pieces: ${q.show.table.rows[i - 1][1]}`);
});
