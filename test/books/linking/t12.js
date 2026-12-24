// Chapter 12, worked out again from the wording, the code and the tables of each question.
import { assert, grab, hexes, lines, plain, rows } from './kit.js';
const X = (s) => BigInt(plain(String(s)).trim().replace(/^(?!0x)/, '0x')), N = (s) => Number(X(s)), up = (n, a) => Math.ceil(n / a) * a;
const one = (table, a) => { const hit = table.filter(([re]) => re.test(a)); assert.equal(hit.length, 1, a); return hit[0][1]; };
const LETTER = { int: 'i', double: 'd', char: 'c', long: 'l', 'int *': 'Pi', 'const char *': 'PKc', 'int &': 'Ri', 'const double &': 'RKd', 'char **': 'PPc', 'long *': 'Pl' };
/** The symbol g++ gives a declaration such as "void ui::draw(int, char **) const". */
const symbolOf = (d) => { const m = d.trim().replace(/;$/, '').match(/^\w+ ((?:\w+::)?)(\w+)\((.*?)\)( const)?$/); assert.ok(m, d); const ps = m[3] ? m[3].split(', ').map((p) => { assert.ok(LETTER[p], p); return LETTER[p]; }).join('') : 'v', scope = m[1].replace('::', '');
  return scope ? `_ZN${m[4] ? 'K' : ''}${scope.length}${scope}${m[2].length}${m[2]}E${ps}` : `_Z${m[2].length}${m[2]}${ps}`; };
