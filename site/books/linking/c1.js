// Chapter 1: an address nobody knows yet. The C layouts follow gcc 13 -O0 on x86-64 and are compared with gcc and nm in hunch-work/linking/verify/c1.mjs.
import { APPS, B, EXE, FUNCS, LIBS, UND, VARS, WORDS, between, choice, code, cstr, hexq, int, list, low, many, names, num, nums, pick, q, range, raw, sample, shuffle, so, sum, table, times, withData, word, xxd } from './lib.js';

/** A library near enough for a 32-bit distance: the toy of this chapter. */
const near = (r) => 0x10000000n + (between(r, 0x100n, 0x6ffffn) << 12n), pages = (r, lo = 1, hi = 0x40) => B(int(r, lo, hi)) * 0x1000n;
const sgn = (d) => (d < 0n ? `−${low(-d)}` : low(d)), way = (d) => (d < 0n ? 'lower' : 'higher'), abs = (d) => (d < 0n ? -d : d);

const moving = { id: 'moving-target', lesson: '1', name: 'A fixed distance and a moving target', rungs: [
  [1000, 30, (r) => {
    const call = EXE + 0x1000n + B(4 * int(r, 0x10, 0x3c0)), fn = near(r) + B(0x1000 + 4 * int(r, 4, 0x3ff)), d = fn - call, mv = pages(r) * (r() < 0.5 ? 1n : -1n), f = pick(r, FUNCS);
    return hexq(`A call at ${low(call)} was built as "go forward ${low(d)}". On the first run that lands on ${q(f)}, which sits in a library. On the next run the library is loaded ${low(abs(mv))} ${way(mv)} and the program is where it was. At which address does the jump land now?`, call + d, ['The distance is part of the instruction, and the instruction has not changed or moved.', `${low(call)} + ${low(d)} = ${low(call + d)}, the same place as before.`, `${q(f)} is now at ${low(fn + mv)}, so the jump misses it by ${low(abs(mv))}.`], { low: true });
  }],
  [1250, 50, (r) => {
    const libs = names(r, LIBS, 2).map(so), mv = [pages(r) * (r() < 0.5 ? 1n : -1n), r() < 0.35 ? 0n : pages(r)], fs = names(r, FUNCS, 5), where = shuffle(r, [0, 1, 2, 2, int(r, 0, 2)]), rows = fs.map((f, i) => [low(EXE + 0x1000n + B(4 * int(r, 0x10, 0x3c0))), f, where[i] === 2 ? 'the program' : libs[where[i]]]), ok = where.filter((w) => w === 2 || mv[w] === 0n).length;
    const moved = (i) => (mv[i] === 0n ? `${libs[i]} happens to be loaded at the same address` : `${libs[i]} is loaded ${low(abs(mv[i]))} ${way(mv[i])}`);
    return { ...num(`Each call below was built as a fixed distance, right on the first run. On the next run the program is at the same address, ${moved(0)}, and ${moved(1)}. How many of the five calls still reach their function?`, ok, ['A call inside the program keeps its distance: caller and callee have not moved.', `A call into a library that moved lands where the function used to be.${mv[1] === 0n ? ` ${libs[1]} did not move, so by luck its calls still work.` : ''}`, `That leaves ${ok}.`]), ...table(['call at', 'calls', 'which is in'], rows) };
  }],
  [1500, 60, (r) => {
    const p1 = 0x1000000n + pages(r, 1, 0x400), call = p1 + 0x1000n + B(4 * int(r, 0x10, 0x3c0)), l1 = near(r), fn = l1 + B(0x1000 + 4 * int(r, 4, 0x3ff)), d = fn - call, dp = pages(r) * (r() < 0.5 ? 1n : -1n), dl = pages(r, 0x41, 0x90) * (r() < 0.5 ? 1n : -1n), f = pick(r, FUNCS);
    return nums(`A position-independent program is loaded at ${low(p1)} on the first run. Its call at ${low(call)} was built as "go forward ${low(d)}" and lands on ${q(f)} in a library. On the next run the program is loaded ${low(abs(dp))} ${way(dp)} and the library ${low(abs(dl))} ${way(dl)}. Where does the jump land, and where is ${q(f)}?`, [['the jump lands at', call + dp + d, 16], [`${f} is at`, fn + dl, 16]], [`The call moved with its program: it is now at ${low(call + dp)}.`, `Its distance is unchanged, so it lands at ${low(call + dp)} + ${low(d)} = ${low(call + dp + d)}.`, `${q(f)} moved with the library, to ${low(fn)} ${dl < 0n ? '−' : '+'} ${low(abs(dl))} = ${low(fn + dl)}.`, 'A fixed distance works only between two things that move together.']);
  }],
  [1750, 75, (r) => {
    const p1 = 0x1000000n + pages(r, 1, 0x400), l1 = near(r), dp = pages(r) * (r() < 0.5 ? 1n : -1n), m = pages(r, 1, 0x30) * (r() < 0.5 ? 1n : -1n), f = pick(r, FUNCS), l2 = l1 + dp + m;
    return hexq(`A position-independent program calls ${q(f)} in a library by a fixed distance, right on the first run, when the program was loaded at ${low(p1)} and the library at ${low(l1)}. On the next run the program is at ${low(p1 + dp)}, and the jump lands ${low(abs(m))} ${m > 0n ? 'before' : 'after'} the start of ${q(f)}. Where is the library loaded on this run?`, l2, [`The program moved by ${sgn(dp)}, and the place the jump lands moved with it.`, `Had the library moved by the same amount, the jump would still hit. It lands ${low(abs(m))} ${m > 0n ? 'short' : 'too far'}, so the library moved ${low(abs(m))} ${m > 0n ? 'more' : 'less'}: by ${sgn(dp + m)}.`, `${low(l1)} ${dp + m < 0n ? '−' : '+'} ${low(abs(dp + m))} = ${low(l2)}`], { low: true });
  }],
] };

