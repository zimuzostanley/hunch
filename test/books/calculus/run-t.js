// Tidying the text must never change what it says. Every text is read before and after: each side of each equation must still
// be there, in the same order, and must still have the same value. A side may go only when it repeats the side before it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { book, live, parse, run, seeded } from './kit.js';
import { watch } from '../../../site/books/calculus/lib.js';
import films from '../../../site/lessons/calculus.js';

const RELATION = / ?(?:=|\\approx|\\to(?![a-z])|\\le(?![a-z])|\\ge(?![a-z])|\\ne(?![a-z])|<|>) ?/;
/** The bare form of one side: spaces, brackets, a 1 in front, a power of 1, a bottom of 1 and an added 0 do not count. */
const bare = (s) => {
  let t = s.replace(/\\left(?![a-z])|\\right(?![a-z])/g, '').replace(/\d+\.\d{9,}/g, (x) => `${Math.round(Number(x) * 1e6) / 1e6}`).replace(/\\[ ,]/g, ' ').replace(/ +/g, '');
  for (let i = 0; i < 4; i++) t = t.replace(/\\frac\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}\{1\}/g, '($1)');
  t = t.replace(/(?<=.)[+-]0(?![\d.a-zA-Z\\(])/g, '').replace(/[()]/g, '').replace(/\{([xt])\}/g, '$1');
  for (let i = 0; i < 3; i++) t = t.replace(/\+-/g, '-').replace(/--/g, '+').replace(/(?<![\d.^_]|frac)1(?=[a-zA-Z\\])(?!1\\(?:times|cdot|right|to|le|ge|quad|,))/g, '').replace(/(?<!_\w)\^(?:\{1\}|1(?![\d.]))/g, '');
  return t.replace(/^\+/, '');
};
const texts = (s) => s.split('$').filter((_, i) => i % 2);
/** Every side of every statement, with sides and statements that only repeat the one before left out. */
const sides = (s) => {
  const all = texts(s).map((m) => m.split(RELATION).filter((x) => x.trim()).filter((x, i, a) => !i || bare(x) !== bare(a[i - 1])));
  return all.filter((p, i) => !i || p.map(bare).join('=') !== all[i - 1].map(bare).join('=')).flat();
};
const worth = (side, seed) => { try { const env = new Proxy({}, { get: (_, k) => (typeof k !== 'string' || k === 'e' || k === '\\pi' || k === '\\infty' ? undefined : /^[fgHsFG]'*$/.test(k) ? (x) => Math.sin(x + k.length) + 2 : 0.3 + ([...k].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, seed) % 89) / 97) }); return run(parse(side), env); } catch { return null; } };

export const fault = (before, after) => {
  if (before === after) return null; const a = sides(before), b = sides(after);
  if (a.length !== b.length) return `${a.length} sides became ${b.length}`;
  for (let i = 0; i < a.length; i++) {
    if (bare(a[i]) === bare(b[i]) && a[i] === b[i]) continue; const [x, y] = [worth(a[i], 7), worth(b[i], 7)];
    if (x !== null && y === null) return `"${b[i]}" cannot be read`;
    if (x === null ? bare(a[i]) !== bare(b[i]) : Number.isFinite(x) && Math.abs(x - y) > 1e-5 * Math.max(1, Math.abs(x))) return `"${a[i]}" became "${b[i]}"`;
  }
  return null;
};

if (live()) {
  // Whoever practises must be able to meet every lesson: each is opened by at least one skill, and each skill opens one that exists.
  test('every lesson is opened by a skill', () => {
    const skills = book.chapters.flatMap((c) => c.skills), open = new Set(skills.map((s) => String(s.lesson)));
    assert.deepEqual(Object.keys(films).filter((n) => !open.has(n)), [], 'lessons that no skill opens');
    assert.deepEqual(skills.filter((s) => !films[s.lesson]).map((s) => s.id), [], 'skills without a lesson');
  });
  test('the reader of tidied text sees the faults it is there for', () => {
    for (const [a, b] of [['$8 - 4 = 4$ m', '$8 - 4$ m'], ['$t^2 - 8t = 0$, so $t = 0$ or $t = 8$', '$t^2 - 8t = 0$ or $t = 8$'], ['$2(0.6931) + 0(1.0986)$', '$2(0.6931)(1.0986)$'], ['$\\lambda^2 - 0\\lambda - k$', '$\\lambda^2\\lambda - k$'], ['$1 = 1 - 2x$', '$1 - 2x$'], ['$\\frac{x+1}{1} \\cdot 3$', '$x+1 \\cdot 3$']]) assert.ok(fault(a, b), `${a} to ${b}`);
    for (const [a, b] of [['$x = \\frac{6}{1} = 6$', '$x = 6$'], ['$1x + -3$', '$x - 3$'], ['$k = \\frac{3}{1}$ and $k = 3$', '$k = 3$'], ['$4 + 0 = 4$', '$4$']]) assert.equal(fault(a, b), null, `${a} to ${b}`);
  });
  const DRAWS = Number(process.env.HUNCH_DRAWS ?? 0) || 40, SEED = Number(process.env.HUNCH_SEED ?? 0);
  // "$-2$8" for -28, "- -1" for + 1, or a formula that is never closed.
  test('no number is torn apart and no two signs meet', () => {
    const torn = (x) => { const p = x.split('$'); return p.length % 2 === 0 || p.some((y, j) => (j % 2 ? /[+-] ?[+-]/.test(y) : (j > 0 && /^\d/.test(y)) || (j < p.length - 1 && /\d$/.test(y)))); }, bad = new Map();
    for (const x of ['above $-2$8', '$3x - -1$', '$x$ and $y']) assert.ok(torn(x), x);
    assert.ok(!torn('from $-28$ to $3 - x$'));
    for (const c of book.chapters) for (const s of c.skills) s.rungs.forEach(([rating, , make], at) => { for (let i = 0; i < DRAWS; i++) {
      const r = seeded(i * 4001 + at * 13 + 5 + SEED * 15485863); let q = null; while (!q) q = make(r);
      for (const x of [q.ask, q.claim, ...q.steps, ...(q.options ?? []), ...(q.lines ?? []), ...(q.because ?? [])]) if (x && torn(x)) bad.set(`${s.id} ${rating}`, x);
    } });
    assert.equal(bad.size, 0, [...bad].map(([k, x]) => `${k}: ${x}`).join('\n'));
  });
  for (const c of book.chapters) test(`tidying changes no equation in chapter ${c.n}`, () => {
    const bad = new Map();
    for (const s of c.skills) s.rungs.forEach(([rating, , make], at) => { for (let i = 0; i < DRAWS; i++) {
      watch.seen = (before, after) => { const w = fault(before, after); if (w && !bad.has(`${s.id} ${rating}`)) bad.set(`${s.id} ${rating}`, `${w} in ${before} ==> ${after}`); };
      make(seeded(i * 7331 + at * 97 + 41 + SEED * 15485863));
    } });
    watch.seen = null; assert.equal(bad.size, 0, [...bad].map(([k, w]) => `${k}: ${w}`).join('\n'));
  });
}
