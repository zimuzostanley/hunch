// Chapter 9, checked by running each listing on the second machine, by a translator from AT&T syntax, and by plain counting.
import { assert, grab, hexes, ints, lit, modp, plain, pow, signedOf } from './kit.js';
import { at, dump, le, split } from './t5.js';
import { arm, x86 } from './machine.js';
const B = BigInt, H = (s) => B(`0x${s}`), SP = 0x7ffc00200008n, HOME = 0x400ff0n, isDump = (l) => /^[0-9a-f]{8,16}: ([0-9a-f]{4} )+/.test(l);
const mem = (q) => dump(q.show.code.split('\n').filter(isDump).join('\n')), word = (m, a, k = 8) => le(at(m, a, k)), dbl = (b) => { const v = new DataView(new ArrayBuffer(8)); b.forEach((x, i) => v.setUint8(i, Number(x))); return v.getFloat64(0, true); };
/** The lines of a listing, without the <names>. note is what stands after a #. rip is taken from the start of the next line. */
const rows = (q) => { const out = []; for (const l of (typeof q === 'string' ? q : q.show.code).split('\n')) { if (isDump(l)) continue; const n = l.match(/^ +# ([0-9a-f]+)/), m = l.match(/^([0-9a-f]+): +([a-z].*)$/); if (n && out.length) out.at(-1).note = H(n[1]); else if (m) out.push({ at: H(m[1]), text: m[2].replace(/ <.*>$/, '').replace(/ +/, ' ').trim(), name: m[2].match(/<([^>+]*)>$/)?.[1] }); }
  out.forEach((x, i) => { const m = x.text.match(/\[rip([+-])(0x\w+)\]/), next = out[i + 1]?.at; if (m && next && !/^jmp/.test(x.text)) { const t = next + (m[1] === '-' ? -1n : 1n) * B(m[2]); if (x.note) assert.equal(t, x.note, x.text); x.text = x.text.replace(/\[rip.*?\]/, `[0x${t.toString(16)}]`); } }); return out; };
const put = (m, a, v, k) => split(modp(v, 8 * k), k).forEach((x, i) => m.set(a + B(i), x)), putD = (m, a, x) => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, x, true); for (let i = 0; i < 8; i++) m.set(a + B(i), v.getUint8(i)); };
const go = (code, regs, m = new Map(), more) => { put(m, SP, HOME, 8); return x86(code, { rsp: SP, ...regs }, m, more); }, int = (r) => signedOf(r.get('eax'), 32), nums = (s) => [...plain(s).matchAll(/-?\d+(?:\.\d+)?/g)].map((x) => Number(x[0]));

// ---------- Setting up a call from the words of the question
const A = 0x700000n, text = (m, a, s) => [...s].forEach((c, i) => m.set(a + B(i), c.charCodeAt(0)));
/** The struct in the show, as offsets and a size. */
const shape = (q) => { let o = 0, big = 4; const off = {}; for (const [, ty, names] of q.show.code.matchAll(/(long|int) ([a-z, ]+);/g)) for (const n of names.split(', ')) { const k = ty === 'long' ? 8 : 4; big = Math.max(big, k); while (o % k) o++; off[n] = [o, k]; o += k; } while (o % big) o++; return { off, size: o }; };
const setup = (q, ask = plain(q.ask)) => {
  const m = new Map(), regs = {}, xmm = {}, args = grab(ask, /(?:What does|For) f\((.*?)\)(?: return|, how)/)[0].split(', ').map((x) => x.trim()); let tuples = [...(ask.match(/= (\(.*?\))(?:\.|, in)/)?.[1] ?? '').matchAll(/\(([^)]*)\)/g)].map((x) => nums(x[1]));
  const point = { a: () => { const real = ask.match(/doubles in a are (.*?), and those/) ?? ask.match(/holds the doubles (.*?)\. What/); if (real) nums(real[1]).forEach((x, i) => putD(m, A + B(8 * i), x)); else nums(grab(ask, /holds the ints (.*?)\. What/)[0]).forEach((x, i) => put(m, A + B(4 * i), x, 4)); return A; }, b: () => { nums(grab(ask, /those in b are (.*?)\. What/)[0]).forEach((x, i) => putD(m, A + 0x1000n + B(8 * i), x)); return A + 0x1000n; },
    p: () => { if (/list/.test(ask)) { const spot = (i) => (i < tuples.length ? A + B((i * 5) % 11) * 64n : 0n); tuples.forEach(([k, c], i) => { put(m, spot(i), spot(i + 1), 8); put(m, spot(i) + 8n, k, 4); put(m, spot(i) + 12n, c, 4); }); return spot(0); } const S = shape(q), F = ['id', 'qty', 'price']; tuples.forEach((t, i) => F.forEach((f, j) => put(m, A + B(i * S.size + S.off[f][0]), t[j], S.off[f][1]))); return A; },
    s: () => { text(m, A, `${grab(ask, /s is the string "(.*?)"/)[0]}\0`); return A; }, t: () => { text(m, A + 0x1000n, `${grab(ask, /t is "(.*?)"/)[0]}\0`); return A + 0x1000n; } };
  const names = ['rdi', 'rsi', 'rdx']; let i = 0; for (const a of args) { if (/xmm0/.test(ask) && /K|comes in xmm0/.test(ask) && a === args.at(-1)) { xmm.xmm0 = Number(a); continue; } regs[names[i++]] = point[a] ? point[a]() : /^'/.test(a) ? B(a.charCodeAt(1)) : modp(B(a), 32); } void tuples; tuples = null; return { m, regs, xmm };
};
const run = (q, ask) => { const { m, regs, xmm } = setup(q, ask); return go(rows(q), regs, m, { xmm }); };

