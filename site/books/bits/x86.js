// x86-64 as text: read a line of Intel syntax, run it, turn it into bytes, and print it the way objdump and AT&T syntax do.
// Memory operands without "ptr" take their width from the register, as GNU as and NASM allow.
import { B, bytesLE, fromLE, low, raw, signed, wrap } from './lib.js';
export const R64 = ['rax', 'rcx', 'rdx', 'rbx', 'rsp', 'rbp', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];
export const R32 = ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi', ...[8, 9, 10, 11, 12, 13, 14, 15].map((i) => `r${i}d`)];
const R16 = R32.map((n, i) => (i < 8 ? n.slice(1) : `r${i}w`)), R8 = ['al', 'cl', 'dl', 'bl', 'spl', 'bpl', 'sil', 'dil', ...[8, 9, 10, 11, 12, 13, 14, 15].map((i) => `r${i}b`)], HI = ['ah', 'ch', 'dh', 'bh'];
/** name -> { i: number, w: bits, hi: true for ah ch dh bh } */
export const REG = Object.fromEntries([...[[R64, 64], [R32, 32], [R16, 16], [R8, 8]].flatMap(([a, w]) => a.map((n, i) => [n, { i, w, n }])), ...HI.map((n, i) => [n, { i, w: 8, hi: true, n }])]);
/** The w-bit name of register i. */
export const reg = (i, w) => ({ 64: R64, 32: R32, 16: R16, 8: R8 }[w][i]);
const PTR = { byte: 8, word: 16, dword: 32, qword: 64, xmmword: 128 }, KW = { 8: 'BYTE', 16: 'WORD', 32: 'DWORD', 64: 'QWORD', 128: 'XMMWORD' };
const operand = (s) => {
  s = s.trim(); if (REG[s]) return { t: 'r', ...REG[s] }; if (/^xmm\d/.test(s)) return { t: 'x', n: s, i: Number(s.slice(3)), w: 128 };
  if (s.includes('fs:')) { const m = s.match(/^(?:(\w+) ptr )?fs:(0x[\da-f]+)$/); return { t: 'm', seg: true, w: PTR[m[1]] ?? 0, base: null, idx: null, scale: 1, disp: Number(m[2]) }; }
  const m = s.match(/^(?:(\w+) ptr )?\[(.*)\]$/); if (m) { const o = { t: 'm', w: PTR[m[1]] ?? 0, base: null, idx: null, scale: 1, disp: 0 }; for (const [, sg, p] of m[2].replace(/\s/g, '').matchAll(/([+-]?)([^+-]+)/g)) { const q = p.match(/^(\w+)\*(\d)$/); if (q) { o.idx = q[1]; o.scale = Number(q[2]); } else if (REG[p] || p === 'rip') { if (o.base) o.idx = p; else o.base = p; } else o.disp += (sg === '-' ? -1 : 1) * Number(p); } return o; }
  return /^-?(0x[\da-f]+|\d+)$/.test(s) ? { t: 'i', v: s[0] === '-' ? -B(s.slice(1)) : B(s) } : { t: 'l', v: s };
};
/** Remembers what parse made of a line: the same few lines are run many times over. */
export const once = (f) => { const seen = new Map(); return (line) => { let v = seen.get(line); if (!v) { v = f(line); if (seen.size > 4000) seen.clear(); seen.set(line, v); } return v; }; };
/** How many bits of memory an SSE instruction touches, or undefined. */
const sse = (op) => (/^(mov(ups|aps|dqu|apd)|pxor|xorps)$/.test(op) ? 128 : /^(movsd|(add|sub|mul|div|max|min|sqrt|comi|ucomi)sd|cvtt?sd2s[is])$/.test(op) ? 64 : /^(movss|(add|sub|mul|div|max|min|sqrt|comi|ucomi)ss|cvtt?ss2s[id])$/.test(op) ? 32 : undefined);
export const parse = once((line) => { const m = line.trim().replace(/^notrack /, '').match(/^(\S+)\s*(.*)$/), ops = m[2] ? m[2].split(',').map(operand) : [], w = sse(m[1]) ?? ops.find((o) => o.t === 'r')?.w; for (const o of ops) if (o.t === 'm' && !o.w) o.w = w ?? 64; return { op: m[1], ops }; });

