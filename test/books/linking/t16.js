// Chapter 16, worked out again from the wording, the code and the tables of each question.
import { assert, grab, plain, rows } from './kit.js';
const one = (table, a) => { const hit = table.filter(([re]) => re.test(a)); assert.equal(hit.length, 1, a); return hit[0].slice(1); };
const SHOWS = [[/names lib\w+\.so as needed/, /^readelf -d /], [/which loader/, /^readelf -l /], [/address of the slot the loader must fill/, /^readelf -r /], [/machine code of the stub/, /^objdump -d /], [/is found on this machine/, /^ldd /], [/every directory the loader tries/, /^LD_DEBUG=libs /], [/in which file the loader finds/, /^LD_DEBUG=bindings /], [/every openat and mmap/, /^strace /], [/whether lib\w+\.so exports/, /^nm -D /], [/type EXEC or DYN/, /^readelf -h /], [/holds after the first call/, /^gdb /]];
const PART = [[/works at whatever address/, /^-fPIC$/], [/shared library rather than a program/, /^-shared$/], [/back to a source line/, /^-g$/], [/fixed addresses/, /^-no-pie$/], [/filled at the first call/, /^-Wl,-z,lazy$/], [/search this folder/, /^-L\.$/], [/tells the linker to use lib/, /^-l\w+$/], [/where the loader should search/, /^-Wl,-rpath,DIR$/]];
const CHANGE = [[/: -fPIC is left off/, 'lib', /recompile with -fPIC/, 0], [/: -shared is left off/, 'lib', /reference to main$/, 0], [/: -L\. is left off/, 'app', /^cannot find -l/, 1], [/: -l\w+ is left off/, 'app', /reference to (?!main$)\w+$/, 1], [/moved in front of main\.c/, 'app', /reference to (?!main$)\w+$/, 1], [/-Wl,-rpath part is left off/, 'start', /^cannot open shared object file$/, 2], [/inside double quotes/, 'start', /^cannot open shared object file$/, 2], [/: -no-pie is left off/, 'fine', /^no message/, 3], [/: -g is left off/, 'fine', /^no message/, 3]];
const FIRST = { lib: /^the first command fails/, app: /^the second command fails/, start: /fails as it starts$/, fine: /runs and prints as before$/ };
const SIGN = [[/cannot open shared object file/, 'start', /^LD_DEBUG=libs \.\//, /^give \w+ a RUNPATH/], [/\): \S+ reference to /, 'link', /^nm -D lib\w+\.so \| grep /, /on the link line, after the object files$/], [/symbol lookup error/, 'run', /^ldd /, /^install the lib\w+\.so that \w+ was built against$/], [/version `GLIBC/, 'start', /^readelf -V /, /oldest system/], [/required file not found/, 'kernel', /^readelf -l /, /^install the loader/], [/Exec format error/, 'kernel', /^readelf -h (?!lib)/, /for the processor of this machine$/], [/wrong ELF class/, 'start', /^readelf -h lib/, /^install the 64-bit build/], [/multiple definition/, 'link', /^nm main\.o util\.o/, /^keep one definition/], [/static TLS block/, 'run', /^readelf -d lib/, /initial-exec TLS model$/]];
const WHO = { link: /^the linker/, kernel: /^the shell/, start: /^the loader, before main$/, run: /^the loader, after main has started$/ };
const sign = (q) => one(SIGN, q.show.code.replaceAll('\n ', ' '));
const RANK = (now) => [[/^the compiler leaves/, 0], [/^the linker aims/, 1], [/^the kernel maps/, 2], [/^the loader maps/, 3], ...(now ? [[/^the loader looks \w+ up and writes/, 4], [/^main starts$/, 5], [/^the first call of \w+ goes through/, 6]] : [[/^main starts$/, 4], [/^the first call of \w+ lands in the loader/, 5], [/^the loader writes the address/, 6], [/^the second call/, 7]])];
export default {
  'lab-tools': [
    (q) => { const [re] = one(SHOWS, plain(q.ask)); return (o) => re.test(o); },
    (q) => rows(q).filter(([c]) => /^(ldd |LD_DEBUG|strace |\.\/|gdb .*run)/.test(c)).length,
    (q) => { const [re] = one(PART, plain(q.ask)); return (o) => re.test(o); },
    (q) => { const a = plain(q.ask), dyn = /linked with -rdynamic/.test(a), kinds = rows(q).map(([, k]) => k); if (!dyn) assert.match(a, /without -rdynamic/); return [kinds.length, 0, kinds.filter((k) => /imported/.test(k) || (dyn && !/static/.test(k))).length]; },
  ],
  'drop-flag': [
    (q) => { const [stage] = one(CHANGE, plain(q.ask)); return (o) => FIRST[stage].test(o); },
    (q) => { const [, msg] = one(CHANGE, plain(q.ask)); return (o) => msg.test(o); },
    (q) => { const [, , ok] = one(CHANGE, plain(q.ask)); return [ok, ok === 3 ? 1 : 0]; },
  ],
  symptoms: [
    (q) => { const [who] = sign(q); return (o) => WHO[who].test(o); },
    (q) => { const [, first] = sign(q); return (o) => first.test(o); },
    (q) => { const [, , fix] = sign(q); return (o) => fix.test(o); },
  ],
  'one-call': [
    (q) => { const rank = RANK(/-z now/.test(plain(q.ask))), at = q.lines.map((l) => one(rank, plain(l))[0]); assert.equal(at.length, 5); at.forEach((x, i) => assert.ok(i === 0 || x > at[i - 1], q.lines.join(' / '))); return true; },
    (q) => { const [stub, slot, base, val] = rows(q).map(([, v]) => BigInt(v)); return [slot - stub - 10n, base + val]; },
    (q) => { const a = plain(q.ask), [imports, vars] = grab(a, /imports (\d+) functions and (\d+) variable/).map(Number), called = Number(grab(a, /calls (\d+) of the/)[0]), now = /-z now/.test(a); return [vars + (now ? imports : 0), now ? 0 : called]; },
  ],
};
