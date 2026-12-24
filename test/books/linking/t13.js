// Chapter 13, worked out again from the wording, the code and the tables of each question.
import { assert, grab, hexes, lines, plain, rows } from './kit.js';
const one = (table, a) => { const hit = table.filter(([re]) => re.test(a)); assert.equal(hit.length, 1, a); return hit[0][1]; };
const RELOC = { 'Advanced Micro Devices X86-64': ['R_X86_64_JUMP_SLOT', '/lib64/ld-linux-x86-64.so.2'], AArch64: ['R_AARCH64_JUMP_SLOT', '/lib/ld-linux-aarch64.so.1'], 'RISC-V': ['R_RISCV_JUMP_SLOT', '/lib/ld-linux-riscv64-lp64d.so.1'], 'Intel 80386': ['R_386_JUMP_SLOT', '/lib/ld-linux.so.2'] };
const START = [[/built on Ubuntu \(glibc\), is copied to an Alpine [\d.]+ machine, which has only musl/, /^it does not start: the loader/], [/built on Ubuntu with gcc -static/, /^it runs$/], [/built on Alpine [\d.]+ \(musl\), is copied to an Ubuntu/, /^it does not start: the loader/], [/built on Alpine [\d.]+ with gcc -static, is copied to an Ubuntu/, /^it runs$/], [/compatibility package/, /^it does not start: a symbol/], [/built on an Arm64/, /^it does not start: exec format/]];
const OPEN = [[/is packed inside the app\. What/, /^it loads: the copy inside the app/], [/and the system has none/, /^it fails: library not found/], [/and it is on the list of public/, /^it loads: the system/], [/dlopen\("\/system\/.*that is not on the list of public/, /^it fails: the library is not accessible/], [/dlopen\("lib.*that is not on the list of public/, /^it fails: library not found/]];
const BREAKS = [[/C library is updated/, 1], [/rebuilt with one more function/, 1], [/fresh random address/, 1], [/no longer fits/, 1], [/started a second time/, 0], [/machine is restarted/, 0], [/another user/, 0], [/shares none of its libraries/, 0]];
export default {
  'riscv-plt': [
    (q) => { const a = plain(q.ask), L = lines(q).map((l) => l.trim()).filter((l) => !/^(endbr64|nop)$/.test(l)), first = (l) => l.split(/\s+/)[0];
      if (/reads the slot/.test(a)) return first(L.find((l) => /\*|\[|\(t\d\)/.test(l)));
      if (/makes the jump/.test(a)) return first(L.find((l) => /^(jmp|br|jalr)\b/.test(l)));
      assert.match(a, /4 KiB stretch/); return first(L[0]); },
    (q) => { const L = lines(q), pc = BigInt(`0x${L[0].split(':')[0]}`), hi = BigInt(grab(L[0], /auipc t3, (0x[0-9a-f]+)/)[0]), lo = BigInt(grab(L[1], /ld +t3, (-?\d+)\(t3\)/)[0]); return pc + hi * 4096n + lo; },
    (q) => { const a = plain(q.ask), m = grab(a, /Machine: (.+?)\. The file/)[0], want = RELOC[m][/Which loader/.test(a) ? 1 : 0]; assert.ok(want); return (o) => o === want; },
    (q) => { const [pc, slot] = hexes(plain(q.ask)); return (o) => { const [, h, l] = o.match(/^auipc t3, (0x[0-9a-f]+) and ld t3, (-?\d+)\(t3\)$/), lo = BigInt(l); return pc + BigInt(h) * 4096n + lo === slot && lo >= -2048n && lo <= 2047n; }; },
  ],
  musl: [
    (q) => { const a = plain(q.ask), total = Number(grab(a, /prints (\d+) lines/)[0]), m = a.match(/After line (\d+) it calls/), now = /-z now/.test(a); if (!m) assert.match(a, /only when given an argument/); return [now ? 0 : m ? Number(m[1]) : total, 0]; },
    (q) => { const res = one(START, plain(q.ask)); return (o) => res.test(o); },
    (q) => { const R = rows(q), order = [], llp = R[0][1], tag = R[1][1], copies = R[2][1].split(', '); if (llp !== 'not set') order.push(llp); if (tag !== 'neither') order.push(tag); order.push('/lib', '/usr/local/lib', '/usr/lib'); return order.find((d) => copies.includes(d)) ?? 'none'; },
  ],
  'android-ns': [
    (q) => { const res = one(OPEN, plain(q.ask)); return (o) => res.test(o); },
    (q) => { const a = plain(q.ask), lib = grab(a, /asks for (lib\w+\.so)/)[0], said = grab(a, /exist in: (.+?)\. Which file/)[0], has = said === 'no folder at all' ? [] : said.split(', '), R = rows(q), own = R[0][1]; let dir = has.includes(own) ? own : '';
      for (const [, v] of R.slice(1)) { const [, d, ex] = v.match(/^(\S+), exports (.+)$/); if (!dir && ex.split(', ').includes(lib) && has.includes(d)) dir = d; }
      return (o) => (dir ? o === `${dir}/${lib}` : /^none/.test(o)); },
    (q) => { const R = rows(q), how = Object.fromEntries(R), file = (ns, depth = 0) => { assert.ok(depth < 8); const h = how[ns], own = h.match(/^its own folder, (\S+)$/), via = h.match(/^through its link to (\w+)$/); return own ? own[1] : via ? file(via[1], depth + 1) : ''; }; return new Set(R.map(([ns]) => file(ns)).filter(Boolean)).size; },
  ],
  'packed-relocs': [
    (q) => { const n = Number(grab(plain(q.ask), /table of (\d+) pointers/)[0]); return [24 * n, 8 * (1 + Math.ceil((n - 1) / 63))]; },
    (q) => { const first = hexes(plain(q.ask))[0], at = rows(q).map(([a]) => BigInt(a)); assert.equal(at[0], first); let w = 1n; for (const a of at.slice(1)) { const i = (a - first) / 8n; assert.ok(i >= 1n && i <= 63n && (a - first) % 8n === 0n); w |= 1n << i; } return w; },
    (q) => rows(q).reduce((n, [t]) => n + one(BREAKS, t), 0),
  ],
};
