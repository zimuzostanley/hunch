// Chapter 2, worked out again from the wording and the pictures.
import { assert, grab, H, hexes, leAt, lines, plain, rows, strAt, unxxd } from './kit.js';
/** Notes left by main, counted from the C text alone. */
function notes(src) {
  const L = src.split('\n'), ext = new Set(L.filter((l) => l.startsWith('extern int')).flatMap((l) => l.replace(/extern int |;/g, '').split(', '))), stat = new Set(L.map((l) => l.match(/^static void (\w+)/)?.[1]).filter(Boolean));
  let n = 0, inMain = false;
  for (const l of L) { if (l.startsWith('int main')) { inMain = true; continue; } if (!inMain) continue;
    const call = l.match(/^ {2}(\w+)\((.*)\);$/); if (call) { n += (stat.has(call[1]) ? 0 : 1) + (call[2].startsWith('"') ? 1 : 0); continue; }
    for (const v of ext) { if (new RegExp(`\\b${v}\\+\\+`).test(l)) n += 2; else if (new RegExp(`\\b${v}\\b`).test(l)) n += 1; } }
  return n;
}
const dumpOf = (q) => unxxd(q.show.code);
const text = (d) => d.all.map((b) => String.fromCharCode(b)).join('');
const BIND = { LOCAL: 0, GLOBAL: 1, WEAK: 2 }, TYPE = { NOTYPE: 0, OBJECT: 1, FUNC: 2 };
const fns = (q) => rows(q).filter((x) => x[4] !== 'UND').map((x) => ({ name: x[5], from: H(x[0]), to: H(x[0]) + BigInt(x[1]) }));
const inside = (q, a) => { const f = fns(q).filter((x) => a >= x.from && a < x.to); assert.equal(f.length, 1); return f[0]; };
const SIZE = { int: 4, long: 8, char: 1, short: 2, double: 8 };
export default {
  'object-file': [
    (q) => { const L = lines(q); return [L.filter((l) => /^[0-9a-f]{16} /.test(l)).length, L.filter((l) => /^ {16} U /.test(l)).length]; },
    (q) => notes(q.show.code), (q) => notes(q.show.code),
  ],
  'symbol-record': [
    (q) => { const [b, t] = grab(q.ask, /as (LOCAL|GLOBAL|WEAK) (NOTYPE|OBJECT|FUNC)\./); return BIND[b] * 16 + TYPE[t]; },
    (q) => { const d = dumpOf(q); return [leAt(d.mem, d.first + 8n, 8), leAt(d.mem, d.first + 16n, 8)]; },
    (q) => { const [off, size] = hexes(q.ask), [k] = grab(q.ask, /does entry (\d+) start/); return [size / 24n, off + 24n * BigInt(k)]; },
    (q) => { const d = dumpOf(q), info = d.mem.get(d.first + 4n), sec = Number(leAt(d.mem, d.first + 6n, 2)), bind = info >> 4, type = info & 15; let L;
      if (sec === 0) L = bind !== 2 ? 'U' : type === 1 ? 'v' : 'w'; else if (bind === 2) L = type === 1 ? 'V' : 'W'; else { L = ' TRDB'[sec]; if (bind === 0) L = L.toLowerCase(); } return L; },
  ],
  'string-table': [
    (q) => { const d = dumpOf(q), [n] = grab(q.ask, /st_name is (\d+)\./); assert.equal(d.first, hexes(q.ask)[0]); return strAt(d.mem, d.first + BigInt(n)); },
    (q) => { const [n] = grab(q.ask, /record of (\w+) hold/), at = text(dumpOf(q)).indexOf(`\0${n}\0`); assert.ok(at >= 0); return at + 1; },
    (q) => { const [base, long] = grab(q.ask, /a symbol (\w+) and a symbol (\w+)\./), t = text(dumpOf(q)), at = t.indexOf(`\0${long}\0`); assert.ok(at >= 0 && long.endsWith(base)); assert.equal(t.indexOf(`\0${base}\0`), -1, 'the short name is stored twice'); return at + 1 + long.length - base.length; },
    (q) => { const ns = grab(q.ask, /these names: (.*)\?/)[0].split(/, | and /); let size = 1; for (const a of ns) if (!ns.some((b) => b.length > a.length && b.slice(-a.length) === a)) size += a.length + 1; return size; },
  ],
  'read-symbols': [
    (q) => { const R = rows(q); return [R.filter((x) => x[4] === 'UND').length, R.filter((x) => x[4] !== 'UND' && x[3] === 'GLOBAL').length, R.filter((x) => x[3] === 'LOCAL').length]; },
    (q) => inside(q, hexes(q.ask)[0]).name,
    (q) => { const [base, a] = hexes(q.ask); return a - base - inside(q, a - base).from; },
  ],
  'strong-weak-common': [
    (q) => { const R = rows(q).map(([f, k]) => [f, /weakly/.test(k) ? 'w' : /only uses/.test(k) ? 'u' : 's']), strong = R.filter((x) => x[1] === 's'), weak = R.filter((x) => x[1] === 'w');
      if (strong.length > 1) return (o) => /multiple definition/.test(o); const win = strong[0] ?? weak[0]; return win ? `the one in ${win[0]}` : (o) => /no definition/.test(o); },
    (q) => { const fc = /with gcc -fcommon/.test(plain(q.ask)), defs = lines(q).filter((l) => !/\*\/ extern /.test(l)).map((l) => { const m = l.match(/\*\/ (\w+) \w+(?:\[(\d+)\])?( = .*)?;$/); assert.ok(m, l); return { size: SIZE[m[1]] * (m[2] ? Number(m[2]) : 1), init: Boolean(m[3]) }; }), init = defs.filter((d) => d.init);
      if (init.length > 1 || (!fc && defs.length > 1)) return (o) => /multiple definition/.test(o); return `${init.length ? init[0].size : Math.max(...defs.map((d) => d.size))} bytes`; },
    (q) => { const a = plain(q.ask), tested = /if \(/.test(q.show.code); if (/two object files that each define it/.test(a)) return (o) => /^there is no program/.test(o); const lib = /a shared library/.test(a), dropped = lib && /with --as-needed/.test(a); assert.ok(!lib || dropped || /with -Wl,--no-as-needed/.test(a), a); if (/moved where the loader/.test(a) && !dropped) return (o) => /never reaches main/.test(o);
      if (/an object file that defines/.test(a) || (/found at run time/.test(a) && !dropped)) return (o) => / ran"/.test(o); assert.ok(dropped || /static archive|nothing that defines/.test(a), a); return tested ? (o) => /^it prints "(?!.* ran)/.test(o) : (o) => /crashes/.test(o); },
  ],
  'symtab-dynsym': [
    (q) => { const lib = /a shared library,/.test(plain(q.ask)), R = rows(q); return [R.length, R.filter((x) => /from libc/.test(x[1]) || (lib && /^global/.test(x[1]))).length]; },
    (q) => rows(q).filter((x) => /^\.(symtab|strtab|debug_)/.test(x[0])).reduce((s, x) => s + H(x[1]), 0n),
    (q) => { const rd = /linked with -rdynamic/.test(plain(q.ask)); return rows(q).filter((x) => x[1] === 'global' && (rd || x[2] === 'yes')).length; },
  ],
};
