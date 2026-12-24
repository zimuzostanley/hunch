import { arm, assert, grab, hex, layered, rows, which } from './kit.js';
const COLD = [[/^The supplies/], [/^Reset is released/], [/fetches its first instruction/], [/sets the stack pointer/], [/starts the storage link/], [/^The first loader is copied/], [/^ROM checks/], [/jumps into the first/], [/trains the DRAM/], [/^A large loader is copied/], [/^The large loader's signature/], [/jumps into the large/], [/^The kernel and ramdisk/], [/^The kernel's signature/, /device tree/], [/jumps to the kernel/], [/^The first ordinary/]];
const place = (s) => COLD.findIndex((l) => l.some((re) => re.test(s)));
const bytes = (s) => { const [a, u] = grab(s, /([\d.]+) (MiB|KiB|bytes)/); return a * { MiB: 1048576, KiB: 1024, bytes: 1 }[u]; };
const track = (log, f) => { const last = {}; let k = 0; for (const l of log) { if (last[l[1]] && f(last[l[1]]) !== f(l)) k++; last[l[1]] = l; } return k; };
export default {
  'first-needs': [layered(COLD),
    (q) => { const x = place(grab(q.ask, /"(.+)"/)[0]); return which(q, ([s]) => place(s) < x); },
    (q) => which(q, ([by, to, stack]) => { let dram = by === 'ROM'; if (to === 'DRAM' && !dram) return false; if (stack === 'DRAM' && !dram) return false; dram = true; return dram; }),
    (q) => { const [rom, link, read, train, fast, big] = grab(q.ask, /ROM runs for (\d+) ms, starts the storage link in (\d+) ms and reads the first loader in (\d+) ms. That loader trains DRAM \((\d+) ms\) and makes the link faster \((\d+) ms\).*\((\d+) ms\)/).map(Number), t = rom + link + read; return (/at the same time/.test(q.ask) ? Math.max(t + train, t + fast) : t + train + fast) + big; }],
  'memory-ranges': [(q) => { const [k, s] = grab(q.ask, /of (\d+) KiB .* starting at (0x\w+)/); return BigInt(s) + BigInt(k) * 1024n - 1n; },
    (q) => { const [, e, a] = hex(q.ask), [k] = grab(q.ask, /image of (\d+) KiB/); return (e - a) / 1024 - k; },
    (q) => { const R = rows(q).map((r) => r.map(Number)); let sum = 0; R.forEach(([a, n], i) => R.slice(i + 1).forEach(([b, m]) => { sum += Math.max(0, Math.min(a + n, b + m) - Math.max(a, b)); })); return sum / 1024; },
    (q) => { const [lo, hi] = hex(q.ask), need = bytes(grab(q.ask, /needs (.+?) in one/)[0]), al = bytes(grab(q.ask, /multiple of ([\d.]+ \w+)/)[0]), R = rows(q).map((r) => r.map(Number)); for (let a = 0; a + need <= hi; a += al) if (a >= lo && R.every(([x, y]) => a + need <= x || a >= y)) return a; return assert.fail('no place'); }],
  'count-loop': [(q) => arm(q.show.code).steps.length, (q) => { const m = arm(q.show.code); return [m.steps.filter((s) => s.taken).length, m.x.x1]; }, (q) => arm(q.show.code).steps.length,
    (q) => { const [f, c, us] = grab(q.ask, /at (\d+) MHz, and one pass takes (\d+) cycles.*at least (\d+) micro/).map(Number); let v = 1; while (v * c < us * f) v++; return v; }],
  'four-questions': [(q) => track(rows(q).filter((l) => l[1] === 0), (l) => l[2]), (q) => { const R = rows(q); return [track(R, (l) => l[2]), track(R, (l) => l[3]), R.filter((l, i) => i && l[1] !== R[i - 1][1]).length]; },
    (q) => { const [k, c] = grab(q.ask, /after line (\d+), .* is core (\d)/).map(Number); let s; for (const l of rows(q)) if (l[0] <= k && l[1] === c) s = l; return `${s[3] === 'Secure' ? 'S' : 'NS'}-${s[2]}`; },
    (q) => { const [end, c] = grab(q.ask, /stops at (\d+).* is core (\d) in/).map(Number), R = rows(q); let now = null, t = 0; for (let u = 0; u < end; u++) { for (const l of R) if (l[0] === u && l[1] === c) now = l[3]; if (now === 'Secure') t++; } return t; }],
};
