// Chapter 9, first half: the names objdump adds, AT&T syntax, the plt and got, and what happens at the edges of a function.
import { B, between, bytesLE, choice, dec, faulty, heap, hb, hexq, int, lib, list, low, num, nums, pick, range, raw, sample, shuffle, signed } from './lib.js';
import { WORDS, chars, xxd } from './mem.js';
import { XI, code } from './asm.js';
import * as X from './x86.js';
import { arrays, call as runIt, exeAt, lay, pad, print, textAt } from './real.js';

const FN = ['main', 'parse', 'load', 'store', 'check', 'reset', 'update', 'lookup', 'insert', 'remove', 'flush', 'report'], LIBC = ['puts', 'printf', 'malloc', 'free', 'strlen', 'memcpy', 'getenv', 'atoi', 'fopen', 'exit', 'strcmp', 'read'];
/** glibc picks strlen, memcpy and strcmp when a program runs (type i in nm -D), so for those the slot is not load address + nm. */
const FIXED = LIBC.filter((f) => !['strlen', 'memcpy', 'strcmp'].includes(f)).concat('system');
const q = (s) => `\`${s}\``, plus = (n, d) => (d ? `<${n}+${low(d)}>` : `<${n}>`), line = (at, t) => `${raw(at)}: ${pad(t)}`, r32 = (r) => pick(r, ['eax', 'ecx', 'edx', 'esi', 'edi']);
const FILL = [(r) => `mov ${r32(r)}, ${int(r, 1, 90)}`, (r) => `add ${r32(r)}, ${int(r, 1, 90)}`, () => 'mov rbx, rdi', () => 'mov rdi, rbx', (r) => `mov ${r32(r)}, [rbx+${4 * int(r, 1, 9)}]`, () => 'test eax, eax', () => 'mov esi, eax', (r) => `xor ${pick(r, ['eax, eax', 'esi, esi', 'edx, edx'])}`, (r) => `lea ${pick(r, ['rsi', 'rdx'])}, [rbx+${8 * int(r, 1, 9)}]`], INNER = FILL.filter((_, i) => i !== 2);
/** Lines for a leaf function, which does not touch rbx. */
const LEAF = [0, 1, 5, 6, 7].map((i) => FILL[i]).concat((r) => `mov ${r32(r)}, [rdi+${4 * int(r, 1, 9)}]`, (r) => `lea ${pick(r, ['rsi', 'rdx'])}, [rdi+${8 * int(r, 1, 9)}]`);

