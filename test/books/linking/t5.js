// Chapter 5, worked out again from the wording and the pictures: headers read byte by byte, pages counted one at a time.
import { assert, grab, hexes, leAt, lines, plain, rows, unxxd } from './kit.js';
const X = (s) => { const t = plain(s); return BigInt(t.startsWith('0x') ? t : `0x${t}`); };
const head = (q) => { const { mem } = unxxd(q.show.code), at = (o, k) => leAt(mem, o, k); return { mem, type: at(0x10, 2), machine: at(0x12, 2), entry: at(0x18, 8), phoff: at(0x20, 8), shoff: at(0x28, 8), ehsize: at(0x34, 2), phentsize: at(0x36, 2), phnum: at(0x38, 2), shentsize: at(0x3a, 2), shnum: at(0x3c, 2), shstrndx: at(0x3e, 2) }; };
const TYPES = { 1: /\(REL\)/, 2: /\(EXEC\)/, 3: /\(DYN\)/, 4: /\(CORE\)/ }, MACHINES = { 0x3e: /x86-64$/, 0xb7: /AArch64$/, 0xf3: /RISC-V$/ };
const STAGE = [/kernel jumps to the loader/, /takes argc/, /prepares the C library/, /constructors/, /main runs/, /exit\(\d+\) is called/, /registered with atexit/, /process ends/];
const PTYPE = { 1: 'LOAD', 2: 'DYNAMIC', 3: 'INTERP', 4: 'NOTE', 6: 'PHDR', 0x6474e550: 'GNU_EH_FRAME', 0x6474e551: 'GNU_STACK', 0x6474e552: 'GNU_RELRO' };
const USE = { LOAD: /memory is mapped/, INTERP: /reads a path/, DYNAMIC: /table of tags/, PHDR: /program header table itself/, NOTE: /build ID/, GNU_STACK: /stack may hold code/, GNU_RELRO: /read-only once/, GNU_EH_FRAME: /unwinder/ };
const SIZE = { int: 4, long: 8, short: 2, char: 1, double: 8 };
/** Rows of a program header table as numbers. Columns are found by their heading. */
const segs = (q) => { const h = q.show.table.head ?? q.show.table.cols ?? q.show.table.header, col = (n) => h.indexOf(n); return rows(q).map((r) => ({ type: r[col('Type')], off: col('Offset') < 0 ? 0n : X(r[col('Offset')]), vaddr: X(r[col('VirtAddr')]), filesz: col('FileSiz') < 0 ? 0n : X(r[col('FileSiz')]), memsz: X(r[col('MemSiz')]), flg: plain(r[col('Flg')]) })); };
const PAGE = 4096n, pageOf = (a) => a / PAGE;
export default {
  'elf-header': [
    (q) => { const h = head(q); return (o) => TYPES[h.type].test(o) && MACHINES[h.machine].test(o); },
    (q) => { const h = head(q); return [h.entry, h.phoff + h.phentsize * h.phnum]; },
    (q) => { const h = head(q); return h.shoff + h.shentsize * h.shnum; },
    (q) => { const h = head(q), m = (i) => h.mem.get(BigInt(i)), wrong = [[m(0) !== 0x7f || m(1) !== 0x45 || m(2) !== 0x4c || m(3) !== 0x46, /magic/], [m(4) !== 2, /class/], [m(5) !== 1, /byte-order/], [h.ehsize !== 64n, /e_ehsize/], [h.phentsize !== 56n, /e_phentsize/], [h.shentsize !== 64n, /e_shentsize/], [h.shstrndx >= h.shnum, /e_shstrndx/]].filter((x) => x[0]);
      assert.equal(wrong.length, 1, q.show.code); return (o) => wrong[0][1].test(o); },
  ],
  'entry-start': [
    (q) => { const [e] = grab(q.ask, /Entry point address: 0x([0-9a-f]+)/), l = lines(q).filter((x) => BigInt(`0x${x.split(' ')[0]}`) === BigInt(`0x${e}`)); assert.equal(l.length, 1); if (!/-e \w+/.test(plain(q.ask))) assert.equal(l[0].split(' ')[2], '_start'); return l[0].split(' ')[2]; },
    (q) => { const s = q.lines.map((l) => STAGE.findIndex((re) => re.test(plain(l)))); assert.ok(s.every((x) => x >= 0), q.lines.join('|')); assert.deepEqual(s, [...s].sort((a, b) => a - b)); assert.equal(new Set(s).size, s.length); return true; },
    (q) => { const c = plain(q.show.code), own = /void _start/.test(c), nostart = /-nostartfiles/.test(c); assert.equal(own || /int main/.test(c), true); assert.equal(own && !nostart, false);
      const called = [...c.matchAll(/^\s+(\w+)\(/gm)].map((m) => m[1]).filter((f) => f !== '__asm__'), defined = [...c.matchAll(/^(?:void|int) (\w+)\(void\) \{/gm)].map((m) => m[1]); if (/-nostdlib/.test(c) && called.some((f) => !defined.includes(f))) return (o) => /^there is no program/.test(o);
      const k = own ? (/syscall/.test(c) ? grab(c, /mov (\d+),%edi/)[0] : '') : nostart ? '' : grab(c, /return (\d+);/)[0]; return (o) => (k === '' ? /^it crashes/.test(o) : o === `it exits with status ${k}`); },
  ],
  'section-table': [
    (q) => { const [, , size, es] = rows(q)[0]; assert.equal(X(size) % X(es), 0n); return X(size) / X(es); },
    (q) => { const [, addr, off, size] = rows(q)[0], [x] = hexes(q.ask), back = /file offset 0x/.test(plain(q.ask)), d = x - (back ? X(off) : X(addr)); assert.ok(d >= 0n && d < X(size), 'the byte is inside the section'); return (back ? X(addr) : X(off)) + d; },
    (q) => { const mem = rows(q).filter((r) => plain(r[5]).includes('A')); for (const r of rows(q)) assert.equal(X(r[2]) !== 0n, plain(r[5]).includes('A'), 'address 0 exactly when not loaded'); return [mem.length, mem.filter((r) => r[1] !== 'NOBITS').reduce((a, r) => a + X(r[4]), 0n)]; },
  ],
  nobits: [
    (q) => { const R = rows(q), start = X(R[0][2]), file = R.filter((r) => r[1] !== 'NOBITS').at(-1), last = R.at(-1); assert.equal(last[1], 'NOBITS'); return [X(file[2]) + X(file[3]) - start, X(last[2]) + X(last[3]) - start]; },
    (q) => { const [p] = segs(q); return [p.memsz - p.filesz, p.vaddr + p.filesz]; },
    (q) => { const [a, b] = lines(q), [t, n] = grab(b, /^(\w+) \w+\[(\d+)\] = \{[1-9]\};/); assert.match(plain(a), /\];$|= \{0\};$/); return [0, SIZE[t] * Number(n)]; },
  ],
  segments: [
    (q) => { const { mem, first } = unxxd(q.show.code); assert.equal(leAt(mem, first + 16n, 8), leAt(mem, first + 24n, 8)); return [leAt(mem, first + 16n, 8), leAt(mem, first + 32n, 8), leAt(mem, first + 40n, 8)]; },
    (q) => { const { mem, first } = unxxd(q.show.code), t = PTYPE[Number(leAt(mem, first, 4))], f = Number(leAt(mem, first + 4n, 4)), txt = ['R', 'W', 'E'].filter((_, i) => f & [4, 2, 1][i]).join(''); assert.ok(t); return (o) => plain(o).replace(/\s+/g, '') === `${t}${txt || '-'}`; },
    (q) => { const [p] = segs(q); return (o) => USE[p.type].test(o); },
  ],
  'section-to-segment': [
    (q) => { const bad = segs(q).filter((p) => p.flg.includes('W') && p.flg.includes('E')); assert.ok(bad.length <= 1); return (o) => (bad.length ? plain(o) === `the one at 0x${bad[0].vaddr.toString(16)}` : o === 'none of them'); },
    (q) => { const [addr, size] = hexes(q.ask), P = segs(q), inside = (p) => addr >= p.vaddr && addr + size <= p.vaddr + p.memsz, L = P.filter((p) => p.type === 'LOAD' && inside(p)), ro = P.some((p) => p.type === 'GNU_RELRO' && inside(p)); assert.equal(L.length, 1);
      const f = L[0].flg; if (ro) assert.ok(f.includes('W')); return (o) => (f.includes('E') ? /^r-x/ : !f.includes('W') ? /^r--/ : ro ? /^rw- while/ : /^rw-: /).test(o); },
    (q) => { const [addr, size] = hexes(q.ask); return segs(q).filter((p) => p.memsz > 0n && addr >= p.vaddr && addr + size <= p.vaddr + p.memsz).length; },
  ],
  'load-pages': [
    (q) => { const [p] = segs(q), a = pageOf(p.vaddr), b = pageOf(p.vaddr + p.memsz - 1n); return [a * PAGE, (b + 1n) * PAGE, b - a + 1n]; },
    (q) => { const bad = segs(q).filter((p) => p.off % PAGE !== p.vaddr % PAGE); assert.equal(bad.length, 1); return (o) => plain(o) === `the one at 0x${bad[0].vaddr.toString(16)}`; },
    (q) => { const base = BigInt(grab(q.ask, /loaded at (0x[0-9a-f]+)/)[0]), [p] = segs(q), a = pageOf(p.vaddr), b = pageOf(p.vaddr + p.filesz - 1n); assert.equal(base % PAGE, 0n); return [base + a * PAGE, (b - a + 1n) * PAGE, p.off - p.vaddr % PAGE]; },
    (q) => { const [p] = segs(q), fend = p.vaddr + p.filesz, zero = (PAGE - fend % PAGE) % PAGE, fresh = p.vaddr + p.memsz - (fend + zero); assert.ok(fresh > 0n); return [zero, fresh]; },
  ],
  'notes-strip': [
    (q) => { const R = rows(q), size = (re) => R.filter((r) => re.test(r[0])).reduce((a, r) => a + X(r[1]), 0n); return [size(/^\.debug/), size(/^\.debug|^\.symtab$|^\.strtab$/)]; },
    (q) => { const L = lines(q).map((l) => l.split(/\s+/)), pairs = []; L.forEach((a, i) => L.forEach((b, j) => { if (i < j && a[2] === b[2]) pairs.push(`${a[0]} and ${b[0]}`); })); assert.equal(pairs.length, 1); return pairs[0]; },
    (q) => { const c = plain(q.show.code), [gcc, strip] = c.split('\n'), first = /-shared/.test(gcc) ? /^shared object, dynamically linked/ : /-static/.test(gcc) ? /^executable, statically linked/ : /-no-pie/.test(gcc) ? /^executable, dynamically linked/ : /^pie executable, dynamically linked/;
      const debug = / -g /.test(gcc) && !strip, gone = Boolean(strip) && !/--strip-debug/.test(strip); return (o) => first.test(o) && o.includes('with debug_info') === debug && o.endsWith(gone ? ', stripped' : ', not stripped'); },
  ],
};
