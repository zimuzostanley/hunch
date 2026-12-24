// Chapter 8, AArch64: the 32-bit words, their fields and targets, and how constants and addresses are built.
import { B, between, bits, bytesLE, dec, hb, hexq, int, list, low, many, num, nums, pick, range, raw, sample, shuffle, wrap } from './lib.js';
import { xxd } from './mem.js';
import { encode, wordBytes } from './a64.js';
import { AR, code } from './asm.js';

const w8 = (n) => low(n, 8), lib = (r) => 0x7f0000000000n + (between(r, 0x100000n, 0xfffffffn) << 12n) + 4n * B(int(r, 0x20, 0x3ff)), exe = (r) => 0x400000n + (B(int(r, 1, 0x7f)) << 12n) + 4n * B(int(r, 0x20, 0x3ff)), site = (r) => (r() < 0.65 ? exe : lib)(r);
const field = (n, lo, k) => Number((B(n) >> B(lo)) & ((1n << B(k)) - 1n)), signs = (d) => (d < 0 ? '−' : '+'), abs = (d) => Math.abs(Number(d)), go = (at, d) => `${low(at)} ${signs(d)} ${low(abs(d))} = ${low(at + B(d))}`;
const rx = (r) => int(r, 0, 28), A = (s, at) => encode(s, at);
/** Plain lines for the middle of a function. */
const LINE = [(r) => `mov x${rx(r)}, x${rx(r)}`, (r) => `add x${rx(r)}, x${rx(r)}, #${int(r, 1, 900)}`, (r) => `ldr x${rx(r)}, [x${rx(r)}, #${8 * int(r, 0, 60)}]`, (r) => `str w${rx(r)}, [sp, #${4 * int(r, 0, 60)}]`, (r) => `cmp w${rx(r)}, #${int(r, 0, 90)}`, (r) => `mov w${rx(r)}, #${int(r, 0, 4000)}`, (r) => `sub x${rx(r)}, x${rx(r)}, x${rx(r)}`, () => 'nop'];
export const plain = (r) => pick(r, LINE)(r);
const dumpOf = (ws, at) => xxd(ws.flatMap(wordBytes), { at });
const ADD = 'add xd, xn, #imm\nbits 31..22  1001000100\nbits 21..10  imm\nbits 9..5    n\nbits 4..0    d', SIZE = { x: 8, w: 4 };
const LDR = (load, s) => `${load ? 'ldr' : 'str'} ${s}t, [xn, #offset]\nbits 31..22  ${{ x1: '1111100101', x0: '1111100100', w1: '1011100101', w0: '1011100100' }[s + (load ? 1 : 0)]}\nbits 21..10  offset ÷ ${SIZE[s]}\nbits 9..5    n\nbits 4..0    t`;
const BR = (n) => (n === 'b.cond' ? 'b.cond\nbits 31..24  01010100\nbits 23..5   distance ÷ 4, signed\nbits 3..0    condition' : `${n} wt\nbits 31..24  ${n === 'cbz' ? '00110100' : '00110101'}\nbits 23..5   distance ÷ 4, signed\nbits 4..0    t`);
const low26 = (n) => `The low 26 bits are the distance in words: the last six digits, ${raw(n & 0xffffffn, 6)}, and the two bits above them.`;

