// Chapter 3, checked from the words of each question.
import { assert, bitsOf, fromBits, grab, hexes, ints, lit, modp, plain, pow, runC, signedOf, zip } from './kit.js';
import { proof } from './proofs.js';
const B = BigInt, comp = (v, w) => { for (let i = 0n; ; i++) { const n = i; if (signedOf(n, w) === v) return n; } };
const spoken = (q) => { const [w, h] = grab(q.ask, /The (\d+)-bit signed number (0x\w+)/); return signedOf(h, Number(w)); };
/** A register file of bytes: writes at 8, 16, 32 and 64 bits. */
function runRax(code) { let b = Array(8).fill(0); for (const l of code.split('\n')) { const [r, v] = grab(l, /^mov (\w+), (0x\w+)$/), [at, n] = { rax: [0, 8], eax: [0, 4], ax: [0, 2], al: [0, 1], ah: [1, 1] }[r]; let x = B(v); if (r === 'eax') b = Array(8).fill(0); for (let i = 0; i < n; i++) { b[at + i] = Number(x % 256n); x /= 256n; } assert.equal(x, 0n); } return b.reduceRight((a, x) => a * 256n + B(x), 0n); }
const inRange = (v, w) => v >= -pow(w - 1) && v < pow(w - 1);
const adds = (a, b, w) => { const s = B(a) + B(b); return [s % pow(w), s >= pow(w) ? 1 : 0, inRange(signedOf(a, w) + signedOf(b, w), w) ? 0 : 1]; };
export default {
  'twos-complement': [
    (q) => { const [w, a, b] = grab(q.ask, /the (\d)-bit signed numbers ([01]+) and ([01]+)/); assert.equal(a.length, Number(w)); return [a, b].map((x) => signedOf(B(`0b${x}`), Number(w))); },
    (q) => { const [k, w] = grab(q.ask, /Write (-\d+) as an? (\d+)-bit/); return comp(B(k), Number(w)); },
    (q) => { const v = B(grab(q.ask, /can hold (-?\d+) in/)[0]); let w = 1; while (!inRange(v, w)) w++; return w; },
    (q) => { const [w, n] = grab(q.ask, /field of (\d+) bits, read as unsigned, is (\d+)/); return signedOf(n, Number(w)); },
  ],
  'twos-complement-why': [proof, proof],
  'negate-hex': [
    (q) => { const [k, w] = grab(q.ask, /Write -(\d+) as an? (\d+)-bit/); return pow(w) - B(k); },
    (q) => fromBits(bitsOf(hexes(q.ask)[0] - 1n, 16).map((x) => 1 - x)), (q) => fromBits(bitsOf(hexes(q.ask)[0] - 1n, 32).map((x) => 1 - x)),
    (q) => { const n = fromBits(bitsOf(hexes(q.ask)[0] - 1n, 64).map((x) => 1 - x)); assert.equal(signedOf(n, 64), -hexes(q.ask)[0]); return n; },
  ],
  'read-signed': [spoken, (q) => signedOf(hexes(q.ask)[0], 32), spoken,
    (q) => { const n = hexes(q.ask)[0], w = /rax/.test(q.ask) ? 64 : 32, e = -signedOf(n, w); return q.show.table.rows.find((r) => B(r[0]) === e)[1]; },
    (q) => { const [a, c] = hexes(q.ask), w = /rdx/.test(q.ask) ? 64 : 32; return modp(a + c, w); }],
  'extend-truncate': [
    (q) => { const [w, h, i] = grab(q.ask, /low (\d+) bits .* are (0x\w+)\. .* after (\w+)/), s = { movsx: 1, movzx: 0, sxtb: 1, sxth: 1, uxtb: 0, uxth: 0 }[i]; assert.ok(s !== undefined); return s ? modp(signedOf(h, Number(w)), 32) : h; },
    (q) => runC(q.show.code).printed, (q) => runC(q.show.code).c, (q) => { const n = modp(hexes(q.ask)[0], 32); return /movsxd|sxtw/.test(q.ask) ? modp(signedOf(n, 32), 64) : n; }, (q) => runRax(q.show.code), (q) => runC(q.show.code).printed,
  ],
  'compare-flags': [
    (q) => { const [a, b] = hexes(q.ask), r = modp(a - b, 8); return [a < b ? 1 : 0, signedOf(r, 8) < 0n ? 1 : 0, inRange(signedOf(a, 8) - signedOf(b, 8), 8) ? 0 : 1, r === 0n ? 1 : 0]; },
    (q) => { const [a, b] = hexes(q.ask), r = modp(a - b, 32); return [signedOf(r, 32) < 0n ? 1 : 0, a === b ? 1 : 0, a >= b ? 1 : 0, inRange(signedOf(a, 32) - signedOf(b, 32), 32) ? 0 : 1]; },
    (q) => { const [a, b] = hexes(q.ask), w = /w0/.test(q.ask) ? 32 : 8, [u, s] = grab(q.ask, /(?:jumps|branches) (\S+) and (\S+) would/), is = (n, x, y) => ({ jb: x < y, jl: x < y, ja: x > y, jg: x > y, jae: x >= y, jge: x >= y, jbe: x <= y, jle: x <= y, 'b.lo': x < y, 'b.lt': x < y, 'b.hi': x > y, 'b.gt': x > y, 'b.hs': x >= y, 'b.ge': x >= y, 'b.ls': x <= y, 'b.le': x <= y }[n]), U = is(u, a, b), S = is(s, signedOf(a, w), signedOf(b, w)); assert.ok(U !== undefined && S !== undefined); return U && S ? 'both' : U ? `only ${u}` : S ? `only ${s}` : 'neither'; }],
  'carry-overflow': [
    (q) => adds(...hexes(q.ask), 8),
    (q) => { const [a, b] = hexes(q.ask); return [a + b >= pow(32) ? 1 : 0, inRange(signedOf(a, 32) + signedOf(b, 32), 32) ? 0 : 1, modp(a + b, 32)]; },
    (q) => { const [side, c, o] = grab(q.ask, /the (largest|smallest) .* carry flag comes out (\d) and the overflow flag (\d)/), a = hexes(q.ask)[0], w = /byte/.test(q.ask) ? 8 : 16, A = Number(signedOf(a, w)), M = 2 ** w, n = Number(a); let best = null; for (let b = 0; b < M; b++) { const sb = b >= M / 2 ? b - M : b, t = A + sb, cf = n + b >= M ? 1 : 0, of = t < -M / 2 || t >= M / 2 ? 1 : 0; if (cf === Number(c) && of === Number(o)) { if (side === 'largest' || best === null) best = b; } } return best; },
  ],
};
