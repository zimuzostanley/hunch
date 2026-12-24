// Chapter 3, worked out again from the wording and the pictures.
import { assert, grab, H, hexes, leAt, lines, plain, rows, unxxd } from './kit.js';
/** The k bytes of v, low byte first, as hex digits. */
const bytes = (v, k) => { let s = ''; v = BigInt.asUintN(8 * k, BigInt(v)); for (let i = 0; i < k; i++) { s += (v & 255n).toString(16).padStart(2, '0'); v >>= 8n; } return s; };
const s26 = (f) => (f & 0x2000000n ? f - 0x4000000n : f);
const wordsOf = (q) => lines(q).map((l) => { const m = l.match(/^\s*([0-9a-f]+):\s+([0-9a-f]{8})$/); assert.ok(m, l); return [H(m[1]), H(m[2])]; });
const src = (q) => q.show.code.replace(/^\/\*.*\*\/\n/, '');
function libCounts(code) {
  const L = code.split('\n'), stat = new Set(L.map((l) => l.match(/^static int (\w+);/)?.[1]).filter(Boolean)), sfn = new Set(L.map((l) => l.match(/^static void (\w+)\(/)?.[1]).filter(Boolean)), ext = L.find((l) => l.startsWith('extern int')).replace(/extern int |;/g, '').split(', ');
  let rel = 0, abs = 0; const gd = new Set(), js = new Set();
  for (const l of L) { let m; if (/= "/.test(l)) rel++; else if ((m = l.match(/^int \*\w+ = &(\w+);/))) (stat.has(m[1]) ? rel++ : abs++); else if (/^void \(\*\w+\)\(void\) = /.test(l)) abs++;
    else if ((m = l.match(/^ {2}x \+= (\w+);/))) { if (ext.includes(m[1])) gd.add(m[1]); } else if ((m = l.match(/^ {2}(\w+)\(\);/))) { if (!sfn.has(m[1])) js.add(m[1]); } }
  return [rel, abs, gd.size, js.size];
}
const lineKind = (c) => (/= "/.test(c) ? 'R_X86_64_RELATIVE' : /static int (\w+);\nint \*\w+ = &\1;/.test(c) ? 'R_X86_64_RELATIVE' : /^int \*\w+ = &/m.test(c) || /\(\*\w+\)\(void\) = /.test(c) ? 'R_X86_64_64' : /^extern int/.test(c) ? 'R_X86_64_GLOB_DAT' : /^void \w+\(void\);/.test(c) ? 'R_X86_64_JUMP_SLOT' : 'none at all');
// What gcc 13.3 left in the lab (hunch-work/linking/lab/exp3.sh), written out by hand.
const LAB = { str: ['32', 'PC32', 'PC32'], own: ['PC32', 'PC32', 'REX_GOTPCRELX'], ext: ['PC32', 'PC32', 'REX_GOTPCRELX'], call: ['PLT32', 'PLT32', 'PLT32'], addr: ['32', 'PC32', 'REX_GOTPCRELX'], ptr: ['64', '64', '64'] };
export default {
  'rela-record': [
    (q) => { const [s, t] = grab(q.ask, /symbol (\d+) and has type (\d+)/); return (BigInt(s) << 32n) | BigInt(t); },
    (q) => { const d = unxxd(q.show.code), info = leAt(d.mem, d.first + 8n, 8); return [leAt(d.mem, d.first, 8), info >> 32n, info & 0xffffffffn, BigInt.asIntN(64, leAt(d.mem, d.first + 16n, 8))]; },
    (q) => { const a = plain(q.ask), [P] = grab(a, /P = (0x[0-9a-f]+)/), [S] = grab(a, /S = (0x[0-9a-f]+)/), [hole] = grab(a, /holds ([0-9a-f ]{11}),/), Ad = BigInt.asIntN(32, H(hole.split(' ').reverse().join(''))); return bytes(/S \+ A - P/.test(a) ? BigInt(S) + Ad - BigInt(P) : BigInt(S) + Ad, 4); },
  ],
  'arm-branch': [
    (q) => { const [op, P, S] = hexes(q.ask); return op | (((S - P) >> 2n) & 0x3ffffffn); },
    (q) => { const [[P, w]] = wordsOf(q), [op] = hexes(q.ask); assert.equal(w & ~0x3ffffffn, op); return P + 4n * s26(w & 0x3ffffffn); },
    (q) => { const a = plain(q.ask), [P] = grab(a, /P = (0x[0-9a-f]+)/), [S] = grab(a, /S = (0x[0-9a-f]+)/), [ad] = grab(a, /addend is (\d+)/), op = hexes(a).at(-1); return bytes(op | (((BigInt(S) + BigInt(ad) - BigInt(P)) >> 2n) & 0x3ffffffn), 4); },
  ],
  'arm-adrp': [
    (q) => { const [pc, t] = hexes(q.ask); return [(t >> 12n) - (pc >> 12n), t & 0xfffn]; },
    (q) => { const [op, pc, t] = hexes(q.ask), n = (t >> 12n) - (pc >> 12n); return op | ((n & 3n) << 29n) | ((n >> 2n) << 5n); },
    (q) => { const [[pc, w1], [, w2]] = wordsOf(q), n = (((w1 >> 5n) & 0x7ffffn) << 2n) | ((w1 >> 29n) & 3n), f = (w2 >> 10n) & 0xfffn; return ((pc >> 12n) + n) * 4096n + (/ldr x17/.test(plain(q.ask)) ? 8n * f : f); },
  ],
  'x86-call': [
    (q) => { const [I, S] = hexes(q.ask); return bytes(S - I - 5n, 4); },
    (q) => { const [[off, , , ad]] = rows(q), [T, S] = hexes(q.ask); return bytes(S + BigInt(ad) - T - H(off), 4); },
    (q) => { const [[, , , ad]] = rows(q), [S] = hexes(q.ask); return bytes(S + BigInt(ad), 8); },
    (q) => { const t = lines(q)[0].split(': ')[1].split(' '), at = t.indexOf('00'); assert.deepEqual(t.slice(at, at + 4), ['00', '00', '00', '00']); return -(t.length - at); },
  ],
  'dyn-relocs': [
    (q) => { const [[off, , ad]] = rows(q), [base] = hexes(q.ask); return [base + H(off), base + H(ad)]; },
    (q) => lineKind(src(q)),
    (q) => libCounts(q.show.code),
  ],
  'pic-pie': [
    (q) => { const R = Object.fromEntries(rows(q)), interp = R.INTERP.startsWith('/'); return R.Type === 'REL' ? (o) => /object file/.test(o) : R.Type === 'EXEC' ? (o) => (interp ? /fixed addresses, using shared/ : /linked statically/).test(o) : (o) => (interp ? /position-independent executable/ : /^a shared library$/).test(o); },
    (q) => { const [I, G, , b2] = hexes(q.ask); return [b2 + I, b2 + G, G - I]; },
    (q) => { const c = plain(q.show.code); if (/undefined reference\n to /.test(c)) { const [lib] = grab(c, /gcc -o app (-l\w+) \w+\.o/); return `move ${lib} to the end of the line`; } if (/ld: \/tmp\/cc\w+\.o: relocation/.test(c)) { assert.match(c, /gcc -shared [^\n]*\\\n\s+\w+\.c /); return 'add -fPIC to this gcc line'; }
      const [bad] = grab(c, /ld: (\w+)\.o: relocation/), [F] = grab(c, /recompile with (-fPI[CE])/), lib = /-shared/.test(c); assert.equal(F, lib ? '-fPIC' : '-fPIE'); assert.equal(/making a shared object/.test(c), lib); return /nothing can be compiled again/.test(q.ask) ? 'link with -no-pie' : `compile ${bad}.c again with ${F}`; },
    (q) => { const c = q.show.code, k = /^int \*\w+ = &/m.test(c) ? 'ptr' : /puts\("/.test(c) ? 'str' : /return &/.test(c) ? 'addr' : /^extern int/.test(c) ? 'ext' : /^int \w+ = 1;/.test(c) ? 'own' : 'call', fl = ['-fno-pic', '-fPIE', '-fPIC'].findIndex((f) => plain(q.ask).includes(` ${f} `)); assert.ok(fl >= 0); return (o) => o.startsWith(`R_X86_64_${LAB[k][fl]}:`); },
  ],
  relaxation: [
    (q) => { const a = plain(q.ask), call = /^call/.test(plain(q.show.code)), local = !/--no-relax/.test(a) && (/hidden visibility/.test(a) || /defined in the program itself/.test(a)), fixed = /fixed addresses/.test(a); return (o) => (!local ? /stays and reads/ : call ? /direct call/ : fixed ? /mov of the address/ : /becomes a lea/).test(o); },
    (q) => { const P = hexes(q.ask)[2]; return rows(q).filter((x) => { const d = H(x[1]) - P; return d > 0x7fffffcn || d < -0x8000000n; }).length; },
    (q) => { const [I, S] = hexes(q.ask); return `488d05${bytes(S - I - 7n, 4)}`; },
  ],
};