// ---------- <main+0x1f>
const names = { id: 'listing-names', lesson: '9', name: 'Names in angle brackets', rungs: [
  [1100, 25, (r) => {
    const f = pick(r, FN), at = exeAt(r), o = int(r, 0x11, 0xf0), op = pick(r, ['jmp', 'je', 'jne', 'jle']), t = q(`${pad(`${op} ${raw(at + B(o))}`)} ${plus(f, o)}`);
    return r() < 0.5 ? hexq(`objdump prints ${t}. At which address does ${q(f)} start?`, at, [`${q(plus(f, o))} means ${low(o)} bytes after the start of ${q(f)}.`, `${low(at + B(o))} − ${low(o)} = ${low(at)}`], { low: true }) : hexq(`${q(f)} starts at ${low(at)}. Which address does objdump call ${q(plus(f, o))}?`, at + B(o), [`It is ${low(o)} bytes after the start of ${q(f)}.`, `${low(at)} + ${low(o)} = ${low(at + B(o))}`], { low: true });
  }],
  [1250, 30, (r) => {
    const f = pick(r, FN), at = exeAt(r), rows = X.listing(['push rbx', 'mov rbx, rdi', ...range(int(r, 5, 7), () => pick(r, INNER)(r)), 'pop rbx', 'ret'], at), i = int(r, 3, rows.length - 2), o = rows[i].at - at; if (new Set(rows.map((x) => x.text)).size < rows.length) return null;
    return { ...choice(r, `x86-64. Another line jumps to ${q(plus(f, o))}. Which instruction runs there?`, q(rows[i].text), sample(r, rows.filter((x, j) => j !== i && Math.abs(j - i) < 4).map((x) => q(x.text)), 3), [`${q(f)} starts at ${low(at)}, the first line.`, `${low(at)} + ${low(o)} = ${low(rows[i].at)}, and there stands ${q(rows[i].text)}.`]), ...code(`${raw(at, 16)} <${f}>:\n${print(rows)}`) };
  }],
  [1400, 40, (r) => {
    const n = 6, fs = sample(r, FN, n), at = []; let a = exeAt(r); for (let i = 0; i < n; i++) { at.push(a); a += B(16 * int(r, 1, 9)); } const k = int(r, 0, n - 2), size = Number(at[k + 1] - at[k]), o = int(r, 3, size - 6), order = range(n).sort((x, y) => (fs[x] < fs[y] ? -1 : 1));
    return { ...nums(`x86-64. nm prints the address of every function in a program, sorted by name. A crash report has the address ${low(at[k] + B(o))}. In which line of the table does that function stand, counting from 1, and how far into it is the address?`, [['line', order.indexOf(k) + 1], ['bytes into it', o, 16]], ['Look for the largest address that is not above the one you have.', `That is ${low(at[k])}, ${q(fs[k])}. The next function starts at ${low(at[k + 1])}.`, `${low(at[k] + B(o))} − ${low(at[k])} = ${low(o)}, so a debugger would print ${q(plus(fs[k], o))}.`]), ...code(order.map((i) => `${raw(at[i], 16)} T ${fs[i]}`).join('\n')) };
  }],
  [1550, 40, (r) => {
    const ws = sample(r, [...new Set(WORDS)], 5), pct = pick(r, ['%d', '%s', '%u', '%x']), S = ws.map((w, i) => (i % 2 ? `${w}=${pct}` : w)), base = 0x402000n + B(16 * int(r, 1, 0x40)); let at = 0; const pos = S.map((s) => { const p = at; at += s.length + 1; return p; }), k = int(r, 1, 4), b = S.flatMap((s) => [...chars(s), 0]); while (b.length % 8) b.push(0);
    const T = base + B(pos[k]), L = textAt(r) + B(int(r, 0, 15)), wrong = sample(r, S.filter((_, i) => i !== k), 3), qq = (s) => q(`"${s}"`);
    return { ...choice(r, `x86-64. ${low(L)} holds \`lea rdi,[rip+${low(T - L - 7n)}]\`, and objdump adds \`# ${raw(T)} ${plus('_IO_stdin_used', T - 0x402000n)}\`. The dump is of the constants there. Which string does rdi point to?`, qq(S[k]), wrong.map(qq), [`The number after # is the address that rip and the distance make: ${low(T)}.`, `The name only says how far that is from the nearest symbol, at ${low(0x402000n)}. It is not the name of the string.`, `The dump starts at ${low(base)}, so go ${Number(T - base)} bytes in. The string runs to the next 00: ${qq(S[k])}.`]), ...code(xxd(b, { at: base })) };
  }],
  [1700, 45, (r) => {
    const n = 8, v = range(n, () => int(r, 1, 3000)), base = 0x404000n + B(32 * int(r, 2, 0x60)), i = int(r, 2, n - 1), L = textAt(r) + B(int(r, 0, 15)), nm = pick(r, ['table', 'limits', 'sizes', 'costs', 'weights']), l = `mov ${r32(r)}, [rip+${low(base + B(4 * i) - L - 6n)}]`;
    return { ...nums(`x86-64. ${q(nm)} is an array of 4-byte ints, and the dump shows its bytes. objdump prints ${q(X.objdump(l))} and then \`# ${raw(base + B(4 * i))} ${plus(nm, 4 * i)}\`. Which element is read, counting from 0, and what is its value in decimal?`, [['element', i], ['value', v[i]]], [`${q(plus(nm, 4 * i))} is ${low(4 * i)} = ${4 * i} bytes into the array, and an int has 4: element ${i}.`, `At ${low(base + B(4 * i))} stand \`${hb(bytesLE(v[i], 4))}\`, lowest byte first: ${low(v[i])} = ${v[i]}.`]), ...code(xxd(v.flatMap((x) => bytesLE(x, 4)), { at: base })) };
  }],
  [1850, 50, (r) => {
    const f = pick(r, FN), fa = 0x1000n + B(16 * int(r, 0x11, 0x7f)), base = heap(r), o = int(r, 0x11, 0xf0), g = pick(r, FN.filter((x) => x !== f)), ga = fa + B(16 * int(r, 0x10, 0x60)), run = base + ga;
    return r() < 0.5 ? hexq(`x86-64, a position independent program: objdump counts its addresses from 0. It has ${q(f)} at ${low(fa)} and ${q(g)} at ${low(ga)}. In the running process ${q(g)} is at ${low(run)}. Where is ${q(plus(f, o))} there?`, base + fa + B(o), [`The program was loaded at ${low(run)} − ${low(ga)} = ${low(base)}.`, `${low(base)} + ${low(fa)} + ${low(o)} = ${low(base + fa + B(o))}`], { low: true }) : hexq(`x86-64, a position independent program: objdump counts its addresses from 0. It has ${q(g)} at ${low(ga)}. In the running process ${q(g)} is at ${low(run)}, and it crashes at ${low(base + fa + B(o))}. Which address do you look up in the listing of objdump?`, fa + B(o), [`The program was loaded at ${low(run)} − ${low(ga)} = ${low(base)}.`, `${low(base + fa + B(o))} − ${low(base)} = ${low(fa + B(o))}`], { low: true });
  }],
  [1950, 60, (r) => {
    const base = heap(r), fa = 0x1000n + B(16 * int(r, 0x11, 0x7f)), [f, ...cs] = sample(r, FN, 5), T = cs.map((_, i) => fa + B(16 * int(r, 0x10 + 8 * i, 0x17 + 8 * i))), L = ['push rbx', 'mov rbx, rdi']; cs.forEach((c, i) => { L.push(`call ${low(T[i])}`); if (r() < 0.6 || i === 3) L.push(pick(r, ['mov rdi, rbx', 'mov esi, eax', 'add ebx, eax', 'mov edi, eax'])); }); L.push('pop rbx', 'ret');
    const rows = X.listing(L, fa), who = Object.fromEntries(T.map((t, i) => [raw(t), cs[i]])), calls = rows.filter((x) => x.line.startsWith('call')), k = int(r, 0, 3), ret = calls[k].at + 5n;
    return { ...choice(r, `x86-64. ${q(f)}, in a program loaded at ${low(base)}, has called another function that is still running. The return address on the stack is ${low(base + ret)}. Which function did ${q(f)} call?`, q(cs[k]), cs.filter((_, i) => i !== k).map(q), [`Take the load address away: ${low(base + ret)} − ${low(base)} = ${low(ret)}.`, `A return address is that of the line after the call. The call before it is at ${low(calls[k].at)}.`, `It calls ${q(cs[k])}.`]), ...code(rows.map((x) => { const m = x.text.match(/^call (\w+)$/); return `${raw(x.at)}: ${pad(x.text)}${m ? ` <${who[m[1]]}>` : ''}`; }).join('\n')) };
  }],
] };

