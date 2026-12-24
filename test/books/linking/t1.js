// Chapter 1, worked out again from the wording.
import { assert, grab, hexes, ints, leAt, lines, plain, rows, strAt, unxxd } from './kit.js';
const sign = (t, k) => { const w = [...plain(t).matchAll(/\b(higher|lower)\b/g)].map((m) => (m[1] === 'higher' ? 1n : -1n)); return w[k]; };
const pageOf = (a) => a / 4096n;
/** Who is first to know, from the fact's own words. */
const who = (t) => { t = plain(t); const pie = /position-independent/.test(t);
  if (/same \.c file|frame pointer/.test(t)) return /compiler/; if (/defined in lib|inside lib|variable of lib/.test(t)) return /ld\.so/; if (/stack begins|ld\.so itself/.test(t)) return /kernel/;
  if (/distance from/.test(t)) return /static linker/; if (/string literal|function of the program itself/.test(t)) return pie ? /kernel/ : /static linker/; if (/address of the global/.test(t)) return /static linker/; assert.fail(t); };
const stage = (l) => (/gcc -c|compiler turns/.test(l) ? 0 : /^ld |linker joins/.test(l) ? 1 : /kernel maps|execve/.test(l) ? 2 : /searches for|opens lib/.test(l) ? 3 : /prepares the slot|goes through the relocations/.test(l) ? 4 : /_start|entry point/.test(l) ? 5 : /stub/.test(l) ? 6 : assert.fail(l));
const writer = (c) => (/main\.c:\d+:\d+: (error|warning)/.test(c) ? /compiler/ : /^\/usr\/bin\/ld/.test(c) ? /static linker/ : /^bash:/.test(c) ? /shell/ : /ld\.so/);
/** A C file read again: every object, with section and nm letter. */
function readC(src) {
  const out = []; let inFn = false;
  for (const l of src.split('\n')) { let m;
    if ((m = l.match(/^(static )?int (\w+)\(void\) \{/))) { out.push({ name: m[2], sec: '.text', letter: m[1] ? 't' : 'T' }); inFn = !l.includes('}'); continue; }
    if (l === '}') { inFn = false; continue; } if ((m = l.match(/^extern int (\w+);/))) { out.push({ name: m[1], sec: null, letter: 'U' }); continue; }
    if (inFn) { if ((m = l.match(/^ {2}static int (\w+);/))) out.push({ name: m[1], sec: '.bss', letter: 'b', size: 4, al: 4 }); else if ((m = l.match(/^ {2}(?:const )?int (\w+) =/))) out.push({ name: m[1], sec: 'stack' }); continue; }
    m = l.match(/^(static )?(const )?(int|long|char|short) (\w+)(\[\])?(?: = (.*))?;$/); assert.ok(m, l); const [, st, co, ty, name, arr, init] = m, size = arr ? init.length - 2 + 1 : { int: 4, long: 8, char: 1, short: 2 }[ty], zero = init === undefined || init === '0';
    const sec = co ? '.rodata' : zero ? '.bss' : '.data', L = { '.rodata': 'R', '.bss': 'B', '.data': 'D' }[sec]; out.push({ name, sec, letter: st ? L.toLowerCase() : L, size, al: arr ? 1 : size });
  } return out;
}
const lay = (os) => { let at = 0; for (const o of os) { while (at % o.al) at++; at += o.size; } return at; };
const term = (t) => (/chooses the one|no input file defines|loaded first|keeps the strong/.test(t) ? /^resolution/ : /writes the distance|adds the address|lists a note|fills the page number/.test(t) ? /^relocation/ : /shows WEAK|symbol is LOCAL/.test(t) ? /attribute/ : /the act/);
export default {
  'moving-target': [
    (q) => { const [call, d] = hexes(q.ask); return call + d; },
    (q) => { const same = [...plain(q.ask).matchAll(/(lib\w+\.so) happens to be loaded at the same address/g)].map((m) => m[1]); return rows(q).filter((x) => x[2] === 'the program' || same.includes(x[2])).length; },
    (q) => { const [, call, d, dp, dl] = hexes(q.ask); return [call + sign(q.ask, 0) * dp + d, call + d + sign(q.ask, 1) * dl]; },
    (q) => { const [p1, l1, p2, m] = hexes(q.ask); return l1 + (p2 - p1) + (/before the start/.test(q.ask) ? m : -m); },
  ],
  'slot-indirection': [
    (q) => { const n = new Set(rows(q).map((x) => x[1])).size; return [n, 8 * n]; },
    (q) => leAt(unxxd(q.show.code).mem, hexes(q.ask)[0], 8),
    (q) => { const [imp, calls] = grab(q.ask, /imports (.*)\. One run calls, in order: (.*?)\. How/); return [new Set(calls.split(', ')).size, imp.split(/, | and /).length]; },
    (q) => { const [n, k] = ints(q.ask.replace(/0x\w+/g, '').replace('(4096 bytes)', '')), got = hexes(q.ask)[0], sites = lines(q).map((l) => BigInt(`0x${l.split(':')[0]}`)); return [n * Number(pageOf(got + BigInt(8 * k) - 1n) - pageOf(got) + 1n), n * new Set(sites.map(pageOf)).size]; },
  ],
  'pointer-bytes': [
    (q) => { const { mem } = unxxd(q.show.code), [w] = grab(q.ask, /\("(\w+)"\)/); for (const a of mem.keys()) if (strAt(mem, a) === w && !mem.get(a - 1n)) return a; assert.fail('not found'); },
    (q) => { const { mem } = unxxd(q.show.code), [k] = grab(q.ask, /\*\(p \+ (\d+)\)/); return mem.get(hexes(q.ask)[0] + BigInt(k)); },
    (q) => { const { mem } = unxxd(q.show.code), [k] = grab(q.ask, /puts\(p \+ (\d+)\)/); return strAt(mem, hexes(q.ask)[0] + BigInt(k)); },
    (q) => { const { mem } = unxxd(q.show.code), [w] = grab(q.ask, /pass for "(\w+)"/); for (const a of mem.keys()) if (strAt(mem, a) === w) return a; assert.fail('not found'); },
  ],
  'four-programs': [
    (q) => { const re = who(q.ask); return (o) => re.test(o); }, (q) => { const re = who(q.ask); return (o) => re.test(o); },
    (q) => { const s = q.lines.map(stage); assert.deepEqual(s, [...s].sort((a, b) => a - b)); assert.equal(new Set(s).size, s.length); return true; },
    (q) => { const re = writer(q.show.code); return (o) => re.test(o); },
  ],
  'where-c-lands': [
    (q) => { const [name] = grab(q.ask, /does (\w+) live/), o = readC(q.show.code).find((x) => x.name === name); return (opt) => (o.sec === 'stack' ? /stack/.test(opt) : opt === o.sec); },
    (q) => { const [name] = grab(q.ask, /beside (\w+)\?/); return readC(q.show.code).find((x) => x.name === name).letter; },
    (q) => { const os = readC(q.show.code); return [lay(os.filter((o) => o.sec === '.data')), lay(os.filter((o) => o.sec === '.bss'))]; },
    (q) => { const L = readC(q.show.code).map((o) => o.letter).filter(Boolean); return [L.filter((c) => c !== 'U' && c === c.toUpperCase()).length, L.filter((c) => c === c.toLowerCase()).length, L.filter((c) => c === 'U').length]; },
  ],
  'shared-or-static': [
    (q) => { const lib = ints(q.ask)[1], own = rows(q).map((x) => parseInt(x[1], 10)), used = rows(q).map((x) => parseInt(x[2], 10)), s = (a) => a.reduce((x, y) => x + y, 0); return [s(own) + s(used), s(own) + lib]; },
    (q) => { const [t, progs] = ints(q.ask); return [t * progs, t]; },
    (q) => { const n = ints(q.ask.replace(/0x\w+/g, '')).at(-1), pg = new Set(lines(q).map((l) => BigInt(`0x${l.split(' ')[0]}`) / 4096n)).size; return [pg, n * pg]; },
  ],
  'link-words': [
    (q) => { const re = term(q.ask); return (o) => re.test(o); },
    (q) => { const c = rows(q).map((x) => ({ once: 1, twice: 2 }[x[1]] ?? parseInt(x[1], 10))); return [c.length, c.reduce((a, b) => a + b, 0)]; },
  ],
};