// ---------- From AT&T to Intel
const SIZE = { b: 'BYTE', w: 'WORD', l: 'DWORD', q: 'QWORD' }, wide = (r) => (/^r\d+$|^r[a-z]/.test(r) ? 'q' : /^e|d$/.test(r) && r !== 'dl' ? 'l' : 'b');
export const intel = (l) => {
  const [, op, rest = ''] = l.trim().match(/^(\S+)\s*(.*)$/); if (!rest) return { cltq: 'cdqe', cltd: 'cdq' }[op] ?? op; if (/^j/.test(op)) return `${op} ${rest}`; const parts = rest.match(/(?:[^,(]|\([^)]*\))+/g).reverse(); let name = op, size = null; const two = op.match(/^mov([zs])([bw])l$/);
  if (two) { name = `mov${two[1]}x`; size = SIZE[two[2]]; } else if (op === 'movslq') { name = 'movsxd'; size = 'DWORD'; } else if (/^(inc|dec|mov|cmp|add|sub)[bwlq]$/.test(op) && !['movb', 'sub', 'add'].includes(op)) { name = op.slice(0, -1); size = SIZE[op.at(-1)]; }
  const reg = parts.find((p) => p[0] === '%'); size ??= reg ? SIZE[wide(reg.slice(1))] : null;
  return `${name} ${parts.map((p) => { if (p[0] === '%') return p.slice(1); if (p[0] === '$') return p.slice(1); const m = p.match(/^(-?)(0x\w+)?\(%(\w+)(?:,%(\w+),(\d))?\)$/); assert.ok(m, p); return `${name === 'lea' ? '' : `${size} PTR `}[${m[3]}${m[4] ? `+${m[4]}*${m[5]}` : ''}${m[2] ? `${m[1] || '+'}${m[2]}` : ''}]`; }).join(',')}`;
};
const attCode = (q) => q.show.code.split('\n').map(intel), after = (q, k, re) => grab(q.ask, re)[k];

