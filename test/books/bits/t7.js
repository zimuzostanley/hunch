// Chapter 7, checked by running each question's own lines on the second machine in machine.js.
import { assert, grab, hexes, modp, plain, signedOf } from './kit.js';
import { at, dump, le, split } from './t5.js';
import { arm, decide, x86 } from './machine.js';
const B = BigInt, L = (s) => { s = s.replace(/−/g, '-'); return s[0] === '-' ? -B(s.slice(1)) : B(s); };
const RN = '(?:r(?:[abcd]x|[sd]i|[sb]p|\\d+[dwb]?)|e(?:[abcd]x|[sd]i|bp)|[xw]\\d+|sp)';
/** "rdi is 0x..., eax is 5" as an object. */
const given = (s) => Object.fromEntries([...plain(s).matchAll(new RegExp(`(?<![\\w])(${RN}) is (-?(?:0x[0-9a-f]+|\\d+))(?![\\w])`, 'g'))].map((m) => [m[1], L(m[2])]));
const isDump = (l) => /^[0-9a-f]{12}: ([0-9a-f]{4} )+/.test(l), lines = (q) => q.show.code.split('\n').filter((l) => l.trim() && !isDump(l)).map((l) => l.trim().replace(/\s+/g, ' ')), mem = (q) => dump((q.show?.code ?? '').split('\n').filter(isDump).join('\n'));
const isArm = (q) => /AArch64/.test(q.ask) || /AArch64/.test(q.claim ?? ''), go = (q, code = lines(q), extra = {}, m = mem(q), opt) => (isArm(q) ? arm : x86)(code, { ...given(q.ask), ...extra }, m, opt);
/** The answer in the register the question names, signed 32 bits or whole. */
const endOf = (q) => grab(q.ask, new RegExp(`What is (${RN}) (?:at the end|after)`))[0], s32 = (q, n = endOf(q)) => signedOf(go(q).get(n), 32), full = (q) => go(q).get(endOf(q)), inline = (q) => { const l = grab(q.ask, /after (.*?)(?:, as a signed decimal number)?\?$/)[0]; return go(q, [l]).get(endOf(q)); };
const objd = (q) => q.show.code.split('\n').filter((l) => l !== '...').map((l) => { const m = l.match(/^([0-9a-f]+): ((?:[0-9a-f]{2} )+)(.*)$/); return { at: B(`0x${m[1]}`), bytes: m[2].trim().split(' '), text: m[3].replace(/,/g, ', ') }; });
const intel = (s) => { const m = s.match(/^(mov|movl|movq|movsbl|movswl|movzbl|movzwl) (.*)$/), [a, b] = m[2].split(/, (?![^(]*\))/), f = (x) => { const t = x.match(/^(-?0x[0-9a-f]+|)\(%(\w+)(?:,%(\w+),(\d))?\)$/); return t ? `[${t[2]}${t[3] ? `+${t[3]}*${t[4]}` : ''}${t[1] ? (t[1][0] === '-' ? t[1] : `+${t[1]}`) : ''}]` : x.replace('%', ''); }, k = { b: 'byte ptr ', w: 'word ptr ' }[m[1][4]]; return m[1].length === 6 ? `mov${m[1][3] === 's' ? 'sx' : 'zx'} ${f(b)}, ${k}${f(a)}` : `mov ${f(b)}, ${f(a)}`; };
const flaw = (q) => { const bad = q.lines.findIndex((l, i) => { const [, , reg, v] = l.match(/^(.*) leaves (\w+) = (\S+)$/); const code = q.lines.slice(0, i + 1).map((x) => x.match(/^(.*) leaves/)[1]); return signedOf((isArm(q) ? arm : x86)(code, given(q.claim)).get(reg), 32) !== L(v); }); return bad === q.bad; };
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const cexpr = (e, x) => { const js = e.replace(/x & (\d+) \?/, '(x & $1) ?').replace(/(0x[0-9a-f]+|\d+)/g, '$1n').replace(/~(\d+)n/g, (_, d) => `${4294967295n - B(d)}n`); const v = Function('x', `const W = (v) => typeof v === 'boolean' ? BigInt(v) : BigInt.asUintN(32, v); return W(${js});`)(B(x)); return v; };
/** What each description of a loop promises, tried on real data. */
const strMem = (s, a = 0x1000n) => { const m = new Map(); [...s].forEach((c, i) => m.set(a + B(i), c.charCodeAt(0))); m.set(a + B(s.length), 0); return m; }, intMem = (v, a = 0x1000n) => { const m = new Map(); v.forEach((x, i) => split(modp(x, 32), 4).forEach((b, j) => m.set(a + B(4 * i + j), b))); return m; };
const node = (m, a, v, next) => { split(v, 8).forEach((b, j) => m.set(a + B(j), b)); split(next, 8).forEach((b, j) => m.set(a + 8n + B(j), b)); return m; };
const data = [5, -9, 40, 12], TRY = {
  'the length of a string': () => [strMem('9170'), 0x1000n, 0n, 4n], 'the sum of an array of ints': () => [intMem(data), 0x1000n, 0x1010n, 48n], 'the largest int in an array': () => [intMem(data), 0x1000n, 0x1010n, 40n], 'the smallest int in an array': () => [intMem(data), 0x1000n, 0x1010n, 4294967287n], 'the number of 1 bits': () => [new Map(), 0xf3n, 0n, 6n],
  'the length of a linked list': () => [node(node(node(new Map(), 0x2000n, 7n, 0x2020n), 0x2020n, 9n, 0x2010n), 0x2010n, 1n, 0n), 0x2000n, 0n, 3n], 'the factorial of a number': () => [new Map(), 6n, 0n, 720n], 'the bits of a number in reverse': () => [new Map(), 0x13n, 0n, 0xc800000000000000n], 'the number written in a string of digits': () => [strMem('9170'), 0x1000n, 0n, 9170n], 'how many times a byte is found in a string': () => [strMem('queue'), 0x1000n, 117n, 2n],
};
const known = (q) => { const m = plain(q.ask).match(/(?:is in (\w+)|are in (\w+) and (\w+)|is in (\w+) and its end in (\w+))\. What/), v = m[1] ?? m[2] ?? m[4], t = m[3] ?? m[5]; const ok = q.options.filter((o) => { const [mm, a, b, want] = TRY[o](); try { const x = x86(lines(q), { [v]: a, ...(t ? { [t]: b } : {}) }, mm); return x.get('rax') === want; } catch { return false; } }); assert.equal(ok.length, 1, `${ok} ${q.show.code}`); return ok[0]; };
const stack = (sp) => { const m = new Map(); for (let i = -256n; i < 96n; i++) m.set(sp + i, 0); return m; };
export default {
  'register-widths': [
    (q) => { const n = grab(q.ask, /What is (\w+)\?/)[0]; return go(q, []).get(n); }, inline,
    (q) => { const A = isArm(q) ? ['w0', 'w1', 'w2', 'w3', 'w4', 'w5'] : ['edi', 'esi', 'edx', 'ecx', 'r8d', 'r9d'], ord = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth']; if (/^f\(/.test(q.show.code)) return q.show.code.match(/\d+/g)[A.indexOf(grab(q.ask, /number is in (\w+)/)[0])]; return go(q, lines(q).slice(0, -1)).get(A[ord.indexOf(grab(q.ask, /its (\w+) argument/)[0])]); },
    inline, inline, (q) => go(q).get('rax'),
  ],
  'addressing-x86': [
    (q) => { const m = grab(q.ask, /does (.*) reach/)[0].match(/\[.*\]/)[0]; return go(q, []).addr(m.slice(1, -1)); }, inline,
    (q) => { const [, i, k, s, d] = plain(q.ask).match(/\[\w+\+(\w+)\*(\d)([+-])(0x\w+)\]/); void i; return (s === '-' ? -1 : 1) * Number(d) / Number(k); },
    (q) => { const src = grab(q.ask, /as the (?:Intel|AT&T) (.*)\?$/)[0], norm = (s) => { const t = /%/.test(s) ? intel(s) : s; const [a, b] = t.replace(/^mov /, '').split(', '); return [a, b].map((x) => (x[0] === '[' ? x : x)).join(); }; const ok = q.options.filter((o) => norm(o) === norm(src)); assert.equal(ok.length, 1); return ok[0]; },
    (q) => signedOf(go(q, [intel(grab(q.ask, /after (.*), as a signed/)[0])]).get('eax'), 32),
    (q) => { const [p, i] = plain(q.ask).match(/p is (0x\w+) and i is (\d+)/).slice(1).map(B), code = lines(q), ea = (rdi, rsi) => { const x = x86(code.slice(0, -1), { rdi, rsi }); return x.addr(code.at(-1).match(/\[(.*)\]/)[1]); }; return [ea(0n, 1n) - ea(0n, 0n), ea(0n, 0n), ea(p, i)]; }, s32,
  ],
  'addressing-arm': [
    (q) => go(q, [grab(q.ask, /does (.*) read/)[0]], {}, { get: () => 0 }).where, (q) => { const x = go(q, [grab(q.ask, /does (.*) reach/)[0]], {}, { get: () => 0, set: () => 0 }); return [x.where, x.get('x1')]; }, inline,
    (q) => { const l = grab(q.ask, /After (.*), what is sp/)[0], n = grab(q.ask, /was (x\d+) stored/)[0], x = go(q, [l], { x19: 19n, x20: 20n, x21: 21n, x22: 22n, x29: 29n, x30: 30n }), a = [...x.mem.keys()].find((k) => k % 8n === 0n && le(at(x.mem, k, 8)) === B(n.slice(1))); return [x.get('sp'), a]; }, inline, s32,
  ],
  'trace-x86': [s32, s32, s32, flaw, (q) => { const x = given(q.ask).rdi, m = new Map(split(0, 8).map((b, i) => [x + B(i), b])); return go(q, lines(q), {}, m).get('eax'); }],
  'trace-arm': [s32, s32, s32, flaw, full],
  'compare-jump': [
    (q) => { const { eax, ecx } = given(q.ask); return [...grab(q.ask, /would jump: (.*)\?/)[0].matchAll(/j(\w+)/g)].filter((m) => decide(m[1], eax, ecx, 32)).length; },
    (q) => { const [, a, b] = plain(q.ask).match(/code is (.*) and then (j\w+)\./); return hexes(q.ask.split('does it jump')[1]).filter((v) => x86([a, `${b} yes`, 'mov ebx, 1', 'yes:'], { eax: v }).get('ebx') === 0n).length; }, s32, s32,
    (q) => { const a = isArm(q), yes = [], nn = q.show.code.match(/(?<=[-#, ])(0x[0-9a-f]+|\d+)\b/g).map(Number), near = [...new Set([0, 1, ...nn, nn.reduce((x, y) => x + y, 0), nn[0] + Math.floor(nn.at(-1) / 2)].flatMap((v) => [-2, -1, 0, 1, 2].map((d) => v + d)))].sort((x, y) => x - y); for (const v of near) if ((a ? arm : x86)([...lines(q), `mov ${a ? 'w5, #1' : 'ebx, 1'}`, 'out:'], { [a ? 'w0' : 'edi']: B(v) }).get(a ? 'w5' : 'ebx') === 1n) yes.push(v); assert.ok(near.every((v) => yes.includes(v) === (v >= yes[0] && v <= yes.at(-1)))); return [yes[0], yes.at(-1)]; },
    (q) => q.fields.map((f) => signedOf(x86(lines(q), { edi: L(plain(f.label).match(/\((.*)\)/)[1]) }).get('eax'), 32)),
  ],
  'no-jumps': [s32, s32,
    (q) => q.fields.map((f) => { const v = plain(f.label).match(/\((.*)\)/)[1].split(', ').map(L); return signedOf(x86(lines(q), { edi: v[0], esi: v[1] ?? 0n }).get('eax'), 32); }),
  ],
  'compiler-idioms': [
    (q) => { const a = isArm(q), f = (v) => (a ? arm : x86)(lines(q), { [a ? 'w1' : 'edi']: B(v) }).get(a ? 'w0' : 'eax'); return [f(1), f(grab(q.ask, /for x = (\d+)/)[0])]; },
    (q) => { const [, s, d] = plain(q.ask).match(/unsigned x is in (\w+) and the result in (\w+)\./), xs = [0, 1, 2, 3, 7, 17, 100, 4095, 4096, 70000, 0x12345678, 0xffffff01, ...plain(q.options.join()).match(/\d+/g).flatMap((n) => [Number(n) - 1, Number(n), Number(n) + 1])].filter((x) => x >= 0 && x < 2 ** 32 - 5000), ok = q.options.filter((o) => xs.every((x) => cexpr(plain(o), x) === x86(lines(q), { [s]: B(x) }).get(d))); assert.equal(ok.length, 1, `${ok} | ${q.show.code}`); return ok[0]; },
    (q) => { const x = go(q, lines(q), {}, { get: () => 0 }); return /in x0 at the end/.test(q.ask) ? x.get('x0') : x.where; },
    (q) => { const f = (v) => signedOf(x86(lines(q), { edi: B(v) }).get('eax'), 32), x = L(plain(q.fields[1].label === 'x / n' ? q.ask : '').match(/for x = (-\d+)/)[1]); let n = 1; while (f(n) === 0n) n++; for (const v of [-n, -n + 1, 5 * n + 1, -5 * n - 1]) assert.equal(f(v), B(Math.trunc(v / n))); return [n, f(x)]; },
    (q) => { const f = (v) => x86(lines(q), { edi: B(v) }).get('eax'), x = Number(grab(q.ask, /when x is (\d+)/)[0]); let d = 1; while (f(d) === 0n) d++; for (const v of [x, 4294967295, 3 * d - 1, 123456789]) assert.equal(f(v), B(Math.floor(v / d))); return [d, f(x)]; },
  ],
  'push-call-ret': [
    (q) => go(q, lines(q), {}, stack(given(q.ask).rsp)).get('rsp'), (q) => go(q, lines(q), { rsp: 0x9000n }, stack(0x9000n)).get(endOf(q)),
    (q) => { const c = objd(q).find((x) => x.text.startsWith('call')); return c.at + B(c.bytes.length); },
    (q) => { const pro = grab(q.claim, /begins (.*?)\. Put/)[0].split(/, (?=push|mov|sub)/), V = { rbp: 1n, rbx: 2n, r12: 3n, r13: 4n, r14: 5n, r15: 6n, rsp: 0x9000n }, good = perms(q.lines).filter((p) => p.at(-1) === 'ret').filter((p) => { const m = stack(0x9000n); for (let i = -512n; i < -256n; i++) m.set(0x9000n + i, 0); split(777, 8).forEach((b, i) => m.set(0x9000n + B(i), b)); try { const x = x86([...pro, ...pro.filter((l) => /^push r[b1][x\d]/.test(l)).map((l, i) => `mov ${l.slice(5)}, ${90 + i}`), ...p], V, m); return x.ret === 777n && Object.keys(V).every((k) => x.get(k) === V[k] + (k === 'rsp' ? 8n : 0n)) && p.at(-1) === 'ret'; } catch { return false; } }); return good.length === 1 && good[0].join() === q.lines.join(); },
    (q) => { const n = lines(q).filter((l) => l.startsWith('push')).length, need = Number(grab(q.ask, /needs (\d+) bytes/)[0]); for (let N = need; ; N++) if ((16 * 1000 - 8 - 8 * n - N) % 16 === 0) return N; },
    (q) => { const P = objd(q), x = x86(P, given(q.ask), stack(given(q.ask).rsp), { stop: P.length - 1 }); if (/8-byte value is at \[rbp\+8\]/.test(q.ask)) return le(at(x.mem, x.get('rbp') + 8n, 8)); const s = q.ask.match(/At which address was (\w+) saved/); return s ? x.get('rbp') - 8n : x.get(grab(q.ask, /What is (\w+) when/)[0]); },
    (q) => { const P = q.show.code.split('\n').filter((l) => l !== '...').map((l) => ({ at: B(l.split(': ')[0]), text: l.split(': ')[1] })), x = arm(P, { ...given(q.ask), x30: 0xabcdefn }, stack(given(q.ask).sp), { stop: P.length - 1 }); if (/return address of the first/.test(q.ask)) return [...x.mem.keys()].find((k) => k % 8n === 0n && le(at(x.mem, k, 8)) === 0xabcdefn); return x.get(grab(q.ask, /What is (\w+) when/)[0]); },
  ],
  'small-loops': [s32, s32, known, s32, s32, (q) => (q.kind === 'num' ? s32(q) : go(q).get(endOf(q))), s32],
};
