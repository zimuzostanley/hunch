// Chapter 6, checked from the dumps, structs, code and maps that each question shows.
import { assert, grab, hexes, ints, lit, modp, pow, signedOf } from './kit.js';
import { at, dump, le, split } from './t5.js';
const B = BigInt, SIZE = { char: 1, bool: 1, uint8_t: 1, short: 2, uint16_t: 2, int: 4, float: 4, uint32_t: 4, long: 8, double: 8, uint64_t: 8 };
const sizeOf = (t) => (t.includes('*') ? 8 : SIZE[t.trim()]), h2 = (b) => b.map((x) => Number(x).toString(16).padStart(2, '0')).join(' '), codes = (s) => [...s].map((c) => c.charCodeAt(0));
const M = (q) => { const m = dump(q.show.code.split('\n').filter((l) => /^[0-9a-f]{12}: /.test(l)).join('\n')), u = (a, k = 8) => le(at(m, a, k)); return { m, u, str: (a) => { let s = '', x; while ((x = at(m, a++, 1)[0])) s += String.fromCharCode(x); return s; } }; };
const h = (q, i = 0) => hexes(q.ask)[i];
/** A struct laid out by trying addresses one at a time. */
const lay = (ms) => { let e = 0, strict = 1; const off = {}; for (const { n, size, al, count } of ms) { while (e % al) e++; off[n] = e; e += size * count; strict = Math.max(strict, al); } const last = e; while (e % strict) e++; return { off, size: e, al: strict, used: ms.reduce((t, m) => t + m.size * m.count, 0), last }; };
const decls = (body, known = {}) => [...body.matchAll(/((?:struct |union )?\w+) (\*?)(\w+)(?:\[(\d+)\])?;/g)].map(([, t, p, n, c]) => { const k = p ? { size: 8, al: 8 } : known[t] ?? { size: SIZE[t], al: SIZE[t] }; assert.ok(k.size, t); return { n, ...k, count: Number(c || 1), t }; });
const S = (code) => { const known = {}; const inner = code.match(/^(struct I|union U) \{ (.*) \};$/m); if (inner) { const ms = decls(inner[2]), L = lay(ms); if (inner[1] === 'union U') { let s = Math.max(...ms.map((m) => m.size)); while (s % L.al) s++; known['union U'] = { size: s, al: L.al }; } else known['struct I'] = { size: L.size, al: L.al }; } return decls(code.match(/struct S \{\n([^}]*)\};/)[1], known); };
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const maps = (q) => [...q.show.code.matchAll(/^([0-9a-f]+)-([0-9a-f]+) (\S{4}) ([0-9a-f]{8})$/gm)].map(([, a, b, p, o]) => ({ a: B(`0x${a}`), b: B(`0x${b}`), p, o: B(`0x${o}`) }));
const find = (rows, a) => rows.find((x) => a >= x.a && a < x.b);
export default {
  'follow-pointers': [
    (q) => M(q).u(h(q)),
    (q) => { const m = M(q); return m.u(m.u(h(q)), 4); },
    (q) => { const m = M(q), p = m.u(m.u(h(q))); return q.kind === 'num' ? m.u(p, 4) : m.str(p); },
    (q) => { const m = M(q); let p = m.u(h(q)); for (let i = 0; i < q.ask.split('->next').length - 1; i++) p = m.u(p); return m.u(p + 8n, 4); },
    (q) => { const m = M(q), [i, j] = grab(q.ask, /names\[(\d)\](?:\[(\d)\])?/), p = m.u(m.u(h(q)) + 8n * B(i)); return j === undefined ? m.str(p) : p + B(j); }],
  'pointer-arithmetic': [
    (q) => { const [t, s, n] = grab(q.ask, /^(.*\*)p holds .* What is p ([+-]) (\d+)\?/); const k = B(sizeOf(t.replace(/ ?\*$/, ''))); let a = h(q); for (let i = 0; i < Number(n); i++) a = s === '+' ? a + k : a - k; return a; },
    (q) => { if (/&a/.test(q.ask)) { const [i] = grab(q.ask, /&a\[(\d+)\]/), [z] = grab(q.ask, /struct is (\d+) bytes/); return h(q) + B(i) * B(z); } const k = sizeOf(grab(q.ask, /^(.*\*)p holds/)[0].replace(/ ?\*$/, '')); return (h(q) - h(q, 1)) / B(k); },
    (q) => { const [t, , C, i, j] = grab(q.ask, /^(.*?)a\[(\d+)\]\[(\d+)\] starts.*&a\[(\d+)\]\[(\d+)\]/); let n = 0; for (let y = 0; y < Number(i); y++) n += Number(C); return h(q) + B((n + Number(j)) * sizeOf(t)); },
    (q) => { const [t, N] = grab(q.show.code, /^(\w+) a\[(\d+)\]/), k = SIZE[t], e = grab(q.show.code, /void \*p = (.*);/)[0], a = h(q); let m; if (e === '&a + 1') return a + B(k * Number(N)); if ((m = e.match(/^&a\[(\d+)\] \+ (\d+)$/))) return a + B(k * Number(m[1])) + B(k * Number(m[2])); if ((m = e.match(/^\((\w+) \*\)(?:a|\(a \+ (\d+)\)) \+ (\d+)$/))) return a + B(k * Number(m[2] || 0) + SIZE[m[1]] * Number(m[3])); assert.fail(e); },
    (q) => { const [z] = grab(q.ask, /structs, (\d+) bytes/), d = h(q, 1) - h(q); let i = 0, o = Number(d); while (o >= Number(z)) { o -= Number(z); i++; } const ms = decls(q.show.code), L = lay(ms); assert.equal(L.size, Number(z)); for (const l of q.show.code.matchAll(/(\w+); *\/\/ \+(\d+)/g)) assert.equal(L.off[l[1]], Number(l[2])); return [i, o]; }],
  'struct-layout': [
    (q) => lay(S(q.show.code)).off[grab(q.ask, /struct S, (\w)\)/)[0]],
    (q) => lay(S(q.show.code)).size,
    (q) => { const L = lay(S(q.show.code)); return [L.off[q.fields[0].label.slice(-1)], L.size, L.size - L.used]; },
    (q) => { const ms = S(q.show.code); return [lay(ms).size, Math.min(...perms(ms).map((p) => lay(p).size))]; },
    (q) => { const L = lay(S(q.show.code)); return [L.off.b, L.off.c, L.size]; },
    (q) => { const ms = S(q.show.code), L = lay(ms), [k, n] = grab(q.ask, /s\[(\d)\]\.(\w)/), f = ms.find((x) => x.n === n), v = M(q).u(h(q) + B(Number(k) * L.size + L.off[n]), f.size); return f.t.startsWith('uint') ? v : signedOf(v, 8 * f.size); }],
  'walk-structures': [
    (q) => { const m = M(q); let a = h(q), t = 0n; while (a) { t += m.u(a); a = m.u(a + 8n); } return t; },
    (q) => { const m = M(q), a = h(q), [i] = grab(q.fields[2].label, /v\[(\d+)\]/), s = m.u(a); return [(m.u(a + 8n) - s) / 4n, (m.u(a + 16n) - s) / 4n, m.u(s + 4n * B(i), 4)]; },
    (q) => { const m = M(q), args = []; for (let a = h(q); m.u(a); a += 8n) args.push(m.str(m.u(a))); const [k] = grab(q.ask, /argv\[(\d)\]/); return q.kind === 'text' ? args[k] : [args.length, args[k].length]; },
    (q) => { const m = M(q), [id] = grab(q.ask, /whose id is (\d+)/); let a = h(q); while (m.u(a + 8n, 4) !== B(id)) a = m.u(a + 16n); return m.str(m.u(a)); },
    (q) => { const m = M(q), k = B(grab(q.ask, /for the key (\d+)/)[0]); let a = h(q), last; while (a) { last = a; const v = m.u(a); if (v === k) break; a = m.u(a + (k < v ? 8n : 16n)); } return last; }],
  'stack-dump': [
    (q) => { const a = h(q) - lit(grab(q.ask, /rbp-(0x\w+)/)[0]); assert.equal(h(q) % 16n, 0n); return [a, M(q).u(a, 4)]; },
    (q) => { const a = h(q); assert.equal(a % 16n, 0n); return M(q).u(/return to/.test(q.ask) ? a + 8n : a); },
    (q) => { const m = M(q); let f = h(q); for (let i = 1; i < Number(grab(q.ask, /pc of frame #(\d)/)[0]); i++) { assert.equal(f % 16n, 0n); f = m.u(f); } return m.u(f + 8n); },
    (q) => { const m = M(q); let f = h(q); assert.equal(f % 16n, 0n); for (let i = 0; i < (/caller's caller/.test(q.ask) ? 2 : /its caller/.test(q.ask) ? 1 : 0); i++) f = m.u(f); return m.u(f + 8n); },
    (q) => { const [N, d] = grab(q.ask, /buf\[(\d+)\] at \[rbp-(0x\w+)\]/); assert.ok(lit(d) >= B(N)); if (q.fields) { const start = h(q, 1) - lit(d); return [h(q, 1) + 8n - start, h(q, 1) + 8n]; } const mem = [...Array(Number(lit(d)) + 8).fill(0), ...split(h(q, 1), 8)], n = Number(grab(q.ask, /copies (\d+) letters/)[0]); for (let i = 0; i < n; i++) mem[i] = 65; mem[n] = 0; assert.ok(mem.length === Number(lit(d)) + 16); return le(mem.slice(-8)); },
    (q) => { let rsp = 0n; const saved = {}; for (const l of q.show.code.split(/\n|; /)) { const p = l.match(/^push (\w+)/), s = l.match(/^sub +rsp, (0x\w+)/); if (p) { rsp -= 8n; saved[p[1]] = rsp; } if (s) rsp -= B(s[1]); } assert.equal((h(q) - rsp + 8n) % 16n, 0n); const w = q.ask.match(/What was in (\w+)/)?.[1]; return M(q).u(h(q) - rsp + (w ? saved[w] : 0n)); }],
  'writes-overlaps': [
    (q) => { const b = Array(8).fill(0); for (const l of q.show.code.split('\n')) { const [w, o, v] = grab(l, /^mov (\w+) ptr \[rdi\+?(\d)?\], (0x\w+)$/), k = { byte: 1, word: 2, dword: 4 }[w]; assert.ok(lit(v) < pow(8 * k)); split(lit(v), k).forEach((x, i) => { assert.ok(Number(o || 0) + i < 8); b[Number(o || 0) + i] = x; }); } return h2(b); },
    (q) => { const b = Array(8).fill(0xaa); for (const [, o, s] of q.show.code.matchAll(/strcpy\(buf(?: \+ (\d))?, "(\w+)"\)/g)) [...codes(s), 0].forEach((x, i) => { b[Number(o || 0) + i] = x; }); assert.equal(b.length, 8); return h2(b); },
    (q) => { const b = [...grab(q.ask, /characters (\w{8})\./)[0]], m = q.show.code.match(/memmove\(buf(?: \+ (\d))?, buf(?: \+ (\d))?, (\d)\)/); if (m) { const [d, s, n] = [m[1] || 0, m[2] || 0, m[3]].map(Number), t = b.slice(s, s + n); b.splice(d, n, ...t); } else { const [d, s, n] = grab(q.show.code.replace(/\n/g, ' '), /d = buf \+ (\d), \*s = buf \+ (\d);.*i < (\d);/).map(Number); for (let i = 0; i < n; i++) b[d + i] = b[s + i]; } assert.equal(b.length, 8); return b.join(''); },
    (q) => { const [n] = grab(q.show.code, /name\[(\d+)\]/), [v] = grab(q.show.code, /level = (0x\w+)/), [s] = grab(q.show.code, /"(\w+)"/), b = [...Array(Number(n)).fill(0), ...split(lit(v), 4)]; [...codes(s), 0].forEach((x, i) => { b[i] = x; }); assert.equal(b.length, Number(n) + 4); return le(b.slice(-4)); },
    (q) => { const c = q.show.code, v = [...c.split('};')[0].matchAll(/0x\w+/g)].map((x) => lit(x[0])), b = v.flatMap((x) => split(x, 4)), m = c.match(/memmove\((\(char \*\))?&a\[(\d)\](?: \+ (\d))?, &a\[(\d)\], (\d+)\)/), d = 4 * m[2] + Number(m[3] || 0), s = 4 * m[4], n = Number(m[5]), t = b.slice(s, s + n); assert.equal(t.length, n); t.forEach((x, i) => { assert.ok(d + i < b.length); b[d + i] = x; }); const k = 4 * Number(grab(q.ask, /a\[(\d)\] afterwards/)[0]); return le(b.slice(k, k + 4)); }],
  'address-kinds': [
    (q) => { const w = grab(q.ask, /points into (.*)\?/)[0], v = hexes(q.show.code).filter((x) => { const s = x.toString(16); return s.length === 12 && (/AArch64/.test(q.ask) ? { 'the stack': /^ffff[c-f]/, 'a shared library': /^ffff[89ab]/, 'the program or its heap': /^aaaa/ } : { 'the stack': /^7ff[c-f]/, 'a shared library': /^7f([0-9a-e]|f[0-9ab])/, 'the program or its heap': /^5[56]/ })[w].test(s); }); assert.equal(v.length, 1); return v[0]; },
    (q) => { const m = M(q), arm = /AArch64/.test(q.ask), n = [0, 0, 0]; for (const a of m.m.keys()) if (a % 8n === 0n) { const s = m.u(a).toString(16); if (s.length === 12) n[(arm ? [/^ffff[c-f]/, /^ffff[89ab]/, /^aaaa/] : [/^7ff[c-f]/, /^7f/, /^5[56]/]).findIndex((x) => x.test(s))]++; } return n; },
    (q) => { const m = M(q), ks = [...m.m.keys()], hit = ks.filter((a) => a % 8n === 0n && m.m.get(a) === 0 && [1n, 2n, 3n, 4n, 5n, 6n, 7n].every((i) => m.m.get(a + i) !== 0)); assert.equal(hit.length, 1); const o = q.ask.match(/\[rsp\+(0x\w+)\]/); return [hit[0], hit[0] - ks[0] - (o ? lit(o[1]) : 0n)]; },
    (q) => modp(h(q), 56) + B(grab(q.ask, /#(\d+)\]/)[0]),
    (q) => { const a = modp(h(q), 39), [x] = maps(q); assert.ok(a >= x.a && a < x.b); assert.equal(a % 4n, 0n); assert.equal((h(q) / pow(55)) % 2n, 0n); return [a, a - x.a + x.o]; }],
  'virtual-maps': [
    (q) => { const a = h(q); return [a / 4096n, a % 4096n]; },
    (q) => { const a = h(q), x = find(maps(q), a); return [a - x.a + x.o, x.b - a]; },
    (q) => { const n = hexes(q.ask); if (/is loaded at/.test(q.ask)) return n[0] + n[1]; if (/At which address is the library/.test(q.ask)) { assert.equal((n[0] - n[1]) % 4096n, 0n); return n[0] - n[1]; } return n[0] - n[1] + n[2]; },
    (q) => { const s = signedOf(h(q), 64), c = signedOf(modp(h(q), 48), 48); if (s === c) return s >= 0n ? 'a user address' : 'a kernel address'; const hi = h(q) / pow(48); return hi === 0n ? 'not canonical: bit 47 is on but the bits above it are off' : 'not canonical: the top bits are on but not all alike down to bit 47'; },
    (q) => { const o = h(q), x = maps(q).find((y) => o >= y.o && o < y.o + (y.b - y.a)); return x.a + o - x.o; },
    (q) => { const [pc, o, v] = hexes(q.ask), [x] = maps(q); assert.equal(x.o, o); const a = pc - x.a + v, syms = [...q.show.code.matchAll(/^([0-9a-f]{16}) T/gm)].map((m) => B(`0x${m[1]}`)).filter((s) => s <= a); return a - syms.reduce((p, s) => (s > p ? s : p)); },
    (q) => { const rows = maps(q), m = M(q), hits = []; for (let i = 0n; i < 4n; i++) { const v = m.u(h(q) + 8n * i), x = find(rows, v); if (x?.p === 'r-xp') hits.push(v - x.a + x.o); } assert.equal(hits.length, 1); return hits[0]; }],
};
void ints;
