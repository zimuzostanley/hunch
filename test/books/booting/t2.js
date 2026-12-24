import { arm, assert, grab, hex, rows, which } from './kit.js';
const inside = (p, d) => p[0] === d || p[1] === d || (d === 'whole chip' && p[1] !== 'always-on part');
export default {
  'power-order': [(q) => Number(grab(q.ask, /stay on for (\d+) ms/)[0]) + rows(q).reduce((m, [, a, b]) => Math.max(m, a + b), 0),
    (q) => { const h = Number(grab(q.ask, /closed for (\d+) ms/)[0]), R = rows(q); let since = null; for (let t = 0; ; t++) { for (const [u, s] of R) if (u === t) since = s === 'closed' ? t : null; if (since !== null && t - since === h) return t; assert.ok(t < 5000); } },
    (q) => { const R = rows(q), on = {}; let t = 0; while (Object.keys(on).length < R.length) { for (let pass = 0; pass < R.length; pass++) for (const [s, w, d] of R) if (on[s] === undefined && (w === 'none' ? t >= d : on[w] !== undefined && t >= on[w] + d)) on[s] = t; t++; } return t - 1 + Number(grab(q.ask, /released (\d+) ms/)[0]); },
    (q) => { const rel = Number(grab(q.ask, /releases reset (\d+) ms/)[0]), late = rows(q).map(([, a, b, c]) => a + b + c - rel).filter((x) => x > 0); return [late.length, Math.max(...late)]; }],
  'what-survives': [(q) => { const lost = /switched off completely/.test(q.ask) ? 'ABCD' : grab(q.ask, /(?:Supply|Supplies) (.+?) falls?\b/)[0]; if (lost !== 'ABCD') assert.ok(rows(q).every((r) => r[1] !== 'core registers'), 'registers over a restart'); return which(q, ([m, s, d]) => /ROM|fuses|flash/.test(m) || (!lost.replace('and', '').includes(s) && !(m === 'DRAM' && d === 'not refreshed'))); },
    (q) => { const d = grab(q.ask, /this domain: (.+?)\. Which/)[0]; return which(q, (p) => !inside(p, d)); },
    (q) => which(q, ([, dram, ref, rom]) => { const kept = dram === 'on' && ref === 'yes'; return /straight back/.test(q.ask) ? kept && rom === 'no' : /crash log/.test(q.ask) ? kept && rom === 'yes' : !kept; })],
  'fixed-anchor': [(q) => { const [m, p, f] = grab(q.ask, /is (\d+)k \\bmod (\d+)\. The fuses hold (\d+)/).map(Number); return which(q, ([k, by, ch]) => (m * k) % p === f && by === k && ch === 'no'); },
    (q) => which(q, ([w, priv, , , fuse]) => w === 'yes' && (priv === 'yes' || fuse === 'yes')),
    (q) => { const [m, p, key, f, lo] = grab(q.ask, /: (\d+)k \\bmod (\d+) .*key is (\d+), so the fuses hold (\d+)\..* from (\d+) up/).map(Number); assert.equal((m * key) % p, f); let k = lo; while ((m * k) % p !== f) k++; return k; }],
  'sram-budget': [(q) => { const [t, a, b, c] = grab(q.ask, /has (\d+) KiB of SRAM. It keeps (\d+) KiB .*?, (\d+) KiB .*? and (\d+) KiB/).map(Number), left = t - a - b - c; return [left, (left - (left % 4)) / 4]; },
    (q) => { const [r, f, z] = grab(q.ask, /are (\d+) KiB.*file is ([\d.]+) KiB.*needs ([\d.]+) KiB/).map(Number); return r - f - z; },
    (q) => { const top = hex(q.ask)[0], k = Number(grab(q.ask, /may use (\d+) KiB/)[0]) * 1024; let sp = top; for (const [, f] of rows(q)) sp -= f; return [sp, sp - (top - k)]; },
    (q) => { const [a, b] = hex(q.ask), [d, s] = grab(q.ask, /first (\d+) KiB, and its stack the last (\d+) KiB/).map((x) => x * 1024); return which(q, ([l, n]) => Number(l) >= a + d && Number(l) + n * 4096 <= b - s); }],
  'first-call': [(q) => { const m = arm(q.show.code, 300); return m.steps.find((s) => s.pc === m.lab.prepare).sp; }, (q) => arm(q.show.code, 300).steps.find((s) => s.mem).pc,
    (q) => { const s = arm(q.show.code, 300).steps.find((x) => x.mem); return [s.mem[2], s.mem[1]]; }, (q) => { const at = hex(q.ask).at(-1); return arm(q.show.code, 300).steps.find((s) => s.pc === at).next; }],
};
