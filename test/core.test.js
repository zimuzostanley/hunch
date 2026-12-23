import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../site/core.js';
const each = (kind, f) => c.groups.find((g) => g.kind === kind).ids.forEach((id) => { for (let l = 1; l <= c.skills[id].levels; l++) for (let i = 0; i < 1500; i++) f(id, c.make(id, Math.random, l)); });
const calc = (ask) => { // read the sum as written, independently of how it was built
  const s = ask.replaceAll(',', ''); let m;
  if ((m = s.match(/^(\d+)% of (\d+)$/))) return (m[1] * m[2]) / 100;
  if ((m = s.match(/^(\d+) with (\d+)% off$/))) return m[1] * (100 - m[2]) / 100;
  if ((m = s.match(/^(\d+) × (\d+)$/))) return m[1] * m[2];
  if ((m = s.match(/^(\d+)²$/))) return m[1] ** 2;
  if ((m = s.match(/^(\d+) ÷ (\d+)$/))) return m[1] / m[2];
  throw Error(ask);
};
test('sums: answer matches the sum, is whole, last step states it, every equation holds', () => each('sum', (id, q) => {
  const a = c.solve(q);
  assert.ok(Math.abs(a.answer - calc(a.ask)) < 1e-9, a.ask);
  assert.ok(Number.isInteger(a.answer), a.ask);
  assert.ok(a.steps.at(-1).endsWith(c.fmt(a.answer)), a.steps.at(-1));
  for (const s of a.steps) for (const m of s.replaceAll(',', '').matchAll(/([\d.]+) ([×+−÷]) ([\d.]+) = ([\d.]+)/g)) {
    const [x, y, z] = [m[1], m[3], m[4]].map(Number);
    assert.ok(Math.abs({ '×': x * y, '+': x + y, '−': x - y, '÷': x / y }[m[2]] - z) < 1e-9, s);
  }
  assert.equal(c.judge(q, a.answer).right, true); assert.equal(c.judge(q, a.answer + 1).right, false);
}));
test('figures add up to the answer', () => each('sum', (id, q) => {
  const { fig, answer } = c.solve(q), n = (s) => Number(s.replaceAll(',', ''));
  if (fig.bar) assert.ok(Math.abs(fig.bar.filter((x) => !x.off).reduce((t, x) => t + n(x.label), 0) - answer) < 1e-9, id);
  if (fig.area) assert.equal(fig.area.cols.reduce((a, b) => a + b) * fig.area.rows.filter((_, i) => !fig.area.off?.includes(i)).reduce((a, b) => a + b) + (fig.area.extra ?? 0), answer, id);
}));
test('planes: targets fit the grid and judge right; no NaN in the words', () => each('plane', (id, q) => {
  const a = c.solve(q);
  assert.doesNotMatch(JSON.stringify(a), /NaN|null|undefined|Infinity/);
  if (id === 'eigen') { for (const { l, v } of a.lines) { const w = c.apply(q.m, v); assert.ok(Math.hypot(w[0] - l * v[0], w[1] - l * v[1]) < 1e-2); assert.ok(c.judge(q, v).right); assert.ok(c.judge(q, v.map((x) => -x)).right); } return; }
  assert.ok(c.judge(q, a.target).right);
  if (id !== 'area') assert.ok(Math.max(...a.target.map(Math.abs)) <= 5);
  if (id === 'back') assert.deepEqual(c.apply(c.inverse(q.m), c.apply(q.m, q.v)).map(Math.round), q.v);
}));
test('chances: the formula agrees with playing it out, at every setting', () => {
  assert.equal(Math.round(c.solve({ skill: 'birthday', n: 4 }).p * 1000), 507);
  for (const id of c.groups.find((g) => g.kind === 'chance').ids) c.skills[id].list.forEach((n, i) => {
    const { p } = c.solve({ skill: id, n: i }); let hits = 0;
    for (let k = 0; k < 20000; k++) if (c.skills[id].run(n, Math.random)) hits++;
    assert.ok(Math.abs(hits / 20000 - p) < 0.018, `${id} ${n}: ${p} vs ${hits / 20000}`);
  });
});
test('the positive test: playing it out with real people gives the same chance', () => {
  let ill = 0, pos = 0; while (pos < 40000) { const has = Math.random() < 0.01; if (Math.random() < (has ? 0.9 : 0.09)) { pos++; if (has) ill++; } }
  assert.ok(Math.abs(ill / pos - c.solve({ skill: 'test', n: 5 }).p) < 0.01);
});
test('today: twelve different skills, leaning to the weak ones', () => {
  assert.equal(new Set(c.today({}).map((q) => q.skill)).size, 12);
  const t = Date.now(), log = Object.fromEntries(Object.keys(c.skills).map((id) => [id, Array.from({ length: 5 }, (_, i) => ({ t: t - i, s: id === 'div8' ? 0 : 1, l: c.skills[id].levels, ms: 2000 }))]));
  let seen = 0; for (let i = 0; i < 300; i++) { const d = c.today(log); assert.equal(new Set(d.map((q) => q.skill)).size, 12); if (d.some((q) => q.skill === 'div8')) seen++; }
  assert.ok(seen > 250);
});
test('merging two devices keeps the newest and never repeats', () => {
  const a = { div8: [{ t: 1, s: 1 }, { t: 3, s: 0 }] }, b = { div8: [{ t: 3, s: 0 }, { t: 2, s: 1 }] };
  assert.deepEqual(c.merge(a, b).div8.map((x) => x.t), [1, 2, 3]);
});

