// Checks the C++ book against g++ and clang++. The compilers' answers are kept in cpp/golden-<chapter>.json: for each problem
// drawn there, what the program printed, or 1 where the question was which code compiles, links or is caught by the sanitizers and
// the compilers agreed, or 0 where no compiler can decide and the answer rests on the standard. The levels with such problems are
// listed as byRule. Here the same problems are drawn again and compared, without needing a compiler.
// The recorded draws are named in cpp/golden.json. A changed question is no longer recognised and fails until it is recorded anew.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seeded } from '../../site/books/kit.js';
import { keyOf, shownIn, truth } from './cpp/kit.js';

const book = (await import(process.env.BOOK ?? '../../site/books/cpp.js')).default, lessons = (await import('../../site/lessons/cpp.js')).default;
const read = (f) => JSON.parse(readFileSync(new URL(`./cpp/${f}.json`, import.meta.url), 'utf8')), { seed, draws, byRule } = read('golden');
const draw = (make, r) => { for (let n = 0; n < 5000; n++) { const p = make(r); if (p) return p; } return null; };

for (const ch of book.chapters) {
  const golden = read(`golden-${ch.n}`);
  for (const k of ch.skills) test(`${ch.n} ${k.id}`, () => k.rungs.forEach(([, , make], at) => {
    const name = `${k.id}[${at}]`; let settled = 0;
    for (let i = 0; i < draws; i++) {
      const p = draw(make, seeded(seed * 100003 + i * 7919 + at + 1)); assert.ok(p, `${name} never makes a problem`); if (!p.data?.std) { assert.ok(byRule.includes(name), `${name} has a problem no compiler has seen`); continue; }
      const got = golden[keyOf(p)], say = `${name} draw ${i}\n${p.ask}\n${p.show?.code ?? ''}`; assert.notEqual(got, undefined, `not recorded: ${say}`); if (got !== 0) settled++; else assert.ok(byRule.includes(name), `no compiler decides: ${say}`);
      if (p.data.runs?.length) assert.equal(truth(p, got), null, say);
    }
    if (byRule.includes(name)) assert.ok(settled < draws, `${name} is checked after all: take it off the list`);
    for (const s of [11, 12, 13]) for (let i = 0; i < 20; i++) { const p = draw(make, seeded(s * 1009 + i * 31 + at)); assert.equal(shownIn(p), null, `${name}: the code shown is not the code compiled`); }
  }));
}
test('from chapter 7 on every question says what its answer depends on: a standard or the platform', () => { for (const ch of book.chapters.filter((c) => c.n > 6)) for (const k of ch.skills) k.rungs.forEach(([, , make], at) => { for (let i = 0; i < 40; i++) { const p = draw(make, seeded(i * 97 + at)); assert.match(p.ask, /C\+\+(11|14|17|20|23)|64-bit Linux/, `${k.id}[${at}]: ${p.ask}`); } }); });
test('every skill names a lesson of its own chapter', () => { for (const ch of book.chapters) for (const k of ch.skills) { assert.ok(lessons[k.lesson], `${k.id} names lesson ${k.lesson}`); assert.equal(String(k.lesson).split('.')[0], String(ch.n), k.id); } });