// ---------- Running
export const COND = { o: 0, no: 1, b: 2, c: 2, nae: 2, ae: 3, nb: 3, nc: 3, e: 4, z: 4, ne: 5, nz: 5, be: 6, na: 6, a: 7, nbe: 7, s: 8, ns: 9, p: 10, np: 11, l: 12, nge: 12, ge: 13, nl: 13, le: 14, ng: 14, g: 15, nle: 15 };
export const holds = (cc, f) => { const k = COND[cc], v = [f.o, f.c, f.z, f.c || f.z, f.s, f.p, f.s !== f.o, f.z || f.s !== f.o][k >> 1]; return Boolean(v) !== Boolean(k & 1); };
export const memory = (init = []) => { const m = new Map(init); return { m, get: (a, k) => fromLE(Array.from({ length: k }, (_, i) => { const x = m.get(B(a) + B(i)); if (x === undefined) throw new Error(`nothing at ${low(B(a) + B(i))}`); return x; })), put: (a, v, k) => bytesLE(v, k).forEach((x, i) => m.set(B(a) + B(i), x)) }; };
/** Bits of a double or float, and back. */
const FV = new DataView(new ArrayBuffer(8));
export const d2b = (x) => { FV.setFloat64(0, x); return FV.getBigUint64(0); }, b2d = (b) => { FV.setBigUint64(0, wrap(b, 64)); return FV.getFloat64(0); }, f2b = (x) => { FV.setFloat32(0, x); return B(FV.getUint32(0)); }, b2f = (b) => { FV.setUint32(0, Number(wrap(b, 32))); return FV.getFloat32(0); };
const FOP = { add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b, div: (a, b) => a / b, max: (a, b) => (a > b ? a : b), min: (a, b) => (a < b ? a : b), sqrt: (a, b) => Math.sqrt(b) };
export const ea = (o, R) => wrap((o.seg ? R.fs ?? 0n : 0n) + (o.base ? R[REG[o.base].i] : 0n) + (o.idx ? R[REG[o.idx].i] * B(o.scale) : 0n) + B(o.disp), 64);
export const readReg = (R, n) => { const x = REG[n]; return x.hi ? (R[x.i] >> 8n) & 255n : wrap(R[x.i], x.w); };
export const writeReg = (R, n, v) => { const x = REG[n], i = x.i; if (x.w >= 32) R[i] = wrap(v, x.w); else if (x.hi) R[i] = (R[i] & ~0xff00n) | (wrap(v, 8) << 8n); else R[i] = ((R[i] >> B(x.w)) << B(x.w)) | wrap(v, x.w); };
const parity = (v) => { let n = 0; for (let i = 0n; i < 8n; i++) n += Number((v >> i) & 1n); return n % 2 === 0; };
/** Runs lines until ret or the end. "name:" is a label. addrs gives each line's address, for call and ret. log is told about every step. */
export function run(lines, { regs = {}, mem = memory(), addrs, log, max = 400, fs = 0n } = {}) {
  const R = Array(16).fill(0n), XM = Array(16).fill(0n), f = { z: false, s: false, c: false, o: false, p: false }; R.fs = B(fs); R.X = XM; for (const [n, v] of Object.entries(regs)) if (n.startsWith('xmm')) XM[Number(n.slice(3))] = B(v); else writeReg(R, n, B(v));
  const at = (l) => { const i = addrs && /^0x/.test(l) ? addrs.indexOf(B(l)) : lines.indexOf(`${l}:`); if (i < 0) throw new Error(`no ${l}`); return i; };
  const wide = (a, k, v) => { if (v === undefined) return mem.get(a, 8) | (k > 8 ? mem.get(a + 8n, 8) << 64n : 0n); mem.put(a, wrap(v, 64), 8); mem.put(a + 8n, v >> 64n, 8); return v; };
  const get = (o, w = o.w) => (o.t === 'r' ? readReg(R, o.n) : o.t === 'i' ? wrap(o.v, w) : o.t === 'x' ? wrap(XM[o.i], w) : w > 64 ? wide(ea(o, R), 16) : mem.get(ea(o, R), w / 8)), set = (o, v) => (o.t === 'r' ? writeReg(R, o.n, v) : o.t === 'x' ? XM[o.i] = wrap(v, 128) : o.w > 64 ? wide(ea(o, R), 16, v) : mem.put(ea(o, R), v, o.w / 8));
  const res = (v, w) => { const x = wrap(v, w); f.z = x === 0n; f.s = signed(x, w) < 0n; f.p = parity(x); return x; };
  const plus = (a, b, w) => { f.c = a + b >> B(w) > 0n; const t = signed(a, w) + signed(b, w); f.o = t !== signed(t, w); return res(a + b, w); }, minus = (a, b, w) => { f.c = a < b; const t = signed(a, w) - signed(b, w); f.o = t !== signed(t, w); return res(a - b, w); }, logic = (v, w) => { f.c = f.o = false; return res(v, w); };
  const push = (v) => { R[4] -= 8n; mem.put(R[4], v, 8); }, pop = () => { const v = mem.get(R[4], 8); R[4] += 8n; return v; };
  /** SSE: the low 32 or 64 bits hold the number, and the rest of a register is kept or cleared as the manual says. */
  const floats = (op, sw, a, b, wr) => {
    const out = sw === 64 ? d2b : f2b, inn = sw === 64 ? b2d : b2f, keep = (v) => (XM[a.i] >> B(sw)) << B(sw) | v, m = op.match(/^(add|sub|mul|div|max|min|sqrt)s[sd]$/);
    if (sw === 128) wr(a, /xor/.test(op) ? get(a) ^ get(b) : get(b)); else if (/^movs[sd]$/.test(op)) wr(a, a.t === 'm' || b.t === 'm' ? get(b, sw) : keep(get(b, sw))); else if (m) wr(a, keep(out(FOP[m[1]](inn(get(a, sw)), inn(get(b, sw))))));
    else if (op.startsWith('cvtsi2')) wr(a, keep(out(Number(signed(get(b), b.w))))); else if (/2si$/.test(op)) { const x = inn(get(b, sw)), y = op.startsWith('cvtt') ? Math.trunc(x) : Math.round(x), L = 2 ** (a.w - 1); wr(a, y >= -L && y < L ? B(y) : 1n << B(a.w - 1)); } else if (op === 'cvtss2sd') wr(a, (XM[a.i] >> 64n) << 64n | d2b(b2f(get(b, 32)))); else if (op === 'cvtsd2ss') wr(a, (XM[a.i] >> 32n) << 32n | f2b(b2d(get(b, 64))));
    else { const x = inn(get(a, sw)), y = inn(get(b, sw)), u = x !== x || y !== y; f.o = f.s = false; f.z = u || x === y; f.p = u; f.c = u || x < y; }
  };
  const divide = (w, v, neg) => { const [lo, hi] = w === 64 ? ['rax', 'rdx'] : ['eax', 'edx'], W = B(w), d = neg ? signed(v, w) : v, n = readReg(R, hi) << W | readReg(R, lo), t = neg ? signed(n, 2 * w) : n; if (!d) throw new Error('division by 0'); const q = t / d; if (neg ? q !== signed(q, w) : q >> W) throw new Error('the quotient does not fit'); writeReg(R, lo, q); writeReg(R, hi, t % d); };
  const far = (o) => { const v = get(o), i = addrs.indexOf(v); if (i < 0) throw new Error(`no line at ${low(v)}`); return i; };
  let pc = 0, n = 0;
  while (pc < lines.length) {
    const line = lines[pc]; if (line.endsWith(':')) { pc++; continue; } if (++n > max) throw new Error('too long'); const { op, ops: [a, b, c] } = parse(line), w = a?.w; let next = pc + 1, dst = null, taken, stop = false;
    const cc = op.match(/^(j|set|cmov)(\w+)$/), wr = (o, v) => { dst = o; set(o, v); };
    const sw = sse(op) ?? (/^cvtsi2s[sd]$/.test(op) ? (op.endsWith('d') ? 64 : 32) : 0);
    if (sw) floats(op, sw, a, b, wr); else if (op === 'mov' || op === 'movabs') wr(a, get(b, w)); else if (op === 'lea') wr(a, ea(b, R)); else if (op === 'movzx') wr(a, get(b)); else if (op === 'movsx' || op === 'movsxd') wr(a, signed(get(b), b.w));
    else if (op === 'add') wr(a, plus(get(a), get(b, w), w)); else if (op === 'sub') wr(a, minus(get(a), get(b, w), w)); else if (op === 'cmp') minus(get(a), get(b, w), w); else if (op === 'and') wr(a, logic(get(a) & get(b, w), w)); else if (op === 'test') logic(get(a) & get(b, w), w); else if (op === 'or') wr(a, logic(get(a) | get(b, w), w)); else if (op === 'xor') wr(a, logic(get(a) ^ get(b, w), w));
    else if (op === 'inc') { const k = f.c, v = plus(get(a), 1n, w); f.c = k; wr(a, v); } else if (op === 'dec') { const k = f.c, v = minus(get(a), 1n, w); f.c = k; wr(a, v); } else if (op === 'not') wr(a, ~get(a)); else if (op === 'neg') wr(a, minus(0n, get(a), w));
    else if (op === 'imul') { const v = c ? signed(get(b), w) * signed(get(c, w), w) : signed(get(a), w) * signed(get(b, w), w); f.c = f.o = v !== signed(v, w); wr(a, v); }
    else if (/^(shl|shr|sar|rol|ror)$/.test(op)) { const k = B(b ? get(b, 8) : 1n) & (w === 64 ? 63n : 31n), x = get(a), W = B(w); if (k) { if (op === 'shl') { f.c = Boolean((x << k) >> W & 1n); wr(a, res(x << k, w)); } else if (op === 'shr') { f.c = Boolean(x >> (k - 1n) & 1n); wr(a, res(x >> k, w)); } else if (op === 'sar') { f.c = Boolean(x >> (k - 1n) & 1n); wr(a, res(signed(x, w) >> k, w)); } else { const q = (op === 'rol' ? k : W - k) % W; wr(a, (x << q) | (x >> (W - q))); } f.o = false; } else dst = a; }
    else if (op === 'cdqe') { writeReg(R, 'rax', signed(R[0], 32)); dst = REG.rax; } else if (op === 'cdq') { writeReg(R, 'edx', signed(R[0], 32) >> 31n); dst = REG.edx; }
    else if (op === 'cqo') { writeReg(R, 'rdx', signed(R[0], 64) >> 63n); dst = REG.rdx; } else if (op === 'idiv' || op === 'div') { divide(w, get(a), op === 'idiv'); dst = w === 64 ? REG.rax : REG.eax; }
    else if (op === 'adc') { const c0 = f.c ? 1n : 0n, x = get(a), y = get(b, w), v = plus(x, y + c0, w); f.c = (x + y + c0) >> B(w) > 0n; wr(a, v); }
    else if (op === 'rep') { const k = { b: 1, w: 2, d: 4, q: 8 }[a.v.at(-1)], K = B(k); for (; R[1]; R[1]--) { mem.put(R[7], a.v.startsWith('stos') ? wrap(R[0], 8 * k) : mem.get(R[6], k), k); R[7] += K; if (a.v.startsWith('movs')) R[6] += K; } dst = REG.rdi; }
    else if ((op === 'jmp' || op === 'call') && (a.t === 'r' || a.t === 'm')) { if (op === 'call') { push(addrs[pc + 1]); dst = REG.rsp; } next = far(a); taken = true; }
    else if (op === 'push') { push(a.t === 'i' ? wrap(a.v, 64) : get(a, 64)); dst = REG.rsp; } else if (op === 'pop') wr(a, pop()); else if (op === 'leave') { R[4] = R[5]; R[5] = pop(); dst = REG.rsp; }
    else if (op === 'call') { push(addrs[pc + 1]); next = at(a.v ? (a.t === 'i' ? low(a.v) : a.v) : ''); dst = REG.rsp; } else if (op === 'ret') { if (!addrs) stop = true; else { const t = pop(), i = addrs.indexOf(t); dst = REG.rsp; if (i < 0) stop = true; else next = i; } }
    else if (op === 'jmp') { next = at(a.t === 'i' ? low(a.v) : a.v); taken = true; } else if (cc && cc[1] === 'j') { taken = holds(cc[2], f); if (taken) next = at(a.t === 'i' ? low(a.v) : a.v); } else if (cc && cc[1] === 'set') wr(a, holds(cc[2], f) ? 1n : 0n); else if (cc) { if (holds(cc[2], f)) wr(a, get(b, w)); else if (w === 32) writeReg(R, a.n, get(a)); dst = a; }
    else if (op !== 'nop' && op !== 'endbr64') throw new Error(`cannot run ${line}`);
    log?.({ line, pc, R, f, taken, dst, value: dst ? (dst.t === 'm' ? { at: ea(dst, R), v: get(dst) } : { v: dst.t === 'x' ? XM[dst.i] : readReg(R, dst.n) }) : null }); if (stop) break; pc = next;
  }
  return { R, f, mem, n, get: (name) => (name.startsWith('xmm') ? XM[Number(name.slice(3))] : readReg(R, name)) };
}

