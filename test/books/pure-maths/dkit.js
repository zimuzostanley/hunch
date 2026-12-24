// Tools for checking the deeper pass. each(id, check) draws problems from every rung of a skill and hands them to
// check(q, rung, r), which must work the answer out again from what the player is shown.
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../../site/books/pure-maths.js';
import { seeded } from '../../../site/books/kit.js';
import { kit } from './v1.js';
import { fresh } from './fresh.js';

export { assert, kit };
export const { read, span, ints, gcd, prime, tuples, near } = kit;
const skills = Object.fromEntries(book.chapters.flatMap((c) => c.skills.map((k) => [k.id, k])));
export const checked = new Set();
/** SEED=1, SEED=2, ... draw other problems than usual. */
const SHIFT = Number(process.env.SEED ?? 0) * 15485863;
export function each(id, check, n = 40) {
  checked.add(id);
  test(id, () => {
    assert.ok(skills[id], `no skill ${id}`);
    skills[id].rungs.forEach(([, , make], at) => {
      for (let i = 0, old = 0; old < n && i < 3 * n; i++) { // n problems besides those of the last pass, which fresh() checks
        const r = seeded(i * 104729 + 17 * at + 5 + SHIFT); let q = null; for (let k = 0; !q && k < 5000; k++) q = make(r); assert.ok(q, id);
        if (q.kind === 'pick') { const t = q.options[q.right]; assert.ok(t !== undefined); if (t.length > 3) assert.ok(!q.ask.includes(t), `the question gives the answer away: ${q.ask}`); }
        if (q.kind === 'flaw') assert.ok(q.bad < 0 ? q.right === -1 : q.because[q.right], 'flaw without a reason');
        if (!fresh(q)) { old++; check(q, at, r); } // the proofs that the last pass added have their own table
      }
    });
  });
}
/** The statements after (1), (2), ... in a question. */
export const items = (q) => [...q.ask.matchAll(/\((\d)\) (.*?)(?=; \(\d\) |\.$)/g)].map((m) => m[2]);
export const str = (q, s) => assert.equal(q.answer, s, q.ask);
export const tf = (a) => a.map((x) => (x ? 'T' : 'F')).join('');
export const num = (q, v, tol = 1e-6) => assert.ok(typeof v === 'number' && Math.abs(q.answer - v) <= tol, `answer ${q.answer}, but ${v} by the second method: ${q.ask}`);
export const nums = (q, v, tol = 1e-6) => v.forEach((x, i) => assert.ok(Math.abs(q.fields[i].answer - x) <= Math.max(tol, q.fields[i].near ?? 0), `${q.fields[i].label} is given as ${q.fields[i].answer}, but ${x} by the second method: ${q.ask}`));
export const bad = (q, at, why = '') => assert.equal(q.bad, at, `bad should be ${at} ${why}\n${q.claim}\n${q.lines.join('\n')}`);
export const right = (q, re) => assert.match(q.options[q.right], re, `${q.ask}\n${q.options.join(' | ')}`);
/** The one option that matches, which must be the one marked right. */
export const only = (q, f) => { const hits = q.options.map((o, i) => (f(o) ? i : -1)).filter((i) => i >= 0); assert.deepEqual(hits, [q.right], `${q.ask}\n${q.options.join(' | ')}`); };
export const get = (s, re) => { const m = s.match(re); assert.ok(m, `cannot find ${re} in: ${s}`); return m.slice(1); };
/** The TeX pieces of a string. */
export const maths = (s) => s.split('$').filter((_, i) => i % 2);
/** Is this equation or inequality true for these values? */
export const holds = (t, env, fns = '') => Boolean(read(t, fns)(env));
export const value = (t, env = {}, fns = '') => read(t, fns)(env);
export const subsetsOf = (a) => Array.from({ length: 2 ** a.length }, (_, m) => a.filter((_, i) => (m >> i) & 1));
/** Every map from a to b, as arrays of images. */
export const mapsOf = (n, m) => tuples(span(0, m - 1), n);
/** Proofs in words: [claim, what each sound line must contain, or null where any wording is sound]. The first line without it is the broken one. */
export const byTable = (table) => (q) => { const hit = table.filter(([re]) => re.test(q.claim)); assert.equal(hit.length, 1, q.claim); const [, L] = hit[0]; assert.equal(L.length, q.lines.length, q.claim); assert.equal(q.bad, brokenAt(L, q), q.lines.join('\n')); };
/** The first line that fails its pattern. A function looks at the whole problem: a value chosen badly in one line fails in a later one. */
export const brokenAt = (L, q) => L.findIndex((re, i) => re && !(typeof re === 'function' ? re(q.lines, q) : re.test(q.lines[i])));
/** Truth of a formula with \lnot, \land, \lor, \Rightarrow, \Leftrightarrow and \mid (not both), read by the usual order of strength. */
export function logic(src, env) {
  const T = src.replace(/\\ /g, ' ').match(/\\[a-zA-Z]+|[A-Z]\([^)]*\)|[A-Z]|[()]/g); let i = 0;
  const atom = () => { const t = T[i++]; if (t === '\\lnot') return !atom(); if (t === '(') { const v = arrow(); assert.equal(T[i++], ')', src); return v; } const v = typeof env === 'function' ? env(t) : env[t]; assert.equal(typeof v, 'boolean', `${t} in ${src}`); return v; };
  const andor = () => { let v = atom(), last = null; while (['\\land', '\\lor', '\\mid'].includes(T[i])) { const o = T[i++]; assert.ok(!last, `needs brackets: ${src}`); last = o; const w = atom(); v = o === '\\land' ? v && w : o === '\\lor' ? v || w : !(v && w); } return v; };
  const arrow = () => { const v = andor(); if (!/arrow$/.test(T[i] ?? '')) return v; const o = T[i++], w = andor(); assert.ok(!/arrow$/.test(T[i] ?? ''), `needs brackets: ${src}`); return o === '\\Rightarrow' ? !v || w : v === w; };
  const v = arrow(); assert.equal(i, T.length, src); return v;
}
/** Run after all the checks of a part: every skill in these chapters must have one. */
export function covered(lo, hi) { test(`every skill of the deeper pass in chapters ${lo} to ${hi} is checked`, async () => { const v1 = (await import('../../../site/books/pure-maths/v1.js')).default, old = new Set(v1.chapters.flatMap((c) => c.skills.map((k) => k.id))); for (const c of book.chapters) if (c.n >= lo && c.n <= hi) for (const k of c.skills) assert.ok(old.has(k.id) || checked.has(k.id), `no check for ${k.id}`); }); }
