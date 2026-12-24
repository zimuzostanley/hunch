// Chapter 8: machine code. The bytes come from x86.js and a64.js, which are checked against GNU as; the AArch64 half is in words.js, the long questions in meaning.js.
import { B, between, byteq, choice, dec, faulty, fromLE, hb, hexq, int, list, low, many, num, nums, pick, range, raw, sample, signed, wrap } from './lib.js';
import { bytesLE } from './lib.js';
import { xxd } from './mem.js';
import { encode, objdump } from './x86.js';
import { code } from './asm.js';
import { row } from './c7.js';
import { armConstants, armWords } from './words.js';
import meaning from './meaning.js';
import exceptions from './exceptions.js';

const OD = 'From `objdump -d -M intel`, with spaces closed up.', sum = (a) => a.reduce((s, x) => s + x, 0), RN = ['ax', 'cx', 'dx', 'bx', 'sp', 'bp', 'si', 'di'];
const FREE = [0, 1, 2, 3, 6, 7], r32 = (r) => `e${RN[pick(r, FREE)]}`, r64 = (r) => `r${RN[pick(r, FREE)]}`, d8 = (r) => low(4 * int(r, 1, 30));
/** Ordinary lines of many lengths. */
const LINE = [
  (r) => `push ${pick(r, ['rbp', 'rbx', 'r12', 'r13'])}`, (r) => `mov ${r32(r)}, ${r32(r)}`, (r) => `mov ${r64(r)}, ${r64(r)}`, (r) => `mov ${r32(r)}, ${low(int(r, 1, 4000))}`, (r) => `mov ${r64(r)}, [rbp-${d8(r)}]`, (r) => `mov [rbp-${d8(r)}], ${r32(r)}`,
  (r) => `lea ${r64(r)}, [rdi+${r64(r)}*4]`, (r) => `add ${r32(r)}, ${int(r, 1, 99)}`, (r) => `add ${r64(r)}, ${low(int(r, 200, 4000))}`, (r) => `test ${pick(r, ['eax, eax', 'rdi, rdi', 'ecx, ecx'])}`, (r) => `movzx ${r32(r)}, byte ptr [${r64(r)}]`, (r) => `imul ${r32(r)}, ${r32(r)}`,
  (r) => `mov dword ptr [rbp-${d8(r)}], ${int(r, 0, 90)}`, () => 'nop', (r) => `sub rsp, ${low(8 * int(r, 1, 40))}`, (r) => `cmp ${r64(r)}, ${low(int(r, 1, 900))}`, (r) => `mov ${pick(r, ['r8', 'r9', 'r12'])}, ${r64(r)}`, (r) => `shl ${r32(r)}, ${int(r, 2, 7)}`,
];
/** n lines laid out from an address. A line may be a function of its own address. */
export const layout = (lines, base) => { let at = B(base); return lines.map((l) => { const line = typeof l === 'function' ? l(at) : l, bytes = encode(line, at), x = { at, line, bytes, text: objdump(line) }; at += B(bytes.length); return x; }); };
const text = (r) => 0x401000n + B(16 * int(r, 3, 0x2f0)), some = (r, n) => layout(range(n, () => pick(r, LINE)(r)), text(r)), narrow = (rows) => rows.every((x) => row(x).length <= 46);
const lens = (rows) => rows.map((x) => x.bytes.length);

