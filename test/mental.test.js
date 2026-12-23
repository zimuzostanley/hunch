// Every mental maths answer worked out again from the words on screen, and the spacing between goes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../site/core.js';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', nums = (s) => [...s.replaceAll(',', '').matchAll(/\d+(\.\d+)?/g)].map((m) => Number(m[0]));
const evaluate = (s) => Function(`return ${s.replaceAll(',', '').replaceAll('£', '').replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m) => `**${[...m].map((x) => SUP.indexOf(x)).join('')}`).replace(/√(\d+)/g, 'Math.sqrt($1)').replaceAll('×', '*').replaceAll('÷', '/').replaceAll('−', '-')}`)();
const loop = (n, x, f) => { for (let i = 0; i < n; i++) x = f(x); return x; }, root = (y, n) => { let lo = 0, hi = y; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (loop(n, 1, (x) => x * m) < y) lo = m; else hi = m; } return lo; };
const words = {
  'as-percent': (s) => { const [a, b] = nums(s); return (a / b) * 100; }, 'what-percent': (s) => { const [a, b] = nums(s); return (a / b) * 100; }, moved: (s) => { const [a, b] = nums(s); return (b / a - 1) * 100; },
  chained: (s) => { let x = 100; for (const m of s.matchAll(/([\d.]+)% (up|down)/g)) x += (x * m[1] * (m[2] === 'up' ? 1 : -1)) / 100; return x - 100; },
  years: (s) => { const [p, g, n] = nums(s); return loop(n, p, (x) => x + (x * g) / 100); }, 'on-top': (s) => { const [p, g, n] = nums(s); return loop(n, p, (x) => x + (x * g) / 100) - p - (n * p * g) / 100; },
  rule72: (s) => { const [a, b] = nums(s); return /how many times/.test(s) ? 2 ** (b / (72 / a)) : 72 / a; }, 'undo-loss': (s) => { const left = 100 - nums(s)[0]; return (100 / left - 1) * 100; },
  'more-often': (s) => { const v = nums(s); return /half year/.test(s) ? loop(2, 100, (x) => x * (1 + v[0] / 100)) - 100 : /quarter/.test(s) ? loop(4, 100, (x) => x * (1 + v[0] / 100)) - 100 : loop(2, v[0], (x) => x * (1 + v[1] / 100)); },
  'part-years': (s) => { const v = nums(s), half = /half a year/.test(s); if (half) return (root(1 + v[0] / 100, 2) - 1) * 100; if (/first 2 years/.test(s)) return (root(1 + v[0] / 100, 3) ** 2 - 1) * 100; if (/nearest pound/.test(s)) return v[0] * Math.exp(v[2] * Math.log(1 + v[1] / 100)); return (root(1 + v[0] / 100, 2) - 1) * 100; },
  'worth-now': (s) => { const v = nums(s), n = /in a year/.test(s) ? 1 : v[2]; return loop(n, v[1], (x) => x / (1 + v[0] / 100)); },
  zeros: (s) => { const [a, b] = nums(s); return /per person/.test(s) ? (b * 1e9) / (a * 1e6) : /millions/.test(s) ? (a * 1e3 * b) / 1e6 : (a * 1e6 * b * 1e3) / 1e12; }, salary: (s) => nums(s)[0] / (/hour/.test(s) ? 2000 : 12),
};
test('every mental maths answer, worked out again, and every sum in its steps', () => {
  let sums = 0;
  for (const k of Object.values(c.skills).filter((x) => x.id.startsWith('mental/'))) k.rungs.forEach((_, at) => { for (let i = 0; i < 300; i++) {
    const q = c.make(k.id, at), id = k.id.slice(7), mine = words[id] ? words[id](q.ask) : evaluate(q.ask.split(/, to within/)[0]);
    assert.ok(Math.abs(mine - q.answer) <= (q.near ? Math.max(0.006, q.near * 0.55) : 1e-6), `${k.id}: ${q.ask} is ${mine}, not ${q.answer}`);
    assert.ok(Math.abs(q.answer * 100 - Math.round(q.answer * 100)) < 1e-6 && c.judge(q, q.answer) && c.judge(q, Number(q.answer.toFixed(2)))); assert.ok(q.steps.length && q.ask.length < 150);
    assert.doesNotMatch(JSON.stringify([q.ask, q.answer, q.steps]), /NaN|undefined|Infinity|null|\d\.\d{6}/);
    for (const t of q.steps) for (const m of t.replaceAll(',', '').matchAll(/(?<![\d.] [×÷+−] |[\d.)(√])(£?√?[\d.]+(?: [×÷+−] £?[\d.]+)+) = (£?[\d.]+)(?![\d.%⁰-⁹²³])/g)) { sums++; assert.ok(Math.abs(evaluate(m[1]) - evaluate(m[2])) < 1e-4, `${k.id}: ${t}`); }
  } });
  assert.ok(sums > 20000, `${sums}`);
});
test('each skill gets harder as it goes, and the first rung of adding is within reach', () => { for (const k of Object.values(c.skills)) if (k.id.startsWith('mental/')) k.rungs.forEach((x, i) => assert.ok(!i || x[0] > k.rungs[i - 1][0], k.id)); assert.ok(c.skills['mental/add'].rungs[0][0] < 1000); });

