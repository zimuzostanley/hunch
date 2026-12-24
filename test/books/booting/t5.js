import { assert, grab, hex, hexes, pow, rows, which } from './kit.js';
/** From which level an event starts and where it ends, read from its words. */
const from = (s) => (/^The hypervisor/.test(s) ? 2 : /^The kernel|interrupts the kernel/.test(s) ? 1 : 0);
const to = (s) => { const l = from(s); if (/`?svc|timer|its map does not have|jumps to an address/.test(s)) return 1; if (/hvc|hypervisor has taken away/.test(s)) return 2; if (/eret/.test(s)) return l - 1; assert.match(s, /function|adds two numbers|bl/); return l; };
const el1 = (f) => (q) => { assert.match(q.ask, /Interrupts go to EL1\./); return f(q); };
const path = (q) => { let l = 0; return rows(q).map(([, s]) => { assert.equal(from(s), l, s); return (l = to(s)); }); };
const maps = (q) => { const R = rows(q); return [Object.fromEntries(R.map((r) => [Number(r[0]), r[1]])), Object.fromEntries(R.map((r) => [Number(r[2]), r[3]]))]; };
const go = (q, a) => { const [k, h] = maps(q), o = a % 4096, i = k[a - o]; if (i === 'none') return ['fault', 1, a - o]; const p = h[Number(i)]; return p === 'none' ? ['fault', 2, Number(i)] : ['ok', Number(p) + o]; };
const bit = (v, i) => (v / pow(i)) % 2n === 1n;
export default {
  'level-of': [(q) => path(q).at(-1), (q) => { const p = [0, ...path(q)]; return p.filter((x, i) => i && x !== p[i - 1]).length; }, (q) => [0, ...path(q)].filter((x, i, a) => !i || x !== a[i - 1]).join(' '),
    (q) => which(q, ([s]) => { const [a, b] = [from(s), to(s)]; return /raise/.test(q.ask) ? b > a : (assert.match(q.ask, /as it was/), a === b); })].map(el1),
  'two-stage': [(q) => { const g = go(q, hex(q.ask)[0]); assert.equal(g[0], 'ok'); return g[1]; }, (q) => which(q, ([a, b, t]) => [a, b].every((p) => p.includes(t === 'read' ? 'R' : 'W'))),
    (q) => { const g = go(q, hex(q.ask)[0]); assert.equal(g[0], 'fault'); return g.slice(1); }, (q) => { const p = hex(q.ask)[0], k = Number(grab(q.ask, /first (\d+) bytes/)[0]); return which(q, ([a, i]) => Number(i) === p && Number(a) % 4096 < k); }],
  'table-walk': [(q) => { const a = hexes(q.ask)[0]; return [30, 21, 12].map((s) => (a / pow(s)) % 512n); }, (q) => { const [a, t] = hexes(q.ask), k = Number(grab(q.ask, /its level (\d)/)[0]); return t + ((a / pow(39 - 9 * k)) % 512n) * 8n; },
    (q) => { const e = hexes(q.ask)[0], app = bit(e, 6), ro = bit(e, 7); if (app && !ro) assert.ok(bit(e, 53)); return which(q, ([s]) => ({ 'The kernel may write to it': !ro, 'An app may read it': app, 'An app may write to it': app && !ro, 'The kernel may run code from it': !bit(e, 53), 'An app may run code from it': !bit(e, 54) })[s]); },
    (q) => { const M = Object.fromEntries(rows(q).map((r) => [BigInt(r[0]), BigInt(r[1])])), [t0, va] = hexes(q.ask); let t = t0; for (const s of [30, 21, 12]) { const e = M[t + ((va / pow(s)) % 512n) * 8n]; assert.ok(e, 'no such entry'); const base = ((e % pow(48)) / 4096n) * 4096n; if (s === 12) { assert.equal(e % 4n, 3n); return base + (va % 4096n); } if (e % 4n === 1n) { assert.equal(base % pow(s), 0n); return base + (va % pow(s)); } assert.equal(e % 4n, 3n); t = base; } return 0; },
    (q) => { const d = q.ask, app = /data for an app|app code/.test(d), rw = /to read and write/.test(d); let v = hexes(d)[0] + 1n + 2n + pow(8) + pow(9) + pow(10); if (app) v += pow(6); if (!rw) v += pow(7); if (!/kernel code/.test(d)) v += pow(53); if (!/app code/.test(d)) v += pow(54); return v; }],
  'who-may-read': [(q) => which(q, ([c, m, p]) => (/^Normal/.test(c) ? 'Normal' : m) === p), (q) => which(q, ([, s, m, p]) => p !== 'Secure' && !(s === 'yes' && m === 'no')),
    (q) => { const side = /Hafnium runs/.test(q.ask) ? 'Secure' : 'Normal'; return which(q, ([w]) => [`${side} EL0`, `${side} EL1`].includes(w)); }, (q) => which(q, ([, , s2, sm, sec]) => { const core = sec !== 'yes' && s2 !== 'yes', dev = sec !== 'yes' && sm !== 'yes'; return !core && !dev; })],
};