export const armWords = { id: 'arm-words', lesson: '8.4', name: 'AArch64 instruction words', rungs: [
  [1200, 25, (r) => {
    const a = site(r), n = int(r, 9, 80), k = int(r, 3, n - 2), end = a + 4n * B(n);
    return nums(`An AArch64 function starts at ${low(a)} and its last instruction ends just before ${low(end)}. How many instructions does it have? And where is number ${k}, counting from 1?`, [['instructions', n], [`number ${k}`, a + 4n * B(k - 1), 16]], ['Every AArch64 instruction is 4 bytes long.', `${low(end)} − ${low(a)} = ${low(4 * n)} = ${4 * n} bytes, and ${4 * n} ÷ 4 = ${n}.`, `Number ${k} has ${k - 1} before it: ${low(a)} + ${low(4 * (k - 1))} = ${low(a + 4n * B(k - 1))}.`]);
  }],
  [1500, 45, (r) => {
    const [d, n] = [rx(r), rx(r)], i = int(r, 1, 4095), w = A(`add x${d}, x${n}, #${i}`);
    return { ...nums(`Which fields does the AArch64 word ${w8(w)} have? It is an add of a constant.`, [['d', d], ['n', n], ['imm', i]], [`In binary: \`${bits(w, 32).slice(0, 10)} ${bits(w, 32).slice(10, 22)} ${bits(w, 32).slice(22, 27)} ${bits(w, 32).slice(27)}\`.`, `The last five bits are ${d}, the five before them ${n}.`, `The next twelve are ${low(i, 3)} = ${i}.`, `So it is \`add x${d}, x${n}, #${i}\`.`]), ...code(ADD) };
  }],
  [1600, 35, (r) => {
    const at = site(r), n = int(r, 5, 9), i = int(r, 1, n - 1), d = (r() < 0.5 ? -1 : 1) * 4 * int(r, 0x20, 0x3fff), ws = range(n, (j) => (j === i ? A(`bl ${low(at + 4n * B(i) + B(d))}`, at + 4n * B(i)) : r() < 0.15 && j > i ? 0xd65f03c0n : A(plain(r)))), a = at + 4n * B(i);
    return { ...hexq('AArch64 code, little endian. A bl word begins with the bits `100101`. At which address is the bl?', a, ['`100101` and two more bits are the first byte of the word: 94, 95, 96 or 97.', 'The first byte of the word is the last one in memory, so look at the 4th byte of each group of 4.', `\`${hb(wordBytes(ws[i]))}\` is ${w8(ws[i])}, at ${low(a)}.`], { low: true }), ...code(dumpOf(ws, at)) };
  }],
  [1700, 55, (r) => {
    const load = r() < 0.6, s = r() < 0.55 ? 'x' : 'w', [t, n] = [rx(r), rx(r)], k = int(r, 1, 400), o = k * SIZE[s], w = A(`${load ? 'ldr' : 'str'} ${s}${t}, [x${n}, #${o}]`);
    return { ...nums(`Take the AArch64 word ${w8(w)} apart. What is the offset in bytes?`, [['t', t], ['n', n], ['offset', o]], [`In binary: \`${bits(w, 32).slice(0, 10)} ${bits(w, 32).slice(10, 22)} ${bits(w, 32).slice(22, 27)} ${bits(w, 32).slice(27)}\`.`, `t is ${t} and n is ${n}.`, `The twelve bits in the middle are ${low(k, 3)} = ${k}, and they count steps of ${SIZE[s]} bytes: ${k} × ${SIZE[s]} = ${o}.`, `So it is \`${load ? 'ldr' : 'str'} ${s}${t}, [x${n}, #${o}]\`.`]), ...code(LDR(load, s)) };
  }],
  [1750, 45, (r) => {
    const at = site(r), k = int(r, 4, pick(r, [0xff, 0xffff])), link = r() < 0.7, t = at + 4n * B(k), w = A(`${link ? 'bl' : 'b'} ${low(t)}`, at);
    return hexq(`AArch64: the word at ${low(at)} is ${w8(w)}, ${link ? 'a bl, with 94 to 97 in front' : 'a plain `b`, with 14 to 17 in front'}. Its low 26 bits are a signed distance in words. Where does it go?`, t, [`The distance is ${low(k)} words, or ${low(k)} × 4 = ${low(4 * k)} bytes.`, 'It counts from the branch itself, not from the next instruction as on x86-64.', go(at, 4 * k)], { low: true });
  }],
  [1850, 60, (r) => {
    const at = site(r), k = int(r, 4, pick(r, [0xff, 0xffff])), link = r() < 0.7, t = at - 4n * B(k), w = A(`${link ? 'bl' : 'b'} ${low(t)}`, at), f = w & 0x3ffffffn, mem = r() < 0.4; if (t < 0x10000n) return null;
    return hexq(`AArch64: ${mem ? `the 4 bytes at ${low(at)} are \`${hb(wordBytes(w))}\`` : `the word at ${low(at)} is ${w8(w)}`}, ${link ? 'a bl' : 'a plain `b`'}. Its low 26 bits are a signed distance in words. Where does it go?`, t, [...(mem ? [`Little endian, so the word is ${w8(w)}.`] : []), low26(w), `They make ${low(f)}. The top one of them is 1, so it is negative: ${low(f)} − 0x4000000 = −${low(k)}.`, `−${low(k)} words are −${low(4 * k)} bytes, counted from the branch itself.`, go(at, -4 * k)], { low: true });
  }],
  [1950, 65, (r) => {
    const at = site(r), k = int(r, 4, pick(r, [0xff, 0xffff])) * (r() < 0.6 ? -1 : 1), t = at + 4n * B(k), w = A(`bl ${low(t)}`, at); if (t < 0x10000n) return null;
    return hexq(`AArch64: write the word of a \`bl\` at ${low(at)} that calls ${low(t)}. It is \`100101\`, then a signed distance in words of 26 bits.`, w, [`${low(t)} − ${low(at)} = ${signs(k).replace('+', '')}${low(4 * abs(k))}, and ÷ 4 that is ${signs(k).replace('+', '')}${low(abs(k))} words.`, k < 0 ? `In 26 bits: 0x4000000 − ${low(-k)} = ${low(w & 0x3ffffffn)}.` : `In 26 bits: ${low(k, 7)}.`, `\`100101\` in front of 26 bits is 0x94000000. Together: ${w8(w)}`], { low: true, hint: 'the word, 8 hex digits' });
  }],
  [2050, 70, (r) => {
    const at = site(r), n = pick(r, ['b.cond', 'cbz', 'cbnz']), k = int(r, 2, 90) * (r() < 0.6 ? -1 : 1), t = at + 4n * B(k), cc = pick(r, ['eq', 'ne', 'lt', 'ge', 'hi', 'ls', 'gt', 'le']), reg = rx(r), w = A(n === 'b.cond' ? `b.${cc} ${low(t)}` : `${n} w${reg}, ${low(t)}`, at), f = field(w, 5, 19);
    return { ...hexq(`AArch64: the word at ${low(at)} is ${w8(w)}. Where does it go when it is taken?`, t, [`In binary: \`${bits(w, 32).slice(0, 8)} ${bits(w, 32).slice(8, 27)} ${bits(w, 32).slice(27)}\`.`, k < 0 ? `The 19 bits in the middle make ${low(f)}. The top one is 1, so take 0x80000 away: −${low(-k)}, or ${dec(k)} words.` : `The 19 bits in the middle make ${low(f)}, or ${k} words.`, `${dec(k)} × 4 = ${dec(4 * k)} bytes, counted from this instruction.`, go(at, 4 * k)], { low: true }), ...code(BR(n)) };
  }],
  [2100, 80, (r) => {
    const add = r() < 0.35, load = r() < 0.6, s = r() < 0.55 ? 'x' : 'w', [t, n] = [rx(r), rx(r)], k = int(r, 1, 300), o = add ? k : k * SIZE[s], line = add ? `add x${t}, x${n}, #${o}` : `${load ? 'ldr' : 'str'} ${s}${t}, [x${n}, #${o}]`, w = A(line), top = bits(w, 32).slice(0, 10);
    return { ...hexq(`Write the AArch64 word of \`${line}\`.`, w, [add ? `The constant ${o} is ${low(o, 3)}, in twelve bits.` : `The offset counts steps of ${SIZE[s]} bytes: ${o} ÷ ${SIZE[s]} = ${k} = ${low(k, 3)}, in twelve bits.`, `n is ${n}, or \`${bits(n, 5)}\`, and ${add ? 'd' : 't'} is ${t}, or \`${bits(t, 5)}\`.`, `Joined: \`${top} ${bits(k, 12)} ${bits(n, 5)} ${bits(t, 5)}\`.`, `In fours from the right: ${w8(w)}`], { low: true, hint: 'the word, 8 hex digits' }), ...code(add ? ADD : LDR(load, s)) };
  }],
] };