// ---------- AT&T syntax
const AT = 'x86-64, AT&T syntax, as plain `objdump -d` prints it.', R6 = ['rax', 'rcx', 'rdx', 'rbx', 'rsi', 'rdi', 'r8', 'r9'], att = (l) => X.objdumpAtt(l), shown = (L) => L.map((l) => pad(att(l))).join('\n');
const attRows = (L, base) => lay(L, base).map((x) => ({ ...x, text: x.text.includes('<') ? x.text : att(x.line) }));
const attOutput = { id: 'att-output', lesson: '9.1', name: 'Reading AT&T syntax', rungs: [
  [1200, 30, (r) => {
    const [b, i] = sample(r, R6, 2), g = r32(r), s = pick(r, [2, 4, 8]), d = 4 * int(r, 1, 12), m = (x, y) => `[${x}+${y}*${s}+${d}]`, load = r() < 0.5, mk = (l, x, y) => (l ? `mov ${g}, ${m(x, y)}` : `mov ${m(x, y)}, ${g}`), o = (...a) => q(X.objdump(mk(...a)));
    return choice(r, `Plain \`objdump -d\` shows AT&T syntax. Which line of Intel syntax is ${q(att(mk(load, b, i)))}?`, o(load, b, i), [o(!load, b, i), o(load, i, b), o(!load, i, b)], ['AT&T writes the source first and the destination last. Intel is the other way round.', `\`${low(d)}(%${b},%${i},${s})\` is distance, base, index, scale: \`[${b}+${i}*${s}+${low(d)}]\`.`]);
  }],
  [1350, 40, (r) => {
    const [b, i, g] = sample(r, R6, 3), s = pick(r, [1, 2, 4, 8]), d = 4 * int(r, 1, 30) * (r() < 0.35 ? -1 : 1), vb = B(16 * int(r, 0x100, 0x3ff0)) + 0x600000n, vi = int(r, 2, 30), t = vi * s + d, a = vb + B(t); if (t === 0) return null;
    return hexq(`${AT} ${b} is ${low(vb)} and ${i} is ${vi}. Which address does ${q(att(`mov ${g}, [${b}+${i}*${s}${d < 0 ? '-' : '+'}${Math.abs(d)}]`))} read?`, a, ['`d(%b,%i,s)` stands for b + i × s + d.', `${vi} × ${s} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${dec(t)}, which is ${t < 0 ? '−' : ''}${low(Math.abs(t))}.`, `${low(vb)} ${t < 0 ? '−' : '+'} ${low(Math.abs(t))} = ${low(a)}`], { low: true });
  }],
  [1500, 50, (r) => {
    const [cc, w] = pick(r, [['l', 'less than'], ['g', 'greater than'], ['le', 'at most'], ['ge', 'at least']]), a = int(r, 2, 90), b = int(r, 2, 90), y = int(r, 10, 60), x = y + pick(r, [-1, 1]) * int(r, 1, 9), L = [`mov eax, ${a}`, `mov edx, ${b}`, 'cmp edi, esi', `cmov${cc} eax, edx`, 'ret'], f = (u, v) => Number(X.run(L, { regs: { edi: u, esi: v } }).get('eax')); if (a === b) return null;
    return { ...nums(`${AT} What does this return in eax when edi is ${x} and esi is ${y}? And when edi is ${y} and esi is ${x}?`, [[`edi ${x}, esi ${y}`, f(x, y)], [`edi ${y}, esi ${x}`, f(y, x)]], ['`cmp %esi,%edi` is `cmp edi,esi` in Intel syntax: edi is compared with esi.', `So ${q(att(`cmov${cc} eax, edx`))} moves edx into eax when edi is ${w} esi.`, `That is ${f(x, y) === b} for ${x} and ${y}, and ${f(y, x) === b} for ${y} and ${x}.`]), ...code(shown(L)) };
  }],
  [1600, 55, (r) => {
    const two = r() < 0.4, kind = two ? 'word' : 'byte', W = two ? 16 : 8, x = two ? int(r, 0x8001, 0xfff0) : int(r, 0x81, 0xfe), sg = Number(signed(x, W)), n = int(r, 1, 60), L = [`movzx eax, ${kind} ptr [rdi]`, `movsx edx, ${kind} ptr [rdi]`, 'add eax, edx', `add edx, ${n}`, 'ret'], o = x + sg;
    return { ...nums(`${AT} At the address in rdi ${two ? 'are the bytes' : 'is the byte'} \`${hb(two ? bytesLE(x, 2) : [x])}\`. What are eax and edx at the ret, as signed decimals?`, [['eax', o], ['edx', sg + n]], [`\`movz${two ? 'w' : 'b'}l\` reads a ${two ? 'word, 2 bytes,' : 'byte'} into a long, 4 bytes, and fills up with zeros: ${low(x)} = ${x}.`, `\`movs${two ? 'w' : 'b'}l\` fills up with the sign bit: ${x} − ${2 ** W} = ${dec(sg)}.`, `eax is ${x} + (${dec(sg)}) = ${dec(o)}, and edx is ${dec(sg)} + ${n} = ${dec(sg + n)}.`]), ...code(shown(L)) };
  }],
  [1700, 60, (r) => {
    const i = int(r, 8, 20), base = B(16 * int(r, 0x100, 0x3ff0)) + 0x600000n, s = pick(r, [4, 8]), long = r() < 0.5, L = ['mov eax, edi', `sub eax, ${i}`, ...(long ? ['cdqe', `lea rax, [rsi+rax*${s}]`] : ['movsxd rdx, eax', `lea rax, [rsi+rdx*${s}]`]), 'ret'], e = int(r, 0, 7), a = base + B(s * (e - i));
    return { ...hexq(`${AT} edi is ${e} and rsi is ${low(base)}. What is in rax at the ret?`, a, [`The second line takes ${i} from eax: ${e} − ${i} = ${dec(e - i)}.`, long ? '`cltq` widens eax to rax and keeps the sign. Intel syntax calls it cdqe.' : '`movslq` moves a long, 4 bytes, into a quad, 8 bytes, and keeps the sign. Intel syntax calls it movsxd.', `${dec(e - i)} × ${s} = ${dec(s * (e - i))}, and ${low(base)} − ${low(s * (i - e))} = ${low(a)}.`], { low: true }), ...code(shown(L)) };
  }],
  [1850, 90, (r) => {
    const t = pick(r, arrays.filter((_, i) => i !== 7 && i !== 8))(r); if (!t) return null; const rows = attRows(t.L, exeAt(r)), o = runIt(rows, t); if (Math.abs(o.eax) > 200000) return null;
    return { ...num(`${AT} gcc ${t.flag} made this function f from C. ${t.say}`, o.eax, [t.idea, t.tell(o), `So it returns ${dec(o.eax)}.`]), ...code(print(rows)) };
  }],
  [1950, 80, (r) => {
    const [a, b, c, e] = sample(r, ['eax', 'ecx', 'edx', 'esi', 'edi'], 4), [u, v] = sample(r, ['rdi', 'rsi', 'rbx', 'r8'], 2), d = 4 * int(r, 1, 9), s = pick(r, [4, 8]), t = (l) => q(att(l));
    const lines = [`${t(`sub ${a}, ${b}`)} makes ${a} = ${a} − ${b}`, `${t(`cmp ${c}, ${e}`)} and then \`jl\` jumps when ${c} is less than ${e}`, `${t(`movzx ${b}, byte ptr [${u}+${d}]`)} reads 1 byte and writes all of ${b}`, `${t(`lea r9, [${u}+${v}*${s}+${d}]`)} makes r9 = ${u} + ${v} × ${s} + ${d}`, `${t(`inc dword ptr [${v}+${d}]`)} adds 1 to a number of 4 bytes`];
    return faulty(r, { claim: 'Each line reads one piece of x86-64 code in AT&T syntax, on its own.', lines, tip: 'The source comes first. `d(b,i,s)` is b + i × s + d, and the letters b, w, l and q are 1, 2, 4 and 8 bytes.',
      faults: [[0, `${t(`sub ${a}, ${b}`)} makes ${a} = ${b} − ${a}`, 'The last operand is the one it takes away from', `It is \`sub ${a},${b}\` in Intel syntax: ${a} −= ${b}.`], [1, `${t(`cmp ${c}, ${e}`)} and then \`jl\` jumps when ${e} is less than ${c}`, 'A compare looks at the last operand first', `It asks if ${c} is less than ${e}.`], [2, `${t(`movzx ${b}, byte ptr [${u}+${d}]`)} reads 4 bytes and writes the low byte of ${b}`, 'The first size letter is that of the source', 'z, b and l say: fill with zeros, from a byte, to a long.'], [3, `${t(`lea r9, [${u}+${v}*${s}+${d}]`)} makes r9 = ${v} + ${u} × ${s} + ${d}`, 'In the brackets the base comes before the index', `The scale belongs to ${v}.`], [4, `${t(`inc dword ptr [${v}+${d}]`)} adds 1 to a number of 8 bytes`, 'The letter at the end of the name gives the size', 'l is a long, and that is 4 bytes in AT&T syntax.']] });
  }],
] };

