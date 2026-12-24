// Chapter 4, worked out again from the wording and the pictures. The linker's rules are written here a second time, in a different way.
import { assert, grab, H, hexes, plain, rows } from './kit.js';
const words = (s) => (/^\(nothing\)$/.test(s) || !s ? [] : s.split(/, | and | /).filter(Boolean));
const stepOf = (l) => [/^read /, /choose a definition/, /plan a stub/, /place the \.text/, /fill the hole/, /write \.dynamic/, /program headers/].findIndex((re) => re.test(l));
const JOB = [[/cannot find|not recognized/, /reading the inputs/], [/reference to|multiple definition/, /choosing a definition/], [/\.text of|is given the address/, /merging sections/], [/became|truncated/, /applying the relocations/], [/\.got\.plt|stub number/, /which stubs and slots/], [/NEEDED|STRTAB/, /writing \.dynamic/], [/Entry point|LOAD/, /program headers/]];
/** Offsets of pieces laid end to end, each moved up to its alignment. */
const place = (R) => { let at = 0n; const off = []; for (const [, size, al] of R) { while (at % BigInt(al)) at++; off.push(at); at += H(size.slice(2)); } return { off, end: at }; };
/** One pass over archives, left to right. Returns the members taken and the names still wanted. */
function pass(wanted, archives) {
  const want = new Set(wanted), have = new Set(), taken = [];
  for (const members of archives) { const left = [...members]; let hit = true;
    while (hit) { hit = false; for (const m of left) { if (!m.defs.some((d) => want.has(d))) continue; left.splice(left.indexOf(m), 1); taken.push(m.file); m.defs.forEach((d) => { have.add(d); want.delete(d); }); m.needs.forEach((x) => { if (!have.has(x)) want.add(x); }); hit = true; break; } } }
  return { taken, want: [...want] };
}
const archivesOf = (q) => { const A = {}; for (const [a, file, defs, needs] of rows(q)) (A[a] ??= []).push({ file, defs: words(defs), needs: words(needs) }); return A; };
const orderOf = (text) => grab(text, /main\.o ((?:-l\w+ ?)+)/)[0].trim().split(' ').map((x) => `lib${x.slice(2)}.a`);
const reached = (R) => { const calls = Object.fromEntries(R.map((x) => [x[0], words(x[2])])), seen = new Set(), todo = ['main']; while (todo.length) { const f = todo.pop(); if (seen.has(f)) continue; seen.add(f); todo.push(...calls[f]); } return seen; };
export default {
  'ld-steps': [
    (q) => { const s = q.lines.map(stepOf); assert.ok(s.every((x) => x >= 0), q.lines.join('|')); assert.deepEqual(s, [...s].sort((a, b) => a - b)); assert.equal(new Set(s).size, s.length); assert.ok(s.filter((x) => x >= 4).length <= 1, 'two steps that depend only on the addresses'); return true; },
    (q) => { const hit = JOB.filter(([re]) => re.test(plain(q.show.code))); assert.equal(hit.length, 1, q.show.code); return (o) => hit[0][1].test(o); },
    (q) => { const k = rows(q).filter((x) => x[1].endsWith('.so') && Number(x[2]) > 0).length; return [k, k + 3, k]; },
  ],
  'merge-sections': [
    (q) => hexes(q.ask)[0] + place(rows(q)).off[1],
    (q) => { const s = hexes(q.ask)[0], P = place(rows(q)); return [s + P.off[1], s + P.off[2], P.end]; },
    (q) => { const [s] = hexes(q.ask), [file, val] = grab(q.ask, /In (\S+\.o) the symbol \w+ has the value (0x[0-9a-f]+)/), R = rows(q), i = R.findIndex((x) => x[0] === file); assert.ok(i > 0); return s + place(R).off[i] + BigInt(val); },
  ],
  'resolve-rules': [
    (q) => { const D = rows(q).filter((x) => /defines/.test(x[1])), o = D.filter((x) => x[0].endsWith('.o')); if (o.length > 1) return (x) => /multiple definition/.test(x); if (o.length) return `the one in ${o[0][0]}, fixed now`; return D.length ? `the one in ${D[0][0]}, looked up at each start` : (x) => /no definition/.test(x); },
    (q) => { const R = rows(q), defs = R.flatMap((x) => words(x[1])), needs = R.flatMap((x) => words(x[2])), twice = defs.filter((d, i) => defs.indexOf(d) !== i), none = needs.filter((x) => !defs.includes(x));
      assert.ok(!(twice.length && none.length)); return twice.length ? (o) => o.includes(`multiple definition of ${twice[0]}'`) : none.length ? (o) => o.includes(`reference to ${none[0]}'`) : (o) => /it links/.test(o); },
  ],
  'archives-order': [
    (q) => pass(words(grab(q.ask, /main\.o needs (.*) and nothing else/)[0]), [rows(q).map(([file, d, n]) => ({ file, defs: words(d), needs: words(n) }))]).taken.length,
    (q) => { const A = archivesOf(q), P = pass(grab(q.ask, /needs only (\w+)/), orderOf(plain(q.ask)).map((a) => A[a])); return P.want.length ? (o) => P.want.some((w) => o.includes(`reference to ${w}'`)) : (o) => /it links/.test(o); },
    (q) => { const A = archivesOf(q), need = grab(q.ask, /needs only (\w+)/); return (o) => pass(need, orderOf(o).map((a) => A[a])).want.length === 0; },
    (q) => { const a = plain(q.ask), A = archivesOf(q), order = grab(a.slice(0, a.indexOf(': main.o')), /-l(\w+) -l(\w+)/).map((x) => `lib${x}.a`); assert.equal(order.length, 2); if (/--whole-archive /.test(a)) return (o) => /with 4 of/.test(o);
      const rounds = /--start-group /.test(a) ? [...order, ...order, ...order, ...order] : order, P = pass(grab(a, /needs only (\w+)/), rounds.map((x) => A[x])); return P.want.length ? (o) => /no program/.test(o) : (o) => o.includes(`with ${P.taken.length} of`); },
  ],
  'as-needed': [
    (q) => { const a = plain(q.ask), said = grab(a, /main\.o calls (.*)\. Which/)[0], calls = /^none of/.test(said) ? [] : words(said), keep = /-Wl,--no-as-needed/.test(a); return [...rows(q).filter((x) => keep || calls.includes(x[1])).map((x) => x[0]), 'libc.so.6'].join(', '); },
    (q) => { const a = plain(q.ask), konst = !/double \w+ = /.test(q.show.code), first = /-lm \w+\.c/.test(a), keep = /--no-as-needed/.test(a.split(' on Ubuntu')[0]), stat = /gcc -static /.test(a); return (o) => (stat ? (!konst && first ? /link fails/ : /no NEEDED entries at all/) : keep ? /is among/ : konst ? /is not among/ : first ? /link fails/ : /is among/).test(o); },
    (q) => { const a = plain(q.ask), direct = !/and nothing else/.test(a), dep = /has its own NEEDED entry/.test(a); return [direct ? 2 : 1, direct || dep ? 2 : 1]; },
  ],
  comdat: [
    (q) => { const [n1, s1, n2, s2] = grab(q.ask, /(\w+) compiles to (\d+) bytes and (\w+) to (\d+)\./), size = { [n1]: Number(s1), [n2]: Number(s2) }, R = rows(q), own = R.reduce((s, x) => s + Number(x[1]), 0), uses = R.flatMap((x) => words(x[2])); return [own + [...new Set(uses)].reduce((s, u) => s + size[u], 0), own + uses.reduce((s, u) => s + size[u], 0)]; },
    (q) => { const [va, vb] = [...q.show.code.matchAll(/inline int \w+\(\) \{ return (\d+); \}/g)].map((m) => Number(m[1])), [first] = grab(q.ask, /main\.o (a|b)\.o/), v = first === 'a' ? va : vb; return [v, v]; },
  ],
  'linker-symbols': [
    (q) => { const [size] = grab(q.ask, /Records of (\d+) bytes/), [a, b] = hexes(q.ask); return (b - a) / BigInt(size); },
    (q) => { const R = Object.fromEntries(rows(q)); return grab(plain(q.ask), /gcc -o app (.*?) links/)[0].split(' ').map((f) => R[f]).join(' '); },
    (q) => { const R = rows(q), keep = reached(R); return [keep.size, R.filter((x) => !keep.has(x[0])).reduce((s, x) => s + Number(x[1]), 0)]; },
  ],
  lto: [
    (q) => { const [a, b] = grab(q.show.code, /return (\d+) \* x \+ (\d+);/).map(Number), [k] = grab(q.show.code, /return \w+\((\d+)\);/).map(Number); return /-flto/.test(q.ask) ? `main returns the constant ${a * k + b}: no call is left` : (o) => /nothing was folded/.test(o); },
    (q) => { const c0 = q.show.code, [a, b] = grab(c0, /return (\d+) \* x \+ (\d+);/).map(Number), [c] = grab(c0, /\(x\) \* (\d+);/).map(Number), [k] = grab(c0, /return \w+\((\d+)\);/).map(Number), a0 = plain(q.ask);
      return /^All three files are compiled and linked with gcc -O2 -flto/.test(a0) ? `main returns the constant ${(a * k + b) * c}` : /but calc\.c with plain/.test(a0) ? (o) => /multiplies/.test(o) : (o) => /^main passes \d+ on to \w+$/.test(o); },
  ],
};
