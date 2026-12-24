// Chapter 7, worked out again from the wording and the pictures.
import { assert, grab, H, hexes, lines, plain, rows, strAt, unxxd } from './kit.js';
const RANK = [/ELF magic/, /reads the program headers/, /throws away/, /maps each PT_LOAD/, /maps the loader/, /writes argc/, /jumps to the entry/];
const rising = (q, ranks) => { const at = q.lines.map((l) => { const i = ranks.findIndex((re) => re.test(l)); assert.ok(i >= 0, l); return i; }); assert.deepEqual(at, at.slice().sort((a, b) => a - b), q.lines.join(' | ')); return true; };
const WHERE = (t) => (/local variable/.test(t) ? 'stack' : /libc/.test(t) ? 'lib' : /malloc/.test(t) ? 'heap' : 'prog');
const SYSTEM = (path) => { const arch = /x86[-_]64/.test(path) ? 'x86-64' : /aarch64/.test(path) ? 'Arm64' : /armhf/.test(path) ? '32-bit Arm' : /riscv64/.test(path) ? 'RISC-V' : /linker64/.test(path) ? '64-bit Android' : '32-bit x86'; return /linker64/.test(path) ? arch : `${arch} with ${/musl/.test(path) ? 'musl' : 'glibc'}`; };
export default {
  'execve-steps': [
    (q) => rising(q, RANK),
    (q) => { const R = Object.fromEntries(rows(q)); if (R['first bytes'].startsWith('#!')) return (o) => /named after #!/.test(o); assert.equal(R['first bytes'], '7f 45 4c 46');
      return R.machine !== 'x86-64' ? (o) => /Exec format error/.test(o) : R.PT_INTERP === 'not there' ? (o) => /no loader runs/.test(o) : R['that path exists here'] === 'yes' ? (o) => /jumps into the loader/.test(o) : (o) => /was not found/.test(o); },
    (q) => { const opens = rows(q).filter((x) => /^openat/.test(x[0])); return [opens.length ? 2 : 1, opens.filter((x) => /^\d+$/.test(x[1])).length]; },
    (q) => { const a = plain(q.ask), who = /Who (maps the PT_LOAD|maps the loader|puts argc|throws away)/.test(a) ? 'kernel' : /Who (reads the DT_NEEDED|opens |maps the segments of lib|adds the load address of lib|runs the constructors)/.test(a) ? 'loader' : /Who (wrote|gave)/.test(a) ? 'linker' : /Who (left a note|turned)/.test(a) ? 'compiler' : assert.fail(a); return (o) => o.startsWith(`the ${who}`); },
  ],
  'aslr-bias': [
    (q) => { const [a, bias] = hexes(q.ask); return a + bias; },
    (q) => { const [f] = grab(q.ask, /address of (\w+) while/), [g] = grab(q.ask, /where is (\w+) on this run/), [seen] = hexes(q.ask), at = Object.fromEntries(lines(q).map((l) => { const [a, , n] = l.split(' '); return [n, H(a)]; })), bias = seen - at[f]; return [bias, bias + at[g]]; },
    (q) => { const a = plain(q.ask), mode = /setarch -R/.test(a) ? 'off' : /-no-pie/.test(a) ? 'exe' : 'pie'; return rows(q).filter(([t]) => mode === 'off' || (mode === 'exe' && WHERE(t) === 'prog')).length; },
    (q) => { const [a] = hexes(q.ask); return (o) => (BigInt(o) & 0xfffn) === (a & 0xfffn); },
  ],
  'stack-auxv': [
    (q) => { const c = q.show.code, vals = [...c.matchAll(/0x([0-9a-f]{16})/g)].map((m) => H(m[1])), [sp] = grab(c, /^0x([0-9a-f]+):/), argc = Number(vals[0]); assert.equal(vals[argc + 1], 0n); assert.ok(vals.slice(1, argc + 1).every((v) => v > 0n)); return [argc, H(sp) + BigInt(8 * (argc + 2))]; },
    (q) => { const { all } = unxxd(q.show.code), le = (i) => all.slice(i, i + 8).reduceRight((v, b) => v * 256n + BigInt(b), 0n), type = Object.fromEntries([...plain(q.ask).matchAll(/(\d+) ([A-Z]+)[,.]/g)].map((m) => [m[2], BigInt(m[1])])), val = new Map(); for (let i = 0; i + 16 <= all.length; i += 16) { if (le(i) === 0n) break; val.set(le(i), le(i + 8)); }
      return q.fields.map((f) => val.get(type[f.label]) ?? assert.fail(f.label)); },
    (q) => { const R = Object.fromEntries(rows(q)), [, phdr] = hexes(q.ask), bias = phdr - BigInt(parseInt(R['Start of program headers'], 10)); assert.equal(R.Type, 'DYN'); return [bias, bias + BigInt(R['Entry point address'])]; },
    (q) => { const R = Object.fromEntries(rows(q)), base = BigInt(R.AT_BASE); return base === 0n ? BigInt(R.AT_ENTRY) : base + BigInt(R['entry in ld.so, the file']); },
  ],
  'interp-missing': [
    (q) => { const d = unxxd(q.show.code); return SYSTEM(strAt(d.mem, d.first)); },
    (q) => { const c = plain(q.show.code); assert.match(c, /No such file or directory|required file not found/); return grab(c, /interpreter:\n\s+(\S+)\]/)[0]; },
    (q) => { const c = plain(q.show.code).replace(/ \\\n\s+/g, ' '); return /^\s*patchelf /.test(c) ? (o) => /changes the loader path/.test(o) : /--list/.test(c) ? (o) => /prints the libraries/.test(o) : /--library-path/.test(c) ? (o) => /looks for its libraries/.test(o) : /--preload/.test(c) ? (o) => /loaded ahead/.test(o) : (o) => /with this loader/.test(o); },
  ],
};
