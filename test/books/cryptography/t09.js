// Checks for chapter 9, the deeper pass.
import { assert, check, eq, near, range, ticks } from './kit.js';

/** Perfectly secret: Pr[Enc_K(m) = c] is the same for every message. keys is a list of [key, weight]. */
const perfect = (msgs, keys, enc) => { const dist = (m) => { const d = new Map(); let tot = 0; for (const [k, w] of keys) { const c = String(enc(m, k)); d.set(c, (d.get(c) ?? 0) + w); tot += w; } for (const [c, w] of d) d.set(c, w / tot); return d; }; const d0 = dist(msgs[0]);
  return msgs.every((m) => { const d = dist(m); return d.size === d0.size && [...d0].every(([c, w]) => Math.abs((d.get(c) ?? 0) - w) < 1e-12); }); };
const uni = (list) => list.map((k) => [k, 1]);
const scheme = ([kind, a, b]) => { const n = 4, N = 16, q = a;
  if (kind === 'shift1') return perfect(range(q), uni(range(q)), (m, k) => (m + k) % q); if (kind === 'shift2') { const s = Math.min(q, 7); return perfect(range(s * s), uni(range(s)), (m, k) => [((m % s) + k) % s, (Math.floor(m / s) + k) % s]); }
  if (kind === 'nozero') return perfect(range(N), uni(range(N).slice(1)), (m, k) => m ^ k); if (kind === 'short') return perfect(range(N), uni(range(N).filter((k) => k % 2 === 0)), (m, k) => m ^ k);
  if (kind === 'mulp') return perfect(range(q).slice(1), uni(range(q).slice(1)), (m, k) => (m * k) % q); if (kind === 'mulall') return perfect(range(q), uni(range(q).slice(1)), (m, k) => (m * k) % q);
  if (kind === 'two') return perfect(range(N), uni(range(N * N)), (m, k) => m ^ (k % N) ^ Math.floor(k / N)); if (kind === 'biased') return perfect(range(N), range(N).map((k) => [k, range(n).reduce((w, i) => w * ((k >> i) & 1 ? a : 1 - a), 1)]), (m, k) => m ^ k);
  if (kind === 'bigkey') return perfect(range(q), uni(range(b * q)), (m, k) => (m + k) % q); if (kind === 'smallkey') return perfect(range(q), uni(range(q - 1)), (m, k) => (m + k) % q); if (kind === 'sub') return perfect(range(q), uni(range(q)), (m, k) => (k - m + q) % q); throw new Error(kind); };
check('perfect-secrecy:1100', ({ a, ask }) => { const [, c, m] = /ciphertext is ([01]+)\. Eve wonders whether the message was ([01]+)\./.exec(ask), k = parseInt(a, 2); eq(parseInt(m, 2) ^ k, parseInt(c, 2)); eq(a.length, c.length); });
check('perfect-secrecy:1450', (v) => ticks(v, scheme));
check('perfect-secrecy:1450', ({ data }) => { for (const x of data.st) { const [kind, a, b] = x.k; if (kind === 'biased') assert.ok(x.s.includes(`probability ${a}.`)); else if (kind === 'bigkey') assert.ok(x.s.includes(`\\bmod ${a}$`) && x.s.includes(`to ${a * b - 1}.`)); else if (kind === 'smallkey') assert.ok(x.s.includes(`\\bmod ${a}$`) && x.s.includes(`to ${a - 2}.`)); else if (['nozero', 'short', 'two'].includes(kind)) assert.ok(x.s.includes(`${a}-bit`)); else assert.ok(x.s.includes(`\\bmod ${a}$`)); } });
check('perfect-secrecy:1700', ({ p }) => { const [, n, c, m] = /uniform (\d+)-bit pad, the ciphertext ([01]+) is exactly as likely when the message is ([01]+)/.exec(p.claim), L = p.lines, N = 2 ** Number(n), key = (parseInt(m, 2) ^ parseInt(c, 2)).toString(2).padStart(Number(n), '0'); assert.ok(L[1].includes(`$K = ${key}$`)); assert.ok(L[2].includes(`$1/${N}$`)); assert.ok(L[0].includes(m) && L[0].includes(c));
  eq(range(N).filter((k) => (parseInt(m, 2) ^ k) === parseInt(c, 2)).length, 1); assert.match(L[0], /^Encrypting/); assert.match(L[1], /^XOR both sides/); assert.match(L[3], /^The same steps/); assert.match(L[4], /^So the chance/); });
