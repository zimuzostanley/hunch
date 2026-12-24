// Chapter 6, last skill: telling stack, heap and library addresses apart, the stack protector's word, tagged and signed pointers.
import { B, between, bytesLE, hb, heap, hexq, int, lib, list, low, many, nums, pick, range, raw, shuffle } from './lib.js';
import { image, wordOf, chars } from './mem.js';
const code = (s) => ({ show: { code: s } });
/** What each kind of value looks like, on x86-64 and on AArch64 Linux with 48-bit addresses. */
const X = { stack: (r) => 0x7ffc00000000n + (between(r, 0x100000n, 0x2ffffffn) << 4n), lib: (r) => 0x7f0000000000n + between(r, 0x100000000n, 0xefffffffffn), prog: (r) => heap(r) + between(r, 1, 0xffff) }, SX = { stack: 'It starts 0x7ffc to 0x7fff, as stack addresses do here.', lib: 'It starts 0x7f, but below 0x7ffc: a shared library.', prog: 'It starts 0x55 or 0x56: the program itself or its heap.' };
const A = { stack: (r) => 0xffff00000000n + (between(r, 0xc000000n, 0xfffff00n) << 4n), lib: (r) => 0xffff00000000n + between(r, 0x80000000n, 0xb7ffffffn), prog: (r) => 0xaaaa00000000n + between(r, 0xa0000000n, 0xefffffffn) }, SA = { stack: 'It starts 0xffff and then c or higher: the stack.', lib: 'It starts 0xffff and then 8 to b: a shared library.', prog: 'It starts 0xaaaa: the program itself or its heap.' };
const NAME = { stack: 'the stack', lib: 'a shared library', prog: 'the program or its heap' }, KINDS = ['stack', 'lib', 'prog'];
const kindOf = (v, arm) => (arm ? (v >> 32n === 0xffffn ? (v & 0xffffffffn) >= 0xc0000000n ? 'stack' : 'lib' : v >> 32n === 0xaaaan ? 'prog' : null) : v >= 0x7ffc00000000n && v < 0x800000000000n ? 'stack' : v >> 40n === 0x7fn ? 'lib' : v >> 40n === 0x55n || v >> 40n === 0x56n ? 'prog' : null);
const small = (r) => pick(r, [() => B(int(r, 1, 0xffff)), () => between(r, 1, 0xffffffffn), () => B(int(r, 0, 9))])();
/** A random word with a zero byte at the lowest address and none after it. */
const canary = (r) => range(7, () => B(int(r, 0x11, 0xf7))).reduce((t, x) => t << 8n | x, 0n) << 8n;
export default { id: 'address-kinds', lesson: '6.7', name: 'Telling addresses apart', rungs: [
  [1200, 25, (r) => {
    const arm = r() < 0.4, G = arm ? A : X, k = pick(r, KINDS), regs = arm ? ['x0', 'x1', 'x2', 'x3', 'x4'] : ['rax', 'rcx', 'rdx', 'rsi', 'rdi'], vs = shuffle(r, [...KINDS.map((n) => G[n](r)), small(r), small(r)]), v = vs.find((x) => kindOf(x, arm) === k);
    return { ...hexq(`Registers of ${arm ? 'an AArch64 program on Linux with 48-bit addresses' : 'an ordinary x86-64 Linux program'}. Going by the first digits, which value points into ${NAME[k]}?`, v, [(arm ? SA : SX)[k], `So it is ${low(v)}.`, `The others: ${list(vs.filter((x) => x !== v).map((x) => `${low(x)} (${kindOf(x, arm) ? NAME[kindOf(x, arm)] : 'a plain number'})`))}.`], { low: true }), ...code(regs.map((n, i) => `${n.padEnd(4)}0x${raw(vs[i], 16)}`).join('\n')) };
  }],
  [1350, 40, (r) => {
    const arm = r() < 0.35, G = arm ? A : X, n = int(r, 6, 9), at = G.stack(r) & ~15n, m = image(r, at, 8 * n), vs = range(n, () => { const k = pick(r, [...KINDS, ...KINDS, null]); return k ? G[k](r) : small(r); }), c = KINDS.map((k) => vs.filter((v) => kindOf(v, arm) === k).length); if (c.some((x) => !x) || c.reduce((a, b) => a + b, 0) === n) return null;
    vs.forEach((v, i) => m.u(at + B(8 * i), v, 8));
    return { ...nums(`${arm ? 'An AArch64 Linux stack with 48-bit addresses' : 'An x86-64 Linux stack'}, from \`xxd -c 8\`. Each row is one 8-byte value. How many point into the stack, into shared libraries, and into the program or its heap?`, [['stack', c[0]], ['libraries', c[1]], ['program or heap', c[2]]], ['The top of each number is on the right: read the row from its last byte back.', ...KINDS.map((k, i) => `${NAME[k][0].toUpperCase()}${NAME[k].slice(1)}: ${list(vs.filter((v) => kindOf(v, arm) === k).map((v) => low(v)))}. That makes ${c[i]}.`)]), ...code(m.dump()) };
  }],
  [1500, 45, (r) => {
    const n = int(r, 7, 9), at = X.stack(r), m = image(r, at, 8 * n), i = int(r, 3, n - 3), o = 8 * int(r, 0, i - 2), c = canary(r), a = at + B(8 * i), up = pick(r, ['prog', 'lib']);
    range(n, (j) => m.u(at + B(8 * j), pick(r, [() => X.stack(r), () => X.prog(r), () => small(r)])(), 8)); const w = wordOf(r); if (w.length > 7) return null; m.str(at + B(o), w).u(a, c, 8).u(at + B(8 * (n - 1)), X[up](r), 8);
    return { ...nums(`x86-64 Linux stack, from \`xxd -c 8\`, starting at rsp. The function was built with a stack protector, and has a char buf at [rsp${o ? `+${low(o)}` : ''}]. At which address is the protector's word, and how many bytes can buf take before that word is touched?`, [['address', a, 16], ['bytes', 8 * i - o]], [`The word is random, but its lowest byte is 0. In memory that byte comes first: \`${hb(bytesLE(c, 8))}\`, at ${low(a)}.`, 'It is no address and no small number, and nothing else here looks like that.', `buf starts at ${low(at + B(o))}, and ${low(a)} − ${low(at + B(o))} = ${low(8 * i - o)} = ${8 * i - o}.`]), ...code(m.dump()) };
  }],
  [1600, 30, (r) => {
    const base = 0x7000000000n + between(r, 0x10000000n, 0xffffff000n), a = base & ~15n, t = pick(r, [0xb4n, 0xb4n, 0xb4n, B(int(r, 1, 15))]), v = t << 56n | a, d = 8 * int(r, 1, 60);
    return hexq(`AArch64 Android. \`x1\` is ${low(v, 16)}, a heap pointer with a tag in its top byte. Which address does \`ldr x0, [x1, #${d}]\` read, without the tag?`, a + B(d), ['The processor ignores the top byte of a data address, so the system keeps a tag there.', `Without the tag \`${raw(t, 2)}\` the pointer is ${low(a)}.`, `${low(a)} + ${low(d)} = ${low(a + B(d))}`], { low: true });
  }],
  [1800, 60, (r) => {
    const base = 0x7000000000n + (between(r, 0x10000n, 0xefffffn) << 12n), len = between(r, 0x40, 0x3ff) << 12n, off = between(r, 0x10, 0x1ff) << 12n, pc = (base + between(r, 0x100n, len - 0x100n)) & ~3n, sig = (between(r, 0x1000, 0x1ffffff) & ~(1n << 16n)) << 39n, v = sig | pc, f = pc - base + off; if ((v >> 36n & 15n) < 8n) return null;
    return { ...nums(`AArch64 Android with 39-bit addresses. The saved x30 is ${low(v, 16)}: a return address with a signature in the bits above bit 38. Its code is mapped by this line of /proc/pid/maps: range, permissions, file offset. What is the return address, and which file offset is that?`, [['return address', pc, 16], ['file offset', f, 16]], [`39 bits are nine hex digits and three bits of the tenth. The last nine digits are ${raw(pc & 0xfffffffffn, 9)}.`, `The tenth digit is ${raw(v >> 36n & 15n)}, and its low three bits are ${v >> 36n & 7n}. So the address is ${low(pc)}.`, `${low(pc)} − ${low(base)} = ${low(pc - base)} into the range.`, `${low(pc - base)} + ${low(off)} = ${low(f)}`]), ...code(`${raw(base)}-${raw(base + len)} r-xp ${raw(off, 8)}`) };
  }],
] };
void lib; void chars; void many;