// ---------- Instructions are bytes
const instructions = { id: 'instruction-bytes', lesson: '8', name: 'Instructions are bytes', rungs: [
  [1000, 15, (r) => {
    const [x] = some(r, 1).map((y) => ({ ...y, at: y.at + B(int(r, 0, 60)) })), n = x.bytes.length, end = x.at + B(n); if (!narrow([x])) return null;
    return { ...hexq(`${OD} At which address does the next instruction start?`, end, ['An x86-64 line has the address, the bytes and then the text.', `There ${n === 1 ? 'is 1 byte' : `are ${n} bytes`} here, and the next instruction follows at once.`, `${low(x.at)} + ${n} = ${low(end)}`], { low: true }), ...code(row(x)) };
  }],
  [1200, 25, (r) => {
    const rows = some(r, 5), i = int(r, 1, 3); if (new Set(lens(rows)).size < 3) return null;
    return { ...num(`${OD} The bytes are not shown. How many bytes long is the instruction at ${low(rows[i].at)}?`, rows[i].bytes.length, ['Each instruction starts where the one before it ends.', `So its length is the next address less its own: ${low(rows[i + 1].at)} − ${low(rows[i].at)} = ${rows[i].bytes.length}.`]), ...code(rows.map((x) => `${raw(x.at)}: ${x.text}`).join('\n')) };
  }],
  [1350, 35, (r) => {
    const rows = some(r, 5), k = int(r, 3, 4), L = lens(rows).slice(0, k), end = rows[k].at; if (new Set(L).size < 2) return null;
    return { ...hexq(`Each line is one x86-64 instruction, and the first starts at ${low(rows[0].at)}. At which address does the last one start?`, end, [`Count the bytes on the lines above it: ${L.join(' + ')} = ${sum(L)}.`, `${sum(L)} is ${low(sum(L))}, and ${low(rows[0].at)} + ${low(sum(L))} = ${low(end)}.`], { low: true }), ...code(rows.slice(0, k + 1).map((x) => hb(x.bytes)).join('\n')) };
  }],
  [1500, 40, (r) => {
    const rows = some(r, 5), L = lens(rows), k = int(r, 2, 4), b = rows.flatMap((x) => x.bytes), skip = sum(L.slice(0, k)); if (new Set(L).size < 3 || L[k] < 3) return null;
    return { ...byteq(`This xxd dump begins with x86-64 instructions of ${list(L.map(String))} bytes, in that order. Which bytes are the ${['', '', 'third', 'fourth', 'fifth'][k]} instruction?`, rows[k].bytes, [`Skip the ones before it: ${L.slice(0, k).join(' + ')} = ${skip} bytes.`, `It starts at ${low(rows[k].at)} and has ${L[k]} bytes: ${hb(rows[k].bytes)}`]), ...code(xxd(b, { at: rows[0].at })) };
  }],
  [1650, 45, (r) => {
    const base = text(r), rows = layout([...range(int(r, 3, 5), () => pick(r, LINE)(r)), 'ret'], base), L = lens(rows), end = base + B(sum(L)), pad = Number(wrap(-end, 4)); if (!pad) return null;
    return { ...nums(`Each line is one x86-64 instruction, and this whole function starts at ${low(base)}. The next function starts at the next multiple of 16. Where is that, and how many filler bytes lie in between?`, [['next function', end + B(pad), 16], ['filler bytes', pad]], [`The lengths add up: ${L.join(' + ')} = ${sum(L)} = ${low(sum(L))}.`, `So this function ends just before ${low(end)}.`, `The next address that ends in 0 is ${low(end + B(pad))}, which is ${many(pad, 'byte')} on.`]), ...code(rows.map((x) => hb(x.bytes)).join('\n')) };
  }],
  [1800, 55, (r) => {
    const rows = some(r, 6), i = int(r, 1, 2), j = int(r, i + 1, 4), seg = 0x1000n * B(int(r, 0x401, 0x409)), off = 0x1000n * B(int(r, 1, 8)), sh = (rows[0].at & 0xfffn) + seg, R = rows.map((x) => ({ ...x, at: x.at - rows[0].at + sh })), n = Number(R[j + 1].at - R[i].at), f = R[i].at - seg + off; if (new Set(lens(rows)).size < 3 || seg - off === 0x400000n) return null;
    return { ...nums(`${OD} The code is loaded from file offset ${low(off)} to address ${low(seg)}. You want nops, \`90\`, over the lines from ${low(R[i].at)} to ${low(R[j].at)}, both included. At which file offset do you start, and how many do you write?`, [['file offset', f, 16], ['nops', n]], [`The first is ${low(R[i].at)} − ${low(seg)} = ${low(R[i].at - seg)} into the code, so its file offset is ${low(off)} + ${low(R[i].at - seg)} = ${low(f)}.`, `The line at ${low(R[j].at)} goes on until the next one starts, at ${low(R[j + 1].at)}.`, `${low(R[j + 1].at)} − ${low(R[i].at)} = ${low(n)}, so ${n} bytes, each a nop of its own.`]), ...code(R.map((x) => `${raw(x.at)}: ${x.text}`).join('\n')) };
  }],
] };