check('perfect-secrecy:1850', ({ p, data }) => {
  // the uniform pad on 3 bits is perfectly secret; the same pad on a pair of 2-bit messages is not
  if (data.kind === 'otp') { eq(p.bad, -1); assert.ok(perfect(range(8), uni(range(8)), (m, k) => m ^ k)); assert.ok(p.lines[0].includes(`2^{-${data.s}}`)); return; }
  if (data.kind === 'reuse') { eq(p.bad, 2); assert.match(p.because[p.right], /two secret parts/); assert.ok(p.steps[0].includes('c_1 \\oplus c_2 = m_1 \\oplus m_2')); assert.ok(!perfect(range(16), uni(range(4)), (m, k) => (((m >> 2) ^ k) << 2) | ((m & 3) ^ k))); assert.ok(perfect(range(4), uni(range(4)), (m, k) => m ^ k)); return; }
  if (data.kind === 'likely') { eq(p.bad, 3); assert.match(p.because[p.right], /possible is not equally likely/); // the biased pad on 3 bits: every message possible, yet the distributions differ
    const pr = data.p, keys = range(8).map((k) => [k, range(3).reduce((w, i) => w * ((k >> i) & 1 ? pr : 1 - pr), 1)]); assert.ok(keys.every(([, w]) => w > 0)); assert.ok(!perfect(range(8), keys, (m, k) => m ^ k)); assert.ok(p.claim.includes(`probability ${pr}.`)); return; }
  const [, a, b] = /cipher with (\d+) keys and (\d+) messages/.exec(p.claim).map(Number), no = /^No cipher/.test(p.claim); eq(no, b > a); eq(p.bad, no ? -1 : 1); eq(p.right >= 0, !no); if (!no) { assert.match(p.because[p.right], /at most/); // a cipher with as many keys as messages that ignores its key is not perfectly secret
    assert.ok(!perfect(range(4), uni(range(5)), (m) => m)); } else assert.ok(p.lines[3].includes(`1/${b}`)); });
const OTP = { known: 1, malleable: 1, stretch: 1, reuse: 1, unbounded: 1, prior: 1, patch: 1 };
check('otp-limits:1500', (v) => ticks(v, (k) => { if (k[0] === 'budget') return k[2] <= k[1]; assert.ok(k[0] in OTP); return k[1] === 0; }));
check('otp-limits:1500', () => { // the facts behind the statements, on 4-bit pads
  for (let m = 0; m < 16; m++) for (let k = 0; k < 16; k++) { const c = m ^ k; eq(m ^ c, k); eq((c ^ 0b0100) ^ k, m ^ 0b0100); for (let m2 = 0; m2 < 16; m2++) eq(c ^ (m2 ^ k), m ^ m2); } // a counter XORed into a reused pad still leaks the XOR of the messages up to a known constant
  const k = 9, m1 = 5, m2 = 12; eq((m1 ^ k ^ 1) ^ (m2 ^ k ^ 2) ^ 1 ^ 2, m1 ^ m2); }, 1);
check('pad-reuse:1600', ({ a, ask, data }) => { const [, hex, crib] = /c_1 \\oplus c_2\$ = ([0-9A-F ]+) in hex\. One message contains the word ([A-Z]+)\./.exec(ask), d = hex.split(' ').map((h) => parseInt(h, 16)), cb = [...crib].map((c) => c.charCodeAt(0)); eq(d.length, 8);
  const hits = range(5).map((i) => cb.map((v, j) => v ^ d[i + j])).filter((b) => b.every((v) => v >= 0x41 && v <= 0x5a)).map((b) => String.fromCharCode(...b)); assert.deepEqual(hits, [a]); assert.ok(data.m1.includes(a) && data.m2.includes(crib)); [...data.m1].forEach((ch, i) => eq(ch.charCodeAt(0) ^ data.m2.charCodeAt(i), d[i])); });
