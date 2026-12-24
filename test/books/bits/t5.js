// Chapter 5, checked from the words and the dumps of each question.
import { assert, bitsOf, fromBits, grab, hexes, ints, lit, modp, plain, pow, signedOf } from './kit.js';
const B = BigInt, SIZE = { uint8_t: 1, uint16_t: 2, uint32_t: 4, uint64_t: 8, int: 4, double: 8, 'char *': 8 };
const h2 = (b) => b.map((x) => Number(x).toString(16).padStart(2, '0')).join(' '), bytesOf = (s) => s.trim().split(/\s+/).map((x) => parseInt(x, 16));
/** Little and big endian by adding up places. */
export const le = (b) => b.reduce((t, x, i) => t + B(x) * pow(8 * i), 0n), beN = (b) => le([...b].reverse());
export const split = (v, k) => Array.from({ length: k }, (_, i) => Number((B(v) / pow(8 * i)) % 256n));
/** Reads any of the dumps into a map from address to byte, following each tool's own rules. */
export function dump(code) {
  const mem = new Map(), set = (a, x) => mem.set(B(a), x); const kind = /^\$ (.*)$/m.exec(code)?.[1] ?? '';
  for (const l of code.split('\n')) {
    let m; if (/^\$|^\(gdb\)/.test(l)) continue;
    if ((m = l.match(/^(0x[0-9a-f]+): +(.*)$/))) { let a = B(m[1]); for (const v of m[2].split(/ +/)) { const k = (v.length - 2) / 2; split(B(v), k).forEach((x, i) => set(a + B(i), x)); a += B(k); } continue; }
    if ((m = l.match(/^([0-9a-f]+): (.*)$/))) { let a = B(`0x${m[1]}`); const e = kind.includes('-e'), body = m[2].slice(0, e ? 17 : 20); if (e) body.trimEnd().split(' ').forEach((g) => { const b = g.match(/../g).map((x) => parseInt(x, 16)).reverse(); b.forEach((x) => set(a++, x)); }); else for (const x of body.replace(/ /g, '').match(/../g)) set(a++, parseInt(x, 16));
      const text = m[2].slice(e ? 20 : 21); [...text].forEach((c, i) => { const x = mem.get(B(`0x${m[1]}`) + B(i)); assert.equal(c, x >= 32 && x <= 126 ? String.fromCharCode(x) : '.'); }); continue; }
    if ((m = l.match(/^([0-9a-f]{6,7}) (.+)$/))) { let a = B(`0x${m[1]}`); for (const g of m[2].trim().split(' ')) { const b = g.match(/../g).map((x) => parseInt(x, 16)).reverse(); b.forEach((x) => set(a++, x)); } }
  }
  return mem;
}
export const at = (mem, a, k) => Array.from({ length: Number(k) }, (_, i) => { const x = mem.get(B(a) + B(i)); assert.notEqual(x, undefined, `no byte at 0x${(B(a) + B(i)).toString(16)}`); return x; });
const off = (q, re = /offset (0x[0-9a-f]+|\d+)/) => lit(grab(q.ask, re)[0]), typed = (q) => SIZE[grab(q.ask, /(uint\d+_t)/)[0]];
/** UTF-8 by the table in the standard. */
const cps = (b) => { const out = []; for (let i = 0; i < b.length;) { const x = b[i], n = x < 128 ? 1 : x >= 0xf0 ? 4 : x >= 0xe0 ? 3 : 2; assert.ok(x < 128 || x >= 0xc2); let v = n === 1 ? x : x % 2 ** (7 - n); for (let j = 1; j < n; j++) { assert.equal(b[i + j] >> 6, 2); v = v * 64 + (b[i + j] % 64); } out.push(v); i += n; } return out; };
const enc = (v) => { if (v < 0x800) return [192 + Math.floor(v / 64), 128 + (v % 64)]; if (v < 0x10000) return [224 + Math.floor(v / 4096), 128 + (Math.floor(v / 64) % 64), 128 + (v % 64)]; return [240 + Math.floor(v / 262144), 128 + (Math.floor(v / 4096) % 64), 128 + (Math.floor(v / 64) % 64), 128 + (v % 64)]; };
/** The value of float bits, from the definition. */
const flt = (n, e, f) => { const b = bitsOf(n, 1 + e + f), ex = Number(fromBits(b.slice(f, f + e))) - (2 ** (e - 1) - 1); let m = 1; for (let i = 0; i < f; i++) if (b[i]) m += 2 ** (i - f); return (b[e + f] ? -1 : 1) * m * 2 ** ex; };
const unflt = (x, e, f) => { const s = x < 0 ? 1n : 0n; let m = Math.abs(x), ex = 0; while (m >= 2) { m /= 2; ex++; } while (m < 1) { m *= 2; ex--; } return s * pow(e + f) + B(ex + 2 ** (e - 1) - 1) * pow(f) + B((m - 1) * 2 ** 52) / pow(52 - f); };
const utfDecode = (q) => { const [c, ...more] = cps(bytesOf(grab(q.ask, /(?:pair|sequence) ([0-9a-f ]+)\?/)[0])); assert.equal(more.length, 0); return c; }, utfCode = (q) => (/Encode/.test(q.ask) ? h2(enc(parseInt(grab(q.ask, /U\+([0-9A-F]+)/)[0], 16))) : utfDecode(q));
const elf = (q) => { const m = dump(q.show.code), wide = at(m, 4, 1)[0] === 2, big = at(m, 5, 1)[0] === 2; assert.deepEqual(at(m, 0, 4), [0x7f, 69, 76, 70]); return { m, wide, big, get: (a, k) => (big ? beN : le)(at(m, a, k)) }; };
const dec = (q) => grab(q.ask, /(-?[\d.]+)(?: as a|\.$)/)[0];
export default {
  'numbered-bytes': [
    (q) => { const [t, k, , last] = grab(q.ask, /^An? (.+) takes (\d+) bytes.*What is the address of (its (last) byte)?/); assert.equal(SIZE[t], Number(k)); return hexes(q.ask)[0] + B(k) - (last ? 1n : 0n); },
    (q) => { const f = q.show.code.split('\n').map((l) => l.match(/^(\w+) (\w);$/)), n = q.ask.match(/Where does (\w) start/)?.[1]; let a = hexes(q.ask)[0]; for (const [, t, v] of f) { if (v === n) return a; a += B(SIZE[t]); } assert.ok(!n); return a; },
    (q) => { const [n, m] = grab(q.ask, /P is (\d+) bytes .* Q is (\d+) bytes/).map(BigInt), [a, b] = hexes(q.ask); let c = 0; for (let x = a; x < a + n; x++) if (x >= b && x < b + m) c++; return c; },
    (q) => { const n = grab(q.ask, /object of (\d+) bytes/)[0], a = hexes(q.ask)[0], s = new Set(); for (let i = 0n; i < B(n); i++) s.add((a + i) / 64n); return s.size; }],
  endianness: [
    (q) => h2(split(hexes(q.ask)[0], typed(q))),
    (q) => { const b = bytesOf(grab(q.ask, /holds ([0-9a-f ]+), lowest/)[0]); assert.equal(b.length, typed(q)); return le(b); },
    (q) => { const a = hexes(q.ask)[0]; assert.equal(a % 4n, 0n); return le(at(dump(q.show.code), a, 4)); },
    (q) => { if (/port/.test(q.ask)) return h2(split(Number(grab(q.ask, /port (\d+)\?/)[0]), 2).reverse()); if (/bswap/.test(q.ask)) return le(split(hexes(q.ask)[0], Number(grab(q.ask, /(\d+)-bit/)[0]) / 8).reverse()); const b = bytesOf(grab(q.ask, /4 bytes ([0-9a-f ]+)\./)[0]); return /forgets/.test(q.ask) ? le(b) : beN(b); },
    (q) => { const b = split(hexes(q.show.code)[0], 8), [i, j] = grab(q.ask, /uint16_t read at p \+ (\d), and a uint32_t at p \+ (\d)/).map(Number); return [le(b.slice(i, i + 2)), le(b.slice(j, j + 4))]; },
    (q) => { const c = q.show.code, b = split(hexes(c)[0], 4), m = c.match(/p\[(\d)\] = (0x\w+)/), m2 = c.match(/h = (0x\w+);\nmemcpy\(p \+ (\d), &h, 2\)/)?.slice(1).reverse(); if (m) b[Number(m[1])] = Number(m[2]); else split(Number(m2[1]), 2).forEach((x, i) => { b[Number(m2[0]) + i] = x; }); return le(b); },
    (q) => { const [n, s, v] = grab(q.show.code, /= \{ (\d+), "(\w+)", (0x\w+) \}/); return h2([...split(n, 2), ...[...s].map((c) => c.charCodeAt(0)), ...split(v, 4)]); }],
  'reading-xxd': [
    (q) => at(dump(q.show.code), off(q), 1)[0],
    (q) => { const x = parseInt(grab(q.ask, /the byte (\w\w)\?/)[0], 16), hit = [...dump(q.show.code)].filter(([, v]) => v === x); assert.equal(hit.length, 1); return hit[0][0]; },
    (q) => le(at(dump(q.show.code), off(q), typed(q))),
    (q) => (/big-endian/.test(q.ask) ? beN : le)(at(dump(q.show.code), off(q), typed(q))),
    (q) => { const o = Number(off(q)); let row = 0; while (row + 16 <= o) row += 16; let g = 1, a = row; while (a + 2 <= o) { a += 2; g++; } return [row, g, o - a + 1]; },
    (q) => { const [hd, f, k] = grab(q.ask, /header of (\d) bytes.*What is (\w+) in record (\d)/), m = dump(q.show.code), a = Number(hd) + 8 * Number(k); return f === 'id' ? le(at(m, a, 2)) : f === 't' ? signedOf(le(at(m, a + 2, 2)), 16) : le(at(m, a + 4, 4)); },
    (q) => { const m = dump(q.show.code), k = B(grab(q.ask, /name number (\d)/)[0]), t = le(at(m, 12, 4)); assert.ok(k < le(at(m, 8, 4))); let a = le(at(m, t + 4n * k, 4)), s = ''; for (; at(m, a, 1)[0]; a++) s += String.fromCharCode(at(m, a, 1)[0]); return s; }],
  'dump-formats': [
    (q) => at(dump(q.show.code), off(q), 1)[0],
    (q) => h2(at(dump(q.show.code), off(q), 4)),
    (q) => le(at(dump(q.show.code), off(q), typed(q))),
    (q) => { const a = hexes(q.ask)[0]; return le(at(dump(q.show.code), a, /What byte/.test(q.ask) ? 1 : typed(q))); },
    (q) => { const m = dump(q.show.code), a = hexes(q.show.code)[0], b = at(m, a, 8); return /plain xxd/.test(q.ask) ? h2(b) : /two numbers/.test(q.ask) ? [le(b.slice(0, 4)), le(b.slice(4))] : le(b); },
    (q) => { const m = dump(q.show.code); let a = off(q), s = ''; for (; at(m, a, 1)[0]; a++) s += String.fromCharCode(at(m, a, 1)[0]); return s; }],
  'ascii-hex': [
    (q) => h2(grab(q.ask, /codes of (\w) and (\w),/).map((c) => c.charCodeAt(0))),
    (q) => h2([...grab(q.ask, /the text (.+) as ASCII/)[0]].map((c) => c.charCodeAt(0))),
    (q) => bytesOf(grab(q.ask, /bytes ([0-9a-f ]+) are/)[0]).map((c) => 'abcdefghijklmnopqrstuvwxyz'.indexOf(String.fromCharCode(c).toLowerCase()) + 1),
    (q) => String.fromCharCode(...bytesOf(grab(q.ask, /say\? (.*)$/)[0])),
    (q) => { const v = hexes(q.ask)[0]; return String.fromCharCode(...split(v, v > pow(32) ? 8 : 4)); },
    (q) => { const c = q.show?.code; if (!c) { const [s, k] = grab(q.ask, /text (\w+) has .* with (0x\w+)/); return h2([...s].map((x) => Number(fromBits(bitsOf(x.charCodeAt(0), 8).map((b, i) => (b !== bitsOf(k, 8)[i] ? 1 : 0)))))); } if (/memcpy/.test(c)) { const s = grab(c, /"(\w+)"/)[0]; return le([...s.toLowerCase()].map((x) => x.charCodeAt(0))); } return hexes(c.split('\n')[0]).reduce((t, x) => t * 10n + x - 48n, 0n); }],
  utf8: [
    (q) => cps(bytesOf(grab(q.ask, /UTF-8: ([0-9a-f ]+)\./)[0])).length, (q) => cps(bytesOf(grab(q.ask, /UTF-8: ([0-9a-f ]+)\./)[0])), utfDecode, utfCode, utfCode],
  'file-headers': [
    (q) => { const b = at(dump(q.show.code), 0, 8), s = String.fromCharCode(...b); return s.startsWith('\x7fELF') ? 'an ELF program or library' : s.slice(1, 4) === 'PNG' ? 'a PNG image' : b[0] === 0x1f && b[1] === 0x8b ? 'a gzip file' : s.startsWith('PK') ? 'a ZIP archive (also jar, apk, docx)' : beN(b.slice(0, 4)) === 0xcafebaben ? 'a Java class file' : s.startsWith('%PDF') ? 'a PDF document' : b[0] === 0xff && b[1] === 0xd8 ? 'a JPEG image' : s.startsWith('dex\n') ? 'an Android dex file' : assert.fail(s); },
    (q) => { const m = dump(q.show.code); return /PNG/.test(q.ask) ? [beN(at(m, 16, 4)), beN(at(m, 20, 4))] : [beN(at(m, 6, 2)) - 44n, beN(at(m, 8, 2))]; },
    (q) => { const e = elf(q); return [e.wide ? 64 : 32, e.get(16, 2), e.get(18, 2)]; },
    (q) => { const e = elf(q); assert.ok([2n, 3n].includes(B(e.get(16, 2)))); return e.get(24, e.wide ? 8 : 4); },
    (q) => { const e = elf(q), n = e.get(0x38, 2), k = q.ask.match(/number (\d+), counting/); if (k) assert.ok(B(k[1]) < n); return e.get(32, 8) + e.get(0x36, 2) * (k ? B(k[1]) : n); },
    (q) => { const e = elf(q); return e.get(0x28, 8) + e.get(0x3a, 2) * e.get(/section names\. At which offset is that header/.test(plain(q.ask)) ? 0x3e : 0x3c, 2); }],
  'float-bits': [
    (q) => { const b = bitsOf(hexes(q.ask)[0], 32); return [b[31], fromBits(b.slice(23, 31)), fromBits(b.slice(0, 23))]; },
    (q) => { const w = /doubles/.test(q.ask) ? 8 : 4, n = grab(q.ask, /address is (.+)\?/)[0], m = dump(q.show.code), f = { 'pi': (x) => Math.abs(x - Math.PI) < 1e-6, 'the value that C prints as inf': (x) => x === 'inf', 'the value that C prints as nan': (x) => x === 'nan' }[n] ?? ((x) => x === Number(n)), hit = []; for (const a of m.keys()) if (a % B(w) === 0n) { const v = le(at(m, a, w)), e = w === 8 ? 11 : 8, fr = w === 8 ? 52 : 23, all = bitsOf(v, 8 * w).slice(fr, fr + e).every(Boolean); if (f(all ? (v % pow(fr) ? 'nan' : 'inf') : flt(v, e, fr))) hit.push(a); } assert.equal(hit.length, 1); return hit[0]; },
    (q) => flt(hexes(q.ask)[0], 8, 23), (q) => unflt(Number(dec(q)), 8, 23),
    (q) => (/Which number/.test(q.ask) ? flt(hexes(q.ask)[0], 11, 52) : unflt(Number(grab(q.ask, /Write (-?[\d.]+)\.$/)[0]), 11, 52)),
    (q) => { if (q.show) { const [x, o, k] = grab(q.show.code, /f = (-?\d+\.\d+)f;[^]*u (.)= (\d) \* 0x00800000/); return flt(unflt(Number(x), 8, 23) + (o === '-' ? -1n : 1n) * B(k) * 0x800000n, 8, 23); } const x = B(grab(q.ask, /exactly (\d+),/)[0]), n = unflt(Number(x), 8, 23); assert.equal(flt(n, 8, 23), Number(x)); const g = flt(n + 1n, 8, 23) - Number(x); if (g <= 1) return [g, flt(unflt(Number(x) + 1, 8, 23), 8, 23) - Number(x)]; /* round half to even */ const up = 2 > g || (2 === g && n % 2n === 1n); return [g, up ? g : 0]; }],
};
void ints; void modp;
