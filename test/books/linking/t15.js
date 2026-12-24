// Chapter 15, worked out again from the wording and the tables of each question.
import { assert, grab, hexes, plain, rows } from './kit.js';
const one = (table, a) => { const hit = table.filter(([re]) => re.test(a)); assert.equal(hit.length, 1, a); return hit[0][1]; };
const X = (s) => BigInt(s);
/** The line of the last row at or below an address. */
const look = (q, a) => { let line; for (const [addr, l] of rows(q)) if (X(addr) <= a) line = Number(l); assert.ok(line !== undefined); return line; };
const MAPPED = /^\.(text|rodata|dynsym|dynstr|eh_frame|data)$/;
const WORKS = [[/exception thrown/, 1], [/backtrace\(\)/, 1], [/loader finds and binds/, 1], [/rules in \.eh_frame/, 1], [/source line of the crash/, 0], [/addr2line/, 0], [/names of the program's static/, 0], [/values of local variables/, 0]];
const GDB = (a) => { const exported = /a function that lib\w+\.so exports/.test(a);
  if (/built with -g and left as it is/.test(a) || /installed under the build ID/.test(a)) return /name and the source line/;
  if (/built without -g/.test(a) || /strip --strip-debug/.test(a)) return /name, but no line/;
  assert.match(a, /put through plain strip/); return exported ? /name, but no line/ : /^only an address/; };
export default {
  'addr-line': [
    (q) => look(q, hexes(plain(q.ask))[0]),
    (q) => rows(q).filter(([s]) => MAPPED.test(s)).length,
    (q) => look(q, hexes(plain(q.ask))[0] - 1n),
    (q) => { const [base, pc] = hexes(plain(q.ask)); return look(q, pc - base); },
  ],
  dies: [
    (q) => { const pc = hexes(plain(q.ask))[0], hit = rows(q).filter(([, lo, len]) => pc >= X(lo) && pc < X(lo) + X(len)); assert.ok(hit.length < 2); return hit[0]?.[0] ?? 'none'; },
    (q) => { const a = plain(q.ask), v = grab(a, /At which address is (\w+)\?/)[0], row = rows(q).find(([n]) => n === v); return hexes(a)[0] + BigInt(grab(row[1], /DW_OP_fbreg (-\d+)/)[0]); },
    (q) => { const says = Object.fromEntries(rows(q)); let id = grab(plain(q.ask), /DW_AT_type (<0x\w+>)/)[0], n = 1; for (let i = 0; i < 9; i++) { const s = says[id]; assert.ok(s, id); const size = s.match(/byte_size (\d+)/), arr = s.match(/^array_type of (<0x\w+>), (\d+) elements$/); if (size) return n * Number(size[1]); if (arr) n *= Number(arr[2]); id = (arr ?? s.match(/of (<0x\w+>)$/))[1]; } throw new Error('chain too long'); },
  ],
  'debug-files': [
    (q) => grab(plain(q.ask), /Build ID: ([0-9a-f]{40})\./)[0].slice(0, 2),
    (q) => { const id = grab(plain(q.ask), /build ID ([0-9a-f]{16}) /)[0], hit = rows(q).filter(([, x]) => x === id); assert.equal(hit.length, 1); return (o) => o === hit[0][0]; },
    (q) => { const res = GDB(plain(q.ask)); return [res.test('only an address') ? 0 : 1, res.test('name and the source line') ? 1 : 0]; },
  ],
  unwind: [
    (q) => { const mem = new Map(rows(q).map(([a, v]) => [X(a), X(v)])), fp = hexes(plain(q.ask))[0], next = mem.get(fp); return [mem.get(fp + 8n), mem.get(next + 8n)]; },
    (q) => { const a = plain(q.ask), [pc, rsp, rbp] = hexes(a), row = rows(q).filter(([loc]) => X(loc) <= pc).at(-1), [, reg, off] = row[1].match(/^(rsp|rbp)\+(\d+)$/), cfa = (reg === 'rsp' ? rsp : rbp) + BigInt(off); assert.equal(row[2], 'c-8'); return [cfa, cfa - 8n]; },
    (q) => { const [pc, sp] = hexes(plain(q.ask)), row = rows(q).filter(([loc]) => X(loc) <= pc).at(-1), cfa = sp + BigInt(row[1].replace('sp+', '')); return (o) => (row[3] === 'u' ? /^still in the register x30$/.test(o) : o === `in memory, at 0x${(cfa - BigInt(row[3].replace('c-', ''))).toString(16)}`); },
    (q) => rows(q).reduce((n, [t]) => n + one(WORKS, t), 0),
  ],
};