/** A table of 8-byte slots as xxd -c 8 prints it. */
const slotDump = (at, vals) => xxd(vals.flatMap((v) => range(8, (i) => Number((v >> B(8 * i)) & 255n))), { at });
const slot = { id: 'slot-indirection', lesson: '1', name: 'A slot and two fixed instructions', rungs: [
  [1100, 30, (r) => {
    const m = int(r, 2, 5), fs = names(r, FUNCS, m), sites = shuffle(r, [...fs, ...range(int(r, 2, 4), () => pick(r, fs))]), rows = sites.map((f, i) => [low(EXE + 0x1100n + B(0x1c * i + 4 * int(r, 0, 5))), f]);
    return { ...nums('A program calls library functions from the places below. Every call goes to a stub that reads a slot of 8 bytes and jumps to the address in it. How many slots does the program need, and how many bytes is the table of slots?', [['slots', m], ['bytes', 8 * m]], [`One slot per function, however many calls it has: ${list(fs.map(q))}.`, `${m} slots of 8 bytes are ${8 * m} bytes.`, 'The calls themselves are never changed. Only the slots are written.']), ...table(['call at', 'calls'], rows) };
  }],
  [1300, 45, (r) => {
    const n = int(r, 3, 4), at = EXE + 0x4000n + B(8 * int(r, 0, 3)), base = near(r), vals = range(n, () => base + B(0x1000 + 4 * int(r, 4, 0x3ff))), k = int(r, 0, n - 1), f = pick(r, FUNCS);
    return { ...hexq(`The stub for ${q(f)} is two fixed instructions: read the 8 bytes at ${low(at + B(8 * k))}, then jump to the address they hold. This is the table of slots, as ${q('xxd -c 8')} prints it. Where does the stub jump?`, vals[k], [`The slot at ${low(at + B(8 * k))} is row ${k + 1}.`, 'Its 8 bytes are a little-endian number: read them from right to left.', `That gives ${low(vals[k])}.`], { low: true }), ...code(slotDump(at, vals)) };
  }],
  [1500, 50, (r) => {
    const m = int(r, 4, 6), fs = names(r, FUNCS.filter((s) => s.length < 8), m), used = sample(r, fs, int(r, 2, m - 1)), calls = shuffle(r, [...used, ...range(int(r, 2, 4), () => pick(r, used))]);
    return nums(`A program imports ${list(fs.map(q))}. One run calls, in order: ${calls.join(', ')}. How many slot writes happen during the run if a slot is filled at its function's first call (lazy)? And how many before main if all are filled at start-up?`, [['lazy', used.length], ['immediate', m]], [`Lazy: only the first call to a function writes its slot. The run calls ${used.length} different functions.`, `Immediate: every imported function gets its slot filled, called or not: ${m}.`, 'In both cases a slot is written once and then only read.']);
  }],
  [1750, 70, (r) => {
    const n = int(r, 3, 9), sites = range(int(r, 5, 7), () => EXE + 0x1000n + B(4 * int(r, 0, 0x2bff))).sort((a, b) => (a < b ? -1 : 1)), got = EXE + 0x10000n + B(8 * int(r, 3, 400)), k = int(r, 3, 20), codePages = new Set(sites.map((a) => a >> 12n)).size, slotPages = Number(((got + B(8 * k) - 1n) >> 12n) - (got >> 12n)) + 1; if (sites.some((a) => (a & 0xfffn) > 0xffbn)) return null;
    return { ...nums(`${n} processes run one program. A page (4096 bytes) that a process writes becomes its private copy; the rest are shared. The program has ${k} slots starting at ${low(got)}, and calls library functions from the places below. How many private pages in all if the loader writes every slot? And if it patched every call instead?`, [['writing the slots', n * slotPages], ['patching the calls', n * codePages]], [`The slots run from ${low(got)} to ${low(got + B(8 * k) - 1n)}: ${many(slotPages, 'page')} per process, ${n * slotPages} in all.`, `The calls lie in ${many(codePages, 'different page')}: ${[...new Set(sites.map((a) => low(a >> 12n << 12n)))].join(', ')}. Patched, each process would own them: ${n} × ${codePages} = ${n * codePages}.`, 'This is why the code is left alone and one small table takes all the writing.']), ...code(sites.map((a) => `${raw(a)}: call ...`).join('\n')) };
  }],
] };