// ---------- Opcodes on sight
const KNOW = [['nop', [0x90]], ['ret', [0xc3]], ['int3', [0xcc]], ['push rbp', [0x55]], ['pop rbp', [0x5d]], ['syscall', [0x0f, 0x05]], ['xor eax, eax', [0x31, 0xc0]], ['mov rbp, rsp', [0x48, 0x89, 0xe5]], ['endbr64', [0xf3, 0x0f, 0x1e, 0xfa]]];
const JUMP = [['call', 0xe8, 4], ['jmp', 0xe9, 4], ['jmp', 0xeb, 1], ['je', 0x74, 1], ['jne', 0x75, 1]], jumpy = (r) => { const [n, op, k] = pick(r, JUMP); return [n, [op, ...(k === 1 ? [int(r, 2, 0x7e)] : bytesLE(int(r, 0x20, 0x3fff), 4))]]; };
const movi = (r, v = int(r, 1, 0x7fff)) => { const i = pick(r, FREE); return [`mov e${RN[i]}, ${low(v)}`, [0xb8 + i, ...bytesLE(v, 4)]]; };
/** A row of known instructions, no two neighbours alike. */
const known = (r, n, kinds = [KNOW, 'j', 'm']) => { const out = []; while (out.length < n) { const k = pick(r, kinds), x = k === 'j' ? jumpy(r) : k === 'm' ? movi(r) : pick(r, k); if (x[0] !== out.at(-1)?.[0]) out.push(x); } return out; };
const how = ([n, b]) => (n.startsWith('mov e') ? `\`${raw(b[0], 2)}\` takes 4 more bytes and is \`${n}\`` : /^(call|j)/.test(n) ? `\`${raw(b[0], 2)}\` takes ${b.length === 5 ? '4 more bytes' : '1 more byte'} and is \`${n}\`` : `\`${hb(b)}\` is \`${n}\``);
const inRow = (r, xs) => xs.map(how).join('; ') + '.', NUMBERS = 'The register numbers are 0 eax, 1 ecx, 2 edx, 3 ebx, 4 esp, 5 ebp, 6 esi, 7 edi.', TH = ['first', 'second', 'third', 'fourth', 'fifth'];
const opcodes = { id: 'common-opcodes', lesson: '8.1', name: 'Common opcodes on sight', rungs: [
  [1100, 25, (r) => {
    const xs = known(r, 4, [KNOW]), k = int(r, 1, 3), right = xs[k][0], wrong = sample(r, KNOW.map((x) => x[0]).filter((n) => n !== right), 3);
    return choice(r, `Four x86-64 instructions in a row: \`${hb(xs.flatMap((x) => x[1]))}\`. What is the ${TH[k]}?`, `\`${right}\``, wrong.map((n) => `\`${n}\``), ['Go from the left and split it into whole instructions.', inRow(r, xs)]);
  }],
  [1250, 30, (r) => {
    const xs = known(r, int(r, 3, 4), [KNOW]), b = xs.flatMap((x) => x[1]);
    return byteq(`Write the x86-64 machine code that GNU as makes of these lines, in order: ${xs.map((x) => `\`${x[0]}\``).join('; ')}.`, b, [`${xs.map((x) => `\`${x[0]}\` is \`${hb(x[1])}\``).join('; ')}.`, `Together: ${hb(b)}`]);
  }],
  [1400, 30, (r) => {
    const v = r() < 0.5 ? int(r, 1, 300) : int(r, 300, 20000), [n, b] = movi(r, v), i = b[0] - 0xb8;
    return nums(`x86-64: \`${hb(b)}\` puts a constant in a 32-bit register. ${NUMBERS} Give the register's number and the constant in decimal.`, [['register number', i], ['constant', v]], [`\`b8\` + number is mov with a 4-byte constant: \`${raw(b[0], 2)}\` is \`b8\` + ${i}, so the register is ${n.slice(4, 7)}.`, `The constant is little endian: ${hb(b.slice(1))} is ${low(v)}, or ${v}.`]);
  }],
  [1550, 35, (r) => {
    const v = pick(r, [() => int(r, 1, 255), () => int(r, 256, 9999), () => int(r, 0x10000, 0x7fffffff), () => -int(r, 1, 200)])(), w = v > 9999 ? low(v) : dec(v), [n, b] = movi(r, v), i = b[0] - 0xb8, reg = n.slice(4, 7), bytes = [b[0], ...bytesLE(wrap(v, 32), 4)];
    return byteq(`x86-64: write \`mov ${reg}, ${w}\` in the 5-byte form that starts with \`b8\` + register number. ${NUMBERS}`, bytes, [`${reg} is number ${i}, so the first byte is \`${raw(b[0], 2)}\`.`, `The constant as 4 bytes is ${low(wrap(v, 32), 8)}, stored lowest byte first: ${hb(bytes.slice(1))}`, `All 5: ${hb(bytes)}`]);
  }],
  [1650, 45, (r) => {
    const xs = [...known(r, int(r, 4, 6)), ...(r() < 0.6 ? [KNOW[1]] : [])], b = xs.flatMap((x) => x[1]); if (b.length > 24 || b.length < 9 || !xs.some((x) => x[1].length === 5)) return null;
    return num(`How many x86-64 instructions are there in \`${hb(b)}\`?`, xs.length, ['Go from the left. The first byte tells you how many more belong to it.', inRow(r, xs), `That makes ${xs.length}.`]);
  }],
  [1800, 50, (r) => {
    const v = B(int(r, 1, 0x7f)) << 24n | B(pick(r, [0xc3, 0x90c3, 0xc35d, 0xc3c3])) << B(8 * int(r, 0, 1)) | B(int(r, 1, 0x7f)) << 16n, i = pick(r, FREE), calm = KNOW.filter((x) => !/ret|int3|syscall/.test(x[0])), trap = [`mov e${RN[i]}, ${low(v)}`, [0xb8 + i, ...bytesLE(v, 4)]], fill = (a, z) => known(r, int(r, a, z), [calm, calm, 'm']), xs = [...fill(0, 2), trap, ...fill(0, 1), KNOW[1]], n = xs.flatMap((x) => x[1]).length - 1;
    const more = pick(r, [() => [...fill(1, 2), KNOW[1]], () => range(int(r, 2, 4), () => KNOW[2]), () => [KNOW[0], KNOW[3], KNOW[7], KNOW[1]], () => [KNOW[8], KNOW[6], KNOW[1]]])(), b = [...xs, ...more].flatMap((x) => x[1]); if (b.length > 22) return null;
    return num(`The x86-64 code \`${hb(b)}\` runs from its first byte until a ret takes it back. At which offset, in decimal and counted from 0, is that ret?`, n, ['A `c3` inside a constant is only data. So split into instructions first.', inRow(r, xs), `That ret comes after ${n} bytes, so it is at offset ${n}. What follows belongs to something else, or is filler.`]);
  }],
  [2000, 70, (r) => {
    const v = int(r, 0x100, 0x7fff), how = int(r, 0, 2), a = how ? 0 : int(r, 0, 1), k = int(r, 0, a), at = text(r) + B(int(r, 0, 15)), to = at + 2n + B(k), n1 = int(r, 3, 120) * (r() < 0.35 ? -1 : 1), n2 = int(r, 3, 120), j = pick(r, [1, 4]), mv = [0xb8, ...bytesLE(v, 4)], add = (n) => [0x83, 0xc0, n & 255], junk = pick(r, [0xb8, 0x90, 0xe8, 0xc3]), last = how === 2 || r() < 0.6 ? add(n2) : [];
    // 8 hidden bytes: a mov and a ret with something behind them, a mov and an add, or a mov and a short jump
    const inner = how === 0 ? [...range(a, () => 0x90), ...mv, 0xc3, ...[0xb8, junk].slice(0, 2 - a)] : how === 1 ? [...mv, ...add(n1)] : [...mv, 0xeb, j, junk], b = [0x48, 0xb8, ...inner, ...last, 0xc3], S = (n) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`, T = (n) => `\`${hb(add(n))}\` ${n < 0 ? 'takes away' : 'adds'} ${Math.abs(n)}`, adds = how === 0 ? [] : how === 1 ? [n1, ...(last.length ? [n2] : [])] : j === 1 ? [n2] : [], ans = adds.reduce((x, y) => x + y, v);
    return { ...num(`At ${low(at)} lies the x86-64 code \`${hb(b)}\`. \`48 b8\` puts the 8 bytes after it into rax. But something jumps to ${low(to)} instead. What is in eax when the code returns, in decimal?`, ans, ['The processor starts reading wherever it is sent. There is no mark in the bytes that says where an instruction begins.', `From ${low(to)} the bytes are \`${hb(b.slice(2 + k))}\`.`, `${a - k ? 'A nop first, and then ' : ''}\`${hb(mv)}\` is \`mov eax, ${low(v)}\`, which is ${v}.`,
      how === 0 ? '`c3` returns at once, so the bytes after it do not matter.' : how === 1 ? `Then ${adds.map(T).join(', and ')}, and \`c3\` returns.` : `\`eb ${raw(j, 2)}\` jumps ${j === 1 ? `over 1 byte, to \`${hb(b.slice(10))}\`, which ${T(n2).replace(/^`[^`]*` /, '')}` : 'over 4 bytes, past the add, to the last `c3`'}.`, `So eax is ${adds.length ? `${v} ${adds.map(S).join(' ')} = ${ans}` : v}.`]), ...code('b8     mov eax, the next 4 bytes\n83 c0  add eax, the next byte, signed\neb     jmp, by the next byte, signed\n90 nop   c3 ret') };
  }],
] };