// ---------- Constants and addresses
const hw = (v, i) => (v >> B(16 * i)) & 0xffffn, part = (r) => between(r, 0x100, 0xffff), mov = (op, reg, v, i) => `${op} ${reg}, #${low(v)}${i ? `, lsl #${16 * i}` : ''}`;
const MOVE = 'bits 31..23  110100101 movz x\n             111100101 movk x\nbits 22..21  shift ÷ 16\nbits 20..5   imm\nbits 4..0    d', PAGE = 'adrp xd, page\nbit  31      1\nbits 30..29  lowest 2 bits of pages\nbits 28..24  10000\nbits 23..5   the other 19 bits of pages\nbits 4..0    d';
const pageOf = (a) => a >> 12n << 12n, split = (w) => { const b = bits(w, 32); return `\`${b[0]} ${b.slice(1, 3)} ${b.slice(3, 8)} ${b.slice(8, 27)} ${b.slice(27)}\``; };
const pagesSay = (at, n) => `Counted from this instruction's own page, ${low(pageOf(at))}: ${signs(n)} ${low(abs(n))} pages of 0x1000 make ${low(pageOf(at) + B(n) * 4096n)}.`;
export const armConstants = { id: 'arm-constants', lesson: '8.5', name: 'AArch64 constants and pages', rungs: [
  [1350, 35, (r) => {
    const n = int(r, 2, 4), order = shuffle(r, range(n)), again = n < 4 && r() < 0.3, d = rx(r), v = range(n, () => part(r)), L = order.map((i, j) => mov(j ? 'movk' : 'movz', `x${d}`, v[i], i)); let x = v.reduce((t, p, i) => t | p << B(16 * i), 0n); if (again) { const i = order[0], p = part(r); L.push(mov('movk', `x${d}`, p, i)); x = (x & ~(0xffffn << B(16 * i))) | p << B(16 * i); v[i] = p; }
    return { ...hexq(`${AR} What is \`x${d}\` at the end?`, x, ['Think of four boxes of four hex digits. movz fills one and clears the rest, movk fills one and keeps the rest.', `lsl #16 is the second box from the right, #32 the third and #48 the fourth.`, ...(again ? ['The last line fills the same box as the first one, so its value replaces it.'] : []), `From the left: ${[...v].reverse().map((p) => raw(p, 4)).join(' ')}, so ${low(x)}`], { low: true }), ...code(L.join('\n')) };
  }],
  [1450, 35, (r) => {
    const x = r() < 0.5 ? 0x7f0000000000n + between(r, 0x100000000n, 0xefffffffffn) : between(r, 1n << 50n, (1n << 64n) - 1n), n = x >> 48n ? 4 : 3, i = int(r, 1, n - 1), L = range(n, (j) => (j === i ? `${j ? 'movk' : 'movz'} x0, #N${j ? `, lsl #${16 * j}` : ''}` : mov(j ? 'movk' : 'movz', 'x0', hw(x, j), j))), p = hw(x, i); if (range(n).some((j) => !hw(x, j))) return null; if (r() < 0.4) return { ...hexq(`${AR} These lines should put ${low(x)} in x0. What must N be?`, p, [`lsl #${16 * i} is box number ${i} from the right, counting from 0.`, `Cut the constant into fours: ${raw(x, 4 * n).match(/..../g).join(' ')}. So N is ${low(p)}.`], { low: true }), ...code(L.join('\n')) };
    const zero = int(r, 1, 2), y = x & ~(0xffffn << B(16 * zero)); return nums(`${AR} You build ${low(y)} in x0 with one movz and as few movk as possible. How many movk are needed, and which constant goes with \`lsl #${16 * i === 16 * zero ? 0 : 16 * i}\`?`, [['movk', n - 2], ['constant', hw(y, i === zero ? 0 : i), 16]], [`In fours: ${raw(y, 4 * n).match(/..../g).join(' ')}.`, `movz clears the other boxes, so a box of 0000 needs no line. That leaves ${n - 1} boxes: one movz and ${n - 2} movk.`, `${i === zero ? 'lsl #0 is the box on the right' : `lsl #${16 * i} is box ${i} from the right, counting from 0`}: ${low(hw(y, i === zero ? 0 : i))}.`]);
  }],
  [1600, 40, (r) => {
    const at = site(r), n = int(r, 1, 0x3ff) * (r() < 0.3 ? -1 : 1), p = pageOf(at) + B(n) * 4096n, o = int(r, 8, 0xfff); if (p < 0x10000n) return null; const both = r() < 0.6;
    return hexq(`${AR} An adrp at ${low(at)} holds the number ${n < 0 ? '−' : ''}${low(abs(n))}, counted in pages of 0x1000 bytes. ${both ? `The next line adds #${low(o)}. Which address comes out?` : 'What does it put in its register?'}`, both ? p + B(o) : p, ['adrp first drops the last three digits of its own address.', pagesSay(at, n), ...(both ? [`Adding ${low(o)} gives ${low(p + B(o))}.`] : [])], { low: true });
  }],
  [1750, 50, (r) => {
    const at = site(r), n = int(r, 1, 0x1ff) * (r() < 0.35 ? -1 : 1), t = pageOf(at) + B(n) * 4096n + B(int(r, 8, 0xfff)); if (t < 0x10000n) return null;
    return nums(`${AR} At ${low(at)} begins the pair \`adrp x0, page\` and \`add x0, x0, #N\`, which must make ${low(t)}. How many pages of 0x1000 bytes does the adrp count, and what is N?`, [['pages', n], ['N', t & 0xfffn, 16]], [`Compare pages, not addresses: ${low(pageOf(t))} − ${low(pageOf(at))} = ${signs(n).replace('+', '')}${low(abs(n) * 4096)}.`, `Without the three zeros that is ${signs(n).replace('+', '')}${low(abs(n))}, or ${dec(n)} pages.`, `The add supplies the last three digits: ${low(t & 0xfffn)}.`]);
  }],
  [1900, 65, (r) => {
    const d = rx(r), i = int(r, 0, 3), v = part(r), k = r() < 0.55 && i, w = A(mov(k ? 'movk' : 'movz', `x${d}`, v, i));
    return { ...nums(`Take the AArch64 word ${w8(w)} apart. It is a ${k ? 'movk' : 'movz'}.`, [['d', d], ['shift', 16 * i], ['imm', v, 16]], [`In binary: \`${bits(w, 32).slice(0, 9)} ${bits(w, 32).slice(9, 11)} ${bits(w, 32).slice(11, 27)} ${bits(w, 32).slice(27)}\`.`, `The two bits make ${i}, so the shift is ${i} × 16 = ${16 * i}. The last five make ${d}.`, `The sixteen bits are ${low(v)}. In the word they sit one bit off the hex digits, so go through binary.`, `So it is \`${mov(k ? 'movk' : 'movz', `x${d}`, v, i)}\`.`]), ...code(MOVE) };
  }],
  [2050, 80, (r) => {
    const at = site(r), n = int(r, 1, 0x7f) * (r() < 0.3 ? -1 : 1), p = pageOf(at) + B(n) * 4096n, d = rx(r), w = A(`adrp x${d}, ${low(p)}`, at), hi = field(w, 5, 19), lo = field(w, 29, 2), im = hi * 4 + lo; if (p < 0x10000n) return null;
    return { ...hexq(`AArch64: the word at ${low(at)} is ${w8(w)}, an adrp. What does it put in \`x${d}\`?`, p, [`Cut up it is ${split(w)}.`, `The 19 bits make ${low(hi)} and the two bits ${lo}. Joined, ${low(hi)} × 4 + ${lo} = ${low(im)}${n < 0 ? `, and as a signed 21-bit number that is −${low(-n)}` : ''}.`, pagesSay(at, n)], { low: true }), ...code(PAGE) };
  }],
  [2200, 100, (r) => {
    const at = site(r), n = int(r, 1, 0x3f), p = pageOf(at) + B(n) * 4096n, d = rx(r), o = int(r, 1, 0x1ff) * 8, load = r() < 0.4, w = A(`adrp x${d}, ${low(p)}`, at), w2 = A(load ? `ldr x${d}, [x${d}, #${o}]` : `add x${d}, x${d}, #${o}`), hi = field(w, 5, 19), lo = field(w, 29, 2);
    return { ...hexq(`AArch64 words, as objdump prints them. ${load ? 'Which address does the ldr read?' : `What is \`x${d}\` after both?`}`, p + B(o), [`The adrp is ${split(w)}: ${low(hi)} × 4 + ${lo} = ${low(n)} pages.`, pagesSay(at, n), `Bits 21 to 10 of ${w8(w2)} are ${low(field(w2, 10, 12), 3)}${load ? `, in steps of 8 bytes: ${low(o)}` : ''}.`, `${low(p)} + ${low(o)} = ${low(p + B(o))}`], { low: true }), ...code(`${raw(at)}: ${raw(w, 8)}  adrp\n${raw(at + 4n)}: ${raw(w2, 8)}  ${load ? 'ldr x, 8-byte steps' : 'add x, constant'}\n\nadrp: bits 30..29 the lowest 2 bits of pages\n      bits 23..5  the other 19\n${load ? 'ldr' : 'add'}:  bits 21..10 the number`) };
  }],
] };
void list; void many; void num; void sample; void bytesLE; void wrap;
