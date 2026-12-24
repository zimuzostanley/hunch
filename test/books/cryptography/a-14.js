// Chapters 14 and 15: hashes walked back, Merkle paths simulated node by node, rainbow chains rebuilt, tags forged and counted.
import { assert, check, eq, flawed, range, ticks } from './kit.js';

const md = (a, m) => ((a % m) + m) % m, H2 = (v, w = 2) => v.toString(16).toUpperCase().padStart(w, '0'), HS = (a) => a.map((v) => H2(v)).join(' ');
const truth = (T) => (k) => (Array.isArray(k) ? T[k[0]](...k.slice(1)) : T[k]);
const sbox = (p) => p.show.code.split('\n').find((l) => l.startsWith('S[x]')).slice(4).trim().split(/\s+/).map((x) => parseInt(x, 16));
const lg = (N) => { let d = 0; while (2 ** d < N) d++; return d; };

// ---------- Chapter 14
check('hash-properties:1400', (v) => ticks(v, truth({ vendor: 1, contract: 1, bid: 0, pw: 0, crc: 1, cr2: 1, conv: 0, dedup: 1, col: () => 1, sec: () => 0, acc: () => 1 })));
check('hash-properties:1750', (v) => { const { two, kind } = v.data, L = v.p.lines, pats = two ? { 1: /inputs to the outer call agree/, 2: /collision of the outer call/, 3: /harder to break than/ } : { 1: /all-zero/, 3: /\(x', H\(x\)\)/, 4: /varepsilon\^2/ };
  flawed(v, kind); Object.entries(pats).forEach(([i, re]) => assert.equal(re.test(L[i]), Number(i) === kind)); });
check('hash-levels:1450', ({ a, g, has }) => { const n = has(/hex digits\./) ? 4 * g(/first (\d+) hex digits/)[0] : g(/first (\d+) bits/)[0]; assert.deepEqual(a, [n / 2, n]); });
check('hash-levels:1650', ({ a, g }) => { const [b, c, n] = g(/has a (\d+)-bit state with capacity \$c = (\d+)\$ and is squeezed for \$n = (\d+)\$/); assert.deepEqual(a, [b - c, Math.min(c, n) / 2, Math.min(c / 2, n)]);
  // the tight preimage bound of Lefevre and Mennink (CRYPTO 2022): min(n, max(n - r, c/2)); it must agree with the key
  eq(a[2], Math.min(n, Math.max(n - (b - c), c / 2))); });
check('hash-levels:1850', ({ a, g }) => { const [t, n] = g(/for \$2\^\{(\d+)\}\$ users, each \$k\$ a random (\d+)-bit key/); assert.deepEqual(a, [n - t, n]); });
check('md-proof:1600', ({ p }) => { eq(JSON.stringify(p.needs), JSON.stringify([[], [0], [1], [0], [3]])); assert.match(p.lines[1], /lengths differ/); assert.match(p.lines[3], /lengths are equal/); });
check('md-proof:1850', ({ a, ask, data }) => { const { u, v, w, h0 } = data, [X, Y] = [...ask.matchAll(/messages ([\d, ]+?) and ([\d, ]+?) have/g)][0].slice(1).map((s) => s.split(', ').map(Number)), f = (h, x) => md(u * h + v * x + w, 101), ch = (M) => M.reduce((s, x) => [...s, f(s.at(-1), x)], [h0]), A = ch(X), B = ch(Y);
  eq(A[3], B[3]); let i = 3; while (A[i - 1] === B[i - 1] && X[i - 1] === Y[i - 1]) i--; assert.deepEqual(a, [i, A[i]]); assert.ok(A[i - 1] !== B[i - 1] || X[i - 1] !== Y[i - 1]); });
check('md-proof:2000', (v) => { const kind = v.data.kind; flawed(v, { len: -1, zero: 1, one: 2, fwd: 3 }[kind]); assert.match(v.p.claim, { len: /64-bit length/, fwd: /64-bit length/, zero: /zero bits only/, one: /no length/ }[kind]); });
check('davies-meyer:1700', ({ a, g, p }) => { const E = sbox(p), [t] = g(/wants \$f\(h\) = ([0-9A-F])\$/).map((x) => parseInt(x, 16)); assert.deepEqual(a, [E.indexOf(t), range(16).filter((h) => (E[h] ^ h) === t).length]); });
check('length-extension:1550', ({ a, ask, data }) => { const { k, M, S } = data, used = k + M.length; assert.match(ask, new RegExp(`\\$M\\$ = ${HS(M)} and`)); assert.match(ask, new RegExp(`a ${k}-byte secret`)); const pad = [0x80]; while ((used + pad.length + 1) % 8) pad.push(0); pad.push(8 * used); eq(a, HS([...M, ...pad, ...S])); });
check('length-extension:1700', (v) => ticks(v, truth({ hmac: 1, trunc: 1, sha3: 1, full: () => 0, cut: (w, keep) => w - keep >= 128, longkey: () => 0, suffix: 1, double: 1 })));
check('merkle-paths:1350', ({ a, g }) => { const [N] = g(/over (\d+) data blocks/), d = lg(N); assert.deepEqual(a, [d, d + 1]); });
const path = (i, d) => range(d, (l) => { const node = i >> l; return node & 1 ? 'L' : 'R'; });
check('merkle-paths:1750', ({ a, g }) => { const [N, i] = g(/has (\d+) leaves, numbered 1 to \d+ from the left\. In the proof for leaf (\d+),/), d = lg(N), sides = path(i - 1, d); assert.deepEqual(a, [sides.filter((s) => s === 'L').length, sides.filter((s) => s === 'R').length]); });
check('merkle-paths:1900', ({ a, g, p }) => { const [N, i, j] = g(/has (\d+) leaves, numbered 1 to \d+\. One proof shows that leaves (\d+) and (\d+)/), d = lg(N), on = new Set(), sib = new Set();
  [i - 1, j - 1].forEach((x) => range(d, (l) => on.add(`${l}:${x >> l}`))); [i - 1, j - 1].forEach((x) => range(d, (l) => sib.add(`${l}:${(x >> l) ^ 1}`))); eq(a, [...sib].filter((s) => !on.has(s)).length);
  // the printed sum must add up and its first term must be the siblings below the meeting point, counted on the tree
  const [, x, y, z] = /Total \$(\d+) \+ (\d+) = (\d+)\$/.exec(p.steps.at(-1)).map(Number), h = Math.floor(Math.log2((i - 1) ^ (j - 1))) + 1, below = [...sib].filter((s) => !on.has(s) && Number(s.split(':')[0]) < h).length;
  eq(x + y, z); eq(z, a); eq(x, below); eq(y, d - h); });
check('hash-commitments:1450', (v) => ticks(v, truth({ bind: 1, vote: () => 0, hide: () => 1, open: 1, secret: 0, reuse: 0, salt: 1, search: () => 1 })));
check('hash-commitments:1550', ({ a, g }) => { const [w, m0] = g(/afford \$2\^\{(\d+)\}\$ hash evaluations\. Alice commits to one of \$2(?:\^\{(\d+)\})?\$/), m = m0 ?? 1; let t = 0; while (m + t <= w) t++; eq(a, t); });
// line 4 is read as a number: a collision of an n-bit hash costs 2^(n/2), and any other exponent is the planted fault
check('hash-commitments:1850', (v) => { flawed(v, v.data.kind); const w = Number(/about \$2\^\{(\d+)\}\$ work/.exec(v.p.lines[3])[1]); eq(w === v.data.n / 2, v.data.kind !== 3); });
check('password-hashing:1400', ({ a, ask }) => { const c = Number(/\$10\^\{(\d+)\}\$ accounts/.exec(ask)[1]), m = /list of \$(?:(\d) \\times )?10\^\{(\d+)\}\$/.exec(ask), b = Number(/tries \$10\^\{(\d+)\}\$ per second/.exec(ask)[1]), W = Number(m[1] ?? 1) * 10 ** Number(m[2]); assert.deepEqual(a, [W / 10 ** b, (W / 10 ** b) * 10 ** c]); });
check('password-hashing:1600', ({ a, g }) => { const [c, R, W] = g(/runs (\d+) iterations[\s\S]*computes (\d+) HMAC calls[\s\S]*list of (\d+) passwords/); assert.deepEqual(a, [R / c, W / (R / c)]); assert.ok(Number.isInteger(a[1])); });
check('password-hashing:1750', (v) => ticks(v, truth({ id: 1, d: 1, i: 1, pepper: 0, store: 1, salt: 0, rainbow: 1, mem: () => 1, blocks: (m) => { assert.ok(v.p.show.table.rows.every((rw) => !/needs (\d+) blocks/.test(rw[1]) || Number(/needs (\d+) blocks/.exec(rw[1])[1]) === 1024 * m)); return 1; } })));
check('password-hashing:2000', ({ a, ask, p, data }) => { const { c, a: k } = data, H = (x) => md(x * x + c, 97), R = (i, h) => md(h + k * i, 48), y = Number(/A stolen hash is (\d+)\./.exec(ask)[1]), rows = p.show.table.rows.map((rw) => rw.map(Number));
  eq(range(48).filter((x) => H(x) === y).length, 1); eq(a, range(48).find((x) => H(x) === y));
  // the lookup the table supports finds it, and nothing earlier misleads
  let found = null; for (let jj = 2; jj >= 0 && found === null; jj--) { let h = y, q; for (let i = jj + 1; i <= 3; i++) { q = R(i, h); h = H(q); } const row = rows.find((rw) => rw[1] === q); if (row) { let x = row[0]; for (let i = 0; i < jj; i++) x = R(i + 1, H(x)); assert.equal(H(x), y, 'false alarm'); found = x; } } eq(found, a);
  rows.forEach(([s, e]) => { let x = s; for (let i = 1; i <= 3; i++) x = R(i, H(x)); eq(x, e); }); });
check('passkeys:1500', (v) => ticks(v, truth({ pk: 1, origin: 1, fooled: () => 0, hash: 1, fresh: () => 1, secret: 0, second: 1, relay: () => 0 })));
check('passkeys:1800', (v) => flawed(v, v.data.kind));
check('hash-status:1300', (v) => ticks(v, truth({ md5: 1, sha1: 0, shattered: 1, pre: 0, fast: 1, blake: 1, pwfast: 0, col: (name, off) => off === 0 })));

// ---------- Chapter 15
check('mac-security:1450', (v) => ticks(v, truth({ replay: 0, strong: 1, secret: 0, prf: 1, cma: 1, guess: (t, off) => off === 0, key: 0 })));
check('mac-security:1600', ({ a, g }) => { const [t, q] = g(/tags to (\d+) bits[\s\S]*With \$2\^\{(\d+)\}\$ tries/); assert.deepEqual(a, [t - q, t - 1]); });
check('mac-security:1900', (v) => flawed(v, v.data.kind));
check('cbc-mac-fixes:1500', (v) => ticks(v, truth({ fixed: 1, prepend: 1, emac: 1, iv: 0, cmac: 1, splice: (m, t, x) => x === (m ^ t) })));
check('cbc-mac-fixes:1700', ({ a, ask, data }) => { const { IV, m1, n1 } = data; assert.match(ask, new RegExp(`saw IV ${H2(IV, 4)} with the message ${H2(m1, 4)}`)); assert.match(ask, new RegExp(`first block is ${H2(n1, 4)}`)); eq(parseInt(a, 16) ^ n1, IV ^ m1); eq(a.length, 4); });
check('keyed-hashes:1650', ({ a, g }) => { const [x1, x2, t, y1] = g(/The message (\d+), (\d+) has tag (\d+)\. .* starts with (\d+)\./), st = (u, w) => md(31 * u + w, 251), ys = range(256).filter((y) => st(y1, y) === st(x1, x2)); eq(ys.length, 1); /* every byte value, so a second answer y + 251 is caught */ assert.deepEqual(a, [ys[0], t]); });
const BLK = { 'SHA-256': 64, 'SHA-512': 128, 'SHA-384': 128, 'SHA-224': 64 };
check('hmac-design:1500', (v) => ticks(v, (k, x) => truth({ formula: 1, bits: 1, ext: 0, long: 1, onepad: 0, B: (name) => Number(/is (\d+) bytes/.exec(x.s)[1]) === BLK[name], ipad: (q) => q === 0x36, opad: (q) => q === 0x5c })(k)));
check('mac-and-encrypt:1450', (v) => ticks(v, truth({ etm: 1, vau: (y) => y === 2002, lucky: (y) => y === 2013, eam: 1, onekey: 0, iv: 1, hide: 0, tag: (tb, tw) => tw === 0 })));
check('mac-and-encrypt:1650', ({ a, p }) => { const tags = p.show.table.rows.map((rw) => rw[2]), cnt = {}; tags.forEach((t) => { cnt[t] = (cnt[t] ?? 0) + 1; }); assert.deepEqual(a, [Object.keys(cnt).length, Math.max(...Object.values(cnt))]); eq(new Set(p.show.table.rows.map((rw) => rw[1])).size > 0, true); });
// line 3 by the union bound: q queries of chance 2^-t each give q 2^-t, and a bare 2^-t is the planted fault
check('mac-and-encrypt:1950', (v) => { flawed(v, v.data.kind); const { q, t } = v.data; eq(v.p.lines[2].includes(`$2^{${q}} \\cdot 2^{-${t}}$`), v.data.kind !== 2); });
check('tag-timing:1400', ({ a, g, has }) => { const [L, s] = g(/checks a (\d+)-byte tag[\s\S]*timing each try (\d+) time/), hexs = has(/hex digits/), units = hexs ? 2 * L : L, vals = hexs ? 16 : 256; assert.deepEqual(a, [vals * units, vals * units * s]); });
check('tag-timing:1600', (v) => ticks(v, truth({ eq: () => 0, loop: 0, or: 1, lib: 1, sleep: 0, len: 1, double: 1 })));
