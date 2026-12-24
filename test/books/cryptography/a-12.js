// Chapters 12 and 13: the AES field and S-box rebuilt from scratch, branch numbers by brute force, modes run by hand.
import { assert, check, eq, flawed, range, ticks } from './kit.js';

// ---------- AES arithmetic, written again here so nothing is borrowed from the generators
const mulp = (a, b, poly, top) => { let t = 0; while (b) { if (b & 1) t ^= a; b >>= 1; a <<= 1; if (a & top) a ^= poly; } return t; };
const m8 = (a, b) => mulp(a, b, 0x11b, 0x100), m4 = (a, b) => mulp(a, b, 0x13, 0x10);
const inv8 = (a) => (a ? range(256).find((x) => m8(a, x) === 1) : 0);
const rotl = (b, k) => ((b << k) | (b >> (8 - k))) & 255;
const SB = range(256, (x) => { const b = inv8(x); return b ^ rotl(b, 1) ^ rotl(b, 2) ^ rotl(b, 3) ^ rotl(b, 4) ^ 0x63; });
const hexes = (s) => s.trim().split(/\s+/).map((x) => parseInt(x, 16)), H = (v) => v.toString(16).toUpperCase().padStart(2, '0'), HS = (w) => w.map(H).join(' ');
const sbox = (p) => p.show.code.split('\n').find((l) => l.startsWith('S[x]')).slice(4).trim().split(/\s+/).map((x) => parseInt(x, 16));
const words = (p) => p.show.code.split('\n').filter((l) => /^w\d+ = /.test(l)).map((l) => hexes(l.split('=')[1]));
const NR = { 128: 10, 192: 12, 256: 14 };

// ---------- Chapter 12
check('aes-bytes:1350', ({ a, g }) => { const [x, y] = g(/is \{([0-9A-F]{2})\} times \{([0-9A-F]{2})\}\?/).map((s) => parseInt(s, 16)); eq(a, H(m8(x, y))); assert.ok([2, 4, 8].includes(y)); });
check('aes-bytes:1900', ({ a, ask, p, data }) => { const E = (x) => (data.cols.reduce((t, v, i) => ((x >>> i) & 1 ? t ^ v : t), 0) ^ data.c) >>> 0, [X] = /for the input ([0-9A-F]{8})\?/.exec(ask).slice(1).map((s) => parseInt(s, 16)), rows = p.show.table.rows.map((r) => r.map((s) => parseInt(s, 16)));
  rows.forEach(([i, o]) => eq(o, E(i))); eq(parseInt(a, 16), E(X)); eq(a.length, 8);
  // the table alone decides it: the inputs XOR to X, and there are an odd number of terms counting E(0) as the constant
  eq(rows.reduce((t, [i]) => t ^ i, 0) >>> 0, X); eq(rows.reduce((t, [, o]) => t ^ o, 0) >>> 0, E(X)); assert.ok(rows.length === 3); });
