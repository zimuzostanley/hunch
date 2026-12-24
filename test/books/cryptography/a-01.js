// Chapter 1. Pairs are counted one by one; the changed schemes are played out with an ideal Enc and an attacker that queries and compares.
import { assert, check, eq, near, range, ticks } from './kit.js';

const pairs = (ok) => { let t = 0; for (let i = 0; i < 700; i++) for (let j = 0; j < i; j++) if (ok(j, i)) t++; return t; };
const W = { One: 1 };
check('key-counts:1150', ({ a, ask }) => { const n = Number(/of (\d+) people/.exec(ask)[1]), j = W[/\. (\w+) (person|people) join/.exec(ask)[1]] ?? Number(/\. (\d+) people join/.exec(ask)[1]); assert.deepEqual(a, [pairs((x, y) => y < n), pairs((x, y) => y >= n && y < n + j)]); });
check('key-counts:1450', ({ a, g, has }) => {
  if (has(/laptops/)) { const [n, s] = g(/^(\d+) laptops.*pair\. (\d+) are/); assert.deepEqual(a, [pairs((x, y) => y < n && x < s), pairs((x, y) => y < n && x >= s)]); }
  else if (has(/multiplied/)) { const [K, f] = g(/uses (\d+) keys.*multiplied by (\d+)/); const n = range(200).find((m) => m > 1 && pairs((x, y) => y < m) === K); eq(a, pairs((x, y) => y < n * f)); }
  else { const [s, c] = g(/^(\d+) servers.*all of (\d+) clients/); assert.deepEqual(a, [pairs((x, y) => y < s + c && x < s), s + c]); }
}, 12);
check('key-counts:1650', ({ a, g }) => { const [ms, blk, , rate, mb] = g(/takes (\d+) ms and carries up to (\d+) bytes\. (\S+) runs at ([\d.]+) GB.*file has (\d+) MB/); let t = 0; for (let left = mb * 1e6; left > 0; left -= blk) t += ms; near(a[0], t / 1000); near(a[1], ms + mb * 1e6 / (rate * 1e9) * 1000); });

/** Play the game: Enc is ideal (fresh random output), extra(m, state) is what the change adds; public functions the attacker can work out itself. */
const rnd = () => Math.floor(Math.random() * 2 ** 40), F = () => { const t = new Map(); return (x) => { if (!t.has(x)) t.set(x, rnd()); return t.get(x); }; };
const SEND = { // [what is sent besides the ideal ciphertext, whether anyone can compute that part from m]
  bit: [(m) => m % 2, true], hash: [(m, s) => s.H(m), true], macm: [(m, s) => s.K(m)], macc: [(m, s) => s.K(rnd())], len: [() => 8, true], rnd: [() => rnd()], pad: [(m) => `${rnd() ^ m}`], padfix: [(m, s) => s.r ^ m], mask: [() => rnd()],
  derand: [(m, s) => s.K(s.H(m))], rev: [() => 0], zip: [(m) => (m === 0 ? 3 : 8), true], twice: [() => rnd()], flag: [(m, s) => { const f = s.last === m; return f; }], count: [(m, s) => 0], sum: [(m) => m % 8, true],
};
const broken = (k) => { const [f, pub] = SEND[k]; let win = 0; const N = 300; for (let i = 0; i < N; i++) { const s = { H: F(), K: F(), r: rnd() }, b = Math.random() < 0.5 ? 1 : 0; const asked = f(1, s); s.last = 1; const seen = f(b, s); const guess = k === 'flag' ? +seen : pub ? (f(1, s) === f(0, s) ? 0 : +(seen === f(1, s))) : +(seen === asked); win += guess === b ? 1 : 0; } return win / N > 0.75; };
check('modified-schemes:1600', (v) => ticks(v, (k) => !broken(k)), 40);
check('modified-schemes:1800', ({ a, table, g }) => { const [all] = g(/is \$x\/(\d+)\$/), p = table().map((r) => { const [x, y] = r[1].split('/'); return x / y; }); /* sum over every pattern of leaks */ let hit = 0; for (let m = 1; m < 2 ** p.length; m++) hit += p.reduce((t, x, i) => t * ((m >> i) & 1 ? x : 1 - x), 1); near(a / all, hit, 1e-9); });
// What B holds: its own fresh keys, the oracle, c*, both messages (not which), every public function. X is possible when all it needs is held.
const NEEDS = { own: ['c'], samemac: ['k', 'c'], const: ['oracle'], nest: ['oracle', 'c'], cycle: ['oracle', 'k'], kbit: ['k'], hash: ['c'], sign: ['c'], mbit: ['mb'], second: ['mb'], again: ['oracle', 'mb'], len: ['length'], hk: ['k'], rnd: [], pk: ['c'] };
check('modified-schemes:2000', (v) => ticks(v, (k) => NEEDS[k].every((x) => ['c', 'oracle', 'length'].includes(x))));