import { FLAWS, NEXTS } from '../site/more.js';
const nums = (s) => [...s.replaceAll(',', '').matchAll(/\d+(\.\d+)?/g)].map((m) => Number(m[0]));
// Solve each word problem again from its words alone, a different way from the app.
const again = {
  rate: [([n, t, k]) => (t / n) * k, ([m, g, k]) => (g / m) * k, ([p, d, k]) => (p * d) / k],
  speed: [([v, h]) => v * (h + 0.5), ([d, v]) => (d / v) * 60, ([a, b]) => 2 / (1 / a + 1 / b)],
  before: [([p, now]) => now / (1 - p / 100), ([p, now]) => now / (1 + p / 100), ([b, p]) => b * (1 + p / 100) * (1 - p / 100)],
  average: [([n, m]) => n * m, ([n, m, want]) => want * (n + 1) - n * m, ([a, x, b, y]) => (a * x + b * y) / (a + b)],
  double: [([s, t, all]) => s * 2 ** (all / t), ([p]) => Math.log(2) / Math.log(1 + p / 100), ([d, , part]) => d - Math.log2(part)],
  together: [([a, b]) => 1 / (1 / a + 1 / b), ([a, b]) => 1 / (1 / a - 1 / b), ([t, a]) => 1 / (1 / t - 1 / a)],
  mix: [([a, x, b, y]) => (a * x + b * y) / (a + b), ([v, lo, hi, t]) => { let x = 0; while (Math.abs((v * lo + x * hi) / (v + x) - t) > 1e-9) x++; return x; }],
  count: [([a, b, c2]) => a * b * c2, ([n]) => { let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) k++; return k; }, ([, n, w]) => { let k = 0; const N = n + w; for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) for (let h = 0; h < j; h++) if (i >= n || j >= n || h >= n) k++; return k; }],
};
const eqs = (steps) => { for (const s of steps) for (const m of s.replaceAll(',', '').matchAll(/(?<![\d×+−÷] )(?<![\d./])([\d.]+) ([×+−÷]) ([\d.]+) = ([\d.]+)(?![\d/])/g)) { const [x, y, z] = [m[1], m[3], m[4]].map((v) => parseFloat(v)); assert.ok(Math.abs({ '×': x * y, '+': x + y, '−': x - y, '÷': x / y }[m[2]] - z) < 0.006, s); } };
test('word problems: solved again from the words, answers whole, arithmetic in every step holds', () => each('word', (id, q) => {
  const a = c.solve(q), mine = again[id][q.l - 1](nums(a.ask));
  assert.ok(Number.isInteger(a.answer) && a.answer > 0, a.ask);
  assert.ok(Math.abs(mine - a.answer) < (a.near ?? 1e-6), `${a.ask} ${mine} vs ${a.answer}`);
  assert.doesNotMatch(JSON.stringify(a), /NaN|undefined|Infinity/); eqs(a.steps);
  assert.ok(c.judge(q, a.answer).right);
}));
test('trig: angles really have the sine, cosine or turn asked for', () => each('circle', (id, q) => {
  const a = c.solve(q); assert.doesNotMatch(JSON.stringify(a), /NaN|undefined|Infinity/);
  if (id === 'triangle') { assert.ok(Number.isInteger(a.answer)); eqs(a.steps); assert.ok(c.judge(q, a.answer).right); return; }
  for (const t of a.targets) {
    assert.ok(c.judge(q, t).right && c.judge(q, t - 360).right && !c.judge(q, t + 20).right || a.targets.length > 1);
    const x = (t * Math.PI) / 180;
    if (id === 'turn') assert.ok(Math.abs(Math.sin(x) - Math.sin((q.d * Math.PI) / 180)) < 1e-9 && Math.abs(Math.cos(x) - Math.cos((q.d * Math.PI) / 180)) < 1e-9);
    else { assert.ok(Math.abs(Math[a.guide.fn](x) - a.guide.v) < 1e-9, a.ask);
      const said = a.ask.match(/(−?)(½|√2\/2|√3\/2)/), v = { '½': 0.5, '√2/2': Math.SQRT1_2, '√3/2': Math.sqrt(3) / 2 }[said[2]] * (said[1] ? -1 : 1); assert.ok(Math.abs(v - a.guide.v) < 1e-9);
      const o = a.ask.match(/and whose (sine|cosine) is (positive|negative)/); if (o) assert.equal((o[1] === 'sine' ? Math.sin(x) : Math.cos(x)) > 0, o[2] === 'positive'); }
  }
}));
test('proofs: well formed, three or more at every level, the right one is right, fresh ones first', () => {
  for (const p of FLAWS) assert.ok(p.bad >= -1 && p.bad < p.lines.length);
  for (const p of NEXTS) assert.equal(new Set(p.opts).size, 3);
  for (const l of [1, 2, 3]) for (const L of [FLAWS, NEXTS]) assert.ok(L.filter((p) => p.l === l).length >= 3);
  for (let i = 0; i < 300; i++) { const q = c.make('next', Math.random, 2), a = c.solve(q); assert.equal(a.opts[a.right], NEXTS[q.k].opts[0]); }
  for (let i = 0; i < 100; i++) assert.ok(![4, 5].includes(c.make('flaw', Math.random, 2, [4, 5]).k));
  assert.equal(59 * 509, 2 * 3 * 5 * 7 * 11 * 13 + 1);
});
test('levels climb on two clean answers and drop on two misses', () => {
  const at = (...x) => c.level('onepct', x.map(([l, s, ms]) => ({ l, s, ms })));
  assert.equal(at(), 1); assert.equal(at([1, 1, 2000], [1, 1, 2000]), 2); assert.equal(at([1, 1, 2000], [1, 1, 20000]), 1);
  assert.equal(at([1, 1, 2000], [2, 1, 2000]), 2); assert.equal(at([3, 0], [3, 0]), 2); assert.equal(at([3, 1, 2000], [3, 1, 2000]), 3);
});
