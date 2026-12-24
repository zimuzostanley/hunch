// Chapter 9, second half: the stack protector, division, scalar floating point and jump tables.
import { B, between, bytesLE, choice, dec, faulty, hb, hexq, int, list, low, many, num, nums, pick, range, raw, sample, shuffle, signed, wrap } from './lib.js';
import { chars, xxd } from './mem.js';
import { XI, code } from './asm.js';
import * as X from './x86.js';
import { call as runIt, exeAt, lay, pad, print, textAt } from './real.js';

const O = (l) => pad(X.objdump(l)), show = (L) => L.map((l) => (l.endsWith(':') ? l : O(l))).join('\n'), SP = (r) => 0x7ffc00000000n + (between(r, 0x100000n, 0x2ffffffn) << 4n);
/** Lines set out with addresses. The # comment of a rip-relative line goes on a line of its own, for the width. */
const comment = (rows, nm) => rows.map((x) => `${raw(x.at)}: ${pad(x.text)}${x.to ? `\n        # ${raw(x.to)} <${nm ?? `_IO_stdin_used+${low(x.to - 0x402000n)}`}>` : ''}`).join('\n');

// ---------- The stack protector
const canaryOf = (r) => between(r, 0x1000000000000n, 0x7fffffffffffffn) << 8n | (between(r, 1, 0x7f) << 56n);
/** A frame of gcc: sub rsp, F; a buffer at +b, the canary at +F−16 or +F−8, the return address at +F. */
const frameOf = (r) => { const b = pick(r, [0, 0, 8, 16]), n = pick(r, [16, 24, 32, 40, 48]), c = b + n, F = c + 8 + ((8 - ((c + 8) % 16)) + 16) % 16; return { b, n, c, F }; }, IN = (f) => [`sub rsp, ${low(f.F)}`, 'mov rax, qword ptr fs:0x28', `mov [rsp+${low(f.c)}], rax`, 'xor eax, eax'], OUT = (f) => [`mov rdx, [rsp+${low(f.c)}]`, 'sub rdx, qword ptr fs:0x28'], buf = (f) => (f.b ? `lea rdi, [rsp+${low(f.b)}]` : 'mov rdi, rsp');
const GU = 'x86-64 Linux, gcc.', guard = { id: 'stack-protector', lesson: '9.4', name: 'The stack protector', rungs: [
  [1400, 40, (r) => {
    const f = frameOf(r), sp = SP(r) + 8n;
    return { ...hexq(`${GU} rsp is ${low(sp)} when this function begins. At which address does it keep its copy of the canary?`, sp - B(f.F) + B(f.c), [`\`fs:0x28\` holds the canary of the thread, a random number. The third line puts a copy on the stack.`, `rsp is ${low(sp)} − ${low(f.F)} = ${low(sp - B(f.F))} by then.`, `${low(sp - B(f.F))} + ${low(f.c)} = ${low(sp - B(f.F) + B(f.c))}`], { low: true }), ...code(show(IN(f))) };
  }],
  [1550, 45, (r) => {
    const f = frameOf(r), sp = SP(r), can = canaryOf(r), w = range(f.F / 8 | 0, () => (r() < 0.3 ? 0n : r() < 0.5 ? between(r, 1, 0xffff) : 0x7f0000000000n + between(r, 1n, 0xffffffffffn))), ret = exeAt(r) + B(int(r, 1, 15)); w[f.c / 8] = can; const all = [...w, ret].slice(0, 10);
    return { ...hexq(`${GU} The dump starts at rsp, just after these lines have run. Which number is the canary?`, can, [`The copy is ${low(f.c)} = ${f.c} bytes above rsp, which is ${low(sp)}: at ${low(sp + B(f.c))}.`, `The 8 bytes there are \`${hb(bytesLE(can, 8))}\`, lowest first. On Linux the lowest byte of a canary is always 00.`, low(can, 16)], { low: true, hint: '16 hex digits' }), ...code(`${show(IN(f))}\n\n${xxd(all.flatMap((x) => bytesLE(x, 8)), { at: sp })}`) };
  }],
  [1700, 50, (r) => {
    const f = frameOf(r), at = SP(r) + 8n, now = at - B(f.F);
    return { ...nums(`${GU} rsp is ${low(at)} when f begins with these lines, and rdi then points to an array of char. Where does the array start? And how many bytes after its start lie the canary and the return address of f?`, [['array at', now + B(f.b), 16], ['canary', f.c - f.b], ['return address', f.F - f.b]], [`After the sub, rsp is ${low(now)}. The array starts at rsp + ${low(f.b)} = ${low(now + B(f.b))}.`, `The canary is at rsp + ${low(f.c)}: ${f.c} − ${f.b} = ${f.c - f.b}.`, `The return address was at the top of the stack before the sub, so it is now at rsp + ${low(f.F)}.`, `${f.F} − ${f.b} = ${f.F - f.b}. Writing on past the end of the array meets the canary first.`]), ...code(show([...IN(f), buf(f)])) };
  }],
  [1800, 60, (r) => {
    const f = frameOf(r), d = f.c - f.b, len = d + int(r, 0, 12), hit = Math.max(0, Math.min(8, len + 1 - d)), at = SP(r) + 8n, now = at - B(f.F);
    return { ...nums(`${GU} rsp is ${low(at)} at the start. After these lines a loop copies a string to rdi, zero byte included, with no check. The lowest byte of a canary is 0. How many characters must a string have at least to change it? One has ${len} characters: how many bytes of the canary does it write over, and where does its zero land?`, [['at least', d + 1], ['bytes', hit], ['zero at', now + B(f.b + len), 16]], [`The canary starts ${f.c} − ${f.b} = ${d} bytes after the array.`, `A string of ${d} characters puts its zero on the first byte of the canary, which is 0 already. One more character changes it: ${d + 1}.`, `${len} characters and the zero are ${len + 1} bytes, so ${many(hit, 'byte')} of the canary ${hit === 1 ? 'is' : 'are'} written${hit === 8 ? ', and that is all of it' : ''}.`, `rsp is ${low(at)} − ${low(f.F)} = ${low(now)}, so the array starts at ${low(now + B(f.b))}, and the zero lands ${len} = ${low(len)} bytes on: ${low(now + B(f.b + len))}.`]),...code(show([...IN(f), buf(f)])) };
  }],
  [1950, 70, (r) => {
    const f = frameOf(r), can = canaryOf(r), k = int(r, 2, 3), s = range(k, () => pick(r, chars('ABCDEFGHKLMNPRSTXYZ'))), old = bytesLE(can, 8), now = [...s, 0, ...old.slice(k + 1)], v = now.reduceRight((t, x) => t << 8n | B(x), 0n), diff = wrap(v - can, 64), lo4 = (x) => low(x & 0xffffffffn, 8), under = v < can;
    return { ...hexq(`${GU} The canary was ${low(can, 16)}. A string that was too long has written its last ${k} characters, \`${String.fromCharCode(...s)}\`, and its zero byte over the start of the copy. What is in rdx after these lines?`, diff, [`The copy was \`${hb(old)}\`, and is \`${hb(now)}\` now: ${low(v, 16)}.`, `Take the true canary away. The upper 4 bytes are the same, so only ${lo4(v)} − ${lo4(can)} counts: ${under ? '−' : ''}${low(under ? can - v : diff)}.`, `${under ? `In 64 bits that is ${low(diff)}. ` : ''}It isn't 0, so the program stops with a message about stack smashing.`], { low: true }), ...code(show(OUT(f))) };
  }],
  [2050, 100, (r) => {
    const f = frameOf(r), d = f.c - f.b, sp = SP(r), n = d + int(r, 2, 6), lines = [`The array starts at ${low(sp + B(f.b))} and the canary at ${low(sp + B(f.c))}`, `A string of ${d} characters fills the ${d} bytes in between, and its zero falls on a byte that is 0 anyway`, `A string of ${n} characters writes ${n + 1 - d} bytes of the canary`, 'Before the ret, the copy and `fs:0x28` differ, so the sub does not give 0', 'The jne is taken, and `__stack_chk_fail` ends the program before the ret can use the return address'];
    return { ...faulty(r, { claim: `x86-64 Linux: rsp is ${low(sp)} after the sub. The lines at the top put the canary on the stack, and those below check it. A string is copied to the array with no check.`, lines, tip: `The canary lies ${d} bytes above the start of the array, between it and the return address.`,
      faults: [[0, `The array starts at ${low(sp + B(f.b))} and the canary at ${low(sp + B(f.F))}`, 'That is where the return address lies, and the canary is below it', `The canary is at ${low(sp)} + ${low(f.c)}.`], [1, `A string of ${d} characters already changes the canary`, 'The zero at the end falls on the byte of the canary that is 0', `${d} characters fill the space before it, and the zero lands on 00.`], [2, `A string of ${n} characters writes ${n - d} bytes of the canary`, 'The zero byte is written as well', `${n} + 1 − ${d} = ${n + 1 - d}.`], [3, 'Before the ret, the sub takes `fs:0x28` from the return address, which has changed', 'What is compared is the copy of the canary', `rdx comes from rsp + ${low(f.c)}.`], [4, 'The jne is taken, and the ret goes to the address the string wrote', 'The check comes before the ret, and it does not come back', '`__stack_chk_fail` ends the program.']] }), ...code(`${show([...IN(f), buf(f)])}\n...\n${show(OUT(f))}\njne    stop          # __stack_chk_fail\nadd    rsp,${low(f.F)}\nret`) };
  }],
] };

// ---------- Division
const DV = ['mov eax, edi', 'cdq', 'idiv esi'], quot = (a, b) => [Math.trunc(a / b), a % b], P = (n) => (n < 0 ? `(${dec(n)})` : `${n}`);
const FORMS = [['a / b + a % b', ['add eax, edx'], (q, m) => q + m], ['a / b - a % b', ['sub eax, edx'], (q, m) => q - m], ['a % b - a / b', ['mov edi, eax', 'mov eax, edx', 'sub eax, edi'], (q, m) => m - q], ['a % b', ['mov eax, edx'], (q, m) => m]];
const division = { id: 'division', lesson: '9.5', name: 'cdq, idiv and div', rungs: [
  [1300, 35, (r) => {
    const b = int(r, 2, 12) * (r() < 0.3 ? -1 : 1), a = int(r, 13, 160) * (r() < 0.6 ? -1 : 1), [q, m] = quot(a, b); if (!m && r() < 0.8) return null;
    return { ...nums(`${XI} edi is ${dec(a)} and esi is ${dec(b)}. What are eax and edx after these lines, as signed numbers?`, [['eax', q + 0], ['edx', m + 0]], ['cdq copies the sign of eax into every bit of edx, so edx and eax together hold the same number in 64 bits.', `idiv puts the quotient in eax, cut off towards 0: ${dec(a)} ÷ ${P(b)} gives ${dec(q + 0)}.`, `The remainder goes to edx: ${dec(a)} − ${P(q + 0)} × ${P(b)} = ${dec(m + 0)}.${m ? ` It has the sign of ${dec(a)}.` : ''}`]), ...code(show(DV)) };
  }],
  [1450, 45, (r) => {
    const [c, L, f] = pick(r, FORMS), b = int(r, 2, 12) * (r() < 0.3 ? -1 : 1), a = int(r, 13, 160) * (r() < 0.6 ? -1 : 1), [q, m] = quot(a, b); if (!m) return null; const v = f(q, m) + 0;
    return { ...num(`${XI} gcc made this function of two ints, and it is called with edi = ${dec(a)} and esi = ${dec(b)}. What does it return, as a signed number?`, v, [`After the idiv, eax is the quotient ${dec(q + 0)}, and edx the remainder ${dec(m + 0)}.`, `The rest makes \`${c}\`, and that is ${dec(v)}.`]), ...code(show([...DV, ...L, 'ret'])) };
  }],
  [1550, 50, (r) => {
    const k = int(r, 1, 8), d = 1 << k, n = d * int(r, 1, 900), u = wrap(-n, 32);
    return { ...nums(`${XI} eax is ${low(u)} and ecx is ${d}. What is in eax after \`cdq\` and \`idiv ecx\`, in signed decimal? And what is in eax if the two lines are \`xor edx,edx\` and \`div ecx\` instead, in hex?`, [['cdq, idiv', -n / d], ['xor, div', u / B(d), 16]], [`As a signed int, ${low(u)} is ${dec(-n)}. ${dec(-n)} ÷ ${d} = ${dec(-n / d)}.`, `With edx = 0 and div, it is the unsigned number ${low(u)}.`, `Dividing by ${d} moves it ${many(k, 'bit')} to the right, with zeros from the left: ${low(u / B(d))}.`]) };
  }],
  [1650, 45, (r) => {
    const un = r() < 0.5, md = r() < 0.5, L = ['mov eax, edi', un ? 'mov edx, 0' : 'cdq', un ? 'div esi' : 'idiv esi', ...(md ? ['mov eax, edx'] : []), 'ret'], t = (u, m) => `\`${u ? 'unsigned f(unsigned a, unsigned b)' : 'int f(int a, int b)'} { return a ${m ? '%' : '/'} b; }\``;
    const at = exeAt(r); return { ...choice(r, 'x86-64. Which C function did gcc turn into this?', t(un, md), [t(!un, md), t(un, !md), t(!un, !md)], [un ? 'edx is set to 0 and the division is div, so the numbers are unsigned.' : 'cdq fills edx with the sign, and idiv divides signed numbers.', md ? 'edx, the remainder, is moved to eax and returned.' : 'eax is left alone, and that is the quotient.']), ...code(print(lay(L, at))) };
  }],
  [1800, 55, (r) => {
    const sz = pick(r, [4, 8]), n = int(r, 9, 90), at = 0x600000n + B(16 * int(r, 0x100, 0x3ff0)), copy = r() < 0.4, ins = `rep ${copy ? 'movs' : 'stos'}${sz === 4 ? 'd' : 'q'}`, L = [...(copy ? [] : ['mov eax, 0']), `mov ecx, ${n}`, ins], T = show(L).replace(',DWORD PTR ds', ',\n         DWORD PTR ds').replace(',QWORD PTR ds', ',\n         QWORD PTR ds');
    return { ...nums(`${XI} rdi is ${low(at)}${copy ? ' and rsi points to other memory' : ''}. How many bytes do these lines ${copy ? 'copy' : 'clear'}, and what is rdi afterwards?`, [['bytes', n * sz], ['rdi', at + B(n * sz), 16]], [`\`rep\` repeats the instruction rcx times. Each time it ${copy ? 'copies from [rsi] to [rdi]' : 'stores'} ${sz} bytes, a ${sz === 4 ? 'DWORD' : 'QWORD'}, and moves rdi${copy ? ' and rsi' : ''} on by ${sz}.`, `${low(n)} is ${n}, and ${n} × ${sz} = ${n * sz} = ${low(n * sz)}.`, `${low(at)} + ${low(n * sz)} = ${low(at + B(n * sz))}`]), ...code(T) };
  }],
  [1950, 60, (r) => {
    const k = int(r, 1, 3), d = 1n << B(4 * k), hi = B(int(r, 1, Number(d) - 1 > 40 ? 40 : Number(d) - 1)), lo = B(int(r, 1, 0xffff)), n = hi << 32n | lo, q = n / d, m = n % d;
    return { ...nums(`${XI} A program forgot to clear edx before a division. eax is ${low(lo)}, edx is ${low(hi)} and ecx is ${low(d)}. What are eax and edx after \`div ecx\`, in hex?`, [['eax', q, 16], ['edx', m, 16]], ['div takes edx and eax together as one 64-bit number, with edx on top.', `That is ${low(hi)} and then the 8 digits ${raw(lo, 8)}: ${low(n)}.`, `Dividing by ${low(d)} takes off the last ${k === 1 ? 'digit' : `${k} digits`}: the quotient is ${low(q)}, and what comes off is the remainder, ${low(m)}.`]) };
  }],
] };

// ---------- Scalar floating point
const tidy = (x) => dec(String(x)), D8 = (x) => X.d2b(x), flt = (r, lo, hi, q = 4) => int(r, lo * q, hi * q) / q, xm = (R, i = 0) => X.b2d(R.X[i]), okd = (x) => Number.isFinite(x) && Math.abs(x) < 10000 && Number.isInteger(x * 256);
const E8 = (x) => { let e = 0, m = Math.abs(x); while (m >= 2) { m /= 2; e++; } while (m < 1) { m *= 2; e--; } return [m, e]; };
const FL = [['(x + y) * x', ['addsd xmm1, xmm0', 'mulsd xmm0, xmm1'], (x, y) => [`xmm1 = ${tidy(x + y)}`, `xmm0 = ${tidy(x)} × ${P(x + y)}`]], ['x * x - y', ['mulsd xmm0, xmm0', 'subsd xmm0, xmm1'], (x, y) => [`xmm0 = ${tidy(x * x)}`, `xmm0 = ${tidy(x * x)} − ${P(y)}`]], ['(x - y) * y', ['subsd xmm0, xmm1', 'mulsd xmm0, xmm1'], (x, y) => [`xmm0 = ${tidy(x - y)}`, `xmm0 = ${tidy(x - y)} × ${P(y)}`]], ['x * y + x', ['mulsd xmm1, xmm0', 'addsd xmm0, xmm1'], (x, y) => [`xmm1 = ${tidy(x * y)}`, `xmm0 = ${tidy(x)} + ${P(x * y)}`]], ['x - y * x', ['mulsd xmm1, xmm0', 'subsd xmm0, xmm1'], (x, y) => [`xmm1 = ${tidy(x * y)}`, `xmm0 = ${tidy(x)} − ${P(x * y)}`]]];
const floats = { id: 'scalar-floats', lesson: '9.6', name: 'Floating point in xmm registers', rungs: [
  [1400, 45, (r) => {
    const single = r() < 0.3, [, L, tell] = pick(r, FL), x = flt(r, -6, 9, 2), y = flt(r, -6, 9, 2), LL = [...(single ? L.map((l) => l.replace(/^(\w+)d /, '$1s ')) : L), 'ret'], b = single ? X.f2b : D8, back = single ? X.b2f : X.b2d; if (!x || !y) return null; const v = back(X.run(LL, { regs: { xmm0: b(x), xmm1: b(y) } }).R.X[0]); if (!okd(v)) return null;
    return { ...num(`${XI} A function of two ${single ? 'floats' : 'doubles'} is called with ${tidy(x)} in xmm0 and ${tidy(y)} in xmm1. What does it return in xmm0?`, v + 0, [`The first operand changes, as with add and sub. The ending ${single ? '`ss` means one single, a float of 4 bytes' : '`sd` means one double, 8 bytes'}.`, `${tell(x, y).join('. Then ')} = ${tidy(v + 0)}.`]), ...code(show(LL)) };
  }],
  [1550, 45, (r) => {
    const k = pick(r, [0.5, 0.25, 0.75, 1.5, 2.5, 0.125, 1.25, 3.5]), n = int(r, 5, 60) * (r() < 0.5 ? -1 : 1), v = Math.trunc(n * k) + 0; if (Number.isInteger(n * k) && r() < 0.9) return null; const at = 0x402000n + B(8 * int(r, 1, 0x40)), rows = lay(['pxor xmm0, xmm0', 'cvtsi2sd xmm0, edi', `mulsd xmm0, qword ptr [{${low(at)}}]`, 'cvttsd2si eax, xmm0', 'ret'], textAt(r));
    return { ...num(`x86-64, Intel syntax. The double at ${low(at)} is ${tidy(k)}. What does this function return for edi = ${dec(n)}, as a signed number?`, v, ['`pxor xmm0,xmm0` clears xmm0. `cvtsi2sd` makes a double from the signed int.', `${dec(n)} × ${tidy(k)} = ${tidy(n * k)}.`, `\`cvttsd2si\` makes an int again and cuts off towards 0: ${dec(v)}. The second t in the name says truncate.`]), ...code(comment(rows)) };
  }],
  [1650, 55, (r) => {
    const v = range(3, () => flt(r, -40, 40, pick(r, [1, 2, 4, 8]))), k = int(r, 0, 2), base = 0x402000n + B(16 * int(r, 1, 0x40)), L = textAt(r) + B(int(r, 0, 15)), t = base + B(8 * k); if (v.some((x) => !x || Math.abs(x) < 0.5) || new Set(v).size < 3) return null; const [m, e] = E8(v[k]), n = D8(v[k]), rows = lay([`movsd xmm1, qword ptr [{${low(t)}}]`], L), fs = raw(n & 0xfffffffffffffn, 13).replace(/0+$/, '') || '0';
    return { ...num('x86-64. A constant for floating point is not in the code itself. The dump shows where it is. A double has 1 sign bit, then 11 bits of exponent, stored with 1023 = 0x3ff added, and 52 bits of fraction. Which number is put in xmm1?', v[k], [`The 8 bytes at ${low(t)} are \`${hb(bytesLE(n, 8))}\`, which is ${low(n, 16)}.`, `The first three digits are ${raw(n >> 52n, 3)}: ${v[k] < 0 ? 'negative, and ' : ''}exponent ${low((n >> 52n) & 0x7ffn, 3)} − 0x3ff = ${dec(e)}.`, `The fraction is 1.${fs} in hex, which is ${m}. ${v[k] < 0 ? '−' : ''}${m} × $2^{${e}}$ = ${tidy(v[k])}`]), ...code(`${comment(rows)}\n\n${xxd(v.flatMap((x) => bytesLE(D8(x), 8)), { at: base })}`) };
  }],
  [1750, 50, (r) => {
    const F = r() < 0.5, late = r() < 0.5, ty = F ? 'float' : 'double', S = F ? 'ss' : 'sd', L = late ? ['mov eax, edi', 'cdq', 'idiv esi', 'pxor xmm0, xmm0', `cvtsi2${S} xmm0, eax`, 'ret'] : ['pxor xmm0, xmm0', `cvtsi2${S} xmm0, edi`, 'pxor xmm1, xmm1', `cvtsi2${S} xmm1, esi`, `div${S} xmm0, xmm1`, 'ret'], t = (f, l) => `\`${f ? 'float' : 'double'} f(int a, int b) { return ${l ? 'a' : `(${f ? 'float' : 'double'})a`} / b; }\``; void ty;
    return { ...choice(r, 'x86-64. Which C function did gcc turn into this?', t(F, late), [t(!F, late), t(F, !late), t(!F, !late)], [`\`cvtsi2${S}\` makes a ${ty} from an int${F ? ': ss is a single' : ': sd is a double'}.`, late ? 'The idiv comes first, so the ints are divided and the remainder is lost. Only the quotient is converted.' : `Both ints are converted first, and \`div${S}\` then divides the ${ty}s.`]), ...code(print(lay(L, exeAt(r)))) };
  }],
  [1850, 55, (r) => {
    const k = int(r, 1, 4), tail = pick(r, k > 1 ? [0, 4, 8] : [4, 8]), size = 16 * k + tail, copy = r() < 0.6, at = (n) => (n ? `+${low(n)}` : ''), L = copy ? [...range(k, (i) => [`movdqu xmm${i}, xmmword ptr [rsi${at(16 * i)}]`, `movups xmmword ptr [rdi${at(16 * i)}], xmm${i}`]).flat(), ...(tail ? [`mov ${tail === 8 ? 'rax' : 'eax'}, [rsi+${16 * k}]`, `mov [rdi+${16 * k}], ${tail === 8 ? 'rax' : 'eax'}`] : [])] : ['pxor xmm0, xmm0', ...range(k, (i) => `movups xmmword ptr [rdi${at(16 * i)}], xmm0`), ...(tail ? [`mov ${tail === 8 ? 'qword' : 'dword'} ptr [rdi+${16 * k}], 0`] : [])], base = 0x600000n + B(16 * int(r, 0x100, 0x3ff0));
    return { ...nums(`${XI} gcc made these lines of a single C statement on a struct at ${low(base)}, the address in rdi. How many bytes does it ${copy ? 'copy' : 'set to 0'}? And at which address is the last of them written?`, [['bytes', size], ['last one', base + B(size - 1), 16]], [`xmm registers have 16 bytes. \`movups\` moves all 16${copy ? '' : ', and `pxor xmm0,xmm0` has made them 0'}. No arithmetic with floats goes on here.`, `${k === 1 ? 'One store' : `${k} stores`} of 16${tail ? ` and one of ${tail}` : ''}: ${size} bytes.`, `The first is at ${low(base)}, so the last is at ${low(base)} + ${size - 1} = ${low(base + B(size - 1))}.`]), ...code(show([...L, 'ret'])) };
  }],
  [2050, 90, (r) => {
    const kind = int(r, 0, 3), at = 0x600000n + 16n * B(int(r, 0x100, 0x3ff0)), n = [4, 3, 4, 4][kind], a = range(n, () => flt(r, -4, 12, 2)), b = range(n, () => pick(r, [0.5, 1.5, 2, 3, -1, 0.25])), iv = range(n, () => int(r, -9, 30)), m = X.memory(), k = pick(r, a), put = (p, v) => v.forEach((x, i) => m.put(p + B(8 * i), D8(x), 8)); if (kind === 2) iv.forEach((x, i) => m.put(at + B(4 * i), wrap(x, 32), 4)); else put(at, a); put(at + 64n, b);
    const L = [['xor eax, eax', 'xorps xmm0, xmm0', 'top:', 'cmp esi, eax', 'jle end', 'addsd xmm0, [rdi+rax*8]', 'inc rax', 'jmp top', 'end:', 'cvtsi2sd xmm1, esi', 'divsd xmm0, xmm1', 'ret'], ['xor eax, eax', 'xorps xmm0, xmm0', 'top:', 'cmp edx, eax', 'jle end', 'movsd xmm1, [rdi+rax*8]', 'mulsd xmm1, [rsi+rax*8]', 'inc rax', 'addsd xmm0, xmm1', 'jmp top', 'end:', 'ret'], ['xor eax, eax', 'xorps xmm0, xmm0', 'top:', 'cmp esi, eax', 'jle end', 'cvtsi2sd xmm1, dword ptr [rdi+rax*4]', 'inc rax', 'addsd xmm0, xmm1', 'jmp top', 'end:', 'ret'], ['xor eax, eax', 'xor edx, edx', 'top:', 'cmp esi, eax', 'jle end', 'movsd xmm1, [rdi+rax*8]', 'comisd xmm1, xmm0', 'jbe skip', 'inc edx', 'skip:', 'inc rax', 'jmp top', 'end:', 'mov eax, edx', 'ret']][kind];
    const rows = lay(L, exeAt(r)), o = runIt(rows, { regs: { rdi: at, ...(kind === 1 ? { rsi: at + 64n, edx: n } : { esi: n }), ...(kind === 3 ? { xmm0: D8(k) } : {}) }, mem: m }), v = kind === 3 ? Number(o.R[0]) : xm(o.R), T = (z) => list(z.map(tidy)); if (!okd(v)) return null;
    const ask = ['The array a holds the doubles A. What does `f(a, N)` return in xmm0?', 'The doubles in a are A, and those in b are B. What does `f(a, b, N)` return in xmm0?', 'The array a holds the ints I. What does `f(a, N)` return in xmm0, as a number?', 'The array a holds the doubles A. What does `f(a, N, K)` return in eax? K comes in xmm0.'][kind].replace('A.', `${T(a)}.`).replace('are A,', `are ${T(a)},`).replace('are B.', `are ${T(b)}.`).replace('I.', `${list(iv.map(dec))}.`).replace('N', n).replaceAll('K', tidy(k));
    return { ...num(`x86-64. gcc -Os made this function f from C. ${ask}`, v + 0, [[`The loop adds the doubles up in xmm0: ${a.map((x) => P(x)).join(' + ')} = ${tidy(a.reduce((s, x) => s + x, 0))}.`, `Then n is made a double, and the sum divided by it: ${tidy(a.reduce((s, x) => s + x, 0))} ÷ ${n} = ${tidy(v + 0)}. It is the average.`], [`Each pass multiplies one double of a by one of b and adds that to xmm0: ${a.map((x, i) => tidy(x * b[i] + 0)).join(', ')}.`, `The sum is ${tidy(v + 0)}.`], ['Each pass makes a double of one int with cvtsi2sd and adds it to xmm0.', `${iv.map((x) => P(x)).join(' + ')} = ${tidy(v + 0)}. xmm0 holds that as a double.`], [`comisd compares two doubles, and sets the flags as an unsigned compare does. So jbe skips the inc unless the double is greater than ${tidy(k)}.`, `Greater than ${tidy(k)}: ${a.filter((x) => x > k).map(tidy).join(', ') || 'none'}. So it returns ${v}.`]][kind]), ...code(print(rows)) };
  }],
] };

// ---------- Jump tables
/** A switch: smallest case, blocks of 6 bytes (mov eax, imm; ret), and for each case the block it goes to. The last block is the default. */
const build = (r, { n = int(r, 6, 8), holes = int(r, 1, 3) } = {}) => {
  const lo = int(r, 7, 44), tab = 0x402000n + B(4 * int(r, 1, 0x60)), at = textAt(r), gone = new Set(sample(r, range(n - 2, (i) => i + 1), holes)), live = range(n).filter((i) => !gone.has(i)), order = shuffle(r, live), vals = sample(r, range(90, (i) => i + 5), live.length + 1), head = [`sub edi, ${lo}`, `cmp edi, ${n - 1}`, 'ja def', 'mov edi, edi', `lea rdx, [{${low(tab)}}]`, 'movsxd rax, dword ptr [rdx+rdi*4]', 'add rax, rdx', 'jmp rax'];
  const L = [...head, ...order.flatMap((c, i) => [`c${c}:`, `mov eax, ${vals[i]}`, 'ret']), 'def:', `mov eax, ${vals.at(-1)}`, 'ret'], rows = lay(L, at), blocks = rows.filter((x) => /^mov eax, \d/.test(x.line)).map((x) => x.at), to = range(n, (i) => (gone.has(i) ? blocks.at(-1) : blocks[order.indexOf(i)])), ent = to.map((t) => wrap(t - tab, 32));
  return { lo, n, tab, rows, to, ent, L, blocks, vals, gone, value: (c) => (c < lo || c >= lo + n || gone.has(c - lo) ? vals.at(-1) : vals[order.indexOf(c - lo)]), dump: xxd(ent.flatMap((e) => bytesLE(e, 4)), { at: tab }), head: rows.slice(0, 8), body: rows.slice(8).filter((x) => x.line !== 'ret') };
};
const neg = (e) => { const s = signed(e, 32); return s < 0n ? `−${low(-s)}` : low(s); }, goes = (s, i) => `${low(s.tab)} ${signed(s.ent[i], 32) < 0n ? '−' : '+'} ${neg(s.ent[i]).replace('−', '')} = ${low(s.to[i])}`;
const brief = (s) => `${pad(s.rows[0].text)}\n${pad(s.rows[1].text)}\nja     ${raw(s.blocks.at(-1))}\n${print(s.body)}\n\n${s.dump}`;
const TABLE = `The dump is of the jump table: 4 signed bytes for each case, the distance from the table to the code.`;
const jumps = { id: 'jump-tables', lesson: '9.7', name: 'Switches and jump tables', rungs: [
  [1500, 45, (r) => {
    const s = build(r), i = int(r, 1, s.n - 1);
    return { ...hexq(`${XI} edi is ${i} here. ${TABLE} Where does the jmp go?`, s.to[i], [`Entry ${i} is at ${low(s.tab)} + ${i} × 4 = ${low(s.tab + B(4 * i))}.`, `Its bytes \`${hb(bytesLE(s.ent[i], 4))}\` are ${low(s.ent[i], 8)}, which is ${neg(s.ent[i])}.`, `Add the address of the table: ${goes(s, i)}`], { low: true }), ...code(`${comment(s.head.slice(4))}\n\n${s.dump}`) };
  }],
  [1600, 45, (r) => {
    const lo = int(r, 2, 90), n = int(r, 5, 30), at = exeAt(r), rows = lay([`sub edi, ${lo}`, `cmp edi, ${n - 1}`, `ja ${low(at + B(16 * int(r, 3, 7)))}`], at), c = lo - int(r, 1, Math.min(lo, 9)), e = wrap(c - lo, 32);
    return { ...nums(`${XI} A switch on c, in edi, starts like this. The ja goes to the default. Which are the smallest and the largest c that do not take it? And what is in edi after the sub for c = ${c}, in hex?`, [['smallest', lo], ['largest', lo + n - 1], [`edi for ${c}`, e, 16]], [`c − ${lo} must be from 0 to ${n - 1}, so c is from ${lo} to ${lo + n - 1}.`, `${c} − ${lo} = ${c - lo < 0 ? dec(c - lo) : 0}, which is ${low(e)} in 32 bits. Unsigned, that is huge.`, 'So one compare with ja catches the values below the range too.']), ...code(rows.map((x) => `${raw(x.at)}: ${pad(x.text.replace(/ <.*/, ''))}`).join('\n')) };
  }],
  [1750, 50, (r) => {
    const lo = int(r, 1, 40), n = int(r, 6, 8), v = range(n, () => int(r, 1, 250)), def = int(r, 1, 250), tab = 0x402000n + B(16 * int(r, 1, 0x60)), inside = r() < 0.8, c = inside ? lo + int(r, 0, n - 1) : lo + n + int(r, 0, 3), rows = lay([`sub edi, ${lo}`, `mov eax, ${def}`, `cmp edi, ${n - 1}`, 'ja end', `lea rax, [{${low(tab)}}]`, 'mov eax, [rax+rdi*4]', 'end:', 'ret'], textAt(r)), nm = `CSWTCH.${int(r, 1, 30)}`;
    return { ...num(`${XI} gcc made this of a switch in which every case only returns a number, so the table holds the numbers themselves. What does it return for c = ${c}, in decimal?`, inside ? v[c - lo] : def, [`${c} − ${lo} = ${c - lo}, and ja ${inside ? `is not taken, as that is at most ${n - 1}` : `is taken, as that is above ${n - 1}. eax was set to ${def} before`}.`, ...(inside ? [`Entry ${c - lo} is at ${low(tab)} + ${low(4 * (c - lo))} = ${low(tab + B(4 * (c - lo)))}: \`${hb(bytesLE(v[c - lo], 4))}\`.`, `That is ${low(v[c - lo])} = ${v[c - lo]}.`] : ['The table is not read at all.'])]), ...code(`${comment(rows, nm)}\n\n${xxd(v.flatMap((x) => bytesLE(x, 4)), { at: tab })}`) };
  }],
  [1900, 70, (r) => {
    const s = build(r, { n: int(r, 5, 6), holes: int(r, 1, 2) }), i = int(r, 0, s.n - 1), c = s.lo + i;
    return { ...num(`${XI} ${TABLE} Each block ends with a ret, not shown, and between the ja and the first block stands the jump through the table. What is returned for c = ${c} in edi, in decimal?`, s.value(c), [`${c} − ${s.lo} = ${i}, so entry ${i} at ${low(s.tab + B(4 * i))} counts: \`${hb(bytesLE(s.ent[i], 4))}\`, or ${neg(s.ent[i])}.`, goes(s, i), `The line there puts ${low(s.value(c))} = ${s.value(c)} in eax.${s.gone.has(i) ? ' It is the block of the default, so the switch has no case for this value.' : ''}`]), ...code(brief(s)) };
  }],
  [2050, 90, (r) => {
    const s = build(r, { n: int(r, 5, 6), holes: int(r, 1, 2) }), i = pick(r, range(s.n).filter((k) => !s.gone.has(k))), c = s.lo + i;
    return { ...num(`${XI} ${TABLE} Each block ends with a ret, not shown, and between the ja and the first block stands the jump through the table. For which c in edi is ${s.value(c)} returned?`, c, [`${s.value(c)} is ${low(s.value(c))}, and the block that returns it is at ${low(s.to[i])}.`, `Its distance from the table is ${low(s.to[i])} − ${low(s.tab)} = ${neg(s.ent[i])}, or ${low(s.ent[i], 8)}: the bytes \`${hb(bytesLE(s.ent[i], 4))}\`.`, `That is entry ${i} of the table, and c = ${i} + ${s.lo} = ${c}.`]), ...code(brief(s)) };
  }],
  [2150, 90, (r) => {
    const s = build(r, { n: int(r, 7, 8), holes: int(r, 1, 3) }), g = [...s.gone].sort((a, b) => a - b).map((i) => i + s.lo), d = s.blocks.at(-1);
    return { ...nums(`${XI} ${TABLE} The ja goes to the default at ${low(d)}. How many values of c have a case of their own in the switch? And what is the sum of the values between the smallest and the largest case that have none?`, [['cases', s.n - g.length], ['sum', g.reduce((a, x) => a + x, 0)]], [`The table has ${s.n} entries, for c from ${s.lo} to ${s.lo + s.n - 1}. A gap in the cases is filled with the default.`, `The distance of the default is ${low(d)} − ${low(s.tab)} = ${neg(wrap(d - s.tab, 32))}, the bytes \`${hb(bytesLE(wrap(d - s.tab, 32), 4))}\`.`, `${g.length === 1 ? 'One entry has' : `${g.length} entries have`} these: for c = ${list(g.map(String))}. So there ${s.n - g.length === 1 ? 'is' : 'are'} ${s.n} − ${g.length} = ${s.n - g.length} cases.`]), ...code(`${pad(s.rows[0].text)}\n${pad(s.rows[1].text)}\nja     ${raw(d)}\n\n${s.dump}`) };
  }],
] };
export default [guard, division, floats, jumps];
export { build };
