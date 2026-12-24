// Chapter 8, checked with a second decoder written from the manuals' tables: nothing here comes from x86.js, a64.js or the makers.
import { assert, bitsOf, fromBits, grab, hexes, lit, modp, plain, pow, signedOf } from './kit.js';
import { at, dump, le, split } from './t5.js';
import { x86 } from './machine.js';
const B = BigInt, h2 = (b) => b.map((x) => Number(x).toString(16).padStart(2, '0')).join(' '), hexs = (s) => s.trim().split(/\s+/).map((x) => parseInt(x, 16));
const isDump = (l) => /^[0-9a-f]{8,16}: ([0-9a-f]{2,4} ?)+/.test(l), mem = (q) => dump(q.show.code.split('\n').filter((l) => isDump(l) && !/adrp|add x|ldr x/.test(l)).join('\n'));
/** Byte strings of two or more, and lines of a listing. */
const seqs = (t) => [...plain(t).matchAll(/(?<![\w])[0-9a-f]{2}(?: [0-9a-f]{2})+(?![\w])/g)].map((m) => hexs(m[0]));
const rowsOf = (q) => q.show.code.split('\n').map((l) => { const m = l.match(/^([0-9a-f]+): ((?:[0-9a-f]{2} )*)(.*)$/); return { at: B(`0x${m[1]}`), n: m[2].trim() ? hexs(m[2]).length : 0 }; });
const lines = (q) => q.show.code.split('\n').map(hexs);

// ---------- A small x86-64 decoder: lengths, and the text of the kinds the questions use
const R = ['ax', 'cx', 'dx', 'bx', 'sp', 'bp', 'si', 'di'], RR = (i, wide) => (i > 7 ? `r${i}${wide ? '' : 'd'}` : (wide ? 'r' : 'e') + R[i]);
const ALU = { 0x01: 'add', 0x29: 'sub', 0x31: 'xor', 0x39: 'cmp', 0x89: 'mov', 0x85: 'test' };
export function decode(b, from = 0) {
  let i = from, rex = 0, wide = false; const u = (k) => { const v = le(b.slice(i, i + k)); assert.ok(i + k <= b.length, 'ran out'); i += k; return v; }, s = (k) => signedOf(u(k), 8 * k), done = (op, x = {}) => ({ op, n: i - from, ...x });
  if (b[i] === 0xf3 && b[i + 1] === 0x0f && b[i + 2] === 0x1e && b[i + 3] === 0xfa) { i += 4; return done('endbr64'); }
  if (b[i] >= 0x40 && b[i] < 0x50) { rex = b[i++]; wide = rex > 0x47; }
  const o = b[i++], rm = () => { const m = b[i++], mod = Math.floor(m / 64), reg = Math.floor(m / 8) % 8 + (Math.floor(rex / 4) % 2) * 8; let r = m % 8, base = null, idx = null, scale = 1, disp = 0n, rip = false; if (mod === 3) return { mod, reg, rm: r + (rex % 2) * 8 }; if (r === 4) { const t = b[i++]; scale = [1, 2, 4, 8][Math.floor(t / 64)]; const x = Math.floor(t / 8) % 8 + (Math.floor(rex / 2) % 2) * 8; idx = x === 4 ? null : x; base = t % 8 + (rex % 2) * 8; assert.ok(mod || t % 8 !== 5); } else if (r === 5 && mod === 0) rip = true; else base = r + (rex % 2) * 8; if (rip || mod === 2) disp = s(4); else if (mod === 1) disp = s(1); return { mod, reg, base, idx, scale, disp, rip }; };
  const text = (x) => `[${x.rip ? 'rip' : RR(x.base, true)}${x.idx !== null ? `+${RR(x.idx, true)}*${x.scale}` : ''}${x.disp ? (x.disp < 0n ? '-' : '+') + `0x${(x.disp < 0n ? -x.disp : x.disp).toString(16)}` : ''}]`, E = (x) => (x.mod === 3 ? RR(x.rm, wide) : text(x));
  if (o === 0x90) return done('nop'); if (o === 0xc3) return done('ret'); if (o === 0xcc) return done('int3'); if (o === 0xc9) return done('leave'); if (o === 0x0f && b[i] === 5) { i++; return done('syscall'); }
  if (o >= 0x50 && o < 0x60) return done(`${o < 0x58 ? 'push' : 'pop'} ${RR(o % 8 + (rex % 2) * 8, true)}`); if (o >= 0xb8 && o < 0xc0) { const r = o % 8 + (rex % 2) * 8, v = u(wide ? 8 : 4); return done(`mov ${RR(r, wide)}, 0x${v.toString(16)}`, { reg: r, imm: v }); }
  if (o === 0xe8 || o === 0xe9) { const d = s(4); return done(o === 0xe8 ? 'call' : 'jmp', { d }); } if (o === 0xeb || o === 0x74 || o === 0x75) { const d = s(1); return done({ 0xeb: 'jmp', 0x74: 'je', 0x75: 'jne' }[o], { d }); }
  if (ALU[o]) { const x = rm(); return done(`${ALU[o]} ${E(x)}, ${RR(x.reg, wide)}`, { x }); } if (ALU[o - 2] && o !== 0x87) { const x = rm(); return done(`${ALU[o - 2]} ${RR(x.reg, wide)}, ${E(x)}`, { x, wide }); } if (o === 0x8d) { const x = rm(); return done(`lea ${RR(x.reg, wide)}, ${E(x)}`, { x }); }
  if (o === 0x0f && (b[i] === 0xb6 || b[i] === 0xaf)) { const k = b[i++], x = rm(); return done(k === 0xb6 ? 'movzx' : 'imul', { x }); }
  if (o === 0x81 || o === 0xc7) { const x = rm(); u(4); return done('imm32', { x }); } if (o === 0x83 || o === 0x80 || o === 0xc1) { const x = rm(), by = s(1); return done('imm8', { x, by }); } if (o === 0x05 || o === 0x3d || o === 0xa9) { u(4); return done('imm32 eax'); } if (o === 0xff) { const x = rm(); return done('jmp', { x }); }
  assert.fail(`cannot decode ${h2(b.slice(from))}`);
}
/** Splits bytes into instructions, up to the end. */
export const cut = (b, from = 0) => { const out = []; for (let i = from; i < b.length;) { const x = decode(b, i); out.push({ ...x, from: i }); i += x.n; } return out; };
const jumpTo = (a, b) => { const x = decode(b); return a + B(x.n) + (x.x ? x.x.disp : x.d); };

