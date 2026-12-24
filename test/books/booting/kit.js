// Tools for checking "How a machine boots" a second way. Nothing here comes from the book's own helpers.
import { assert, plain } from '../bits/kit.js';
export * from '../bits/kit.js';
export const LET = 'ABCDEFGHIJ', rows = (q) => q.show.table.rows.map((r) => r.map((c) => (typeof c === 'string' ? plain(c).replace(/`/g, '') : c)));
/** The letters of the rows for which f holds. Lettered tables start with their letter. */
export const which = (q, f) => rows(q).map((r, i) => { assert.equal(r[0], LET[i]); return f(r.slice(1)) ? LET[i] : ''; }).filter(Boolean).join(' ');
export const n = (s) => Number(s), hex = (t) => [...plain(t).matchAll(/0x[0-9a-f]+/g)].map((m) => Number(m[0]));
export const little = (b) => b.reduceRight((t, x) => t * 256n + BigInt(x), 0n);
/** The address and bytes of an xxd dump with eight bytes to a line. */
export const undump = (s) => { const ls = s.split('\n'); return { at: parseInt(ls[0], 16), bytes: ls.flatMap((l) => l.slice(10, 30).replace(/ /g, '').match(/../g).map((x) => parseInt(x, 16))) }; };
/** Steps in layers: a step comes before every step of a later layer. Checks the needs of an order question. */
export const layered = (layers) => (q) => ordered((a, b) => { const at = (s) => { const k = layers.findIndex((l) => l.some((re) => re.test(s))); assert.ok(k >= 0, s); return k; }; return at(a) < at(b); })(q);
export const ordered = (before) => (q) => { q.lines.forEach((l, i) => q.lines.forEach((m, j) => { if (i !== j) assert.equal(q.needs[i].includes(j), before(m, l), `${m} / ${l}`); })); return true; };
/** Runs a small Arm listing. Each step: pc, text, sp and x after it, what it stored and where it went. */
export function arm(code, max = 100000) {
  const at = new Map(), lab = {}, order = []; for (const l of code.split('\n')) { const [, a, b, t] = l.match(/^([0-9a-f]+)\s+(?:(\w+):\s+)?(.+)$/); const p = parseInt(a, 16); at.set(p, t.trim()); order.push(p); if (b) lab[b] = p; }
  const x = {}, mem = {}, steps = []; let sp = 0n, pc = order[0]; const get = (s) => (s[0] === '#' ? BigInt(s.slice(1)) : s === 'sp' ? sp : x[s] ?? 0n), set = (s, v) => { v = BigInt.asUintN(64, v); if (s === 'sp') sp = v; else x[s] = v; }, to = (s) => lab[s] ?? Number(s);
  while (at.has(pc) && steps.length < max) {
    const t = at.get(pc), [op, ...a] = t.split(/[ ,]+/), s = { pc, t, mem: null, taken: false }; let next = pc + 4;
    if (op === 'mov') set(a[0], get(a[1])); else if (op === 'add') set(a[0], get(a[1]) + get(a[2])); else if (op === 'sub') set(a[0], get(a[1]) - get(a[2])); else if (op === 'lsl') set(a[0], get(a[1]) << get(a[2])); else if (op === 'eor') set(a[0], get(a[1]) ^ get(a[2]));
    else if (op === 'cbnz') { if (get(a[0]) !== 0n) { next = to(a[1]); s.taken = true; } } else if (op === 'b') next = to(a[0]); else if (op === 'bl') { x.x30 = BigInt(pc + 4); next = to(a[0]); } else if (op === 'ret') next = Number(x.x30);
    else if (op === 'str' || op === 'ldr') { const m = t.match(/\[sp(?:, #(-?\d+))?\](!)?(?:, #(\d+))?/), o = BigInt(m[1] ?? 0); if (m[2]) sp += o; const p = m[2] ? sp : sp + o; if (op === 'str') mem[p] = x[a[0]]; else x[a[0]] = mem[p]; s.mem = [op, p, x[a[0]]]; if (m[3]) sp += BigInt(m[3]); } else assert.equal(op, 'nop', t);
    s.sp = sp; s.next = next; steps.push(s); if (next === pc) break; pc = next;
  }
  return { steps, x, lab };
}