// ---------- The plt and the got
const LX = 'x86-64 Linux.', stubAt = (r) => 0x401020n + B(16 * int(r, 1, 0x20)), slotAt = (r) => 0x404000n + B(8 * int(r, 3, 0x30)), fnIn = (r, L) => L + B(16 * int(r, 0x2800, 0x18000));
const jm = (at, slot) => `jmp qword ptr [rip+${low(slot - at - 6n)}]`, stubLine = (at, slot) => line(at, X.objdump(jm(at, slot)));
const plt = { id: 'plt-got', lesson: '9.2', name: 'Calls into libraries: plt and got', rungs: [
  [1350, 35, (r) => {
    const at = stubAt(r), slot = slotAt(r), f = pick(r, LIBC), l = jm(at, slot);
    return { ...hexq(`${LX} This is the stub of ${q(f)} in the plt. At which address in the got does it find the address of ${q(f)}?`, slot, [`The jmp is 6 bytes long, so rip is ${low(at)} + 6 = ${low(at + 6n)}.`, `${low(at + 6n)} + ${low(slot - at - 6n)} = ${low(slot)}. The 8 bytes there are the address it jumps to.`], { low: true }), ...code(`${raw(at, 16)} <${f}@plt>:\n${raw(at)}: ${hb(X.encode(l))}\n        ${X.objdump(l)}`) };
  }],
  [1500, 40, (r) => {
    const at = stubAt(r), slot = slotAt(r), fs = sample(r, LIBC, int(r, 5, 7)), k = int(r, 2, fs.length - 1);
    return { ...nums(`${LX} In this program the stubs of the plt are 16 bytes apart and the slots of the got 8, both in the order below. The stub of ${q(fs[0])} is at ${low(at)} and its slot at ${low(slot)}. Where are the stub and the slot of ${q(fs[k])}?`, [['stub', at + B(16 * k), 16], ['slot', slot + B(8 * k), 16]], [`${q(fs[k])} is ${k} places after ${q(fs[0])}.`, `Its stub is at ${low(at)} + ${k} × 16 = ${low(at + B(16 * k))}.`, `Its slot is at ${low(slot)} + ${k} × 8 = ${low(slot + B(8 * k))}.`]), ...code(fs.map((f, i) => `${i + 1}. ${f}`).join('\n')) };
  }],
  [1650, 50, (r) => {
    const at = stubAt(r), slot = slotAt(r), fs = sample(r, LIBC, 4), order = shuffle(r, range(4)), k = int(r, 0, 3), stubs = range(4, (i) => at + B(16 * i)), S = (i) => slot + B(8 * order[i]);
    return { ...choice(r, `${LX} The top shows stubs of the plt without their names. \`objdump -R\`, below, lists which function belongs in which slot of the got. Which function does \`call ${raw(stubs[k])}\` reach?`, q(fs[order[k]]), fs.filter((_, i) => i !== order[k]).map(q), [`The stub at ${low(stubs[k])} jumps through the slot ${low(S(k))}.`, `The list has ${q(fs[order[k]])} for that slot.`]), ...code(`${stubs.map((s, i) => `${stubLine(s, S(i))}\n        # ${raw(S(i))}`).join('\n')}\n\n${fs.map((f, i) => `${raw(slot + B(8 * i), 16)} R_X86_64_JUMP_SLOT ${f}`).join('\n')}`) };
  }],
  [1800, 55, (r) => {
    const p0 = 0x401020n, n = 5, slot = slotAt(r), L = lib(r), done = range(n, () => r() < 0.5), fs = sample(r, LIBC, n), v = done.map((d, i) => (d ? fnIn(r, L) : p0 + B(16 * (i + 1) + 6))), k = int(r, 0, n - 1), c = done.filter(Boolean).length; if (c === 0 || c === n) return null;
    return { ...nums(`${LX} This program fills its got lazily: until a function is first called, its slot points back into the plt, which starts at ${low(p0)}. The dump shows the slots of ${list(fs.map(q))}, in that order. How many of them have been called already? And where does the stub of ${q(fs[k])} jump now?`, [['called', c], ['jumps to', v[k], 16]], ['A slot that was filled in holds an address in the library, 0x7f and so on. One that was not still holds an address in the plt.', `The slots hold ${v.map((x) => low(x)).join(', ')}.`, `So ${c} ${c === 1 ? 'was' : 'were'} called. The slot of ${q(fs[k])} is number ${k + 1}: ${low(v[k])}.`]), ...code(xxd(v.flatMap((x) => bytesLE(x, 8)), { at: slot })) };
  }],
  [1950, 70, (r) => {
    const at = stubAt(r), slot = slotAt(r), L = lib(r), order = shuffle(r, range(4)), v = range(4, () => fnIn(r, L)), stubs = range(3, (i) => at + B(16 * i)), j = int(r, 0, 2), from = at + B(16 * int(r, 0x20, 0x80)) + B(int(r, 0, 15)), d = from + 5n - stubs[j], S = slot + B(8 * order[j]), to = v[order[j]];
    return { ...hexq(`${LX} At ${low(from)} is a call with the bytes \`${hb(X.encode(`call ${low(stubs[j])}`, from))}\`. The listing shows stubs of the plt, and the dump their got, already filled in. Which address in the library does the call reach?`, to, [`The call goes to ${low(from + 5n)} − ${low(d)} = ${low(stubs[j])}, a stub.`, `That jumps through ${low(stubs[j] + 6n)} + ${low(S - stubs[j] - 6n)} = ${low(S)}.`, `The 8 bytes there are ${low(to)}, lowest byte first.`], { low: true }), ...code(`${stubs.map((s, i) => stubLine(s, slot + B(8 * order[i]))).join('\n')}\n\n${xxd(v.flatMap((x) => bytesLE(x, 8)), { at: slot })}`) };
  }],
  [2050, 60, (r) => {
    const [f, g] = sample(r, FIXED, 2), L = lib(r), a = fnIn(r, 0n), b = fnIn(r, 0n), slot = slotAt(r); if (a === b) return null;
    return { ...hexq(`${LX} This is the got slot of ${q(f)} in a running process, already filled in. For the library's own file, \`nm -D\` gives ${q(f)} at ${low(a)} and ${q(g)} at ${low(b)}. Where is ${q(g)} in the process?`, L + b, [`The slot holds ${low(L + a)}.`, `So the library was loaded at ${low(L + a)} − ${low(a)} = ${low(L)}. A load address ends in 000.`, `${low(L)} + ${low(b)} = ${low(L + b)}`], { low: true }), ...code(xxd(bytesLE(L + a, 8), { at: slot })) };
  }],
  [2150, 110, (r) => {
    const f = pick(r, LIBC), n = int(r, 0, 9), at = 0x401030n + B(16 * n), slot = slotAt(r), c = at + B(16 * int(r, 0x20, 0x90)) + B(int(r, 0, 15));
    const lines = [`The call pushes ${low(c + 5n)}`, `The slot ${low(slot)} still holds ${low(at + 6n)}`, `Next, ${low(n)} is pushed and the linker runs`, `It writes the address of ${q(f)} to the slot`, `${q(f)} returns to ${low(c + 5n)}`, 'The next call does without the linker'];
    return { ...faulty(r, { claim: `Lazy got, x86-64: the first call of ${q(f)}, 5 bytes at ${low(c)}, and the next.`, lines, tip: 'The slot is a pointer. At first it points back into the plt, and after the first call to the function.',
      faults: [[0, `The call pushes ${low(at + 6n)}`, 'A call pushes the address of the line after itself', `That is ${low(c)} + 5 = ${low(c + 5n)}.`], [1, `The slot ${low(slot - 6n)} still holds ${low(at + 6n)}`, 'The distance counts from the end of the jmp', `${low(at + 6n)} + ${low(slot - at - 6n)} = ${low(slot)}.`], [1, `The slot ${low(slot)} holds the code of ${q(f)}`, 'The slot holds an address and no code', 'The jmp has square brackets: it reads 8 bytes there and goes where they say.'], [3, `It writes the address of ${q(f)} over the call`, 'Code is not changed, only the slot in the data is', `The address goes to ${low(slot)}.`], [4, `${q(f)} returns to ${low(at + 11n)}`, 'A jmp leaves no return address', `The one on the stack is that of the call, ${low(c + 5n)}.`], [5, 'The next call goes through the linker again', 'The slot keeps what was written to it', `It holds the address of ${q(f)} now.`]] }), ...code(`${stubLine(at, slot)}\n${line(at + 6n, `push ${low(n)}`)}\n${line(at + 11n, 'jmp 401020')}`) };
  }],
] };

// ---------- Fillers, tail calls, frames
const edges = { id: 'function-edges', lesson: '9.3', name: 'Fillers, tail calls and frames', rungs: [
  [1200, 35, (r) => {
    const a = int(r, 3, 40), [n, m] = sample(r, [2, 3, 4, 5, 6, 7, 8, 9], 2), W = shuffle(r, [`add eax, ${int(r, 2, 30)}`, `imul eax, eax, ${int(r, 2, 9)}`, `sub eax, ${int(r, 1, 9)}`]).slice(0, 2), all = [`mov eax, ${a}`, `nop ${n}`, W[0], `nop ${m}`, W[1], 'ret'], f = (L) => dec(signed(X.run([...L, 'ret']).get('eax'), 32)), v = X.run(all).get('eax');
    return { ...num(`${XI} What is in eax at the ret, in decimal?`, signed(v, 32), [`A nop does nothing, whatever stands after it: it reads no memory and changes no register.${n === 2 || m === 2 ? ' `xchg ax,ax` is a nop of 2 bytes.' : ''}`, `So only the others count: ${a}, then ${f([all[0], W[0]])}, then ${f([all[0], ...W])}.`]), ...code(all.map((l) => pad(X.objdump(l))).join('\n')) };
  }],
  [1350, 45, (r) => {
    const [f, g] = sample(r, FN, 2), at = exeAt(r), rows = X.listing([...range(int(r, 3, 6), () => pick(r, LEAF)(r)), 'ret'], at), end = rows.at(-1).at + 1n, gap = Number((16n - end % 16n) % 16n); if (gap < 2) return null; const parts = gap <= 11 ? [gap] : [11, gap - 11]; let a = end; const fill = parts.map((n) => { const x = { at: a, bytes: X.encode(`nop ${n}`) }; a += B(n); return x; });
    return { ...nums(`x86-64. ${q(f)} starts at ${low(at)}. These are its last two lines and the filler after them. ${q(g)} follows. How many bytes does ${q(f)} have itself, and at which address does ${q(g)} start?`, [[`bytes of ${f}`, end - at], [`start of ${g}`, a, 16]], [`The \`c3\` at ${low(end - 1n)} is the ret, 1 byte long, so ${q(f)} ends just before ${low(end)}.`, `${low(end)} − ${low(at)} = ${low(end - at)} = ${end - at}.`, `The filler has ${parts.join(' + ')}${parts.length > 1 ? ` = ${gap}` : ''} bytes. ${low(end)} + ${gap} = ${low(a)}, a multiple of 16.`]), ...code([...rows.slice(-2), ...fill].map((x) => `${raw(x.at)}: ${hb(x.bytes)}`).join('\n')) };
  }],
  [1500, 50, (r) => {
    const sp = 0x7ffc00000008n + (between(r, 0x100000n, 0x2ffffffn) << 4n), [g, h] = sample(r, FN.slice(1), 2), k = pick(r, [0x10, 0x20, 0x30]), tail = r() < 0.5, [open, shut, d, took] = pick(r, [[['push rbx', 'mov rbx, rdi'], ['pop rbx'], 8, 'The push takes 8'], [[`sub rsp, ${low(k + 8)}`], [`add rsp, ${low(k + 8)}`], k + 8, `The sub takes ${low(k + 8)}`], [['push rbp', 'push rbx', `sub rsp, ${low(k - 8)}`], [`add rsp, ${low(k - 8)}`, 'pop rbx', 'pop rbp'], k + 8, `Two pushes take 16 and the sub ${low(k - 8)}, together ${low(k + 8)}`], [['push rbp', 'mov rbp, rsp', `sub rsp, ${low(k)}`], ['leave'], k + 8, `The push takes 8 and the sub ${low(k)}, together ${low(k + 8)}`]]);
    const L = [...open, `call ${g}`, open.includes('mov rbx, rdi') ? 'mov rdi, rbx' : 'mov edi, eax', ...(tail ? [...shut, `jmp ${h}`] : [`call ${h}`, ...shut, 'ret'])], inG = sp - B(d) - 8n;
    return { ...nums(`${XI} rsp is ${low(sp)} when f begins. What is rsp at the first instruction of ${q(g)}, and at the first of ${q(h)}?`, [[`in ${g}`, inG, 16], [`in ${h}`, tail ? sp : inG, 16]], [`${took}, and the call pushes 8 more: ${low(sp)} − ${low(d + 8)} = ${low(inG)}.`, ...(tail ? [`Before the jmp, f gives all its room back${shut[0] === 'leave' ? ' with `leave`' : ''}, and a jmp pushes nothing.`, `So ${q(h)} starts with ${low(sp)}, just as f did. This is a tail call.`] : [`The ret of ${q(g)} takes the return address off the stack again.`, `${q(h)} is called too, while f still has its room, and that call also pushes 8. So rsp is the same: ${low(inG)}.`])]), ...code(`f:\n${L.map((l) => `  ${pad(/^(call|jmp)/.test(l) ? l : X.objdump(l))}`).join('\n')}`) };
  }],
  [1650, 50, (r) => {
    const [f, g] = sample(r, FN.slice(1), 2), fa = exeAt(r) + 0x400n, ga = fa - B(16 * int(r, 2, 9)), la = ga - 0x40n, kind = pick(r, [0, 1, 1, 2, 2, 3]), n = int(r, 1, 9), who = pick(r, [[g], ['log', g], ['log', g, f], [g, f]][kind]), F = X.listing([['mov esi, edi', `add edi, ${n}`, `jmp ${low(ga)}`], ['push rbx', 'mov rbx, rdi', `call ${low(la)}`, 'mov rdi, rbx', 'pop rbx', `jmp ${low(ga)}`], ['push rbx', 'mov rbx, rdi', `call ${low(la)}`, 'mov rdi, rbx', `call ${low(ga)}`, `add eax, ${n}`, 'pop rbx', 'ret'], ['sub rsp, 8', `call ${low(ga)}`, `add eax, ${n}`, 'add rsp, 8', 'ret']][kind], fa), M = X.listing(['mov edi, ebx', `call ${low(fa)}`, 'add ebx, eax'], fa + B(16 * int(r, 4, 20)) + B(int(r, 0, 15))), c = M[1].at, N = { [raw(ga)]: g, [raw(fa)]: f, [raw(la)]: 'log' }, p = (x) => `${raw(x.at)}: ${pad(x.text)}${/^(call|jmp)/.test(x.text) ? ` <${N[x.text.split(' ')[1]]}>` : ''}`;
    const own = F.find((x) => x.text === `call ${raw(who === 'log' ? la : ga)}`), inner = who !== f && own, to = inner ? own.at + 5n : c + 5n;
    return { ...hexq(`x86-64. The first three lines are from \`main\`, which calls ${q(f)} there. The rest is ${q(f)}. To which address does the ret of ${q(who)} go?`, to, inner ? [`${q(f)} reaches ${q(who)} with a call, at ${low(own.at)}.`, `A call is 5 bytes long and pushes the address after it: ${low(own.at)} + 5 = ${low(to)}.`, `So ${q(who)} returns into ${q(f)}. The return address into \`main\` stays on the stack for later.`] : [`The call at ${low(c)} pushes the address after it, ${low(c + 5n)}.`, who === f ? `${q(f)} takes everything else off the stack before its ret, so that address is on top again.` : `${q(f)} goes to ${q(g)} with a jmp, which pushes nothing. So that address is on top of the stack when ${q(g)} starts.`, `${q(who)} returns ${who === f ? '' : 'straight '}to \`main\`, at ${low(c + 5n)}.`], { low: true }), ...code(`${M.map(p).join('\n')}\n\n${F.map(p).join('\n')}`) };
  }],
  [1800, 60, (r) => {
    const fs = ['main', ...sample(r, FN.slice(1), 3)], t = [r() < 0.5, r() < 0.5], frames = (u, v) => fs.filter((_, i) => i === 0 || i === 3 || (i === 1 ? !u : !v)).reverse().join(', '), body = (i) => (t[i - 1] ? `${fs[i]}:\n  ${pick(r, ['mov    edi,esi', 'add    edi,0x1', 'xor    esi,esi'])}\n  jmp    ${fs[i + 1]}` : `${fs[i]}:\n  push   rbx\n  call   ${fs[i + 1]}\n  pop    rbx\n  ret`);
    return { ...choice(r, `${XI} \`main\` calls ${q(fs[1])}, and the program stops inside ${q(fs[3])}. Which functions does the debugger list in its backtrace, innermost first?`, q(frames(...t)), [[!t[0], t[1]], [t[0], !t[1]], [!t[0], !t[1]]].map((x) => q(frames(...x))), ['A backtrace follows the return addresses on the stack.', ...[1, 2].map((i) => (t[i - 1] ? `${q(fs[i])} leaves with a jmp, so no return address into it is on the stack, and it is missing.` : `${q(fs[i])} uses a call, so there is a return address into it.`))]), ...code([1, 2].map(body).join('\n')) };
  }],
  [1950, 60, (r) => {
    const bp = 0x7ffc00000000n + (between(r, 0x100000n, 0x2ffffffn) << 4n), up = bp + B(16 * int(r, 3, 12)), ret = exeAt(r) + B(int(r, 1, 15)), k = int(r, 1, 2), w = range(4, () => between(r, 1, 0x7fffffff)), v = [...w.slice(0, k), up, ret, ...w.slice(2, 3)], base = bp - B(8 * k);
    return { ...nums(`x86-64. rbp is ${low(bp)}, and the next two instructions are \`leave\` and \`ret\`. \`leave\` is \`mov rsp,rbp\` and then \`pop rbp\`. The dump shows this part of the stack. After both, what are rbp, rsp and rip?`, [['rbp', up, 16], ['rsp', bp + 16n, 16], ['rip', ret, 16]], [`\`leave\` sets rsp to ${low(bp)} and pops the 8 bytes there into rbp: ${low(up)}.`, `The ret pops the next 8, at ${low(bp + 8n)}, into rip: ${low(ret)}.`, `Two pops of 8 make rsp ${low(bp)} + 16 = ${low(bp + 16n)}.`]), ...code(xxd(v.flatMap((x) => bytesLE(x, 8)), { at: base })) };
  }],
] };
export default [names, attOutput, plt, edges];
