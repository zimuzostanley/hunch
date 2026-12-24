// Chapter 9, worked out again from the wording and the pictures.
import { assert, grab, hexes, ints, lines, plain, rows, unxxd } from './kit.js';
const M = 0xffffffffn;
/** Bernstein's hash as the GNU table uses it, written the slow way round: one multiplication at a time. */
const hash = (s) => [...s].reduce((h, ch) => (((h << 5n) + h) + BigInt(ch.codePointAt(0))) & M, 5381n);
const has = (cell) => /^yes/.test(cell);
/** The table of the walking questions, read back from its text. */
const readTable = (q) => { const L = lines(q), [nb, off] = ints(L[0]), first = ints(L[2]), syms = L.slice(4).map((l) => { const [i, name, w] = l.trim().split(/\s+/); return { i: Number(i), name, chain: /^0x/.test(w ?? '') ? BigInt(w) : null }; }); assert.equal(first.length, nb); return { nb, off, first, syms }; };
const walk = (T, name) => { const h = hash(name), b = Number(h % BigInt(T.nb)); let i = T.first[b], reads = 0; if (!i) return { h, b, start: 0, reads, found: 0 }; for (; ; i++) { const s = T.syms.find((x) => x.i === i); assert.ok(s && s.chain !== null, `no chain word at ${i}`); reads++; if ((s.chain >> 1n) === (h >> 1n) && s.name === name) return { h, b, start: T.first[b], reads, found: i }; if (s.chain % 2n) return { h, b, start: T.first[b], reads, found: 0 }; } };
const YES = [[/^a plain function$/, /^gcc -fPIC -shared$/], [/visibility\("default"\)/, /^gcc -fPIC (-fvisibility=hidden )?-shared$/], [/^marked weak$/, /^gcc -fPIC -shared$/]];
export default {
  interposition: [
    (q) => rows(q).find(([, d]) => has(d))[0],
    (q) => { const c = q.show.code, [lib] = grab(c, /\/\* (lib\w+)\.c \*\//), stat = /^static void/m.test(c), blocks = c.split('/* '), app = blocks.find((b) => b.startsWith('app.c')), pre = blocks.find((b) => b.startsWith('lib') && !b.startsWith(`${lib}.c`)); assert.equal(Boolean(pre), /LD_PRELOAD/.test(q.ask)); return stat ? lib : /puts\("app"\)/.test(app) ? 'app' : pre ? grab(pre, /^(lib\w+)\.c/)[0] : lib; },
    (q) => { const [from] = grab(q.ask, /A function in (\S+) wants/), R = rows(q), at = R.findIndex(([o]) => o === from), next = R.slice(at + 1).find(([, d]) => has(d)), [f] = grab(q.ask, /dlsym\(RTLD_NEXT, "(\w+)"\)/); return next ? `the ${f} of ${next[0]}` : (o) => /returns NULL/.test(o); },
    (q) => { const R = rows(q), link = /static linker/.test(q.ask); return (link ? R.find(([, d]) => /GLOBAL/.test(d)) ?? R.find(([, d]) => has(d)) : R.find(([, d]) => has(d)))[0]; },
  ],
  visibility: [
    (q) => { const c = q.show.code, hid = /-fvisibility=hidden/.test(c); return c.split('\n').filter((l) => /int \w+\(void\) \{/.test(l)).filter((l) => !/^static /.test(l) && !/^HIDE /.test(l) && (/^(API|PROT) /.test(l) || !hid)).length; },
    (q) => rows(q).filter(([, decl, build]) => YES.some(([d, b]) => d.test(decl) && b.test(build))).length,
    (q) => { const R = Object.fromEntries(rows(q)), n = Number(R['functions in the library']), c = Number(R['of them called from inside it']), e = Number(R['C library functions it calls']), b = R['built with']; return /Bsymbolic/.test(b) ? [n, e] : /visibility=hidden/.test(b) ? [Number(R['marked visibility("default")']), Number(R['of those, called from inside']) + e] : [n, c + e]; },
    (q) => { const c = q.show.code, L = c.split('\n'), hiddenLast = L.filter((l) => /-shared/.test(l)).pop(), firstHidden = /-fvisibility=hidden/.test(L[0]), marked = /visibility\("default"\)/.test(c);
      if (/LD_PRELOAD/.test(c)) return (o) => /goes to the preloaded/.test(o); const relinked = L.findIndex((l) => /gcc -o \w+ main\.c/.test(l)) < L.lastIndexOf(hiddenLast) && /-fvisibility=hidden/.test(hiddenLast) && !firstHidden; if (relinked) return (o) => /symbol lookup error/.test(o); assert.ok(firstHidden); return marked ? (o) => /^it links, and it runs/.test(o) : (o) => /cannot be linked/.test(o); },
  ],
  'gnu-hash': [
    (q) => hash(grab(q.ask, /for the name (\w+)\?/)[0]),
    (q) => { const [h, c] = hexes(q.ask); return (h * 33n + c) % (M + 1n); },
    (q) => { const [f] = grab(q.ask, /hash of (\w+) is/), [nb] = grab(q.ask, /has (\d+) buckets/); assert.match(plain(q.ask), new RegExp(`is ${hash(f)} \\(`)); return hash(f) % BigInt(nb); },
  ],
  'gnu-hash-walk': [
    (q) => { const T = readTable(q), [name] = grab(q.ask, /looks for (\w+),/), w = walk(T, name); assert.match(plain(q.ask), new RegExp(`hash is ${w.h} `)); return [w.b, w.start]; },
    (q) => { const T = readTable(q), [name] = grab(q.ask, /looks for (\w+),/), w = walk(T, name); assert.deepEqual([w.h, BigInt(w.b)], [hexes(q.ask)[0], BigInt(grab(q.ask, /bucket (\d+)\./)[0])]); return [w.reads, w.found]; },
    (q) => { const d = unxxd(q.show.code), le = (i) => d.all.slice(i, i + 4).reduceRight((v, b) => v * 256 + b, 0); return [le(0), d.first + 16n + BigInt(8 * le(8))]; },
  ],
  bloom: [
    (q) => { const [h] = hexes(q.ask), [shift] = grab(q.ask, /and shift (\d+),/); return [h % 64n, (h / (1n << BigInt(shift))) % 64n]; },
    (q) => { const [w] = grab(q.ask, /is ((?:[0-9a-f]{4} ){3}[0-9a-f]{4}) in hex/), bits = BigInt(`0x${w.replace(/ /g, '')}`).toString(2).padStart(64, '0').split('').reverse(); return rows(q).filter(([, a, b]) => bits[Number(a)] === '0' || bits[Number(b)] === '0').length; },
    (q) => { const [s] = grab(q.ask, /in which (\d+) of the 64 bits/); return Math.round((Number(s) / 64) ** 2 * 100); },
  ],
};
