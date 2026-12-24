// Chapter 4, checked from the words of each question.
import { assert, bitsOf, fromBits, grab, hexes, ints, lit, modp, ones, plain, pow, runC, signedOf, zip } from './kit.js';
import { proof } from './proofs.js';
const B = BigInt, GATE = { '&': (p, q) => p && q, '|': (p, q) => p || q, '^': (p, q) => p !== q };
const op = (q) => { const [a, o, b] = grab(q.ask, /^(0x\w+) ([&|^]) (0x\w+)$/); return zip(a, b, 32, GATE[o]); };
const shift = (q) => { const [a, o, k] = grab(q.ask, /^(0x\w+) (<<|>>) (\d+)$/); return o === '<<' ? B(a) * pow(k) : B(a) / pow(k); };
const neg = (x) => modp(-x, 32), AND = (a, b) => zip(a, b, 40, GATE['&']), OR = (a, b) => zip(a, b, 40, GATE['|']), XOR = (a, b) => zip(a, b, 40, GATE['^']);
/** The expressions the trick questions print. */
const expr = (s, x) => { const m1 = x - 1n; switch (plain(s)) { case 'x & (x - 1)': return AND(x, m1); case 'x & -x': return AND(x, neg(x)); case 'x | (x - 1)': return OR(x, m1); case 'x ^ (x - 1)': return XOR(x, m1); case '~x & (x - 1)': return AND(pow(32) - 1n - x, m1); case 'x + (x & -x)': return x + AND(x, neg(x)); case 'x ^ -x': return XOR(x, neg(x)); default: return assert.fail(s); } };
const flags = (v, rows) => { let out = '', t = 0n; for (const [l, , x] of rows) if (AND(v, x) === x) { out += l; t += x; } return [out, t]; };
export default {
  'and-or-xor': [op, op, (q) => fromBits(bitsOf(hexes(q.ask)[0], 32).map((b) => 1 - b)), (q) => { const [a, b] = hexes(q.ask); return zip(a, b, 16, GATE['^']); }, (q) => runC(q.show.code).r],
  'shifts-rotates': [shift, shift,
    (q) => { const [m, k, d] = grab(q.ask, /x is -(\d+)\. What are x >> (\d+) .* and x \/ (\d+)/).map(Number); assert.equal(2 ** k, d); return [Math.floor(-m / d), -Math.floor(m / d) || 0]; },
    (q) => { const [w, h, side, k] = grab(q.ask, /the (\d+)-bit value (0x\w+) (left|right) by (\d+)/), b = bitsOf(h, Number(w)); for (let i = 0; i < Number(k); i++) if (side === 'left') b.unshift(b.pop()); else b.push(b.shift()); return fromBits(b); },
    (q) => modp(runC(q.show.code).y, 32)],
  'bit-positions': [
    (q) => ints(grab(q.ask, /Bits (.*) are on/)[0]).reduce((t, i) => t + pow(i), 0n),
    (q) => bitsOf(hexes(q.ask)[0], 40).flatMap((b, i) => (b ? [i] : [])),
    (q) => { const [o, i] = grab(q.ask, /(Set|Clear|Toggle) bit (\d+)/), b = bitsOf(hexes(q.ask)[0], 40); b[i] = o === 'Set' ? 1 : o === 'Clear' ? 0 : 1 - b[i]; return fromBits(b); },
    (q) => { const [a, z] = grab(q.ask, /bits (\d+) to (\d+) on/).map(Number); let v = 0n; for (let i = a; i <= z; i++) v += pow(i); return v; },
    (q) => runC(q.show.code).y],
  'bit-fields': [
    (q) => { const [x, s, m] = grab(q.ask, /x is (0x\w+)\. What is \(x >> (\d+)\) & (0x\w+),/); return AND(B(x) / pow(s), B(m)); },
    (q) => { const n = hexes(q.ask)[0]; return [n / 2048n, (n / 32n) % 64n, n % 32n]; },
    (q) => { const [r, g, b] = grab(q.ask, /red (\d+), green (\d+) and blue (\d+)/).map(B); return r * 2048n + g * 32n + b; },
    (q) => { const [f, w, s] = grab(q.ask, /value (\d+) into its field of (\d+) bits that starts at bit (\d+)/).map(Number), b = bitsOf(hexes(q.ask)[0], 32), v = bitsOf(f, w); assert.ok(f < 2 ** w); v.forEach((x, i) => { b[s + i] = x; }); return fromBits(b); }],
  'page-tables': [
    (q) => { const p = bitsOf(hexes(q.ask)[0], 64); return q.show.table.rows.filter((r) => p[r[2]]).map((r) => r[0]).join(''); },
    (q) => { const p = bitsOf(hexes(q.show.code)[0], 64); return fromBits(p.map((x, i) => (i >= 12 && i <= 51 ? x : 0))) + hexes(q.ask)[0] % 4096n; },
    (q) => { let a = hexes(q.ask)[0] / 4096n; const out = []; for (let i = 0; i < 4; i++) { out.unshift(a % 512n); a /= 512n; } assert.equal(a, 0n); return out; }],
  'bit-tricks': [
    (q) => ones(hexes(q.ask)[0]), (q) => expr(grab(q.ask, /What is (x .*)\?/)[0], hexes(q.ask)[0]),

    (q) => { const x = hexes(q.show.code)[0]; if (q.kind === 'num') return ones(x); const n = Number(grab(q.ask, /has run (\d) times/)[0]), b = bitsOf(x, 32); for (let i = 0; i < n; i++) b[b.indexOf(1)] = 0; return fromBits(b); },
    (q) => { const [x, m, , m2] = hexes(q.show.code), k = Number(grab(q.show.code, /<< (\d)/)[0]), b = bitsOf(x, 16); assert.equal(m, m2 ?? m); assert.ok([k].includes({ 0x5555: 1, 0x3333: 2, 0x0f0f: 4, 0x00ff: 8 }[Number(m)])); return fromBits(b.map((_, i) => b[Math.floor(i / k) % 2 ? i - k : i + k])); }],
  'lowest-bit-tricks': [
    (q) => { const b = bitsOf(hexes(q.ask)[0], 32); return [31 - b.lastIndexOf(1), b.indexOf(1)]; },
    (q) => expr(grab(q.ask, /What is (.*)\?$/)[0], hexes(q.ask)[0]),
    (q) => { const [p, u, r, v] = grab(q.ask, /For some x, (.*) is (0x\w+) and (.*) is (0x\w+)\. What/), hit = []; for (let x = 1n; x < pow(19); x++) { if (x > B(v) * 2n && x > B(u) * 2n) break; if (x > B(u) + B(v)) break; const m = x - 1n, f = (s) => { const a = Number(x), b = Number(m); return B(s.includes('&') ? a & b : s.includes('|') ? a | b : a ^ b); }; if (f(p) === B(u) && f(r) === B(v)) hit.push(x); } assert.equal(hit.length, 1, 'one x only'); return hit[0]; },
    (q) => { const x = hexes(q.ask)[0]; let y = x + 1n; while (ones(y) !== ones(x)) y++; return y; }],
  'bit-tricks-why': [proof, proof],
  'flags-in-the-wild': [
    (q) => { const names = grab(q.ask, /passes (.*)\. What/)[0].split(' | '); return names.reduce((t, n) => t + B(q.show.table.rows.find((r) => r[0] === n)[1]), 0n); },
    (q) => { const v = hexes(q.ask)[0], [s, t] = flags(v, q.show.table.rows.map(([l, n, x]) => [l, n, B(x)])); assert.equal(t, v, 'nothing left over'); return s; },
    (q) => runC(q.show.code).flags,
    (q) => { const v = lit(grab(q.ask, /flags: (0\d+)/)[0]) - 0o100000n, [s, t] = flags(v, q.show.table.rows.map(([l, n, x]) => [l, n, lit(x)])); assert.equal(t, v, 'nothing left over'); return s; }],
};