// ---------- Relative targets
const pie = (r) => 0x550000000000n + (between(r, 0x1000000n, 0xfffffffn) << 12n) + B(int(r, 0x10, 0xff0)), where = (r) => (r() < 0.7 ? text(r) + B(int(r, 0, 15)) : pie(r));
const rel4 = (d) => bytesLE(wrap(d, 32), 4), back = (d) => (d < 0 ? `It starts with \`${raw(wrap(d, 32) >> 24n, 2)}\` at the top, so it is negative: ${low(wrap(d, 32), 8)} is −${low(-d)}.` : `It is ${low(d)}, forwards.`), step = (next, d) => `${low(next)} ${d < 0 ? '−' : '+'} ${low(d < 0 ? -d : d)} = ${low(next + B(d))}`;
const far = (r, neg) => { const k = pick(r, [0x90, 0x7f0, 0x3fff]); return (neg ? -1 : 1) * int(r, 0x20, k); };
const LOADS = [ // name, bytes before the 4 distance bytes, bytes after them, text
  ['lea rdi', [0x48, 0x8d, 0x3d], 0], ['lea rsi', [0x48, 0x8d, 0x35], 0], ['mov rax', [0x48, 0x8b, 0x05], 0], ['mov eax', [0x8b, 0x05], 0], ['cmp byte ptr', [0x80, 0x3d], 1], ['mov dword ptr', [0xc7, 0x05], 4]];