/** .rodata of a small x86-64 program: 8 bytes of start-up data, then the string literals end to end. */
const rodata = (r, k = 3, strs = sample(r, WORDS, k)) => { const at = EXE + 0x2000n + B(8 * int(r, 0, 12)), b = [1, 0, 2, 0, 0, 0, 0, 0], where = strs.map((s) => { const o = b.length; b.push(...cstr(s)); return at + B(o); }); return { at, b, strs, where, dump: xxd(b, { at }) }; };
const RO = `This is .rodata as ${q('xxd -c 8')} prints it.`;
const pointer = { id: 'pointer-bytes', lesson: '1.1', name: 'A pointer, and the bytes it points at', rungs: [
  [1050, 30, (r) => {
    const m = rodata(r), i = int(r, 0, 2), f = pick(r, FUNCS);
    return { ...hexq(`${RO} The program calls ${q(`${f}("${m.strs[i]}")`)}. Which number does it pass?`, m.where[i], ['A call cannot pass letters, only the address of the first one.', `The ${m.strs[i][0]} of "${m.strs[i]}" is byte ${raw(B(m.strs[i].charCodeAt(0)), 2)}, at ${low(m.where[i])}.`], { low: true }), ...code(m.dump) };
  }],
  [1250, 35, (r) => {
    const m = rodata(r), i = int(r, 0, 2), s = m.strs[i], k = int(r, 1, s.length), v = k === s.length ? 0 : s.charCodeAt(k);
    return { ...hexq(`${RO} The pointer ${q('p')} holds ${low(m.where[i])}. Which byte does ${q(`*(p + ${k})`)} read?`, v, [`${q(`p + ${k}`)} is the address ${low(m.where[i] + B(k))}: nothing is read yet.`, `The star reads the byte there: ${raw(B(v), 2)}${v ? `, the letter ${s[k]}` : ', the zero that ends the string'}.`], { hint: 'one byte, in hex' }), ...code(m.dump) };
  }],
  [1450, 40, (r) => {
    const m = rodata(r), i = int(r, 0, 1), k = m.strs[i].length + 1 + int(r, 0, Math.max(0, m.strs[i + 1].length - 3)), out = m.strs[i + 1].slice(k - m.strs[i].length - 1);
    return { ...word(`${RO} The pointer ${q('p')} holds ${low(m.where[i])}. What does ${q(`puts(p + ${k})`)} print?`, out, [`${q(`p + ${k}`)} is ${low(m.where[i] + B(k))}, which is past the zero that ends "${m.strs[i]}".`, `${q('puts')} knows nothing of where a string was meant to begin. It prints from that address to the next zero byte: ${out}.`], { hint: 'the letters printed' }), ...code(m.dump) };
  }],
  [1700, 60, (r) => {
    const [a, b2, c] = sample(r, WORDS, 3), long = `${a} ${b2}`, at = EXE + 0x2000n + B(4 * int(r, 1, 20)), strs = shuffle(r, [long, c]), bytes = strs.flatMap(cstr), where = (s) => at + B(strs[0] === s ? 0 : strs[0].length + 1), ans = where(long) + B(a.length + 1);
    return { ...hexq(`A program built with ${q('gcc -O2')} uses three literals: "${long}", "${b2}" and "${c}". The linker merges string literals, and a literal that is the tail of another is not stored twice. This is the merged section. Which address does the program pass for "${b2}"?`, ans, [`"${b2}" does not appear on its own: it is the end of "${long}", zero byte included.`, `"${long}" starts at ${low(where(long))}, and "${b2}" begins ${a.length + 1} bytes in.`, `${low(where(long))} + ${a.length + 1} = ${low(ans)}`], { low: true }), ...code(xxd(bytes, { at })) };
  }],
] };

