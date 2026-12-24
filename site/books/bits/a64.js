// AArch64 as text: read a line, run it, and turn the common ones into their 32-bit words.
import { B, bytesLE, low, raw, signed, wrap } from './lib.js';
import { memory, once } from './x86.js';
export { memory };
const reg = (s) => { const m = s.match(/^([xw])(\d+|zr)$/); return m ? { t: 'r', n: s, i: m[2] === 'zr' ? 31 : Number(m[2]), w: m[1] === 'x' ? 64 : 32, zr: m[2] === 'zr' } : s === 'sp' ? { t: 'r', n: 'sp', i: 32, w: 64 } : null; };
const operand = (s) => { s = s.trim(); const r = reg(s); if (r) return r; const m = s.match(/^#?(-?)(0x[\da-f]+|\d+)$/); if (m) return { t: 'i', v: m[1] ? -B(m[2]) : B(m[2]) }; const e = s.match(/^(lsl|lsr|asr|ror|sxtw|uxtw|sxtx|sxtb|uxtb|sxth|uxth) ?#?(\d+)?$/); return e ? { t: 'e', op: e[1], k: Number(e[2] ?? 0) } : { t: 'l', v: s }; };
export const parse = once((line) => {
  const [, op, rest] = line.trim().match(/^(\S+)\s*(.*)$/), m = rest.match(/^(.*?),? ?\[([^\]]*)\](!)?(?:, (.*))?$/); if (!m || !/^(ld|st)/.test(op)) return { op, ops: rest ? rest.split(',').map(operand) : [] };
  const [base, off, ext] = m[2].split(',').map(operand); return { op, ops: m[1].split(',').map(operand), mem: { base, off, ext, pre: Boolean(m[3]), post: m[4] ? operand(m[4]) : null } };
});
export const COND = { eq: 0, ne: 1, hs: 2, cs: 2, lo: 3, cc: 3, mi: 4, pl: 5, vs: 6, vc: 7, hi: 8, ls: 9, ge: 10, lt: 11, gt: 12, le: 13, al: 14 };
export const holds = (cc, f) => { const k = COND[cc], v = [f.z, f.c, f.n, f.v, f.c && !f.z, f.n === f.v, !f.z && f.n === f.v, true][k >> 1]; return Boolean(v) !== Boolean(k & 1); };
const ext = (v, op, w) => ({ sxtb: signed(v, 8), sxth: signed(v, 16), sxtw: signed(v, 32), uxtb: wrap(v, 8), uxth: wrap(v, 16), uxtw: wrap(v, 32), sxtx: v }[op] ?? shift(v, op, 0, w));
const shift = (v, op, k, w) => { v = wrap(v, w); k = B(k); return op === 'lsl' ? wrap(v << k, w) : op === 'lsr' ? v >> k : op === 'asr' ? wrap(signed(v, w) >> k, w) : wrap((v >> k) | (v << (B(w) - k)), w); };
export function run(lines, { regs = {}, mem = memory(), addrs, log, max = 400 } = {}) {
  const X = Array(33).fill(0n), f = { n: false, z: false, c: false, v: false }; const wr = (o, v) => { if (!o.zr) X[o.i] = wrap(v, o.w); }, rd = (o) => (o.zr ? 0n : wrap(X[o.i], o.w)); for (const [n, v] of Object.entries(regs)) wr(reg(n), B(v));
  const at = (l) => { const i = l.t === 'i' ? addrs.indexOf(l.v) : lines.indexOf(`${l.v}:`); if (i < 0) throw new Error(`no ${l.v}`); return i; };
  const addf = (a, b, c, w) => { const u = a + b + c, r = wrap(u, w), s = signed(a, w) + signed(b, w) + c; f.n = signed(r, w) < 0n; f.z = r === 0n; f.c = u >> B(w) > 0n; f.v = s !== signed(s, w); return r; };
  let pc = 0, n = 0;
  while (pc < lines.length) {
    const line = lines[pc]; if (line.endsWith(':')) { pc++; continue; } if (++n > max) throw new Error('too long'); const { op, ops, mem: M } = parse(line), [d, a, b, c] = ops, w = d?.w ?? 64; let next = pc + 1, dst = d?.t === 'r' ? d : null, taken, where;
    const second = (o, e) => { let v = o.t === 'i' ? wrap(o.v, w) : rd(o); if (e) v = /xt/.test(e.op) ? wrap(ext(v, e.op) << B(e.k), w) : shift(v, e.op, e.k, w); return v; };
    if (M) { const pair = op[2] === 'p', off = M.off ? (M.off.t === 'i' ? M.off.v : (M.ext && /xt/.test(M.ext.op) ? ext(rd(M.off), M.ext.op) : rd(M.off)) << B(M.ext?.k ?? 0)) : 0n, base = X[M.base.i], addr = wrap(M.post ? base : base + off, 64); where = addr; const k = /b$/.test(op) ? 1 : /h$/.test(op) ? 2 : /sw$/.test(op) ? 4 : w / 8, sg = /^ldrs/.test(op), load = op[0] === 'l'; const vals = ops.map(rd); if (M.pre) X[M.base.i] = addr; if (M.post) X[M.base.i] = wrap(base + M.post.v, 64); ops.forEach((o, i) => { const q = addr + B(i * k); if (load) { const v = mem.get(q, k); wr(o, sg ? signed(v, 8 * k) : v); } else mem.put(q, vals[i], k); }); if (!load) dst = null; void pair; }
    else if (op === 'mov' || op === 'movz') wr(d, a.t === 'i' ? a.v << B(b?.k ?? 0) : rd(a)); else if (op === 'movn') wr(d, ~(a.v << B(b?.k ?? 0))); else if (op === 'movk') { const k = B(b?.k ?? 0); wr(d, (rd(d) & ~(0xffffn << k)) | (a.v << k)); } else if (op === 'mvn') wr(d, ~second(a, b)); else if (op === 'neg') wr(d, -second(a, b));
    else if (op === 'add') wr(d, rd(a) + second(b, c)); else if (op === 'sub') wr(d, rd(a) - second(b, c)); else if (op === 'subs') wr(d, addf(rd(a), wrap(~second(b, c), w), 1n, w)); else if (op === 'adds') wr(d, addf(rd(a), second(b, c), 0n, w)); else if (op === 'cmp') { addf(rd(d), wrap(~second(a, b), w), 1n, w); dst = null; } else if (op === 'cmn') { addf(rd(d), second(a, b), 0n, w); dst = null; }
    else if (op === 'and' || op === 'ands') { const v = rd(a) & second(b, c); wr(d, v); if (op === 'ands') { f.n = signed(v, w) < 0n; f.z = v === 0n; f.c = f.v = false; } } else if (op === 'tst') { const v = rd(d) & second(a, b); f.n = signed(v, w) < 0n; f.z = v === 0n; f.c = f.v = false; dst = null; } else if (op === 'orr') wr(d, rd(a) | second(b, c)); else if (op === 'eor') wr(d, rd(a) ^ second(b, c)); else if (op === 'bic') wr(d, rd(a) & ~second(b, c));
    else if (op === 'mul') wr(d, rd(a) * rd(b)); else if (op === 'madd') wr(d, rd(a) * rd(b) + rd(c)); else if (op === 'msub') wr(d, rd(c) - rd(a) * rd(b)); else if (op === 'umull') wr(d, rd(a) * rd(b)); else if (op === 'udiv') wr(d, rd(b) ? rd(a) / rd(b) : 0n); else if (op === 'sdiv') wr(d, rd(b) ? signed(rd(a), w) / signed(rd(b), w) : 0n);
    else if (/^(lsl|lsr|asr|ror)$/.test(op)) wr(d, shift(rd(a), op, b.t === 'i' ? b.v : rd(b) % B(w), w)); else if (/^[su]xt[bhw]$/.test(op)) wr(d, ext(rd(a), op)); else if (op === 'ubfx') wr(d, (rd(a) >> b.v) & ((1n << c.v) - 1n)); else if (op === 'rbit') wr(d, B(`0b${[...rd(a).toString(2).padStart(w, '0')].reverse().join('')}`));
    else if (op === 'csel') wr(d, rd(holds(c.v, f) ? a : b)); else if (op === 'csinc') wr(d, holds(c.v, f) ? rd(a) : rd(b) + 1n); else if (op === 'cneg') wr(d, holds(b.v, f) ? -rd(a) : rd(a)); else if (op === 'cset') wr(d, holds(a.v, f) ? 1n : 0n);
    else if (op === 'adrp') wr(d, a.v); else if (op === 'b') { next = at(d); taken = true; dst = null; } else if (op === 'bl') { X[30] = addrs[pc + 1]; next = at(d); dst = reg('x30'); } else if (op === 'ret') { log?.({ line, pc, X, f, taken, dst: null }); const i = addrs ? addrs.indexOf(X[30]) : -1; if (i < 0) break; pc = i; continue; }
    else if (op.startsWith('b.')) { taken = holds(op.slice(2), f); if (taken) next = at(d); dst = null; } else if (op === 'cbz' || op === 'cbnz') { taken = (rd(d) === 0n) === (op === 'cbz'); if (taken) next = at(a); dst = null; } else if (op === 'tbz' || op === 'tbnz') { taken = ((rd(d) >> a.v) & 1n) === (op === 'tbz' ? 0n : 1n); if (taken) next = at(b); dst = null; }
    else if (op === 'ccmp') { if (holds(c.v, f)) addf(rd(d), wrap(~second(a), w), 1n, w); else { const k = Number(b.v); f.n = Boolean(k & 8); f.z = Boolean(k & 4); f.c = Boolean(k & 2); f.v = Boolean(k & 1); } dst = null; }
    else if (/^(nop|bti|paciasp|autiasp)$/.test(op)) dst = null; else throw new Error(`cannot run ${line}`);
    log?.({ line, pc, X, f, taken, dst, where, M, ops, value: dst ? rd(dst) : null }); pc = next;
  }
  return { X, f, mem, n, get: (s) => rd(reg(s)) };
}
/** The 32-bit word of a line, as a number. Branch and adrp targets are addresses. */
export function encode(line, at = 0n) {
  const { op, ops, mem: M } = parse(line), [d, a, b, c] = ops, sf = d?.w === 64 ? 1n : 0n, r = (o) => B(o.i > 31 ? 31 : o.i), F = (...p) => p.reduce((t, [v, s]) => t | (B(v) << B(s)), 0n), rel = (t, w, k = 4n) => wrap((t.v - B(at)) / k, w);
  if (op === 'ret') return 0xd65f03c0n; if (op === 'nop') return 0xd503201fn; if (op === 'paciasp') return 0xd503233fn; if (op === 'autiasp') return 0xd50323bfn; if (op === 'bti') return 0xd503245fn;
  if (op === 'ccmp') return F([0x7a400000, 0], [sf, 31], [a.t === 'i' ? 1 : 0, 11], [a.t === 'i' ? a.v : r(a), 16], [COND[c.v], 12], [r(d), 5], [b.v, 0]); if (op === 'cset') return F([0x1a9f07e0, 0], [sf, 31], [COND[a.v] ^ 1, 12], [r(d), 0]); if (op === 'csel') return F([0x1a800000, 0], [sf, 31], [r(b), 16], [COND[c.v], 12], [r(a), 5], [r(d), 0]);
  if (op === 'svc') return F([0xd4000001, 0], [d.v, 5]);
  if (op === 'b') return F([0x14000000, 0], [rel(d, 26), 0]); if (op === 'bl') return F([0x94000000, 0], [rel(d, 26), 0]); if (op.startsWith('b.')) return F([0x54000000, 0], [rel(d, 19), 5], [COND[op.slice(2)], 0]);
  if (op === 'cbz' || op === 'cbnz') return F([op === 'cbz' ? 0x34000000 : 0x35000000, 0], [sf, 31], [rel(a, 19), 5], [r(d), 0]); if (op === 'tbz' || op === 'tbnz') return F([op === 'tbz' ? 0x36000000 : 0x37000000, 0], [a.v >> 5n, 31], [a.v & 31n, 19], [rel(b, 14), 5], [r(d), 0]);
  if (op === 'adrp') { const p = wrap((a.v >> 12n) - (B(at) >> 12n), 21); return F([0x90000000, 0], [p & 3n, 29], [p >> 2n, 5], [r(d), 0]); }
  if (/^mov[zkn]$/.test(op) || (op === 'mov' && a.t === 'i')) { const hw = B(b?.k ?? 0) / 16n; return F([{ movn: 0x12800000, movz: 0x52800000, mov: 0x52800000, movk: 0x72800000 }[op], 0], [sf, 31], [hw, 21], [a.v, 5], [r(d), 0]); }
  if (op === 'mov') return d.n === 'sp' || a.n === 'sp' ? F([0x11000000, 0], [sf, 31], [r(a), 5], [r(d), 0]) : F([0x2a0003e0, 0], [sf, 31], [r(a), 16], [r(d), 0]);
  if (op === 'cmp') return a.t === 'i' ? F([0x7100001f, 0], [sf, 31], [a.v, 10], [r(d), 5]) : F([0x6b00001f, 0], [sf, 31], [r(a), 16], [r(d), 5]);
  if (op === 'add' || op === 'sub') return b.t === 'i' ? F([op === 'add' ? 0x11000000 : 0x51000000, 0], [sf, 31], [c?.k === 12 ? 1 : 0, 22], [b.v, 10], [r(a), 5], [r(d), 0]) : F([op === 'add' ? 0x0b000000 : 0x4b000000, 0], [sf, 31], [r(b), 16], [c?.k ?? 0, 10], [r(a), 5], [r(d), 0]);
  if (/^(ldr|str)[bh]?$/.test(op) && !M.pre && !M.post && (!M.off || M.off.t === 'i')) { const s = op[3] === 'b' ? 0n : op[3] === 'h' ? 1n : d.w === 64 ? 3n : 2n; return F([op[0] === 'l' ? 0x39400000 : 0x39000000, 0], [s, 30], [(M.off?.v ?? 0n) >> s, 10], [r(M.base), 5], [r(d), 0]); }
  if (/^(ldp|stp)$/.test(op)) return F([op === 'ldp' ? 0xa8400000 : 0xa8000000, 0], [M.post ? 1 : M.pre ? 3 : 2, 23], [wrap((M.post ?? M.off ?? { v: 0n }).v / 8n, 7), 15], [r(a), 10], [r(M.base), 5], [r(d), 0]);
  throw new Error(`cannot encode ${line}`);
}
export const word = (n) => raw(n, 8), wordBytes = (n) => bytesLE(n, 4); void low;