const relative = { id: 'relative-targets', lesson: '8.2', name: 'Relative calls, jumps and loads', rungs: [
  [1300, 30, (r) => {
    const at = where(r), d = far(r, false), op = pick(r, [0xe8, 0xe8, 0xe9]), next = at + 5n;
    return hexq(`x86-64: at ${low(at)} are the bytes \`${hb([op, ...rel4(d)])}\`, a ${op === 0xe8 ? 'call' : 'jmp'}. Where does it go?`, next + B(d), [`The next instruction is at ${low(at)} + 5 = ${low(next)}.`, `The distance is little endian: ${low(d)}.`, step(next, d)], { low: true });
  }],
  [1500, 35, (r) => {
    const at = where(r), d = far(r, true), op = pick(r, [0xe8, 0xe8, 0xe9]), next = at + 5n;
    return hexq(`x86-64: at ${low(at)} are the bytes \`${hb([op, ...rel4(d)])}\`, a ${op === 0xe8 ? 'call' : 'jmp'}. Where does it go?`, next + B(d), [`The next instruction is at ${low(at)} + 5 = ${low(next)}.`, back(d), step(next, d)], { low: true });
  }],
  [1600, 30, (r) => {
    const at = where(r), d = r() < 0.65 ? -int(r, 3, 128) : int(r, 2, 127), [n, op] = pick(r, [['jmp', 0xeb], ['je', 0x74], ['jne', 0x75]]), next = at + 2n, b = [op, d & 255];
    return hexq(`x86-64: at ${low(at)} are the 2 bytes \`${hb(b)}\`, a short ${n}. Where does it go${n === 'jmp' ? '' : ' when it is taken'}?`, next + B(d), [`The next instruction is at ${low(at)} + 2 = ${low(next)}.`, d < 0 ? `The distance is one signed byte: ${low(d & 255)} − 0x100 = −${low(-d)}.` : `The distance is one signed byte, ${low(d)}, and its top bit is 0: forwards.`, step(next, d)], { low: true });
  }],
  [1700, 45, (r) => {
    const at = where(r), d = far(r, r() < 0.6), [n, op, k] = pick(r, [['call', 0xe8, 5], ['call', 0xe8, 5], ['jmp', 0xe9, 5]]), t = at + 5n + B(d);
    return byteq(`x86-64: write the 5 bytes of a ${n} (\`${raw(op, 2)}\` and a 4-byte distance) at ${low(at)} that goes to ${low(t)}.`, [op, ...rel4(d)], [`The distance is measured from the next instruction, ${low(at + B(k))}.`, `${low(t)} − ${low(at + 5n)} = ${d < 0 ? '−' : ''}${low(Math.abs(d))}${d < 0 ? `, which in 32 bits is ${low(wrap(d, 32), 8)}` : ''}.`, `Lowest byte first: ${hb([op, ...rel4(d)])}`]);
  }],
  [1800, 45, (r) => {
    const at = where(r), [n, pre, tail] = pick(r, LOADS), d = r() < 0.25 ? far(r, true) : int(r, 0x100, 0x3fff), len = pre.length + 4 + tail, k = tail ? int(r, 0, 9) : 0, b = [...pre, ...rel4(d), ...bytesLE(k, tail)], t = `${n}${n.endsWith('ptr') ? ' ' : ', '}[rip${d < 0 ? '-' : '+'}${low(Math.abs(d))}]${tail ? `, ${k}` : ''}`, next = at + B(len);
    return hexq(`x86-64, Intel syntax. At ${low(at)} is \`${t}\`, with the bytes \`${hb(b)}\`. Which address does \`[rip${d < 0 ? '-' : '+'}${low(Math.abs(d))}]\` stand for?`, next + B(d), ['rip is the address of the next instruction, as it is for a call.', `This one is ${len} bytes long${tail ? `, with the constant ${k} at the end` : ''}: ${low(at)} + ${len} = ${low(next)}.`, step(next, d)], { low: true });
  }],
  [1850, 90, (r) => {
    const at = text(r) + B(int(r, 0, 15)), d = -int(r, 0x101, 0xfff), next = at + 5n, w = wrap(d, 32), b = rel4(d), t = next + B(d), swapped = fromLE([...b].reverse());
    const lines = [`The distance bytes make ${low(w, 8)}`, `As a signed number that is −${low(-d)}`, `The next instruction is at ${low(next)}`, `So the call goes to ${low(t)}`];
    return faulty(r, { claim: `x86-64: at ${low(at)} are the bytes \`${hb([0xe8, ...b])}\`, a call.`, lines, tip: `Next instruction plus signed distance: ${step(next, d)}`,
      faults: [[0, `The distance bytes make ${low(swapped, 8)}`, 'The lowest byte comes first in memory', `${hb(b)} is ${low(w, 8)}.`], [1, `As a signed number that is −${low(-d - 1)}`, 'Turning the bits over is not enough, as 1 must be added', `0x100000000 − ${low(w, 8)} = ${low(-d)}.`], [1, `As a signed number that is ${low(w & 0xffffn)}`, 'The top bit is 1, so the distance is negative', `${low(w, 8)} is −${low(-d)}.`], [2, `The next instruction is at ${low(at + 4n)}`, 'The first byte of the call counts too, so it is 5 long', `${low(at)} + 5 = ${low(next)}.`], [3, `So the call goes to ${low(at + B(d))}`, 'The distance is from the next instruction, not from the call', step(next, d)]] });
  }],
  [1950, 60, (r) => {
    const a = text(r), b2 = a + B((r() < 0.5 ? -1 : 1) * 16 * int(r, 5, 0xa0)) + B(int(r, 0, 1)), t = a + B(16 * int(r, 0x200, 0x400) * (r() < 0.7 ? -1 : 1)), d1 = Number(t - a - 5n), d2 = Number(t - b2 - 5n), mv = b2 - a, sl = low(mv < 0n ? -mv : mv);
    if (t < 0x401000n || b2 < 0x401000n) return null;
    return byteq(`x86-64: the call \`${hb([0xe8, ...rel4(d1)])}\` stands at ${low(a)}. You move it to ${low(b2)} and it must still reach the same function. What are its 5 bytes now?`, [0xe8, ...rel4(d2)], [`It moves ${mv < 0n ? 'down' : 'up'} by ${sl}, so the distance must ${mv < 0n ? 'grow' : 'shrink'} by ${sl}.`, `Old distance: ${low(wrap(d1, 32), 8)}. New: ${low(wrap(d1, 32), 8)} ${mv < 0n ? '+' : '−'} ${sl} = ${low(wrap(d2, 32), 8)}.`, `Check: ${low(b2)} + 5 ${d2 < 0 ? '−' : '+'} ${low(Math.abs(d2))} = ${low(t)}, the same as before.`, `Lowest byte first: ${hb([0xe8, ...rel4(d2)])}`]);
  }],
  [2100, 90, (r) => {
    const base = text(r), f = base - B(16 * int(r, 2, 0x60)), pre = [...(r() < 0.4 ? [[0xf3, 0x0f, 0x1e, 0xfa]] : []), [0x55], [0x48, 0x89, 0xe5], ...known(r, int(r, 1, 2), [[KNOW[0], KNOW[6]], 'm', 'm']).map((x) => x[1])], post = [...known(r, 1, [KNOW.slice(0, 1), 'm']).map((x) => x[1]), [0x5d], [0xc3]], n = pre.flat().length, at = base + B(n), d = Number(f - at - 5n), b = [...pre.flat(), 0xe8, ...rel4(d), ...post.flat()]; if (b.filter((x) => x === 0xe8).length > 1 || n < 5 || b.length > 32) return null;
    return { ...hexq('An xxd dump of a small x86-64 function. It makes one call, and no constant in it holds an e8. Where does the call go?', f, [`The \`e8\` is at ${low(at)}, ${n} bytes in, and the 4 bytes after it are \`${hb(rel4(d))}\`.`, `As a signed number: −${low(-d)}.`, `The next instruction is at ${low(at + 5n)}.`, step(at + 5n, d)], { low: true }), ...code(xxd(b, { at: base })) };
  }],
] };