const WHO = ['the compiler', 'the static linker, ld', 'the kernel, at execve', 'the dynamic loader, ld.so'];
/** What must be known, who is first to know it, and why. pie: 0 fixed addresses, 1 position independent, 2 either. */
const FACTS = [
  [2, (f) => `the distance from a call to ${q(f.f)}, a ${q('static')} function later in the same .c file`, 0, 'Both ends are in one section of one file, so the distance is fixed as soon as that file is compiled.'],
  [2, () => 'the offset of a local variable from the frame pointer', 0, 'A frame is laid out by the compiler alone. No other file is involved.'],
  [2, (f) => `the distance from a call in main.o to ${q(f.f)}, defined in ${f.o}.o of the same program`, 1, 'The compiler saw one file at a time. Only the linker lays the two side by side.'],
  [0, (f) => `the address of the global ${q(f.v)}, defined in ${f.o}.o of the same program`, 1, 'A program built for fixed addresses gets them from the linker.'],
  [2, (f) => `the distance from the call to the stub ${q(`${f.f}@plt`)}`, 1, 'The stub is the linker\'s own code, placed in the same file as the call.'],
  [2, (f) => `the distance from the stub ${q(`${f.f}@plt`)} to its slot`, 1, 'Stub and slot are in one file and move together, so the linker can fix the distance.'],
  [0, (f) => `the address of the string literal "${f.w}"`, 1, 'With fixed addresses, the linker decides where .rodata goes.'],
  [1, (f) => `the address of the string literal "${f.w}"`, 2, 'A position-independent program is placed by the kernel when execve maps it.'],
  [1, (f) => `the address of ${q(f.g)}, a function of the program itself`, 2, 'The linker knows only its offset. The kernel chooses the base when it maps the program.'],
  [2, () => 'the address where the stack begins', 2, 'The kernel builds the stack during execve.'],
  [2, () => 'the address at which ld.so itself is mapped', 2, 'The kernel maps the interpreter and tells it where in the auxiliary vector.'],
  [2, (f) => `the address of the code of ${q(f.f)} inside ${f.lib}`, 3, 'Only the loader maps the library, so only it knows the base to add.'],
  [2, (f) => `the value stored in the slot for ${q(f.f)}, defined in ${f.lib}`, 3, 'The slot is filled with an address inside a library, which the loader places.'],
  [2, (f) => `the address of ${q(f.v)}, a global variable of ${f.lib} that only the library itself uses`, 3, 'A library\'s data moves with the library, which the loader maps.'],
];
const scene = (r) => { const [f, g] = names(r, FUNCS, 2); return { f, g, v: pick(r, VARS), o: pick(r, ['util', 'io', 'core', 'net']), lib: so(pick(r, LIBS)), w: pick(r, WORDS), app: pick(r, APPS), dir: pick(r, ['.', './bin', './build', '/opt/demo', '/usr/local/bin', '/home/dev/out']), at: 4 * int(r, 3, 60), ln: int(r, 4, 60), ver: pick(r, ['2.34', '2.36', '2.38', '2.39']) }; };
const firstKnows = (r, pieOk) => { const s = scene(r), F = pick(r, FACTS.filter((x) => pieOk || x[0] !== 1)), pie = F[0] === 2 ? (pieOk ? int(r, 0, 1) : 0) : F[0]; const kind = pieOk ? ` The program is built ${pie ? 'position-independent (PIE)' : `for fixed addresses (${q('-no-pie')})`}.` : ' The program is built for fixed addresses.';
  return withData(choice(r, `Four programs handle ${q(`${s.dir}/${s.app}`)} before its main runs.${kind} Which is the first that can know ${F[1](s)}?`, WHO[F[2]], WHO.filter((_, i) => i !== F[2]), [F[3], `So the first to know is ${WHO[F[2]]}.`]), { who: F[2] }); };
