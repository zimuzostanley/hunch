import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../site/core.js';
import * as b from '../site/boards.js';
import { until } from '../site/easy.js';
import { FLAWS, NEXTS, ORDERS } from '../site/proofs.js';

const all = (kind, n, f) => { for (const k of Object.values(c.skills)) k.rungs.forEach((_, at) => { if (c.make(k.id, at).kind === kind) for (let i = 0; i < n; i++) f(c.make(k.id, at), at); }); };
const calc = (ask) => { // read the sum as written, independently of how it was built
  const s = ask.replaceAll(',', ''); let m;
  if ((m = s.match(/^(\d+)% of (\d+)$/))) return (m[1] * m[2]) / 100;
  if ((m = s.match(/^(\d+) with (\d+)% off$/))) return m[1] * (100 - m[2]) / 100;
  if ((m = s.match(/^(\d+) × (\d+)$/))) return m[1] * m[2];
  if ((m = s.match(/^(\d+)²$/))) return m[1] ** 2;
  if ((m = s.match(/^(\d+) ÷ (\d+)$/))) return m[1] / m[2];
  return null;
};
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

// The harder ones, worked out again by brute force from the words shown.
const hcf = (a, x) => { let g = 1; for (let i = 1; i <= Math.min(a, x); i++) if (a % i === 0 && x % i === 0) g = i; return g; };
const pow = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
const digits = (s) => Number([...s].map((x) => pow[x]).join(''));
const scan = (f, lo = -500, hi = 500) => { const out = []; for (let x = lo; x <= hi; x++) if (Math.abs(f(x)) < 1e-9) out.push(x); return out; };
const pascal = (n, k) => (k === 0 || k === n ? 1 : k < 0 || k > n ? 0 : pascal(n - 1, k - 1) + pascal(n - 1, k));
const det = (m) => (m.length === 1 ? m[0][0] : m[0].reduce((t, x, i) => t + (i % 2 ? -1 : 1) * x * det(m.slice(1).map((r) => r.filter((_, j) => j !== i))), 0));
const tidy = (s) => s.replaceAll(',', '').replaceAll('−', '-');
const hard = {
  mul2: (s) => calc(s), mul3: (s) => calc(s), root: (s) => Math.sqrt(nums(s)[0]), cube: (s) => Math.cbrt(nums(s)[0]),
  part: (s) => { const [a, d, n] = nums(s); return (a * n) / d; }, 'half%': (s) => { const [p, n] = nums(s); return (p * n) / 100; },
  solve: (s) => { const m = tidy(s).match(/^(\d+)x ([+-]) (\d+) = (?:(\d+)x \+ )?(-?\d+)$/), sg = m[2] === '+' ? 1 : -1; return scan((x) => m[1] * x + sg * m[3] - (m[4] ?? 0) * x - m[5]).at(-1); },
  quad: (s) => { const m = tidy(s).match(/^x² ([+-]) (\d*)x ([+-]) (\d+) = 0$/), B = (m[1] + (m[2] || 1)) * 1, C = (m[3] + m[4]) * 1; return scan((x) => x * x + B * x + C).at(-1); },
  mod: (s) => { const m = s.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*) mod (\d+)$/), e = m[2] ? digits(m[2]) : 1; return Number(BigInt(m[1]) ** BigInt(e) % BigInt(m[3])); },
  log: (s) => { const m = tidy(s).match(/^(?:(\d+) × )?log([₀-₉]+) (\d+)$/); return ((m[1] ?? 1) * Math.log(m[3])) / Math.log(digits(m[2])); },
  gcd: (s) => hcf(...nums(s)), choose: (s) => pascal(...nums(s)), det: (_, r) => det(r), det3: (_, r) => det(r),
  eigen: (_, r) => scan((x) => det([[r[0][0] - x, r[0][1]], [r[1][0], r[1][1] - x]])).at(-1),
  series: (s) => { const n = nums(s), d = n[1] - n[0]; let t = 0; for (let x = n[0]; x <= n.at(-1); x += d) t += x; return t; },
  geo: (s) => { const n = nums(s); let t = 0; for (let x = n[0]; x <= n.at(-1); x *= n[1] / n[0]) t += x; return t; },
  slope: (s, _, q) => { const [a, d] = nums(s.replace('x²', 'x')), x = Number(q.say.match(/\d+/)[0]), F = (v) => a * v * v - d * v; return (F(x + 1e-3) - F(x - 1e-3)) / 2e-3; },
  area: (s) => { const m = s.match(/^∫₀(.) \((\d+)x² \+ (\d+)x\)/), top = digits(m[1]), N = 6000; let t = 0; for (let i = 0; i < N; i++) { const x = ((i + 0.5) * top) / N; t += (m[2] * x * x + m[3] * x) * (top / N); } return t; },
  trig: (s) => { const one = (fn, sq, a, u) => Math[fn](u === '°' ? (a * Math.PI) / 180 : a) ** (sq ? 2 : 1); return tidy(s).split(' + ').reduce((t, part) => { const m = part.match(/^(\d+) (?:× )?(sin|cos|tan)(²?) (?:\((\d*)π\/(\d)\)|(\d+)(°))$/); return t + m[1] * one(m[2], m[3], m[7] ? m[6] : ((m[4] || 1) * Math.PI) / m[5], m[7]); }, 0); },
  clock: (s) => { const [H, M] = nums(s.replace(':', ' ')), d = Math.abs((H + M / 60) * 30 - M * 6); return Math.min(d, 360 - d); },
  chase: (s) => { const [v, t, w] = nums(s); let h = 0; while (Math.abs(w * h - v * (h + t)) > 1e-6) h++; return h; },
  bird: (s) => { const [d, x, y, v] = nums(s); return (d / (x + y)) * v; },
  zeros: (s) => { let f = 1n; for (let i = 2n; i <= BigInt(nums(s)[0]); i++) f *= i; return String(f).match(/0*$/)[0].length; },
  paths: (s) => { const [n, e] = nums(s), go = (i, j) => (i < 0 || j < 0 ? 0 : i + j === 0 ? 1 : go(i - 1, j) + go(i, j - 1)); return go(n, e); },
  doors: (s) => { const n = nums(s)[0], d = Array(n + 1).fill(false); for (let i = 1; i <= n; i++) for (let j = i; j <= n; j += i) d[j] = !d[j]; return d.filter(Boolean).length; },
  squares: (s) => { const n = nums(s)[0]; let t = 0; for (let z = 1; z <= n; z++) for (let i = 0; i + z <= n; i++) for (let j = 0; j + z <= n; j++) t++; return t; },
  runs: (s) => { const k = nums(s)[0]; let E = Array(k + 1).fill(0); for (let i = 0; i < 20000; i++) E = E.map((_, j) => (j === k ? 0 : 1 + (E[j + 1] + E[0]) / 2)); return E[0]; },
  ruin: (s) => { const [a, , B] = nums(s); let P = Array.from({ length: B + 1 }, (_, i) => +(i === B)); for (let i = 0; i < 12000; i++) P = P.map((x, j) => (j && j < B ? (P[j - 1] + P[j + 1]) / 2 : x)); return P[a] * 100; },
  wait: (s) => { const [a, , B] = nums(s); let T = Array(B + 1).fill(0); for (let i = 0; i < 9000; i++) T = T.map((x, j) => (j && j < B ? 1 + (T[j - 1] + T[j + 1]) / 2 : 0)); return T[a]; },
  share: (s) => { const [n, k] = nums(s), go = (m, p) => { if (p === 1) return 1; let t = 0; for (let i = 0; i <= m; i++) t += go(m - i, p - 1); return t; }; return go(n, k); },
  shift: (s) => { const [a, y, d] = nums(s); return (1 - d / a) * y; },
  meet: (s) => { const [a, y] = nums(s); let t = 1; while (t % a || t % y) t++; return t; },
  fixed: (s) => { const n = nums(s)[1]; return n * (/spades/.test(s) ? 1 / 4 : /red/.test(s) ? 1 / 2 : 12 / 13); },
};
const eqs = (steps) => { for (const s of steps) for (const m of s.replaceAll(',', '').matchAll(/(?<![\d×+−÷)] )(?<![\d./()−^])(\d[\d.]*) ([×+−÷]) (\d[\d.]*) = (−?\d[\d.]*)(?![\d/²³x%.])/g)) { const [x, y, z] = [m[1], m[3], m[4].replace('−', '-')].map((v) => parseFloat(v)); assert.ok(Math.abs({ '×': x * y, '+': x + y, '−': x - y, '÷': x / y }[m[2]] - z) < 0.006, s); } };