// ---------- AArch64 words, field by field
const bit = (w, hi, lo) => fromBits(bitsOf(w, 32).slice(lo, hi + 1));
const armAt = (w, a) => { const top = bit(w, 31, 26); if (top === 0b100101n || top === 0b000101n) return a + 4n * signedOf(bit(w, 25, 0), 26); if (bit(w, 31, 24) === 0x54n || bit(w, 30, 25) === 0b011010n) return a + 4n * signedOf(bit(w, 23, 5), 19); if (bit(w, 28, 24) === 16n && bit(w, 31, 31) === 1n) return (a - a % 4096n) + 4096n * signedOf(bit(w, 23, 5) * 4n + bit(w, 30, 29), 21); assert.fail(w.toString(16)); };
const imm12 = (w) => { const k = bit(w, 21, 10), ld = bit(w, 29, 27) === 7n; return ld ? k * pow(bit(w, 31, 30)) : k; };
const chain = (code) => { const box = [0n, 0n, 0n, 0n]; for (const l of code.split('\n')) { const [op, v, k] = grab(l, /^(mov[zk]) x\d+, #(0x\w+)(?:, lsl #(\d+))?$/), i = Number(k || 0) / 16; if (op === 'movz') box.fill(0n); box[i] = lit(v); } return box.reduceRight((t, x) => t * 65536n + x, 0n); };
const maps = (q) => [...q.show.code.matchAll(/^([0-9a-f]+)-([0-9a-f]+) r-xp ([0-9a-f]{8})\n +\S*\/(\S+)$/gm)].map((m) => ({ a: B(`0x${m[1]}`), b: B(`0x${m[2]}`), o: B(`0x${m[3]}`), nm: m[4] }));
const word = (m, a) => le(at(m, a, 4)), txt = (b) => b.map((c) => String.fromCharCode(Number(c))).join('');
/** What 16 bytes look like, by crude counting. */
const sort = (b) => { const four = [0, 4, 8, 12].map((i) => b.slice(i, i + 4)), eight = [b.slice(0, 8), b.slice(8)], fin = (x) => { const e = Number(le(x)) / 2 ** 23 % 256; return e > 110 && e < 140; }, dbl = (x) => { const e = Number(le(x) / pow(52)) % 2048; return e > 1005 && e < 1040; };
  if (four.every((x) => [0x91, 0xf9, 0xb9, 0xaa, 0x52, 0xd6, 0x71, 0xcb, 0xd5].includes(x[3]))) return 'AArch64 code';
  if (b.every((c) => c >= 32 && c < 127)) return 'ASCII text'; if (b.every((c, i) => (i % 2 ? c === 0 : c >= 32 && c < 127))) return 'UTF-16 text'; if (eight.every((x) => x[6] === 0 && x[7] === 0 && [0x55, 0x56, 0x7f].includes(x[5]))) return 'x86-64 pointers'; if (four.every((x) => le(x) < 4000n)) return 'small 4-byte integers'; if (eight.every(dbl) && !four.every((x) => fin(x))) return 'doubles'; if (four.every(fin)) return 'floats';
  return 'x86-64 code'; };
const isKind = { 'a string': (b) => b.slice(0, 4).every((x) => x > 96 && x < 123) && b.at(-1) === 0, 'a pointer into a shared library': (b) => b[5] === 0x7f && b[7] === 0 && b[6] === 0, 'a pointer into the program or its heap': (b) => (b[5] === 0x55 || b[5] === 0x56) && b[7] === 0 && b[6] === 0, 'a double': (b) => [0x3f, 0x40, 0xbf, 0xc0].includes(b[7]), 'x86-64 code': (b) => h2(b).startsWith('55 48 89 e5'), 'an AArch64 ret': (b) => h2(b).endsWith('c0 03 5f d6'), 'a small long': (b) => b.slice(2).every((x) => x === 0) };
const adr = (q) => hexes(q.ask)[0], names = { 1: 'second', 2: 'third', 3: 'fourth', 4: 'fifth' };
export default {
  'instruction-bytes': [
    (q) => { const [x] = rowsOf(q); return x.at + B(x.n); }, (q) => { const r = rowsOf(q), i = r.findIndex((x) => x.at === adr(q)); return r[i + 1].at - r[i].at; },
    (q) => { const L = lines(q); L.forEach((b) => assert.equal(decode(b).n, b.length, h2(b))); return adr(q) + B(L.slice(0, -1).flat().length); },
    (q) => { const b = [...mem(q).values()], L = grab(q.ask, /instructions of ([\d, and]+) bytes/)[0].match(/\d+/g).map(Number), k = Number(Object.keys(names).find((i) => names[i] === grab(q.ask, /are the (\w+) instruction/)[0])); assert.deepEqual(cut(b).map((x) => x.n), L); const s = L.slice(0, k).reduce((a, x) => a + x, 0); return h2(b.slice(s, s + L[k])); },
    (q) => { const L = lines(q); L.forEach((b) => assert.equal(decode(b).n, b.length)); let a = adr(q) + B(L.flat().length), n = 0; while (a % 16n) { a++; n++; } return [a, n]; },
    (q) => { const [off, seg, x, y] = hexes(q.ask), r = rowsOf(q), end = r[r.findIndex((l) => l.at === y) + 1].at; return [x - seg + off, end - x]; }],
  'common-opcodes': [
    (q) => { const k = Number(Object.keys(names).find((i) => names[i] === grab(q.ask, /the (\w+)\?$/)[0])), c = cut(seqs(q.ask)[0]); assert.equal(c.length, 4); return c[k].op.replace('xor eax, eax', 'xor eax, eax'); },
    (q) => { const want = grab(q.ask, /in order: (.*)\.$/)[0].split('; '), b = hexs(q.answer); assert.deepEqual(cut(b).map((x) => x.op), want); return q.answer; },
    (q) => { const x = decode(seqs(q.ask)[0]); return [x.reg, x.imm]; },
    (q) => { const [n, v] = grab(q.ask, /write mov (\w+), (\S+) in/), k = lit(v), i = Number(grab(q.ask, new RegExp(`(\\d) ${n}\\b`))[0]); return h2([0xb8 + i, ...split(modp(k, 32), 4)]); },
    (q) => cut(seqs(q.ask)[0]).length,
    (q) => { const c = cut(seqs(q.ask)[0]), i = c.findIndex((x) => x.op === 'ret'); assert.ok(i >= 0 && i < c.length - 1); return c[i].from; },
    (q) => { const [a, to] = hexes(q.ask), b = seqs(q.ask)[0]; assert.equal(decode(b).n, 10); let i = Number(to - a), v; for (;;) { const x = decode(b, i); if (x.op === 'ret') return v; if (x.imm !== undefined) v = x.imm; else if (x.by !== undefined && x.x.mod === 3 && x.x.reg === 0 && x.x.rm === 0) v += x.by; else if (x.op === 'jmp') i += Number(x.d); else assert.equal(x.op, 'nop'); i += x.n; } }],
  'relative-targets': [
    (q) => jumpTo(adr(q), seqs(q.ask)[0]), (q) => jumpTo(adr(q), seqs(q.ask)[0]), (q) => jumpTo(adr(q), seqs(q.ask)[0]),
    (q) => { const [a, t] = hexes(q.ask), b = hexs(q.answer); assert.equal(decode(b).op, grab(q.ask, /bytes of a (\w+)/)[0]); assert.equal(jumpTo(a, b), t); return q.answer; },
    (q) => { const b = seqs(q.ask)[0], x = decode(b); assert.equal(x.n, b.length); assert.ok(x.x.rip); return adr(q) + B(x.n) + x.x.disp; },
    (q) => { const a = hexes(q.claim)[0], b = seqs(q.claim)[0], d = decode(b).d, truth = [le(b.slice(1)), d, a + 5n, a + 5n + d]; const bad = q.lines.findIndex((l, i) => { const v = plain(l).match(/(-?)(0x\w+)$/); return (v[1] ? -B(v[2]) : B(v[2])) !== truth[i]; }); return bad === q.bad; },
    (q) => { const [a, b2] = hexes(q.ask), b = hexs(q.answer); assert.equal(b[0], 0xe8); assert.equal(jumpTo(b2, b), jumpTo(a, seqs(q.ask)[0])); return q.answer; },
    (q) => { const m = mem(q), k = [...m.keys()], b = [...m.values()], c = cut(b).filter((x) => x.op === 'call'); assert.equal(c.length, 1); assert.equal(cut(b).at(-1).op, 'ret'); return k[0] + B(c[0].from + 5) + c[0].d; }],
  'modrm-rex': [
    (q) => { const [a, b] = hexes(q.ask).map(Number); return [Math.floor(a / 64), Math.floor(a / 8) % 8, a % 8, b % 8]; },
    (q) => { const [t, op] = grab(q.ask, /syntax\. (.*) is written with the opcode (\w\w)/), b = [...(/after a 48/.test(q.ask) ? [0x48] : []), parseInt(op, 16), Number(q.answer)]; assert.equal(decode(b).op, t); return q.answer; },
    (q) => decode(seqs(q.ask)[0]).op,
    (q) => { const { x } = decode(seqs(q.ask)[0]); assert.equal(RR(x.base, true), grab(q.ask, /: (\w+) is 0x/)[0]); return adr(q) + x.disp; },
    (q) => { const { x } = decode(seqs(q.ask)[0]), [b, v, i, n] = grab(q.ask, /: (\w+) is (0x\w+) and (\w+) is (\d+)\./); assert.deepEqual([RR(x.base, true), RR(x.idx, true)], [b, i]); return B(v) + B(n) * B(x.scale) + x.disp; },
    (q) => { assert.equal(decode(hexs(q.answer)).op, grab(q.ask, /code of (.*), with a 1-byte/)[0]); return q.answer; },
    (q) => { const { x } = decode(seqs(q.ask)[0]); return [x.reg, x.base, x.idx, x.scale]; }],
  'modrm-exceptions': [
    (q) => { const e = { rsp: 4, r12: 4, rbp: 5, r13: 5 }; return q.fields.map((f) => { const [b, s, d] = grab(f.label, /^(\w+?)(?:([+-])(0x\w+))?$/), v = d ? Number(d) * (s === '-' ? -1 : 1) : 0; return 3 + (e[b] === 4 ? 1 : 0) + (v ? (v >= -128 && v < 128 ? 1 : 4) : e[b] === 5 ? 1 : 0); }); },
    (q) => { const x = decode(seqs(q.ask)[0]).x; assert.equal(RR(x.base, true), grab(q.ask, /: (\w+) is 0x/)[0]); assert.equal(x.idx, null); return adr(q) + x.disp; },
    (q) => decode(seqs(q.ask)[0]).op,
    (q) => { const b = hexs(q.answer), l = grab(q.ask, /code of (.*) in its/)[0]; assert.equal(decode(b).op, l); const m = b[2] % 8, d = Math.floor(b[2] / 64); assert.ok(d === 0 || (d === 1 && (m === 5 || b.at(-1) !== 0))); return q.answer; },
    (q) => { const c = cut(q.show.code.split('\n\n')[0].split('\n').flatMap(hexs)), r = grab(q.ask, /new rsp is (\w+) saved/)[0], s = c.find((x) => x.op.startsWith('mov') && x.op.endsWith(`, ${r}`)); assert.equal(s.x.base, 4); return [s.x.disp, c[0].by]; }],
  'arm-words': [
    (q) => { const [a, b] = hexes(q.ask), k = Number(grab(q.ask, /number (\d+), counting/)[0]); let n = 0, kth; for (let x = a; x < b; x += 4n) if (++n === k) kth = x; return [n, kth]; },
    (q) => { const w = adr(q); assert.equal(bit(w, 31, 22), 0b1001000100n); return [bit(w, 4, 0), bit(w, 9, 5), bit(w, 21, 10)]; },
    (q) => { const m = mem(q), hit = [...m.keys()].filter((a) => a % 4n === 0n && bit(word(m, a), 31, 26) === 0b100101n); assert.equal(hit.length, 1); return hit[0]; },
    (q) => { const w = adr(q); assert.equal(bit(w, 31, 22).toString(2), grab(q.show.code, /31\.\.22 +([01]+)/)[0]); return [bit(w, 4, 0), bit(w, 9, 5), imm12(w)]; },
    (q) => armAt(hexes(q.ask)[1], adr(q)), (q) => armAt(/bytes at/.test(q.ask) ? le(seqs(q.ask)[0]) : hexes(q.ask)[1], adr(q)),
    (q) => { const w = B(q.answer); assert.equal(bit(w, 31, 26), 0b100101n); assert.equal(armAt(w, adr(q)), hexes(q.ask)[1]); return w; },
    (q) => { const w = hexes(q.ask)[1]; assert.equal(bitsOf(w, 32).slice(24).reverse().join(''), grab(q.show.code, /31\.\.24 +([01]+)/)[0]); return armAt(w, adr(q)); },
    (q) => { const w = B(q.answer), [op, t, n, o] = grab(q.ask, /word of (\w+) (\w+), \[?(\w+), #(\d+)\]?\./); assert.equal(bit(w, 31, 22).toString(2), grab(q.show.code, /31\.\.22 +([01]+)/)[0]); assert.equal(op, grab(q.show.code, /^(\w+)/)[0]); assert.deepEqual([`${t[0]}${bit(w, 4, 0)}`, `x${bit(w, 9, 5)}`, String(imm12(w))], [t, n, o]); if (op !== 'add') assert.equal(bit(w, 31, 30), t[0] === 'x' ? 3n : 2n); return w; }],
  'arm-constants': [
    (q) => chain(q.show.code),
    (q) => { if (q.show) { const x = adr(q); assert.equal(chain(q.show.code.replace('#N', `#${q.answer}`)), x); return q.answer; } const x = adr(q), box = split(x, 8).reduce((o, b, i) => { o[Math.floor(i / 2)] = (o[Math.floor(i / 2)] ?? 0) + (i % 2 ? 256 * Number(b) : Number(b)); return o; }, []); return [box.filter(Boolean).length - 1, box[Number(grab(q.ask, /lsl #(\d+)/)[0]) / 16]]; },
    (q) => { const a = adr(q), [s, n] = grab(q.ask, /the number (-?)(0x\w+),/), p = a - a % 4096n + (s ? -1n : 1n) * B(n) * 4096n, o = q.ask.match(/adds #(0x\w+)/); return p + (o ? B(o[1]) : 0n); },
    (q) => { const [a, t] = hexes(q.ask); return [t / 4096n - a / 4096n, t % 4096n]; },
    (q) => { const w = adr(q); assert.equal(bit(w, 31, 23), /movk/.test(q.ask) ? 0b111100101n : 0b110100101n); return [bit(w, 4, 0), 16n * bit(w, 22, 21), bit(w, 20, 5)]; },
    (q) => { const w = hexes(q.ask)[1]; assert.equal(bit(w, 4, 0), B(grab(q.ask, /put in x(\d+)/)[0])); return armAt(w, adr(q)); },
    (q) => { const [[a, w], [, w2]] = [...q.show.code.matchAll(/^([0-9a-f]+): ([0-9a-f]{8})/gm)].map((m) => [B(`0x${m[1]}`), B(`0x${m[2]}`)]); assert.equal(bit(w, 4, 0), bit(w2, 9, 5)); return armAt(w, a) + imm12(w2); }],
  'dump-to-meaning': [
    (q) => sort([...mem(q).values()].map(Number)),
    (q) => { const m = mem(q), k = grab(q.ask, /address is (.*)\?/)[0], hit = [...m.keys()].filter((a) => a % 8n === 0n && isKind[k](at(m, a, 8).map(Number))); assert.equal(hit.length, 1, `${k} ${hit}`); return hit[0]; },
    (q) => { const m = mem(q), ks = [...m.keys()], end = ks.findIndex((a, i) => i && a !== ks[i - 1] + 1n), b = ks.slice(0, end).map((a) => Number(m.get(a))), c = cut(b), L = c.find((x) => x.op.startsWith('lea rdi, [rip')), K = c.find((x) => x.op === 'call'), t = ks[0] + B(L.from + L.n) + L.x.disp; assert.ok(m.get(t) > 96 && Number(m.get(t - 1n)) === 0); assert.equal(c.filter((x) => x.op === 'call').length, 1); return [t, ks[0] + B(K.from + K.n) + K.d]; },
    (q) => { let o = 0; const off = {}; for (const [, p, n] of q.show.code.matchAll(/^ +(?:struct S (\*)|int )(\w+);$/gm)) { const s = p ? 8 : 4; while (o % s) o++; off[o] = n; o += s; } const c = cut(seqs(q.ask)[0]), fault = hexes(q.ask)[0]; assert.equal(c.at(-1).x.disp, fault); const path = c.slice(0, -1).map((x) => off[Number(x.x.disp)]); return `s->${path.join('->')} was zero, and its ${off[Number(fault)]} was read`; },
    (q) => { const m = mem(q), a = adr(q), [w, w2, w3] = [0n, 4n, 8n].map((i) => word(m, a + i)); assert.equal(bit(w, 4, 0), 0n); assert.equal(bit(w2, 9, 0), 0n); return [armAt(w, a) + imm12(w2), armAt(w3, a + 8n)]; },
    (q) => { const m = mem(q), ks = [...m.keys()], end = ks.findIndex((a, i) => i && a !== ks[i - 1] + 1n), b = ks.slice(0, end).map((a) => Number(m.get(a))), c = cut(b).filter((x) => x.op === 'call'), hit = []; for (let i = end; i < ks.length; i += 8) { const v = le(at(m, ks[i], 8)); for (const x of c) if (v === ks[0] + B(x.from + x.n)) hit.push(v + x.d); } assert.equal(hit.length, 1); return hit[0]; },
    (q) => { const [stub, L] = hexes(q.ask), b = seqs(q.ask)[0], x = cut(b).at(-1); assert.ok(x.x.rip && x.x.reg === 4); const v = le(at(mem(q), stub + B(b.length) + x.x.disp, 8)) - L; return grab(q.show.code, new RegExp(`${v.toString(16).padStart(16, '0')} [TW] (\\w+)@@GLIBC`))[0]; },
    (q) => { const M = maps(q), pc = B(`0x${grab(q.show.code, /^pc +(\w+)/)[0]}`), lr = B(`0x${grab(q.show.code, /\nx30 (\w+)/)[0]}`), of = (a) => { const x = M.find((y) => a >= y.a && a < y.b); return [a - x.a + x.o, x.nm]; }, f = of(armAt(hexes(q.ask)[0], lr - 4n)); assert.equal(f[1], grab(q.ask, /offset in (\S+) did/)[0]); return [of(pc)[0], f[0]]; },
    (q) => { const c = cut(seqs(q.ask)[0]).map((x) => x.op); assert.equal(c.pop(), 'ret'); const i = q.ask.match(/rsi = (\d)/); return x86(c, { rdi: grab(q.ask, /rdi = (0x\w+)/).map(B)[0], ...(i ? { rsi: B(i[1]) } : {}) }, mem(q)).get('eax'); }],
};