const STAGES = [
  [(s) => `${q('gcc -c')} writes the call to ${q(s.f)} with an empty field, and a note beside it`, (s) => `the compiler turns main.c into main.o, where ${q(s.f)} is only a name`],
  [(s) => `${q('ld')} aims the call at a stub and records that ${s.lib} is needed`, (s) => `the linker joins the object files and writes ${s.lib} into the list of needed libraries`],
  [() => 'the kernel maps the program and ld.so, and starts ld.so', () => 'execve wipes the old image and maps two files'],
  [(s) => `ld.so searches for ${s.lib} and maps it`, (s) => `the loader opens ${s.lib} and maps its segments`],
  [(s) => `ld.so prepares the slot for ${q(s.f)}`, (s) => `the loader goes through the relocations, among them the one for ${q(s.f)}`],
  [() => `${q('_start')} calls ${q('__libc_start_main')}, which calls main`, () => 'the loader jumps to the program\'s entry point, and main is reached'],
  [(s) => `main's call reaches ${q(s.f)} through the stub`, (s) => `the stub reads its slot and jumps to ${q(s.f)}`],
];
const MSG = [
  [0, (s) => `main.c:${s.ln}:5: warning: implicit declaration\n of function ‘${s.f}’`, 'It names a line of source, and only the compiler reads source.'],
  [0, (s) => `main.c:${s.ln}:12: error: ‘${s.v}’ undeclared\n (first use in this function)`, 'It names a line of source, and only the compiler reads source.'],
  [1, (s) => `/usr/bin/ld: main.o: in function \`main':\nmain.c:(.text+0x${raw(B(s.at), 2)}): ${UND} reference\n to \`${s.f}'`, 'A name that no input defines is found when the object files are joined.'],
  [1, (s) => `/usr/bin/ld: cannot find -l${s.lib.slice(3, -3)}:\n No such file or directory`, 'The -l option is read when the program is built.'],
  [1, (s) => `/usr/bin/ld: ${s.o}.o: multiple definition of\n \`${s.f}'; main.o: first defined here`, 'Two definitions of one name meet only when the object files are joined.'],
  [2, (s) => `bash: ${s.dir}/${s.app}:\n cannot execute binary file:\n Exec format error`, 'execve looked at the header and refused. No loader has run yet.'],
  [2, (s) => `bash: ${s.dir}/${s.app}: Permission denied`, 'execve failed in the kernel, and the shell printed its error.'],
  [3, (s) => `${s.dir}/${s.app}: error while loading\n shared libraries: ${s.lib}: cannot open\n shared object file: No such file or directory`, 'Libraries are searched for when the program starts, by ld.so.'],
  [3, (s) => `${s.dir}/${s.app}: symbol lookup error:\n ${s.dir}/${s.lib}:\n ${UND} symbol: ${s.f}`, 'A lookup by name at run time is the loader\'s work.'],
  [3, (s) => `${s.dir}/${s.app}:\n /lib/x86_64-linux-gnu/libc.so.6:\n version \`GLIBC_${s.ver}' not found\n (required by ${s.dir}/${s.app})`, 'Versions are checked by the loader when it has found the library.'],
];
const SAYS = ['the compiler', 'the static linker, ld', 'the shell, reporting what the kernel answered to execve', 'the dynamic loader, ld.so'];
const four = { id: 'four-programs', lesson: '1.2', name: 'Four programs before main', rungs: [
  [1100, 30, (r) => firstKnows(r, false)],
  [1400, 40, (r) => firstKnows(r, true)],
  [1550, 60, (r) => { const s = scene(r), keep = sample(r, range(7), 5).sort((a, b) => a - b); return { kind: 'order', ask: 'Put these events in the order in which they happen.', claim: `From ${q('main.c')} to the first call of ${q(s.f)} in ${s.lib}.`, lines: keep.map((i) => pick(r, STAGES[i])(s)), steps: ['Build time first: the compiler, then the linker.', 'At every start: the kernel maps the program and the loader; the loader maps the libraries, deals with the relocations and hands over to the program.', 'Only then can main make its call.'] }; }],
  [1700, 40, (r) => { const s = scene(r), M = pick(r, MSG); return { ...choice(r, 'Which program wrote this message?', SAYS[M[0]], SAYS.filter((_, i) => i !== M[0]), [M[2], `So it comes from ${SAYS[M[0]]}.`]), ...code(M[1](s)), data: { who: M[0] } }; }],
] };