// ---------- ModRM, SIB and REX
const NUM = '0 rax 1 rcx 2 rdx 3 rbx\n4 rsp 5 rbp 6 rsi 7 rdi', MOD = 'ModRM: mod 2 bits, reg 3, rm 3\nmod 0 [rm]  1 [rm+disp8]  2 [rm+disp32]  3 rm', SIB = 'rm 4 in memory: a SIB byte follows\nSIB: scale 2 bits, index 3, base 3', REX = 'REX is 0100WRXB, W for 64 bits\nR goes on top of reg, X of index\nB of rm or base';
const OPS = [['mov', 0x89, 0x8b], ['add', 0x01, 0x03], ['sub', 0x29, 0x2b], ['cmp', 0x39, 0x3b], ['xor', 0x31, 0x33]], ways = (o) => `${raw(o[1], 2)} ${o[0]} rm, reg   ${raw(o[2], 2)} ${o[0]} reg, rm`;
const three = (n) => n.toString(2).padStart(3, '0'), two = (n) => n.toString(2).padStart(2, '0'), split = (b) => `${two(b >> 6)} ${three((b >> 3) & 7)} ${three(b & 7)}`, R8N = (i) => (i < 8 ? `r${RN[i]}` : `r${i}`), E = (i) => `e${RN[i]}`;
const disp = (d) => `${d < 0 ? '−' : '+'} ${low(Math.abs(d))}`, tight = (d) => `${d < 0 ? '-' : '+'}${low(Math.abs(d))}`;
const modrm = { id: 'modrm-rex', lesson: '8.3', name: 'ModRM, SIB and REX', rungs: [
  [1400, 30, (r) => {
    const all = range(2, () => int(r, 0, 255)), b = all[0], c = all[1];
    return nums(`The x86-64 ModRM byte ${low(b, 2)} splits into mod (2 bits), reg (3) and rm (3). What are the three numbers? And what is rm in the byte ${low(c, 2)}?`, [['mod', b >> 6], ['reg', (b >> 3) & 7], ['rm', b & 7], [`rm of ${low(c, 2)}`, c & 7]], [`${low(b, 2)} is \`${two(b >> 6)}${three((b >> 3) & 7)}${three(b & 7)}\`, cut as \`${split(b)}\`: ${b >> 6}, ${(b >> 3) & 7} and ${b & 7}.`, 'In octal the cut is already there: the last two octal digits are reg and rm.', `rm is the last 3 bits: ${low(c, 2)} ends in \`${three(c & 7)}\`, which is ${c & 7}.`]);
  }],
  [1550, 40, (r) => {
    const o = pick(r, OPS), dir = int(r, 1, 2), [a, c] = sample(r, range(8), 2), w = r() < 0.5, nm = (i) => (w ? `r${RN[i]}` : E(i)), [reg, rm] = dir === 1 ? [c, a] : [a, c], b = 0xc0 | reg << 3 | rm;
    return { ...hexq(`x86-64, Intel syntax. \`${o[0]} ${nm(a)}, ${nm(c)}\` is written with the opcode \`${raw(o[dir], 2)}\`${w ? ', after a `48` for 64 bits' : ''}. What is its ModRM byte?`, B(b), ['Both are registers, so mod is 3, or `11`.', `With \`${raw(o[dir], 2)}\`, reg is the ${dir === 1 ? 'second' : 'first'} operand, ${nm(reg)}, number ${reg}: \`${three(reg)}\`. rm is ${nm(rm)}, number ${rm}: \`${three(rm)}\`.`, `\`11 ${three(reg)} ${three(rm)}\` is ${low(b)}`], { low: true, hint: 'one byte, in hex' }), ...code(`${ways(o)}\n${NUM}`) };
  }],
  [1700, 45, (r) => {
    const o = pick(r, OPS), dir = int(r, 1, 2), [reg, rm] = sample(r, range(8), 2), w = r() < 0.65, nm = (i, big = w) => (big ? `r${RN[i]}` : E(i)), b = [...(w ? [0x48] : []), o[dir], 0xc0 | reg << 3 | rm], t = (x, y, big) => `\`${o[0]} ${nm(x, big)}, ${nm(y, big)}\``, right = dir === 1 ? [rm, reg] : [reg, rm];
    return { ...choice(r, `Which x86-64 instruction is \`${hb(b)}\`?`, t(...right, w), [t(right[1], right[0], w), t(...right, !w), t(right[1], right[0], !w)], [w ? '`48` is a prefix that says 64 bits, so these are the r names.' : 'There is no `48` in front, so these are the 32-bit e names.', `${low(b.at(-1))} is \`${split(b.at(-1))}\`: two registers, reg ${reg} and rm ${rm}.`, `\`${raw(o[dir], 2)}\` puts ${dir === 1 ? 'rm first, as the one that changes or is compared' : 'reg first, as the one that changes or is compared'}.`]), ...code(`${ways(o)}\n${NUM}`) };
  }],
  [1850, 55, (r) => {
    const load = r() < 0.6, w = r() < 0.5, reg = pick(r, [0, 1, 2, 3, 6, 7]), rm = pick(r, [0, 1, 2, 3, 5, 5, 6, 7]), wide4 = r() < 0.25, d = wide4 ? (r() < 0.5 ? -1 : 1) * int(r, 0x81, 0x7ff) : r() < 0.6 ? -4 * int(r, 1, 32) : 4 * int(r, 1, 31); if (reg === rm) return null;
    const b = [...(w ? [0x48] : []), load ? 0x8b : 0x89, (wide4 ? 0x80 : 0x40) | reg << 3 | rm, ...bytesLE(wrap(d, 64), wide4 ? 4 : 1)], base = rm === 5 ? 0x7ffc00000000n + (between(r, 0x100000n, 0x2ffffffn) << 4n) : 0x550000000000n + (between(r, 0x10000000n, 0xfffffff0n) << 8n) + B(16 * int(r, 0, 15));
    return { ...hexq(`x86-64: \`r${RN[rm]}\` is ${low(base)}. Which address does \`${hb(b)}\` ${load ? 'read' : 'write'}?`, base + B(d), [`ModRM ${low(b[w ? 2 : 1], 2)} is \`${split(b[w ? 2 : 1])}\`: mod ${wide4 ? 2 : 1}, reg ${reg}, rm ${rm}. So the memory is \`[r${RN[rm]}+disp${wide4 ? 32 : 8}]\`.`, `The distance ${wide4 ? 'bytes' : 'byte'} \`${hb(bytesLE(wrap(d, 64), wide4 ? 4 : 1))}\` ${wide4 ? 'are' : 'is'} signed: ${d < 0 ? '−' : ''}${low(Math.abs(d))}.`, `${low(base)} ${disp(d)} = ${low(base + B(d))}`, `In Intel syntax: \`mov ${load ? `${w ? `r${RN[reg]}` : E(reg)}, [r${RN[rm]}${tight(d)}]` : `[r${RN[rm]}${tight(d)}], ${w ? `r${RN[reg]}` : E(reg)}`}\`.`], { low: true }), ...code(`${ways(OPS[0])}\n${MOD}\n${NUM}`) };
  }],
  [1950, 65, (r) => {
    const s = int(r, 0, 3), [base, idx] = sample(r, [0, 1, 2, 3, 6, 7], 2), reg = pick(r, [0, 1, 2]), d = r() < 0.4 ? 4 * int(r, 1, 31) : 0, w = s === 3, b = [...(w ? [0x48] : []), 0x8b, (d ? 0x40 : 0) | reg << 3 | 4, s << 6 | idx << 3 | base, ...(d ? [d] : [])], pb = 0x550000000000n + (between(r, 0x10000000n, 0xfffffff0n) << 8n) + B(16 * int(r, 0, 15)), i = int(r, 2, 30), a = pb + B(i << s) + B(d), sib = s << 6 | idx << 3 | base;
    return { ...hexq(`x86-64: \`r${RN[base]}\` is ${low(pb)} and \`r${RN[idx]}\` is ${i}. Which address does \`${hb(b)}\` read?`, a, [`ModRM ${low(b[w ? 2 : 1], 2)} is \`${split(b[w ? 2 : 1])}\`: rm 4 means a SIB byte comes next${d ? ', and mod 1 a distance byte after that' : ''}.`, `SIB ${low(sib, 2)} is \`${split(sib)}\`: scale 2 to the power ${s}, or ${1 << s}, index ${idx} and base ${base}.`, `So it reads \`[r${RN[base]}+r${RN[idx]}*${1 << s}${d ? `+${low(d)}` : ''}]\`.`, `${i} × ${1 << s}${d ? ` + ${d}` : ''} = ${(i << s) + d} = ${low((i << s) + d)}, and ${low(pb)} + ${low((i << s) + d)} = ${low(a)}.`], { low: true }), ...code(`${ways(OPS[0])}\n${MOD}\n${SIB}\n${NUM}`) };
  }],
  [2050, 80, (r) => {
    const load = r() < 0.5, w = r() < 0.6, reg = pick(r, FREE), rm = pick(r, [0, 1, 2, 3, 5, 5, 6, 7]), d = r() < 0.55 ? -4 * int(r, 1, 32) : 4 * int(r, 1, 31); if (reg === rm) return null; const nm = w ? `r${RN[reg]}` : E(reg), m = `[r${RN[rm]}${tight(d)}]`, line = load ? `mov ${nm}, ${m}` : `mov ${m}, ${nm}`, b = encode(line), mr = 0x40 | reg << 3 | rm;
    return { ...byteq(`x86-64, Intel syntax. Write the machine code of \`${line}\`, with a 1-byte distance.`, b, [`${w ? '64 bits, so `48` comes first' : '32 bits, so no prefix'}. The register is ${load ? 'read into, so `8b`' : 'the source, so `89`'}.`, `mod 1, reg ${reg} for ${nm}, rm ${rm} for r${RN[rm]}: \`${split(mr)}\` is ${low(mr)}.`, `The distance ${disp(d).replace(/^\+ /, '').replace('− ', '−')} is the byte ${low(d & 255, 2)}.`, `Together: ${hb(b)}`]), ...code(`${ways(OPS[0])}\n48 in front: 64 bits\n${MOD}\n${NUM}`) };
  }],
  [2200, 85, (r) => {
    const W = r() < 0.8, R = int(r, 0, 1), X = int(r, 0, 1), Bb = int(r, 0, 1); if (R + X + Bb === 0) return null; const s = int(r, 0, 3), g = int(r, 0, 7), i = int(r, 0, 7), b = int(r, 0, 7), d = 8 * int(r, 1, 15), rex = 0x40 | (W ? 8 : 0) | R << 2 | X << 1 | Bb, bytes = [rex, 0x8b, 0x40 | g << 3 | 4, s << 6 | i << 3 | b, d]; if ((i | X << 3) === 4) return null;
    const G = g | R << 3, I = i | X << 3, A = b | Bb << 3, n = (k) => (W ? R8N(k) : k < 8 ? E(k) : `r${k}d`);
    return { ...nums(`\`${hb(bytes)}\` is an x86-64 load from \`[base+index*scale+disp]\`. Give the numbers of the register it fills, of the base and of the index, from 0 to 15, and the scale.`, [['filled', G], ['base', A], ['index', I], ['scale', 1 << s]], [`REX ${low(rex)} is \`0100 ${(rex & 15).toString(2).padStart(4, '0')}\`: W ${W ? 1 : 0}, R ${R}, X ${X}, B ${Bb}. Each of R, X and B is worth 8.`, `ModRM ${low(bytes[2], 2)} is \`${split(bytes[2])}\`: reg ${g}${R ? ` + 8 = ${G}` : ''}, and a SIB byte follows.`, `SIB ${low(bytes[3], 2)} is \`${split(bytes[3])}\`: scale ${1 << s}, index ${i}${X ? ` + 8 = ${I}` : ''}, base ${b}${Bb ? ` + 8 = ${A}` : ''}.`, `So it is \`mov ${n(G)}, [${R8N(A)}+${R8N(I)}*${1 << s}+${low(d)}]\`.`]), ...code(`8b mov reg, rm\n${MOD}\n${SIB}\n${REX}`) };
  }],
] };
void signed;
export default { n: 8, title: 'Machine code', skills: [instructions, opcodes, relative, modrm, armWords, armConstants, meaning, exceptions] };