test('every typed problem: worked out again from what’s on screen, and each step’s sums hold', () => {
  const met = new Set();
  all('num', 60, (q, at) => {
    if (q.skill.startsWith('mental/')) return; // has its own test
    const rows = q.ask.rows, s = q.ask; let mine;
    if (q.skill in again) { mine = again[q.skill][at](nums(s)); }
    else mine = hard[q.skill] ? hard[q.skill](s, rows, q) : s.includes('triangle') ? null : calc(s);
    assert.ok(mine !== null && Math.abs(mine - q.answer) < (q.near ?? 0.02), `${q.skill} ${rows ? JSON.stringify(rows) : s}: ${mine} vs ${q.answer}`);
    assert.ok(Math.abs(q.answer * 100 - Math.round(q.answer * 100)) < 1e-6, `${s} ${q.answer}`); assert.ok(c.judge(q, q.answer) && !c.judge(q, q.answer + 2));
    assert.doesNotMatch(JSON.stringify(q), /NaN|undefined|Infinity|null/); eqs(q.steps); met.add(q.skill);
  });
  assert.ok(met.size > 45);
});
test('matrix cards: the shown answer works, in range, and nothing shorter does', () => all('cards', 25, (q) => {
  const o = b.solutions(q); assert.ok(o.length >= 1 && o.length <= 2); for (const x of o) assert.ok(c.judge(q, x));
  assert.ok(!c.judge(q, o[0].slice(1))); assert.ok(q.goals.flat().every((x) => Math.abs(x) <= 8));
  for (let k = 1; k < q.k; k++) assert.equal(b.solutions({ ...q, k }).length, 0);
}));
test('matrices you write: the answer lands both points, is within the steppers, and is the only one', () => all('forge', 200, (q) => {
  assert.ok(c.judge(q, q.m) && q.m.every((x) => Number.isInteger(x) && Math.abs(x) <= 9)); assert.ok(!c.judge(q, q.m.map((x, i) => (i === 1 ? x + 1 : x))));
  if (q.was) assert.deepEqual(b.times(q.m, q.was).map((x) => x || 0), [1, 0, 0, 1]);
}));
test('aiming: following the answer really reaches the target', () => all('aim', 300, (q) => {
  for (const a of q.answers) assert.ok(c.judge(q, { angle: Math.round(a) % 360, range: Math.round(q.range ?? 0) }), JSON.stringify(q));
  assert.ok(!c.judge(q, { angle: q.answers[0] + 9 + (q.eigen ? 1e3 : 0), range: q.range }) || q.eigen); assert.doesNotMatch(JSON.stringify(q), /NaN|Infinity/);
  if (q.range) assert.ok(q.range <= 320 && q.range >= 70);
  if (q.eigen) for (const { v, l } of q.lines) assert.deepEqual(b.apply(q.m, v).map((x) => x || 0), v.map((x) => x * l || 0));
  if (q.image) { // walk the shot off the walls and see that it passes through the target
    let d = [Math.cos((q.answers[0] * Math.PI) / 180), Math.sin((q.answers[0] * Math.PI) / 180)], x = [0, 0], near = Infinity, hits = 0;
    for (let i = 0; i < 9000; i++) { x = [x[0] + d[0] / 10, x[1] + d[1] / 10]; if (x[0] > q.wall && d[0] > 0) { d = [-d[0], d[1]]; hits++; } if (q.roof && x[1] > q.roof && d[1] > 0) { d = [d[0], -d[1]]; hits++; } if (hits === (q.roof ? 2 : 1)) near = Math.min(near, Math.hypot(x[0] - q.target[0], x[1] - q.target[1])); }
    assert.ok(near < 1, `${near}`);
  }
  if (/radians/.test(q.ask)) { const m = q.ask.match(/(−?)(\d+)π\/(\d)/); assert.ok(Math.abs(Math.cos((m[1] ? -1 : 1) * m[2] * Math.PI / m[3]) - Math.cos((q.answers[0] * Math.PI) / 180)) < 1e-9); }
  if (/Point to the angle/.test(q.ask)) { const m = q.ask.match(/(sin|cos) is (−?)(½|√2\/2|√3\/2) and (sin|cos) is (pos|neg)/), t = (q.answers[0] * Math.PI) / 180; assert.ok(Math.abs(Math[m[1]](t) - (m[2] ? -1 : 1) * { '½': 0.5, '√2/2': Math.SQRT1_2, '√3/2': Math.sqrt(3) / 2 }[m[3]]) < 1e-9); assert.equal(Math[m[4]](t) > 0, m[5] === 'pos'); }
}));
test('bets: the stated chance matches 20,000 plays, and staking is judged by long-run growth', () => {
  for (const [id, x] of Object.entries(b.bets)) for (const of of x.of) { let k = 0; for (let i = 0; i < 20000; i++) k += x.play(Math.random, of)[0]; assert.ok(Math.abs(k / 20000 - x.p(of)) < 0.018, `${id} ${of}: ${k / 20000} vs ${x.p(of)}`); }
  all('bet', 200, (q) => { const k = b.best(q.p, q.pays); if (q.edge > 0) { assert.ok(c.judge(q, k) && c.judge(q, Math.max(0.01, Math.round(k * 100) / 100)) && !c.judge(q, 0) && !c.judge(q, 0.99)); } else assert.ok(c.judge(q, 0) && !c.judge(q, 0.05)); assert.ok(b.growth(q.p, q.pays, 0.01) > 0 || q.edge < 0 || k < 0.01); });
});
test('proofs: well formed, and the marked answer is judged right', () => {
  for (const p of FLAWS) assert.ok(p.bad >= -1 && p.bad < p.lines.length && new Set(p.no).size === 3, p.claim);
  for (const p of NEXTS) assert.equal(new Set(p.opts).size, 3);
  for (const L of [FLAWS, NEXTS, ORDERS]) for (const l of [1, 2, 3]) assert.ok(L.filter((p) => p.l === l).length >= 2);
  all('flaw', 200, (q) => { assert.ok(c.judge(q, { line: q.bad, because: q.bad < 0 ? null : q.right })); if (q.bad >= 0) { assert.equal(q.because[q.right], FLAWS.find((p) => p.lines === q.lines).no[0]); assert.ok(!c.judge(q, { line: q.bad, because: (q.right + 1) % 3 })); } });
  all('next', 100, (q) => assert.equal(q.opts[q.right], NEXTS.find((p) => p.lines === q.lines).opts[0]));
  const free = { kind: 'order', lines: ['a', 'b', 'c', 'd'], needs: [[], [0], [0], [1, 2]] }, says = (o) => c.judge(free, o);
  assert.deepEqual([[0, 1, 2, 3], [0, 2, 1, 3], [1, 0, 2, 3], [0, 1, 3, 2], [0, 1, 2]].map(says), [true, true, false, false, false]);
  const strict = { kind: 'order', lines: ['a', 'b', 'c'] }; assert.ok(c.judge(strict, [0, 1, 2]) && !c.judge(strict, [0, 2, 1]) && !c.judge(strict, [1, 2, 0]));
  all('order', 100, (q) => { assert.ok(c.judge(q, q.lines.map((_, i) => i)) && !c.judge(q, q.mix)); });
});
const live = (skill, n, seed = 1) => { let x = seed; const r = () => (x = (x * 16807) % 2147483647) / 2147483647, s = c.fresh(), recent = [], asked = []; for (let i = 0; i < n; i++) { const q = c.next(s, { recent, r }); recent.push(q.skill); if (recent.length > 12) recent.shift(); asked.push(q); c.record(s, q, r() < c.chanceOf(skill, q.rating) ? 1 : 0, i * 1000); } return { s, asked }; };
test('ratings find your level, and the problems follow', () => {
  for (const you of [900, 1300, 1700, 2000]) { let e = 0, hard = 0; for (let k = 1; k <= 12; k++) { const { s, asked } = live(you, 260, k * 991); e += c.open().reduce((t, x) => t + c.mine(s, x), 0) / 7 / 12; hard += asked.slice(-70).reduce((t, q) => t + q.rating, 0) / 70 / 12; } assert.ok(Math.abs(e - you) < 170, `${you} came out ${Math.round(e)}`); if (you >= 1700) assert.ok(hard > 1500, `${you} was given ${Math.round(hard)}`); }
  const { asked } = live(1500, 300); for (let i = 1; i < asked.length; i++) assert.notEqual(c.skills[asked[i].skill].subject, c.skills[asked[i - 1].skill].subject);
  assert.ok(new Set(asked.map((q) => q.skill)).size > 40);
});
test('mastery needs three clean answers at the top, and merging keeps the newer of each', () => {
  const s = c.fresh(), id = 'cube', q = () => c.make(id, 0); for (let i = 0; i < 2; i++) c.record(s, q(), 1, i); assert.ok(!c.mastered(s, id)); for (let i = 2; i < 14; i++) c.record(s, q(), 1, i); assert.ok(c.mastered(s, id)); c.record(s, q(), 0, 20); assert.ok(!c.mastered(s, id));
  const t = c.fresh(); c.record(t, c.make('six', 0), 1, 5); const m = c.merge(s, t); assert.equal(m.skills.cube.n, 15); assert.equal(m.skills.six.n, 1); assert.deepEqual(c.merge(m, null).skills, m.skills); assert.deepEqual(c.merge(null, null), c.fresh());
});