// ---------- Where each line of C lands
const SEC = ['.text', '.rodata', '.data', '.bss'], STACK = 'in none: it lives on the stack';
/** Kinds of global line: text, section, nm letter, size, alignment. */
const G = {
  gi: (n, v) => ({ line: `int ${n} = ${v};`, sec: 2, letter: 'D', size: 4, al: 4 }), gl: (n, v) => ({ line: `long ${n} = ${v};`, sec: 2, letter: 'D', size: 8, al: 8 }),
  gz: (n) => ({ line: `int ${n};`, sec: 3, letter: 'B', size: 4, al: 4 }), g0: (n) => ({ line: `int ${n} = 0;`, sec: 3, letter: 'B', size: 4, al: 4 }), gzl: (n) => ({ line: `long ${n};`, sec: 3, letter: 'B', size: 8, al: 8 }),
  si: (n, v) => ({ line: `static int ${n} = ${v};`, sec: 2, letter: 'd', size: 4, al: 4 }), sz: (n) => ({ line: `static long ${n};`, sec: 3, letter: 'b', size: 8, al: 8 }),
  ci: (n, v) => ({ line: `const int ${n} = ${v};`, sec: 1, letter: 'R', size: 4, al: 4 }), cs: (n, v, w) => ({ line: `const char ${n}[] = "${w}";`, sec: 1, letter: 'R', size: w.length + 1, al: 1 }),
  ds: (n, v, w) => ({ line: `char ${n}[] = "${w}";`, sec: 2, letter: 'D', size: w.length + 1, al: 1 }), ch: (n, v) => ({ line: `char ${n} = ${(v % 99) + 1};`, sec: 2, letter: 'D', size: 1, al: 1 }), sh: (n, v) => ({ line: `short ${n} = ${v};`, sec: 2, letter: 'D', size: 2, al: 2 }),
};
/** A small C file. Returns the lines to show and every object with where it lands. */
export function cFile(r, { kinds = Object.keys(G), n = 6, fn = true } = {}) {
  const ns = names(r, VARS, n + 4), objs = range(n, (i) => ({ name: ns[i], ...G[pick(r, kinds)](ns[i], int(r, 1, 900), pick(r, WORDS)) })), lines = objs.map((o) => o.line);
  if (fn) { const [f, e] = names(r, FUNCS.filter((s) => s.length < 8), 2), [a, b, c] = sample(r, ['n', 'k', 't', 'tmp', 'acc', 'idx', 'len', 'step'], 3), x = ns[n], stat = r() < 0.5; lines.push(`extern int ${x};`, `${stat ? 'static ' : ''}int ${f}(void) {`, `  int ${a} = ${int(r, 1, 9)};`, `  const int ${b} = ${int(r, 1, 9)};`, `  static int ${c};`, `  return ${a} + ${b} + ${c}++ + ${x};`, '}', `int ${e}(void) { return ${f}(); }`); objs.push({ name: f, sec: 0, letter: stat ? 't' : 'T', fn: 1 }, { name: e, sec: 0, letter: 'T', fn: 1 }, { name: a, sec: -1, local: 1 }, { name: b, sec: -1, local: 1 }, { name: c, sec: 3, letter: 'b', size: 4, al: 4, inner: 1 }, { name: x, sec: -2, letter: 'U' }); }
  return { lines, objs, src: lines.join('\n') };
}
/** The size of a section when its objects are laid down in order, each at its own alignment. */
export const laid = (objs) => { let at = 0; for (const o of objs) at = Math.ceil(at / o.al) * o.al + o.size; return at; };
const WHY = { 0: 'Code goes to .text.', 1: 'A constant that lives for the whole run goes to .rodata, which is mapped read-only.', 2: 'A global with a starting value other than zero goes to .data: the value must be stored in the file.', 3: 'A global that starts as zero goes to .bss: the file stores only how much room it needs.' };
const lands = { id: 'where-c-lands', lesson: '1.3', name: 'Where each line of C lands', rungs: [
  [1100, 30, (r) => { const f = cFile(r, { n: 5 }), o = pick(r, f.objs.filter((x) => x.sec >= -1)), right = o.sec < 0 ? STACK : SEC[o.sec];
    return { ...choice(r, `This file is compiled with ${q('gcc -c')}. In which section does ${q(o.name)} live?`, right, [...SEC, STACK].filter((x) => x !== right), [o.sec < 0 ? `${q(o.name)} is an ordinary local, ${/const/.test(f.lines.find((l) => l.includes(` ${o.name} =`)) ?? '') ? 'const or not' : 'so it exists only while the function runs'}: it is on the stack and in no section.` : o.inner ? `${q('static')} inside a function means one copy for the whole run, so it is not on the stack. It starts as zero: .bss.` : WHY[o.sec], o.sec < 0 ? 'Sections hold what lives for the whole run.' : `So ${q(o.name)} is in ${SEC[o.sec]}.`]), ...code(f.src), data: { name: o.name } }; }],
  [1300, 35, (r) => { const f = cFile(r, { n: 5 }), o = pick(r, f.objs.filter((x) => x.letter && !x.inner)), L = ['T', 't', 'D', 'd', 'B', 'b', 'R', 'U'];
    return { ...choice(r, `This file is compiled with ${q('gcc -c')}. Which letter does ${q('nm')} print beside ${q(o.name)}?`, o.letter, L.filter((x) => x !== o.letter), [o.letter === 'U' ? `${q(o.name)} is only declared here. Another file must define it: U, a name this file needs and does not have.` : `${q(o.name)} is in ${SEC[o.sec]}: the letter is ${o.letter.toUpperCase()} (T text, D data, B bss, R read-only).`, o.letter === 'U' ? 'U has no address in this file.' : o.letter === o.letter.toLowerCase() ? `It is ${q('static')}, so other files cannot see it: lower case.` : 'It is visible to other files: upper case.']), ...code(f.src), data: { name: o.name } }; }],
  [1500, 60, (r) => { const f = cFile(r, { kinds: ['gi', 'gl', 'gz', 'g0', 'gzl', 'si', 'ds', 'ch', 'sh'], n: 7, fn: false }), d = f.objs.filter((o) => o.sec === 2), b = f.objs.filter((o) => o.sec === 3); if (!d.length || !b.length || laid(d) === sum(d.map((o) => o.size))) return null;
    const walk = (os) => { let at = 0; return os.map((o) => { at = Math.ceil(at / o.al) * o.al; const s = `${o.name} at ${at}`; at += o.size; return s; }).join(', '); };
    return { ...nums(`gcc for x86-64, without optimisation, lays each section out in the order of the source, every object at the next multiple of its own size (a char array needs no alignment). ${q('int')} is 4 bytes and ${q('long')} is 8. How many bytes do .data and .bss of this file take?`, [['.data', laid(d)], ['.bss', laid(b)]], [`Into .data go the ones with a value other than zero: ${walk(d)}. The last ends at ${laid(d)}.`, `Into .bss go the zero ones: ${walk(b)}. The last ends at ${laid(b)}.`, 'Only .data takes room in the file.']), ...code(f.src) }; }],
  [1750, 60, (r) => { const f = cFile(r, { n: 6 }), L = f.objs.filter((o) => o.letter).map((o) => o.letter), up = L.filter((c) => c !== 'U' && c === c.toUpperCase()).length, lo = L.filter((c) => c === c.toLowerCase()).length;
    return { ...nums(`This file is compiled with ${q('gcc -c')} and listed with ${q('nm')}. How many lines carry an upper-case letter other than U, how many a lower-case letter, and how many a U?`, [['upper case', up], ['lower case', lo], ['U', 1]], [`Upper case, visible to other files: ${list(f.objs.filter((o) => o.letter && o.letter !== 'U' && o.letter === o.letter.toUpperCase()).map((o) => o.name))}.`, `Lower case, ${q('static')}: ${list(f.objs.filter((o) => o.letter && o.letter === o.letter.toLowerCase()).map((o) => o.name))}. A static inside a function has a symbol too.`, `U: ${f.objs.find((o) => o.letter === 'U').name}. Plain locals have no symbol at all.`]), ...code(f.src) }; }],
] };

