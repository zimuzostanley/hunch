// The few instructions a linker patches, as words and bytes. Compared with GNU as, ld and objdump 2.42 in hunch-work/linking/verify.
import { B, raw, u32 } from './lib.js';
const M32 = 0xffffffffn, page = (x) => B(x) & ~0xfffn;

// ---------- AArch64: every instruction is one 32-bit word, stored low byte first.
export const A = {
  /** bl target, placed at pc. */
  bl: (pc, target) => Number(0x94000000n | (((B(target) - B(pc)) >> 2n) & 0x3ffffffn)),
  b: (pc, target) => Number(0x14000000n | (((B(target) - B(pc)) >> 2n) & 0x3ffffffn)),
  /** adrp xd, page of target. */
  adrp: (pc, target, rd) => { const d = ((page(target) - page(pc)) >> 12n) & 0x1fffffn; return Number(0x90000000n | ((d & 3n) << 29n) | ((d >> 2n) << 5n) | B(rd)); },
  /** add xd, xn, #imm12 */
  add: (rd, rn, imm) => Number(0x91000000n | (B(imm) << 10n) | (B(rn) << 5n) | B(rd)),
  /** ldr xt, [xn, #off], off a multiple of 8 below 32768. */
  ldr: (rt, rn, off) => Number(0xf9400000n | ((B(off) / 8n) << 10n) | (B(rn) << 5n) | B(rt)),
  br: (rn) => Number(0xd61f0000n | (B(rn) << 5n)),
  nop: 0xd503201f, stp16: 0xa9bf7bf0, ret: 0xd65f03c0,
};
/** What a word does, the way objdump prints it (without the symbol in angle brackets). */
export function armText(w, pc) {
  w = B(w) & M32; pc = B(pc); const rd = w & 31n, rn = (w >> 5n) & 31n, R = (n) => (n === 31n ? 'sp' : `x${n}`);
  if ((w & 0x7c000000n) === 0x14000000n) { const off = BigInt.asIntN(28, (w & 0x3ffffffn) << 2n); return `${w >> 31n ? 'bl' : 'b'} ${raw(pc + off)}`; }
  if ((w & 0x9f000000n) === 0x90000000n) { const d = BigInt.asIntN(21, (((w >> 5n) & 0x7ffffn) << 2n) | ((w >> 29n) & 3n)); return `adrp x${rd}, ${raw(page(pc) + (d << 12n))}`; }
  if ((w & 0xffc00000n) === 0x91000000n) { const imm = (w >> 10n) & 0xfffn; return rn === 31n && imm === 0n ? `mov x${rd}, sp` : `add ${R(rd)}, ${R(rn)}, #0x${imm.toString(16)}`; }
  if ((w & 0xffc00000n) === 0xf9400000n) { const off = ((w >> 10n) & 0xfffn) * 8n; return `ldr x${rd}, [${R(rn)}${off ? `, #${off}` : ''}]`; }
  if ((w & 0xfffffc1fn) === 0xd61f0000n) return `br x${rn}`;
  if (w === 0xd503201fn) return 'nop'; if (w === 0xa9bf7bf0n) return 'stp x16, x30, [sp, #-16]!'; if (w === 0xd65f03c0n) return 'ret';
  return `.word 0x${raw(w, 8)}`;
}
/** A line of objdump -d for AArch64: address, word, text. */
export const armLine = (pc, w) => `${raw(pc)}: ${raw(B(w) & M32, 8)}  ${armText(w, pc)}`;
export const wordBytes = (w) => u32(B(w) & M32);
/** The 16-byte stub ld makes for a slot, and the 32-byte PLT0 for .got.plt. */
export const armStub = (pc, slot) => [A.adrp(pc, slot, 16), A.ldr(17, 16, B(slot) & 0xfffn), A.add(16, 16, B(slot) & 0xfffn), A.br(17)];
export const armPlt0 = (pc, gotplt) => { const s = B(gotplt) + 16n; return [A.stp16, A.adrp(B(pc) + 4n, s, 16), A.ldr(17, 16, s & 0xfffn), A.add(16, 16, s & 0xfffn), A.br(17), A.nop, A.nop, A.nop]; };

// ---------- x86-64: the distance is counted from the end of the instruction.
const rel = (from, to) => u32(BigInt.asUintN(32, B(to) - B(from)));
export const X = {
  call: (at, target) => [0xe8, ...rel(B(at) + 5n, target)],
  jmp: (at, target) => [0xe9, ...rel(B(at) + 5n, target)],
  /** jmp *slot(%rip) */
  jmpMem: (at, slot) => [0xff, 0x25, ...rel(B(at) + 6n, slot)],
  pushMem: (at, slot) => [0xff, 0x35, ...rel(B(at) + 6n, slot)],
  push: (n) => [0x68, ...u32(n)],
  endbr: [0xf3, 0x0f, 0x1e, 0xfa],
  /** lea target(%rip), %rax and mov target(%rip), %rax */
  lea: (at, target) => [0x48, 0x8d, 0x05, ...rel(B(at) + 7n, target)],
  movLoad: (at, target) => [0x48, 0x8b, 0x05, ...rel(B(at) + 7n, target)],
};
const dispOf = (b, i) => BigInt.asIntN(32, B(b[i]) | (B(b[i + 1]) << 8n) | (B(b[i + 2]) << 16n) | (B(b[i + 3]) << 24n)), sh = (d) => (d < 0n ? `-0x${(-d).toString(16)}` : `0x${d.toString(16)}`);
/** AT&T text as objdump -d prints it, for the instructions above. */
export function x86Text(b, at) {
  at = B(at);
  if (b[0] === 0xe8) return `call ${raw(at + 5n + dispOf(b, 1))}`; if (b[0] === 0xe9) return `jmp ${raw(at + 5n + dispOf(b, 1))}`;
  if (b[0] === 0xff && b[1] === 0x25) return `jmp *${sh(dispOf(b, 2))}(%rip)`; if (b[0] === 0xff && b[1] === 0x35) return `push ${sh(dispOf(b, 2))}(%rip)`;
  if (b[0] === 0x68) return `push $${sh(dispOf(b, 1))}`; if (b[0] === 0xf3 && b[1] === 0x0f) return 'endbr64';
  if (b[0] === 0x48 && b[1] === 0x8d) return `lea ${sh(dispOf(b, 3))}(%rip),%rax`; if (b[0] === 0x48 && b[1] === 0x8b) return `mov ${sh(dispOf(b, 3))}(%rip),%rax`;
  return '(bad)';
}
export const hx = (b) => b.map((x) => raw(x, 2)).join(' ');
export const x86Line = (at, b) => `${raw(at)}: ${hx(b)}  ${x86Text(b, at)}`;
