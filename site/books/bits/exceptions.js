// Chapter 8, the bases that break the ModRM pattern: rsp and r12 need a SIB byte, rbp and r13 a distance.
import { B, between, byteq, choice, hb, hexq, int, low, nums, pick, sample, shuffle } from './lib.js';
import { code } from './asm.js';
import { R64, encode } from './x86.js';

const TAB = '48 8b mov reg, [rm]  48 89 mov [rm], reg\nmod 0 [rm]  1 [rm+disp8]  2 [rm+disp32]\nrm 4: a SIB byte follows\nSIB 24: base 4, no index\nREX 48, and R 4 for reg, B 1 for rm or base', NUM = '0 rax 1 rcx 2 rdx 3 rbx\n4 rsp 5 rbp 6 rsi 7 rdi';
const ODD = ['rsp', 'r12', 'rbp', 'r13'], EASY = ['rax', 'rcx', 'rbx', 'rsi', 'rdi', 'r8', 'r14'], idx = (n) => R64.indexOf(n), tight = (d) => (d ? `${d < 0 ? '-' : '+'}${low(Math.abs(d))}` : ''), three = (n) => n.toString(2).padStart(3, '0');
const reg3 = (r) => pick(r, ['rax', 'rcx', 'rdx', 'rbx', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11', 'r14', 'r15']), base8 = (r) => 0x7ffc00000000n + (between(r, 0x100000n, 0x2ffffffn) << 4n);
/** Why a line has the bytes it has after the ModRM byte. */
const why = (b, d) => { const four = (idx(b) & 7) === 4, five = (idx(b) & 7) === 5; return `\`${b}\` ends in ${three(idx(b) & 7)}${four ? ', the number that calls for a SIB byte' : five && !d ? `, and mod 0 with that number means \`[rip+disp32]\`` : ''}${five && !d ? ', so a distance byte of 0 is written' : d ? `, and the distance takes ${d >= -128 && d <= 127 ? '1 byte' : '4 bytes'}` : ''}.`; };
export default { id: 'modrm-exceptions', lesson: '8.7', name: 'rsp, rbp, r12 and r13 as bases', rungs: [
  [1600, 40, (r) => {
    const picks = shuffle(r, [pick(r, EASY), pick(r, ['rsp', 'r12']), pick(r, ['rbp', 'r13'])]).map((b) => [b, r() < 0.45 ? 8 * int(r, 1, 40) * (r() < 0.3 ? -1 : 1) : 0]), L = picks.map(([b, d]) => encode(`mov rax, [${b}${tight(d)}]`));
    return nums(`x86-64. How many bytes long is \`mov rax, [...]\` with each of these in the brackets, in its shortest form?`, picks.map(([b, d], i) => [`${b}${tight(d)}`, L[i].length]), ['Three bytes are always there: REX, the opcode `8b` and ModRM.', ...picks.map(([b, d], i) => `${why(b, d)} ${L[i].length} bytes: ${hb(L[i])}`)]);
  }],
  [1750, 45, (r) => {
    const b = pick(r, ['rsp', 'rsp', ...ODD]), g = reg3(r), load = r() < 0.6, d = b === 'rsp' ? 8 * int(r, 0, 15) : r() < 0.25 ? 0 : 8 * int(r, 1, 15) * (/bp|13/.test(b) && r() < 0.6 ? -1 : 1), at = base8(r), t = `[${b}${tight(d)}]`, x = encode(load ? `mov ${g}, ${t}` : `mov ${t}, ${g}`), sib = (idx(b) & 7) === 4;
    return { ...hexq(`x86-64: \`${b}\` is ${low(at)}. Which address does \`${hb(x)}\` ${load ? 'read' : 'write'}?`, at + B(d), [`ModRM ${low(x[2], 2)} has rm ${x[2] & 7}${sib ? ', so a SIB byte follows. It is `24`: base 4 and no index' : ''}.`, `REX is ${low(x[0])}${x[0] & 1 ? ', with B on, so the base is 8 more' : ', with B off'}: the base is \`${b}\`.`, `${x[2] >> 6 === 1 ? `mod 1: the distance byte is \`${hb(x.slice(-1))}\`, ${d < 0 ? '−' : ''}${low(Math.abs(d))}` : 'mod 0: there is no distance'}. ${low(at)} ${d < 0 ? '−' : '+'} ${low(Math.abs(d))} = ${low(at + B(d))}`], { low: true }), ...code(`${TAB}\n${NUM}`) };
  }],
  [1850, 50, (r) => {
    const four = r() < 0.5, [lo, hi] = four ? ['rsp', 'r12'] : ['rbp', 'r13'], i = pick(r, [0, 1, 2, 3, 6, 7]), g = [R64[i], R64[i + 8]], R = int(r, 0, 1), X = int(r, 0, 1), d = 8 * int(r, 0, 15) * (!four && r() < 0.5 ? -1 : 1) + 0, load = r() < 0.5, line = (a, b) => { const m = `[${[lo, hi][b]}${tight(d)}]`; return load ? `mov ${g[a]}, ${m}` : `mov ${m}, ${g[a]}`; }, t = (a, b) => `\`${line(a, b)}\``, x = encode(line(R, X));
    return { ...choice(r, `Which x86-64 instruction is \`${hb(x)}\`?`, t(R, X), [t(1 - R, X), t(R, 1 - X), t(1 - R, 1 - X)], [`REX ${low(x[0])} is \`0100 ${(x[0] & 15).toString(2)}\`: W, R, X and B are ${[...(x[0] & 15).toString(2)].join(', ')}.`, `reg is ${i}, and R is ${R}${R ? ', which adds 8' : ''}: \`${g[R]}\`.`, `The base is ${four ? '4, from the SIB byte `24`' : '5, from rm'}, and B is ${X}${X ? ', which adds 8' : ''}: \`${[lo, hi][X]}\`.`]), ...code(`${TAB}\n${NUM}`) };
  }],
  [1950, 65, (r) => {
    const b = pick(r, ODD), g = reg3(r), load = r() < 0.6, d = r() < 0.15 ? 0 : 8 * int(r, 1, 15) * (/bp|13/.test(b) && r() < 0.6 ? -1 : 1), m = `[${b}${tight(d)}]`, line = load ? `mov ${g}, ${m}` : `mov ${m}, ${g}`, x = encode(line), R = idx(g) >> 3, X = idx(b) >> 3;
    return { ...byteq(`x86-64, Intel syntax. Write the machine code of \`${line}\` in its shortest form.`, x, [`REX is \`48\`${R || X ? ` + ${[R ? '4 for R' : '', X ? '1 for B' : ''].filter(Boolean).join(' + ')} = \`${hb([x[0]])}\`` : ''}, and the opcode is \`${hb([x[1]])}\`.`, `${why(b, d)}`, `mod ${x[2] >> 6}, reg ${idx(g) & 7}, rm ${idx(b) & 7}: ModRM is \`${hb([x[2]])}\`.`, `Together: ${hb(x)}`]), ...code(`${TAB}\n${NUM}`) };
  }],
  [2100, 80, (r) => {
    const regs = sample(r, ['rbx', 'rbp', 'rsi', 'rdi', 'r12', 'r13', 'r14'], 3), off = sample(r, [0, 8, 16, 24, 32, 40, 48], 3).sort((a, b) => a - b), f = pick(r, [0x38, 0x48, 0x58]), k = int(r, 0, 2), L = [`sub rsp, ${low(f)}`, ...regs.map((g, i) => `mov [rsp${tight(off[i])}], ${g}`)], X = L.map((l) => encode(l)), at = X.slice(0, k + 1).flat().length;
    return { ...nums(`A function for x86-64 starts with the bytes below. They take room on the stack and save three registers there. At which distance from the new rsp is \`${regs[k]}\` saved, and by how much did rsp go down?`, [['distance', off[k], 16], ['rsp down by', f, 16]], ['`48 83 ec` is sub rsp with a 1-byte constant.', `A save is REX, \`89\`, ModRM and the SIB byte \`24\`, and then a distance byte if mod is 1.`, `\`${regs[k]}\` is number ${idx(regs[k])}, so reg is ${idx(regs[k]) & 7}${idx(regs[k]) > 7 ? ' with R on in REX' : ''}. That is \`${hb(X[k + 1])}\`, ${at} bytes in.`, off[k] ? `Its distance byte is ${low(off[k])}.` : 'mod is 0, so there is no distance: it is 0.']), ...code(`${wrapped(X.flat())}\n\n${TAB}\n${NUM}`) };
  }],
] };
const wrapped = (b) => { const out = []; for (let i = 0; i < b.length; i += 8) out.push(hb(b.slice(i, i + 8))); return out.join('\n'); };