// ---------- Pieces used more than once
const frame = (q) => { const s = q.show.code; return { F: grab(s, /sub +rsp,(0x\w+)/).map(lit)[0], c: grab(s, /PTR \[rsp\+(0x\w+)\],rax/).map(lit)[0], b: /mov +rdi,rsp/.test(s) ? 0n : lit((s.match(/lea +rdi,\[rsp\+(0x\w+)\]/) ?? [0, '0'])[1]) }; };
const same = (q, truth) => q.lines.findIndex((l, i) => !truth[i](plain(l))) === q.bad;
const table = (q) => { const [lo, n, def] = grab(q.show.code, /sub +edi,(0x\w+)\ncmp +edi,(0x\w+)\nja +(\w+)/), m = mem(q), base = [...m.keys()][0], R = rows(q), hit = (a) => { const x = R.find((y) => y.at === a); return x ? lit(grab(x.text, /^mov eax,(\w+)$/)[0]) : null; }, to = (c) => { const i = modp(B(c) - B(lo), 32); return i > B(n) ? H(def) : base + signedOf(word(m, base + 4n * i, 4), 32); }; return { lo: Number(lo), n: Number(n), def: H(def), to, value: (c) => hit(to(c)) }; };
const first = (q) => q.show.code.split('\n\n')[0].split('\n'), HOLD = { '>': (a, b) => a > b, '<': (a, b) => a < b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b };
const cond = (o) => { const [, k1, x, j, k2, y] = plain(o).match(/^w0 (\S+) (\d+) (\S+) w1 (\S+) (\d+)$/); return (a, b) => { const p = HOLD[k1](a, Number(x)), r = HOLD[k2](b, Number(y)); return j === '&&' ? p && r : p || r; }; };
/** A small C of its own: "int f(short a, int b) { return (a + b) / b; }" on two raw 64-bit registers, or on two doubles or floats. Numbers have a type: [name, value]. */
const BITS = { char: 8, short: 16, int: 32, long: 64 }, bitsOf = (t) => BITS[t.replace(/^(un)?signed ?/, '')] ?? 32, fits = (t, v) => (t === 'double' ? Number(v) : t === 'float' ? Math.fround(Number(v)) : t.startsWith('unsigned') ? modp(B(v), bitsOf(t)) : signedOf(modp(B(v), bitsOf(t)), bitsOf(t)));
const conv = (t, [u, v]) => [t, fits(t, /double|float/.test(u) && !/double|float/.test(t) ? B(Math.trunc(v)) : v)], rank = ['int', 'unsigned', 'long', 'unsigned long', 'float', 'double'];
const evalC = (s, args) => {
  const [, ret, pa, body] = plain(s).match(/^(.+?) f\((.*?)\) \{ return (.*); \}$/), env = {}; let ints = 0, fl = 0; for (const p of pa.split(', ')) { const [, t, n] = p.match(/^(.*) (\w)$/); env[n] = /double|float/.test(t) ? [t, fits(t, args.x[fl++])] : [t, fits(t, args.r[ints++])]; }
  const T = body.match(/==|\w+|\S/g); let i = 0; const wide2 = ([t, v]) => (rank.includes(t) ? [t, v] : ['int', v]);
  const atom = () => { if (T[i] === '(') { if (rank.includes(T[i + 1])) { const t = T[i + 1]; i += 3; return conv(t, atom()); } i++; const v = sum(); i++; return v; } return /^\d/.test(T[i]) ? ['int', B(T[i++])] : wide2(env[T[i++]]); };
  const two = (o, p, q) => { const t = rank[Math.max(rank.indexOf(p[0]), rank.indexOf(q[0]))], x = conv(t, p)[1], y = conv(t, q)[1]; return o === '==' ? ['int', x === y ? 1n : 0n] : [t, fits(t, o === '/' ? x / y : o === '%' ? x % y : o === '*' ? x * y : o === '+' ? x + y : x - y)]; };
  const product = () => { let v = atom(); while (/^[*/%]$/.test(T[i] ?? '')) { const o = T[i++]; v = two(o, v, atom()); } return v; }, total = () => { let v = product(); while (/^[+-]$/.test(T[i] ?? '')) { const o = T[i++]; v = two(o, v, product()); } return v; }, sum = () => { let v = total(); while (T[i] === '==') { i++; v = two('==', v, total()); } return v; };
  return conv(ret, sum());
};
/** The one option that gives what the listing leaves behind, for every pair of arguments tried. */
const fitting = (q, tries) => only(q, (o) => tries.every((args) => { const [t, v] = evalC(o, args), c = q.show.code, single = /\wss\b|ss2si/.test(c), names = plain(o).match(/double|float/); if (names && (names[0] === 'float') !== single) return false; const g = go(rows(q), { rdi: args.r[0], rsi: args.r[1] }, new Map(), { xmm: { xmm0: names?.[0] === 'float' ? Math.fround(args.x[0]) : args.x[0], xmm1: names?.[0] === 'float' ? Math.fround(args.x[1]) : args.x[1] } }); return /double|float/.test(t) ? g.XR.xmm0 === v : modp(g.get('rax'), bitsOf(t)) === modp(v, bitsOf(t)); }));
const only = (q, good) => { const hit = q.options.filter(good); assert.equal(hit.length, 1, `${hit.length} options fit: ${hit.join(' ')}`); return hit[0]; };