// ---------- Bytes
const ALU = { add: 0, or: 1, adc: 2, sbb: 3, and: 4, sub: 5, xor: 6, cmp: 7 }, SH = { rol: 0, ror: 1, shl: 4, shr: 5, sar: 7 }, UN = { not: 2, neg: 3, mul: 4, div: 6, idiv: 7 }, fits8 = (v) => v >= -128n && v <= 127n;
/** Fillers of 2 to 11 bytes, written "nop 5" here: the bytes and what objdump prints. */
const NOPS = { 1: ['90', 'nop'], 2: ['66 90', 'xchg ax,ax'], 3: ['0f 1f 00', 'nop DWORD PTR [rax]'], 4: ['0f 1f 40 00', 'nop DWORD PTR [rax+0x0]'], 5: ['0f 1f 44 00 00', 'nop DWORD PTR [rax+rax*1+0x0]'], 6: ['66 0f 1f 44 00 00', 'nop WORD PTR [rax+rax*1+0x0]'], 7: ['0f 1f 80 00 00 00 00', 'nop DWORD PTR [rax+0x0]'], 8: ['0f 1f 84 00 00 00 00 00', 'nop DWORD PTR [rax+rax*1+0x0]'], 9: ['66 0f 1f 84 00 00 00 00 00', 'nop WORD PTR [rax+rax*1+0x0]'], 10: ['66 2e 0f 1f 84 00 00 00 00 00', 'cs nop WORD PTR [rax+rax*1+0x0]'], 11: ['66 66 2e 0f 1f 84 00 00 00 00 00', 'data16 cs nop WORD PTR [rax+rax*1+0x0]'] };
const REP = { stosb: [[0xf3, 0xaa], 'rep stos BYTE PTR es:[rdi],al'], stosd: [[0xf3, 0xab], 'rep stos DWORD PTR es:[rdi],eax'], stosq: [[0xf3, 0x48, 0xab], 'rep stos QWORD PTR es:[rdi],rax'], movsb: [[0xf3, 0xa4], 'rep movs BYTE PTR es:[rdi],BYTE PTR ds:[rsi]'], movsd: [[0xf3, 0xa5], 'rep movs DWORD PTR es:[rdi],DWORD PTR ds:[rsi]'], movsq: [[0xf3, 0x48, 0xa5], 'rep movs QWORD PTR es:[rdi],QWORD PTR ds:[rsi]'] };
/** SSE: [prefix, opcode, opcode when the target is memory]. */
const SSE = { movss: [0xf3, 0x10, 0x11], movsd: [0xf2, 0x10, 0x11], movups: [0, 0x10, 0x11], movaps: [0, 0x28, 0x29], movapd: [0x66, 0x28, 0x29], movdqu: [0xf3, 0x6f, 0x7f], pxor: [0x66, 0xef], xorps: [0, 0x57], cvtsi2sd: [0xf2, 0x2a], cvtsi2ss: [0xf3, 0x2a], cvttsd2si: [0xf2, 0x2c], cvttss2si: [0xf3, 0x2c], cvtsd2si: [0xf2, 0x2d], cvtss2sd: [0xf3, 0x5a], cvtsd2ss: [0xf2, 0x5a], comisd: [0x66, 0x2f], comiss: [0, 0x2f], ucomisd: [0x66, 0x2e], ucomiss: [0, 0x2e], ...Object.fromEntries([['add', 0x58], ['mul', 0x59], ['sub', 0x5c], ['min', 0x5d], ['div', 0x5e], ['max', 0x5f], ['sqrt', 0x51]].flatMap(([n, o]) => [[`${n}sd`, [0xf2, o]], [`${n}ss`, [0xf3, o]]])) };
const hexBytes = (s) => s.split(' ').map((x) => parseInt(x, 16));
/** The bytes of one line, as GNU as writes them. at is its address, for jumps and calls written with a target address. */
export function encode(line, at = 0n) {
  const { op, ops: [a, b, c] } = parse(line), w = a?.w, W = w === 64;
  const make = (code, rg, rm, { wide = W, imm = [], op16 = w === 16, pre = 0 } = {}) => {
    const r = typeof rg === 'number' ? rg : rg.hi ? rg.i + 4 : rg.i; let X = 0, Bx = 0, body; const rex8 = [rg, rm].some((o) => o?.t === 'r' && o.w === 8 && !o.hi && o.i > 3 && o.i < 8);
    if (rm.t !== 'm') { const i = rm.hi ? rm.i + 4 : rm.i; Bx = i >> 3; body = [0xc0 | (r & 7) << 3 | (i & 7)]; } else { const d = rm.disp, bi = rm.base && rm.base !== 'rip' ? REG[rm.base].i : -1, xi = rm.idx ? REG[rm.idx].i : -1; const d4 = bytesLE(wrap(d, 32), 4); if (rm.base === 'rip') body = [(r & 7) << 3 | 5, ...d4]; else { const mod = bi < 0 ? 0 : d === 0 && (bi & 7) !== 5 ? 0 : fits8(B(d)) ? 1 : 2, sib = xi >= 0 || bi < 0 || (bi & 7) === 4; Bx = bi < 0 ? 0 : bi >> 3; X = xi < 0 ? 0 : xi >> 3; body = [mod << 6 | (r & 7) << 3 | (sib ? 4 : bi & 7)]; if (sib) body.push(Math.log2(rm.scale) << 6 | (xi < 0 ? 4 : xi & 7) << 3 | (bi < 0 ? 5 : bi & 7)); body.push(...(bi < 0 ? d4 : mod === 1 ? [d & 255] : mod === 2 ? d4 : [])); } }
    const rex = (wide ? 8 : 0) | (r > 7 ? 4 : 0) | X << 1 | Bx; return [...(rm.seg ? [0x64] : []), ...(pre ? [pre] : []), ...(op16 ? [0x66] : []), ...(rex || rex8 ? [0x40 | rex] : []), ...code, ...body, ...imm];
  };
  const imm = (v, k) => bytesLE(wrap(v, 64), k), iw = w === 16 ? 2 : 4, plain = { ret: [0xc3], leave: [0xc9], nop: [0x90], int3: [0xcc], syscall: [0x0f, 5], endbr64: [0xf3, 0x0f, 0x1e, 0xfa], cdqe: [0x48, 0x98], cdq: [0x99], cqo: [0x48, 0x99], hlt: [0xf4] }[op]; if (op === 'nop' && a) return hexBytes(NOPS[Number(a.v)][0]); if (plain) return plain;
  if (op === 'rep') return REP[a.v][0]; if (op in SSE) { const [pre, o1, o2] = SSE[op], store = a.t === 'm'; return make([0x0f, store ? o2 : o1], store ? b : a, store ? a : b, { pre, wide: a.t !== 'm' && (a.t === 'r' ? a.w === 64 : b.t === 'r' || op.startsWith('cvtsi') ? b.w === 64 : false), op16: false }); }
  const short = (o, code) => [...(o.w === 16 ? [0x66] : []), ...(o.w === 64 && code >= 0xb8 && code < 0xc0 ? [0x48 | o.i >> 3] : o.i > 7 ? [0x41] : []), code + (o.i & 7)];
  if (op === 'push') return a.t === 'i' ? (fits8(a.v) ? [0x6a, ...imm(a.v, 1)] : [0x68, ...imm(a.v, 4)]) : a.t === 'm' ? make([0xff], 6, a, { wide: false }) : short({ ...a, w: 0 }, 0x50); if (op === 'pop') return short({ ...a, w: 0 }, 0x58);
  if (op === 'call' && (a.t === 'r' || a.t === 'm')) return make([0xff], 2, a, { wide: false }); if (op === 'jmp' && (a.t === 'r' || a.t === 'm')) return [...(line.startsWith('notrack') ? [0x3e] : []), ...make([0xff], 4, a, { wide: false })];
  if (op === 'call') return [0xe8, ...imm(a.v - B(at) - 5n, 4)]; if (op === 'jmp') { const d = a.v - B(at) - 2n; return fits8(d) ? [0xeb, ...imm(d, 1)] : [0xe9, ...imm(d - 3n, 4)]; }
  const cc = op.match(/^(j|set|cmov)(\w+)$/); if (cc && cc[2] in COND) { const k = COND[cc[2]]; if (cc[1] === 'j') { const d = a.v - B(at) - 2n; return fits8(d) ? [0x70 | k, ...imm(d, 1)] : [0x0f, 0x80 | k, ...imm(d - 4n, 4)]; } return cc[1] === 'set' ? make([0x0f, 0x90 | k], 0, a) : make([0x0f, 0x40 | k], a, b); }
  const lo = w === 8 ? 0 : 1;
  if (op === 'mov' || op === 'movabs') { if (b.t === 'i') { if (a.t === 'm') return make([0xc6 | lo], 0, a, { imm: imm(b.v, w === 8 ? 1 : iw) }); if (w === 8) return [...(a.i > 7 ? [0x41] : a.i > 3 && !a.hi ? [0x40] : []), 0xb0 + ((a.hi ? a.i + 4 : a.i) & 7), ...imm(b.v, 1)]; if (W && b.v === signed(b.v, 32)) return make([0xc7], 0, a, { imm: imm(b.v, 4) }); return [...short(a, 0xb8), ...imm(b.v, w / 8)]; } return b.t === 'm' ? make([0x8a | lo], a, b) : make([0x88 | lo], b, a); }
  if (op in ALU) { const n = ALU[op] * 8; if (b.t === 'i') { if (w === 8) return a.n === 'al' ? [n + 4, ...imm(b.v, 1)] : make([0x80], ALU[op], a, { imm: imm(b.v, 1) }); if (fits8(b.v)) return make([0x83], ALU[op], a, { imm: imm(b.v, 1) }); return a.t === 'r' && a.i === 0 ? [...(w === 16 ? [0x66] : W ? [0x48] : []), n + 5, ...imm(b.v, iw)] : make([0x81], ALU[op], a, { imm: imm(b.v, iw) }); } return b.t === 'm' ? make([n + 2 | lo], a, b) : make([n | lo], b, a); }
  if (op === 'test') { if (b.t !== 'i') return make([0x84 | lo], b, a); if (a.t === 'r' && a.i === 0 && !a.hi) return [...(w === 16 ? [0x66] : W ? [0x48] : []), 0xa8 | lo, ...imm(b.v, w === 8 ? 1 : iw)]; return make([0xf6 | lo], 0, a, { imm: imm(b.v, w === 8 ? 1 : iw) }); }
  if (op === 'lea') return make([0x8d], a, b); if (op === 'movzx') return make([0x0f, b.w === 8 ? 0xb6 : 0xb7], a, b); if (op === 'movsx') return make([0x0f, b.w === 8 ? 0xbe : 0xbf], a, b); if (op === 'movsxd') return make([0x63], a, b);
  if (op === 'imul') return c ? make([fits8(c.v) ? 0x6b : 0x69], a, b, { imm: imm(c.v, fits8(c.v) ? 1 : iw) }) : make([0x0f, 0xaf], a, b);
  if (op in SH) return b.t === 'r' ? make([0xd2 | lo], SH[op], a) : b.v === 1n ? make([0xd0 | lo], SH[op], a) : make([0xc0 | lo], SH[op], a, { imm: imm(b.v, 1) });
  if (op in UN) return make([0xf6 | lo], UN[op], a); if (op === 'inc' || op === 'dec') return make([0xfe | lo], op === 'inc' ? 0 : 1, a);
  throw new Error(`cannot encode ${line}`);
}

