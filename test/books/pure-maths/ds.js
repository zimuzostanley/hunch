// Checks of the proofs that s.js, t.js and u.js add to the hard levels. fresh.js says what each line must contain. Here:
// every written proof and every one of its broken forms is really asked, no form is lost on the way, and formulas with
// changing numbers are worked out. Whether the words of a line follow from the line before was judged by hand.
import test from 'node:test';
import { BANKS } from '../../../site/books/pure-maths/mix.js';
import { crackAny, prove } from '../../../site/books/pure-maths/lib.js';
import { seeded } from '../../../site/books/kit.js';
import book from '../../../site/books/pure-maths.js';
import { assert, holds, kit, maths, near, value } from './dkit.js';
import { TABLE, fresh, seen } from './fresh.js';

const SHIFT = Number(process.env.SEED ?? 0) * 15485863, N = Number, bankOf = (B, r) => (typeof B === 'function' ? B(r) : B);
const draw = (make, seed) => { const r = seeded(seed * 104729 + 11 + SHIFT); for (let k = 0; k < 5000; k++) { const q = make(r); if (q) return q; } return assert.fail('nothing drawn'); };
const xs = [-7.3, -2, -0.4, 0.3, 1.6, 5, 12];
/** Formulas with numbers in them, worked out at several points. Each takes the shown problem. */
const SUMS = [
  [/^No rational number \$(\w)\$ satisfies \$\w\^3 \+ \w \+ (\d+) = 0/, (q, [, c]) => { assert.ok(N(c) % 2 === 1); for (let b = 1; b < 60; b++) for (let a = -200; a <= 200; a++) assert.notEqual(a ** 3 + a * b * b + N(c) * b ** 3, 0); }],
  [/^\$\\sqrt\{(\d+)\} \+ \\sqrt\{(\d+)\}\$/, (q, [p, r]) => { assert.ok(kit.prime(N(p)) && kit.prime(N(r)) && p !== r); assert.ok(q.lines[2].includes(`$${p * r} = `) || q.bad === 2); if (q.bad !== 1) { const [s, k, t] = q.lines[1].match(/= (\d+) \+ (2?)\\sqrt\{(\d+)\}/).slice(1); assert.ok(near(N(s) + 2 * Math.sqrt(N(t)), (Math.sqrt(p) + Math.sqrt(r)) ** 2) && k === '2'); } }],
  [/^For integers let .* mean that \$\w \+ (\d+)\w\$ is a multiple of \$(\d+)\$/, (q, [k, m]) => assert.equal(N(k), N(m) - 1)],
  [/^On a ball of radius \$1\$, a convex polygon with \$(\d+)\$ corners/, (q, [n]) => assert.ok(q.claim.includes(`- ${n - 2}\\pi$`))],
  [/^In the plane with polar .* = (\d+)\$ has length \$(\d+)\\pi/, (q, [k, l]) => assert.equal(2 * k, N(l))],
  [/satisfies \$(\d+)x \+ (\d+) = 0|satisfies \$(\d+)\w \+ (\d+) = 0/, (q, m) => { const [a, c] = m.filter(Boolean).map(N); if (q.bad !== 0) { const [u, v] = q.lines[0].match(/-\\frac\{(\d+)\}\{(\d+)\}/).slice(1).map(N); assert.ok(near(a * (-u / v) + c, 0)); } }],
  [/^The map \$\w\((\w), (\w)\) = (\d+)\w \+ (\d+)\w\$ from pairs/, (q, [m, n, a, b]) => { const [x, y] = q.lines[1].match(/Put \$\w = ([^$]*)\$ and \$\w = ([^$]*)\$/).slice(1), k = q.lines[0].match(/Let \$(\w)/)[1]; for (const v of [-3, 1, 10]) { const at = N(a) * value(x, { [k]: v }) + N(b) * value(y, { [k]: v }); assert.equal(near(at, v), q.bad !== 2 , q.lines.join('\n')); } if (q.bad === 3 && !/any value/.test(q.lines[0])) { const [u, w] = q.steps[0].match(/\+ (\d+), \w - (\d+)\)/).slice(1).map(N); assert.equal(N(a) * u, N(b) * w); } void m; void n; }],
  [/^If \$\(\w - (\d+)\)\(\w - (\d+)\) < 0\$, then \$(\d+) < \w < (\d+)/, (q, [a, b, c, d]) => { assert.ok(a === c && b === d && N(a) < N(b)); }],
  [/^Let \$\|\w\(\w\) - .* \\le (\d+)\(/, (q, [p]) => q.lines.slice(0, 3).forEach((l) => assert.ok(l.includes(`\\frac{${p}(`) || !l.includes('^2')))],
  [/no common divisor with \$(\d+)\$/, (q, [m]) => assert.ok(q.lines.join('').includes(`$${m}$ divides`))],
  [/^If \$\w\^2 \\equiv 1 \\pmod\{(\d+)\}/, (q, [m]) => { const x = N(q.steps[0].match(/\w = (\d+)\$ has/)[1]); assert.equal((x * x) % m, 1); assert.ok(x % m !== 1 && x % m !== m - 1); }],
  [/^The set of all .* = (\d+)\$ is a smooth/, (q, [c]) => assert.ok(N(c) > 0)],
  [/^The equation \$\\sqrt\{(\d*)(\w) \+ (\d+)\} = \w\$ has exactly one real solution, \$(\d+)\$/, (q, [k0, x, c, a]) => {
    const k = N(k0 || 1), b = N(c) / N(a); assert.ok(near(Math.sqrt(k * a + N(c)), N(a))); assert.ok(near(-k * b + N(c), b * b) && b > 0); assert.ok(q.lines[0].includes(`(${x} - ${a})(${x} + ${b})`)); for (const v of xs) assert.ok(near(v * v - k * v - N(c), (v - a) * (v + b)));
  }],
  [/^\$\\frac\{(\d*)n\}\{n\^2 \+ 1\}\$ tends|^\$\\frac\{(\d*)\w\}\{\w\^2 \+ 1\}\$ tends/, (q) => { const t = maths(q.lines[1]).find((s) => s.includes('^2')); for (const v of [1, 2, 9, 40]) { const l = t.match(/n|m|k|j|N/)?.[0]; const ok = holds(t, { [l]: v }); assert.equal(ok, q.bad !== 1, t); } }],
  [/^\$(\w)\^2 \+ (\d*)\w < 2\w\^2\$ for every integer \$\w > (\d+)\$/, (q, [n, p, p2]) => { assert.equal(N(p || 1), N(p2)); for (const v of [1, 2, 30]) { assert.ok(holds(maths(q.claim)[0], { [n]: N(p2) + v })); assert.ok(!holds(maths(q.claim)[0], { [n]: N(p2) })); } }],
  [/^The map \$\w\((\w)\) = \\frac\{\w \+ (\d+)\}\{\w - 1\}\$/, (q, [x, p]) => {
    const u = q.claim.match(/value \$(\w)/)[1], [X] = q.lines[0].match(/put \$\w = ([^$]*)\$/).slice(1); for (const v of [-3, 0.5, 4]) { const xv = value(X, { [u]: v }); assert.ok(near((xv + N(p)) / (xv - 1), v)); const [t1, t2] = maths(q.lines[2]).map((t) => t.split(' = ')); const same = near(value(t1[0], { [x]: xv }), value(t1[1], { [u]: v })) && near(value(t2[0], { [x]: xv }), value(t2[1], { [u]: v })); assert.equal(same, q.bad !== 2, q.lines[2]); } void x;
  }],
  [/^If \$(\d+)\$ divides \$(\w)\$, then \$\d+\$ divides \$\w\^2 \+ (\d+)/, (q, [a, n, b]) => { assert.equal(a, b); if (q.bad !== 1 && q.bad !== 0) for (const k of [-2, 1, 5]) { const kk = q.lines[0].match(/= \d+(\w)\$/)[1], [l, m, r] = maths(q.lines[1])[0].split(' = '), e = { [n]: a * k, [kk]: k }; assert.ok(near(value(l, e), value(m, e)) && near(value(m, e), value(r, e))); } }],
  [/x\^p|\^p \\equiv/, () => { for (const p of [2, 3, 5, 7, 11]) for (let k = 1; k < p; k++) { const f = (n) => (n < 2 ? 1 : n * f(n - 1)); assert.equal((f(p) / (f(k) * f(p - k))) % p, 0); } assert.equal(6 % 4 === 0, false); }],
];
const used = new Set();
const sums = (q) => { for (const [re, f] of SUMS) { const m = q.claim.match(re); if (m) { used.add(re); f(q, m.slice(1)); } } };

