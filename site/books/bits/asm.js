// Small things chapters 7 and 8 share: how a listing looks on the page, starting values, and whether every line matters.
import { B, bytesLE, between, dec, heap, int, list, range } from './lib.js';
import { image } from './mem.js';
import { memory, run as runX } from './x86.js';
export const XI = 'x86-64, Intel syntax.', AR = 'AArch64.';
export const code = (s) => ({ show: { code: s } });
/** Lines with the operands in one column, and the instructions moved in when there are labels. */
export const fmt = (L) => { const w = Math.max(...L.filter((l) => !l.endsWith(':')).map((l) => l.split(' ')[0].length)), pad = L.some((l) => l.endsWith(':')) ? '  ' : ''; return L.map((l) => { if (l.endsWith(':')) return l; const i = l.indexOf(' '); return i < 0 ? `${pad}${l}` : `${pad}${l.slice(0, i).padEnd(w)} ${l.slice(i + 1)}`; }).join('\n'); };
/** "eax is 5, ecx is 7 and edx is 9" */
export const given = (v) => list(Object.entries(v).map(([k, x]) => `${k} is ${dec(x)}`));
export const heapAt = (r) => heap(r) + B(0x2a0 + 16 * int(r, 0, 60));
export const at16 = (r, arm = false) => (arm ? 0xffff00000000n + (between(r, 0xc000000n, 0xfffff00n) << 4n) : 0x7ffc00000000n + (between(r, 0x100000n, 0x2ffffffn) << 4n));
export const memOf = (m) => memory(m.b.map((x, i) => [m.base + B(i), x]));
/** A block of n small ints. */
export const ints = (r, base, n, lo = 1, hi = 200) => { const m = image(r, base, 4 * n); range(n, (i) => m.u(base + B(4 * i), int(r, lo, hi), 4)); return m; };
export const dump = () => 'The memory is as xxd -c 8 prints it, little endian.';
/** Leaves out each line in turn: true when that changes the result every time. */
export const needed = (L, opt, get, run = runX) => { const o = typeof opt === 'function' ? opt : () => opt, want = get(run(L, o())); return L.every((_, i) => { try { return get(run(L.filter((_, j) => j !== i), o())) !== want; } catch { return true; } }); };
void bytesLE;