check('wide-trail:1700', ({ a, p, data }) => { const M = data.M; eq(p.show.matrix.flat().join(), M.flat().map((x) => x.toString(16).toUpperCase()).join()); let best = 9; for (let x = 1; x < 256; x++) { const u = [x >> 4, x & 15], y = M.map((row) => m4(row[0], u[0]) ^ m4(row[1], u[1])); best = Math.min(best, [...u, ...y].filter(Boolean).length); } eq(a, best); });
check('wide-trail:1900', ({ a, g }) => { const [B, k, R, t] = g(/branch number (\d+):[\s\S]*at most \$2\^\{-(\d+)\}\$\. Bound the active S-boxes over (\d+) rounds\.[\s\S]*at most \$2\^\{-(\d+)\}\$\?/), act = (n) => { let s = 0, left = n; while (left >= 4) { s += B * B; left -= 4; } return s + (left >= 2 ? B : 0); }; eq(a[0], act(R)); let n = 2; while (k * act(n) < t) n += 2; eq(a[1], n); });
const LAYER = { affine: 1, cols: 1, spread: 0, bytes: 1, moves: 0, key: 1, last: 1, lastsub: 0 };
check('aes-layers:1600', (v) => ticks(v, (k) => (Array.isArray(k) ? k[1] === 129 : LAYER[k] === 1)));
check('aes-layers:1950', ({ a, g }) => { const [R, w, drop] = g(/state of (\d) rows by \d+ columns of (\d+)-bit cells[\s\S]*leaves out (\w+)\./); eq(a, drop === 'MixColumns' ? w : R * w); });
check('aes-inverse:1550', ({ p, data }) => { eq(p.lines.length, 4); eq(JSON.stringify(p.needs), JSON.stringify([[], [0], [1], [1]])); assert.match(p.lines[3], new RegExp(`\\{${H(SB[data.b])}\\} goes back to \\{${H(data.b)}\\}`)); assert.match(p.lines[2], new RegExp(`row ${data.i}, column ${data.c} goes to column ${(data.c + data.i) % 4}\\.`)); });
check('aes-inverse:1850', (v) => { const kind = v.data.kind; flawed(v, kind); const m = /the byte \{([0-9A-F]{2})\} in row (\d), column (\d) becomes \{([0-9A-F]{2})\} in column (\d)/.exec(v.p.lines[1]); if (kind !== 1) { const [x, row, col, y, c2] = m.slice(1); eq(SB[parseInt(y, 16)], parseInt(x, 16)); eq(Number(c2), (Number(col) + Number(row)) % 4); } if (kind < 0) { assert.match(v.p.lines[2], /\\mathrm\{IMC\}\(K\)\$\.$/); assert.match(v.p.lines[4], /IMC\}\(K_1\)/); } });
check('key-schedule:1600', ({ a, ask, p }) => { const [t] = /What is \$w_\{(\d+)\}\$/.exec(ask).slice(1).map(Number), j = Number(/w(\d+) =/.exec(p.show.code)[1]), w = words(p); eq(j % 4, 0); assert.ok(t >= j - 3 && t < j); /* step back: w_t = w_{t+4} xor w_{t+3}, both inside the round key */ eq(a, HS(w[t + 4 - j].map((x, i) => x ^ w[t + 3 - j][i]))); });
const SCHED = { back128: 1, back256: 0, rot: 0, rcon: 1, oneway: 0, related: 1 };
check('key-schedule:1700', (v) => ticks(v, (k) => (Array.isArray(k) ? k[2] === 0 : SCHED[k] === 1)));
check('key-schedule:1850', ({ a, ask, p }) => { const [rc, j] = /XORs \{([0-9A-F]{2})\} into the first byte for round (\d+)\./.exec(ask).slice(1), w = words(p), RC = [1, 2, 4, 8, 16, 32, 64, 128, 0x1b, 0x36];
  eq(parseInt(rc, 16), RC[j - 1]); eq(Number(/w(\d+) =/.exec(p.show.code)[1]), 4 * j); const prev = w[3].map((x, i) => x ^ w[2][i]), rot = [...prev.slice(1), prev[0]], gg = rot.map((x) => SB[x]); gg[0] ^= RC[j - 1]; eq(a, HS(w[0].map((x, i) => x ^ gg[i])));
  // every S-box value Eve needs is in the printed list, and every printed value is right
  const look = [...p.show.code.matchAll(/S\(([0-9A-F]{2})\) = ([0-9A-F]{2})/g)].map((m) => [parseInt(m[1], 16), parseInt(m[2], 16)]); look.forEach(([x, y]) => eq(SB[x], y)); prev.forEach((x) => assert.ok(look.some(([y]) => y === x))); });
check('aes-in-practice:1350', ({ a, g }) => { const [L, s] = g(/^A file of (\d+) bytes is encrypted with AES-(\d+)/); let b = 0; while (16 * b < L) b++; eq(a[0], b); eq(a[1], b * 16 * NR[s]); });
const PRAC = { block: 1, block256: 0, biclique: 1, cache: 1, ni: 1, bitslice: 1, inv: 0 };
check('aes-in-practice:1500', (v) => ticks(v, (k) => (Array.isArray(k) ? k[2] === 0 : PRAC[k] === 1)));
// the two old levels, now rated 1350 and 1500
check('aes-structure:1350', ({ a, p }) => { const m = p.show.matrix, sh = m.map((row, i) => [...row.slice(i), ...row.slice(0, i)]); eq(a, 4 * range(4).filter((c) => sh.some((row) => row[c])).length); });
check('aes-structure:1500', ({ a, ask, p }) => { const [, G, i] = /g\(w_3\)\$ = ([0-9A-F ]+)\. What is \$w_(\d)/.exec(ask), w = p.show.code.split('\n').map((l) => hexes(l.split('=')[1])), x = range(4).map((j) => w.slice(0, i - 3).reduce((t, v) => t ^ v[j], hexes(G)[j])); eq(a, HS(x)); });