export default {
  'listing-names': [
    (q) => { const t = plain(q.ask), m = t.match(/prints j\w+ +([0-9a-f]+) <\w+\+(0x\w+)>/); if (m) return H(m[1]) - B(m[2]); const [a, o] = hexes(t); return a + o; },
    (q) => { const [, f, o] = plain(q.ask).match(/<(\w+)\+(0x\w+)>/), start = grab(q.show.code, new RegExp(`^([0-9a-f]+) <${f}>:`)).map(H)[0]; return rows(q).find((x) => x.at === start + B(o)).text; },
    (q) => { const a = hexes(q.ask)[0], T = q.show.code.split('\n').map((l) => H(l.split(' ')[0])), best = T.filter((x) => x <= a).reduce((x, y) => (y > x ? y : x)); assert.deepEqual([...q.show.code.split('\n').map((l) => l.split(' ')[2])].sort(), q.show.code.split('\n').map((l) => l.split(' ')[2])); return [T.indexOf(best) + 1, a - best]; },
    (q) => { const [L, d] = hexes(q.ask), m = mem(q); let s = '', a = L + 7n + d; assert.equal(a, H(grab(q.ask, /# (\w+) </)[0])); while (Number(m.get(a))) s += String.fromCharCode(Number(m.get(a++))); return `"${s}"`; },
    (q) => { const [a, o] = grab(q.ask, /# (\w+) <\w+\+(0x\w+)>/), m = mem(q); assert.equal([...m.keys()][0] + B(o), H(a)); return [B(o) / 4n, word(m, H(a), 4)]; },
    (q) => { const h = hexes(q.ask); if (h.length === 4) { const [fa, ga, run, o] = h; return run - ga + fa + o; } const [ga, run, crash] = h; return crash - (run - ga); },
    (q) => { const [base, ret] = hexes(q.ask), R = rows(q), i = R.findIndex((x) => x.at === ret - base); assert.match(R[i - 1].text, /^call/); return R[i - 1].name; }],
  'att-output': [
    (q) => intel(grab(q.ask, /syntax is (.*)\?$/)[0]),
    (q) => { const [, b, vb, i, vi, l] = plain(q.ask).match(/it\. (\w+) is (0x\w+) and (\w+) is (\d+)\. .*does (.*) read/), m = l.match(/(-?)(0x\w+)?\(%(\w+),%(\w+),(\d)\)/); assert.deepEqual([m[3], m[4]], [b, i]); return B(vb) + B(vi) * B(m[5]) + (m[1] ? -1n : 1n) * B(m[2] ?? 0); },
    (q) => q.fields.map((f) => { const [a, b] = nums(f.label.replace(/e[ds]i/g, '')); return int(x86(attCode(q), { edi: B(a), esi: B(b) })); }),
    (q) => { const b = grab(q.ask, /bytes? ((?:[0-9a-f]{2} ?)+)\./)[0].trim().split(' ').map((x) => parseInt(x, 16)), m = new Map(b.map((x, i) => [A + B(i), x])), r = x86(attCode(q), { rdi: A }, m); return [signedOf(r.get('eax'), 32), signedOf(r.get('edx'), 32)]; },
    (q) => { const [e, s] = grab(q.ask, /edi is (\d+) and rsi is (0x\w+)/); return x86(attCode(q), { edi: B(e), rsi: B(s) }).get('rax'); },
    (q) => { const { m, regs } = setup(q); return int(go(rows(q.show.code).map((x) => ({ at: x.at, text: intel(x.text) })), regs, m)); },
    (q) => same(q, [(l) => { const [i, d, a, b] = [intel(grab(l, /^(.*?) makes/)[0]), ...grab(l, /makes (\w+) = (\w+) - (\w+)$/)]; return i === `sub ${a},${b}` && d === a; }, (l) => { const [i, a, b] = [intel(grab(l, /^(.*?) and then/)[0]), ...grab(l, /when (\w+) is less than (\w+)$/)]; return i === `cmp ${a},${b}`; }, (l) => /movzx \w+,BYTE/.test(intel(l.split(' reads')[0])) && /reads 1 byte and writes all of/.test(l), (l) => { const [u, v, s, d] = grab(l, /= (\w+) \+ (\w+) × (\d) \+ (\d+)$/); return intel(l.split(' makes')[0]) === `lea r9,[${u}+${v}*${s}+0x${Number(d).toString(16)}]`; }, (l) => /inc DWORD/.test(intel(l.split(' adds')[0])) && /of 4 bytes$/.test(l)])],
  'plt-got': [
    (q) => { const [a, b] = grab(q.show.code, /\n([0-9a-f]+): ff 25 ((?:[0-9a-f]{2} ?){4})/); return H(a) + 6n + signedOf(le(b.trim().split(' ').map((x) => parseInt(x, 16))), 32); },
    (q) => { const [s, g] = hexes(q.ask), f = grab(q.ask, /slot of (\w+)\?/)[0], n = Number(grab(q.show.code, new RegExp(`(\\d+)\\. ${f}(?:\\n|$)`))[0]) - 1; return [s + 16n * B(n), g + 8n * B(n)]; },
    (q) => { const R = rows(q.show.code), a = H(grab(q.ask, /does call (\w+) reach/)[0]), x = R.find((y) => y.at === a), slot = a + 6n + lit(grab(x.text, /rip\+(0x\w+)/)[0]); assert.equal(slot, x.note); return grab(q.show.code, new RegExp(`${slot.toString(16).padStart(16, '0')} R_X86_64_JUMP_SLOT (\\w+)`))[0]; },
    (q) => { const m = mem(q), k = [...m.keys()][0], fs = grab(q.ask, /slots of (.*), in that order/)[0].split(/, | and /), v = fs.map((_, i) => word(m, k + B(8 * i))); return [v.filter((x) => x > pow(40)).length, v[fs.indexOf(grab(q.ask, /stub of (\w+) jump/)[0])]]; },
    (q) => { const m = mem(q), from = hexes(q.ask)[0], b = grab(q.ask, /bytes e8 ((?:[0-9a-f]{2} ?){4})/)[0].trim().split(' ').map((x) => parseInt(x, 16)), stub = from + 5n + signedOf(le(b), 32), x = q.show.code.split('\n').find((l) => l.startsWith(`${stub.toString(16)}: jmp`)); return word(m, stub + 6n + lit(grab(x, /rip\+(0x\w+)/)[0])); },
    (q) => { const [a, b] = hexes(q.ask), m = mem(q); return word(m, [...m.keys()][0]) - a + b; },
    (q) => { const c = hexes(q.claim)[0], [s, d, n] = grab(q.show.code, /^(\w+): jmp +QWORD PTR \[rip\+(0x\w+)\]\n\w+: push +(0x\w+)/), at0 = H(s), slot = at0 + 6n + B(d), h = (l) => hexes(l), eq = (l, ...v) => String(h(l)) === String(v); assert.equal(B(n), (at0 - 0x401030n) / 16n); return same(q, [(l) => eq(l, c + 5n), (l) => /still holds/.test(l) && eq(l, slot, at0 + 6n), (l) => eq(l, B(n)), (l) => /to the slot$/.test(l), (l) => eq(l, c + 5n), (l) => /without the linker$/.test(l)]); }],
  'function-edges': [
    (q) => int(x86(q.show.code.split('\n').map((l) => l.replace(/ +/g, ' ')), {})),
    (q) => { const start = hexes(q.ask)[0], L = q.show.code.split('\n').map((l) => { const [a, b] = l.split(': '); return { at: H(a), b: b.trim().split(' ') }; }), ret = L.find((x) => x.b.join('') === 'c3'); L.forEach((x, i) => i && assert.equal(x.at, L[i - 1].at + B(L[i - 1].b.length))); const end = L.at(-1).at + B(L.at(-1).b.length); assert.equal(end % 16n, 0n); return [ret.at + 1n - start, end]; },
    (q) => { let sp = hexes(q.ask)[0], bp = 0n; const out = []; for (const l of q.show.code.split('\n').slice(1).map((x) => x.trim())) { const m = l.match(/^(sub|add) +rsp,(0x\w+)/); if (/^push/.test(l)) sp -= 8n; else if (/^pop/.test(l)) sp += 8n; else if (/^mov +rbp,rsp/.test(l)) bp = sp; else if (l === 'leave') sp = bp + 8n; else if (l === 'ret') assert.equal(sp, hexes(q.ask)[0]); else if (m) sp += (m[1] === 'sub' ? -1n : 1n) * B(m[2]); else if (/^call/.test(l)) out.push(sp - 8n); else if (/^jmp/.test(l)) out.push(sp); } return out; },
    (q) => { const [a, b] = q.show.code.split('\n\n').map(rows), i = a.findIndex((x) => /^call/.test(x.text)); assert.equal(a[i].text, `call ${b[0].at.toString(16)}`); const who = grab(q.ask, /ret of (\w+) go/)[0], k = b.findIndex((x) => x.name === who); if (k < 0) { assert.equal(who, a[i].name); assert.equal(b.at(-1).text, 'ret'); return a[i + 1].at; } return /^jmp/.test(b[k].text) ? a[i + 1].at : b[k + 1].at; },
    (q) => { const L = q.show.code.split('\n'), stack = ['main']; let f = grab(q.ask, /main calls (\w+),/)[0]; for (let k = 0; k < 2; k++) { const i = L.indexOf(`${f}:`), go2 = L.slice(i + 1).find((l) => /^ +(call|jmp)/.test(l)); if (/call/.test(go2)) stack.push(f); f = go2.trim().split(/ +/)[1]; } return [...stack, f].reverse().join(', '); },
    (q) => { const bp = hexes(q.ask)[0], m = mem(q); return [word(m, bp), bp + 16n, word(m, bp + 8n)]; }],
  'stack-protector': [
    (q) => { const f = frame(q); return hexes(q.ask)[0] - f.F + f.c; }, (q) => { const m = mem(q); return word(m, [...m.keys()][0] + frame(q).c); }, (q) => { const f = frame(q); return [hexes(q.ask)[0] - f.F + f.b, f.c - f.b, f.F - f.b]; },
    (q) => { const f = frame(q), d = Number(f.c - f.b), n = Number(grab(q.ask, /One has (\d+) characters/)[0]); let least = 1; while (!(least > d)) least++; let over = 0; for (let i = 0; i <= n; i++) if (i >= d && i < d + 8) over++; return [least, over, hexes(q.ask)[0] - f.F + f.b + B(n)]; },
    (q) => { const c = hexes(q.ask)[0], [n, s] = grab(q.ask, /last (\d) characters, (\w+), and/), b = split(c, 8); assert.equal(s.length, Number(n)); [...s, '\0'].forEach((x, i) => { b[i] = x.charCodeAt(0); }); return modp(le(b) - c, 64); },
    (q) => { const f = frame(q), d = Number(f.c - f.b); return same(q, [(l) => Number(grab(l, /is (\d+) bytes above/)[0]) === d, (l) => { const [n, no] = grab(l, /^(\d+) characters (do not|already) change it$/); assert.equal(Number(n), d); return no === 'do not'; }, (l) => { const [n, k] = grab(l, /^(\d+) characters write (\d+) of its bytes/).map(Number); assert.ok(n > d); return k === n + 1 - d; }, (l) => /does not give 0/.test(l), (l) => /never runs/.test(l)]); }],
  division: [
    (q) => { const [a, b] = grab(q.ask, /edi is (-?\d+) and esi is (-?\d+)/).map(B), r = x86(q.show.code.split('\n'), { edi: a, esi: b }); return [int(r), signedOf(r.get('edx'), 32)]; },
    (q) => { const [a, b] = grab(q.ask, /edi = (-?\d+) and esi = (-?\d+)/).map(B); return int(x86(q.show.code.split('\n'), { edi: a, esi: b })); },
    (q) => { const e = hexes(q.ask)[0], c = B(grab(q.ask, /ecx is (\d+)/)[0]); return [int(x86(['cdq', 'idiv ecx'], { eax: e, ecx: c })), x86(['xor edx,edx', 'div ecx'], { eax: e, ecx: c }).get('eax')]; },
    (q) => fitting(q, [[0xfffffff0ffffff9dn, 0x100000007n], [0x5000000c8n, 0x2fffffffbn], [0x300008183n, 0x40000000dn], [0x7000001f4n, 0x100000019n], [0xfffffffffffff06an, 0xfffffffffffffff9n], [0x500000064n, 0x30000000an], [0xfffffffffffffffdn, 7n],[0xffffffffffffffecn, 5n]].map((r) => ({ r, x: [0, 0] }))),
    (q) => { const n = lit(grab(q.show.code, /ecx,(0x\w+)/)[0]) * (/rep \w+ QWORD/.test(q.show.code) ? 8n : 4n); return [n, hexes(q.ask)[0] + n]; },
    (q) => { const [a, d, c] = hexes(q.ask), r = x86(['div ecx'], { eax: a, edx: d, ecx: c }); return [r.get('eax'), r.get('edx')]; }],
  'scalar-floats': [
    (q) => { const [x, y] = grab(q.ask, /with (-?[\d.]+) in xmm0 and (-?[\d.]+) in xmm1/).map(Number); return x86(q.show.code.split('\n'), {}, new Map(), { xmm: { xmm0: x, xmm1: y } }).XR.xmm0; },
    (q) => { const [a, k, n] = grab(q.ask, /double at (0x\w+) is ([\d.]+)\. .* edi = (-?\d+)/), m = new Map(); putD(m, B(a), Number(k)); return int(go(rows(q), { edi: B(n) }, m)); },
    (q) => { const [x] = rows(q), a = x.at + 8n + (/rip-/.test(x.text) ? -1n : 1n) * lit(grab(x.text, /rip[+-](0x\w+)/)[0]); assert.equal(a, x.note); return dbl(at(mem(q), a, 8)); },
    (q) => fitting(q, [[7n, 3n, 2.75, 3.5], [2000000011n, 2000000033n, 5.5, -2.5], [-19n, 4n, -7.75, 6.75], [2000000000n, -2000000000n, 2.5, -7.75], [3n, 9n, -7.75, 9.5]].map(([a, b, x, y]) => ({ r: /f\((double|float) a, int/.test(q.options[0]) ? [b, a] : [modp(a, 32), modp(b, 32)], x: [x, y] }))),
    (q) => { const got = new Set(); for (const [, k, o] of q.show.code.matchAll(/(XMMWORD|QWORD|DWORD) PTR \[rdi(?:\+(0x\w+))?\]/g)) for (let i = 0; i < { XMMWORD: 16, QWORD: 8, DWORD: 4 }[k]; i++) got.add(Number(o ?? 0) + i); assert.ok([...got].every((x) => x < got.size)); return [got.size, hexes(q.ask)[0] + B(got.size) - 1n]; },
    (q) => { const r = run(q); return /return in eax/.test(plain(q.ask)) ? int(r) : r.XR.xmm0; }],
  'jump-tables': [
    (q) => { const m = mem(q), i = B(grab(q.ask, /edi is (\d+) here/)[0]), t = rows(q)[0].note; assert.equal([...m.keys()][0], t); rows(q); return t + signedOf(word(m, t + 4n * i, 4), 32); },
    (q) => { const [lo, n] = grab(q.show.code, /sub +edi,(0x\w+)\n.*cmp +edi,(0x\w+)/).map(Number), c = Number(grab(q.ask, /for c = (\d+)/)[0]); return [lo, lo + n, modp(c - lo, 32)]; },
    (q) => int(go(rows(q), { edi: B(grab(q.ask, /for c = (\d+)/)[0]) }, mem(q))),
    (q) => table(q).value(Number(grab(q.ask, /for c = (\d+)/)[0])),
    (q) => { const t = table(q), v = B(grab(q.ask, /edi is (\d+) returned/)[0]), hit = []; for (let c = 0; c < 200; c++) if (t.value(c) === v) hit.push(c); assert.equal(hit.length, 1); return hit[0]; },
    (q) => { const t = table(q), none = []; for (let c = t.lo; c <= t.lo + t.n; c++) if (t.to(c) === t.def) none.push(c); assert.ok(t.to(t.lo) !== t.def && t.to(t.lo + t.n) !== t.def); return [t.n + 1 - none.length, none.reduce((a, x) => a + x, 0)]; }],
  'arm-habits': [
    (q) => { const x = hexes(q.ask)[0], m = new Map(); arm(q.show.code.split('\n').map((l) => l.replace(/ +/, ' ').replace(/^stp (\w+), (\w+), /, 'stp $1, $2, ')), { x0: x }, m); const k = [...m.keys()]; assert.equal(k.at(-1) - k[0] + 1n, B(k.length)); return [k.length, k.at(-1) + 1n]; },
    (q) => { const w1 = B(grab(q.ask, /w1 is (\d+)/)[0]); return q.fields.map((f) => signedOf(arm(first(q), { w0: B(nums(f.label.replace('w0', ''))[0]), w1 }).get('w0'), 32)); },
    (q) => { const v = hexes(q.ask)[0], k = Number(grab(q.ask, /have (\d+) bits/)[0]); return v % pow(k); },
    (q) => q.fields.map((f) => { const [a, b] = nums(f.label); return arm(first(q), { w0: B(a), w1: B(b) }).get('w0'); }),
    (q) => { const k = nums(q.options[0].replace(/w\d/g, '')), pts = []; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) pts.push([k[0] + a, k[1] + b]); const r = pts.map(([a, b]) => arm(first(q), { w0: modp(a, 32), w1: modp(b, 32) }).get('w0') === 1n); return only(q, (o) => pts.every(([a, b], i) => cond(o)(a, b) === r[i])); },
    (q) => q.fields.map((f) => { const [a, b, c] = nums(f.label); return arm(first(q), { w0: B(a), w1: B(b), w2: B(c) }).get('w0'); })],
  'whole-functions': [
    (q) => int(run(q)),
    (q) => { const S = /struct row/.test(q.show.code) ? shape(q) : null, k = S ? 0 : nums(q.options[0].replace('a[i]', '')).at(-1), v = S ? [[3, 5, 11], [7, 2, 4], [1, 13, 9]] : [k - 1, k, k + 1, k + 40, -3], m = new Map(); if (S) v.forEach((t, i) => ['id', 'qty', 'price'].forEach((f, j) => put(m, A + B(i * S.size + S.off[f][0]), t[j], S.off[f][1]))); else v.forEach((x, i) => put(m, A + B(4 * i), x, 4)); const got = Number(int(go(rows(q), { rdi: A, esi: B(v.length) }, m)));
      return only(q, (o) => { const t = plain(o), f = t.match(/p\[i\]\.(\w+) ([*-]) p\[i\]\.(\w+)/), g = t.match(/a\[i\] (\S+) (\d+)\) (.*)/), F = ['id', 'qty', 'price']; return got === (S ? v.reduce((s, x) => { const [a, b] = [x[F.indexOf(f[1])], x[F.indexOf(f[3])]]; return s + (f[2] === '*' ? a * b : a - b); }, 0) : v.filter((x) => HOLD[g[1]](x, Number(g[2]))).reduce((s, x) => s + (g[3] === 'c++;' ? 1 : x), 0)); }); },
    (q) => int(run(q)), (q) => int(run(q)), (q) => int(run(q)),
    (q) => { const r = run(q); return [r.calls + 1, SP - r.low]; },
    (q) => { const r = run(q); return [int(r), /read an int/.test(q.ask) ? r.count.read : r.count.idiv]; },
    (q) => { const [x, v] = grab(q.ask, /does f\((?:(\d+), )?n\) return (\d+)\?/), hit = []; for (let n = 1; n < 24 && hit.length < 1; n++) if (int(go(rows(q), x ? { edi: B(x), esi: B(n) } : { edi: B(n) })) === B(v)) hit.push(n); return hit[0]; },
    (q) => { const R = rows(q), wide2 = /long id/.test(q.claim), N = wide2 ? { 0: 'id', 8: 'qty', 12: 'price' } : { 0: 'id', 4: 'qty', 8: 'price' }, adds = R.filter((x) => /^add rdi/.test(x.text)), size = Number(adds.at(-1).text.split(',')[1]), lead = adds.length > 1 ? Number(adds[0].text.split(',')[1]) : 0, off = R.flatMap((x) => { const m = x.text.match(/DWORD PTR \[rdi(?:\+(0x\w+))?\]/); return m ? [lead + Number(m[1] ?? 0)] : []; }), mul = R.some((x) => /^imul/.test(x.text)), before = R.findIndex((x) => /^jge/.test(x.text)) < R.findIndex((x) => /PTR/.test(x.text));
      return same(q, [(l) => Number(grab(l, /has (\d+) bytes/)[0]) === size, (l) => { const [x, a, y, b] = grab(l, /reads (\w+) at \+(\d+) and (\w+) at \+(\d+)/); return Number(a) === off[0] && Number(b) === off[1] && x === N[off[0]] && y === N[off[1]]; }, (l) => (mul ? /product/ : /difference/).test(l), (l) => before && /reads no row/.test(l), (l) => { const [a, b, v] = grab(l, /Rows \((.*?)\) and \((.*?)\) give (-?\d+)/), m = new Map(), O = Object.keys(N).map(Number); [a, b].forEach((t, i) => nums(t).forEach((x, j) => put(m, A + B(i * size + O[j]), x, wide2 && !j ? 8 : 4))); return int(go(R, { rdi: A, esi: 2n }, m)) === B(v); }]); }],
};
void ints; void after;