test('text answers: spacing is free except between numbers', () => {
  const ok = (answer, given) => c.judge({ kind: 'text', answer }, given);
  for (const [a, g] of [['11 2', '11, 2'], ['3 1 2', '312'], ['0011 1010', '00111010'], ['1000', '1,000'], ['a b', 'AB'], ['3 -1', '3, −1'], ['O(n log n)', 'o(nlogn)'], ['F♯', 'f#']]) assert.ok(ok(a, g), `${a} | ${g}`);
  for (const [a, g] of [['11 2', '1 12'], ['11 2', '112'], ['12 3 45', '1 23 45'], ['0011 1010', '001 11010']]) assert.ok(!ok(a, g), `${a} | ${g}`);
});

test('a level that never makes anything hands over to an easier one, and never hangs', () => {
  c.skills.dud = { id: 'dud', subject: 'mental', name: 'Dud', rungs: [[1000, 10, () => ({ kind: 'num', ask: '1 + 1', answer: 2, steps: [] })], [1500, 10, () => null], [1800, 10, () => until(() => 1, () => false)]] };
  try { assert.equal(c.make('dud', 1).rating, 1000); assert.equal(c.make('dud', 2).rating, 1000); c.skills.dud.rungs.shift(); assert.throws(() => c.make('dud', 0), /made nothing/); } finally { delete c.skills.dud; }
});