// ---------- Chapter 13
check('stream-modes:1350', ({ a, ask, p }) => { const E = sbox(p), [, iv, cs, j1, j2] = /The IV is ([0-9A-F]) and the \d+ ciphertext blocks are ([0-9A-F ]+)\. Decrypt blocks (\d+) and (\d+) only\./.exec(ask), C = hexes(cs); eq(a, [j1, j2].map((j) => (C[j - 1] ^ E[(parseInt(iv, 16) + Number(j) - 1) % 16]).toString(16).toUpperCase()).join(' ')); });
const MODE = { 'decrypt block $j$': 'YYYNY', 'encrypt all blocks': 'YNNNY', 'decrypt all blocks': 'YYYNY', 'without padding': 'NNYYY', 'without the inverse': 'NNYYY' }, MODES = ['ECB', 'CBC', 'CFB', 'OFB', 'CTR'];
check('stream-modes:1450', (v) => ticks(v, ([m, prop]) => { const row = Object.entries(MODE).find(([key]) => prop.includes(key)); assert.ok(row); return row[1][MODES.indexOf(m)] === 'Y'; }));
check('stream-modes:1750', ({ a, ask, p }) => { const E = sbox(p), [, iv, N] = /The IV is ([0-9A-F])\. .* in a message of (\d+) blocks/.exec(ask); let x = parseInt(iv, 16); const ks = []; for (let i = 0; i < 40; i++) { x = E[x]; ks.push(x); } const L = ks.indexOf(parseInt(iv, 16)) + 1; assert.ok(L > 0); eq(ks[L], ks[0]); eq(a[0], L); let reuse = 0; for (let i = 0; i < Number(N); i++) if (ks.slice(0, i).includes(ks[i])) reuse++; eq(a[1], reuse); });
const SEC = { ecb1: 0, cbcr: 1, cbcc: 0, ctr: 1, ofb: 0, cfb: 1, det: 1, int: 0, twice: 1 };
check('mode-security:1500', (v) => ticks(v, (k) => SEC[k] === 1));
check('mode-security:1700', ({ a, g, has }) => { const [L, s, blk, msg, other] = g(/messages of (\d+) blocks[\s\S]*counters (\d+), [\s\S]*Block (\d+) of message (\d+) shares its keystream with which block of message (\d+)\?/).map(Number), d = has(/starts its counter one higher/) ? 1 : g(/starts its counter (\d) higher/)[0];
  const ctr = (m, b) => s + d * (m - 1) + b - 1, hit = range(L, (b) => b + 1).filter((b) => ctr(other, b) === ctr(msg, blk)); eq(hit.length, 1); eq(a, hit[0]); });
check('predictable-iv:1650', ({ a, ask }) => { const [IVs, G] = /with IV ([0-9A-F]{4})\.[\s\S]*guesses \$P\^\*\$ = ([0-9A-F]{4})/.exec(ask).slice(1).map((s) => parseInt(s, 16)), IVn = parseInt(/(?:block just sent, |next one will be )([0-9A-F]{4})/.exec(ask)[1], 16); /* E(Q ^ IVn) = E(G ^ IVs) */ eq((parseInt(a, 16) ^ IVn), G ^ IVs); eq(a.length, 4); });
check('predictable-iv:1900', (v) => { const kind = v.data.kind; flawed(v, { chain: 1, count: 1, unique: 2 }[kind] ?? -1); });
const pkcs = (x) => { const k = x[x.length - 1]; return k >= 1 && k <= 16 && k <= x.length && x.slice(-k).every((y) => y === k); };
check('padding:1650', (v) => { v.data.st.forEach((s) => eq(s.s, `… ${HS(s.k)}`)); ticks(v, (k) => pkcs(k)); });
check('padding:1950', ({ a, ask, data }) => { const { I, pr } = data, ok = (F) => pkcs(I.map((x, i) => x ^ F[i])), hits = range(256).filter((f) => ok([...pr.slice(0, 3), f])); const two = /Two values, ([0-9A-F]{2}) and ([0-9A-F]{2}), give/.exec(ask);
  if (two) { eq(hits.map(H).join(), two.slice(1).join()); const keep = hits.filter((f) => ok([pr[0], pr[1], pr[2] ^ 1, f])); eq(keep.length, 1); assert.match(ask, new RegExp(`only ${H(keep[0])} still passes`)); eq(parseInt(a, 16), keep[0] ^ 1 ^ pr[3]); } else { eq(hits.length, 1); eq(parseInt(a, 16), hits[0] ^ 1 ^ pr[3]); }
  eq(parseInt(a, 16), I[3] ^ pr[3]); assert.match(ask, new RegExp(`true previous block ${HS(pr)} `)); });