const NOTICE = [[/directly, and no library on the link line/, /^when the program is linked/], [/has lost it; \w+ is bound lazily/, /^at the first call/], [/has lost it; \w+ is linked with -z now/, /^when the program starts/], [/is not installed on this machine/, /^when the program starts/], [/there is no such file/, /^at the dlopen call/], [/opens with RTLD_NOW, calls/, /^at the dlopen call/], [/opens with RTLD_LAZY, calls/, /^at the first call/], [/asks dlsym for/, /^at the dlsym call/]];
const HAS = { 'a PT_INTERP header': 'd', 'a PT_DYNAMIC header': 'dp', 'a DT_NEEDED entry': 'd', 'a PT_LOAD header': 'dsp', 'the type DYN in its ELF header': 'dp', 'the machine code of puts inside it': 'sp', 'an entry point in its ELF header': 'dsp' };
const NEEDS_SO = /^(getaddrinfo|gethostbyname|getpwnam|getpwuid|getgrnam|dlopen)$/;
const NEED = [[/built with gcc -no-pie, reads \w+, which lib\w+\.so defines$/, /^a copy relocation/], [/with its default flags, reads/, /^a copy relocation/], [/-mno-direct-extern-access/, /^a GLOB_DAT/], [/^libother\.so, compiled with -fPIC/, /^a GLOB_DAT/], [/itself defines/, /^no dynamic relocation/], [/protected visibility/, /^nothing: the link stops/]];
const SAFE = [[/feature bits it is handed/, 1], [/same address every time/, 1], [/cpuid instruction itself/, 1], [/static table of its own/, 1], [/calls malloc/, 0], [/calls getenv/, 0], [/calls printf/, 0], [/calls strcmp/, 0], [/fopen/, 0], [/variable that another library/, 0]];
const strip = (s) => s.replace(/;$/, '').replace(/^extern "C" /, 'C ').replace(/^(C )?\w+ /, '$1').replace(/\(const (\w+)\)/, '($1)').replace(/\((\w+) \w+\)/, '($1)').replace(/^C (\w+)\(.*\)$/, 'C $1');
export default {
  dlopen: [
    (q) => { const a = plain(q.ask), c = q.show.code, rdyn = /linked with -rdynamic/.test(a), f = grab(a, /^(?:In )?lib\w+\.so(?: defines|,) (\w+)/)[0]; let res;
      if (/\np\(\);$/.test(c)) res = rdyn ? /runs, and calls/ : /^the program is killed/;
      else if (/dlsym\(RTLD_DEFAULT/.test(c)) res = /has a \w+ of its own/.test(a) && rdyn ? /^p gets the address of \w+ in the program/ : /RTLD_GLOBAL/.test(c) ? /^p gets the address of \w+ in the plug-in/ : /^p gets 0/;
      else res = grab(c, /dlsym\(h, "(\w+)"\)/)[0] === f ? /^p gets the address of \w+ in the plug-in/ : /^p gets 0/;
      return (o) => res.test(o); },
    (q) => { let count = 0, ups = 0, downs = 0; for (const l of lines(q)) { if (/dlopen/.test(l)) { if (count++ === 0) ups++; } else { assert.match(l, /^dlclose/); if (--count === 0) downs++; } } return [ups, downs]; },
    (q) => { const a = plain(q.ask), c = q.show.code.replaceAll('\n      ', ' '), L = c.split('\n'), needed = /has a DT_NEEDED/.test(a), global = L.length === 2 && /RTLD_GLOBAL/.test(L[0]), now = /RTLD_NOW/.test(L.at(-1)); assert.ok(needed || L.length === 2);
      const res = needed ? /among its own dependencies/ : global ? /in the global scope/ : now ? /^dlopen returns 0/ : /first call of the name kills/; return (o) => res.test(o); },
    (q) => { const res = one(NOTICE, plain(q.ask)); return (o) => res.test(o); },
  ],
  'static-link': [
    (q) => { const a = plain(q.ask), k = Number(grab(a, /^(\d+) programs/)[0]), said = grab(a, /\. (None|All|\d+) of them/)[0], m = said === 'None' ? 0 : said === 'All' ? k : Number(said); return [m, m + (k > m ? 1 : 0)]; },
    (q) => { const a = plain(q.ask), b = /-static-pie/.test(a) ? 'p' : /-static/.test(a) ? 's' : 'd'; return rows(q).filter(([i]) => { assert.ok(HAS[i], i); return HAS[i].includes(b); }).length; },
    (q) => { const R = Object.fromEntries(rows(q)), dyn = R.Type === 'DYN', interp = R['INTERP program header'] === 'yes', res = interp ? (dyn ? /^plain gcc/ : /^gcc -no-pie/) : R['dynamic section'] === 'yes' ? /^gcc -static-pie/ : /^gcc -static:/; return (o) => res.test(o); },
    (q) => rows(q).filter(([, calls]) => calls.split(', ').some((f) => NEEDS_SO.test(f))).length,
  ],
  'copy-reloc': [
    (q) => { const L = lines(q), a = plain(q.ask); return /^\s+U /.test(L[1]) ? hexes(a)[0] + X(L[3].split(' ')[0]) : X(L[1].split(' ')[0]); },
    (q) => { const a = plain(q.ask), [init, w, d] = [grab(a, /= (\d+);/)[0], grab(a, /sets it to (\d+)/)[0], grab(a, /adds (\d+) to it/)[0]].map(Number); return [w + d, w + d, /no copy relocation/.test(a) ? w + d : init]; },
    (q) => { const a = plain(q.ask), [, ty, n0] = a.match(/library had (\w+) \w+\[(\d+)\]/), n1 = Number(grab(a, /so has \w+ \w+\[(\d+)\]/)[0]), sz = { int: 4, long: 8, short: 2, char: 1 }[ty]; return [Math.min(n0, n1) * sz, n1 > n0 ? 1 : 0]; },
    (q) => { const res = one(NEED, plain(q.ask).split('. What does')[0]); return (o) => res.test(o); },
  ],
  tls: [
    (q) => { const c = q.show.code, isTls = /^__thread/.test(c), init = Number(grab(c, /int \w+ = (\d+);/)[0]), main = Number(grab(c, /\n {2}\w+ = (\d+);/)[0]), [x, y] = [...c.matchAll(/\(void \*\)(\d+)\)/g)].map((m) => Number(m[1])); return isTls ? [init + x, init + y, main] : [main + x, main + x + y, main + x + y]; },
    (q) => { const R = rows(q).map((x) => N(x[1])); return BigInt(up(R[0], R[1]) - R[2]); },
    (q) => { const a = plain(q.ask), ie = /initial-exec/.test(a), pic = /-fPIC/.test(a), res = ie ? /^initial exec/ : pic ? (/static in this file/.test(a) ? /^local dynamic/ : /^general dynamic/) : /declared extern/.test(a) ? /^initial exec/ : /^local exec/; return (o) => res.test(o); },
    (q) => { const R = rows(q).map((x) => N(x[1])); return [up(R[0], R[1]) - R[2], up(16, R[1]) + R[2]]; },
    (q) => { const a = plain(q.ask), gd = /general dynamic model/.test(a), needed = /as DT_NEEDED/.test(a), big = /\d MB/.test(a), res = needed ? /part of what every thread gets/ : gd ? /at first use/ : big ? /^dlopen fails/ : /spare room/; return (o) => res.test(o); },
  ],
  ifunc: [
    (q) => { const a = plain(q.ask), said = grab(a, /calls \w+ (not at all|once|\d+ times)/)[0], k = said === 'not at all' ? 0 : said === 'once' ? 1 : parseInt(said, 10); return [/in the program itself/.test(a) || /at once/.test(a) || k > 0 ? 1 : 0, k]; },
    (q) => { const has = grab(plain(q.ask), /CPU has: (.*?)\. Which/)[0].split(', '), L = lines(q); for (const l of L) { const m = l.match(/if \(has\("(\w+)"\)\) return (\w+);/); if (m && has.includes(m[1])) return m[2]; } return grab(L.at(-2), /return (\w+);/)[0]; },
    (q) => { const R = rows(q), base = X(R[0][1]), add = X(R[1][1].split('addend ')[1]), has = /which the CPU has/.test(plain(q.ask)); return [base + add, base + X(R[has ? 3 : 4][1])]; },
    (q) => rows(q).filter(([t]) => one(SAFE, t)).length,
  ],
  mangle: [
    (q) => symbolOf(q.show.code),
    (q) => { const sym = grab(plain(q.ask), /symbol (_Z\w+) in/)[0]; return (o) => symbolOf(o) === sym; },
    (q) => symbolOf(q.show.code),
    (q) => { const hit = rows(q).filter(([a, b]) => strip(a) === strip(b)); assert.equal(hit.length, 1, JSON.stringify(rows(q))); return grab(hit[0][0], /(\w+)\(/)[0]; },
    (q) => { const c = q.show.code, parts = c.split('\n\n'), cc = parts.find((p) => /\.cc\n/.test(p)), cfile = parts.find((p) => /\.c\n/.test(p)), f = grab(cfile, /int (\w+)\(/)[0], args = grab(cc, /int \w+\((.*?)\)/)[0];
      return /extern "C"/.test(cc) ? 'none' : /return 1;/.test(cfile) ? symbolOf(`int ${f}(${args})`) : f; },
  ],
};