const DAY = 864e5, T = Date.UTC(2026, 0, 5, 9);
test('clean answers push a skill further away, a miss brings it back today', () => {
  const s = c.fresh(), q = () => c.make('mental/add', 1), k = () => s.skills['mental/add']; let now = T; const gaps = [];
  for (let i = 0; i < 5; i++) { c.record(s, q(), 1, now); gaps.push((c.dueAt(k()) - now) / DAY); now = c.dueAt(k()); }
  assert.ok(gaps[0] === 1 && gaps.every((x, i) => !i || x > gaps[i - 1] * 2), gaps.join());
  const was = k().gap; c.record(s, q(), 1, now - 0.9 * k().gap); assert.equal(k().gap, was); // cramming doesn't count as spacing
  c.record(s, q(), 0, now); assert.ok(c.dueAt(k()) - now < DAY / 24);
});
test('what’s due comes back, and quick sums keep turning up in the mix', () => {
  const s = c.fresh(); for (const id of ['mental/take', 'quad', 'six', 'det', 'clock', 'value', 'flaw', 'solve', 'choose', 'trig']) c.record(s, c.make(id, 0), 1, T); const met = new Set(Object.keys(s.skills)); let old = 0, quick = 0; const recent = [];
  for (let i = 0; i < 600; i++) { const q = c.next(s, { recent, now: T + 3 * DAY }); recent.push(q.skill); if (recent.length > 12) recent.shift(); old += met.has(q.skill); quick += c.skills[q.skill].subject === 'mental'; }
  assert.ok(old > 100, `${old}`); assert.ok(quick > 60 && quick < 200, `${quick}`);
});
test('the rating log: written as you go, thinned when long, merged without doubles, and built from older saves', () => {
  const s = c.fresh(); for (let i = 0; i < 4300; i++) c.record(s, c.make('mental/add', 0), i % 2, T + i * 36e5);
  assert.ok(s.log.length < 4001 && s.log.at(-1)[2] === Math.round(s.subjects.mental.r)); const m = c.merge(s, JSON.parse(JSON.stringify(s))); assert.deepEqual(m.log, s.log);
  const old = { subjects: { mental: { r: 1180, n: 3, h: [1250, 1210, 1180], t: T } }, skills: {}, days: {}, seen: [] }; assert.deepEqual(c.merge(old, null).log.map((x) => x[2]), [1250, 1210, 1180]); assert.deepEqual(c.merge(c.merge(old, null), old).log.length, 3);
});