const kib = (n) => `${n} KiB`;
const shared = { id: 'shared-or-static', lesson: '1.4', name: 'Why libraries are shared', rungs: [
  [1100, 40, (r) => { const n = int(r, 3, 6), lib = 100 * int(r, 8, 30), own = range(n, () => 10 * int(r, 2, 40)), used = range(n, () => 10 * int(r, 5, Math.floor(lib / 10) - 1)), st = sum(own) + sum(used), sh = sum(own) + lib;
    return { ...nums(`${n} programs use one library of ${kib(lib)}. Linked statically, each carries a copy of the part it uses. Linked against a shared library, each carries none of it and the library is one file. How much disk do the programs and the library take in all, each way?`, [['static, KiB', st], ['shared, KiB', sh]], [`Static: own code plus the copied part, ${own.map((o, i) => `${o} + ${used[i]}`).join(', ')}: ${st} KiB.`, `Shared: own code ${sum(own)} KiB plus the one library, ${lib} KiB: ${sh} KiB.`, sh < st ? 'And a fix to the library is one new file, not a rebuild of every program.' : 'Here static is smaller on disk, because little of the library is used. A fix to the library still means rebuilding every program.']), ...table(['program', 'own code', 'uses of the library'], own.map((o, i) => [`${APPS[i]}`, kib(o), kib(used[i])])) }; }],
  [1400, 50, (r) => { const progs = int(r, 2, 4), each = range(progs, () => int(r, 2, 9)), t = int(r, 20, 400), n = sum(each);
    return nums(`A library's code takes ${t} pages. ${progs} different programs use all of it, and they run as ${list(each.map(String))} processes, ${n} in all. Processes that map the same read-only part of the same file share its pages. How many pages of RAM hold the library's code if the programs are linked statically, and how many if the library is shared?`, [['static', progs * t], ['shared', t]], [`Static: the code is part of each program's file. Processes of one program share it, but each of the ${progs} programs has its own copy: ${progs} × ${t} = ${progs * t}.`, `Shared: all ${n} processes map one file, so the pages exist once: ${t}.`, 'What is shared is a file\'s read-only pages. The number of processes does not matter, the number of files does.']); }],
  [1700, 70, (r) => { const n = int(r, 4, 20), base = 0x3000n * B(int(r, 1, 9)), k = int(r, 5, 7), offs = range(k, () => base + B(8 * int(r, 0, 0x5ff))).sort((a, b) => (a < b ? -1 : 1)), pg = new Set(offs.map((a) => a >> 12n)).size;
    return { ...nums(`A shared library's data holds addresses that the loader must correct in every process, at the offsets below (from ${q('readelf -r')}). A page that is written becomes private to the process. How many pages does one process dirty at start-up, and how many private pages is that for ${n} processes?`, [['one process', pg], [`${n} processes`, n * pg]], [`Pages are 0x1000 bytes: the page of an offset is the offset without its last three hex digits.`, `The offsets fall in ${many(pg, 'page')}: ${[...new Set(offs.map((a) => low((a >> 12n) << 12n)))].join(', ')}.`, `Each process gets its own copy of those: ${n} × ${pg} = ${n * pg}.`, 'Relocations are not free: each one that is applied can cost a private page.']), ...code(offs.map((a) => `${raw(a, 12)} R_X86_64_RELATIVE`).join('\n')) }; }],
] };