// ---------- Printing
const sgn = (d) => (d < 0 ? `-${low(-d)}` : `+${low(d)}`);
const memText = (o, lea) => (o.seg ? `${KW[o.w]} PTR fs:${low(o.disp)}` : brackets(o, lea)), brackets = (o, lea) => `${lea ? '' : `${KW[o.w]} PTR `}[${o.base ?? ''}${o.idx ? `${o.base ? '+' : ''}${o.idx}*${o.scale}` : ''}${o.disp || !o.base ? sgn(o.disp) : ['rip', 'rbp', 'r13'].includes(o.base) ? '+0x0' : ''}]`;
/** What objdump -d -M intel prints after the bytes, with single spaces. Targets are bare hex, without the <name>. */
export const objdump = (line) => { const { op, ops } = parse(line), w = ops.find((o) => o.t !== 'i' && o.t !== 'l')?.w ?? 64; if (!ops.length) return op; if (op === 'nop') return NOPS[Number(ops[0].v)][1]; if (op === 'rep') return REP[ops[0].v][1]; if (line.startsWith('notrack')) return `notrack ${objdump(line.slice(8))}`; const t = ops.map((o) => (o.t === 'r' || o.t === 'x' ? o.n : o.t === 'm' ? memText(o, op === 'lea') : /^(j|call)/.test(op) ? raw(o.v) : /^(shl|shr|sar|rol|ror)$/.test(op) && o.v === 1n ? '1' : low(wrap(o.v, /^(shl|shr|sar|rol|ror)$/.test(op) ? 8 : w)))).join(','); const big = op === 'mov' && ops[1].t === 'i' && w === 64 && ops[1].v !== signed(ops[1].v, 32); return `${big ? 'movabs' : op} ${t}`; };
/** The same instruction in AT&T syntax. */
export const att = (line) => { const { op, ops } = parse(line), S = { 8: 'b', 16: 'w', 32: 'l', 64: 'q' }, w = ops.find((o) => o.t !== 'i')?.w; const mem = (o) => `${o.disp ? (o.disp < 0 ? `-${low(-o.disp)}` : low(o.disp)) : ''}(${o.base ? `%${o.base}` : ''}${o.idx ? `,%${o.idx},${o.scale}` : ''})`, t = ops.map((o) => (o.t === 'r' ? `%${o.n}` : o.t === 'm' ? mem(o) : `$${o.v < 0n ? `-${low(-o.v)}` : low(o.v)}`)).reverse().join(', '); if (op === 'movzx' || op === 'movsx') return `mov${op[3]}${S[ops[1].w]}${S[ops[0].w]} ${t}`; if (op === 'movsxd') return `movslq ${t}`; return `${op}${S[w]} ${t}`; };
/** What plain objdump -d prints: AT&T syntax, with single spaces. A size letter appears only when no register gives the width. */
export const objdumpAtt = (line) => { const { op, ops } = parse(line), S = { 8: 'b', 16: 'w', 32: 'l', 64: 'q' }; if (!ops.length) return { cdq: 'cltd', cdqe: 'cltq', cqo: 'cqto' }[op] ?? op; if (/^j|^call/.test(op) && ops[0].t === 'i') return `${op} ${raw(ops[0].v)}`; const w = ops.find((o) => o.t !== 'i')?.w, mem = (o) => `${o.disp || !o.base ? (o.disp < 0 ? `-${low(-o.disp)}` : low(o.disp)) : ['rbp', 'r13'].includes(o.base) ? '0x0' : ''}(${o.base ? `%${o.base}` : ''}${o.idx ? `,%${o.idx},${o.scale}` : ''})`, sh = /^(shl|shr|sar|rol|ror)$/.test(op), t = ops.map((o) => (o.t === 'm' ? mem(o) : o.t === 'i' ? (sh && o.v === 1n ? '$1' : `$${low(wrap(o.v, sh ? 8 : w))}`) : `%${o.n}`)).reverse().join(','); if (op === 'movzx' || op === 'movsx') return `mov${op[3]}${S[ops[1].w]}${S[ops[0].w]} ${t}`; if (op === 'movsxd') return `movslq ${t}`; return `${op}${ops.some((o) => o.t === 'r') && !(sh && ops[0].t === 'm') ? '' : S[w]} ${t}`; };
/** Lines with addresses and bytes: [{ at, line, bytes, text }]. Labels "name:" become addresses in the jumps that name them. */
export function listing(lines, base) {
  const size = lines.map((l) => (l.endsWith(':') ? 0 : 2)); let at; for (let k = 0; k < 8; k++) { at = []; let a = B(base); lines.forEach((l, i) => { at.push(a); a += B(size[i]); }); lines.forEach((l, i) => { if (!l.endsWith(':')) size[i] = encode(fix(l, lines, at), at[i]).length; }); }
  return lines.map((l, i) => ({ at: at[i], l })).filter(({ l }) => !l.endsWith(':')).map(({ at: a, l }) => { const line = fix(l, lines, at), bytes = encode(line, a); return { at: a, line, bytes, text: objdump(line) }; });
}
const fix = (l, lines, at) => l.replace(/^(j\w+|call) ([a-z_]\w*)$/, (m, op, n) => (REG[n] ? m : `${op} ${low(at[lines.indexOf(`${n}:`)])}`));