for (const [name, B] of Object.entries(BANKS)) test(`the proofs of ${name}: each is asked, and so is each of its broken forms`, () => {
  bankOf(B, seeded(1)).forEach((E, i) => {
    const want = [E, ...(E.also ?? [])].flatMap((e) => e.rows).filter(Array.isArray).reduce((a, x) => a + x.length - 1, 0), got = new Set(); let sound = 0;
    for (let s = 0; s < 40 * want + 40; s++) { const q = draw((r) => crackAny([bankOf(B, r)[i]])(r), s); assert.ok(fresh(q), `not in the table: ${q.claim}`); sums(q); if (q.bad < 0) sound++; else got.add(`${q.bad} ${q.because[q.right].replace(/\$[^$]*\$/g, '$')} ${q.data.broke} ${q.steps[0].slice(0, 6)} ${q.steps[0].replace(/\$[^$]*\$/g, '').length}`); assert.equal(new Set(q.because).size, 3); }
    assert.ok(got.size >= want, `${E.claim}: ${got.size} of ${want} broken forms were asked`); assert.equal(sound > 0, !E.bad, E.claim);
    if (E.needs) for (let s = 0; s < 10; s++) { const q = draw((r) => prove([bankOf(B, r)[i]])(r), s); kit.checkOrder(q); assert.ok(fresh(q)); sums(q); }
  });
});
test('every entry of the table is used, with every line it speaks of', () => {
  for (const [re, , L] of TABLE) { const s = seen.get(String(re)); assert.ok(s, `never drawn: ${re}`); if (typeof L === 'object') for (const j of Object.keys(L)) assert.ok(s.has(j), `line ${N(j) + 1} never failed: ${re}`); }
  for (const [re] of SUMS) assert.ok(used.has(re), `never drawn: ${re}`);
});
test('the hard levels ask the old problems and the new ones', () => {
  const src = Object.fromEntries(book.chapters.flatMap((c) => c.skills.map((k) => [k.id, k.rungs]))), mixed = [['gaps-in-contradictions', 0], ['self-membership', 1], ['gaps-in-class-proofs', 0], ['gaps-in-order-proofs', 0], ['false-inductions', 0], ['gaps-about-infinite-sets', 0], ['no-map-onto-the-subsets', 0], ['no-map-onto-the-subsets', 1], ['gaps-in-limit-laws', 0], ['a-limit-at-every-point', 0], ['a-limit-at-every-point', 1], ['gaps-in-group-proofs', 0], ['gaps-in-open-set-proofs', 0], ['gaps-on-curved-spaces', 0], ['gaps-in-ideal-proofs', 0], ['check-quantifier-order', 1], ['gaps-in-uniform-proofs', 0], ['gaps-in-definitions', 0], ['check-cases', 1], ['gaps-in-set-laws', 0], ['check-homomorphisms', 1], ['gaps-about-maps', 0], ['gaps-on-quotients', 0], ['a-map-on-the-classes', 0], ['a-map-on-the-classes', 2], ['gaps-in-building-proofs', 0], ['least-combination', 0], ['least-combination', 1], ['gaps-in-analysis', 0], ['small-steps-far-away', 0], ['unlawful-steps', 0], ['gaps-with-covers', 0], ['pull-the-cover-back', 0], ['pull-the-cover-back', 1], ['gaps-about-manifolds', 0], ['gaps-in-the-dictionary', 0], ['scratch-paper-traps', 0], ['four-checks', 0]];
  for (const [id, at] of mixed) { let a = 0, b = 0; for (let s = 0; s < 80; s++) { if (fresh(draw(src[id][at][2], s))) b++; else a++; } assert.ok(a > 5 && b > 3, `${id}[${at}]: ${a} old, ${b} new`); }
});