const TERMS = ['resolution', 'relocation', 'binding, the attribute', 'binding, the act'];
const EVENTS = [
  [0, (s) => `main.o uses ${q(s.f)} without defining it, and the linker finds it defined in both ${s.o}.o and ${s.lib}; it chooses the one in ${s.o}.o.`, 'Choosing which definition a name refers to is resolution.'],
  [0, (s) => `${q('ld')} stops: ${s.o}.o uses ${q(s.f)} and no input file defines it.`, 'No definition could be chosen for the name: resolution failed.'],
  [0, (s) => `Two libraries both define ${q(s.f)}, and the loader takes the one that was loaded first.`, 'Choosing among several definitions of a name is resolution.'],
  [1, (s) => `The linker writes the distance to ${q(s.f)} into the four empty bytes of a call.`, 'Writing the answer into the hole is relocation.'],
  [1, (s) => `At start-up ld.so adds the address ${s.lib} was loaded at to a pointer stored in its data.`, 'Correcting a stored address for where the file landed is relocation.'],
  [1, (s) => `${q('readelf -r')} lists a note: at offset 0x1c, type R_X86_64_PLT32, symbol ${s.f}.`, 'A note that says where to write, for which symbol and how, is a relocation.'],
  [2, (s) => `${q('readelf -s')} shows WEAK in one column of the line for ${q(s.f)}.`, 'LOCAL, GLOBAL or WEAK is the binding stored in the symbol.'],
  [2, (s) => `${q(s.v)} is declared ${q('static')}, so its symbol is LOCAL and other files cannot refer to it.`, 'How far a symbol can be seen is its binding attribute.'],
  [3, (s) => `${q('LD_DEBUG')} prints that the use of ${q(s.f)} in ./${s.app} is now tied to the definition in ${s.lib}.`, 'Tying one use to one definition is the act of binding.'],
  [1, (s) => `Building ${s.app}, the linker fills the page number into an ${q('adrp')} that must reach ${q(s.v)}.`, 'Filling a field of an instruction with an address is relocation.'],
  [0, (s) => `${s.o}.o has a weak ${q(s.g)} and main.o a strong one; ${q('ld')} keeps the strong one for every use in ${s.app}.`, 'Deciding which of two definitions a name means is resolution.'],
  [2, (s) => `${q('nm')} prints a lower-case t beside ${q(s.g)} in ${s.o}.o: the symbol is LOCAL.`, 'LOCAL is a binding, stored in the symbol record.'],
  [3, (s) => `Run with ${q('LD_BIND_NOW=1')}, ${s.app} has ${q(s.f)} tied to ${s.lib} before main starts.`, 'When each use is tied to its definition is the binding time: immediate here.'],
  [3, (s) => `${s.app} has ${q(s.f)} tied to its definition in ${s.lib} only at the first call, not at start-up.`, 'When the tie is made is the binding time: lazy here.'],
];
const linkWords = { id: 'link-words', lesson: '1.2', name: 'Resolution, relocation, binding', rungs: [
  [1150, 30, (r) => { const s = scene(r), E = pick(r, EVENTS); return withData(choice(r, `From the life of ${q(`${s.dir}/${s.app}`)}. ${E[1](s)} Which word names this?`, TERMS[E[0]], TERMS.filter((_, i) => i !== E[0]), [E[2], 'Resolution chooses the definition; relocation writes its address in; binding is the tie itself, and also the LOCAL, GLOBAL or WEAK mark of a symbol.']), { term: E[0] }); }],
  [1450, 50, (r) => { const m = int(r, 2, 4), fs = names(r, FUNCS, m), c = fs.map(() => int(r, 1, 4)), v = pick(r, VARS), uses = int(r, 1, 3), rows = [...fs.map((f, i) => [f, `${times(c[i])}`]), [v, `${times(uses)}`]];
    return { ...nums(`main.o, compiled for x86-64, refers to these names, all defined in other object files of the same program. When ${q('ld')} links the program, how many names does it resolve, and how many holes does it fill?`, [['names resolved', m + 1], ['holes filled', sum(c) + uses]], [`Resolution is done once per name: ${m} functions and one variable, ${m + 1}.`, `Relocation is done once per hole, and every use leaves its own hole: ${[...c, uses].join(' + ')} = ${sum(c) + uses}.`, 'One decision, many patches.']), ...table(['name', 'used in main.o'], rows) }; }],
] };

export default { n: 1, title: 'An address nobody knows yet', skills: [moving, slot, pointer, four, lands, shared, linkWords] };
